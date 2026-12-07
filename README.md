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

## Sudan ID (`OID 1.3.6.1.4.1.61026`) & Stripe Identity bridge

`?view=library` (`#libAccess` in `assets/js/library.js`) unlocks role-based free unlimited access (`citizen`, `entrepreneur`, `researcher`, `diaspora`) to the BrainSAIT Bookstore (`https://fadil369.github.io/books/`) and Business Projects documentation on **BRAINSAIT LTD** (`acct_1NU4x3HNiG2Z9ziC`):

- **Live Serverless Mode (recommended)**: deploy [`workers/stripe-identity/`](workers/stripe-identity/README.md) with your encrypted Stripe restricted credential and set `<meta name="vs-stripe-verify-url" content="https://...">` in `index.html`. Sessions are verified server-side via `GET /verify-session` and issued a 30-day HMAC-SHA256 pass.
- **Hosted Flow Mode**: set a Stripe Dashboard Verification Flow link (`https://verify.stripe.com/v/...`) in `<meta name="vs-stripe-verify-flow" content="...">`.
- **Offline Preview Mode**: when both meta tags are empty on a static mirror, `#libAccess` runs as a clearly-labeled local role preview simulation.

