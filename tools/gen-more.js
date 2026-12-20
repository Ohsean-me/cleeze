// Draws level pictures in code and saves them as patterns/NNN-name.png (1 pixel = 1 bead).
// node tools/gen-more.js            -> writes the PNGs (every new picture also needs a line in patterns/messages.txt)
// node tools/gen-more.js --sheet x  -> also writes a contact sheet PNG for checking
// Pictures are kept square or taller than wide (wide boards are tiring to play on a phone).
const fs = require('fs'), path = require('path');
const { PNG } = require('pngjs');
const { C, PAL, G, hash } = require('./paint');
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;
const L = [];
const d = (no, name, w, h, f) => L.push({ no, name, w, h, f });
const eyes = (g, x1, x2, y, c = BK) => g.set(x1, y, c).set(x2, y, c);


/* ===== tutorial pictures, levels 1-10 (user 12-15: the first levels must be tutorial-easy, few colours) =====
   colours grow 3 -> 5 and beads ~30 -> ~120; no colour over ~43% */
d(1, '분홍 하트', 8, 7, g => { g.heart(4, 3.6, 3.3, PK); g.fill((x, y) => x < 4, SP, [PK]); g.set(2, 2, W).set(2, 3, W).set(3, 2, W); });
d(2, '노란 별', 11, 11, g => { g.star(5.5, 6, 5.6, 2.5, Y); g.star(5.5, 6, 2.9, 1.3, CR); g.fill((x, y) => x > 5.5, O, [Y]); });
d(3, '방울토마토', 10, 11, g => { g.circ(5, 6.3, 4.4, R); g.fill((x, y) => x < 4.6 && y < 7, SP, [R]); g.rect(4, 0, 5, 2, GR); g.rect(2, 2, 7, 2, GR); });
d(4, '뭉게구름', 12, 9, g => { g.circ(4, 5, 3, W); g.circ(7.5, 4, 3.4, W); g.circ(9.5, 6, 2.4, W); g.rect(1, 6, 11, 7, W); g.fill((x, y) => y > 5.6, SK, [W]); g.rect(3, 8, 9, 8, BL); });
d(5, '꼬마 물고기', 12, 11, g => { g.ell(5, 5.5, 4.6, 3.8, O); g.fill((x, y) => y > 5.6, Y, [O]); g.poly([[8.6, 5.5], [11.9, 1.6], [11.9, 9.4]], PK); g.set(3, 4, BK); });
d(6, '딸기 콘', 10, 14, g => { g.circ(5, 4, 4, PK); g.fill((x, y) => y < 3, SP, [PK]); g.poly([[1, 6.5], [9, 6.5], [5, 13.8]], BE); g.fill((x, y, i, j) => (i + j) % 3 === 0, BR, [BE]); g.set(3, 2, W).set(4, 1, W); });
d(7, '아기 오리', 12, 12, g => { g.circ(4.5, 4, 3, Y); g.ell(6.5, 8.2, 5, 3.2, Y); g.fill((x, y) => y > 8.6, O, [Y]); g.rect(0, 3, 1, 4, O); g.set(3, 3, BK); g.rect(0, 11, 11, 11, SK); g.fill((x, y) => y > 10.6, SK); });
d(8, '꼬마 집', 12, 12, g => { g.poly([[6, .5], [11.5, 5.5], [.5, 5.5]], R); g.rect(1, 5, 10, 11, BE); g.rect(5, 7, 6, 11, BR); g.rect(2, 7, 3, 8, SK); g.rect(8, 7, 9, 8, SK); g.fill((x, y) => y > 3.6 && y < 5.5, R, [R]); });
d(9, '꽃 한 송이', 12, 14, g => { [[0, -2.6], [2.5, -.8], [1.6, 2.1], [-1.6, 2.1], [-2.5, -.8]].forEach(([a, b]) => g.circ(6 + a, 4.6 + b, 2, PK)); g.circ(6, 4.6, 1.5, Y); g.rect(5.5, 7, 6.4, 13, GR); g.ell(3.5, 10.5, 2.2, 1, GR); g.ell(8.6, 9.8, 2.2, 1, DG); g.fill((x, y) => y > 4.6, SP, [PK]); });
d(10, '무지개 구름', 14, 12, g => { [[R, 6.5], [Y, 5.2], [GR, 3.9], [BL, 2.6]].forEach(([c, r]) => g.fill((x, y) => y < 8 && Math.hypot(x - 7, y - 8) <= r && Math.hypot(x - 7, y - 8) > r - 1.4, c)); g.circ(2.5, 8.5, 2.3, W); g.circ(11.5, 8.5, 2.3, W); g.circ(4, 9.4, 1.8, W); g.circ(10, 9.4, 1.8, W); });

