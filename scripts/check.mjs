// first-things 점검: 스킬 앞머리 · 예시 · 보드 · 버전 · 개인 정보. 의존성 없이 node만으로 돈다.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const errors = [];
const warn = [];

// 1. 스킬 앞머리 — skills/<이름>/SKILL.md 마다, name은 폴더 이름과 같아야 한다
const skillDirs = existsSync('skills') ? readdirSync('skills').filter(d => statSync(join('skills', d)).isDirectory()) : [];
for (const must of ['digest', 'first-things', 'check-in', 'card', 'map', 'routine', 'wants', 'confirm']) if (!skillDirs.includes(must)) errors.push(`skills/${must}/ 없음`);
for (const dir of skillDirs) {
  const p = join('skills', dir, 'SKILL.md');
  if (!existsSync(p)) { errors.push(`${p} 없음`); continue; }
  const text = readFileSync(p, 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) { errors.push(`${p}: 앞머리(---) 없음`); continue; }
  const name = m[1].match(/^name:\s*"([^"]+)"\s*$/m);
  const desc = m[1].match(/^description:\s*"((?:[^"\\]|\\.)+)"\s*$/m);
  if (!name || name[1] !== dir) errors.push(`${p}: 앞머리 name이 폴더 이름 "${dir}"과 다름`);
  if (!desc || desc[1].trim().length < 20) errors.push(`${p}: 앞머리 description이 비었거나 너무 짧음`);
  if (m[2].trim().length < 200) errors.push(`${p}: 본문이 너무 짧음`);
  for (const link of m[2].matchAll(/\]\((references\/[^)]+)\)/g)) {
    if (!existsSync(join('skills', dir, link[1]))) errors.push(`${p}: 링크 ${link[1]} 없음`);
  }
}

