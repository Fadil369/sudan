#!/usr/bin/env bash
# Rebuilds site/media from the author's source folder.  Usage: tools/build-media.sh <source-dir>
set -euo pipefail
SRC="$1"; OUT="$(cd "$(dirname "$0")/.." && pwd)/site/media"
mkdir -p "$OUT/slides" "$OUT/books"
FILM="$SRC/The_Virtuous_State__Engineering_the_Nile_United_States.mp4"
ffmpeg -y -v error -i "$FILM" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a copy -movflags +faststart "$OUT/film-720.mp4"
ffmpeg -y -v error -i "$FILM" -vf scale=-2:480 -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -c:a aac -b:a 64k -ac 1 -movflags +faststart "$OUT/film-480.mp4"
cp "$SRC/جمهورية_أفلاطون_ورؤية_أرسطو_لإنقاذ_السودان.m4a" "$OUT/audio-plato-aristotle.m4a"
cp "$SRC/هندسة_جمهورية_النيل_المتحدة_الرقمية_بالسودان.m4a" "$OUT/audio-nile-digital-republic.m4a"
DECK="$SRC/هندسة_الدولة_الفاضلة.pdf"
qpdf --linearize "$DECK" "$OUT/engineering-the-virtuous-state.pdf"
TMP="$(mktemp -d)"; pdftoppm -r 72 -png "$DECK" "$TMP/s"
i=0; for f in "$TMP"/s-*.png; do i=$((i+1)); n=$(printf '%02d' "$i")
  cwebp -quiet -q 80 "$f" -o "$OUT/slides/s-$n.webp"
  cwebp -quiet -q 70 -resize 320 0 "$f" -o "$OUT/slides/t-$n.webp"
done
rm -rf "$TMP"
qpdf --linearize "$SRC/BOOK_FINAL.pdf" "$OUT/books/the-virtuous-state-ar.pdf"
qpdf --linearize "$SRC/BOOK_FINAL_EN.pdf" "$OUT/books/the-virtuous-state-en.pdf"
ls -l "$OUT" "$OUT/books"; du -sh "$OUT"
