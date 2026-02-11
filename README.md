# Technical Owner's Office 사용자 이용 설명서

> 버전: v1.0 | 작성일: 2026-02-12
>
> 비즈니스를 시스템으로 번역하는 Technical Owner를 위한 전속 AI 에이전트 팀

---

## 목차

1. [개요](#1-개요)
2. [사전 준비](#2-사전-준비)
3. [설치 및 업데이트](#3-설치-및-업데이트)
4. [커맨드 목록](#4-커맨드-목록)
5. [/to 커맨드 사용법](#5-to-커맨드-사용법)
   - 5.1 [모드 A: 브레인스토밍](#51-모드-a-브레인스토밍)
   - 5.2 [모드 B: Pseudo 로직 설계](#52-모드-b-pseudo-로직-설계)
   - 5.3 [모드 C: 전체 설계](#53-모드-c-전체-설계)
   - 5.4 [모드 D: 온톨로지 모델링](#54-모드-d-온톨로지-모델링)
6. [/to-team 커맨드 사용법](#6-to-team-커맨드-사용법)
7. [/naming-policy 커맨드 사용법](#7-naming-policy-커맨드-사용법)
8. [에이전트 팀 구조](#8-에이전트-팀-구조)
9. [대시보드](#9-대시보드)
10. [산출물 추출](#10-산출물-추출)
11. [단계 간 연결 (체이닝)](#11-단계-간-연결-체이닝)
12. [제거](#12-제거)
13. [FAQ 및 트러블슈팅](#13-faq-및-트러블슈팅)

---

## 1. 개요

**Technical Owner's Office**는 Claude Code 위에서 동작하는 6인 전속 AI 에이전트 팀입니다.

`/to` 하나의 커맨드로 요청 의도를 자동 분석하여, **브레인스토밍 - Pseudo 로직 설계 - 전체 시스템 설계 - 온톨로지 모델링** 중 최적의 모드를 선택하고 실행합니다.

### 핵심 철학

- **Pseudo-First**: 코드 이전에 논리를 먼저 설계한다
- **번역가 역할**: 비즈니스 언어를 기술 언어로 체계적으로 변환한다
- **팀 협업**: 6명의 전문가가 각자의 관점에서 검토하고 보완한다

### 이런 분에게 적합합니다

- 시스템 기획 단계에서 논리적 뼈대를 잡고 싶은 PM/PO
- DB 스키마, API Contract, 아키텍처를 한번에 설계하고 싶은 Technical Owner
- 개발팀에 전달할 작업지시서나 스프린트 계획을 자동 생성하고 싶은 경우

---

## 2. 사전 준비

### 2.1 필수 요건

| 항목 | 요건 | 확인 방법 |
|------|------|-----------|
| Claude Code | 설치 완료 | `claude --version` |
| Git | 설치 완료 | `git --version` |

### 2.2 Agent Teams 활성화

`~/.claude/settings.json` 파일에 아래 설정을 추가합니다:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  },
  "teammateMode": "tmux"
}
```

### 2.3 선택 요건 (실시간 팀 모드 사용 시)

| 항목 | 용도 | 설치 방법 |
|------|------|-----------|
| tmux | 실시간 팀 모드에서 에이전트 병렬 실행 | `brew install tmux` (macOS) |
| Node.js 18+ | 대시보드 실행 | [nodejs.org](https://nodejs.org) |

---

## 3. 설치 및 업데이트

### 3.1 신규 설치

```bash
git clone https://github.com/kks0507/tech-owner-kks.git ~/technical-owner-team
cd ~/technical-owner-team
bash install.sh
```

설치 스크립트가 수행하는 작업:

1. `~/.claude/agents/`에 6개 에이전트 파일을 **심볼릭 링크**로 설치
2. `~/.claude/commands/`에 `/to`, `/to-team` 커맨드를 심볼릭 링크로 설치
3. 대시보드 앱의 `npm install` 실행 (Node.js가 있는 경우)

> 설치 후 반드시 **Claude Code를 재시작**하세요.

### 3.2 명명규칙 스킬 추가 설치 (선택)

```bash
ln -sf ~/technical-owner-team/skills/naming-policy.md ~/.claude/commands/naming-policy.md
```

이 명령을 실행하면 `/naming-policy` 커맨드가 활성화됩니다.

### 3.3 업데이트

심볼릭 링크 기반이므로 `git pull`만 실행하면 자동 반영됩니다:

```bash
cd ~/technical-owner-team
git pull
```

---

## 4. 커맨드 목록

설치 후 Claude Code에서 사용 가능한 커맨드:

| 커맨드 | 설명 | 용도 |
|--------|------|------|
| `/to` | 통합 커맨드 (자동 라우팅) | 일상적인 모든 설계 요청에 사용 |
| `/to-team` | 팀 빌더 (직접 팀 스폰) | 6인 팀을 직접 구성하여 실행할 때 사용 |
| `/naming-policy` | FDP 명명규칙 관리 | ID 생성, 문서 생성, 검증, 산출물 관리 |

---

## 5. /to 커맨드 사용법

### 기본 사용법

```
/to {요청 내용}
```

요청 내용을 분석하여 4가지 모드 중 하나로 **자동 라우팅**합니다.
판단이 어려운 경우 어떤 모드로 진행할지 질문합니다.

### 자동 라우팅 규칙

```
/to ─┬─ 모드 A: 브레인스토밍       (아이디어 탐색, 방향 설정)
     ├─ 모드 B: Pseudo 로직 설계   (비즈니스 흐름 -> 논리 로직)
     ├─ 모드 C: 전체 설계          (DB + API + 시스템 아키텍처)
     └─ 모드 D: 온톨로지 모델링    (Biblo Raw->KV->Ontology->ERD)
```

### 사용 예시

| 입력 | 라우팅 결과 |
|------|------------|
| `/to 정산 시스템 기획해줘` | 모드 A (브레인스토밍) |
| `/to 주문 취소 로직 정리해줘` | 모드 B (Pseudo 로직 설계) |
| `/to 결제 시스템 설계해줘` | 모드 C (전체 설계) |
| `/to ETF 데이터 온톨로지 모델링` | 모드 D (온톨로지 모델링) |

---

### 5.1 모드 A: 브레인스토밍

> **트리거 키워드**: 기획, 아이디어, 브레인스토밍, 검토, 리뷰, 의견, 어떻게 하면, ~할까

아직 방향이 정해지지 않은 **초기 탐색 단계**입니다.

#### 참여 에이전트 (시뮬레이션)

- **비즈니스 로직 분석가** - 비즈니스 관점에서 분석
- **솔루션 아키텍트** - 기술 관점에서 피드백

#### 진행 흐름

```
[비즈니스 로직 분석가] 비즈니스 관점에서 분석
  -> [솔루션 아키텍트] 기술 관점에서 피드백
  -> [비즈니스 로직 분석가] 재반박/보완
  -> [솔루션 아키텍트] 종합 제안
```

2~3라운드 토론 후 다음을 정리합니다:
- **합의된 방향**: 토론에서 의견이 모인 핵심 방향
- **열린 질문**: 아직 결정되지 않은 사항
- **다음 단계 제안**: 보통 "Pseudo 로직 설계로 진행할까요?"

#### 완료 후 선택지

| 선택 | 동작 |
|------|------|
| Pseudo 로직 설계로 진행 | 브레인스토밍 결과를 입력으로 하여 모드 B로 이동 |
| 브레인스토밍 계속 | 추가 라운드 진행 |
| 여기서 마무리 | 결과 출력 후 종료 |

---

### 5.2 모드 B: Pseudo 로직 설계

> **트리거 키워드**: 로직, 흐름, 플로우, 프로세스, 순서, 규칙, 조건, 상태, 시나리오

**핵심 철학**: 코드가 아니라 **논리**를 설계한다.

#### 참여 에이전트 (시뮬레이션)

- **비즈니스 로직 분석가** - 논리 흐름 설계
- **Edge Case 검증관** - 빠진 예외 상황 지적

#### Step 1: 언어 선택

처음 실행 시 Pseudo 로직 작성 언어를 선택합니다:

| 스타일 | 예시 | 용도 |
|--------|------|------|
| **한국어** | `만약 재고 <= 0: 반환 품절_알림` | 비개발 이해관계자 공유용 |
| **English** | `IF inventory <= 0: RETURN out_of_stock` | 국제 팀, 영문 문서화 |
| **Mixed** (기본) | `IF 재고 <= 0: RETURN 품절_알림` | 개발팀 소통에 가장 실용적 |

#### Step 2: 표현 형식 선택

| 형식 | 산출물 | 적합한 상황 |
|------|--------|-------------|
| **플로우차트 + 의사코드** | Mermaid 다이어그램 + pseudo code | 시각적으로 흐름을 파악하고 싶을 때 |
| **자연어 로직 명세** | 단계별 논리 서술 | 비개발자에게 전달할 때 |
| **상태 전이 + 규칙 표** | 상태 다이어그램 + 비즈니스 규칙 표 | 상태 기반 시스템 설계 시 |

#### Step 3: Edge Case 검증

Edge Case 검증관이 산출물을 검토하여 빠진 예외를 지적합니다:

```
EC-001: 결제 중 재고가 0이 되면? -> 낙관적 잠금으로 방어
EC-002: VIP 할인과 쿠폰이 동시 적용되면? -> 규칙 필요
```

#### 완료 후 선택지

| 선택 | 동작 |
|------|------|
| 전체 설계로 진행 | Pseudo 로직을 입력으로 하여 모드 C로 이동 |
| 수정/보완 | 피드백 반영 후 재출력 |
| 여기서 마무리 | 결과 출력 후 종료 |

---

### 5.3 모드 C: 전체 설계

> **트리거 키워드**: 설계, 스키마, ERD, API, 아키텍처, 데이터베이스, 시스템, 구현

6명의 에이전트가 **모두 참여**하여 DB 스키마, API Contract, 시스템 아키텍처를 설계합니다.

#### 실행 방식 선택

| 방식 | 설명 | 비용 | 추천 상황 |
|------|------|------|-----------|
| **실시간 팀** | 6명 동시 스폰, 실제 팀처럼 토론 | 높음 | 복잡한 시스템, 다각도 검토 필요 시 |
| **시뮬레이션** | 단일 Claude가 6개 역할 연기 | 최저 | 빠른 초안, 비용 절감 시 |
| **파이프라인** | 로직부 -> 설계부 -> 아키텍처부 순차 | 중간 | 단계별 검토가 중요할 때 |

#### 실시간 팀 모드 상세

1. 팀이 자동 생성되고 6명의 에이전트가 동시에 스폰됩니다
2. **대시보드가 자동으로 실행**됩니다 (`http://localhost:5175`)
3. 각 부서 부장이 작업을 조율하며 팀원과 토론합니다
4. 최종 산출물이 종합됩니다

> 실시간 팀 모드에는 **tmux**가 필요합니다.

#### 시뮬레이션 모드 상세

단일 Claude가 아래 순서로 6개 역할을 연기합니다:

```
1. 비즈니스 로직 분석가  -> 비즈니스 요구 정리
2. 온톨로지 아키텍트     -> 데이터 구조 초안
3. Edge Case 검증관     -> 허점 지적
4. DB 스키마 설계자     -> 물리 구현 피드백
5. 솔루션 아키텍트      -> 시스템 관점 종합
6. API 설계 전문가      -> 인터페이스 정의
```

2~3 라운드 반복 후 결론을 도출합니다.

#### 파이프라인 모드 상세

부서별로 순차 실행되며, 각 단계의 결과가 다음 단계의 입력이 됩니다:

```
[로직부] 비즈니스 분석 + Edge Case
   -> [설계부] 온톨로지 + 스키마
      -> [아키텍처부] 시스템 + API
```

#### 최종 산출물

- **설계 문서** (DATABASE.md 형식)
- **Edge Case Report**
- **API Specification**
- **Architecture Decision Records** (해당 시)

---

### 5.4 모드 D: 온톨로지 모델링

> **트리거 키워드**: 온톨로지, Raw, Key-Value, Concept, WORK, 지식 객체, 모델링

Biblo 온톨로지 파이프라인 전용 모드입니다.

#### 참여 에이전트 (시뮬레이션)

- **온톨로지 & 데이터 아키텍트** - 지식 구조 설계
- **DB 스키마 설계자** - 물리적 ERD 변환

#### 파이프라인 순서

```
Raw 확보 -> Key-Value 구조화 -> Knowledge Object 정의
   -> Concept 추출 -> Ontology 관계 설계 -> ERD 배포
```

각 단계 완료 후 사용자 확인을 받고 다음 단계로 진행합니다.

#### 핵심 원칙

**Raw Preservation Principle**: 원본 데이터는 절대 변경하지 않습니다. 모든 구조화는 원본 위에 레이어로 쌓입니다.

---

## 6. /to-team 커맨드 사용법

```
/to-team {미션 내용}
```

`/to`와 달리 자동 라우팅 없이 **직접 팀을 구성하고 실행 방식을 선택**합니다.

### 진행 순서

1. **환경 확인**: Agent Teams 설정 및 tmux 설치 여부를 자동 점검
2. **실행 모드 선택**: 실시간 팀 / 시뮬레이션 / 파이프라인
3. **미션 확인**: 인자가 없으면 미션을 질문
4. **팀 실행**: 선택한 모드로 6인 팀이 작업 수행
5. **결과 종합**: 최종 산출물 생성 및 보고

### /to 와의 차이점

| 항목 | `/to` | `/to-team` |
|------|-------|------------|
| 자동 라우팅 | 요청을 분석하여 4가지 모드 중 자동 선택 | 없음 (바로 전체 설계 모드) |
| 모드 선택 | 자동 (필요시 질문) | 실행 방식만 선택 |
| 추천 사용 | 일상적인 모든 설계 요청 | 처음부터 팀을 스폰하고 싶을 때 |

---

## 7. /naming-policy 커맨드 사용법

```
/naming-policy {서브커맨드}
```

FDP-EN-T02-명명규칙_v1.0 기반의 **PM 전용 명명규칙 관리** 스킬입니다.

### 7.1 Mode 1: ID 자동 생성기

```
/naming-policy generate-id
/naming-policy ID 생성
```

대화형으로 ID를 자동 생성합니다.

#### 지원하는 ID 종류

| ID 유형 | 형식 | 자릿수 | 예시 |
|---------|------|--------|------|
| 요구사항 변경요청 (CR) | CR-{업무}{번호} | 8자리 | CR-SI001 |
| 형상 변경요청 (CC) | CC-{업무}{번호} | 8자리 | CC-SI001 |
| 결함관리 (DF) | DF-{업무}{번호} | 8자리 | DF-SI001 |
| 위험관리 (RK) | RK-{업무}{번호} | 8자리 | RK-SI001 |
| 이슈관리 (IS) | IS-{업무}{번호} | 8자리 | IS-SI001 |
| 요구사항 (RM) | RM-{업무}{번호} | 8자리 | RM-SI001 |
| 통합 테스트케이스 (IT) | IT-{구축부문}{번호} | 9자리 | IT-COM001 |
| 인수 테스트케이스 (AT) | AT-{구축부문}{번호} | 9자리 | AT-COM001 |
| 화면/보고서 ID | F{중분류}{번호}\_{화면번호}{구분} | 11자리 | FCOM00\_000M |
| 테이블 ID | TB\_FDP\_{업무}{번호}{유형} | 14자리 | TB\_FDP\_COM001M |
| 배치 Job ID | F{테이블파스칼}{주기}{유형}{번호} | 12자리 | FCOM001MDIT00 |
| 개발산출물 문서번호 | FDP-XXX-XX | - | FDP-1R1-1a |
| 관리산출물 문서번호 | FDP-XX-XNN | - | FDP-PM-T01 |

#### 진행 순서

1. ID 종류 선택
2. 업무식별자 선택
3. 일련번호 자동 계산 (`data/naming-registry.json` 참조)
4. ID 생성 및 등록

### 7.2 Mode 2: 정책 문서 생성기

```
/naming-policy generate-doc
/naming-policy 문서 생성
```

| 옵션 | 설명 |
|------|------|
| FDP 원본 그대로 출력 | FDP-EN-T02 원본을 마크다운으로 완전 재현 |
| 새 프로젝트용 커스터마이즈 | 프로젝트명/식별자만 변경하여 새 명명규칙 문서 생성 |

### 7.3 Mode 3: 명명규칙 검증기

```
/naming-policy validate
/naming-policy 검증
```

프로젝트 파일을 스캔하여 명명규칙 위반을 검출합니다.

#### 검증 대상

| 대상 | 검증 패턴 |
|------|-----------|
| `.java` 파일 | `F{3글자}{2숫자}_{3숫자}{구분}(Ctl\|Svc\|SvcImpl\|Dao\|HDao\|Vo).java` |
| `.jsp`/`.js` 파일 | `F{3글자}{2숫자}_{3숫자}{M\|P\|R\|B\|T\|S\|A\|F}.(jsp\|js)` |
| `.xml` (DAO) | `F{3글자}{2숫자}_{3숫자}{구분}(Dao\|HDao).xml` |
| 산출물 파일 | `FDP-` 접두어 + 문서번호 체계 |
| 코드 내 Method명 | `(search\|save\|delete\|approve)_{화면ID}_{번호}_{타입}_{커맨드}` |
| DB 객체 | `TB_FDP_`, `IX_FDP_`, `PK_FDP_`, `FK_FDP_`, `SQ_FDP_`, `VW_FDP_` |

#### 리포트 예시

```
===== FDP 명명규칙 검증 리포트 =====
검증일시: 2026-02-12
대상: /path/to/project

[위반] src/FMta00_000mCtl.java
  -> 화면구분자 'm'은 대문자 'M'이어야 합니다
  -> 올바른 형식: FMta00_000MCtl.java

[경고] src/dao/CustomQuery.xml
  -> Method명 'getData_map_select'이 규칙과 다릅니다
  -> 권장 형식: search_{화면ID}_{번호}_{타입}_{커맨드}

총 검증 파일: 47개 | 통과: 45개 | 위반: 1개 | 경고: 1개
===================================
```

### 7.4 Mode 4: 산출물 목록 관리

```
/naming-policy manage
/naming-policy 산출물
```

| 서브커맨드 | 기능 |
|-----------|------|
| 목록 조회 (list) | 전체 산출물 목록을 표 형식으로 출력 |
| 신규 등록 (add) | 새 산출물을 등록하고 문서번호 자동 부여 |
| 버전 갱신 (update) | 기존 산출물의 버전 업데이트 (V1.0 -> V1.1) |
| 검색 (search) | 문서번호/문서명으로 검색 |

---

## 8. 에이전트 팀 구조

```
Technical Owner (당신)
  |
  +-- 설계부 (Data Architecture)
  |     +-- 온톨로지 & 데이터 아키텍트 (부장)
  |     |     Biblo 온톨로지 파이프라인, Raw Preservation, 도메인 무관 설계
  |     |
  |     +-- DB 스키마 설계자
  |           Ontology -> ERD 변환, 트랜잭션 안전, Optimistic Locking
  |
  +-- 로직부 (Logic)
  |     +-- 비즈니스 로직 분석가 (부장)
  |     |     비즈니스 -> 기술 번역, Full-Context Simulation, Pre-compiled Logic
  |     |
  |     +-- Edge Case 검증관
  |           경계값 분석, 동시성 충돌, 상태 전이 검증 (EC-XXX 형식)
  |
  +-- 아키텍처부 (Architecture)
        +-- 솔루션 아키텍트 (부장)
        |     시스템 구조, API Contract, 기술 부채 관리, ADR
        |
        +-- API 설계 전문가
              RESTful 명세, 커서 페이지네이션, Batch API, Webhook 패턴
```

### 부서별 역할 요약

| 부서 | 역할 | 산출물 |
|------|------|--------|
| **설계부** | 데이터의 논리적 뼈대를 만든다 | 온톨로지 모델, ERD, 스키마 |
| **로직부** | 비즈니스 요구를 논리 흐름으로 번역한다 | Pseudo 로직, Edge Case Report |
| **아키텍처부** | 전체 시스템을 조율한다 | 시스템 아키텍처, API 명세, ADR |

### 모드별 참여 에이전트

| 모드 | 참여 에이전트 |
|------|-------------|
| A. 브레인스토밍 | 비즈니스 로직 분석가 + 솔루션 아키텍트 |
| B. Pseudo 로직 설계 | 비즈니스 로직 분석가 + Edge Case 검증관 |
| C. 전체 설계 | **6명 전원** |
| D. 온톨로지 모델링 | 온톨로지 아키텍트 + DB 스키마 설계자 |

---

## 9. 대시보드

전체 설계의 **실시간 팀** 모드에서 자동으로 실행되는 웹 UI입니다.

### 접속 주소

```
http://localhost:5175
```

### 패널 구성

| 패널 | 설명 |
|------|------|
| **Pipeline Tracker** | 현재 진행 단계 시각화 (브레인스토밍 -> Pseudo -> 전체 설계 -> 완료) |
| **Agent Grid** | 6명 에이전트의 실시간 상태 (active / idle / shutdown) |
| **Message Timeline** | 에이전트 간 커뮤니케이션 실시간 피드 |
| **Output Viewer** | 산출물 자동 분류 및 렌더링 (다이어그램, Pseudo code, 테이블, Edge Case) |

### Pseudo Code 시각화

Output Viewer에서 Pseudo code 블록이 감지되면 **자동으로 Mermaid flowchart로 변환**됩니다.
`Code` / `Flowchart` 탭으로 전환하여 확인할 수 있습니다.

지원 키워드:

| 유형 | 한국어 | English |
|------|--------|---------|
| 조건 | `만약`, `조건:` | `IF` |
| 분기 | `아니면 만약` | `ELSE IF` |
| 기본 | `아니면` | `ELSE` |
| 반환 | `반환`, `리턴` | `RETURN` |
| 종료 | `종료` | `END` |

### 수동 실행

대시보드를 별도로 실행하려면:

```bash
cd ~/technical-owner-team/apps/to-dashboard
npm run dev
```

---

## 10. 산출물 추출

대시보드 우측 상단의 **"문서 추출"** 드롭다운에서 3가지 형식으로 다운로드할 수 있습니다.

### 10.1 작업지시서 (Developer Handoff)

개발팀에 **What(무엇을)과 Why(왜)**만 전달하는 구조화된 문서입니다.
How(어떻게)는 개발팀 자율에 맡깁니다.

#### 문서 구조

```
1. 개요 (Overview)
2. Pseudo Logic
3. 플로우차트 (Flowchart)
4. 비즈니스 규칙 (Business Rules)
5. Edge Cases
6. 데이터 스키마 (Data Schema)
7. API 명세 (API Specification)
8. 제약 조건 (Constraints)
9. 구현 자율성 (Implementation Freedom)
```

#### 자동 감지 기준

| 섹션 | 감지 기준 |
|------|-----------|
| Pseudo Logic | `IF`, `RETURN`, `만약`, `반환` 키워드가 포함된 코드 블록 |
| Flowchart | Mermaid 코드 블록 |
| Business Rules | 마크다운 테이블 형식 |
| Edge Cases | `EC-XXX` 패턴 |
| Data Schema | SQL DDL (`CREATE TABLE`, `PRIMARY KEY` 등) |
| API Specification | HTTP 메서드 + `/api` 경로 패턴 |
| Constraints | `제약`, `금지`, `반드시`, `필수` 키워드 |

### 10.2 스프린트 지시서 (Sprint Plan)

해외 개발팀에 전달할 수 있는 **Day-by-Day 개발 일정 + QA 실행 계획서**입니다.

| 옵션 | 기간 |
|------|------|
| 1주 스프린트 지시서 | 5일 Day-by-Day |
| 2주 스프린트 지시서 | 10일 Day-by-Day |

#### 문서 구조 (9 섹션)

```
1) Purpose and Sprint Objectives (Definition of Done)
2) Critical Business Rules (Must Not Be Broken)
3) Contract Baseline (DB / API / Frontend Integration)
4) N-Day Development Schedule (Day-by-Day)
5) QA Execution Plan (Shift-left, P0 우선)
6) P0 Test Scenarios (Must All Pass)
7) Exit Criteria (Release Candidate Conditions)
8) Team Operating Checklist
9) Final Sprint Deliverables (Checklist)
```

#### QA 원칙

- **Shift-left QA**: 스프린트 중반부터 매일 smoke test
- **Contract-based validation**: API 응답 형식을 스펙과 대조
- **P0 우선**: 핵심 비즈니스 규칙 + 코어 플로우는 항상 P0
- **Bug triage**: P0=당일 수정, P1=익일 수정, P2=스프린트 내, P3=백로그

---

## 11. 단계 간 연결 (체이닝)

각 모드는 **독립 실행**도, **순차 연결**도 가능합니다:

```
브레인스토밍 ──> Pseudo 로직 설계 ──> 전체 설계
    ^                ^                    ^
    +-- 단독 실행 가능 --+-- 단독 실행 가능 --+
```

이전 단계의 산출물이 있으면 자동으로 다음 단계의 입력으로 전달됩니다.
없으면 현재 단계부터 독립적으로 시작합니다.

### 전형적인 풀코스 워크플로우

```
1. /to 정산 시스템 기획해줘
   -> [브레인스토밍] 비즈니스/기술 관점 토론
   -> "Pseudo 로직 설계로 진행" 선택

2. [자동 연결] 브레인스토밍 결과가 입력으로 전달
   -> [Pseudo 로직 설계] 논리 흐름 작성 + Edge Case 검증
   -> "전체 설계로 진행" 선택

3. [자동 연결] Pseudo 로직이 입력으로 전달
   -> [전체 설계] DB + API + 아키텍처 산출물 생성
   -> 대시보드에서 "작업지시서 추출" 또는 "스프린트 지시서 추출"
```

---

## 12. 제거

```bash
cd ~/technical-owner-team
bash uninstall.sh
```

이 스크립트는 **이 프로젝트가 생성한 심볼릭 링크만 제거**합니다.
다른 에이전트나 커맨드에는 영향을 주지 않습니다.

> `/naming-policy`는 수동 설치이므로 별도 제거가 필요합니다:
> ```bash
> rm ~/.claude/commands/naming-policy.md
> ```

---

## 13. FAQ 및 트러블슈팅

### Q. `/to` 커맨드가 인식되지 않아요

Claude Code를 재시작하세요. 심볼릭 링크가 정상 설치되었는지 확인:
```bash
ls -la ~/.claude/commands/to.md
ls -la ~/.claude/agents/to-*.md
```

### Q. 실시간 팀 모드에서 에이전트가 스폰되지 않아요

1. `~/.claude/settings.json`에 Agent Teams 설정이 있는지 확인
2. tmux가 설치되어 있는지 확인: `which tmux`
3. 설정 후 Claude Code 재시작

### Q. 대시보드가 열리지 않아요

Node.js가 설치되어 있는지 확인하고, 수동으로 실행해보세요:
```bash
cd ~/technical-owner-team/apps/to-dashboard
npm install
npm run dev
```

### Q. 업데이트 후에도 변경이 반영되지 않아요

심볼릭 링크가 정상인지 확인:
```bash
ls -la ~/.claude/agents/to-*.md
```
링크가 끊어졌다면 `bash install.sh`를 다시 실행하세요.

### Q. 명명규칙에서 `data/naming-registry.json`을 찾을 수 없다는 오류가 나요

프로젝트 루트에 `data/` 디렉토리와 초기 파일이 필요합니다:
```bash
mkdir -p data
echo '{"items":[]}' > data/naming-registry.json
echo '{"items":[]}' > data/deliverables-list.json
```

---

## 라이선스

MIT

---

> **Technical Owner's Office** — Built for Technical Owners who translate business into systems.
