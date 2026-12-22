#!/bin/sh
# Segnala i link che aprono un file da solo invece di una pagina del sito.
# Le immagini locali sono ammesse solo se la pagina carica zoom.js (o storia.js).
cd "$(dirname "$0")/.." || exit 1
err=0
for f in *.html; do
  # PDF/documenti locali linkati direttamente (senza download)
  grep -n -o '<a [^>]*href="[^"#]*\.\(pdf\|docx\?\|xlsx\?\|odt\|zip\)"[^>]*>' "$f" | grep -v 'download' | grep -v 'href="https\?://' && { echo "  ^ $f: usa documento.html?doc=... o il pulsante Scarica"; err=1; }
  # Immagini locali: la pagina deve avere il visore
  if grep -q '<a [^>]*href="[^"#:]*\.\(jpe\?g\|png\|webp\|gif\)"' "$f"; then
    grep -q 'zoom.js\|storia.js' "$f" || { echo "$f: link a immagini senza zoom.js"; err=1; }
  fi
done
[ $err -eq 0 ] && echo "OK: nessun link apre un file da solo."
exit $err