/* ===== replacements for wide pictures (same level number) ===== */
d('회전목마', '회전목마', 26, 30, g => {
  g.poly([[13, 0.5], [1, 9], [25, 9]], PK);
  g.fill((x, y) => Math.floor((Math.atan2(y - 0.5, x - 13) + Math.PI) / Math.PI * 14) % 2 === 0, W, [PK]);
  g.rect(1, 9, 24, 10, Y); g.fill((x, y, i, j) => j === 10 && i % 2 === 0, O, [Y]);
  g.set(13, 0, Y);
  [4, 13, 22].forEach(px => g.rect(px, 11, px, 23, Y));
  // horses
  [[4, 15], [13, 18], [22, 15]].forEach(([hx, hy], k) => {
    const col = [W, LV, SK][k];
    g.ell(hx, hy + .5, 3.4, 2, col); g.ell(hx + 2.6, hy - 1.6, 1.6, 1.4, col); g.rect(hx + 2, hy - 2, hx + 2, hy, col);
    g.line(hx - 2, hy + 2, hx - 2.2, hy + 4.6, 1, col); g.line(hx + 2, hy + 2, hx + 2.4, hy + 4.6, 1, col);
    g.line(hx - 3.4, hy - .2, hx - 4.6, hy + 2, 1, [PK, PU, BL][k]); g.rect(hx + 1, hy - 3, hx + 2, hy - 3, [PK, PU, BL][k]);
    g.set(hx + 3, hy - 2, BK); g.rect(hx - 1, hy - 1, hx + 1, hy - 1, R);
    g.rect(hx, 11, hx, 30, Y, [-1]);
  });
  g.rect(0, 24, 25, 26, PK); g.fill((x, y, i, j) => j === 25 && i % 3 === 1, CR, [PK]);
  g.rect(2, 27, 23, 28, LV); g.rect(5, 29, 20, 29, PU);
});
d(17, '솜사탕', 14, 22, g => {
  [[7, 5, 4.6], [4, 8, 3.6], [10, 8, 3.6], [7, 10, 4], [5, 4, 2.6], [9.5, 3.8, 2.8]].forEach(([x, y, r]) => g.circ(x, y, r, SP));
  g.fill((x, y) => x + y * .6 > 10.5 && hash(Math.floor(x / 2), Math.floor(y / 2)) < .55, LV, [SP]);
  g.fill((x, y) => x < 5.5 && y < 6.5 && Math.hypot(x - 4.5, y - 4.5) < 1.8, W, [SP]);
  g.rect(6, 14, 7, 21, BE); g.rect(6, 14, 6, 21, CR);
});
d(28, '아기 물범', 20, 18, g => {
  g.ell(10, 15.5, 9.5, 2.5, SK); g.ell(10, 16, 7, 1.6, W);
  g.ell(11, 10.5, 7.5, 4.6, W); g.ell(6.5, 7.5, 5, 4.6, W);
  g.ell(3, 12.5, 2, 1.2, GY); g.ell(17.5, 10, 1.6, 2.6, GY);
  g.ell(14, 12.5, 2.4, 1.2, CR, [W]);
  g.set(4, 7, BK).set(8, 7, BK).set(4, 6, BK).set(8, 6, BK);
  g.rect(5, 8, 7, 8, DGY); g.set(6, 9, DGY);
  g.set(3, 9, SP).set(9, 9, SP);
  g.outline(GY, [W]);
});
d(37, '버섯 마을', 30, 32, g => {
  g.rect(0, 26, 29, 31, GR); g.fill((x, y, i, j) => hash(i, j, 3) < .15, DG, [GR]);
  g.poly([[12, 31.5], [18, 31.5], [16, 26], [14, 26]], BE);
  // big mushroom house
  g.ell(10, 12, 9.5, 7.5, R); g.rect(0, 12, 20, 20, -1);
  g.fill((x, y) => [[6, 8], [12, 7], [15.5, 11], [4, 11.5], [10, 11]].some(([a, b]) => Math.hypot(x - a, y - b) < 1.6), W, [R]);
  g.rect(4, 12, 16, 26, CR); g.rect(1, 12, 19, 12, BU);
  g.rrect(8, 18, 12, 27, 2, BR); g.set(11, 22, Y);
  g.rect(5, 15, 6, 16, SK); g.rect(14, 15, 15, 16, SK);
  // small mushroom house
  g.ell(23, 17, 6.5, 5, LV); g.rect(16, 17, 29, 22, -1, [LV]);
  g.fill((x, y) => [[21, 14.5], [25.5, 15], [23, 12.8]].some(([a, b]) => Math.hypot(x - a, y - b) < 1.1), W, [LV]);
  g.rect(19, 17, 27, 26, CR, [-1, GR]); g.rect(17, 17, 29, 17, PU);
  g.rrect(22, 21, 25, 27, 1.5, PU); g.rect(20, 19, 20, 20, SK); g.rect(26, 19, 26, 20, SK);
  // sky dots, flowers
  g.circ(26, 4, 2.6, Y); g.fill((x, y) => Math.hypot(x - 26, y - 4) < 1.2, CR, [Y]);
  [[2, 28], [6, 29], [22, 29], [26, 28], [28, 30]].forEach(([x, y], k) => g.set(x, y, [PK, Y, PK, W, Y][k]));
});
d(39, '꼬마 단추', 10, 10, g => {
  g.circ(5, 5, 4.9, SK); g.ring(5, 5, 3.4, 4.9, BL);
  [[4, 4], [5, 4], [4, 5], [5, 5]].forEach(([x, y]) => g.set(x, y, NV));
  g.set(3, 2, W);
});
d(45, '마카롱 탑', 16, 22, g => {
  [[17, PK, SP], [10.5, MI, W], [4, LV, CR]].forEach(([cy, a, b]) => {
    g.ell(8, cy, 7, 3.1, a); g.rect(1, Math.round(cy), 14, Math.round(cy), b);
    g.fill((x, y) => y > cy - 2.6 && y < cy - 1.4 && x > 3 && x < 7, W, [a]);
  });
  g.rect(3, 21, 12, 21, GY);
});
d(49, '산호초 바닷속', 30, 32, g => {
  g.rect(0, 0, 29, 31, SK); g.fill((x, y) => y > 9 + 1.2 * Math.sin(x * .5), BL); g.fill((x, y) => y > 20 + Math.sin(x * .7), NV);
  g.fill((x, y) => y > 27 + .8 * Math.sin(x * .9 + 1), BE); g.fill((x, y, i, j) => hash(i, j, 9) < .12, CR, [BE]);
  // corals
  g.path([[5, 29], [5, 22], [3, 19]], 1.6, PK); g.path([[5, 24], [8, 20], [8, 17]], 1.6, PK); g.path([[5, 26], [2, 24]], 1.4, PK);
  g.path([[24, 29], [24, 21]], 2, O); g.path([[24, 25], [27, 22], [27, 19]], 1.6, O); g.path([[24, 24], [21, 21], [21, 18]], 1.6, O);
  g.ell(15, 28.5, 3.2, 2, PU); g.fill((x, y, i, j) => (i + j) % 2 === 0, LV, [PU]);
  // fish
  const fish = (x, y, c, s, dir) => { g.ell(x, y, 2.4, 1.5, c); g.poly([[x - 2 * dir, y], [x - 4 * dir, y - 1.6], [x - 4 * dir, y + 1.6]], c); g.set(Math.floor(x + 1.2 * dir), Math.floor(y - .4), BK); g.rect(Math.floor(x), Math.floor(y) - 1, Math.floor(x), Math.floor(y) + 1, s); };
  fish(10, 6, Y, O, 1); fish(21, 13, O, W, -1); fish(12, 17, SP, PK, 1);
  [[18, 4], [19, 2], [9, 11], [26, 7]].forEach(([x, y]) => g.set(x, y, W));
  g.circ(3, 3, 1.4, W); g.set(3, 3, SK);
});
d(53, '열대어', 18, 20, g => {
  g.poly([[8, 1], [15, 10], [8, 19], [1, 10]], Y);
  g.poly([[8, 1], [11, 0.5], [12, 6]], Y); g.poly([[8, 19], [11, 19.5], [12, 14]], Y);
  g.poly([[13, 10], [17.5, 6.5], [17.5, 13.5]], O);
  g.fill((x, y) => Math.abs(x - 6.5) < .9 || Math.abs(x - 10.5) < .9, BK, [Y]);
  g.fill((x, y) => Math.abs(x - 6.5) < .9 || Math.abs(x - 10.5) < .9, W, [BK]);
  g.set(3, 9, BK); g.set(1, 10, O);
  g.outline(O, [Y]);
});
d(59, '꼬마 리본', 11, 9, g => {
  g.poly([[5.5, 4.5], [0.5, 0.5], [0.5, 8.5]], PK); g.poly([[5.5, 4.5], [10.5, 0.5], [10.5, 8.5]], PK);
  g.rect(4, 3, 6, 5, R); g.set(1, 2, SP).set(9, 2, SP);
});
d(67, '눈 오는 오두막', 28, 32, g => {
  g.rect(0, 0, 27, 31, NV); g.fill((x, y, i, j) => j < 21 && hash(i, j, 2) < .09, W);
  g.circ(22, 4.5, 2.8, CR); g.circ(23.4, 3.6, 2.4, NV);
  g.fill((x, y) => y > 24 + 1.4 * Math.sin(x * .35), W); g.fill((x, y, i, j) => hash(i, j, 5) < .2, SK, [W]);
  // trees
  [[4, 24, 5], [24, 25, 4]].forEach(([tx, by, s]) => {
    for (let k = 0; k < 3; k++) g.poly([[tx, by - 3 * s + k * s], [tx - s + k * .2 - 1 + k, by - s + k * s - 2], [tx + s - k * .2 + 1 - k, by - s + k * s - 2]], DG);
    g.rect(tx - .5 | 0, by - 2, tx, by, BR);
    g.fill((x, y) => hash(Math.floor(x), Math.floor(y), 8) < .25, W, [DG]);
  });
  // cabin
  g.rect(8, 15, 19, 25, BR); g.fill((x, y, i, j) => j % 2 === 0, BU, [BR]);
  g.poly([[6, 15.5], [13.9, 8], [21.8, 15.5]], R); g.poly([[5.5, 15.8], [13.9, 7.4], [22.2, 15.8], [21, 16.6], [13.9, 9.4], [6.8, 16.6]], W);
  g.rect(17, 7, 18, 10, DGY);
  g.rect(10, 18, 12, 20, Y); g.set(11, 18, O).set(11, 19, O).set(11, 20, O).rect(10, 19, 12, 19, O);
  g.rect(15, 19, 17, 25, BU); g.set(16, 22, Y);
});
d(84, '비눗방울', 20, 20, g => {
  [[7, 8, 6], [15, 6, 4], [14.5, 15, 4.4], [4, 16, 2.6]].forEach(([x, y, r], k) => {
    g.ring(x, y, r - 1, r, [SK, LV, MI, SP][k]);
    g.fill((px, py) => Math.atan2(py - y, px - x) > 0.2 && Math.atan2(py - y, px - x) < 1.6, [LV, SP, SK, LV][k], [[SK, LV, MI, SP][k]]);
    g.fill((px, py) => Math.hypot(px - (x - r * .45), py - (y - r * .45)) < r * .22 + .3, W);
  });
});
d(89, '수박 주스', 14, 22, g => {
  g.poly([[1, 6], [13, 6], [11.5, 21], [2.5, 21]], R); g.rect(1, 6, 12, 7, SP);
  g.fill((x, y) => x < 3.4 || x > 10.6, W, [R, SP]);
  g.fill((x, y, i, j) => hash(i, j, 4) < .1 && i > 3 && i < 10, BK, [R]);
  g.line(10, 6, 12.5, 0.5, 1, PK);
  g.ell(3.2, 5.5, 3, 3, -1); g.poly([[0.5, 6], [6, 6], [3.2, 1]], R); g.rect(0, 5, 6, 5, W, [R]); g.rect(0, 6, 6, 6, GR); g.set(3, 3, BK);
});
d(96, '휴대용 게임기', 16, 22, g => {
  g.rrect(1, 1, 15, 21, 2.5, LV); g.rect(3, 3, 12, 11, DGY); g.rect(4, 4, 11, 10, MI);
  g.heart(7.8, 7.4, 2.1, PK, [MI]);
  g.rect(3, 15, 5, 15, NV); g.rect(4, 14, 4, 16, NV);
  g.circ(11.5, 14.2, .9, PK); g.circ(13, 16.4, .9, PK);
  g.rect(6, 18, 7, 18, PU); g.rect(9, 18, 10, 18, PU);
  g.outline(PU, [LV]);
});
d(101, '레트로 컴퓨터', 22, 22, g => {
  g.rrect(2, 1, 20, 15, 1.5, BE); g.rect(4, 3, 18, 12, NV);
  [[5, 4, 11], [5, 6, 15], [5, 8, 9], [5, 10, 13]].forEach(([x, y, e]) => g.rect(x, y, e, y, GR));
  g.rect(14, 10, 14, 10, W);
  g.rect(15, 13, 17, 13, O); g.set(4, 13, GR);
  g.rect(8, 16, 14, 16, BR); g.rect(1, 17, 21, 21, BE);
  g.fill((x, y, i, j) => j >= 18 && j <= 20 && i >= 2 && i <= 20 && i % 2 === 0, CR, [BE]);
  g.outline(BR, [BE]);
});
d(103, '스마트폰', 14, 24, g => {
  g.rrect(0.5, 0.5, 13.5, 23.5, 2.4, PK); g.rect(2, 3, 11, 19, SK);
  g.rect(6, 1, 7, 1, BK);
  const apps = [Y, MI, LV, O, GR, R, W, BL, SP];
  for (let k = 0; k < 9; k++) g.rect(3 + (k % 3) * 3, 5 + Math.floor(k / 3) * 3, 4 + (k % 3) * 3, 6 + Math.floor(k / 3) * 3, apps[k]);
  g.rect(3, 15, 10, 17, W); g.rect(4, 16, 7, 16, GY);
  g.rect(5, 21, 8, 21, SP);
});

