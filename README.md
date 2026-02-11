# Technical Owner's Office

> **"코딩을 넘어 아키텍처로"** — 비즈니스를 시스템으로 번역하는 Technical Owner를 위한 전속 AI 에이전트 팀

Technical Owner's Office는 Claude Code의 Agent Teams 기능을 활용하여, `/to` 하나의 커맨드로 **브레인스토밍부터 전체 시스템 설계까지** 자동 라우팅하는 6인 전속 에이전트 팀입니다.

비즈니스 요구사항을 Pseudo 로직으로 정리하고, 이를 DB 스키마 / API Contract / 시스템 아키텍처로 구체화하는 전 과정을 지원합니다.

---

## 핵심 특징

| 기능 | 설명 |
|------|------|
| **단일 커맨드** | `/to` 하나로 4가지 모드 자동 라우팅 |
| **6인 전속 팀** | 3개 부서(설계부/로직부/아키텍처부) 6명의 전문 에이전트 |
| **Pseudo-First 설계** | 코드 이전에 논리를 먼저 설계하는 철학 |
| **이중 언어 지원** | 한국어/English/Mixed 수도코드 지원 |
| **자동 시각화** | Pseudo code를 Mermaid flowchart로 자동 변환 |
| **실시간 대시보드** | React 기반 UI로 팀 활동을 실시간 모니터링 |
| **작업지시서 추출** | 에이전트 산출물을 개발자용 문서로 자동 변환 |
| **스프린트 지시서** | 1주/2주 단위 Day-by-Day 개발 일정 + QA 실행 계획서 자동 생성 |
| **단계 연결** | 브레인스토밍 → Pseudo 로직 → 전체 설계 순차 체이닝 |

---

## 목차

