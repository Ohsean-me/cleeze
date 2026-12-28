// Macaron-pastel pictures (user 12-17): drawn in tools/designs-pastel.js with the normal colour names,
// played with the pastel colour set (game colour index + 21, see PASTEL in www/index.html).
// Each picture has a fixed class number in patterns/pastel-slots.txt ("class|name"); new pictures get a new random
// slot from class 10 on, old slots never move. Batch number v: saves made before a batch know how to keep their place.
//   node tools/gen-pastel.js            -> www/patterns-pastel.js + patterns/pastel/*.png (pastel colours, for looking at)
//   node tools/gen-pastel.js sheet.png  -> also a contact sheet
const fs = require('fs');
const { PNG } = require('pngjs');
const { C, PAL, G } = require('./paint');
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;
const BATCH = 3; // bump when a new set of pastel pictures is added (2 = 12-20 새 도안 300개 중 50개, 3 = 12-28 도안 2000개 채우기)
const BASE_LEVELS = 558 + require('./more').load().filter(p => !p.opt.pa).length; // regular levels (patterns.js); 12-28: + tools/more regular pictures
const MIN_NEW = 659; // new slots go after every class that already existed (v1.0.70: 658 classes), so nobody's progress moves (batch 2 used 359)

const L = []; require('./designs-pastel')((name, w, h, f) => L.push({ name, w, h, f }));
// 12-20: 50 of the 300 new pictures are pastel (tools/designs-new300.js), with their own scale and bold background
{ const N = require('./designs-new300'); N.L.filter(p => N.PASTEL.has(p.name)).forEach(p => L.push({ ...p, s: N.SCALE[p.style] })); }
const K = require('./new300-kit');
// 12-28: pastel pictures of the 2000 fill (tools/more, opt.pa). Objects get a bold background about 4 in 10 times, like the regular ones.
{ const BGS = ['stripe', 'hstripe', 'diag', 'check', 'wave', 'rays', 'rings', 'dots', 'split']; const hn = (n, k) => { let h = 7 + k; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) % 1000003; return h / 1000003; };
  require('./more').load().filter(p => p.opt.pa).forEach(p => { const b = p.opt.bg || (p.kind === 'o' && !p.opt.A && hn(p.name, 0) < .42 ? BGS[Math.floor(hn(p.name, 1) * BGS.length)] : null); L.push({ name: p.name, w: p.w, h: p.h, f: p.f, s: p.opt.s ?? (p.kind === 'o' && !b ? 1.2 : 1), bg: b }); }); }

