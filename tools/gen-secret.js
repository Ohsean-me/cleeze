// Legendary (secret) pictures won from the capsule machine: patterns/secret/NNN-name.png (1 pixel = 1 bead).
// node tools/gen-secret.js [--sheet out.png]   (every picture also needs a line in patterns/messages.txt)
const fs = require('fs'), path = require('path');
const { PNG } = require('pngjs');
const { C, PAL, G } = require('./paint');
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;
const L = [];
const d = (no, name, w, h, f) => L.push({ no, name, w, h, f });

d(7, '불사조', 22, 24, g => {
  // wings of flame, body, long tail
  g.poly([[11, 9], [1, 2], [2, 8], [0, 11], [5, 13], [11, 14]], O);
  g.poly([[11, 9], [21, 2], [20, 8], [22, 11], [17, 13], [11, 14]], O);
  g.poly([[11, 10], [3, 5], [4, 9], [3, 11], [7, 12], [11, 13]], Y, [O]);
  g.poly([[11, 10], [19, 5], [18, 9], [19, 11], [15, 12], [11, 13]], Y, [O]);
  g.ell(11, 12, 3, 4.4, R); g.circ(11, 6.4, 2.4, R); g.poly([[11, 3.8], [9.6, 1], [11, 2.4], [12.4, 0], [12.4, 3.6]], Y);
  g.poly([[13, 6.2], [15.4, 7], [13, 7.6]], Y); g.set(11, 5, BK); g.set(11, 6, W, [R]);
  g.poly([[9, 15], [13, 15], [16, 23.6], [11, 20], [6, 23.6]], R); g.poly([[10, 16], [12, 16], [13.6, 22], [11, 19], [8.4, 22]], O, [R]);
  g.line(11, 17, 11, 21, 1, Y); g.fill((x, y) => x > 11.6 && y > 9 && y < 15, BU, [R]);
});
d(8, '요술 램프', 24, 20, g => {
  g.ell(12, 13, 7, 4, Y); g.fill((x, y) => y > 13.6, O, [Y]);
  g.poly([[18, 12], [23.6, 8], [23, 10], [19, 15]], Y); g.ring(5, 12.5, 1.6, 2.8, O);
  g.rect(9, 7, 15, 9, O); g.ell(12, 6.4, 2, 1.4, Y); g.circ(12, 4.4, .9, R);
  g.rect(8, 17, 16, 18, O); g.rect(10, 19, 14, 19, BR);
  g.set(9, 11, W).set(10, 10, W); g.circ(12, 13, 1.2, SK);
  // smoke wish curl
  g.path([[23, 7], [21, 4], [22, 1.5], [19, .5], [17, 2]], 1.2, LV); g.set(16, 2, PU);
});
d(9, '수정 구슬', 22, 24, g => {
  g.circ(11, 10, 9, PU); g.circ(10, 9.4, 7.6, LV, [PU]); g.circ(9, 8, 4.6, SK, [LV]);
  g.circ(7, 6, 1.8, W); g.set(13, 5, W).set(15, 12, W).set(6, 13, W);
  g.star(13, 11, 2.2, .9, Y, 4);
  g.poly([[4, 18], [18, 18], [20, 23.5], [2, 23.5]], BR); g.rect(5, 18, 16, 19, BE); g.rect(3, 22, 18, 23, BU);
  g.set(7, 21, Y).set(11, 21, Y).set(15, 21, Y);
});
d(10, '마법 물약', 18, 24, g => {
  g.circ(9, 15, 7.6, SK); g.rect(7, 3, 11, 9, SK); g.rect(6, 1, 12, 2, BR); g.rect(7, 0, 11, 0, BE);
  g.fill((x, y) => y > 11.5, PK, [SK]); g.fill((x, y) => y > 11.5 && y < 13, SP, [PK]);
  g.circ(6, 17, 1, W); g.circ(11, 19, .8, W); g.circ(8.5, 14.6, .6, W); g.set(12, 15, Y);
  g.line(4, 10, 4, 14, 1, W); g.outline(NV, SK); g.outline(BU, PK);
  g.heart(9, 18.4, 2.2, R);
});
d(11, '황금 거위', 24, 22, g => {
  g.ell(12, 13, 8, 5.4, Y); g.ell(5.4, 6, 2.4, 2, Y); g.line(5.4, 7, 8, 12, 2.4, Y);
  g.poly([[2.6, 5.6], [0, 6.4], [2.6, 7]], O); g.set(5, 5, BK);
  g.poly([[18, 10], [23.6, 6], [22, 13]], Y); g.ell(13, 12, 5, 2.8, CR, [Y]); g.path([[9, 12], [13, 13], [17, 11.6]], 1, O);
  g.fill((x, y) => y > 15.4, O, [Y]); g.rect(9, 18, 9, 20, O); g.rect(15, 18, 15, 20, O);
  g.ell(20, 18.6, 2.2, 2.8, CR); g.set(19, 17, W);
  g.set(1, 1, Y).set(22, 2, Y).set(3, 14, CR);
});
d(12, '마법서', 24, 22, g => {
  g.poly([[1, 4], [12, 6], [12, 21], [1, 19]], PU); g.poly([[23, 4], [12, 6], [12, 21], [23, 19]], PU);
  g.poly([[2, 4.4], [11.5, 6.2], [11.5, 19.4], [2, 17.6]], CR); g.poly([[22, 4.4], [12.5, 6.2], [12.5, 19.4], [22, 17.6]], CR);
  [9, 11, 13, 15].forEach(y => { g.line(3.4, y - 2, 10, y - .8, 1, BE); });
  g.star(17.2, 11.4, 3.2, 1.4, Y); g.circ(17.2, 11.4, .8, O);
  g.path([[8, 4], [6, 1.5], [9, .5]], 1, LV); g.path([[15, 4], [17, 1], [20, 1.5]], 1, SK); g.set(12, 2, Y);
  g.rect(11, 6, 12, 21, NV); g.rect(1, 19, 23, 21, NV, [PU]);
});
d(13, '요술 거울', 18, 26, g => {
  g.ell(9, 10, 8.4, 9.6, Y); g.ell(9, 10, 6.6, 7.8, SK, [Y]); g.fill((x, y) => x + y < 15, W, [SK]);
  g.fill((x, y) => x + y > 20, BL, [SK]); g.rect(8, 19, 10, 25, Y); g.rect(6, 24, 12, 25, O);
  g.heart(9, 0.8, 1.6, PK); g.circ(.8, 10, .9, R); g.circ(17.2, 10, .9, R);
  g.set(5, 6, W).set(6, 5, W); g.fill((x, y) => y > 22 && y < 24, O, [Y]);
  g.star(12, 13, 1.6, .7, LV, 4);
});
d(14, '유성', 24, 22, g => {
  g.fill((x, y) => x - y > -4 && x - y < 6 && x + y < 34, BL); g.fill((x, y) => x - y > -2 && x - y < 4 && x + y < 34, SK, [BL]);
  g.fill((x, y) => Math.abs(x - y - 1) < 1 && x + y < 34, W, [SK]);
  g.star(18, 16, 6, 2.6, Y); g.star(18, 16, 3, 1.3, CR); g.fill((x, y) => x > 19 && y > 17, O, [Y]);
  [[3, 14], [7, 19], [20, 4], [14, 3], [2, 4]].forEach(([x, y]) => g.set(x, y, Y));
  g.set(17, 15, BK).set(19, 15, BK); g.set(18, 17, R);
});
d(15, '은하수 소용돌이', 24, 24, g => {
  g.circ(12, 12, 11.6, NV);
  g.fill((x, y) => { const r = Math.hypot(x - 12, y - 12), a = Math.atan2(y - 12, x - 12); return r < 11 && Math.cos(2 * a - r * .55) > .45; }, PU, [NV]);
  g.fill((x, y) => { const r = Math.hypot(x - 12, y - 12), a = Math.atan2(y - 12, x - 12); return r < 9 && Math.cos(2 * a - r * .55) > .8; }, LV, [PU]);
  g.circ(12, 12, 2.6, W); g.circ(12, 12, 1.4, CR);
  [[3, 7], [19, 4], [5, 18], [20, 18], [15, 21], [8, 3]].forEach(([x, y]) => g.set(x, y, Y));
  g.fill((x, y) => Math.hypot(x - 12, y - 12) > 10.6, BK, [NV]);
});
d(16, '황금 성배', 20, 24, g => {
  g.poly([[1, 2], [19, 2], [16, 11], [4, 11]], Y); g.ell(10, 11, 6, 3, Y); g.rect(9, 13, 11, 18, O); g.ell(10, 16, 2.4, 1, Y);
  g.poly([[4, 19], [16, 19], [18, 23.5], [2, 23.5]], Y); g.fill((x, y) => x > 11, O, [Y]);
  g.rect(1, 2, 18, 3, O); g.circ(10, 7, 2, R); g.circ(5.4, 6.4, 1, SK); g.circ(14.6, 6.4, 1, MI); g.circ(10, 21, 1.2, PU);
  g.set(5, 9, W).set(4, 5, W); g.rect(2, 0, 17, 1, PK); g.set(6, 1, SP).set(12, 0, SP);
});
d(17, '오로라 설산', 24, 24, g => {
  g.rect(0, 0, 23, 23, NV);
  g.fill((x, y) => y < 12 && Math.abs(y - 5 - Math.sin(x * .5) * 2) < 1.6, MI); g.fill((x, y) => y < 12 && Math.abs(y - 7.6 - Math.sin(x * .5 + 1) * 2) < 1, GR);
  g.fill((x, y) => y < 12 && Math.abs(y - 3 - Math.sin(x * .5 - 1) * 2) < .8, LV);
  g.poly([[-1, 23.6], [8, 9], [17, 23.6]], GY); g.poly([[6, 23.6], [16, 11], [25, 23.6]], DGY);
  g.poly([[8, 9], [5.4, 13.4], [7, 12.6], [8.4, 14], [10, 12.4], [11, 13.6]], W); g.poly([[16, 11], [13.4, 15], [15, 14.4], [16.4, 15.6], [18, 14], [18.8, 14.8]], W);
  [[2, 2], [21, 1], [12, 1], [4, 9], [22, 9]].forEach(([x, y]) => g.set(x, y, Y)); g.rect(0, 22, 23, 23, W);
});
d(18, '용의 알', 20, 24, g => {
  g.ell(10, 13, 8.4, 10.4, MI); g.fill((x, y) => x > 11 && y > 10, GR, [MI]);
  [[6, 8], [12, 6], [9, 14], [14, 15], [5, 17], [11, 20]].forEach(([x, y]) => g.circ(x, y, 1.4, DG, [MI, GR]));
  g.path([[2, 12], [5, 13], [7, 11], [10, 13], [13, 11], [16, 13], [18, 12]], 1, Y); g.set(6, 5, W).set(5, 6, W);
  g.ell(10, 23, 8, 1.4, BR); g.fill((x, y) => y > 22, BR); g.ell(10, 22, 9, 1, O, [-1]);
  g.set(1, 3, Y).set(18, 2, Y).set(17, 6, CR);
});
d(19, '설인', 22, 24, g => {
  g.ell(11, 14, 8, 9, W); g.circ(11, 6, 5.4, W); g.ell(11, 7, 3.6, 3, SK, [W]);
  g.set(9, 6, BK).set(13, 6, BK); g.rect(10, 8, 12, 8, NV); g.set(11, 9, PK);
  g.ell(3, 14, 2, 4, W); g.ell(19, 14, 2, 4, W); g.ell(7.6, 22.6, 2.6, 1.4, SK); g.ell(14.4, 22.6, 2.6, 1.4, SK);
  g.fill((x, y) => (Math.floor(x) * 7 + Math.floor(y) * 3) % 11 === 0, CR, [W]); g.outline(GY, W);
  g.ell(11, 15, 4, 4.4, SK, [W, CR]); g.set(5, 1, SK).set(17, 2, SK).set(1, 8, SK);
});
d(20, '행운의 네잎 요정', 22, 24, g => { // tiny fairy sitting on a big clover leaf, wings up
  [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]].forEach(([a, b]) => g.heart(11 + a, 15 + b, 3.6, GR));
  g.fill((x, y) => x > 11, DG, [GR]); g.line(11, 19, 13, 23.6, 1.2, DG);
  g.ell(6, 5, 3.4, 2.4, SK); g.ell(16, 5, 3.4, 2.4, SK); g.ell(7, 9, 2.4, 1.6, LV); g.ell(15, 9, 2.4, 1.6, LV);
  g.circ(11, 4.4, 2, BE); g.poly([[9, 7], [13, 7], [14, 13], [8, 13]], PK); g.rect(9, 2, 13, 3, Y); g.set(10, 4, BK).set(12, 4, BK);
  g.line(14, 8, 18, 3, 1, BR); g.star(18.4, 2.2, 2, .8, Y);
});
const SHADE = { [R]: BU, [Y]: O, [W]: CR, [CR]: BE, [PK]: SP, [SP]: PK, [SK]: BL, [BL]: NV, [GR]: DG, [DG]: GR, [O]: BR, [LV]: PU, [PU]: LV, [GY]: DGY, [DGY]: GY, [BR]: BU, [BE]: BR, [NV]: BL, [MI]: GR, [BU]: R, [BK]: DGY };
function balance(g, lim = .43) {
  for (let it = 0; it < 4; it++) {
    const cnt = {}; let t = 0; g.a.forEach(c => { if (c >= 0) { cnt[c] = (cnt[c] || 0) + 1; t++; } });
    const top = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; if (cnt[top] / t <= lim) return;
    const need = Math.ceil(cnt[top] - lim * t * .97) + 1, cells = [];
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.a[y * g.w + x] === top) cells.push([x / g.w + y / g.h, y * g.w + x]);
    cells.sort((a, b) => b[0] - a[0]); cells.slice(0, need).forEach(([, i]) => (g.a[i] = SHADE[top] ?? GY));
  }
}
const rgb = PAL.map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
function toPNG(g, scale = 1, bg = null) {
  const png = new PNG({ width: g.w * scale, height: g.h * scale });
  for (let y = 0; y < g.h * scale; y++) for (let x = 0; x < g.w * scale; x++) {
    const c = g.a[Math.floor(y / scale) * g.w + Math.floor(x / scale)], i = (y * g.w * scale + x) * 4;
    if (c < 0) { if (bg) png.data.set([...bg, 255], i); else png.data[i + 3] = 0; } else png.data.set([...rgb[c], 255], i);
  }
  return png;
}
const dir = path.resolve(__dirname, '..', 'patterns', 'secret'), args = process.argv.slice(2);
const out = L.map(p => { const g = G(p.w, p.h); p.f(g); balance(g); return { ...p, g }; });
for (const p of out) {
  const cnt = {}; let t = 0; p.g.a.forEach(c => c >= 0 && (cnt[c] = (cnt[c] || 0) + 1, t++));
  const top = Math.max(...Object.values(cnt)) / t;
  console.log(p.no, p.name, p.g.w + 'x' + p.g.h, t, Object.keys(cnt).length + '색', (top * 100 | 0) + '%');
  if (!args.includes('--dry')) {
    const pre = String(p.no).padStart(3, '0') + '-';
    fs.readdirSync(dir).filter(f => f.startsWith(pre)).forEach(f => fs.unlinkSync(path.join(dir, f)));
    fs.writeFileSync(path.join(dir, pre + p.name + '.png'), PNG.sync.write(toPNG(p.g)));
  }
}
const si = args.indexOf('--sheet');
if (si >= 0) {
  const S = 8, cols = 5, cw = 26 * S, ch = 27 * S, rows = Math.ceil(out.length / cols);
  const sheet = new PNG({ width: cols * cw, height: rows * ch }); sheet.data.fill(235);
  out.forEach((p, k) => { const src = toPNG(p.g, S, [214, 210, 220]); PNG.bitblt(src, sheet, 0, 0, src.width, src.height, (k % cols) * cw + 4, Math.floor(k / cols) * ch + 4); });
  fs.writeFileSync(args[si + 1], PNG.sync.write(sheet));
}
