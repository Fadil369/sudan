#!/usr/bin/env python3
"""Self-host the app's fonts (all SIL Open Font License) into site/assets/fonts."""
import re, pathlib, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent / "site" / "assets"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36"
CSS = ("https://fonts.googleapis.com/css2?family=Amiri:wght@400;700"
       "&family=Cormorant+Garamond:ital,wght@0,500..700;1,500"
       "&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700"
       "&family=Noto+Naskh+Arabic:wght@400..700"
       "&family=IBM+Plex+Serif:ital,wght@0,400;0,600;1,400&display=swap")
KEEP = {"arabic", "latin", "latin-ext"}
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60).read()
css = get(CSS).decode()
out, seen = [], {}
for subset, block in re.findall(r"/\*\s*([\w-]+)\s*\*/\s*(@font-face\s*\{[^}]*\})", css):
    if subset not in KEEP:
        continue
    url = re.search(r"url\((https://fonts\.gstatic\.com/[^)]+\.woff2)\)", block).group(1)
    if url not in seen:
        fam = re.search(r"font-family:\s*'([^']+)'", block).group(1).lower().replace(" ", "-")
        name = f"{fam}-{subset}-{len(seen):02d}.woff2"
        (ROOT / "fonts" / name).write_bytes(get(url))
        seen[url] = name
    # The heading faces run small: scale them so sizes match the text faces.
    for face, scale in (("'Cormorant Garamond'", 114), ("'Amiri'", 108)):
        if face in block:
            block = block.replace("font-display: swap;", f"font-display: swap;\n  size-adjust: {scale}%;")
    out.append(block.replace(url, "../fonts/" + seen[url]))
(ROOT / "css" / "fonts.css").write_text("/* Amiri, Cormorant Garamond, IBM Plex, Noto Naskh Arabic. SIL Open Font License 1.1. */\n" + "\n".join(out) + "\n", encoding="utf-8")
total = sum((ROOT / "fonts" / n).stat().st_size for n in seen.values())
print(len(seen), "files", total // 1024, "KB")
