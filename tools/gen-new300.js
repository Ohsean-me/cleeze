// 12-20 새 도안 300개 중 일반 색 250개 -> patterns/309~558-이름.png (파스텔 50개는 tools/gen-pastel.js).
// Order: every 10 levels = 1 hard (outlined A, file number ending in 0), 2 characters, 1 big scene, the rest A/B mixed.
//   node tools/gen-new300.js [--sheet out.png]
const fs = require('fs'), path = require('path');
const { PNG } = require('pngjs');
const { C, PAL, G, hash } = require('./paint');
const K = require('./new300-kit');
const { L, PASTEL, SCALE } = require('./designs-new300');
const FIRST = 309;
let seed = 20261220; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pool = s => shuffle(L.filter(p => p.style === s && !PASTEL.has(p.name)));
const A = pool('A'), B = pool('B'), D = pool('D'), Cs = pool('C');
const N = A.length + B.length + D.length + Cs.length, order = [], HARD = [];
for (let i = 0; i < N; i++) {
  const no = FIRST + i, r = no % 10; let p;
  if (r === 0 && A.length) { p = A.pop(); HARD.push(no); }
  else if ((r === 3 || r === 7) && D.length) p = D.pop();
  else if (r === 5 && Cs.length) p = Cs.pop();
  else p = (B.length && (rnd() < B.length / (A.length + B.length) || !A.length)) ? B.pop() : A.pop() || B.pop() || D.pop() || Cs.pop();
  order.push({ ...p, no });
}
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;
const OUTC = { [R]: BU, [PK]: BU, [SP]: PK, [BU]: BK, [Y]: BR, [O]: BR, [CR]: BR, [BE]: BR, [BR]: BU, [GR]: DG, [MI]: DG, [DG]: BK, [SK]: NV, [BL]: NV, [LV]: PU, [PU]: NV, [NV]: BK, [W]: DGY, [GY]: DGY, [DGY]: BK, [BK]: BK, [LV]: PU };
function outline(g) {
  const add = [];
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
    if (g.a[j * g.w + i] >= 0) continue; const cnt = {};
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const c = g.cget(i + u, j + v); if (c >= 0) cnt[c] = (cnt[c] || 0) + (u && v ? 1 : 2); }
    const top = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0]; if (top != null) add.push([j * g.w + i, OUTC[top] ?? BK]);
  }
  add.forEach(([k, c]) => (g.a[k] = c));
}
function make(p, hard) {
  const g = G(p.w, p.h, SCALE[p.style], hard ? 1 : 0); p.f(g);
  if (p.bg) K.background(g, p.bg, p.no || 1);
  K.balance(g); K.dropSpecks(g);
  if (hard) outline(g);
  K.balance(g);
  const t = K.tall(K.trim(g), p.no || 1); K.balance(t); return t;
}
const rgb = PAL.map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
function toPNG(t, sc = 1) {
  const png = new PNG({ width: t.w * sc, height: t.h * sc });
  for (let y = 0; y < t.h * sc; y++) for (let x = 0; x < t.w * sc; x++) { const c = t.a[Math.floor(y / sc) * t.w + Math.floor(x / sc)], i = (y * t.w * sc + x) * 4; if (c < 0) png.data[i + 3] = 0; else png.data.set([...rgb[c], 255], i); }
  return png;
}
const dir = path.resolve(__dirname, '..', 'patterns');
const out = order.map(p => ({ p, t: make(p, HARD.includes(p.no)) }));
for (const { p, t } of out) {
  const pre = String(p.no).padStart(3, '0') + '-';
  fs.readdirSync(dir).filter(f => f.startsWith(pre)).forEach(f => fs.unlinkSync(path.join(dir, f)));
  fs.writeFileSync(path.join(dir, pre + p.name + '.png'), PNG.sync.write(toPNG(t)));
  const cnt = {}; let n = 0; t.a.forEach(c => { if (c >= 0) { cnt[c] = (cnt[c] || 0) + 1; n++; } });
  const mx = Math.max(...Object.values(cnt)) / n;
  console.log(p.no, p.style + (HARD.includes(p.no) ? '*' : ' '), p.name, t.w + 'x' + t.h, n, Object.keys(cnt).length + '색', mx > .45 ? '한 색 ' + Math.round(mx * 100) + '%' : '');
}
// hard levels: keep the old list (gen-more.js) and add ours
const hf = path.join(dir, 'hard.txt'), old = fs.readFileSync(hf, 'utf8').split('\n');
const nums = new Set(old.filter(l => /^\d/.test(l)).map(Number).filter(n => n < FIRST)); HARD.forEach(n => nums.add(n));
fs.writeFileSync(hf, old[0] + '\n' + [...nums].sort((a, b) => a - b).join('\n') + '\n');
module.exports = { out };
