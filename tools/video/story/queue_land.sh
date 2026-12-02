#!/bin/zsh
# landscape (1920x1080) renders, one after another: tools/video/story/queue_land.sh A1 B1 ...
cd "$(dirname "$0")/../../.."
for c in "$@"; do
  echo "=== $c $(date +%H:%M)"
  node tools/video/story/build.mjs $c --land > ~/Documents/"Content Videos"/_work/ep/$c/build_land.log 2>&1 && tail -1 ~/Documents/"Content Videos"/_work/ep/$c/build_land.log || echo "FAILED $c"
done