- [설치](#설치)
- [사전 준비](#사전-준비)
- [사용법](#사용법)
  - [트리 구조](#트리-구조-자동-라우팅)
  - [모드 A: 브레인스토밍](#모드-a-브레인스토밍)
  - [모드 B: Pseudo 로직 설계](#모드-b-pseudo-로직-설계)
  - [모드 C: 전체 설계](#모드-c-전체-설계)
  - [모드 D: 온톨로지 모델링](#모드-d-온톨로지-모델링)
- [팀 구조](#팀-구조-6인)
- [대시보드](#대시보드)
- [Pseudo Code 시각화](#pseudo-code-시각화)
- [이중 언어 지원](#이중-언어-지원-한국어--english)
- [작업지시서 추출](#작업지시서-추출-developer-handoff)
- [스프린트 지시서](#스프린트-지시서-sprint-plan)
- [아키텍처](#아키텍처)
- [제거](#제거)

---

## 설치

```bash
git clone https://github.com/kks0507/tech-owner-kks.git
cd tech-owner-kks
bash install.sh
```

설치 스크립트가 수행하는 작업:

1. `~/.claude/agents/`에 6개 에이전트 파일을 **심볼릭 링크**로 설치
2. `~/.claude/commands/`에 `/to` 커맨드 파일을 심볼릭 링크로 설치
3. 대시보드 앱의 `npm install` 실행 (Node.js 필요)

> 설치 후 **Claude Code를 재시작**하세요.

### 업데이트

심볼릭 링크 기반이므로 `git pull`만 하면 자동 반영됩니다.

```bash
cd tech-owner-kks
git pull
```

---

## 사전 준비

### 필수

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) 설치

### Agent Teams 활성화

`~/.claude/settings.json`에 아래 설정 추가:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  },
  "teammateMode": "tmux"
}
```

### 실시간 팀 모드 사용 시

```bash
# macOS
brew install tmux

# Ubuntu/Debian
sudo apt install tmux
```

### 대시보드 사용 시

- Node.js 18+ 및 npm

---

## 사용법

`/to` 하나로 통합된 트리 구조입니다. 요청의 의도를 자동 분석하여 최적의 모드를 선택합니다.

```
/to 정산 시스템 기획해줘            → 브레인스토밍 모드
/to 주문 취소 로직 정리해줘         → Pseudo 로직 설계
/to 결제 시스템 설계해줘            → 전체 설계 모드
/to ETF 데이터 온톨로지 모델링       → 온톨로지 모드
```

### 트리 구조 (자동 라우팅)

```
/to ─┬─ 모드 A: 브레인스토밍       (아이디어 탐색, 방향 설정)
     ├─ 모드 B: Pseudo 로직 설계   (비즈니스 흐름 → 논리 로직)
     ├─ 모드 C: 전체 설계          (DB 스키마, API, 시스템 아키텍처)
     └─ 모드 D: 온톨로지 모델링    (Biblo Raw→KV→Ontology→ERD)
```

각 모드는 **독립 실행**도, **순차 연결**도 가능합니다:

```
브레인스토밍 ──→ Pseudo 로직 설계 ──→ 전체 설계
    ↑                ↑                    ↑
    └── 단독 실행 가능 ─┘──── 단독 실행 가능 ──┘
```

이전 단계의 산출물이 있으면 자동으로 다음 단계의 입력으로 전달됩니다.

---

### 모드 A: 브레인스토밍

> 키워드: 기획, 아이디어, 브레인스토밍, 검토, 리뷰, 의견

아직 방향이 정해지지 않은 초기 탐색 단계입니다.

**참여 에이전트**: 비즈니스 로직 분석가 + 솔루션 아키텍트 (시뮬레이션)

```
[비즈니스 로직 분석가] 비즈니스 관점에서 분석
→ [솔루션 아키텍트] 기술 관점에서 피드백
→ [비즈니스 로직 분석가] 재반박/보완
→ [솔루션 아키텍트] 종합 제안
```

2-3라운드 토론 후 합의된 방향, 열린 질문, 다음 단계를 정리합니다.
완료 후 "Pseudo 로직 설계로 진행"을 선택하면 결과가 자동으로 이어집니다.

---

### 모드 B: Pseudo 로직 설계

> 키워드: 로직, 흐름, 플로우, 프로세스, 순서, 규칙, 조건

**핵심 철학**: 코드가 아니라 논리를 설계한다.

**참여 에이전트**: 비즈니스 로직 분석가 + Edge Case 검증관 (시뮬레이션)

#### 1. 언어 선택 (한국어 / English / Mixed)

Pseudo code를 작성할 언어를 먼저 선택합니다.

| 스타일 | 예시 |
|--------|------|
| 한국어 | `만약 재고 <= 0: 반환 품절_알림` |
| English | `IF inventory <= 0: RETURN out_of_stock` |
| Mixed | `IF 재고 <= 0: RETURN 품절_알림` |

#### 2. 표현 형식 선택 (3가지)

| 형식 | 산출물 |
|------|--------|
| **플로우차트 + 의사코드** | Mermaid flowchart + pseudo code |
| **자연어 로직 명세** | '만약 A이면 B하고, 아니면 C한다' 수준의 논리 흐름 |
| **상태 전이 + 규칙 표** | 상태 다이어그램(Mermaid) + 비즈니스 규칙 표(조건→행동) |

#### 3. Edge Case 검증

Edge Case 검증관이 산출물을 검토하여 빠진 예외 상황을 지적합니다:

```
EC-001: 결제 중 재고가 0이 되면? → 낙관적 잠금으로 방어
EC-002: VIP 할인과 쿠폰이 동시 적용되면? → 규칙 필요
```

수정/보완 후 "전체 설계로 진행"을 선택하면 Pseudo 로직이 입력으로 전달됩니다.

---

### 모드 C: 전체 설계

> 키워드: 설계, 스키마, ERD, API, 아키텍처, 데이터베이스, 시스템

**참여 에이전트**: 전체 6명

3가지 실행 방식 중 선택합니다:

| 방식 | 설명 | 비용 |
|------|------|------|
| **실시간 팀** | 6명 동시 스폰, 실제 팀처럼 토론. 대시보드 자동 실행 | 높음 |
| **시뮬레이션** | 단일 Claude가 6개 역할 연기 | 최저 |
| **파이프라인** | 로직부 → 설계부 → 아키텍처부 순차 실행 | 중간 |

**실시간 팀** 모드에서는 대시보드가 자동으로 실행되어 `http://localhost:5175`에서 에이전트 간 커뮤니케이션과 산출물을 실시간으로 확인할 수 있습니다.

---

### 모드 D: 온톨로지 모델링

> 키워드: 온톨로지, Raw, Key-Value, Concept, WORK, 지식 객체

Biblo 온톨로지 파이프라인 전용 모드입니다.

**참여 에이전트**: 온톨로지 아키텍트 + DB 스키마 설계자 (시뮬레이션)

```
Raw 확보 → Key-Value 구조화 → Knowledge Object 정의
→ Concept 추출 → Ontology 관계 설계 → ERD 배포
```

**Raw Preservation Principle**: 원본 데이터는 절대 변경하지 않습니다. 모든 구조화는 원본 위에 레이어로 쌓입니다.

---

## 팀 구조 (6인)

```
Technical Owner (당신)
├── 설계부 (Data Architecture)
│   ├── 온톨로지 & 데이터 아키텍트 (부장)
│   │   └── Biblo 온톨로지 파이프라인, Raw Preservation, 도메인 무관 설계
│   └── DB 스키마 설계자
│       └── Ontology→ERD 변환, 트랜잭션 안전, Optimistic Locking
│
├── 로직부 (Logic)
│   ├── 비즈니스 로직 분석가 (부장)
│   │   └── 비즈니스→기술 번역, Full-Context Simulation, Pre-compiled Logic
│   └── Edge Case 검증관
│       └── 경계값 분석, 동시성 충돌, 상태 전이 검증 (EC-XXX 형식)
│
└── 아키텍처부 (Architecture)
    ├── 솔루션 아키텍트 (부장)
    │   └── 시스템 구조, API Contract, 기술 부채 관리, ADR
    └── API 설계 전문가
        └── RESTful 명세, 커서 페이지네이션, Batch API, Webhook 패턴
```

### 부서별 역할

**설계부**는 데이터의 논리적 뼈대를 만듭니다. 온톨로지 아키텍트가 지식 구조를 설계하면, DB 스키마 설계자가 이를 물리적 ERD로 변환합니다.

**로직부**는 비즈니스 요구를 논리 흐름으로 번역합니다. 로직 분석가가 Pseudo 로직을 설계하면, Edge Case 검증관이 허점을 찾아냅니다.

**아키텍처부**는 전체 시스템을 조율합니다. 솔루션 아키텍트가 구조를 잡고, API 설계 전문가가 인터페이스를 정의합니다.

---

## 대시보드

전체 설계의 **실시간 팀** 모드에서 자동으로 실행되는 웹 UI입니다.

### 기능

| 패널 | 설명 |
|------|------|
| **Pipeline Tracker** | 현재 진행 단계 시각화 (브레인스토밍 → Pseudo 로직 → 전체 설계 → 완료) |
| **Agent Grid** | 6명 에이전트의 실시간 상태 (active/idle/shutdown) 표시 |
| **Message Timeline** | 에이전트 간 커뮤니케이션 실시간 피드 |
| **Output Viewer** | 산출물 자동 분류 및 렌더링 (다이어그램, Pseudo code, 테이블, Edge Case) |

### 수동 실행

```bash
cd apps/to-dashboard
npm run dev
# → http://localhost:5175
```

### 기술 스택

- React 19 + TypeScript
- Vite 6 (dev server + custom SSE plugin)
- TailwindCSS 3 (커스텀 `to-*` 색상 팔레트)
- Mermaid 11 (다이어그램 렌더링)
- Chokidar 4 (파일 시스템 감시)
- SSE (Server-Sent Events) 실시간 통신

---

## Pseudo Code 시각화

대시보드의 Output Viewer에서 Pseudo code 블록이 감지되면 **자동으로 Mermaid flowchart로 변환**됩니다.

### 작동 방식

1. 에이전트가 Pseudo code를 생성
2. `pseudoToMermaid` 변환기가 코드를 파싱
3. IF/ELSE/RETURN 등 제어 흐름을 flowchart 노드로 변환
4. Output Viewer에서 **Code / Flowchart** 탭으로 전환 가능

### 지원 키워드

| 유형 | 한국어 | English |
|------|--------|---------|
| 조건 | `만약`, `조건:` | `IF` |
| 분기 | `아니면 만약` | `ELSE IF` |
| 기본 | `아니면` | `ELSE` |
| 반환 | `반환`, `리턴` | `RETURN` |
| 종료 | `종료` | `END` |

### 예시

입력 (Pseudo code):
```
주문_처리(사용자, 상품):
    IF 재고 <= 0:
        RETURN 품절_알림
    IF 사용자.등급 == VIP:
        가격 = 가격 * 0.85
    RETURN 주문_완료
```

출력 (자동 생성된 Mermaid):
```mermaid
flowchart TD
    N0([Start])
    N1[/"주문_처리(사용자, 상품):"\]
    N2{재고 <= 0}
    N3["RETURN 품절_알림"]
    N4["(continue)"]
    N5["..."]
    N6{사용자.등급 == VIP}
    N7["가격 = 가격 * 0.85"]
    N8["(continue)"]
    N9["..."]
    N10([Return: 주문_완료])
    N11([End])
    N0 --> N1
    N1 --> N2
    N2 -->|Yes| N3
    N2 -->|No| N4
    N3 --> N5
    N4 --> N5
    N5 --> N6
    N6 -->|Yes| N7
    N6 -->|No| N8
    N7 --> N9
    N8 --> N9
    N9 --> N10
    N10 --> N11
```

---

## 이중 언어 지원 (한국어 / English)

Pseudo 로직 설계 모드에서 3가지 언어 스타일을 선택할 수 있습니다.

### 한국어

논리 흐름을 한국어로 작성합니다. 비개발 이해관계자와 공유하기 좋습니다.

```
주문_처리(사용자, 상품):
    만약 재고 <= 0:
        반환 품절_알림
    만약 사용자.등급 == VIP:
        가격 = 가격 * 0.85
    반환 주문_완료
```

### English

국제 팀이나 영문 문서화에 적합합니다.

```
process_order(user, product):
    IF inventory <= 0:
        RETURN out_of_stock_alert
    IF user.grade == VIP:
        price = price * 0.85
    RETURN order_complete
```

### Mixed (기본값)

키워드는 영어, 변수/설명은 한국어. 개발팀과의 소통에 가장 실용적입니다.

```
주문_처리(사용자, 상품):
    IF 재고 <= 0:
        RETURN 품절_알림
    IF 사용자.등급 == VIP:
        가격 = 가격 * 0.85
    RETURN 주문_완료
```

---

## 작업지시서 추출 (Developer Handoff)

에이전트 팀이 생성한 산출물을 **개발팀에게 전달할 수 있는 구조화된 문서**로 자동 변환합니다.

### 사용 방법

대시보드 우측 상단의 **"작업지시서 추출"** 버튼을 클릭하면 `.md` 파일이 다운로드됩니다.

### 문서 구조

```
# 작업지시서 (Developer Work Instruction)

## 1. 개요 (Overview)
## 2. Pseudo Logic
## 3. 플로우차트 (Flowchart)
## 4. 비즈니스 규칙 (Business Rules)
## 5. Edge Cases
## 6. 데이터 스키마 (Data Schema)
## 7. API 명세 (API Specification)
## 8. 제약 조건 (Constraints)
## 구현 자율성 (Implementation Freedom)
```

### 추출되는 항목

| 섹션 | 자동 감지 기준 |
|------|---------------|
| Pseudo Logic | `IF`, `RETURN`, `만약`, `반환` 키워드가 포함된 코드 블록 |
| Flowchart | Mermaid 코드 블록 |
| Business Rules | 마크다운 테이블 형식 |
| Edge Cases | `EC-XXX` 패턴 |
| Data Schema | SQL DDL (`CREATE TABLE`, `PRIMARY KEY` 등) |
| API Specification | HTTP 메서드 + `/api` 경로 패턴 |
| Constraints | `제약`, `금지`, `반드시`, `필수` 키워드 |

### 구현 자율성 (Implementation Freedom)

작업지시서는 **What(무엇을)과 Why(왜)**만 전달합니다. **How(어떻게)**는 개발팀의 자율에 맡깁니다:

- Tech Stack 선택 (라이브러리, 프레임워크)
- 코드 구조 및 패턴
- 성능 최적화 방식
- CI/CD 파이프라인 구성
- 리팩토링 전략

> "Don't break the logic, but make the code beautiful."

---

## 스프린트 지시서 (Sprint Plan)

에이전트 산출물을 **해외 개발팀에게 전달할 수 있는 스프린트 개발 일정 + QA 실행 계획서**로 자동 변환합니다.

### 사용 방법

대시보드 우측 상단 **"문서 추출"** 드롭다운에서 선택:

| 옵션 | 설명 |
|------|------|
| 작업지시서 | 기본 핸드오프 문서 (What & Why만 전달) |
| **1주 스프린트 지시서** | 5일 Day-by-Day 개발 일정 + QA Plan |
| **2주 스프린트 지시서** | 10일 Day-by-Day 개발 일정 + QA Plan |

### 문서 구조 (9 섹션)

Emax System Mall Sprint Development Schedule 템플릿 기반:

```
1) Purpose and Sprint Objectives
   - Sprint Outcome Targets (Definition of Done)

2) Critical Business Rules (Must Not Be Broken)
   - Business rules + Constraints + Edge Cases

3) Contract Baseline: DB / API / Frontend Integration
   - 3.1 Database Contract (schema + Day-1 alignment)
   - 3.2 API Contract (endpoints + specs)
   - 3.3 Frontend Integration Standard

4) N-Day Development Schedule
   - Day 1: Kickoff / Contract Decisions / Environment Freeze
   - Day 2~N-1: Vertical Slice 개발 (자동 배분)
   - Day N: Full Regression / Bug Fixing / Release Candidate

5) QA Execution Plan
   - 5.1 QA Principles (Shift-left, Contract-based)
   - 5.2 Test Environments and Seed Data
   - 5.3 QA Phases Within the Sprint

6) P0 Test Scenarios (Must All Pass)
   - Business rules, Edge cases, Constraints → P0 자동 변환

7) Exit Criteria (Release Candidate Conditions)

8) Team Operating Checklist
   - Branching / Communication / API Standardization

9) Final Sprint Deliverables (Checklist)
```

### 자동 배분 로직

에이전트 산출물에서 추출된 항목들이 스프린트 일정에 **Vertical Slice 방식**으로 자동 배분됩니다:

| 추출 항목 | 배분 위치 |
|-----------|-----------|
| Pseudo Logic 블록 | Day 2~N-1 Feature Slices |
| API Endpoints | Day 2~N-1 (Resource 그룹별) |
| DB Schema (CREATE TABLE) | Day 2~N-1 Data Layer |
| Business Rules | Section 2 + P0 Scenarios |
| Edge Cases (EC-XXX) | Section 2 + P0 Scenarios |
| Constraints | Section 2 + P0 Scenarios |

### QA 원칙

- **Shift-left QA**: 스프린트 중반부터 매일 smoke test (마지막 날에만 하지 않음)
- **Contract-based validation**: API 응답 형식과 인증 헤더를 스펙과 대조
- **P0 우선**: 핵심 비즈니스 규칙 + 코어 플로우는 항상 P0
- **Bug triage**: P0=당일 수정, P1=익일 수정, P2=스프린트 내, P3=백로그

### 예시 출력

```markdown
## 4) 2-Week (10 Business Days) Development Schedule

### Day 1 — Kickoff / Contract Decisions / Environment Freeze
**Goal:** Lock decisions that are expensive to change later.
- Resolve any data model inconsistencies
- Finalize server-side business rule enforcement strategy
- Review and confirm DB schema contract (see Section 3.1)
**QA Checkpoint:** Contract Decisions note delivered.

### Day 2 — 주문_처리 Logic + /api/orders
**Goal:** Complete vertical slice: feature, api layer.
- Implement logic: 주문_처리(사용자, 상품)
- Integrate API: /api/orders
**QA Checkpoint:** Smoke test: verify 2 feature(s) end-to-end.

...

### Day 10 — Full Regression / Bug Fixing / Release Candidate
**Goal:** All P0 scenarios pass. Release candidate ready.
**QA Checkpoint:** Full regression pass. All P0 = green.
```

---

## 아키텍처

### 프로젝트 구조

```
technical-owner-team/
├── agents/                          # 에이전트 페르소나 정의
│   ├── to-ontology-architect.md     # 설계부 부장
│   ├── to-db-schema-designer.md     # 설계부 멤버
│   ├── to-business-logic-analyst.md # 로직부 부장
│   ├── to-edge-case-auditor.md      # 로직부 멤버
│   ├── to-solutions-architect.md    # 아키텍처부 부장
│   └── to-api-designer.md           # 아키텍처부 멤버
├── commands/
│   ├── to.md                        # 통합 커맨드 (트리 루트)
│   └── to-team.md                   # 팀 빌더 (보조)
├── apps/to-dashboard/               # 실시간 대시보드
│   ├── server/                      # Vite 플러그인 + SSE + 파일 감시
│   │   ├── api.ts                   # REST API
│   │   ├── watcher.ts               # Chokidar 파일 감시
│   │   ├── vite-plugin.ts           # Vite SSE 플러그인
│   │   └── services/                # 팀 발견 + 메시지 파싱
│   └── src/                         # React 프론트엔드
│       ├── components/
│       │   ├── pipeline/            # 파이프라인 진행 상태
│       │   ├── agents/              # 에이전트 그리드 + 메시지 타임라인
│       │   ├── output/              # 산출물 뷰어 (Mermaid 렌더링)
│       │   └── layout/              # 헤더
│       ├── hooks/useSSE.ts          # SSE 연결 + 자동 재연결
│       ├── lib/
│       │   ├── pseudoToMermaid.ts   # Pseudo code → Mermaid 변환기
│       │   ├── exportWorkInstruction.ts  # 작업지시서 생성기
│       │   └── exportSprintPlan.ts  # 스프린트 지시서 생성기
│       └── types/index.ts           # TypeScript 타입 정의
├── install.sh                       # 설치 스크립트 (심볼릭 링크)
├── uninstall.sh                     # 제거 스크립트
└── README.md
```

### 데이터 흐름

```
[Claude Code] ──teamCreate──→ [~/.claude/teams/to-office-*]
                                        │
                                        ├── config.json (팀 구성)
                                        └── inboxes/ (메시지)
                                                │
[Chokidar Watcher] ──감지──→ [SSE Server] ──push──→ [React Dashboard]
                                                            │
                                                            ├── Pipeline Tracker
                                                            ├── Agent Grid
                                                            ├── Message Timeline
                                                            └── Output Viewer
                                                                    │
                                                    [pseudoToMermaid] ──→ Flowchart
                                                    [exportWorkInstruction] ──→ .md 다운로드
```

### 설치 메커니즘

심볼릭 링크 기반으로 설치됩니다. `~/.claude/agents/to-*.md`와 `~/.claude/commands/to.md`가 이 프로젝트의 파일을 가리킵니다. 따라서 `git pull`만으로 업데이트가 반영됩니다.

```
~/.claude/agents/to-ontology-architect.md → /path/to/tech-owner-kks/agents/to-ontology-architect.md
~/.claude/commands/to.md → /path/to/tech-owner-kks/commands/to.md
```

---

## 제거

```bash
bash uninstall.sh
```

이 프로젝트가 생성한 심볼릭 링크만 제거합니다. 다른 에이전트/커맨드에는 영향을 주지 않습니다.

---

## 라이선스

MIT

---

> Built for Technical Owners who translate business into systems.
