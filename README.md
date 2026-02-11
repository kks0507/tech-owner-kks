# Technical Owner's Office

Technical Owner를 보좌하는 6인 전속 AI 에이전트 팀.
Claude Code의 Agent Teams 기능을 활용하여, `/to` 하나로 브레인스토밍부터 전체 설계까지 자동 라우팅합니다.

## 설치

```bash
git clone https://github.com/kks0507/tech-owner-kks.git
cd tech-owner-kks
bash install.sh
```

설치 후 **Claude Code를 재시작**하세요.

## 사용법

`/to` 하나로 통합된 트리 구조입니다. 요청의 의도를 자동 분석하여 최적 모드를 선택합니다.

```
/to 정산 시스템 기획해줘        → 브레인스토밍 모드
/to 주문 취소 로직 정리해줘     → Pseudo 로직 설계
/to 결제 시스템 설계해줘        → 전체 설계 모드
/to ETF 데이터 온톨로지 모델링   → 온톨로지 모드
```

### 트리 구조 (자동 라우팅)

```
/to ─┬─ 브레인스토밍       (아이디어 탐색, 방향 설정)
     ├─ Pseudo 로직 설계   (비즈니스 흐름 → 논리 로직)
     ├─ 전체 설계          (DB 스키마, API, 시스템 아키텍처)
     └─ 온톨로지 모델링    (Biblo Raw→KV→Ontology→ERD)
```

각 모드는 **독립 실행**도, **순차 연결**도 가능합니다:

```
브레인스토밍 ──→ Pseudo 로직 설계 ──→ 전체 설계
```

### Pseudo 로직 설계 — 3가지 표현 형식

| 형식 | 설명 |
|------|------|
| 플로우차트 + 의사코드 | Mermaid 플로우차트 + pseudo code |
| 자연어 로직 명세 | 한글로 'A이면 B, 아니면 C' 수준의 논리 흐름 |
| 상태 전이 + 규칙 표 | 상태 다이어그램 + 비즈니스 규칙 표(조건→행동) |

## 팀 구조 (6인)

```
Technical Owner (당신)
├── 설계부 (Data Architecture)
│   ├── 온톨로지 & 데이터 아키텍트 (부장) — Biblo 온톨로지 전문가
│   └── DB 스키마 설계자 — 트랜잭션, Optimistic Locking, 마이그레이션
├── 로직부 (Logic)
│   ├── 비즈니스 로직 분석가 (부장) — 비즈니스→기술 번역
│   └── Edge Case 검증관 — 경계값, 동시성, 상태 전이 검증
└── 아키텍처부 (Architecture)
    ├── 솔루션 아키텍트 (부장) — 시스템 구조, 기술 부채 관리
    └── API 설계 전문가 — RESTful API 명세, 고급 API 패턴
```

## 전체 설계 모드 — 3가지 실행 방식

| 방식 | 설명 | 비용 |
|------|------|------|
| 실시간 팀 | 6명 동시 스폰, 실제 팀처럼 토론 | 높음 |
| 시뮬레이션 | 단일 Claude가 6역할 연기 | 최저 |
| 파이프라인 | 로직부→설계부→아키텍처부 순차 실행 | 중간 |

## 사전 준비

- [Claude Code](https://claude.ai/claude-code) 설치
- Agent Teams 활성화 (`~/.claude/settings.json`):

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  },
  "teammateMode": "tmux"
}
```

- tmux 설치 (실시간 팀 모드 사용 시): `brew install tmux`

## 제거

```bash
bash uninstall.sh
```
