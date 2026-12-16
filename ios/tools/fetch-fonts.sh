#!/bin/sh
# Downloads the game's fonts (SIL Open Font License) from the Google Fonts repository into ios/Cleeze/Fonts.
set -e
D="$(dirname "$0")/../Cleeze/Fonts"; mkdir -p "$D"
for p in ofl/jua/Jua-Regular.ttf ofl/gowundodum/GowunDodum-Regular.ttf ofl/ibmplexsanskr/IBMPlexSansKR-Medium.ttf ofl/gothica1/GothicA1-Medium.ttf; do
  f="$D/$(basename $p)"; [ -s "$f" ] || curl -sfL --retry 3 -o "$f" "https://raw.githubusercontent.com/google/fonts/main/$p"
done
ls -la "$D"
