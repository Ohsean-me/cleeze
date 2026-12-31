// 도안 다시 그리기 (12-31): pictures the user found careless, doubled subjects and the landmarks, drawn again by hand.
// Every entry is keyed by its CLASS number (what the player sees); the file / pastel slot / colour-cycle entry behind it is found here,
// so class numbers and clear records never move. Run after gen-2000.js / gen-pastel.js / gen-cycle.js if those are ever run again:
//   node tools/gen-redraw.js && node tools/build-patterns.mjs && node tools/check-subjects.mjs && node tools/build-deals.mjs
//   node tools/gen-redraw.js --draw out.json   only draws (nothing is written to patterns/ or www/)
const fs = require('fs'), path = require('path'), { PNG } = require('pngjs');
const { C, PAL, G } = require('./paint'), K0 = require('./more/kit'), N = require('./new300-kit');
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;
const root = path.resolve(__dirname, '..'), at = f => path.join(root, f);
const L = [];
for (const f of fs.readdirSync(at('tools/redraw')).filter(f => f.endsWith('.js')).sort())
  require('./redraw/' + f)((cls, name, msg, w, h, f, opt = {}) => L.push({ cls, name, msg, w, h, f, opt }), { ...K0, C });

// short names for drawing: coordinates are beads, a shape covers a bead when its centre is inside
function pen(w, h, pad) {
  const g = G(w, h, 1, pad);
  return Object.assign(g, {
    e: g.ell, c: g.circ, r: g.rect, q: g.rrect, p: g.poly, l: g.line, z: g.path, x: g.px, f: g.fill,
    // copy the left half onto the right half
    mir() { for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w >> 1; i++) g.a[j * g.w + g.w - 1 - i] = g.a[j * g.w + i]; return g; },
    // everything still empty: flat ground colour a, and b below y
    bg(a, b, y) { g.a.forEach((c, k) => { if (c < 0) g.a[k] = b != null && Math.floor(k / g.w) - pad >= y ? b : a; }); return g; },
  });
}
const OUTC = { [R]: BU, [PK]: BU, [SP]: PK, [BU]: BK, [Y]: BR, [O]: BR, [CR]: BR, [BE]: BR, [BR]: BU, [GR]: DG, [MI]: DG, [DG]: BK, [SK]: NV, [BL]: NV, [LV]: PU, [PU]: NV, [NV]: BK, [W]: DGY, [GY]: DGY, [DGY]: BK, [BK]: BK };
function outline(g) { // hard classes keep their dark outline
  const add = [];
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
    if (g.a[j * g.w + i] >= 0) continue; const cnt = {};
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const c = g.cget(i + u, j + v); if (c >= 0) cnt[c] = (cnt[c] || 0) + (u && v ? 1 : 2); }
    const top = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0]; if (top != null) add.push([j * g.w + i, OUTC[top] ?? BK]);
  }
  add.forEach(([k, c]) => (g.a[k] = c));
}
const share = a => { const n = {}; let t = 0; a.forEach(c => { if (c >= 0) { n[c] = (n[c] || 0) + 1; t++; } }); const top = Object.keys(n).sort((x, y) => n[y] - n[x])[0]; return { top: +top, p: n[top] / t, t, k: Object.keys(n).length }; };
function draw(e, hard) {
  const g = pen(e.w, e.h, hard ? 1 : 0); e.f(g);
  N.dropSpecks(g); if (hard) outline(g);
  const s = share(g.a); if (s.p > .45) { console.warn(`${e.cls} ${e.name}: 한 색 ${Math.round(s.p * 100)}% (${s.top}) → 자동 음영`); N.balance(g, .44); }
  return N.trim(g);
}

// class -> where it is stored
const ctx = {}; const run = f => new Function('window', fs.readFileSync(at('www/' + f), 'utf8'))(ctx);
['patterns.js', 'patterns-cycle.js', 'patterns-pastel.js'].forEach(run);
const P = ctx.CLEEZE_PATTERNS, seen = new Set(), out = [];
for (const e of L) {
  if (seen.has(e.cls)) throw new Error('두 번 그림: ' + e.cls); seen.add(e.cls);
  const p = P[e.cls - 1], name = e.name || p.n, t = draw({ ...e, name }, p.hd);
  if (t.w > 40 || t.h > 40) throw new Error(`${e.cls} ${name}: ${t.w}x${t.h} (40칸까지)`);
  out.push({ ...e, name, old: p, t, s: share(t.a) });
}
const str = a => a.map(c => (c < 0 ? '.' : String.fromCharCode(97 + c))).join('');
if (process.argv[2] === '--draw') {
  fs.writeFileSync(process.argv[3], JSON.stringify(out.map(o => ({ cls: o.cls, n: o.name, w: o.t.w, h: o.t.h, d: str(o.t.a), pa: o.old.pa, was: o.old.n }))));
  console.log(out.length + '개 그림'); process.exit();
}
const mix = (h, t) => [1, 3, 5].map(i => { const v = parseInt(h.substr(i, 2), 16); return Math.round(v + (255 - v) * t); });
const png = (t, tint) => { const g = new PNG({ width: t.w, height: t.h }); t.a.forEach((c, k) => { if (c >= 0) g.data.set([...mix(PAL[c], tint), 255], k * 4); }); return PNG.sync.write(g); };
const put = (dir, no, name, buf) => { const pre = String(no).padStart(3, '0') + '-'; fs.readdirSync(at(dir)).filter(f => f.startsWith(pre)).forEach(f => fs.unlinkSync(path.join(at(dir), f))); fs.writeFileSync(path.join(at(dir), pre + name + '.png'), buf); };
const patch = f => { const s = fs.readFileSync(at('www/' + f), 'utf8'), i = s.indexOf('=[{"n"') + 1, j = s.indexOf('}];', i) + 2; return { L: JSON.parse(s.slice(i, j)), save(A) { fs.writeFileSync(at('www/' + f), s.slice(0, i) + JSON.stringify(A) + s.slice(j)); } }; };
const pas = patch('patterns-pastel.js'), cyc = patch('patterns-cycle.js');
for (const o of out) {
  const v = { n: o.name, w: o.t.w, h: o.t.h, d: str(o.t.a) };
  if (o.old.pa) { Object.assign(pas.L.find(p => p.at === o.cls), v); put('patterns/pastel', o.cls, o.name, png(o.t, .4)); }
  else if (o.old.cy) Object.assign(cyc.L.find(p => p.n === o.old.n), v);
  else put('patterns', o.old.i, o.name, png(o.t, 0));
}
pas.save(pas.L); cyc.save(cyc.L);
const mf = at('patterns/messages.txt'), TAG = '# 12-31 다시 그린 도안 (tools/redraw, gen-redraw.js가 관리)';
let m = fs.readFileSync(mf, 'utf8'); if (m.includes(TAG)) m = m.slice(0, m.indexOf(TAG));
fs.writeFileSync(mf, m.replace(/\n*$/, '\n') + TAG + '\n' + out.filter(o => o.msg).map(o => o.name + '|' + o.msg).join('\n') + '\n');
console.log(out.length + '개 도안을 넣음');