// same clean-up as gen-more.js: no colour over 43%, no 1-2 cell bits
const SHADE = { [R]: BU, [Y]: O, [W]: GY, [CR]: O, [PK]: SP, [SP]: PK, [SK]: BL, [BL]: NV, [GR]: DG, [DG]: GR, [O]: BR, [LV]: PU, [PU]: LV, [GY]: DGY, [DGY]: GY, [BR]: BU, [BE]: BR, [NV]: BL, [MI]: GR, [BU]: R, [BK]: DGY };
function balance(g, lim = .43) {
  for (let it = 0; it < 4; it++) {
    const cnt = {}; let t = 0; g.a.forEach(c => { if (c >= 0) { cnt[c] = (cnt[c] || 0) + 1; t++; } });
    const top = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    if (cnt[top] / t <= lim) return;
    const need = Math.ceil(cnt[top] - lim * t * .97) + 1, cells = [];
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.a[y * g.w + x] === top) cells.push([x / g.w + y / g.h, y * g.w + x]);
    cells.sort((a, b) => b[0] - a[0]); const have = Object.keys(cnt).map(Number);
    const sh = [SHADE[top] ?? GY, GY, SP, O, BL, PU, BR].find(c => c !== top && !CLASH.some(([x, y]) => (x === c && have.includes(y)) || (y === c && have.includes(x))));
    cells.slice(0, need).forEach(([, i]) => (g.a[i] = sh));
  }
}
function dropSpecks(g) {
  const Wd = g.w, H = g.h, a = g.a, seen = new Uint8Array(Wd * H);
  for (let i = 0; i < Wd * H; i++) { if (a[i] < 0 || seen[i]) continue; const q = [i], Gr = []; seen[i] = 1;
    while (q.length) { const k = q.pop(); Gr.push(k); const x = k % Wd, y = k / Wd | 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y2 = y + v; if (X < 0 || Y2 < 0 || X >= Wd || Y2 >= H) continue; const j = Y2 * Wd + X; if (!seen[j] && a[j] >= 0) { seen[j] = 1; q.push(j); } } }
    if (Gr.length < 3) Gr.forEach(k => (a[k] = -1)); }
}
const CLASH = [[W, CR], [LV, GY], [SK, MI], [Y, BE]];
const NAMES = ['흰색', '크림', '노랑', '주황', '빨강', '딸기우유', '핑크', '라벤더', '보라', '하늘', '파랑', '남색', '민트', '초록', '진초록', '베이지', '갈색', '회색', '진회색', '검정', '버건디'];
// slots
const SLOTF = 'patterns/pastel-slots.txt';
const slots = new Map(fs.existsSync(SLOTF) ? fs.readFileSync(SLOTF, 'utf8').split('\n').filter(l => /^\d/.test(l)).map(l => { const f = l.split('|'); return [f[1].trim(), { at: +f[0], v: +(f[2] || 1) }]; }) : []);
let seed = 20261217 + slots.size; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const used = new Set([...slots.values()].map(s => s.at));
for (const p of L) if (!slots.has(p.name)) {
  const max = BASE_LEVELS + L.length; let at; const lo = BATCH > 1 ? MIN_NEW : 10; do at = lo + Math.floor(rnd() * (max - lo + 1)); while (used.has(at));
  used.add(at); slots.set(p.name, { at, v: BATCH });
}
for (const n of [...slots.keys()]) if (!L.some(p => p.name === n)) slots.delete(n);
fs.writeFileSync(SLOTF, '# 파스텔 도안 클래스 번호|이름|배치 (tools/gen-pastel.js가 관리, 한 번 정한 번호는 안 바뀜)\n' + [...slots].sort((a, b) => a[1].at - b[1].at).map(([n, s]) => `${s.at}|${n}|${s.v}`).join('\n') + '\n');

