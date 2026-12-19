#!/bin/bash
set -eu
cd "$(dirname "$0")/.."

if [[ -n "${1:-}" ]]; then
  n=$1
  num=$(printf '%03d' "$n")
  res=1024; smp=3; ao=6; quality=84
  if [[ $n = 0 || $n = 120 ]]; then res=1550; smp=5; ao=15; quality=94; fi
  "$RENDERER" "$res" "$smp" "$ao" 0 "$(awk "BEGIN{print $n/120}")" 102 4.04 "$quality" "$RENDERER-$num.webp"
  mv "$RENDERER-$num.webp" "public/gold/frames/$num.webp"
  exit
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
export RENDERER="$tmp/sculpture"
if command -v pkg-config >/dev/null && pkg-config --exists libwebp; then
  flags=$(pkg-config --cflags --libs libwebp)
else
  flags="-I/opt/homebrew/opt/webp/include -L/opt/homebrew/opt/webp/lib -lwebp"
fi
c++ tools/gold-sculpture.cpp -std=c++17 -O3 -ffast-math $flags -o "$RENDERER"
mkdir -p public/gold/frames
seq 0 120 | xargs -n 1 -P 5 bash tools/build-gold.sh
