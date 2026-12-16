#!/usr/bin/env bash
# Build the site in Docker and serve it on http://localhost:${PREVIEW_PORT:-8080}.
# Usage: ./preview.sh          build and start (Ctrl+C to stop)
#        ./preview.sh down     stop and remove the preview container
set -euo pipefail
cd "$(dirname "$0")"

if [ "${1:-}" = "down" ]; then
  exec docker compose -f docker-compose.preview.yml down
fi

echo "Building and starting preview on http://localhost:${PREVIEW_PORT:-8080} ..."
exec docker compose -f docker-compose.preview.yml up --build
