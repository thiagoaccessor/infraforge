#!/usr/bin/env bash
# Smoke test for a deployed InfraForge build.
#
# Usage: scripts/smoke-test.sh <base-url>
#
# Optional environment:
#   EXPECTED_BUILD_ID                Build marker (<meta name="infraforge-build">) of the build just
#                                    deployed. Readiness requires the URL to serve exactly this build,
#                                    and every HTML route must serve it too.
#   EXPECTED_ASSET                   Path of the main JS bundle (e.g. /assets/index-abc.js) of that
#                                    build. Checked too, but it is NOT enough alone: a change that
#                                    touches only vercel.json keeps the same bundle hash.
#   VERCEL_AUTOMATION_BYPASS_SECRET  Vercel "Protection Bypass for Automation" secret, sent as the
#                                    x-vercel-protection-bypass header (needed for protected previews).
#   SMOKE_TIMEOUT                    Readiness deadline in seconds (default and maximum: 120).
#   SMOKE_BACKOFF_INITIAL_MS         First readiness retry delay (default 2000); doubles each retry.
#   SMOKE_BACKOFF_MAX_MS             Retry delay cap (default 16000).
#   SMOKE_RETRIES                    Attempts per route after readiness, for network errors, 429 and
#                                    5xx only (default 3).
#
# Phase 1, readiness: poll "/" with exponential backoff until it answers 200 with the expected build,
# up to SMOKE_TIMEOUT. Retryable while waiting: network error, 404, 408, 425, 429, 5xx and an older
# build. 401 or a redirect to Vercel SSO/login fails at once (protection is configuration, not
# propagation). When the deadline passes, the test fails.
# Phase 2, validation: every route, the JS bundle and the security headers. Here a 404 always fails.
#
# Only HTTP 200 with the application HTML counts as success.
set -euo pipefail

base="${1:?usage: smoke-test.sh <base-url>}"
base="${base%/}"

int_env() { # int_env <name> <default> <min> <max>: reads a bounded integer setting
  local value="${!1:-$2}"
  if ! [[ "$value" =~ ^[0-9]+$ ]]; then
    echo "::error::$1 must be a non-negative integer (got '$value')." >&2
    exit 2
  fi
  ((value < $3)) && value=$3
  ((value > $4)) && value=$4
  echo "$value"
}
timeout_s="$(int_env SMOKE_TIMEOUT 120 1 120)"
backoff_initial_ms="$(int_env SMOKE_BACKOFF_INITIAL_MS 2000 50 60000)"
backoff_max_ms="$(int_env SMOKE_BACKOFF_MAX_MS 16000 50 60000)"
route_retries="$(int_env SMOKE_RETRIES 3 1 10)"
expected_build="${EXPECTED_BUILD_ID:-}"
expected_asset="${EXPECTED_ASSET:-}"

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

bypass_args=()
if [ -n "${VERCEL_AUTOMATION_BYPASS_SECRET:-}" ]; then
  bypass_args=(-H "x-vercel-protection-bypass: ${VERCEL_AUTOMATION_BYPASS_SECRET}")
fi

failures=0
fail() { echo "::error::$*"; failures=$((failures + 1)); }

# Time and parsing use bash builtins only (no subshells), so the deadline is not eaten by process
# start-up cost. now_ms sets $now (milliseconds); fmt_s <ms> sets $secs ("1.250").
now_ms() { local t="${EPOCHREALTIME//[.,]/}"; now=$((t / 1000)); }
fmt_s() { printf -v secs '%d.%03d' $(($1 / 1000)) $(($1 % 1000)); }
sleep_ms() { fmt_s "$1"; sleep "$secs"; }

re_build='<meta name="infraforge-build" content="([^"]*)"'
re_asset='src="(/assets/[^"]*\.js)"'
declare -A hdr=()

