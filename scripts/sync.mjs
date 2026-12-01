// 사본 맞추기: skills/<이름>/ 의 SKILL.md와 references/를 다른 폴더(예: 내 자료 폴더의 .claude/skills)로 옮기거나, 어긋남만 본다.
// 쓰는 법: node scripts/sync.mjs --to <폴더>          옮긴다 (고친 것을 줄마다 보여 준다)
//          node scripts/sync.mjs --to <폴더> --check  어긋남만 본다 (어긋나면 1로 끝난다)
// 그 폴더의 다른 파일(원본.md 같은 메모)은 건드리지 않는다. 원본에서 사라진 references 파일은 사본에서도 지운다.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const at = args.indexOf('--to');
if (at < 0 || !args[at + 1]) { console.error('쓰는 법: node scripts/sync.mjs --to <폴더> [--check]'); process.exit(2); }
const target = args[at + 1];
const checkOnly = args.includes('--check');
if (!existsSync(target)) { console.error(`폴더가 없다: ${target}`); process.exit(2); }

const { name, version } = JSON.parse(readFileSync('.claude-plugin/plugin.json', 'utf8'));
const skills = readdirSync('skills').filter(d => statSync(join('skills', d)).isDirectory());
const list = dir => ['SKILL.md', ...(existsSync(join(dir, 'references')) ? readdirSync(join(dir, 'references')).map(f => join('references', f)) : [])];
const changes = [];

for (const s of skills) {
  const src = join('skills', s), dst = join(target, s);
  const want = list(src);
  for (const rel of want) {
    const body = readFileSync(join(src, rel));
    const p = join(dst, rel);
    if (existsSync(p) && Buffer.compare(body, readFileSync(p)) === 0) continue;
    changes.push(`${s}/${rel} — ${existsSync(p) ? '다름' : '없음'}`);
    if (!checkOnly) { mkdirSync(join(dst, 'references'), { recursive: true }); writeFileSync(p, body); }
  }
  const refs = join(dst, 'references');
  if (existsSync(refs)) for (const f of readdirSync(refs)) {
    if (want.includes(join('references', f))) continue;
    changes.push(`${s}/references/${f} — 원본에 없음`);
    if (!checkOnly) rmSync(join(refs, f));
  }
}

console.log(`${name} ${version} · 스킬 ${skills.length}개 → ${target}: ${checkOnly ? '어긋남' : '고친 것'} ${changes.length}`);
for (const c of changes) console.log('  ' + c);
process.exit(checkOnly && changes.length ? 1 : 0);
