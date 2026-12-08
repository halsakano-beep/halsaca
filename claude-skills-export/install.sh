#!/usr/bin/env bash
# Claude Code 用：skills/ 配下を ~/.claude/skills/ にコピーする
# 使い方: ./install.sh            … 全スキル
#         ./install.sh p3 p4 p5   … 指定スキルのみ
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)/skills"
DEST="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$DEST"
names=("$@"); [ ${#names[@]} -eq 0 ] && names=($(ls "$SRC"))
for n in "${names[@]}"; do
  [ -f "$SRC/$n/SKILL.md" ] || { echo "skip: $n (not found)"; continue; }
  if [ -e "$DEST/$n" ]; then echo "skip: $n (already exists at $DEST/$n)"; continue; fi
  cp -r "$SRC/$n" "$DEST/$n" && echo "installed: $n"
done
