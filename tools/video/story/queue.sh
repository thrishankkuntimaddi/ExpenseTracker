#!/bin/zsh
# render episodes one after another: tools/video/story/queue.sh A1 B1 ...
cd "$(dirname "$0")/../../.."
for c in "$@"; do
  mkdir -p ~/Documents/"Content Videos"/_work/ep/$c
  echo "=== $c $(date +%H:%M)"
  node tools/video/story/build.mjs $c > ~/Documents/"Content Videos"/_work/ep/$c/build.log 2>&1 && tail -1 ~/Documents/"Content Videos"/_work/ep/$c/build.log || echo "FAILED $c"
done
