#!/usr/bin/env python3
"""Split the two print-edition book HTML files into the in-app reader's chapters.

Usage: python3 -I tools/build-books.py <source-dir>
Writes site/assets/book/{ar,en}/*.html, toc.json, search.json and site/assets/book/img/.
Needs: pandoc (for the one TeX formula) and cwebp.
"""
import html, json, pathlib, re, shutil, subprocess, sys
from html.parser import HTMLParser

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / "site" / "assets" / "book"
VOID = {"br", "img", "hr", "col", "meta", "link", "input", "source", "wbr"}
KEEP_TAGS = {"h1", "h2", "h3", "h4", "h5", "p", "ul", "ol", "li", "table", "thead", "tbody", "tfoot", "tr", "th",
             "td", "blockquote", "strong", "em", "b", "i", "code", "a", "figure", "figcaption", "img", "hr", "br",
             "sub", "sup", "div", "span"}
DROP_TAGS = {"style", "script", "colgroup", "col"}
KEEP_CLASS = re.compile(r"^(lab-card|synthesis-card|card-badge|lab-badge|synth-badge|math|inline|display|book-figure|"
                        r"copyright-box|dedication-box|epigraph-box|wide-table|back-quote|back-headline|back-blurb|"
                        r"back-highlights|qr-gateway-link|ht-.*|ft-.*|back-.*)$")
IMG_NAMES = [("الشكل_البصري_1", "fig-synthesis"), ("الشكل_البصري_2", "fig-collapse-renewal"),
             ("الشكل_البصري_3", "fig-nile-bridge"), ("cover_front_art", "cover-front-art"),
             ("cover_back_art", "cover-back-art"), ("fig4_nus_confederation_corridor_en", "fig-nus-corridors-en"),
             ("fig4_nus_confederation_corridor", "fig-nus-corridors"), ("fig5_sudan369_digital_platform_en", "fig-platform-en"),
             ("fig5_sudan369_digital_platform", "fig-platform"), ("qr_sudan369", "qr-sudan369")]


class Node:
    def __init__(self, tag, attrs=None):
        self.tag, self.attrs, self.kids = tag, dict(attrs or []), []

    def cls(self):
        return (self.attrs.get("class") or "").split()

    def text(self):
        return "".join(k if isinstance(k, str) else ("" if k.tag in DROP_TAGS else k.text() + (" " if k.tag in BLOCK else ""))
                       for k in self.kids)


BLOCK = {"p", "li", "h1", "h2", "h3", "h4", "h5", "td", "th", "tr", "div", "blockquote", "figcaption", "br", "section"}


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("root")
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs)
        self.stack[-1].kids.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].kids.append(Node(tag, attrs))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].kids.append(data)


def walk(node):
    for k in node.kids:
        if isinstance(k, Node):
            yield k
            yield from walk(k)


def find(node, tag=None, cls=None):
    for n in walk(node):
        if (tag is None or n.tag == tag) and (cls is None or cls in n.cls()):
            return n


def image_name(src):
    base = pathlib.PurePosixPath(src).stem
    for needle, name in IMG_NAMES:
        if base.startswith(needle):
            return name
    raise SystemExit("unmapped image: " + src)


def tex_to_mathml(tex):
    r = subprocess.run(["pandoc", "-f", "markdown", "-t", "html", "--mathml"], input=tex, capture_output=True, text=True, check=True)
    out = re.sub(r"<annotation[\s\S]*?</annotation>", "", r.stdout)
    m = re.search(r"<math[\s\S]*</math>", out)
    if not m:
        raise SystemExit("could not convert formula: " + tex[:60])
    return '<div class="formula" dir="ltr">' + m.group(0) + "</div>"


used_images = {}


def serialize(node):
    if isinstance(node, str):
        if "$$" in node:
            parts = re.split(r"(\$\$[\s\S]+?\$\$)", node)
            return "".join(tex_to_mathml(p) if p.startswith("$$") else html.escape(p, quote=False) for p in parts)
        return html.escape(node, quote=False)
    if node.tag in DROP_TAGS:
        return ""
    inner = "".join(serialize(k) for k in node.kids)
    if node.tag not in KEEP_TAGS:
        return inner
    attrs = []
    if node.attrs.get("id"):
        attrs.append(("id", node.attrs["id"]))
    classes = [c for c in node.cls() if KEEP_CLASS.match(c)]
    if classes:
        attrs.append(("class", " ".join(classes)))
    for a in ("colspan", "rowspan", "dir"):
        if node.attrs.get(a):
            attrs.append((a, node.attrs[a]))
    if node.tag == "a":
        href = node.attrs.get("href", "")
        if href.startswith("https://"):
            attrs += [("href", href), ("target", "_blank"), ("rel", "noopener noreferrer")]
        elif href.startswith("#"):
            attrs.append(("data-anchor", href[1:]))
    if node.tag == "img":
        src = node.attrs.get("src", "")
        name = image_name(src)
        used_images[name] = SRC / src
        attrs += [("src", f"assets/book/img/{name}.webp"), ("alt", node.attrs.get("alt", "")), ("loading", "lazy")]
    out = "<" + node.tag + "".join(f' {k}="{html.escape(v)}"' for k, v in attrs) + ">"
    if node.tag in VOID:
        return out
    out += inner + f"</{node.tag}>"
    if node.tag == "table":
        out = '<div class="table-scroll" tabindex="0">' + out + "</div>"
    return out


def clean(text):
    return re.sub(r"\s+", " ", text).strip()


