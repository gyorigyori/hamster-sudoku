/* 퍼즐 논리: 게임의 힌트와 문제 생성기(tools/generate.js)가 함께 쓴다.
   칸 번호 = 행*n+열, reg[칸] = 색 구역 번호 */
const Logic = (() => {
  const adj = (n, a, b) => Math.abs((a / n | 0) - (b / n | 0)) <= 1 && Math.abs(a % n - b % n) <= 1;
  const sees = (n, reg, a, b) => a !== b &&
    ((a / n | 0) === (b / n | 0) || a % n === b % n || reg[a] === reg[b] || adj(n, a, b));

  // 정답을 최대 max개까지 찾는다 (각 정답은 행별 열 번호)
  function solutions(n, reg, max = 2) {
    const out = [], p = [];
    (function go(r, cols, regs) {
      if (r === n) { out.push([...p]); return; }
      for (let c = 0; c < n && out.length < max; c++) {
        const g = 1 << reg[r * n + c];
        if (cols & 1 << c || regs & g || (r && Math.abs(p[r - 1] - c) < 2)) continue;
        p[r] = c; go(r + 1, cols | 1 << c, regs | g);
      }
    })(0, 0, 0);
    return out;
  }

  function combos(list, k) {
    if (!k) return [[]];
    return list.flatMap((x, i) => combos(list.slice(i + 1), k - 1).map(c => [x, ...c]));
  }

  const KEYS = n => ({ row: c => c / n | 0, col: c => c % n });

  // 다음 한 수. cand[칸]=아직 가능한가, found=찾은 칸 목록
  // tech 1 한 칸뿐 / 2 한 줄에 갇힘 / 3 놓으면 막힘 / 4 두 묶음 / 5 세 묶음 이상
  function nextStep(n, reg, cand, found) {
    const key = { ...KEYS(n), reg: c => reg[c] };
    const cells = [...cand.keys()].filter(c => cand[c]);
    const units = [];
    for (const type of ['reg', 'row', 'col']) {
      const done = new Set(found.map(key[type]));
      for (let i = 0; i < n; i++) if (!done.has(i))
        units.push({ type, i, cells: cells.filter(c => key[type](c) === i) });
    }
    for (const u of units) if (u.cells.length === 1)
      return { tech: 1, place: u.cells[0], unit: u, focus: u.cells };

    const locked = k => {
      for (const line of ['row', 'col']) for (const [from, to] of [['reg', line], [line, 'reg']])
        for (const set of combos(units.filter(u => u.type === from), k)) {
          const into = new Set(set.flatMap(u => u.cells.map(key[to])));
          if (into.size !== k) continue;
          const ids = new Set(set.map(u => u.i));
          const elim = cells.filter(c => into.has(key[to](c)) && !ids.has(key[from](c)));
          if (elim.length) return { tech: k === 1 ? 2 : k === 2 ? 4 : 5, elim, from, to,
            ids: [...ids], into: [...into], focus: set.flatMap(u => u.cells) };
        }
    };
    let s = locked(1);
    if (s) return s;
    for (const u of units) {
      const elim = cells.filter(c => !u.cells.includes(c) && u.cells.every(x => sees(n, reg, c, x)));
      if (elim.length) return { tech: 3, elim, unit: u, focus: u.cells };
    }
    for (let k = 2; k <= 4; k++) if ((s = locked(k))) return s;
    return null;
  }

  // 찍지 않고 논리만으로 끝까지 풀리는지, 어떤 요령이 필요한지
  function rate(n, reg) {
    const cand = Array(n * n).fill(true), found = [];
    let max = 0, score = 0;
    while (found.length < n) {
      const s = nextStep(n, reg, cand, found);
      if (!s) return null;
      max = Math.max(max, s.tech); score += [0, 1, 2, 4, 8, 14][s.tech];
      if (s.place !== undefined) {
        found.push(s.place);
        cand.forEach((_, c) => { if (c === s.place || sees(n, reg, c, s.place)) cand[c] = false; });
      } else s.elim.forEach(c => cand[c] = false);
    }
    return { max, score, found };
  }
  return { sees, adj, solutions, nextStep, rate };
})();
if (typeof module !== 'undefined') module.exports = Logic;
