#!/bin/bash
# Restart this repo's Next.js dev server with a clean build cache.
# Usage: ./sync.sh            (port 3000)
#        PORT=3001 ./sync.sh  (any other port)

PORT="${PORT:-3000}"
REPO_DIR="$(cd "$(dirname "$0")" && pwd)"

# Only stop a server that belongs to this repo. Anything else on the port
# (another project's dev server, say) is left alone.
for pid in $(lsof -ti tcp:"$PORT" -sTCP:LISTEN 2>/dev/null); do
  cwd="$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')"
  if [ "$cwd" = "$REPO_DIR" ]; then
    kill "$pid" 2>/dev/null
  else
    echo "Port $PORT is in use by another program (pid $pid, ${cwd:-unknown folder})."
    echo "Leaving it alone. Try: PORT=3001 ./sync.sh"
    exit 1
  fi
done

# Clear Next.js build cache
rm -rf "$REPO_DIR/.next"

# Run the dev server in this tab (foreground) so Ctrl+C or closing the tab stops it
echo "Starting dev server on localhost:$PORT (Ctrl+C to stop)"
cd "$REPO_DIR" && exec npx next dev -p "$PORT"