const out = [];
for (const p of L) {
  // wide pictures (user: no wide boards) get rows above and below, filled with a soft two-tone background
  // one colour over 43% (often white): give it a background too, instead of a big grey shadow
  const topShare = (() => { const t = G(p.w, p.h, 1.15, 0); p.f(t); const c = {}; let n = 0; t.a.forEach(v => { if (v >= 0) { c[v] = (c[v] || 0) + 1; n++; } }); return Math.max(...Object.values(c)) / n; })();
  const tallH = p.w / p.h > 1.2 ? Math.round(p.w / 1.08) : p.h, oy = Math.floor((tallH - p.h) / 2), bgOn = !p.s && (tallH > p.h || topShare > .43);
  const g = p.s ? G(p.w, p.h, p.s, 0) : G(p.w, tallH, 1.15, bgOn ? 1 : 0, oy); p.f(g);
  if (p.s) { // 12-20 pictures were drawn with the normal colours: swap the smaller colour of a look-alike pastel pair
    const ALT = { [CR]: [SP, O], [W]: [GY, SP], [BE]: [O, BR], [Y]: [O], [MI]: [GR], [SK]: [BL], [GY]: [DGY], [LV]: [PU] };
    for (let it = 0; it < 3; it++) for (const [a, b] of CLASH) { const n = c => g.a.filter(v => v === c).length; if (!n(a) || !n(b)) continue;
      const minor = n(a) < n(b) ? a : b, has = new Set(g.a), to = ALT[minor].find(c => !CLASH.some(([x, y]) => (x === c && has.has(y)) || (y === c && has.has(x)))) ?? ALT[minor][0];
      g.a.forEach((v, i) => { if (v === minor) g.a[i] = to; }); }
  }
  if (p.bg) K.background(g, p.bg, p.name.length * 7 + p.w, (a, b, used) => ![a, b].some(c => CLASH.some(([x, y]) => (x === c && (used[y] || y === (c === a ? b : a))) || (y === c && (used[x] || x === (c === a ? b : a))))));
  if (bgOn) { const has = new Set(g.a.filter(c => c >= 0)); const ok = c => !has.has(c) && !CLASH.some(([x, y]) => (x === c && has.has(y)) || (y === c && has.has(x)));
    const pair = [[SK, W], [MI, CR], [LV, W], [CR, SP], [SP, W], [MI, W], [Y, CR], [SK, SP], [MI, SP], [LV, SP], [Y, SP], [SK, Y], [SK, LV], [MI, LV], [MI, PU], [SK, PU]].find(([a, b]) => ok(a) && ok(b) && !CLASH.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) || [SK, W];
    const E = []; for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (g.a[j * g.w + i] < 0) E.push([j + Math.sin(i * .5) * .8, j * g.w + i]);
    E.sort((x, y) => x[0] - y[0]); const cut = Math.min(E.length * .62, g.w * g.h * .4); E.forEach(([, k], n) => (g.a[k] = n < cut ? pair[0] : pair[1])); }
  balance(g); dropSpecks(g); balance(g);
  const cnt = {}; let t = 0; g.a.forEach(c => { if (c >= 0) { cnt[c] = (cnt[c] || 0) + 1; t++; } });
  const warn = [];
  const mx = Math.max(...Object.values(cnt)) / t; if (mx > .45) warn.push('한 색 ' + Math.round(mx * 100) + '%');
  CLASH.forEach(([a, b]) => { if (cnt[a] && cnt[b]) warn.push(`${NAMES[a]}+${NAMES[b]}`); });
  if (warn.length) console.warn(p.name, warn.join(', '));
  // trim empty rows/cols
  let x0 = g.w, x1 = -1, y0 = g.h, y1 = -1; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.a[y * g.w + x] >= 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, a = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) a.push(g.a[y * g.w + x]);
  let T = { w, h, a }; if (p.s) { T = K.tall(T, p.name.length * 5 + 3, (x, y, used) => ![x, y].some(c => CLASH.some(([u, v]) => (u === c && used[v]) || (v === c && used[u])))); }
  const s = slots.get(p.name);
  if (s.v >= 3) { balance(T, .44); } // 12-28: the padding rows can push one colour over 45% (that board could never be dealt)
  out.push({ n: p.name, w: T.w, h: T.h, a: T.a, at: s.at, v: s.v, t, colors: Object.keys(cnt).length });
}
out.sort((a, b) => a.at - b.at);
const js = out.map(p => ({ n: p.n, w: p.w, h: p.h, d: p.a.map(c => (c < 0 ? '.' : String.fromCharCode(97 + c))).join(''), pa: 1, v: p.v, at: p.at }));
fs.writeFileSync('www/patterns-pastel.js', `// Macaron-pastel levels (made with tools/gen-pastel.js from tools/designs-pastel.js). Do not edit by hand.
// pa:1 = colours are the pastel set (index + 21). at = the class number the picture lands on; v = batch it came in.
(function(){const P=window.CLEEZE_PATTERNS=window.CLEEZE_PATTERNS||[];const A=${JSON.stringify(js)};A.sort((a,b)=>a.at-b.at).forEach(p=>P.splice(Math.min(p.at-1,P.length),0,p));})();
`);
// pastel colours = 40% white (user picked "A 마카롱", 12-17)
const mix = (h, t) => [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) + (255 - parseInt(h.substr(i, 2), 16)) * t));
const PRGB = PAL.map(h => mix(h, .4));
function toPNG(p, sc = 1) {
  const png = new PNG({ width: p.w * sc, height: p.h * sc });
  for (let y = 0; y < p.h * sc; y++) for (let x = 0; x < p.w * sc; x++) { const c = p.a[Math.floor(y / sc) * p.w + Math.floor(x / sc)], i = (y * p.w * sc + x) * 4; if (c < 0) png.data[i + 3] = 0; else png.data.set([...PRGB[c], 255], i); }
  return png;
}
fs.mkdirSync('patterns/pastel', { recursive: true });
for (const f of fs.readdirSync('patterns/pastel')) if (f.endsWith('.png')) fs.unlinkSync('patterns/pastel/' + f);
for (const p of out) fs.writeFileSync(`patterns/pastel/${String(p.at).padStart(3, '0')}-${p.n}.png`, PNG.sync.write(toPNG(p)));
console.log(`pastel: ${out.length} pictures, slots ${out.map(p => p.at).join(',')}`);
console.log(out.map(p => `${p.at} ${p.n} ${p.w}x${p.h} ${p.t}비즈 ${p.colors}색`).join('\n'));
