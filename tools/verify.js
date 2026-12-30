// 모든 레벨 검증: 정답 유일, 논리만으로 풀림, 구역 연결, 중복 없음 (별도 완전탐색으로 확인)
const LV = require('../levels.js'), L = require('../logic.js');
let bad = 0; const seen = new Set();
LV.forEach((l, i) => {
  const { n } = l, reg = [...l.r].map(Number), errs = [];
  if (reg.length !== n * n || new Set(reg).size !== n) errs.push('형식');
  // logic.js와 다른 방식: 구역별로 칸을 골라 전수 확인
  const by = Array.from({ length: n }, (_, g) => reg.flatMap((x, c) => x === g ? [c] : [])).sort((a, b) => a.length - b.length);
  let cnt = 0, ans; (function go(k, s) { if (k === n) { cnt++; ans = s; return; }
    for (const c of by[k]) if (s.every(d => (c / n | 0) !== (d / n | 0) && c % n !== d % n && !(Math.abs((c / n | 0) - (d / n | 0)) < 2 && Math.abs(c % n - d % n) < 2))) go(k + 1, [...s, c]); })(0, []);
  if (cnt !== 1) errs.push('정답 ' + cnt + '개');
  const r = L.rate(n, reg);
  if (!r) errs.push('논리로 안 풀림'); else if (r.max !== l.t || r.found.sort().join() !== ans.sort().join()) errs.push('풀이 불일치');
  by.forEach(cs => { const s = new Set([cs[0]]); for (let ch = 1; ch;) { ch = 0; cs.forEach(c => { if (!s.has(c) && [...s].some(d => Math.abs((c / n | 0) - (d / n | 0)) + Math.abs(c % n - d % n) === 1)) { s.add(c); ch = 1; } }); } if (s.size !== cs.length) errs.push('구역 끊김'); });
  if (seen.has(l.r)) errs.push('중복'); seen.add(l.r);
  if (errs.length) { bad++; console.log('레벨', i + 1, errs.join(', ')); }
});
console.log(LV.length + '개 중 문제 있음: ' + bad); process.exit(bad || LV.length !== 100 ? 1 : 0);