L = {
    "ar": {"front": "العنوان والإهداء", "back": "الغلاف الخلفي", "file": "BOOK_FINAL.html", "cover": "BOOK_COVER_FINAL_FRONT.png"},
    "en": {"front": "Title pages and dedication", "back": "Back cover", "file": "BOOK_FINAL_EN.html", "cover": "BOOK_COVER_EN_FRONT.png"},
}
IDS = {"foreword-section": "foreword", "toc-section": "contents", "lists-section": "figures",
       "exec-section": "summary", "method-section": "method", "bibliography-section": "bibliography", "index-section": "index"}


def build(lang):
    cfg = L[lang]
    tree = Tree()
    tree.feed((SRC / cfg["file"]).read_text(encoding="utf-8"))
    body = find(tree.root, "body")
    sections = [n for n in body.kids if isinstance(n, Node) and n.tag not in DROP_TAGS]
    units, pending_part, chapter, appendix = [], None, 0, 0
    front = {"id": "front", "title": cfg["front"], "kind": "front", "nodes": [], "part": None}
    units.append(front)
    source_words = 0
    for sec in sections:
        c = sec.cls()
        if "front-cover" in c:
            front["lead"] = (f'<figure class="reader-cover"><img src="assets/img/cover-{lang}.webp" alt="'
                             + html.escape(find(sec, "img").attrs.get("alt", "") if find(sec, "img") else "") + '"></figure>')
            continue
        if "part-divider-page" in c:
            pending_part = {k: clean(find(sec, cls="part-" + k).text()) if find(sec, cls="part-" + k) else ""
                            for k in ("label", "title", "subtitle")}
            source_words += len(" ".join(pending_part.values()).split())
            continue
        source_words += len(clean(sec.text()).split())
        if "frontmatter-page" in c:
            front["nodes"].append(sec)
            continue
        if "back-cover" in c:
            units.append({"id": "back", "title": cfg["back"], "kind": "back", "nodes": [sec], "part": None})
            continue
        uid = next((IDS[x] for x in c if x in IDS), None)
        kind = uid or "chapter"
        if uid is None:
            if "appendix-section" in c:
                appendix += 1
                uid, kind = "appendix-" + "abcd"[appendix - 1], "appendix"
            elif "chapter-section" in c:
                chapter += 1
                uid = f"ch{chapter}"
            else:
                raise SystemExit("unknown section " + " ".join(c))
        head = find(sec, "h1") or find(sec, "h2")
        units.append({"id": uid, "title": clean(head.text()), "kind": kind, "nodes": [sec], "part": pending_part})
        pending_part = None

    dest = OUT / lang
    shutil.rmtree(dest, ignore_errors=True)
    dest.mkdir(parents=True)
    toc, search, out_words = [], [], 0
    for u in units:
        banner = ""
        if u["part"]:
            p = u["part"]
            banner = ('<div class="part-banner"><span>' + html.escape(p["label"]) + "</span><strong>" + html.escape(p["title"])
                      + "</strong><em>" + html.escape(p["subtitle"]) + "</em></div>")
            out_words += len(" ".join(p.values()).split())
        content = "".join(serialize(k) for n in u["nodes"] for k in ([n] if "frontmatter-page" in n.cls() or "back-cover" in n.cls() else n.kids))
        (dest / f"{u['id']}.html").write_text(banner + u.get("lead", "") + content, encoding="utf-8")
        headings, chunk = [], {"u": u["id"], "a": "", "h": u["title"], "t": []}

        def visit(node):
            nonlocal chunk
            if isinstance(node, str):
                chunk["t"].append(node)
                return
            if node.tag in DROP_TAGS:
                return
            if node.tag in ("h1", "h2", "h3", "h4"):
                title = clean(node.text())
                if chunk["t"]:
                    search.append(chunk)
                chunk = {"u": u["id"], "a": node.attrs.get("id", ""), "h": title, "t": [title + " "]}
                if node.tag in ("h2", "h3") and node.attrs.get("id") and u["kind"] not in ("front", "back"):
                    headings.append({"id": node.attrs["id"], "t": title, "l": int(node.tag[1])})
                return
            for k in node.kids:
                visit(k)
            if node.tag in BLOCK:
                chunk["t"].append(" ")

        for n in u["nodes"]:
            visit(n)
        search.append(chunk)
        words = sum(len(clean(n.text()).split()) for n in u["nodes"])
        out_words += words
        toc.append({"id": u["id"], "title": u["title"], "kind": u["kind"], "part": u["part"], "words": words, "headings": headings})
    for s in search:
        s["t"] = clean("".join(s["t"]))
    search = [s for s in search if s["t"]]
    (dest / "toc.json").write_text(json.dumps({"lang": lang, "units": toc}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (dest / "search.json").write_text(json.dumps(search, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{lang}: {len(toc)} units, source words {source_words}, reader words {out_words}, search chunks {len(search)}")
    if source_words != out_words:
        raise SystemExit("reader lost or duplicated text")
    cover = pathlib.Path(OUT).parent / "img"
    cover.mkdir(exist_ok=True)
    subprocess.run(["cwebp", "-quiet", "-q", "84", "-resize", "720", "0", str(SRC / "visuals" / cfg["cover"]), "-o", str(cover / f"cover-{lang}.webp")], check=True)


for language in ("ar", "en"):
    build(language)
img = OUT / "img"
img.mkdir(parents=True, exist_ok=True)
for name, path in used_images.items():
    width = subprocess.run(["magick", "identify", "-format", "%w", str(path)], capture_output=True, text=True, check=True).stdout
    resize = ["-resize", "1600", "0"] if int(width) > 1600 else []
    quality = ["-lossless"] if name == "qr-sudan369" else ["-q", "84"]
    subprocess.run(["cwebp", "-quiet", *quality, *resize, str(path), "-o", str(img / f"{name}.webp")], check=True)
print("images:", ", ".join(sorted(used_images)))
