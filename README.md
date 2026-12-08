# knowledge-engine

**내 기록(생각 · 작업 · 일정)을 정보 → 지식 → 지혜로 올리는 Claude 스킬 여덟 벌.** 스킬은 빈칸과 안만 내고, 정하는 것은 사람이 확정 장 한 곳에서 한다.

- 내 자료는 이 저장소에 없다. 스킬은 설정 파일 하나로 내 자료 폴더를 읽는다.
- 확인된 것만 정보, 내가 "예"를 한 것만 지식 · 지혜가 된다. 점수 · 진척률은 매기지 않는다.

## 스킬 여덟

| 스킬 | 언제 쓰나 | 받는 것 | 내는 것 |
|---|---|---|---|
| **wants** (말 → 요구사항) | 생각 · 원하는 것 · 정한 것이 섞인 말을 했을 때 | 섞인 말 원문 | 원함 · 정함 · 물음 · 있음으로 가른 줄, 요구사항 카드 |
| **first-things** (무엇을 먼저) | "뭐부터 해야 해?", 새 일을 순위에 넣을 때 | 요구사항 카드 · 순위표 · 마감 목록 | 네 칸 · 사다리 자리, 순위표 · 마감 · 캘린더에 넣을 안 |
| **digest** (기록 → 정리 한 장) | 한 주 · 한 기간을 정리할 때 | 작업 · 생각 · 일정 기록 | 정리 한 장(확인됨 · 어긋남 · 확인 필요 · 넘길 것) |
| **check-in** (기대정렬 체크인) | 프로젝트 · 목표 하나를 점검할 때 | 줄기 하나 · 지난 답 | 일곱 칸 · 기대와 달랐던 것 · 판정(Go · Hold · Recycle · 그만) |
| **card** (지식 카드) | 정리 시간 · 되살려 보기 | 지식 후보 두세 줄 | 카드 초안(해석은 AI 초안, 나는 판정) · 시험 셋 · 되살려 볼 질문 |
| **map** (지식 지도) | 주제를 묶을 때 · 한 해를 마칠 때 | 카드 · 원칙 · 판정 | 주제 한 장 · 해마다 한 권 |
| **confirm** (최종 확인) | 박자 끝마다 · "확정하자" | 모든 스킬의 "예면 넣을 것" | 확정 장 한 장 · 반영 표시 · 지식 문 · 지혜 문 |
| **routine** (박자) | 아침 · 저녁 · 주 · 달 · 분기 · 해 | 설정의 박자 · 읽을 곳 | 그 박자에 부를 스킬 차례 · 오늘 한 장 |

스킬마다 맨 끝에 `## 완료의 정의`가 있다 — 끝났다고 부르기 전에 돌릴 검사 5 ~ 10개와 확인하는 방법. 확인하지 못한 검사는 통과가 아니라 "못 봄"이다.

스킬마다 자세한 것은 [docs/skills.md](docs/skills.md).

## 내가 쓰는 차례 — 일이 오는 길

일 하나가 들어와서 끝날 때까지 다섯 단계를 지난다.

| 단계 | 하는 일 | 쓰는 스킬 |
|---|---|---|
| ① 받기 | 말 · 메일 · 공지 · 회의 메모를 그대로 받는다 | (스킬 없음 — 원문 그대로) |
| ② 적기 | 섞인 말을 가르고 원천 장부에 한 줄씩 적는다 | **wants** |
| ③ 나누기 | 긴급 · 중요 네 칸과 사다리로 자리를 정한다 | **first-things** |
| ④ 보내기 | 맡을 이를 정한다: 나 / AI 일꾼 / 남. 정하는 것은 확정 장에서 | **confirm** |
| ⑤ 정리 | 끝난 일을 정리 한 장으로, 배운 것을 카드 · 지식으로 | **digest** · **check-in** · **card** · **map** |

이 길을 날마다 · 주마다 돌리는 것이 **routine**이다. 박자마다 끝은 **confirm**이다.

## 온톨로지 — 무엇이 있고 어떻게 잇나

엔진이 쓰는 낱말 약속이다. 자세히는 [docs/ontology.md](docs/ontology.md).

- **일**: 누가 끝낼 수 있는 할 일 하나. 일마다 **맡은이** 하나(나 / AI / 남) · **상태** 하나(해야 함 · 하는 중 · 기다림 · 끝).
- **마감**은 때 하나, **줄기**는 일이 속한 큰 일(프로젝트 · 목표).
- 관계: 맡는다 · 언제까지 · 풀어 준다 · 속한다 · 출처.
- **수준**: D(데이터) → I(정보) → K(지식). 수준은 꼴이 아니라 품질로 잰다. K는 사람이 "예"할 때만.