// 1-1. 완료의 정의 — 스킬마다 맨 끝 절이 있고, 검사(번호 줄)가 5 ~ 10개, 첫 줄에 "못 봄" 규칙, 줄마다 "확인:" 방법
for (const dir of skillDirs) {
  const p = join('skills', dir, 'SKILL.md');
  if (!existsSync(p)) continue;
  const text = readFileSync(p, 'utf8');
  const i = text.indexOf('\n## 완료의 정의');
  if (i < 0) { errors.push(`${p}: "## 완료의 정의" 절이 없음`); continue; }
  const sec = text.slice(i + 1);
  if (/\n## /.test(sec.slice(sec.indexOf('\n') + 1))) errors.push(`${p}: 완료의 정의가 맨 끝 절이 아님`);
  if (!sec.includes('확인하지 못한 검사는 통과로 치지 않고 「못 봄」')) errors.push(`${p}: 완료의 정의에 "못 봄" 규칙 줄이 없음`);
  const items = sec.split('\n').filter(l => /^\d+\. /.test(l));
  if (items.length < 5 || items.length > 10) errors.push(`${p}: 완료의 정의 검사가 ${items.length}개 (5 ~ 10개여야 함)`);
  for (const l of items) if (!l.includes('확인:')) errors.push(`${p}: 검사에 "확인:" 방법이 없음: ${l.slice(0, 30)}…`);
}

// 2. 예시 — check-in-*.md 는 체크인 꼴, 나머지는 요구 카드 꼴
const exDir = 'examples';
const exFiles = existsSync(exDir) ? readdirSync(exDir).filter(f => f.endsWith('.md') && f !== 'README.md') : [];
const kind = f => f.startsWith('check-in') ? 'check-in' : f.startsWith('card') ? 'card' : f.startsWith('routine') ? 'routine' : f.startsWith('digest') ? 'digest' : f.startsWith('map') ? 'map' : f.startsWith('wants') ? 'wants' : f.startsWith('confirm') ? 'confirm' : 'first-things';
for (const k of ['digest', 'first-things', 'check-in', 'card', 'map', 'routine', 'wants', 'confirm']) if (!exFiles.some(f => kind(f) === k)) errors.push(`examples/에 ${k} 예시 파일이 없음`);
const SEVEN = ['뭘 하고 있지:', '왜 하지:', '언제까지:', '어떤 목표:', '어떤 전략:', '구체적으로 뭘:', '어떤 상태:'];
const VERDICT = /판정:\s*(Go|Hold|Recycle|그만)\b/;
let cases = 0, checkins = 0, cards = 0, routines = 0, digests = 0, maps = 0, wantsCount = 0, confirms = 0;
for (const f of exFiles) {
  const t = readFileSync(`${exDir}/${f}`, 'utf8');
  if (!t.includes('지어낸')) errors.push(`${f}: "지어낸 것"이라는 표시가 없음 (실제 예시는 내 자료 폴더에)`);
  const blocks = t.split(/^### /m).slice(1);
  for (const b of blocks) {
    const title = b.split('\n')[0];
    const need = (keys) => { for (const k of keys) if (!b.includes(k)) errors.push(`${f}: "${title}"에 ${k} 없음`); };
    if (kind(f) === 'first-things') { cases++; need(['요구(원문):', '요구사항:', '칸 · 사다리:', '해야 할 것:']); continue; }
    if (kind(f) === 'wants') {
      wantsCount++;
      if (title.startsWith('말')) need(['원문:', '쪼갠 말:', '요구사항 카드:', '넘길 곳:']);
      else errors.push(`${f}: "${title}"은 "말"로 시작해야 함`);
      continue;
    }
    if (kind(f) === 'confirm') {
      confirms++;
      if (title.startsWith('확정 장')) need(['머리:', '일곱 칸:', '일정 × 작업:', '줄기 밖:', '고름:']);
      else errors.push(`${f}: "${title}"은 "확정 장"으로 시작해야 함`);
      continue;
    }
    if (kind(f) === 'digest') {
      digests++;
      if (title.startsWith('정리 한 장')) need(['읽은 곳:', '작업:', '생각:', '일정:', '어긋남:', '확인 필요:', '넘길 것:']);
      else errors.push(`${f}: "${title}"은 "정리 한 장"으로 시작해야 함`);
      continue;
    }
    if (kind(f) === 'map') {
      maps++;
      if (title.startsWith('주제 한 장')) need(['한 줄:', '지식:', '원칙:', '줄기:', '아직 모르는 것:', '계보:', '다음에 배울 것:']);
      else errors.push(`${f}: "${title}"은 "주제 한 장"으로 시작해야 함`);
      if (!/AI 초안|본인 말/.test(b)) errors.push(`${f}: "${title}"의 한 줄에 "(AI 초안)"이나 "(본인 말)" 표시가 없음`);
      if (b.includes('AI 초안') && !/판정: *(맞다|고침|버림)/.test(b)) errors.push(`${f}: "${title}"의 AI 초안 한 줄에 판정(맞다 · 고침 · 버림)이 없음`);
      continue;
    }
    if (kind(f) === 'routine') {
      routines++;
      const KEYS = { '아침': ['읽은 곳:', '바닥:', '오늘 꼭 할 것:', '블록 안:', '예면 넣을 것:'], '저녁': ['끝난 것:', '못 한 것:', '까닭:', '지식메모 후보:'], '주': ['되살려 보기:', '카드:', '체크인:', '다음 주:'], '달': ['줄기 판정:', '지혜 후보:', '규칙 고침:', '루틴 돌아보기:'], '분기': ['목표 체크인:', '막힌 칸:', '매듭 확인:', '분기 칸 안:'] };
      const beat = Object.keys(KEYS).find(k => title.startsWith(k + ' '));
      if (!beat) errors.push(`${f}: "${title}"은 아침 · 저녁 · 주 · 달 · 분기 중 하나로 시작해야 함`);
      else need(KEYS[beat]);
      continue;
    }
    if (kind(f) === 'card') {
      cards++;
      if (title.startsWith('카드')) need(['관찰:', '해석:', '행동:', '판정:', '내 말 한 줄:', '출처:', '연결:', '설명 시험:', '수준:']);
      else if (title.startsWith('되살려 보기')) need(['질문:', '답:', '막힌 곳:', '수준:', '다음:']);
      else errors.push(`${f}: "${title}"은 "카드"나 "되살려 보기"로 시작해야 함`);
      // 섞기: 해석 · 행동은 AI 초안 + 판정(맞다 · 고침 · 버림), 되살려 보기의 답은 본인 말
      if (/해석:|행동:/.test(b) && !b.includes('AI 초안')) errors.push(`${f}: "${title}"의 해석 · 행동에 "(AI 초안)" 표시가 없음`);
      if (title.startsWith('카드') && !/판정:.*(맞다|고침|버림)/.test(b)) errors.push(`${f}: "${title}"의 판정이 맞다 · 고침 · 버림 중 하나가 아님`);
      if (/답:/.test(b) && !b.includes('본인 말')) errors.push(`${f}: "${title}"의 답에 "(본인 말)" 표시가 없음`);
      continue;
    }
    if (title.startsWith('체크인')) {
      checkins++;
      need(SEVEN);
      if (!VERDICT.test(b)) errors.push(`${f}: "${title}"의 판정이 Go · Hold · Recycle · 그만 중 하나가 아님`);
      if (!title.includes('(처음)')) need(['기대와 달랐던 것:', '까닭:', '지식 후보:']);
    } else if (title.startsWith('지혜')) {
      need(['근거:', '원칙 카드:', '스킬 규칙 안:']);
    } else errors.push(`${f}: "${title}"은 "체크인"이나 "지혜"로 시작해야 함`);
  }
}

// 2-1. 시험 (evals/<사례>/prompt.md + graders/*.md) — 스킬마다 사례가 하나 이상
const GRADERS = /^type:\s*(llm|regex|tool_used|tool_order|file_exists|baseline)\s*$/m;
let evalCases = 0;
const evalTags = new Set();
if (!existsSync('evals')) errors.push('evals/ 없음');
else for (const c of readdirSync('evals').filter(d => d !== 'results' && statSync(join('evals', d)).isDirectory())) {
  evalCases++;
  const p = join('evals', c, 'prompt.md');
  if (!existsSync(p)) { errors.push(`${p} 없음`); continue; }
  const head = (readFileSync(p, 'utf8').match(/^---\n([\s\S]*?)\n---\n/) || [])[1];
  if (!head) { errors.push(`${p}: 앞머리(---) 없음`); continue; }
  for (const t of ((head.match(/^tags:\s*\[([^\]]*)\]/m) || [])[1] || '').split(',')) if (t.trim()) evalTags.add(t.trim());
  const g = join('evals', c, 'graders');
  const gs = existsSync(g) ? readdirSync(g).filter(f => f.endsWith('.md')) : [];
  if (!gs.length) errors.push(`${g}/에 채점 파일이 없음`);
  for (const f of gs) if (!GRADERS.test(readFileSync(join(g, f), 'utf8'))) errors.push(`${join(g, f)}: type이 없거나 모르는 종류`);
}
for (const s of skillDirs) if (!evalTags.has(s)) errors.push(`evals/에 tags: [${s}] 사례가 없음`);

// 3. 보드
const boardPath = 'docs/board/board-data.js';
if (!existsSync(boardPath)) warn.push('docs/board/board-data.js 없음');
else {
  const b = readFileSync(boardPath, 'utf8');
  if (!/window\.BOARD\s*=/.test(b)) errors.push('board-data.js에 window.BOARD 없음');
  if (!/format:\s*1\b/.test(b)) errors.push('board-data.js format이 1이 아님');
}

// 4. 버전 — plugin.json과 CHANGELOG 맨 위가 같아야 한다
try {
  const v = JSON.parse(readFileSync('.claude-plugin/plugin.json', 'utf8')).version;
  const top = (readFileSync('CHANGELOG.md', 'utf8').match(/^## (\d+\.\d+\.\d+)/m) || [])[1];
  if (v !== top) errors.push(`plugin.json version ${v}과 CHANGELOG 맨 위 ${top}이 다름`);
} catch (e) { errors.push('plugin.json · CHANGELOG.md를 읽지 못함: ' + e.message); }

// 5. 개인 정보 — 배포하는 엔진이라 내 자료가 새지 않게
const skipDirs = new Set(['.git', 'node_modules', '.playwright-cli', 'results']); // evals/results는 올리지 않는다(.gitignore)
const textExt = /\.(md|js|mjs|json|ya?ml|html|txt)$/;
const guards = [
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, '메일 주소', m => /^noreply@|@example\.(com|org)$/.test(m)],
  [/\b01[016789]-?\d{3,4}-?\d{4}\b/, '전화번호'],
  [/(\/Users\/|\/home\/|C:\\Users\\)[A-Za-z0-9._-]+/, '홈 폴더 경로'],
];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (textExt.test(name) && p !== join('scripts', 'check.mjs')) {
      readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
        for (const [re, what, ok] of guards) {
          const m = line.match(re);
          if (m && !(ok && ok(m[0]))) errors.push(`${p}:${i + 1}: ${what}처럼 보이는 것 "${m[0]}"`);
        }
      });
    }
  }
}
walk('.');

for (const w of warn) console.log('경고 ' + w);
for (const e of errors) console.log('잘못 ' + e);
console.log(`스킬 ${skillDirs.length}개 · 예시 ${cases}개 · 체크인 ${checkins}개 · 카드 ${cards}개 · 루틴 ${routines}개 · 정리 ${digests}개 · 주제 ${maps}개 · 말 ${wantsCount}개 · 확정 장 ${confirms}개 · 시험 사례 ${evalCases}개 · 잘못 ${errors.length} · 경고 ${warn.length}`);
process.exit(errors.length ? 1 : 0);
