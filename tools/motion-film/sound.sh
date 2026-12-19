#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
node tools/reel/score.cjs "$tmp/score.wav"
ffmpeg -v error -y -i "$tmp/score.wav" -filter:a 'lowpass=f=4500,afade=t=in:st=0:d=0.18,afade=t=out:st=22.8:d=1.20' -b:a 112k public/motion/score.mp3