## 엔진 쓰는 법

1. **설치** (Claude Code에서)
   ```
   /plugin marketplace add gamercross/knowledge-engine
   /plugin install knowledge-engine@knowledge-engine
   ```
2. **설정**: 내 자료 폴더에 `knowledge-engine_설정.md`를 만든다. 꼴은 [config-example.md](skills/first-things/references/config-example.md). 꼭 쓸 두 줄:
   ```
   | 자료 폴더 | notes/ (장부 · 순위표 · 마감 목록이 있는 곳) |
   | 손 | 캘린더 = 브라우저 도우미, 파일 = 폴더를 고치는 도우미, git = 나 |
   ```
3. **sync** (스킬 사본을 다른 폴더에 둘 때)
   ```
   node scripts/sync.mjs --to <폴더>          # 옮긴다
   node scripts/sync.mjs --to <폴더> --check  # 어긋남만 본다
   ```
4. **부르는 말**: "요구사항 정리해줘"(wants) · "뭐부터 해야 해?"(first-things) · "이번 주 정리해줘"(digest) · "체크인"(check-in) · "지식 카드 쓰자"(card) · "주제 한 장"(map) · "확정하자"(confirm) · "아침 루틴"(routine).

엔진이 도는 법(박자 · 스킬이 넘기는 것 · 수준 라우터 · AI 일꾼과 같이 쓰기)은 [docs/engine.md](docs/engine.md).

## 들어 있는 것

```
skills/      스킬 여덟 (SKILL.md + references/)
examples/    지어낸 예시 — 규칙을 바꿀 때 다시 돌려 보는 기준
evals/       claude plugin eval 사례
docs/        skills.md · ontology.md · engine.md · board/(구조 보드)
scripts/     check.mjs(점검) · sync.mjs(사본 맞추기)
```

점검과 시험:
```
node scripts/check.mjs
claude plugin eval . --no-publish --runs 1 --concurrency 1 --max-cost-usd 3 --ablation none
```

## 지키는 것

- 내 자료(장부 · 순위표 · 카드 · 내 예시)는 이 저장소에 넣지 않는다.
- 짐작은 적지 않는다. 모르는 것은 "확인 필요".
- 정하는 곳은 확정 장 한 곳, 쓰기는 그 뒤에만.
- 나눔은 **섞기**다. 근거 · 계보가 달린 정리 문서는 스킬이 쓴다. 카드의 해석 · 행동도 스킬이 `(AI 초안)`으로 쓰고, 사람은 맞다 · 고침 · 버림으로 판정만 한다. 발표 · 설명에 쓸 카드만 사람이 자기 말로 한 줄 쓴다.
- 판정 전의 초안은 지식으로 세지 않는다. 원칙(W) · 스킬 규칙을 고치는 것도 스킬은 안을 내고 사람이 고른다.
- 실제 사람 이름 · 연락처 · 폴더 경로는 예시에도 넣지 않는다(`scripts/check.mjs`가 막는다).

## 이어지는 것

- [archi-board](https://github.com/gamercross/archi-board) — 코드와 문서를 읽어 구조 보드 한 장을 그리는 스킬. `docs/board/`의 보드가 이 엔진으로 그려졌다.
- 개인 앱 — 이 엔진이 쓰는 내 자료를 지식 · 오늘 · 일로 보여 주는 데스크톱 앱(Rust · Tauri, 비공개).
- 지식 관리 시스템(KMS) — 문서와 근거를 다루는 쪽. 이 온톨로지와 따로 짓기로 했고, 아직 설계 중이다.

## English summary

knowledge-engine is a set of eight Claude Code skills that turn your own records — thoughts, work and schedule — into verified information, then knowledge and wisdom. The skills only prepare drafts and blanks: **wants** splits mixed talk into requirements, **first-things** ranks work with an urgent/important grid and a ladder, **digest** cross-checks a period's records, **check-in** reviews one project with seven alignment questions, **card** helps you write knowledge cards in your own words and recall them, **map** bundles knowledge by topic and by year, **routine** runs the daily-to-yearly rhythm, and **confirm** gathers every proposal onto one confirmation sheet where only you decide (Go · Edit · Hold · Drop · ?). A small ontology (task, owner — me / AI / others —, deadline, stream, status; levels D → I → K) keeps the words consistent, and a level router picks the cheapest worker level first when you hand work to AI agents. Your data never lives in this repository; the skills read it through one config file.

## 라이선스

MIT — [LICENSE](LICENSE)
