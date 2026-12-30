// "Photo rule" start layouts (user 12-31, measured from a screenshot of the reference game, 39x30, 1170 beads, 10 colours):
//   1. the beads follow the drawing: each same-colour area of the picture is covered by ONE other bead colour, so the
//      picture is still readable with its colours traded around (reference: 98.6% of neighbours inside an area match)
//   2. only areas too big for one colour (usually the background) are split, into a few large solid chunks, never sprinkled
//   3. few, big clumps: about 1.5 per colour, the biggest about 30% of the board
//   4. specks of the picture (under 3 cells: eyes, dots) are covered by the colour around them
//   5. as always: nothing starts in its own spot, nothing starts alone (clump under 3) -- checked by dealOK
// photoDeal(P, key) returns the beads in reading order (void cells left out), or null when no try passes `ok`.
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [...N4, [1, 1], [1, -1], [-1, 1], [-1, -1]];

function board(P) {
  const { w: W, h: H } = P, act = [], back = new Int32Array(W * H).fill(-1);
  P.cells.forEach((c, i) => { if (c >= 0) { back[i] = act.length; act.push(i); } });
  const n = act.length, tgt = act.map(i => P.cells[i]);
  const nbs = D => act.map(p => { const x = p % W, y = p / W | 0, o = []; for (const [a, b] of D) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H && back[Y * W + X] >= 0) o.push(back[Y * W + X]); } return o; });
  const total = {}; tgt.forEach(c => (total[c] = (total[c] || 0) + 1));
  return { W, n, act, tgt, NB4: nbs(N4), NB8: nbs(N8), total };
}
function comps(v, NB) {
  const g = new Int32Array(v.length).fill(-1), list = [];
  for (let s = 0; s < v.length; s++) { if (g[s] >= 0) continue; const m = [s]; g[s] = list.length; for (let h = 0; h < m.length; h++) for (const j of NB[m[h]]) if (g[j] < 0 && v[j] === v[s]) { g[j] = list.length; m.push(j); } list.push(m); }
  return { g, list };
}
// how close a layout is to the rule: keep = same-area neighbours that carry the same bead (0..1), clumps per colour
export function photoStats(P, cur, B = board(P)) {
  let same = 0, all = 0; for (let i = 0; i < B.n; i++) for (const j of B.NB4[i]) if (j > i && B.tgt[i] === B.tgt[j]) { all++; same += cur[i] === cur[j]; }
  const c = comps(cur, B.NB8).list.length;
  return { keep: all ? same / all : 1, clumps: c, perCol: c / Object.keys(B.total).length };
}
export function photoDeal(P, key, ok, tries = 60) {
  const B = board(P), { W, n, act, tgt, NB4, NB8, total } = B;
  let s = parseInt(key, 36) % 2147483646 + 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647, rnd = k => R() * k | 0;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cols = Object.keys(total).map(Number);

  // areas of the picture; specks join the area they touch most (as long as that area can still take some colour)
  const base = comps(tgt, NB8), own = Int32Array.from(base.g), areas = base.list.map(m => ({ m: [...m], no: new Set([tgt[m[0]]]) }));
  const roomFor = no => cols.filter(c => !no.has(c)).reduce((t, c) => t + total[c], 0);
  base.list.map((m, id) => id).filter(id => base.list[id].length < 3).forEach(id => {
    const cnt = {}; for (const i of base.list[id]) for (const j of NB8[i]) if (own[j] !== id) cnt[own[j]] = (cnt[own[j]] || 0) + 1;
    for (const t of Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a])) {
      const no = new Set([...areas[t].no, ...areas[id].no]); if (roomFor(no) < (areas[t].m.length + areas[id].m.length) * 1.3) continue;
      areas[id].m.forEach(i => { own[i] = t; areas[t].m.push(i); }); areas[t].no = no; areas[id].m = []; break;
    }
  });
  const live = areas.filter(a => a.m.length);

  // which colours cover which area: every step uses up a colour or finishes an area, so there are as few pieces as possible
  function plan() {
    const left = { ...total }, rem = live.map(a => a.m.length), out = live.map(() => []);
    for (;;) {
      const cs = cols.filter(c => left[c]); if (!cs.length) return out;
      let c = -1, tight = 1e9;
      for (const k of cs) { let room = 0; live.forEach((a, i) => { if (!a.no.has(k)) room += rem[i]; }); const sl = (room - left[k]) / n * (.8 + R() * .4) - left[k] / n * R(); if (sl < tight) { tight = sl; c = k; } }
      let bi = -1, bs = -1e9, bm = 0;
      live.forEach((a, i) => { if (!rem[i] || a.no.has(c)) return; let m = Math.min(left[c], rem[i]); const d = Math.abs(left[c] - rem[i]);
        let sc = m / Math.max(left[c], rem[i]) * 2 + m / left[c] + R() * 1.2; if (!d) sc += 1.5; if (d && d < 3) { sc -= 1; if (m >= 6) m -= 3; } if (m < 3) sc -= 2; if (out[i].length) sc -= .3;
        if (sc > bs) { bs = sc; bi = i; bm = m; } });
      if (bi < 0) { bi = rem.findIndex(r => r > 0); bm = Math.min(left[c], rem[bi]); } // no allowed spot left: repaired by swaps below
      out[bi].push([c, bm]); rem[bi] -= bm; left[c] -= bm;
    }
  }
  // cut an area into solid chunks: grow from one far end, take as many cells as the colour has beads, repeat on what is left
  function cut(cells, parts, cur) {
    const inA = new Set(cells); parts = shuffle([...parts]);
    parts.forEach(([c, m], pi) => {
      if (pi === parts.length - 1) { inA.forEach(i => (cur[i] = c)); return; }
      const ang = R() * 6.283, ux = Math.cos(ang), uy = Math.sin(ang), pr = i => (act[i] % W) * ux + (act[i] / W | 0) * uy;
      const order = [...inA].sort((a, b) => pr(a) - pr(b)), seen = new Set(), got = [];
      for (const st of order) { if (got.length >= m) break; if (seen.has(st)) continue; let q = [st]; seen.add(st);
        while (q.length && got.length < m) { let b = 0; for (let k = 1; k < q.length; k++) if (pr(q[k]) < pr(q[b])) b = k; const p = q.splice(b, 1)[0]; got.push(p); for (const j of NB4[p]) if (inA.has(j) && !seen.has(j)) { seen.add(j); q.push(j); } } }
      got.forEach(i => { cur[i] = c; inA.delete(i); });
    });
  }
  // cost: in place 60, alone 20, a seam inside an area 1, a clump of 3-4 beads a little
  const seam = (cur, i) => { let t = 0; for (const j of NB4[i]) if (own[j] === own[i] && cur[j] !== cur[i]) t += .5; return t; };
  const R2 = act.map((_, i) => { const o = new Set([i]); for (const j of NB8[i]) { o.add(j); for (const k of NB8[j]) o.add(k); } return [...o]; });
  const alone = (cur, k) => { const c = cur[k]; if (total[c] < 3) return false; const q = [k]; for (let h = 0; h < q.length && q.length < 3; h++) for (const j of NB8[q[h]]) if (cur[j] === c && !q.includes(j)) { q.push(j); if (q.length > 2) break; } return q.length < 3; };
  const cell = (cur, k) => (cur[k] === tgt[k] ? 60 : 0) + (alone(cur, k) ? 20 : 0) + seam(cur, k);
  function repair(cur) {
    let sideways = 30;
    for (let it = 0; it < 200; it++) {
      const bad = []; for (let i = 0; i < n; i++) if (cur[i] === tgt[i] || alone(cur, i)) bad.push(i); if (!bad.length) return true;
      let moved = false;
      for (const i of shuffle(bad).slice(0, 12)) {
        const cand = []; for (let j = 0; j < n; j++) if (cur[j] !== cur[i] && (cur[i] === tgt[i] || NB8[j].some(k => cur[k] === cur[i]))) cand.push([i, j]);
        // or bring a third bead of the same colour next to a lonely pair / single
        if (cur[i] !== tgt[i]) for (const r of NB8[i]) if (cur[r] !== cur[i]) for (let j = 0; j < n; j++) if (cur[j] === cur[i] && j !== i && NB4[j].some(k => cur[k] !== cur[j])) cand.push([r, j]);
        let bd = 1e9, b = null;
        for (const [x, y] of cand) { if (cur[x] === tgt[y] || cur[y] === tgt[x]) continue; const S = new Set([...R2[x], ...R2[y]]); let v0 = 0, v1 = 0; for (const k of S) v0 += cell(cur, k); [cur[x], cur[y]] = [cur[y], cur[x]]; for (const k of S) v1 += cell(cur, k); [cur[x], cur[y]] = [cur[y], cur[x]]; const d = v1 - v0 + R() * .3; if (d < bd) { bd = d; b = [x, y]; } }
        if (b && (bd < -.5 || sideways-- > 0)) { [cur[b[0]], cur[b[1]]] = [cur[b[1]], cur[b[0]]]; moved = true; break; }
      }
      if (!moved) return false;
    }
    return false;
  }
  let best = null, bs = 1e9; const rate = cur => { let t = 0; for (let i = 0; i < n; i++) t += seam(cur, i); const L = comps(cur, NB8).list; return t + L.length * 2 + L.filter(m => m.length < 6).length * 1.5; };
  const starts = []; for (let a = 0; a < tries; a++) { const cur = new Array(n), pl = plan(); live.forEach((A, i) => cut(A.m, pl[i], cur)); let t = 0; for (let i = 0; i < n; i++) t += cell(cur, i); starts.push([t, cur]); }
  starts.sort((a, b) => a[0] - b[0]);
  let good = 0; for (const [, cur] of starts) { if (good >= 6) break; if (!repair(cur) || !ok(cur)) continue; good++; const v = rate(cur); if (v < bs) { bs = v; best = cur; } }
  return best;
}
