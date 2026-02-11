#!/usr/bin/env bash
set -euo pipefail

# Technical Owner's Office - 제거 스크립트

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLAUDE_DIR="$HOME/.claude"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info()  { echo -e "[INFO] $1"; }
ok()    { echo -e "${GREEN}[OK]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }

REMOVED=0

echo ""
echo "Technical Owner's Office 제거 중..."
echo ""

# Agents 제거 (이 레포를 가리키는 symlink만)
for item in "$CLAUDE_DIR/agents"/to-*.md; do
    [ ! -L "$item" ] && continue
    link_target="$(readlink "$item")"
    if [[ "$link_target" == "$SCRIPT_DIR"* ]]; then
        rm -f "$item"
        ok "  제거됨: $(basename "$item")"
        REMOVED=$((REMOVED + 1))
    fi
done

# Commands 제거
for item in "$CLAUDE_DIR/commands"/to-*.md; do
    [ ! -L "$item" ] && continue
    link_target="$(readlink "$item")"
    if [[ "$link_target" == "$SCRIPT_DIR"* ]]; then
        rm -f "$item"
        ok "  제거됨: $(basename "$item")"
        REMOVED=$((REMOVED + 1))
    fi
done

# 설치 기록 제거
rm -f "$CLAUDE_DIR/.to-office-install"

echo ""
echo -e "${GREEN}제거 완료!${NC} ${REMOVED}개 파일 제거됨"
echo ""
