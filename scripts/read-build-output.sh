#!/usr/bin/env bash
# Reads the build marker and the main JS bundle from a built index.html and prints them as
# KEY=value lines for $GITHUB_ENV:
#   EXPECTED_BUILD_ID=<marker>
#   EXPECTED_ASSET=/assets/index-<hash>.js
#
# Usage: scripts/read-build-output.sh <index.html>
#
# Fails when either value is missing, or when INFRAFORGE_BUILD_ID is set and the marker differs
# from it (the build did not receive the id, so the smoke test could not tell deployments apart).
set -euo pipefail

file="${1:?usage: read-build-output.sh <index.html>}"
[ -f "$file" ] || { echo "::error::$file not found." >&2; exit 1; }

build="$({ grep -o '<meta name="infraforge-build" content="[^"]*"' "$file" || true; } | head -n 1 | sed 's/.*content="//; s/"$//')"
asset="$({ grep -o 'src="/assets/[^"]*\.js"' "$file" || true; } | head -n 1 | sed 's/^src="//; s/"$//')"

[ -n "$build" ] || { echo "::error::$file has no <meta name=\"infraforge-build\"> marker." >&2; exit 1; }
[ -n "$asset" ] || { echo "::error::$file references no /assets/*.js bundle." >&2; exit 1; }
if [ -n "${INFRAFORGE_BUILD_ID:-}" ] && [ "$build" != "$INFRAFORGE_BUILD_ID" ]; then
  echo "::error::Build marker '$build' differs from INFRAFORGE_BUILD_ID '$INFRAFORGE_BUILD_ID'." >&2
  exit 1
fi

echo "EXPECTED_BUILD_ID=$build"
echo "EXPECTED_ASSET=$asset"
