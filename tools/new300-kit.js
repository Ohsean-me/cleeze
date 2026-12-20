// helpers for the 12-20 batch of 300 pictures: bold backgrounds (no one-bead patterns, user 12-20), clean-up, colour balance
const { C, G, hash } = require('./paint');
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;
// background pairs: soft, and not too close to each other
const PAIRS = [[CR, SP], [SK, W], [MI, CR], [LV, W], [CR, BE], [SP, W], [MI, W], [Y, CR], [SK, LV], [LV, SP], [BE, CR], [MI, SK], [SK, CR], [Y, W], [SP, CR], [GY, W], [NV, BL], [DG, GR], [BU, R], [PU, LV]];
const pattern = (kind, w, h, s) => {
  const cx = w / 2, cy = h / 2;
  switch (kind) {
    case 'stripe': return (i, j) => Math.floor(i / 3) % 2;
    case 'hstripe': return (i, j) => Math.floor(j / 3) % 2;
    case 'diag': return (i, j) => Math.floor((i + j) / 4) % 2;
    case 'check': return (i, j) => (Math.floor(i / 4) + Math.floor(j / 4)) % 2;
    case 'wave': return (i, j) => Math.floor((j + Math.sin(i * .55 + s) * 1.6) / 4) % 2 ? 1 : 0;
    case 'rays': return (i, j) => Math.floor((Math.atan2(j + .5 - cy, i + .5 - cx) + Math.PI) / (Math.PI / 8)) % 2;
    case 'rings': return (i, j) => Math.floor(Math.hypot(i + .5 - cx, j + .5 - cy) / 3) % 2;
    case 'dots': return (i, j) => { const u = ((i % 6) + 6) % 6, v = ((j + (Math.floor(i / 6) % 2) * 3) % 6 + 6) % 6; return Math.hypot(u - 2.5, v - 2.5) < 1.8 ? 1 : 0; };
    case 'split': return (i, j) => (j + .5 > h * .62 + Math.sin(i * .4 + s) * 1.2 ? 1 : 0);
    case 'frame': return (i, j) => (i < 2 || j < 2 || i >= w - 2 || j >= h - 2 ? 1 : 0);
    default: return () => 0;
  }
};
function comps(g, test) {
  const Wd = g.w, H = g.h, a = g.a, seen = new Uint8Array(Wd * H), out = [];
  for (let i = 0; i < Wd * H; i++) { if (!test(i) || seen[i]) continue; const q = [i], Gr = []; seen[i] = 1; const c = a[i];
    while (q.length) { const k = q.pop(); Gr.push(k); const x = k % Wd, y = k / Wd | 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y2 = y + v; if (X < 0 || Y2 < 0 || X >= Wd || Y2 >= H) continue; const j = Y2 * Wd + X; if (!seen[j] && a[j] === c && test(j)) { seen[j] = 1; q.push(j); } } }
    out.push(Gr); }
  return out;
}
// fill empty cells with a bold two-colour pattern; bits of pattern under 4 beads become the other colour
function background(g, kind, seed, okPair = () => true) {
  const used = {}; let n = 0; g.a.forEach(c => { if (c >= 0) { used[c] = (used[c] || 0) + 1; n++; } });
  const ok = PAIRS.filter(([x, y]) => (used[x] || 0) < n * .05 && (used[y] || 0) < n * .05 && okPair(x, y, used));
  const [A, B] = (ok.length ? ok : PAIRS)[Math.floor(hash(seed, 3, 9) * (ok.length || PAIRS.length))];
  const f = pattern(kind, g.w, g.h, seed), bg = new Uint8Array(g.w * g.h);
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const k = j * g.w + i; if (g.a[k] < 0) { bg[k] = 1; g.a[k] = f(i, j) ? B : A; } }
  for (let it = 0; it < 2; it++) comps(g, k => bg[k]).forEach(Gr => { if (Gr.length < 4) { const c = g.a[Gr[0]] === A ? B : A; Gr.forEach(k => (g.a[k] = c)); } });
  return [A, B];
}
// colour balance and specks (same rules as gen-more.js)
const SHADE = { [R]: BU, [Y]: O, [W]: CR, [CR]: BE, [PK]: SP, [SP]: PK, [SK]: BL, [BL]: NV, [GR]: DG, [DG]: GR, [O]: BR, [LV]: PU, [PU]: LV, [GY]: DGY, [DGY]: GY, [BR]: BU, [BE]: BR, [NV]: BL, [MI]: GR, [BU]: R, [BK]: DGY };
const HILITE = { [GR]: [MI, Y], [DG]: [GR, MI], [PU]: [LV, PK], [LV]: [W, SP], [R]: [SP, O], [BU]: [R, BR], [NV]: [BL, PU], [BL]: [SK, NV], [PK]: [SP, W], [SP]: [W, PK], [O]: [Y, CR], [Y]: [CR, O], [BR]: [BE, O], [BE]: [CR, BR], [GY]: [W, DGY], [DGY]: [GY, BK], [SK]: [W, BL], [MI]: [W, GR], [W]: [CR, GY], [CR]: [W, BE], [BK]: [DGY, NV] };
function balance(g, lim = .43) {
  for (let it = 0; it < 4; it++) {
    const cnt = {}; let t = 0; g.a.forEach(c => { if (c >= 0) { cnt[c] = (cnt[c] || 0) + 1; t++; } });
    const top = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    if (cnt[top] / t <= lim) return;
    const need = Math.ceil(cnt[top] - lim * t * .97) + 1, cells = [];
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.a[y * g.w + x] === top) cells.push([x / g.w + y / g.h, y * g.w + x]);
    cells.sort((a, b) => b[0] - a[0]);
    const sh = SHADE[top] ?? GY;
    if (it < 2 || (cnt[sh] || 0) + need <= lim * t) { cells.slice(0, need).forEach(([, i]) => (g.a[i] = sh)); continue; }
    const alt = (HILITE[top] || [W, GY]).find(c => (cnt[c] || 0) + need <= lim * t) ?? GY;
    cells.reverse().slice(0, need).forEach(([, i]) => (g.a[i] = alt));
  }
}
function dropSpecks(g) { comps({ ...g, a: g.a.map(c => (c >= 0 ? 0 : -1)) }, k => g.a[k] >= 0).forEach(Gr => { if (Gr.length < 3) Gr.forEach(k => (g.a[k] = -1)); }); }
function trim(g) {
  let x0 = g.w, x1 = -1, y0 = g.h, y1 = -1; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.a[y * g.w + x] >= 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const a = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) a.push(g.a[y * g.w + x]);
  return { w: x1 - x0 + 1, h: y1 - y0 + 1, a };
}
// wide pictures (user: no wide boards): add rows above and below and fill them with a soft two-tone background
function tall(t, seed, okPair) {
  if (t.w / t.h <= 1.2) return t;
  const H = Math.round(t.w / 1.08), oy = Math.floor((H - t.h) / 2), a = new Array(t.w * H).fill(-1);
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) a[(y + oy) * t.w + x] = t.a[y * t.w + x];
  const g = { w: t.w, h: H, a }; background(g, 'split', seed, okPair); return g;
}
module.exports = { tall, background, balance, dropSpecks, trim, comps };
