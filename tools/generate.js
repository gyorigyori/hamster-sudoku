// 100레벨 생성: node tools/generate.js  → levels.js
const fs = require('fs'), path = require('path'), L = require('../logic.js');
let seed = 20261230;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[rnd() * a.length | 0];
const nb = (n, c) => [c >= n && c - n, c < n * n - n && c + n, c % n && c - 1, c % n < n - 1 && c + 1].filter(x => x !== false && x !== 0 || (x === 0 && (c === n || c === 1)));

function randSol(n) {
  for (;;) {
    const p = [], left = new Set(Array(n).keys());
    while (p.length < n) {
      const o = [...left].filter(c => !p.length || Math.abs(c - p.at(-1)) > 1);
      if (!o.length) break;
      p.push(pick(o)); left.delete(p.at(-1));
    }
    if (p.length === n) return p;
  }
}
const connected = (n, reg, g) => {
  const cs = reg.flatMap((x, i) => x === g ? [i] : []);
  if (!cs.length) return false;
  const seen = new Set([cs[0]]), st = [cs[0]];
  while (st.length) for (const y of nb(n, st.pop())) if (reg[y] === g && !seen.has(y)) { seen.add(y); st.push(y); }
  return seen.size === cs.length;
};
function make(n) {
  const sol = randSol(n), reg = Array(n * n).fill(-1), w = sol.map(() => .15 + rnd() ** 2);
  sol.forEach((c, r) => reg[r * n + c] = r);
  for (let left = n * n - n; left;) {
    const edge = [];
    reg.forEach((g, c) => { if (g < 0) for (const y of nb(n, c)) if (reg[y] >= 0) edge.push([c, reg[y]]); });
    const [c, g] = pick(edge);
    if (rnd() < w[g]) { reg[c] = g; left--; }
  }
  for (let i = 0; i < 150; i++) {
    const alt = L.solutions(n, reg, 2).find(s => s.some((c, r) => c !== sol[r]));
    if (!alt) return reg;
    const opts = [];
    alt.forEach((c, r) => { if (c !== sol[r]) for (const y of nb(n, r * n + c)) if (reg[y] !== reg[r * n + c]) opts.push([r * n + c, reg[y]]); });
    let ok = false;
    for (let t = 0; t < 12 && opts.length && !ok; t++) {
      const [c, g] = pick(opts), old = reg[c];
      reg[c] = g; ok = connected(n, reg, old); if (!ok) reg[c] = old;
    }
    if (!ok) return null;
  }
  return null;
}
const norm = a => { const m = new Map(); return a.map(x => (m.has(x) || m.set(x, m.size), m.get(x))).join(''); };
function canon(n, reg) {
  const out = []; let a = reg;
  for (let i = 0; i < 4; i++) {
    a = a.map((_, c) => a[(n - 1 - c % n) * n + (c / n | 0)]);
    out.push(norm(a), norm(a.map((_, c) => a[(c / n | 0) * n + n - 1 - c % n])));
  }
  return out.sort()[0];
}
// [개수, 크기, 가장 어려운 요령]
const BANDS = [[3,4,1],[2,5,1],[2,5,2],[3,5,3],[4,5,3],[8,6,2],[8,6,3],[8,7,2],[7,7,3],[7,7,4],[8,8,3],[12,8,4],[13,9,4],[7,9,5],[8,10,5]];
const seen = new Set(), all = [];
for (const [cnt, n, t] of BANDS) {
  const pool = [], t0 = Date.now(), want = n < 5 ? cnt : cnt * 3;
  while (pool.length < want && Date.now() - t0 < 60000) {
    const reg = make(n); if (!reg) continue;
    const r = L.rate(n, reg); if (!r || r.max !== t) continue;
    const k = canon(n, reg); if (seen.has(k)) continue;
    seen.add(k); pool.push({ n, t, r: norm(reg), score: r.score });
  }
  if (pool.length < cnt) throw Error(`부족 ${n} ${t} ${pool.length}`);
  pool.sort((a, b) => a.score - b.score);
  const sel = Array.from({ length: cnt }, (_, i) => pool[Math.floor(i * (pool.length - 1) / Math.max(1, cnt - 1))]);
  all.push(...sel);
  console.log(`${n}x${n} 요령${t}: ${pool.length}개 중 ${cnt}개, 점수 ${sel[0].score}~${sel.at(-1).score}, ${Date.now() - t0}ms`);
}
fs.writeFileSync(path.join(__dirname, '../levels.js'),
  '// tools/generate.js가 만든 파일. n=크기, t=필요한 요령 단계, r=칸별 색 구역\nconst LEVELS = [\n' +
  all.map(l => `  {n:${l.n},t:${l.t},r:"${l.r}"}`).join(',\n') + '\n];\nif (typeof module !== \'undefined\') module.exports = LEVELS;\n');
