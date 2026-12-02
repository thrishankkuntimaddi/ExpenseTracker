#!/bin/zsh
# Wait for every Short render (queue.sh / build.mjs) to finish, then build the 10 comparison videos.
cd "$(dirname "$0")/../../.."
busy() { pgrep -f '^/bin/zsh tools/video/story/queue\.sh' >/dev/null || pgrep -f '^node tools/video/story/build\.mjs' >/dev/null; }
while busy; do sleep 30; done
for k in 1 2 3 4 5 6 7 8 9 10; do
  node tools/video/story/compare.mjs $k 2>&1 | tail -1
done