/* ===== 50 new pictures (levels 136~185) ===== */
// 12-15: levels 1-10 became tutorial pictures; the old pictures 1-10 moved into the slots of these 10 (dropped) new ones
const DROP = { '립스틱': '딸기', '칫솔': '작은 선물', '양파': '아기 병아리', '가지': '꽃다발', '신호등': '회전목마', '향수병': '무당벌레', '손거울': '아기 돼지', '브로콜리': '꼬마 유령', '귀마개': '세 단 아이스크림', '머리빗': '체리' };
const MOVED = {};
let n = 136; const nd = (name, w, h, f) => { const no = n++; if (DROP[name]) MOVED[DROP[name]] = no; else d(no, name, w, h, f); };
nd('우체통', 16, 22, g => {
  g.ell(8, 6.5, 6.2, 4.6, R); g.rect(2, 6, 13, 16, R);
  g.fill((x, y) => x > 12, BU, [R]);
  g.rect(5, 4, 10, 7, W); g.heart(7.6, 5.4, 1.3, PK, [W]); g.rect(4, 8, 11, 8, BK);
  g.rect(2, 12, 13, 12, BU); g.rect(5, 13, 10, 14, CR);
  g.rect(6, 17, 9, 19, DGY); g.rect(0, 20, 15, 21, GR); g.fill((x, y, i, j) => j === 20 && i % 3 === 0, DG, [GR]);
});
nd('등대', 16, 24, g => {
  g.poly([[4, 21], [12, 21], [10, 8], [6, 8]], W); g.fill((x, y, i, j) => Math.floor((j - 8) / 3) % 2 === 0, R, [W]);
  g.rect(5, 5, 10, 7, Y); g.rect(5, 5, 5, 7, NV); g.rect(10, 5, 10, 7, NV); g.rect(4, 8, 11, 8, NV);
  g.poly([[4, 5.2], [12, 5.2], [8, 0.8]], NV);
  g.rect(1, 6, 3, 6, CR); g.rect(12, 6, 14, 6, CR);
  g.rect(7, 17, 8, 20, BR);
  g.ell(8, 22.5, 7.5, 2, GY); g.fill((x, y, i, j) => hash(i, j) < .3, DGY, [GY]);
  g.rect(0, 23, 15, 23, BL, [-1]);
});
nd('찻주전자', 20, 18, g => {
  g.ell(9.5, 11, 7.2, 6, LV);
  g.poly([[15, 11], [19.5, 5], [19.5, 7], [16, 14]], LV);
  g.ring(2.5, 10.5, 1.6, 3.2, PU); g.rect(3, 6, 6, 15, LV, [PU]);
  g.ell(9.5, 5, 4.5, 1.6, PU); g.circ(9.5, 2.6, 1.3, PK);
  g.fill((x, y, i, j) => (i + 2 * j) % 5 === 0 && j > 6, PK, [LV]);
  g.rect(5, 16, 14, 16, PU, [LV]); g.rect(4, 17, 15, 17, PU);
  g.fill((x, y) => x < 5.5 && y > 7 && y < 10, W, [LV]);
});
nd('몬스테라 화분', 18, 24, g => {
  g.poly([[3, 16], [15, 16], [13.5, 23.5], [4.5, 23.5]], O); g.rect(2, 16, 15, 17, BR);
  g.line(9, 16, 9, 10, 1, DG); g.line(9, 13, 5, 9, 1, DG); g.line(9, 12, 13, 8, 1, DG);
  g.ell(5, 7, 4.6, 4.2, GR); g.ell(13, 6, 4.6, 4.4, GR); g.ell(9, 4, 3.6, 3.6, GR);
  g.fill((x, y) => { const a = Math.atan2(y - 7, x - 5); return Math.hypot(x - 5, y - 7) > 2 && Math.abs(Math.sin(a * 3)) < .18; }, -1, [GR]);
  g.fill((x, y) => { const a = Math.atan2(y - 6, x - 13); return Math.hypot(x - 13, y - 6) > 2 && Math.abs(Math.sin(a * 3 + 1)) < .18; }, -1, [GR]);
  g.fill((x, y) => Math.abs(x - 9) < .6 && y < 6 || Math.hypot(x - 5, y - 7) < .8 || Math.hypot(x - 13, y - 6) < .8, DG, [GR]);
  g.fill((x, y, i, j) => j === 20 && i % 2 === 0, CR, [O]);
});
nd('고슴도치', 20, 18, g => {
  g.fill((x, y) => { const a = Math.atan2(y - 12, x - 9), r = Math.hypot(x - 9, y - 12); return y < 15 && r < 7.6 + 1.4 * Math.abs(Math.sin(a * 6)); }, BR);
  g.fill((x, y, i, j) => (i + j) % 3 === 0, BU, [BR]);
  g.ell(14, 12.5, 4.6, 3, BE); g.poly([[15, 10], [19.6, 12.5], [15, 15]], BE);
  g.set(19, 12, BK); g.set(15, 11, BK); g.set(14, 13, SP);
  g.circ(8, 4.4, 2.4, R); g.set(8, 1, BR); g.set(9, 2, GR);
  g.rect(6, 15, 7, 16, BE); g.rect(12, 15, 13, 16, BE);
  g.rect(1, 17, 18, 17, GR);
});
nd('홍학', 16, 24, g => {
  g.ell(6.5, 12, 5, 3.4, SP); g.poly([[1.6, 11], [-0.5, 9], [1.6, 13]], PK);
  g.fill((x, y) => y > 12 && x < 8, PK, [SP]);
  g.path([[10, 11], [12, 8], [11, 5], [9.5, 3.5]], 1.4, SP);
  g.circ(11, 2.5, 1.8, SP); g.poly([[12.5, 2], [15.5, 3], [14.5, 5]], W); g.set(14, 4, BK); g.set(15, 3, BK); g.set(11, 2, BK);
  g.line(7, 15, 7, 22, 1, PK); g.path([[7, 18], [9.5, 17], [9, 15.5]], 1, PK);
  g.ell(8, 23, 7.5, 1.4, SK); g.rect(5, 22, 8, 22, -1, [SK]);
});
nd('해파리', 18, 22, g => {
  g.ell(9, 8, 8, 7, LV); g.rect(0, 8, 17, 21, -1);
  g.fill((x, y) => Math.hypot(x - 7, y - 4) < 2.4, W, [LV]); g.rect(1, 8, 16, 8, PU);
  eyes(g, 6, 11, 6); g.set(8, 7, PK).set(9, 7, PK);
  [2.5, 6, 9, 12, 15.5].forEach((tx, k) => { for (let y = 9; y < 21 - (k % 2) * 3; y++) g.set(Math.round(tx + Math.sin(y * .9 + k) * .9) - 1, y, k % 2 ? PK : PU); });
});
nd('앵무새', 16, 22, g => {
  g.ell(8, 9.5, 4.6, 6, R); g.circ(8, 4.5, 3.6, R);
  g.ell(10, 5, 1.6, 1.2, W); g.set(10, 5, BK);
  g.poly([[11, 4], [13.6, 5], [11.6, 7.6]], DGY);
  g.ell(6.5, 11, 3, 4.4, BL); g.fill((x, y) => y > 12, Y, [BL]);
  g.poly([[6, 15], [10, 15], [9, 21.5], [7, 21.5]], BL); g.rect(7, 18, 8, 21, Y, [BL]);
  g.rect(0, 15, 15, 16, BR); g.set(9, 14, DGY).set(10, 14, DGY);
  g.rect(14, 13, 15, 14, GR);
});
nd('도토리', 16, 20, g => {
  g.ell(8, 12, 6, 7, O); g.fill((x, y) => x > 10.5, BR, [O]); g.ell(6, 12, 1.2, 3, CR, [O]);
  g.ell(8, 6.5, 7.4, 3.6, BR); g.rect(0, 7, 15, 9, -1, [BR]); g.rect(1, 6, 14, 7, BR);
  g.fill((x, y, i, j) => (i + j) % 2 === 0, BE, [BR]); g.rect(1, 7, 14, 7, BU);
  g.rect(7, 1, 8, 2, BR);
});
nd('코알라', 20, 20, g => {
  g.circ(3.6, 5.6, 3.4, GY); g.circ(16.4, 5.6, 3.4, GY); g.circ(3.6, 6, 2, W); g.circ(16.4, 6, 2, W); g.circ(3.8, 6.2, 1, SP); g.circ(16.2, 6.2, 1, SP);
  g.ell(10, 10.5, 7, 6.2, GY); g.ell(10, 12, 2.2, 2.6, DGY); g.set(9, 11, GY);
  g.set(6, 9, BK).set(13, 9, BK); g.set(5, 12, SP).set(14, 12, SP);
  g.rect(3, 16, 16, 19, GY, [-1]); g.ell(10, 18.4, 6, 3.4, W);
  g.path([[1, 19.5], [6, 15]], 1, BR); g.ell(2.6, 15.6, 1.6, 2.4, GR); g.ell(6.4, 13.8, 1.4, 2, DG); g.ell(15.8, 16.6, 2.6, 1.6, GR); g.ell(18, 14.4, 1.5, 2, DG);
});
nd('고무 오리', 20, 18, g => {
  g.ell(10, 11.5, 7, 4.2, Y); g.poly([[3, 11], [1, 7], [5, 9]], Y);
  g.circ(13, 5.5, 3.6, Y);
  g.poly([[15.5, 5.5], [19.5, 6], [16, 8]], O); g.set(14, 4, BK);
  g.ell(9, 11, 3.4, 1.8, O, [Y]); g.ell(9, 10.5, 2.4, 1, Y, [O]);
  g.fill((x, y) => x < 7 && y > 13, O, [Y]);
  g.ell(10, 16.5, 9.8, 1.6, SK, [-1]); g.fill((x, y, i, j) => j === 16 && i % 4 === 1, W, [SK]);
});
nd('무지개 우산', 20, 22, g => {
  g.ell(10, 10, 9.6, 8.6, R); g.rect(0, 10, 19, 21, -1);
  g.fill((x, y) => { const a = Math.atan2(y - 10, x - 10); return true; }, (x, y) => [R, O, Y, GR, BL, PU][Math.min(5, Math.floor((Math.atan2(y - 10, x - 10) + Math.PI) / Math.PI * 6))], [R]);
  for (let k = 0; k < 6; k++) g.circ(1.8 + k * 3.3, 10.2, 1.5, -1);
  g.rect(9, 1, 9, 19, NV); g.path([[9.5, 19], [9.5, 20.5], [7.5, 20.5], [7.5, 19.5]], 1, NV);
  g.set(9, 0, Y);
  [[2, 14], [16, 15], [4, 19], [14, 20]].forEach(([x, y]) => g.set(x, y, SK).set(x, y + 1, SK));
});
nd('노란 장화', 16, 20, g => {
  g.rrect(3, 1, 10, 15, 1, Y); g.ell(9.5, 14.5, 6, 3.2, Y); g.rect(3, 13, 15, 17, -1, [-1]);
  g.rect(3, 1, 10, 2, O); g.rect(2, 16, 15, 17, BR); g.fill((x, y) => y > 15.5 && (x < 3 || x > 15.6), -1);
  g.fill((x, y) => x > 9 && y < 13, O, [Y]);
  g.heart(6, 8, 1.6, R, [Y]);
  g.ell(8, 19, 8, 1.2, SK);
});
nd('털모자', 20, 20, g => {
  g.circ(10, 3, 2.8, W); g.fill((x, y, i, j) => hash(i, j) < .3, CR, [W]);
  g.ell(10, 14, 8.6, 9.5, R); g.rect(0, 15, 19, 19, -1, [R]);
  g.fill((x, y, i, j) => j === 9 || j === 10, W, [R]); g.fill((x, y, i, j) => j === 9 && i % 2 === 0, R, [W]);
  g.rrect(0.5, 14.5, 19.5, 19.5, 1.2, CR); g.fill((x, y, i, j) => i % 2 === 0, BE, [CR]);
});
nd('벙어리장갑', 16, 20, g => {
  g.rrect(3, 2, 13, 15, 4.8, SK); g.ell(3, 9.5, 2.4, 3.2, SK);
  g.rrect(3, 14, 13, 19, 1, W); g.fill((x, y, i, j) => i % 2 === 1, CR, [W]);
  g.heart(8.2, 8.2, 2.4, W, [SK]); g.fill((x, y, i, j) => j % 3 === 0 && j < 13, LV, [SK]);
  g.fill((x, y) => x > 11.5 && y < 14, BL, [SK]);
});
nd('핫초코', 20, 20, g => {
  g.rrect(2, 6, 15, 19, 2, SK); g.ring(16, 12, 1.6, 3.2, SK, [-1]);
  g.rect(3, 6, 14, 7, BR); [[5, 5.6], [9, 5.2], [12.5, 5.8]].forEach(([x, y]) => g.rrect(x - 1.5, y - 1.2, x + 1.5, y + 1.2, .6, W));
  g.heart(8.5, 13, 2.6, PK, [SK]);
  g.fill((x, y) => y > 17.5, BL, [SK]);
  g.path([[6, 3.5], [7, 2], [6, 0.5]], 1, GY); g.path([[11, 3], [12, 1.5], [11, 0]], 1, GY);
});
nd('와플', 20, 20, g => {
  g.rrect(1, 2, 19, 19, 2.6, O); g.fill((x, y, i, j) => i % 3 !== 1 && j % 3 !== 2, BE, [O]);
  g.rect(7, 7, 12, 11, CR); g.rect(7, 7, 12, 7, Y);
  g.path([[9, 12], [9, 15]], 1, BR); g.path([[12, 11], [13, 14]], 1, BR);
  g.heart(15.5, 4, 2.3, R); g.set(15, 2, GR).set(16, 2, GR); g.set(14, 4, Y);
});
nd('팬케이크', 18, 22, g => {
  g.ell(9, 19.5, 8.8, 2.2, GY); g.ell(9, 19.2, 7, 1.4, W);
  for (let k = 0; k < 5; k++) { g.ell(9, 17 - k * 2.6, 7.4, 2, BR); g.ell(9, 16.6 - k * 2.6, 7.2, 1.4, BE); }
  g.ell(9, 5.4, 6.4, 1.8, O); g.path([[4, 6], [4, 9]], 1, O); g.path([[13, 6], [13.5, 11]], 1, O); g.path([[9, 7], [9, 8]], 1, O);
  g.rect(7, 2, 10, 4, CR); g.rect(7, 2, 10, 2, Y);
});
nd('바나나', 18, 20, g => {
  g.fill((x, y) => Math.hypot(x - 2, y - 4) < 15 && Math.hypot(x - 0.5, y + 0.5) > 13 && x > 4 && y < 19, Y);
  g.fill((x, y) => Math.hypot(x - 2, y - 4) > 13.6, O, [Y]);
  g.rect(14, 1, 15, 3, BR); g.rect(14, 4, 15, 4, GR, [Y]);
  g.fill((x, y) => y > 17, BR, [Y]);
  g.fill((x, y) => Math.hypot(x - 0.5, y + 0.5) < 13.8, CR, [Y]);
});
nd('포도송이', 16, 22, g => {
  const bs = [[5, 7], [8.5, 6.5], [12, 7], [3.5, 10.5], [7, 10.5], [10.5, 10.5], [13, 10.5], [5, 14], [8.5, 14], [12, 14], [6.5, 17.5], [10, 17.5], [8.3, 20.5]];
  bs.forEach(([x, y], k) => { g.circ(x, y, 1.9, k % 3 === 0 ? LV : PU); g.set(Math.floor(x - .8), Math.floor(y - .8), W); });
  g.line(8.5, 4.5, 9.5, 0.5, 1.2, BR);
  g.ell(12.5, 2.4, 3, 1.6, GR); g.set(12, 2, DG);
});
nd('복숭아', 18, 18, g => {
  g.circ(8.2, 10, 7.3, SP); g.circ(10.6, 10, 7.3, SP);
  g.fill((x, y) => x > 11 && y > 8, PK, [SP]); g.fill((x, y) => x < 6 && y < 9, CR, [SP]);
  g.path([[9.4, 3.5], [8.8, 8], [9.4, 12]], 1, PK);
  g.rect(9, 0, 9, 3, BR); g.ell(12.5, 2.2, 3, 1.4, GR); g.ell(5.5, 2.4, 2.4, 1.2, DG);
});
nd('아보카도', 16, 22, g => {
  g.fill((x, y) => { const t = (y - 1) / 20; return t > 0 && t < 1 && Math.abs(x - 8) < 7.3 * Math.sqrt(Math.sin(Math.PI * Math.pow(t, .8))) * (0.55 + 0.45 * t); }, DG);
  g.outline(DG); g.fill(() => true, MI, [DG]); g.outline(DG);
  g.fill((x, y) => true, CR, [MI]); g.outline(DG); g.fill((x, y) => { let k = 0; return true; }, CR, [CR]);
  g.fill((x, y, i, j) => g.get(i - 1, j) === DG || g.get(i + 1, j) === DG || g.get(i, j - 1) === DG || g.get(i, j + 1) === DG, MI, [CR]);
  g.circ(8, 14.4, 3.6, BR); g.set(6, 13, BK).set(9, 13, BK); g.set(7, 15, SP).set(8, 15, SP).set(6, 12, BE);
});
nd('당근', 14, 22, g => {
  g.poly([[2, 7], [12, 7], [7.6, 21.5], [6.4, 21.5]], O);
  g.fill((x, y, i, j) => (j === 10 && i < 6) || (j === 14 && i > 7) || (j === 17 && i < 7), BR, [O]);
  g.fill((x, y) => x > 9 && y > 8, R, [O]);
  g.ell(5, 3.5, 1.4, 3.4, GR); g.ell(9, 3.5, 1.4, 3.4, GR); g.ell(7, 2.8, 1.4, 3.4, DG);
});
nd('옥수수', 14, 24, g => {
  g.ell(7, 10.5, 4.4, 9.6, Y); g.fill((x, y, i, j) => (i + j) % 2 === 0, CR, [Y]);
  g.fill((x, y) => x < 6.8 && y > 9 && Math.abs(x - 2 - (y - 9) * .25) < 2, GR, [Y, CR, -1]);
  g.fill((x, y) => x > 7.2 && y > 10 && Math.abs(x - 12 + (y - 10) * .25) < 2, GR, [Y, CR, -1]);
  g.poly([[1, 13], [7, 23.5], [4, 23.5]], DG); g.poly([[13, 13], [7, 23.5], [10, 23.5]], DG);
  g.poly([[5, 21], [9, 21], [7, 23.8]], GR);
});
nd('피자 조각', 18, 20, g => {
  g.poly([[0.5, 2], [17.5, 2], [9, 19.5]], Y);
  g.rect(0, 1, 17, 3, BE); g.rect(0, 0, 17, 0, BR, [-1]); g.fill((x, y) => y < 1, -1);
  g.rect(1, 0, 16, 0, BR); g.fill((x, y) => y > 2.8 && y < 3.6 && Math.abs(x - 9) < 7.8, O, [Y]);
  [[5, 6.5], [12, 7], [9, 12]].forEach(([x, y]) => { g.circ(x, y, 1.8, R); g.set(Math.floor(x) - 1, Math.floor(y) - 1, SP); });
  g.px([[8, 6], [14, 10], [6, 9], [10, 15]], GR);
  g.path([[13, 9.5], [13.4, 11.5]], 1, Y);
});
nd('햄버거', 20, 18, g => {
  g.ell(10, 6, 9.2, 5.4, O); g.rect(0, 6, 19, 11, -1, [O]);
  g.fill((x, y, i, j) => hash(i, j, 7) < .12 && j < 5, CR, [O]);
  g.fill((x, y) => y > 6 && y < 8.2 + .8 * Math.sin(x * 1.4), GR);
  g.poly([[1, 8], [19, 8], [17, 10], [11, 9], [8, 11], [5, 9]], Y);
  g.rrect(0.8, 9, 19.2, 12.4, 1.4, BR);
  g.rect(2, 12, 18, 12, R, [-1, BR]);
  g.rrect(1, 13, 19, 16.4, 1.6, O);
  g.set(7, 3, BK).set(12, 3, BK); g.set(9, 4, R).set(10, 4, R);
});
nd('감자튀김', 16, 22, g => {
  [[3.5, 2, 10], [5.5, 0.5, 9], [7.8, 1.5, 9.5], [10, 0, 9], [12.3, 2.5, 10], [4.6, 4, 10], [11, 3.6, 10]].forEach(([x, y0]) => g.rect(Math.floor(x), Math.floor(y0), Math.floor(x), 11, Y));
  g.fill((x, y, i, j) => g.get(i, j - 1) < 0, O, [Y]);
  g.poly([[1.5, 9], [14.5, 9], [13, 21.5], [3, 21.5]], R);
  g.heart(8, 15.2, 2.6, W, [R]);
  g.rect(1, 9, 14, 9, BU, [R]);
});
nd('분홍 성', 22, 24, g => {
  g.rect(3, 11, 18, 23, SP);
  [[3, 7], [18, 7], [10.5, 3]].forEach(([x, top], k) => {
    const hw = k === 2 ? 3 : 2.5; g.rect(Math.round(x - hw), top + 3, Math.round(x + hw) - 1, 23, k === 2 ? LV : SP);
    g.poly([[x - hw - 1, top + 3.2], [x + hw + 1, top + 3.2], [x, top - (k === 2 ? 3 : 4)]], PU);
    g.rect(Math.round(x) - 1, top + 6, Math.round(x), top + 7, SK);
  });
  g.rect(10, 0, 10, 0, PK); g.set(11, 0, PK);
  g.fill((x, y, i, j) => j === 11 && i % 2 === 1, -1, [SP]);
  g.rrect(8.5, 16, 13.5, 24, 2.4, BR); g.rect(11, 17, 11, 23, BU, [BR]);
  g.rect(0, 23, 21, 23, GR);
});
nd('풍차', 18, 24, g => {
  g.poly([[4, 23], [14, 23], [12, 9], [6, 9]], BE); g.poly([[4.5, 9.4], [13.5, 9.4], [9, 5]], BR);
  g.rrect(7.5, 18, 10.5, 23, 1.4, BR); g.rect(8, 12, 9, 13, SK);
  const ctr = [9, 8];
  [[1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(([sx, sy]) => {
    g.line(...ctr, ctr[0] + sx * 7.6, ctr[1] + sy * 7.6, 1, BR);
    g.poly([[ctr[0] + sx * 2.6, ctr[1] + sy * 2.6], [ctr[0] + sx * 7.6, ctr[1] + sy * 7.6], [ctr[0] + sx * 7.6 + sy * 2 * sx * sx, ctr[1] + sy * 7.6 - sx * 2 * sy * sy], [ctr[0] + sx * 2.6 + sy * 2, ctr[1] + sy * 2.6 - sx * 2]], W);
  });
  g.circ(9, 8, 1.2, R);
  g.rect(0, 23, 17, 23, GR); [[1, 22], [3, 22], [15, 22], [16, 21]].forEach(([x, y], k) => g.set(x, y, [R, Y, PK, R][k]));
});
nd('캠핑 텐트', 22, 20, g => {
  g.rect(0, 0, 21, 19, NV); g.fill((x, y, i, j) => j < 10 && hash(i, j, 1) < .08, Y);
  g.circ(18, 3.5, 2, CR);
  g.rect(0, 16, 21, 19, DG); g.fill((x, y, i, j) => hash(i, j, 6) < .2, GR, [DG]);
  g.poly([[1, 17], [10, 4], [19, 17]], O); g.fill((x, y) => Math.abs(x - 10) < 1 && y > 4, Y, [O]);
  g.fill((x, y, i, j) => (i - j) % 5 === 0 && i < 10, R, [O]);
  g.poly([[7.5, 17], [10, 10.5], [12.5, 17]], BK);
  g.set(15, 16, R).set(16, 16, O).set(16, 15, Y).set(17, 16, R).rect(14, 17, 18, 17, BR);
});
nd('기타', 14, 24, g => {
  g.circ(7, 18.5, 5.4, O); g.circ(7, 12.5, 4.2, O);
  g.outline(BR, [O]); g.circ(7, 14.8, 1.6, BK);
  g.rect(6, 1, 7, 14, BR); g.rrect(5, 0, 8.9, 3, .8, BU);
  g.rect(5, 20, 8, 20, BU); g.fill((x, y, i, j) => i === 7 && j > 3 && j < 20, CR, [BR, O]);
  g.fill((x, y) => x < 5 && y > 16, Y, [O]);
});
nd('카메라', 20, 18, g => {
  g.rrect(0.5, 4, 19.5, 17, 2.4, PK); g.rect(4, 2, 8, 4, DGY); g.rect(14, 2, 16, 4, SP);
  g.rect(1, 7, 18, 7, SP);
  g.circ(10, 11, 4.8, W); g.circ(10, 11, 3.8, DGY); g.circ(10, 11, 2.6, NV); g.circ(9, 10, 1, SK);
  g.rect(16, 9, 17, 10, Y);
});
nd('반짝 전구', 16, 22, g => {
  g.circ(8, 8, 6, Y); g.poly([[4, 12], [12, 12], [10.5, 15.5], [5.5, 15.5]], Y);
  g.fill((x, y) => Math.hypot(x - 6, y - 6) < 2, CR, [Y]);
  g.path([[6, 13], [6.4, 9.5], [8, 11], [9.6, 9.5], [10, 13]], 1, O);
  g.rect(5, 16, 10, 19, GY); g.fill((x, y, i, j) => j % 2 === 1, DGY, [GY]); g.rect(7, 20, 8, 20, DGY);
  g.px([[0, 8], [1, 8], [14, 8], [15, 8], [1, 1], [2, 2], [14, 1], [13, 2]], CR);
});
nd('하트 열쇠', 14, 24, g => {
  g.circ(7, 5.6, 5.2, Y); g.heart(7, 5.4, 2.6, -1);
  g.rect(6, 10, 7, 23, Y); g.rect(8, 18, 10, 19, Y); g.rect(8, 21, 11, 23, Y);
  g.ring(7, 5.6, 3.9, 5.2, O, [Y]); g.fill((x, y, i) => i === 7, O, [Y]); g.rect(5, 12, 8, 12, PK);
  g.set(3, 3, CR);
});
nd('편지 봉투', 20, 18, g => {
  g.rect(0, 3, 19, 17, CR);
  g.poly([[0, 3], [20, 3], [10, 11]], W);
  g.path([[0.5, 17], [8, 10.5]], 1, BE); g.path([[19.5, 17], [12, 10.5]], 1, BE);
  g.outline(BE, [CR]);
  g.heart(10, 10.5, 2.6, R); g.set(9, 9, SP);
});
nd('연필', 12, 24, g => {
  g.rrect(2, 0.5, 10, 4, 1.4, SP); g.rect(2, 4, 9, 5, GY); g.rect(2, 5, 9, 5, DGY);
  g.rect(2, 6, 9, 16, Y); g.rect(5, 6, 6, 16, O);
  g.poly([[1.8, 17], [10.2, 17], [6, 23.6]], BE); g.poly([[4.6, 21], [7.4, 21], [6, 23.8]], BK);
});
nd('물감 팔레트', 22, 20, g => {
  g.fill((x, y) => Math.hypot((x - 11) / 10.4, (y - 10.5) / 8.4) < 1 && !(Math.hypot(x - 15.5, y - 15) < 2.2), BE);
  g.circ(19.5, 16.5, 3, -1);
  g.outline(BR, [BE]);
  [[5, 8, R], [8.5, 5, Y], [13, 4.5, GR], [17, 7, BL], [4.5, 12.5, PU], [9.5, 15, PK]].forEach(([x, y, c]) => g.circ(x, y, 1.7, c));
  g.line(10, 10.5, 15, 13, 1.2, BR); g.circ(10, 10, 1.1, NV);
});
nd('지구본', 18, 22, g => {
  g.circ(9, 8.5, 7.3, BL);
  g.fill((x, y) => { const v = Math.sin(x * .7) + Math.cos(y * .8 + x * .3) + Math.sin((x + y) * .45); return v > .9; }, GR, [BL]);
  g.fill((x, y) => Math.hypot(x - 6, y - 5) < 1.6, SK, [BL]);
  g.ring(9, 8.5, 8.6, 9.6, BR); g.rect(0, 8, 17, 21, -1, [BR]); g.rect(0, 9, 17, 21, -1, [BR]);
  g.ring(9, 8.5, 8.4, 9.6, BR, [-1]); g.fill((x, y) => x < 9 || y < 8, -1, [BR]);
  g.rect(8, 16, 9, 19, BR); g.rrect(4, 19.5, 14, 21.5, 1, BU);
});
nd('모래시계', 14, 22, g => {
  g.rect(0, 0, 13, 1, BR); g.rect(0, 20, 13, 21, BR);
  g.poly([[1.5, 2], [12.5, 2], [7.6, 11], [6.4, 11]], SK); g.poly([[6.4, 11], [7.6, 11], [12.5, 20], [1.5, 20]], SK);
  g.fill((x, y) => y > 6 && y < 10.5, Y, [SK]); g.fill((x, y) => y > 16.5 - (2 - Math.abs(x - 7) * .45), Y, [SK]);
  g.rect(6, 11, 7, 15, Y, [SK]); g.fill((x, y) => x < 4 && y < 6, W, [SK]);
  g.rect(1, 2, 1, 19, BR, [-1]); g.rect(12, 2, 12, 19, BR, [-1]);
});
nd('알람시계', 20, 22, g => {
  g.circ(4, 3.6, 3, Y); g.circ(16, 3.6, 3, Y);
  g.circ(10, 12, 8, R); g.circ(10, 12, 6.4, W);
  g.px([[9, 6], [10, 6], [15, 11], [15, 12], [9, 17], [10, 17], [4, 11], [4, 12]], DGY);
  g.line(10, 12, 10, 8, 1, BK); g.line(10, 12, 13, 12, 1, BK); g.set(9, 11, R);
  g.line(5, 18, 3, 21, 1.4, DGY); g.line(15, 18, 17, 21, 1.4, DGY);
  g.rect(9, 2, 10, 3, DGY);
});
nd('생일 촛불', 12, 22, g => {
  g.ell(6, 3.6, 2, 3.4, O); g.ell(6, 4.4, 1, 2, Y); g.set(6, 8, DGY);
  g.rect(3, 9, 8, 19, SP); g.fill((x, y, i, j) => (i + j) % 4 === 0, W, [SP]);
  g.ell(6, 20.4, 5.8, 1.6, SK); g.rect(3, 19, 8, 19, PK, [SP, SK]);
});
nd('반딧불 랜턴', 16, 22, g => {
  g.ring(8, 3, 1.6, 2.8, NV); g.rect(4, 3, 12, 6, -1, [NV]);
  g.rrect(3, 4, 13, 6, 1, NV); g.rect(3, 18, 13, 20, NV);
  g.rect(4, 7, 12, 17, Y); g.rect(4, 7, 4, 17, NV); g.rect(12, 7, 12, 17, NV); g.rect(8, 7, 8, 17, NV);
  g.fill((x, y) => Math.hypot(x - 6, y - 12) < 1.6 || Math.hypot(x - 10, y - 10) < 1.3, CR, [Y]);
  g.fill((x, y) => Math.hypot(x - 10, y - 14.5) < 1.2, O, [Y]);
  g.rect(5, 21, 11, 21, NV);
});
nd('반지', 18, 18, g => {
  g.ring(9, 11.5, 4.4, 6.2, Y); g.fill((x, y) => x > 9 && y > 11, O, [Y]);
  g.poly([[5, 4], [13, 4], [15, 6.5], [9, 11], [3, 6.5]], SK); g.fill((x, y) => y < 6.5 && x > 9, W, [SK]); g.fill((x, y) => y > 6.5 && x < 9, BL, [SK]);
  g.px([[1, 1], [16, 2], [15, 0], [2, 9]], Y);
});
nd('우주비행사', 20, 22, g => {
  g.rrect(4, 12, 16, 21.5, 3, W); g.rect(4, 19, 16, 21, GY, [W]);
  g.ell(2.8, 16, 2, 3.2, W); g.ell(17.2, 16, 2, 3.2, W);
  g.circ(10, 7.4, 7, W); g.rrect(5, 4, 15, 10.6, 3, NV);
  g.set(7, 5, W).set(8, 5, W).set(7, 6, W); g.set(13, 8, SK);
  g.rect(8, 14, 11, 16, SK); g.set(9, 15, R).set(10, 15, W);
  g.outline(GY, [W]);
});
nd('UFO', 20, 22, g => {
  g.poly([[6, 12], [14, 12], [19, 21.5], [1, 21.5]], CR);
  g.ell(10, 6.4, 4.6, 4.6, SK); g.rect(4, 7, 16, 12, -1, [SK]);
  g.ell(10, 7.6, 1.6, 1.6, GR); g.set(9, 7, BK).set(11, 7, BK); g.set(10, 5, GR); g.set(10, 4, GR);
  g.ell(10, 9.4, 9.6, 2.8, GY); g.ell(10, 10.5, 6, 1.2, DGY, [GY]);
  [[3, 9], [7, 10], [12, 10], [16, 9]].forEach(([x, y], k) => g.set(x, y, [R, Y, MI, PK][k]));
  g.fill((x, y) => hash(Math.floor(x), Math.floor(y)) < .2, Y, [CR]);
});
nd('눈꽃', 21, 21, g => {
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, ex = 10.5 + 9.6 * Math.cos(a), ey = 10.5 + 9.6 * Math.sin(a);
    g.line(10.5, 10.5, ex, ey, 1.3, SK);
    [0.45, 0.72].forEach((t, j) => { const bx = 10.5 + 9.6 * t * Math.cos(a), by = 10.5 + 9.6 * t * Math.sin(a), l = j ? 2 : 2.8;
      g.line(bx, by, bx + l * Math.cos(a + 1), by + l * Math.sin(a + 1), 1, BL); g.line(bx, by, bx + l * Math.cos(a - 1), by + l * Math.sin(a - 1), 1, BL); });
  }
  g.star(10.5, 10.5, 3.6, 1.6, W, 6, 0);
});
nd('단풍잎', 20, 20, g => {
  const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; const r = k % 2 ? 3.6 : [8.6, 7.6, 6, 6, 7.6][k / 2]; pts.push([10 + r * Math.cos(a), 9.6 + r * Math.sin(a)]); }
  g.poly(pts, R); g.fill((x, y) => x > 10 && y > 8, O, [R]); g.fill((x, y) => x < 8 && y < 6, BU, [R]);
  for (let k of [0, 2, 8]) g.line(10, 10, 10 + 6 * Math.cos(-Math.PI / 2 + k * Math.PI / 5), 9.6 + 6 * Math.sin(-Math.PI / 2 + k * Math.PI / 5), .9, Y, [R, O, BU]);
  g.line(10, 12, 10.5, 19.5, 1.1, BR);
});
nd('벚꽃', 20, 20, g => {
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; g.circ(10 + 5 * Math.cos(a), 10.4 + 5 * Math.sin(a), 3.8, SP);
    g.circ(10 + 8.6 * Math.cos(a), 10.4 + 8.6 * Math.sin(a), 1, -1); }
  g.fill((x, y) => Math.hypot(x - 10, y - 10.4) < 3.6, PK, [SP]); g.fill((x, y) => Math.hypot(x - 10, y - 10.4) > 7, W, [SP]);
  g.circ(10, 10.4, 1.4, Y);
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k + .5) * 2 * Math.PI / 5; g.set(Math.floor(10 + 3.4 * Math.cos(a)), Math.floor(10.4 + 3.4 * Math.sin(a)), BU); }
});
nd('빨간 장미', 16, 22, g => {
  g.line(8, 12, 8, 21.5, 1.2, GR); g.ell(4.5, 16, 3, 1.5, GR); g.ell(11.5, 18, 3, 1.5, DG);
  g.circ(8, 7.4, 6, R); g.fill((x, y) => { const a = Math.atan2(y - 7.4, x - 8), r = Math.hypot(x - 8, y - 7.4); return Math.abs(((r - a * .9) % 2.6 + 2.6) % 2.6 - 1.3) < .45 && r > .6; }, BU, [R]);
  g.poly([[2, 8], [8, 14], [14, 8], [12, 13], [8, 15], [4, 13]], PK);
});
nd('연꽃 연못', 22, 20, g => {
  g.ell(11, 16, 10.8, 3.8, BL); g.ell(11, 16, 8.4, 2.6, GR); g.fill((x, y) => x > 15 && y > 15.5 && y < 17, BL, [GR]);
  [[-2.2, 6, 2.2], [2.2, 6, 2.2], [-4.6, 9, 2.2], [4.6, 9, 2.2], [0, 4, 2.4]].forEach(([dx, h, wd], k) =>
    g.ell(11 + dx, 13 - h / 2, wd, h / 2 + .6, k === 4 ? SP : PK));
  g.ell(11, 12.4, 4.6, 1.6, SP); g.fill((x, y) => Math.hypot(x - 11, y - 12) < 1.2, Y);
  g.rect(9, 6, 12, 6, PK, [SP, PK]);
});
// keep this list at exactly 50 new pictures
require('./designs2')(nd);
for (const p of L) if (p.no === '회전목마') p.no = MOVED['회전목마'];
// look-alike pictures replaced by new subjects (same numbers)
{ const R3 = []; require('./designs3')((no, name, w, h, f) => R3.push({ no, name, w, h, f })); const nos = new Set(R3.map(p => p.no));
  for (let i = L.length - 1; i >= 0; i--) if (nos.has(L[i].no)) L.splice(i, 1); L.push(...R3); L.sort((a, b) => a.no - b.no); }
{ const R4 = []; require('./designs4')((no, name, w, h, f) => R4.push({ no, name, w, h, f })); const nos = new Set(R4.map(p => p.no));
  for (let i = L.length - 1; i >= 0; i--) if (nos.has(L[i].no)) L.splice(i, 1); L.push(...R4); L.sort((a, b) => a.no - b.no); }
