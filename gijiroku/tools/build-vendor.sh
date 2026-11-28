#!/usr/bin/env bash
# Anthropic SDK をブラウザ用の1ファイル（ESM）にまとめて vendor/ に置く。
# 実行時に CDN へ依存しないための一度きりの作業。バージョンを上げるときだけ再実行する。
set -euo pipefail
SDK_VERSION="${SDK_VERSION:-1.8.0}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cd "$TMP"
npm init -y >/dev/null
npm i --silent "@anthropic-ai/sdk@${SDK_VERSION}" esbuild@0.25.0
echo "export { default as Anthropic, AuthenticationError, RateLimitError, APIConnectionError } from '@anthropic-ai/sdk';" > entry.js
npx esbuild entry.js --bundle --format=esm --minify --platform=browser \
  --banner:js="/* @anthropic-ai/sdk@${SDK_VERSION} (MIT) bundled for gijiroku */" \
  --outfile="$HERE/vendor/anthropic-sdk.mjs"
