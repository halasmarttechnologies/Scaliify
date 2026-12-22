#!/usr/bin/env bash
# Post-deploy smoke test: usage scripts/ci/smoke-test.sh https://www.scaliify.com
# Checks key pages, SEO files and that the form endpoints validate input.
# Sends only invalid (empty) form bodies, so no lead or email is ever created.
set -euo pipefail
BASE_URL="${1:?usage: smoke-test.sh <base-url>}"
fail=0

for path in /en /de /en/tool-finder /de/tool-finder /en/contact /en/lets-talk /en/partnerships /en/privacy /sitemap.xml /robots.txt; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --retry 3 --retry-delay 5 "$BASE_URL$path")
  echo "$code  GET  $path"
  [ "$code" = "200" ] || { echo "::error::$path returned $code"; fail=1; }
done

for path in /api/proxy/leads /api/proxy/assess /api/proxy/newsletter; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'content-type: application/json' -d '{}' "$BASE_URL$path")
  echo "$code  POST $path"
  case "$code" in 422|429) ;; *) echo "::error::$path returned $code (expected 422)"; fail=1 ;; esac
done

if curl -s "$BASE_URL/robots.txt" | grep -q "Disallow: /_next/"; then
  echo "::error::robots.txt blocks /_next/"; fail=1
fi

if [ "$fail" -ne 0 ]; then echo "Smoke test FAILED"; exit 1; fi
echo "Smoke test passed"
