# The Virtuous State — published site

A static, bilingual (Arabic / English) site with no build step. GitHub Pages uploads
this folder as it is: https://fadil369.github.io/sudan/

## Run locally

Serve the **parent** of a folder named `sudan`, so paths behave as they do on Pages:

    mkdir -p /tmp/pages && ln -s "$PWD" /tmp/pages/sudan
    python3 -m http.server 8080 -d /tmp/pages     # http://localhost:8080/sudan/

## Deep links (printed in the books; keep them working)

| Link | Opens |
|---|---|
| `?view=os` `home` `studio` `nus` `library` `media` | a view (`#os`, `#home` … also work) |
| `?view=studio&mod=mod1` … `mod6` | a studio lab |
| `?view=library&book=ar\|en&ch=ch6` | a chapter |
| `?view=media&item=film\|audio\|slides&slide=7` | media |
| `#pledge` | the pledge wall |
| `&gs=1` or `&embed=1` | embed mode for Google Sites |
| `&lang=en` | English |
| `&gform=<encoded Google Forms URL>` | link a form to the pledge wall |

## Rebuilding generated files

    python3 -I ../tools/build-books.py  <folder with BOOK_FINAL.html and BOOK_FINAL_EN.html>
    ../tools/build-media.sh             <folder with the source video, audio and PDFs>
    python3 ../tools/fetch-fonts.py

After changing files listed in `sw.js`, bump `SHELL_CACHE` there.

## Embedding in Google Sites

Insert → Embed → By URL → `https://fadil369.github.io/sudan/?gs=1`, keeping the page
slug `full-page-embed` (the printed books and QR codes point to it).

## Platform layer and agents

Services, journeys, workspace and about pages live in `assets/js/platform.js`; the catalogue is `assets/data/services.js`. After editing it run `node tools/build-agent-index.mjs` from the repository root. Agents (Lark bot, MCP server) are in `../agent/`.
