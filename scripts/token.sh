#!/usr/bin/env bash
# Prints the current Instagram token: the refreshed one stored encrypted in token.enc, else the IG_TOKEN secret.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -f token.enc && -n "${TOKEN_KEY:-}" ]]; then
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -a -A -pass env:TOKEN_KEY -in token.enc
else
  printf "%s" "${IG_TOKEN:-}"
fi
