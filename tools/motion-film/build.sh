#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../../public"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
if command -v pkg-config >/dev/null && pkg-config --exists cairo freetype2 libturbojpeg libwebp; then
  flags="$(pkg-config --cflags --libs cairo freetype2 libturbojpeg libwebp)"
else
  root="${HOMEBREW_PREFIX:-/opt/homebrew}"
  flags="-I$root/include -I$root/include/cairo -I$root/include/freetype2 -L$root/lib -lcairo -lfreetype -lturbojpeg -lwebp"
fi
c++ -std=c++17 -O3 ../tools/motion-film/film.cpp $flags -o "$tmp/film"
raw=(-v error -f rawvideo -pix_fmt bgra -s 1280x720 -r 24 -i -)
video=(-c:v libx264 -preset slow -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart)
convert='in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos'
mode="${1:-both}"
if [[ "$mode" = "check" ]]; then cp "$tmp/film" /tmp/devtrel-film-check;exit;fi
if [[ "$mode" = "both" || "$mode" = "teaser" ]]; then
 "$tmp/film" teaser | ffmpeg "${raw[@]}" "${video[@]}" -an -vf "scale=512:288:$convert" -crf 20 -maxrate 676k -bufsize 670k "$tmp/teaser.mp4"
 test "$(wc -c <"$tmp/teaser.mp4")" -lt 550000
 mv "$tmp/teaser.mp4" motion/teaser.mp4
fi
if [[ "$mode" = "both" || "$mode" = "reel" ]]; then
 node ../tools/reel/score.cjs "$tmp/score.wav"
 "$tmp/film" reel | ffmpeg "${raw[@]}" -i "$tmp/score.wav" "${video[@]}" -vf "scale=1280:720:$convert" -crf 16 -maxrate 2880k -bufsize 4250k -c:a aac -b:a 144k "$tmp/reel.mp4"
 mv "$tmp/reel.mp4" motion/reel.mp4
fi