if (n !== 301) throw new Error('new picture count is ' + (n - 136));

/* ===== render ===== */
function check(p, g) {
  const cnt = {}; let t = 0; g.a.forEach(c => { if (c >= 0) { cnt[c] = (cnt[c] || 0) + 1; t++; } });
  const mx = Math.max(...Object.values(cnt)) / t;
  const warn = [];
  if (mx > .45) warn.push('한 색 ' + Math.round(mx * 100) + '%');
  if (g.w / g.h > 1.25) warn.push('가로로 김');
  if (t < 30) warn.push('비즈 ' + t);
  return { t, colors: Object.keys(cnt).length, warn };
}
// if one colour covers too much of a picture, shade its lower-right part with a darker tone (like a shadow)
const SHADE = { [R]: BU, [Y]: O, [W]: CR, [CR]: BE, [PK]: SP, [SP]: PK, [SK]: BL, [BL]: NV, [GR]: DG, [DG]: GR, [O]: BR, [LV]: PU, [PU]: LV, [GY]: DGY, [DGY]: GY, [BR]: BU, [BE]: BR, [NV]: BL, [MI]: GR, [BU]: R, [BK]: DGY };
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
    // two colours trading places (green <-> dark green): light up the top-left of the top colour with a third tone instead
    const alt = (HILITE[top] || [W, GY]).find(c => (cnt[c] || 0) + need <= lim * t) ?? GY;
    cells.reverse().slice(0, need).forEach(([, i]) => (g.a[i] = alt));
  }
}
const HILITE = { [GR]: [MI, Y], [DG]: [GR, MI], [PU]: [LV, PK], [LV]: [W, SP], [R]: [SP, O], [BU]: [R, BR], [NV]: [BL, PU], [BL]: [SK, NV], [PK]: [SP, W], [SP]: [W, PK], [O]: [Y, CR], [Y]: [CR, O], [BR]: [BE, O], [BE]: [CR, BR], [GY]: [W, DGY], [DGY]: [GY, BK], [SK]: [W, BL], [MI]: [W, GR], [W]: [CR, GY], [CR]: [W, BE], [BK]: [DGY, NV] };
// look (user's reference, 12-15): bigger boards, a dark outline in the subject's own darker tone, and a soft
// two-tone or dotted background on about half of the pictures. Small "breather" pictures stay small and plain.
const OUTC = { [R]: BU, [PK]: BU, [SP]: PK, [BU]: BK, [Y]: BR, [O]: BR, [CR]: BR, [BE]: BR, [BR]: BU, [GR]: DG, [MI]: DG, [DG]: BK, [SK]: NV, [BL]: NV, [LV]: PU, [PU]: NV, [NV]: BK, [W]: DGY, [GY]: DGY, [DGY]: BK, [BK]: BK };
const BGS = [[CR, BE], [SP, CR], [LV, W], [SK, W], [MI, CR], [CR, SP], [BE, CR], [W, SK]];
// outlined pictures count as hard levels (user, 12-15): about one level in ten. Their numbers go to patterns/hard.txt.
const HARD = new Set([53, 96, 140, 150, 160, 170, 180, 190, 200, 210, 220, 230, 240, 250, 260, 270, 280, 290, 300]);
function stylize(g, no, outline, force) {
  const W = g.w, H = g.h, a = g.a;
  // outline: empty cells next to the picture (8 ways) take the darker tone of their most common neighbour
  const add = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (a[j * W + i] >= 0) continue; const cnt = {};
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const c = g.cget(i + u, j + v); if (c >= 0) cnt[c] = (cnt[c] || 0) + (u && v ? 1 : 2); }
    const top = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0];
    if (top != null) add.push([j * W + i, OUTC[top] ?? BK]);
  }
  if (outline) add.forEach(([i, c]) => (a[i] = c));
  if (no < 0 || (!outline && !force && hash(no, 7, 3) > .55)) return; // about half keep a plain (empty) background
  const used = {}; a.forEach(c => c >= 0 && (used[c] = (used[c] || 0) + 1)); const n = a.filter(c => c >= 0).length;
  const ok = BGS.filter(([x, y]) => (used[x] || 0) < n * .06 && (used[y] || 0) < n * .12);
  const [A, B] = (ok.length ? ok : BGS)[Math.floor(hash(Math.abs(no), 1, 1) * (ok.length || BGS.length))];
  const total = W * H, emptyCells = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (a[j * W + i] < 0) emptyCells.push([j + Math.sin(i * .5) * .8, j * W + i, i, j]);
  // too much background for one colour (or the coin says so): two tones, split along a soft wave so the top one stays under ~40%
  if (emptyCells.length > total * .4 || hash(Math.abs(no), 2, 2) < .5) {
    emptyCells.sort((x, y) => x[0] - y[0]);
    const cut = Math.min(emptyCells.length * .62, total * .4);
    emptyCells.forEach(([, k], n) => (a[k] = n < cut ? A : B));
  } else emptyCells.forEach(([, k, i, j]) => (a[k] = (i % 4 === 1 && j % 4 === 1) || (i % 4 === 3 && j % 4 === 3) ? B : A));
}
// bits of picture cut off from the rest (1-2 cells, diagonals count as touching) go: they would start as a lonely bead (user 12-16)
function dropSpecks(g) {
  const W = g.w, H = g.h, a = g.a, seen = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { if (a[i] < 0 || seen[i]) continue; const q = [i], G = []; seen[i] = 1;
    while (q.length) { const k = q.pop(); G.push(k); const x = k % W, y = k / W | 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!seen[j] && a[j] >= 0) { seen[j] = 1; q.push(j); } } }
    if (G.length < 3) G.forEach(k => (a[k] = -1)); }
}
const scaleOf = p => p.no <= 10 || p.w * p.h < 130 ? 1 : p.w * p.h > 520 ? 1 : 1.3;
const out = [];
for (const p of L) {
  const s = scaleOf(p), plain = p.no <= 10 || p.w * p.h < 130, full = (() => { const t = G(p.w, p.h); p.f(t); return t.a.every(c => c >= 0); })();
  // wide designs (user: no wide boards) get extra rows above and below, filled with background
  const tallH = p.w / p.h > 1.2 ? Math.round(p.w / 1.08) : p.h, oy = Math.floor((tallH - p.h) / 2), wide = tallH > p.h;
  const hard = HARD.has(p.no), g = G(p.w, tallH, s, (plain || full) && !hard && !wide ? 0 : 1, oy); p.f(g); balance(g);
  if (!plain && (!full || hard || wide)) stylize(g, s === 1 && !hard && !wide ? -1 : p.no, hard, wide);
  balance(g); dropSpecks(g); p.g = g; p.info = check(p, g);
  out.push(p);
}
const rgb = PAL.map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
function toPNG(g, scale = 1, bg = null) {
  const png = new PNG({ width: g.w * scale, height: g.h * scale });
  for (let y = 0; y < g.h * scale; y++) for (let x = 0; x < g.w * scale; x++) {
    const c = g.a[Math.floor(y / scale) * g.w + Math.floor(x / scale)], i = (y * g.w * scale + x) * 4;
    if (c < 0) { if (bg) { png.data.set([...bg, 255], i); } else png.data[i + 3] = 0; } else png.data.set([...rgb[c], 255], i);
  }
  return png;
}
const args = process.argv.slice(2);
if (!args.includes('--dry')) {
  const hf = path.resolve(__dirname, '..', 'patterns', 'hard.txt'), later = fs.existsSync(hf) ? fs.readFileSync(hf, 'utf8').split('\n').filter(l => /^\d/.test(l)).map(Number).filter(n => n > 308) : []; // 309~ = tools/gen-new300.js
  fs.writeFileSync(hf, '# 어려운 판(테두리 있는 그림): 파일 번호, 한 줄에 하나. 시작 비즈 덩어리가 작게 섞여.\n' + [...HARD, ...later].sort((a, b) => a - b).join('\n') + '\n');
  const dir = path.resolve(__dirname, '..', 'patterns');
  // old level pictures 1-10 (drawn before these tools) move to their new numbers once
  for (const [name, no] of Object.entries(MOVED)) {
    const from = fs.readdirSync(dir).find(f => /^0(0[1-9]|10)-/.test(f) && f.slice(4) === name + '.png');
    if (from) fs.renameSync(path.join(dir, from), path.join(dir, String(no).padStart(3, '0') + '-' + name + '.png'));
  }
  for (const p of out) {
    const pre = String(p.no).padStart(3, '0') + '-';
    fs.readdirSync(dir).filter(f => f.startsWith(pre)).forEach(f => fs.unlinkSync(path.join(dir, f)));
    fs.writeFileSync(path.join(dir, pre + p.name + '.png'), PNG.sync.write(toPNG(p.g)));
  }
}
for (const p of out) console.log(p.no, p.name, p.g.w + 'x' + p.g.h, p.info.t, p.info.colors + '색', p.info.warn.join(' '));
const si = args.indexOf('--sheet');
if (si >= 0) {
  const fi = args.indexOf('--from'), from = fi >= 0 ? +args[fi + 1] : 0, oi = args.indexOf('--only'), only = oi >= 0 ? args[oi + 1].split(',').map(Number) : null, sh = out.filter(p => p.no >= from && (!only || only.includes(p.no)));
  const S = 6, cols = 8, cw = 42 * S, ch = 40 * S, rows = Math.ceil(sh.length / cols);
  const sheet = new PNG({ width: cols * cw, height: rows * ch }); sheet.data.fill(235);
  sh.forEach((p, k) => {
    const src = toPNG(p.g, S, [214, 210, 220]), ox = (k % cols) * cw + 4, oy = Math.floor(k / cols) * ch + 4;
    PNG.bitblt(src, sheet, 0, 0, src.width, src.height, ox, oy);
  });
  fs.writeFileSync(args[si + 1], PNG.sync.write(sheet));
}
module.exports = { L };
