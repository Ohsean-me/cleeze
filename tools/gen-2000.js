// 도안 2000개 채우기 (12-28): regular pictures of tools/more/* -> patterns/559~-이름.png, messages, hard list.
// Pastel ones (opt.pa) are made by tools/gen-pastel.js. Stage order and seeds are fixed, so shipped stages never change.
//   node tools/gen-2000.js [stages=all]
const fs = require('fs'), path = require('path');
const { PNG } = require('pngjs');
const { C, PAL, G } = require('./paint');
const K = require('./new300-kit');
const M = require('./more');
const NST = +(process.argv[2] || M.STAGES.length);
const ALL = M.load(NST);
const FIRST = 559, BGS = ['stripe', 'hstripe', 'diag', 'check', 'wave', 'rays', 'rings', 'dots', 'split'];
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;
const OUTC = { [R]: BU, [PK]: BU, [SP]: PK, [BU]: BK, [Y]: BR, [O]: BR, [CR]: BR, [BE]: BR, [BR]: BU, [GR]: DG, [MI]: DG, [DG]: BK, [SK]: NV, [BL]: NV, [LV]: PU, [PU]: NV, [NV]: BK, [W]: DGY, [GY]: DGY, [DGY]: BK, [BK]: BK };
function outline(g) {
  const add = [];
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
    if (g.a[j * g.w + i] >= 0) continue; const cnt = {};
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const c = g.cget(i + u, j + v); if (c >= 0) cnt[c] = (cnt[c] || 0) + (u && v ? 1 : 2); }
    const top = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0]; if (top != null) add.push([j * g.w + i, OUTC[top] ?? BK]);
  }
  add.forEach(([k, c]) => (g.a[k] = c));
}
const order = [], HARD = [];
let no = FIRST;
for (let s = 1; s <= NST; s++) {
  let seed = 20261228 + s * 7919; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const L = ALL.filter(p => p.stage === s && !p.opt.pa);
  const O_ = shuffle(L.filter(p => p.kind === 'o')), D = shuffle(L.filter(p => p.kind === 'd')), Cs = shuffle(L.filter(p => p.kind === 'c'));
  // about 4 in 10 objects get a bold background (style B), unless the design asks for none
  O_.forEach(p => { p.style = p.opt.bg ? 'B' : (!p.opt.A && rnd() < .42 ? 'B' : 'A'); if (p.style === 'B' && !p.opt.bg) p.bg = BGS[Math.floor(rnd() * BGS.length)]; else p.bg = p.opt.bg; });
  const N = L.length;
  for (let i = 0; i < N; i++, no++) {
    const r = no % 10; let p, hard = false;
    if (r === 0 && O_.some(q => q.style === 'A')) { const k = O_.findIndex(q => q.style === 'A'); p = O_.splice(k, 1)[0]; hard = true; }
    else if ((r === 3 || r === 7) && D.length) p = D.pop();
    else if (r === 5 && Cs.length) p = Cs.pop();
    else p = O_.pop() || D.pop() || Cs.pop();
    if (hard) HARD.push(no);
    order.push({ ...p, style: p.style || (p.kind === 'd' ? 'D' : 'C'), no, hard });
  }
}
const SCALE = { A: 1.2, B: 1, D: 1, C: 1 };
// padding rows for wide pictures: only soft background pairs (dark ones looked heavy)
const DARK = [NV, DG, BU, PU, BL, R, GR, BK, DGY, BR];
const SOFT = (a, b, used) => !DARK.includes(a) && !DARK.includes(b);
function make(p) {
  const g = G(p.w, p.h, p.opt.s ?? SCALE[p.style], p.hard ? 1 : 0); p.f(g);
  if (p.bg) K.background(g, p.bg, p.no);
  K.balance(g); K.dropSpecks(g);
  if (p.hard) outline(g);
  K.balance(g);
  const t = K.tall(K.trim(g), p.no, SOFT); K.balance(t); return t;
}
const rgb = PAL.map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
function toPNG(t) {
  const png = new PNG({ width: t.w, height: t.h });
  for (let k = 0; k < t.w * t.h; k++) { const c = t.a[k]; if (c >= 0) png.data.set([...rgb[c], 255], k * 4); }
  return png;
}
const dir = path.resolve(__dirname, '..', 'patterns');
const out = [];
for (const p of order) {
  const t = make(p); out.push({ p, t });
  const pre = String(p.no).padStart(3, '0') + '-';
  fs.readdirSync(dir).filter(f => f.startsWith(pre)).forEach(f => fs.unlinkSync(path.join(dir, f)));
  fs.writeFileSync(path.join(dir, pre + p.name + '.png'), PNG.sync.write(toPNG(t)));
  const cnt = {}; let n = 0; t.a.forEach(c => { if (c >= 0) { cnt[c] = (cnt[c] || 0) + 1; n++; } });
  const mx = Math.max(...Object.values(cnt)) / n;
  console.log(p.no, p.style + (p.hard ? '*' : ' '), p.name, t.w + 'x' + t.h, n, Object.keys(cnt).length + '색', mx > .45 ? '한 색 ' + Math.round(mx * 100) + '%' : '', t.w / t.h > 1.2 ? 'WIDE' : '');
}
// hard list: keep numbers below FIRST, add ours
const hf = path.join(dir, 'hard.txt'), old = fs.readFileSync(hf, 'utf8').split('\n');
const nums = new Set(old.filter(l => /^\d/.test(l)).map(Number).filter(n => n < FIRST)); HARD.forEach(n => nums.add(n));
fs.writeFileSync(hf, old[0] + '\n' + [...nums].sort((a, b) => a - b).join('\n') + '\n');
// messages: one managed block at the end of messages.txt (regular + pastel)
const mf = path.join(dir, 'messages.txt'), TAG = '# 12-28 도안 2000개 채우기 (tools/more, gen-2000.js가 관리)';
let mt = fs.readFileSync(mf, 'utf8'); const at = mt.indexOf(TAG); if (at >= 0) mt = mt.slice(0, at);
fs.writeFileSync(mf, mt.replace(/\n*$/, '\n') + TAG + '\n' + ALL.map(p => p.name + '|' + p.msg).join('\n') + '\n');
module.exports = { out };