# fetch_once <path> <max-time-ms>: one request, no redirects followed. Sets $status, $location,
# $body, $served_build, $served_asset and the hdr[lower-case-name] map.
fetch_once() {
  local out line key value
  : >"$work/body"
  : >"$work/headers"
  fmt_s "$2"
  out="$(curl -sS --max-time "$secs" -o "$work/body" -D "$work/headers" \
    -w '%{http_code} %{redirect_url}' "${bypass_args[@]}" "$base$1" 2>"$work/curl-error")" || true
  [ -n "$out" ] || out='000 '
  status="${out%% *}"
  location="${out#* }"
  hdr=()
  while IFS= read -r line || [ -n "$line" ]; do
    line="${line%$'\r'}"
    [[ "$line" == *:* ]] || continue
    key="${line%%:*}"
    value="${line#*:}"
    hdr["${key,,}"]="${value#"${value%%[! ]*}"}"
  done <"$work/headers"
  body=""
  IFS= read -r -d '' body <"$work/body" || true
  served_build=""
  served_asset=""
  if [[ "$body" =~ $re_build ]]; then served_build="${BASH_REMATCH[1]}"; fi
  if [[ "$body" =~ $re_asset ]]; then served_asset="${BASH_REMATCH[1]}"; fi
  return 0
}

# Vercel response headers that identify the edge, the cache state and platform errors.
diagnostics() {
  local h line="" err
  for h in x-vercel-id x-vercel-cache x-vercel-error age server; do
    if [ -n "${hdr[$h]:-}" ]; then line+=" $h=${hdr[$h]}"; fi
  done
  if [ "$status" = "000" ]; then
    IFS= read -r err <"$work/curl-error" || true
    line+=" curl=${err%$'\r'}"
  fi
  echo "    diagnostics:${line:- none}"
}

