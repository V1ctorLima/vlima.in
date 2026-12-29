#!/bin/sh
# Smoke-tests a built production image with the production Nginx config.
#
#   scripts/smoke-test.sh <image> [port]
#
# Runs the image the way docker-compose.yml does (nginx/conf.d mounted, TLS
# certificates present), then checks that:
#   - nginx -t accepts the production config;
#   - the key pages, every post and the RSS feed answer 200 on localhost;
#   - CSS is served with the right content type;
#   - the vlima.in server block still refuses non-Cloudflare clients (403).
set -eu

IMAGE=${1:?usage: smoke-test.sh <image> [port]}
PORT=${2:-8088}
NAME=vlima_smoke_$$
WORK=$(mktemp -d)
ROOT=$(cd "$(dirname "$0")/.." && pwd)
FAILED=0

cleanup() {
  if [ "$FAILED" -ne 0 ]; then docker logs "$NAME" 2>&1 | tail -30 || true; fi
  docker rm -f "$NAME" >/dev/null 2>&1 || true
  rm -rf "$WORK"
}
trap cleanup EXIT

# Copies, because the entrypoint edits default.conf in place.
cp -R "$ROOT/nginx/conf.d" "$WORK/conf.d"
mkdir -p "$WORK/ssl"
openssl req -x509 -nodes -newkey rsa:2048 -days 1 -subj "/CN=vlima.in" \
  -keyout "$WORK/ssl/privkey.pem" -out "$WORK/ssl/fullchain.pem" >/dev/null 2>&1

docker run -d --name "$NAME" -p "127.0.0.1:$PORT:80" -e SERVER_NAME=vlima.in \
  -v "$WORK/conf.d:/etc/nginx/conf.d" -v "$WORK/ssl:/etc/nginx/ssl:ro" "$IMAGE" >/dev/null

i=0
until curl -s -o /dev/null "http://127.0.0.1:$PORT/"; do
  i=$((i + 1))
  if [ "$i" -ge 30 ]; then echo "FAIL: nginx did not start"; FAILED=1; exit 1; fi
  sleep 1
done

check() { # check <expected> <path> [host]
  code=$(curl -s -o /dev/null -w '%{http_code}' -H "Host: ${3:-localhost}" "http://127.0.0.1:$PORT$2")
  if [ "$code" = "$1" ]; then
    echo "ok    $code ${3:-localhost}$2"
  else
    echo "FAIL  $code ${3:-localhost}$2 (expected $1)"
    FAILED=1
  fi
}

if docker exec "$NAME" nginx -t >/dev/null 2>&1; then echo "ok    nginx -t"; else echo "FAIL  nginx -t"; docker exec "$NAME" nginx -t || true; FAILED=1; fi

for path in / /blog/ /tags/ /about/ /ideas/ /projects/ /privacy/ /supply-chain-atlas/ /pt/ /pt/supply-chain-atlas/ /pt/blog/ /pt/about/ /pt/ideas/ /pt/projects/ /pt/tags/ /pt/privacy/ /rss.xml /llms.txt /pt/llms.txt /sitemap.xml /robots.txt /version.txt /favicon.ico /favicon.svg; do check 200 "$path"; done
slugs() { # slugs <dir> <file name>
  find "$1" -name "$2" -exec grep -hoE '^slug:[[:space:]]*"?[a-z0-9-]+"?' {} + | sed -E 's/^slug:[[:space:]]*"?([a-z0-9-]+)"?/\1/'
}
for slug in $(slugs "$ROOT/content/blog" index.md); do check 200 "/blog/$slug/"; check 200 "/blog/$slug.md"; done
for slug in $(slugs "$ROOT/content/blog" index.pt.md); do check 200 "/pt/blog/$slug/"; check 200 "/pt/blog/$slug.md"; done
if [ -d "$ROOT/content/ideas" ]; then
  for slug in $(slugs "$ROOT/content/ideas" index.md); do check 200 "/ideas/$slug/"; done
  for slug in $(slugs "$ROOT/content/ideas" index.pt.md); do check 200 "/pt/ideas/$slug/"; done
fi
if [ -d "$ROOT/content/projects" ]; then
  for slug in $(slugs "$ROOT/content/projects" index.md); do check 200 "/projects/$slug/"; done
  for slug in $(slugs "$ROOT/content/projects" index.pt.md); do check 200 "/pt/projects/$slug/"; done
fi

# A missing page must be a real 404 (with the 404 page), and moved posts must redirect.
check 404 /no-such-page/
check 404 /pt/no-such-page/
if curl -s "http://127.0.0.1:$PORT/no-such-page/" | grep -q "This page is not in the notebook"; then echo "ok    404 page"; else echo "FAIL  /no-such-page/ does not show the 404 page"; FAILED=1; fi
check 301 /blog/how-to-deploy-an-efficienty-signal-similarity-model/

css=$(docker exec "$NAME" sh -c 'ls /app/public/*.css 2>/dev/null | head -1' | xargs -r basename)
if [ -n "$css" ]; then
  type=$(curl -s -o /dev/null -w '%{content_type}' "http://127.0.0.1:$PORT/$css")
  case "$type" in text/css*) echo "ok    $type /$css" ;; *) echo "FAIL  /$css served as '$type'"; FAILED=1 ;; esac
fi

# The Markdown copy of a post says what it is, and which page is the original.
slug=$(slugs "$ROOT/content/blog" index.md | head -1)
for post in "/blog/$slug" "/pt/blog/$slug"; do
  headers=$(curl -s -o /dev/null -D - "http://127.0.0.1:$PORT$post.md" | tr -d '\r')
  if echo "$headers" | grep -qi '^content-type: text/markdown; charset=utf-8$' && echo "$headers" | grep -qiF "link: <https://vlima.in$post/>; rel=\"canonical\""; then
    echo "ok    text/markdown $post.md"
  else
    echo "FAIL  $post.md: wrong Content-Type or no canonical Link"; echo "$headers"; FAILED=1
  fi
done

# The public server block only admits Cloudflare; a direct request must be refused.
check 403 / vlima.in

if [ "$FAILED" -ne 0 ]; then echo "Smoke test failed."; exit 1; fi
echo "Smoke test passed."
