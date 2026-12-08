#!/usr/bin/env bash
# Smoke test for a deployed InfraForge build.
#
# Usage: scripts/smoke-test.sh <base-url>
#
# Optional environment:
#   VERCEL_AUTOMATION_BYPASS_SECRET  Vercel "Protection Bypass for Automation" secret, sent as the
#                                    x-vercel-protection-bypass header (needed for protected previews).
#   EXPECTED_ASSET                   Path of the main JS bundle (e.g. /assets/index-abc.js) of the
#                                    build just deployed; the URL must serve this exact build.
#   SMOKE_RETRIES / SMOKE_DELAY      Attempts and seconds between attempts (default 6 / 10).
#
# Only HTTP 200 with the application HTML counts as success. A 401, or a redirect to Vercel SSO or
# login, means Vercel Authentication blocked the check: it is reported separately and fails the
# test, because nothing about the application was validated.
set -euo pipefail

base="${1:?usage: smoke-test.sh <base-url>}"
base="${base%/}"
retries="${SMOKE_RETRIES:-6}"
delay="${SMOKE_DELAY:-10}"

routes=(
  /
  /tools/ipv4-subnet
  /tools/cidr-overlap
  /tools/cloud-subnet
  /tools/base64
  /tools/json-yaml
  /tools/cron
  /tools/rota-inexistente
)
required_headers=(
  content-security-policy
  x-content-type-options
  referrer-policy
  x-frame-options
  cross-origin-opener-policy
  cross-origin-resource-policy
  permissions-policy
  strict-transport-security
)

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

curl_args=(-sS --max-time 20 -o "$work/body" -D "$work/headers" -w '%{http_code} %{redirect_url}')
if [ -n "${VERCEL_AUTOMATION_BYPASS_SECRET:-}" ]; then
  curl_args+=(-H "x-vercel-protection-bypass: ${VERCEL_AUTOMATION_BYPASS_SECRET}")
fi

failures=0
fail() { echo "::error::$*"; failures=$((failures + 1)); }

# fetch <path>: sets $status and $location; retries only on network errors and 5xx.
fetch() {
  local attempt out
  for ((attempt = 1; attempt <= retries; attempt++)); do
    out="$(curl "${curl_args[@]}" "$base$1" || echo '000 ')"
    status="${out%% *}"
    location="${out#* }"
    if [ "$status" != "000" ] && [ "${status:0:1}" != "5" ]; then
      return 0
    fi
    echo "  $1 -> HTTP $status (attempt $attempt/$retries)"
    sleep "$delay"
  done
}

header() { grep -i "^$1:" "$work/headers" | tail -n 1 | cut -d: -f2- | tr -d '\r' | sed 's/^ *//'; }

# classify <path>: returns 0 only for a functional HTTP 200.
classify() {
  case "$status" in
    200) return 0 ;;
    401)
      fail "$1 -> HTTP 401: Vercel Authentication (Deployment Protection) blocked the request. NOT a functional validation; configure VERCEL_AUTOMATION_BYPASS_SECRET." ;;
    301 | 302 | 303 | 307 | 308)
      if [[ "$location" =~ ^https://vercel\.com/(sso-api|login) ]]; then
        fail "$1 -> HTTP $status to Vercel SSO ($location): Deployment Protection is active. NOT a functional validation; configure VERCEL_AUTOMATION_BYPASS_SECRET."
      else
        fail "$1 -> unexpected redirect HTTP $status to '$location' (application or routing error)."
      fi ;;
    404) fail "$1 -> HTTP 404: SPA rewrite is not serving index.html for this route (application error)." ;;
    *) fail "$1 -> HTTP $status (application or platform error)." ;;
  esac
  return 1
}

check_html_route() {
  fetch "$1"
  classify "$1" || return 0
  local ctype missing=0 h
  ctype="$(header content-type)"
  [[ "$ctype" == text/html* ]] || fail "$1 -> content-type '$ctype', expected text/html."
  grep -q '<div id="root"></div>' "$work/body" || fail "$1 -> body is not the InfraForge index.html."
  for h in "${required_headers[@]}"; do
    [ -n "$(header "$h")" ] || { fail "$1 -> missing security header: $h"; missing=1; }
  done
  local csp
  csp="$(header content-security-policy)"
  for directive in "default-src 'none'" "script-src 'self'" "frame-ancestors 'none'" "object-src 'none'"; do
    [[ "$csp" == *"$directive"* ]] || fail "$1 -> CSP lacks \"$directive\"."
  done
  [ "$missing" = 0 ] && echo "ok  $1 -> 200 text/html, security headers present"
  return 0
}

echo "Smoke test: $base"

# Wait until the URL serves the expected build (production alias propagation).
if [ -n "${EXPECTED_ASSET:-}" ]; then
  served=""
  for ((attempt = 1; attempt <= retries; attempt++)); do
    fetch /
    if [ "$status" = "200" ]; then
      served="$(grep -o 'src="/assets/[^"]*\.js"' "$work/body" | head -n 1 | sed 's/^src="//; s/"$//')"
      [ "$served" = "$EXPECTED_ASSET" ] && break
    fi
    echo "  waiting for build $EXPECTED_ASSET (serving: ${served:-HTTP $status}) $attempt/$retries"
    sleep "$delay"
  done
  if [ "$status" = "200" ] && [ "$served" != "$EXPECTED_ASSET" ]; then
    fail "/ serves $served, expected the deployed build $EXPECTED_ASSET."
  fi
fi

for route in "${routes[@]}"; do
  check_html_route "$route"
done

# The main bundle must be served as JavaScript with immutable caching.
fetch /
if [ "$status" = "200" ]; then
  asset="$(grep -o 'src="/assets/[^"]*\.js"' "$work/body" | head -n 1 | sed 's/^src="//; s/"$//')"
  if [ -z "$asset" ]; then
    fail "/ -> no /assets/*.js bundle referenced."
  else
    fetch "$asset"
    if classify "$asset"; then
      before="$failures"
      ctype="$(header content-type)"
      [[ "$ctype" == *javascript* ]] || fail "$asset -> content-type '$ctype', expected JavaScript."
      [[ "$(header cache-control)" == *immutable* ]] || fail "$asset -> Cache-Control is not immutable."
      if [ "$failures" = "$before" ]; then echo "ok  $asset -> 200 $ctype"; fi
    fi
  fi
fi

if [ "$failures" -gt 0 ]; then
  echo "Smoke test FAILED: $failures problem(s)."
  exit 1
fi
echo "Smoke test passed."
