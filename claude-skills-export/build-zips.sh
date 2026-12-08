#!/usr/bin/env bash
# skills/ から claude.ai アップロード用 zip を dist/ に再生成する
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist
cd skills
for d in */; do n="${d%/}"; zip -qr "../dist/$n.zip" "$n" -x '*.DS_Store'; done
cd ..
mkdir -p dist/team && cd skills-team
for d in */; do n="${d%/}"; zip -qr "../dist/team/$n.zip" "$n" -x '*.DS_Store'; done
cd .. && zip -qr dist/all-skills.zip skills skills-team README.md install.sh
ls dist
