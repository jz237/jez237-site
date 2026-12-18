#!/bin/bash
set -euo pipefail
mkdir -p production review
export PORT=${PORT:-$((45000+RANDOM%14000))}
node tools/serve.mjs & server=$!
trap 'kill "$server" 2>/dev/null || true; wait "$server" 2>/dev/null || true' EXIT
node "$@"
