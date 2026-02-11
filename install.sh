#!/usr/bin/env bash
set -euo pipefail

# Technical Owner's Office - 설치 스크립트
# 사용법: bash install.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLAUDE_DIR="$HOME/.claude"
BACKUP_SUFFIX="backup.$(date +%Y%m%d%H%M%S)"

# 색상
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

info()  { echo -e "${BLUE}[INFO]${NC} $1"; }
ok()    { echo -e "${GREEN}[OK]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
err()   { echo -e "${RED}[ERROR]${NC} $1"; }

AGENTS_COUNT=0
COMMANDS_COUNT=0

echo ""
echo "============================================"
echo -e "${BLUE}  Technical Owner's Office 설치${NC}"
echo "============================================"
echo ""

# --- 1단계: 환경 확인 ---

if [ ! -d "$CLAUDE_DIR" ]; then
    err "~/.claude/ 디렉터리가 없습니다. Claude Code가 설치되어 있는지 확인해주세요."
    exit 1
fi
ok "Claude Code 설치 확인됨"

# --- 2단계: 디렉터리 생성 ---

mkdir -p "$CLAUDE_DIR/agents"
mkdir -p "$CLAUDE_DIR/commands"

# --- 3단계: Agents 설치 ---

info "에이전트 설치 중..."

if [ -d "$SCRIPT_DIR/agents" ]; then
    for item in "$SCRIPT_DIR/agents"/*.md; do
        [ ! -e "$item" ] && continue
        name="$(basename "$item")"
        target="$CLAUDE_DIR/agents/$name"

        if [ -e "$target" ] && [ ! -L "$target" ]; then
            mv "$target" "$target.$BACKUP_SUFFIX"
            warn "기존 파일 백업됨: $name -> $name.$BACKUP_SUFFIX"
        fi

        rm -f "$target"
        ln -sf "$item" "$target"
        ok "  $name"
        AGENTS_COUNT=$((AGENTS_COUNT + 1))
    done
fi

# --- 4단계: Commands 설치 ---

info "커맨드 설치 중..."

if [ -d "$SCRIPT_DIR/commands" ]; then
    for item in "$SCRIPT_DIR/commands"/*.md; do
        [ ! -e "$item" ] && continue
        name="$(basename "$item")"
        target="$CLAUDE_DIR/commands/$name"

        if [ -e "$target" ] && [ ! -L "$target" ]; then
            mv "$target" "$target.$BACKUP_SUFFIX"
            warn "기존 파일 백업됨: $name -> $name.$BACKUP_SUFFIX"
        fi

        rm -f "$target"
        ln -sf "$item" "$target"
        ok "  $name"
        COMMANDS_COUNT=$((COMMANDS_COUNT + 1))
    done
fi

# --- 5단계: 대시보드 설치 ---

info "대시보드 설치 중..."

DASHBOARD_DIR="$SCRIPT_DIR/apps/to-dashboard"
APPS_INSTALLED=false

if [ -d "$DASHBOARD_DIR" ]; then
    if command -v npm &>/dev/null; then
        if [ ! -d "$DASHBOARD_DIR/node_modules" ]; then
            info "  npm install 실행 중..."
            (cd "$DASHBOARD_DIR" && npm install --silent 2>&1) && ok "  대시보드 의존성 설치 완료" || warn "  npm install 실패"
        else
            ok "  대시보드 이미 설치됨"
        fi
        APPS_INSTALLED=true
    else
        warn "  npm이 없습니다. 대시보드 설치 건너뜀"
        warn "  Node.js 설치 후: cd apps/to-dashboard && npm install"
    fi
fi

# --- 6단계: 설치 기록 ---

cat > "$CLAUDE_DIR/.to-office-install" <<EOF
INSTALL_DIR=$SCRIPT_DIR
INSTALL_DATE=$(date -Iseconds)
BACKUP_SUFFIX=$BACKUP_SUFFIX
EOF

# --- 결과 출력 ---

echo ""
echo "============================================"
echo -e "${GREEN}  Technical Owner's Office 설치 완료!${NC}"
echo "============================================"
echo ""
echo -e "  Agents:    ${GREEN}${AGENTS_COUNT}개${NC} 설치됨"
echo -e "  Commands:  ${GREEN}${COMMANDS_COUNT}개${NC} 설치됨"
if [ "$APPS_INSTALLED" = true ]; then
    echo -e "  Dashboard: ${GREEN}설치됨${NC} (http://localhost:5175)"
fi
echo ""
echo "  팀 구조:"
echo "  ├── 설계부"
echo "  │   ├── 온톨로지 & 데이터 아키텍트 (부장)"
echo "  │   └── DB 스키마 설계자"
echo "  ├── 로직부"
echo "  │   ├── 비즈니스 로직 분석가 (부장)"
echo "  │   └── Edge Case 검증관"
echo "  └── 아키텍처부"
echo "      ├── 솔루션 아키텍트 (부장)"
echo "      └── API 설계 전문가"
echo ""
echo "  사용법 (/to 하나로 통합):"
echo "    /to 정산 시스템 기획해줘        → 자동으로 브레인스토밍 모드"
echo "    /to 주문 취소 로직 정리해줘     → 자동으로 Pseudo 로직 설계"
echo "    /to 결제 시스템 설계해줘        → 자동으로 전체 설계 모드"
echo "    /to ETF 데이터 온톨로지 모델링   → 자동으로 온톨로지 모드"
echo ""
echo "  트리 구조 (자동 라우팅):"
echo "    /to ─┬─ 브레인스토밍     (초기 탐색)"
echo "         ├─ Pseudo 로직 설계 (논리 흐름 정리)"
echo "         ├─ 전체 설계        (DB/API/시스템)"
echo "         └─ 온톨로지 모델링  (Biblo 전용)"
echo ""
echo "  업데이트: git pull 하면 symlink로 자동 반영됩니다."
echo "  제거:     bash uninstall.sh"
echo ""