is_protection() { # 401, or a redirect to Vercel SSO/login
  [ "$status" = "401" ] && return 0
  [[ "$status" =~ ^30[12378]$ && "$location" =~ ^https://vercel\.com/(sso-api|login) ]]
}
is_transient() { [[ "$status" =~ ^(000|408|425|429|5[0-9][0-9])$ ]]; }

# fetch <path>: after readiness, retries only network errors, 429 and 5xx (never 404).
fetch() {
  local attempt delay="$backoff_initial_ms"
  for ((attempt = 1; attempt <= route_retries; attempt++)); do
    fetch_once "$1" 15000
    is_transient || return 0
    echo "  $1 -> HTTP $status (attempt $attempt/$route_retries)"
    ((attempt < route_retries)) && sleep_ms "$delay"
    delay=$((delay * 2 > backoff_max_ms ? backoff_max_ms : delay * 2))
  done
}

# classify <path>: returns 0 only for a functional HTTP 200.
classify() {
  [ "$status" = "200" ] && return 0
  if [ "$status" = "401" ]; then
    fail "$1 -> HTTP 401: Vercel Authentication (Deployment Protection) blocked the request. NOT a functional validation; configure VERCEL_AUTOMATION_BYPASS_SECRET."
  elif is_protection; then
    fail "$1 -> HTTP $status to Vercel SSO ($location): Deployment Protection is active. NOT a functional validation; configure VERCEL_AUTOMATION_BYPASS_SECRET."
  elif [[ "$status" =~ ^30[12378]$ ]]; then
    fail "$1 -> unexpected redirect HTTP $status to '$location' (application or routing error)."
  elif [ "$status" = "404" ]; then
    fail "$1 -> HTTP 404: SPA rewrite is not serving index.html for this route (application error)."
  else
    fail "$1 -> HTTP $status (application or platform error)."
  fi
  diagnostics
  return 1
}

# wait_until_ready: phase 1. Returns 0 when "/" serves the expected build before the deadline.
wait_until_ready() {
  local start deadline remaining attempt=0 delay="$backoff_initial_ms" reason
  now_ms
  start=$now
  deadline=$((start + timeout_s * 1000))
  local target="HTTP 200"
  if [ -n "$expected_build" ]; then target="build $expected_build"; fi
  echo "Readiness: waiting up to ${timeout_s}s for ${target}${expected_asset:+ with $expected_asset}"
  while :; do
    attempt=$((attempt + 1))
    now_ms
    remaining=$((deadline - now))
    fetch_once / $((remaining > 15000 ? 15000 : (remaining < 500 ? 500 : remaining)))
    if [ "$status" = "200" ]; then
      if [ -n "$expected_build" ] && [ "$served_build" != "$expected_build" ]; then
        reason="serving build '${served_build:-none}', expected '$expected_build'"
      elif [ -n "$expected_asset" ] && [ "$served_asset" != "$expected_asset" ]; then
        reason="serving bundle '${served_asset:-none}', expected '$expected_asset'"
      else
        now_ms
        fmt_s $((now - start))
        echo "ready  / -> 200${served_build:+ build $served_build} after $attempt attempt(s), ${secs}s"
        return 0
      fi
    elif is_transient || [ "$status" = "404" ]; then
      reason="HTTP $status"
    else
      echo "Readiness aborted: / -> HTTP $status is not a propagation delay."
      classify /
      return 1
    fi
    now_ms
    remaining=$((deadline - now))
    if ((remaining <= 0)); then
      fail "/ not ready within ${timeout_s}s after $attempt attempt(s): $reason. The public domain is not serving the deployed build."
      diagnostics
      return 1
    fi
    if ((delay > remaining)); then delay=$remaining; fi
    fmt_s $((now - start))
    local elapsed="$secs"
    fmt_s "$delay"
    echo "  not ready (attempt $attempt, ${elapsed}s): $reason; retrying in ${secs}s"
    diagnostics
    sleep_ms "$delay"
    delay=$((delay * 2 > backoff_max_ms ? backoff_max_ms : delay * 2))
  done
}

check_html_route() {
  fetch "$1"
  classify "$1" || return 0
  local before="$failures" ctype="${hdr[content-type]:-}" csp="${hdr[content-security-policy]:-}" h directive
  [[ "$ctype" == text/html* ]] || fail "$1 -> content-type '$ctype', expected text/html."
  [[ "$body" == *'<div id="root"></div>'* ]] || fail "$1 -> body is not the InfraForge index.html."
  if [ -n "$expected_build" ] && [ "$served_build" != "$expected_build" ]; then
    fail "$1 -> serves build '${served_build:-none}', expected '$expected_build' (mixed deployments)."
  fi
  for h in "${required_headers[@]}"; do
    [ -n "${hdr[$h]:-}" ] || fail "$1 -> missing security header: $h"
  done
  for directive in "default-src 'none'" "script-src 'self'" "frame-ancestors 'none'" "object-src 'none'"; do
    [[ "$csp" == *"$directive"* ]] || fail "$1 -> CSP lacks \"$directive\"."
  done
  if [ "$failures" = "$before" ]; then
    echo "ok  $1 -> 200 text/html, security headers present"
  else
    diagnostics
  fi
}

echo "Smoke test: $base"

if ! wait_until_ready; then
  echo "Smoke test FAILED: $failures problem(s) (readiness)."
  exit 1
fi

for route in "${routes[@]}"; do
  check_html_route "$route"
done

# The main bundle must be served as JavaScript, with nosniff and immutable caching.
asset="$expected_asset"
if [ -z "$asset" ]; then
  fetch /
  if [ "$status" = "200" ]; then asset="$served_asset"; fi
fi
if [ -z "$asset" ]; then
  fail "/ -> no /assets/*.js bundle referenced."
else
  fetch "$asset"
  if classify "$asset"; then
    before="$failures"
    ctype="${hdr[content-type]:-}"
    [[ "$ctype" == *javascript* ]] || fail "$asset -> content-type '$ctype', expected JavaScript."
    [[ "${hdr[cache-control]:-}" == *immutable* ]] || fail "$asset -> Cache-Control is not immutable."
    [ "${hdr[x-content-type-options]:-}" = "nosniff" ] || fail "$asset -> X-Content-Type-Options is not nosniff."
    if [ "$failures" = "$before" ]; then echo "ok  $asset -> 200 $ctype"; fi
  fi
fi

if [ "$failures" -gt 0 ]; then
  echo "Smoke test FAILED: $failures problem(s)."
  exit 1
fi
echo "Smoke test passed."
