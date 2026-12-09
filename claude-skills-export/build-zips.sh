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
cd ..
# 移植パック：SETUP.md と、パックに含めるスキルの zip をまとめる
PACK=artec-proposal-pack; P="dist/packs/$PACK"
mkdir -p "$P/skills" && cp "packs/$PACK/SETUP.md" "$P/"
for n in artec-url-proposal artec-product-proposal tvoem-proposal kensan-agent; do cp "dist/team/$n.zip" "$P/skills/"; done
(cd dist/packs && zip -qr "$PACK.zip" "$PACK" && rm -rf "$PACK")
zip -qr dist/all-skills.zip skills skills-team packs README.md install.sh
ls dist
