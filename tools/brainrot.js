// Cleeze brainrot set (user 12-16): 8 original silly hybrids (animal + food/object, sing-song names).
// Each draws through a painter `t` that may be shifted/scaled, so the group photo can reuse them.
const { C, G } = require('./paint');
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;

// painter over grid g: design coords (x,y) -> ox + x*k, oy + y*k
function P(g, ox = 0, oy = 0, k = 1) {
  const X = x => ox + x * k, Yy = y => oy + y * k;
  const t = {
    ell: (cx, cy, rx, ry, c, on) => g.ell(X(cx), Yy(cy), rx * k, ry * k, c, on),
    circ: (cx, cy, r, c, on) => g.ell(X(cx), Yy(cy), r * k, r * k, c, on),
    ring: (cx, cy, r0, r1, c, on) => g.ring(X(cx), Yy(cy), r0 * k, r1 * k, c, on),
    rect: (x0, y0, x1, y1, c, on) => g.fill((x, y) => x >= X(x0) && x < X(x1 + 1) && y >= Yy(y0) && y < Yy(y1 + 1), c, on),
    rrect: (x0, y0, x1, y1, r, c, on) => g.rrect(X(x0), Yy(y0), X(x1), Yy(y1), r * k, c, on),
    poly: (pts, c, on) => g.poly(pts.map(([a, b]) => [X(a), Yy(b)]), c, on),
    line: (x0, y0, x1, y1, wd, c, on) => g.line(X(x0), Yy(y0), X(x1), Yy(y1), Math.max(wd * k, 1), c, on),
    path: (pts, wd, c, on) => g.path(pts.map(([a, b]) => [X(a), Yy(b)]), Math.max(wd * k, 1), c, on),
    heart: (cx, cy, sz, c, on) => g.heart(X(cx), Yy(cy), sz * k, c, on),
    fill: (test, c, on) => g.fill((x, y) => test((x - ox) / k, (y - oy) / k), c, on),
    dot: (x, y, c) => g.fill((px, py) => Math.abs(px - X(x + .5)) < Math.max(k, 1) / 2 + .01 && Math.abs(py - Yy(y + .5)) < Math.max(k, 1) / 2 + .01, c),
  };
  return t;
}

const CHARS = [
  { name: '꾸덕꾸덕 푸딩악어', w: 22, h: 18, msg: '꾸덕꾸덕~ 푸딩악어가 캐러멜 흘리며 웃는 중. 친구들도 곧 올 거래', draw: t => {
    t.ell(9, 12, 8, 4.6, GR); t.ell(17.6, 13.4, 4, 2.2, GR); t.rect(18, 12, 21, 14, GR); // body + long snout
    t.fill((x, y) => y > 13.4 && x > 3, MI, [GR]);
    t.rrect(3, 3, 14, 9.6, 2, Y); t.rect(3, 3, 14, 4.4, BR); t.fill((x, y) => y > 4 && y < 7 && (Math.floor(x) % 3 === 0), BR, [Y]); // pudding on its back + caramel drips
    t.circ(8.6, 1.8, 1.4, R); t.rect(8.4, 2, 8.8, 3, DG);
    t.circ(16, 9.6, 1.8, GR); t.dot(16, 9, BK); t.dot(15, 9, W);
    for (let i = 0; i < 4; i++) t.dot(17 + i, 14, W);
    t.rect(4, 15, 6, 17, DG); t.rect(12, 15, 14, 17, DG);
  } },
  { name: '딸깍딸깍 키캡오리', w: 20, h: 18, msg: '딸깍딸깍! 등에 키캡 달린 오리가 엔터를 눌렀어', draw: t => {
    t.ell(9, 11.6, 7.6, 5, Y); t.circ(15, 5.6, 3.6, Y); t.poly([[17.6, 5.6], [20, 6.2], [17.6, 7.4]], O);
    t.dot(15, 5, BK); t.dot(14, 6, SP);
    t.rrect(4, 5.4, 11, 10.6, 1.2, LV); t.rrect(5.2, 6, 9.8, 9, .8, W); t.rect(6.4, 7.2, 8.6, 7.8, LV); // keycap
    t.rect(6, 16, 7, 17.6, O); t.rect(11, 16, 12, 17.6, O);
    t.fill((x, y) => y > 13.6, O, [Y]); t.ell(8, 11, 3.6, 2.2, CR, [Y]); t.fill((x, y) => x < 4.6 && y > 9, O, [Y]);
  } },
  { name: '비즈비즈 비즈냥', w: 18, h: 20, msg: '비즈로 만든 고양이 비즈냥! 한 알 한 알 다 너 덕분이야', draw: t => {
    t.poly([[2, 1], [6.6, 4.4], [2.6, 7.6]], PK); t.poly([[16, 1], [11.4, 4.4], [15.4, 7.6]], PK);
    t.ell(9, 8, 7, 5.6, PK); t.ell(9, 16, 5.6, 3.6, PK);
    t.ell(9, 16.4, 3.6, 2.6, W); t.ell(9, 9.6, 3.6, 2.4, SP); t.fill((x, y) => (Math.floor(x) + Math.floor(y)) % 3 === 0, LV, [PK]); t.fill((x, y) => (Math.floor(x) - Math.floor(y) + 30) % 4 === 0, SP, [PK]); // bead pattern
    t.dot(6, 8, BK); t.dot(11, 8, BK); t.dot(8, 10, BU); t.dot(9, 10, BU);
    t.path([[14, 17], [17, 14], [16.6, 11]], 1.2, PU);
  } },
  { name: '쏘옥쏘옥 탕후루펭귄', w: 16, h: 22, msg: '쏘옥! 탕후루 펭귄이 바삭바삭 걸어가. 푸딩악어가 한 입만 달래', draw: t => {
    t.rect(7.4, 0, 8.4, 21.6, BE);
    t.ell(8, 8, 5.6, 5.4, NV); t.ell(8, 9.4, 3.6, 3.6, W); t.dot(6, 6, BK); t.dot(9, 6, BK); t.poly([[7, 7.4], [9, 7.4], [8, 9]], O);
    t.circ(8, 15.4, 3, R); t.circ(8, 19.6, 2.4, MI); t.dot(7, 14, W); t.dot(7, 19, W);
    t.rect(3, 12, 4.4, 14, NV); t.rect(11.6, 12, 13, 14, NV);
  } },
  { name: '뽀용뽀용 젤리상어', w: 22, h: 16, msg: '뽀용뽀용~ 젤리상어 뱃속에 곰젤리가 둥둥. 키캡오리가 딸깍 박수 쳐줬어', draw: t => {
    t.ell(11.6, 9, 8, 4.8, SK); t.poly([[10, 4.6], [13, .6], [14.6, 5]], SK); t.poly([[4, 9], [0.4, 4.6], [0.4, 13.4]], SK);
    t.fill((x, y) => y > 9.6, W, [SK]); t.fill((x, y) => y < 6.6 || x < 6, BL, [SK]);
    t.circ(10, 8.6, 1.4, O); t.circ(9, 7.4, .7, O); t.circ(11, 7.4, .7, O); // gummy bear inside
    t.dot(16, 7, BK); t.dot(16, 9, SP);
  } },
  { name: '붕붕 식빵비행기', w: 22, h: 16, msg: '붕붕~ 식빵 날개 비행기 출발! 잼 조종사가 손 흔든다', draw: t => {
    t.rrect(2, 6, 20, 10, 2, R); t.poly([[20, 6], [22, 8], [20, 10]], R);
    t.rrect(7, 1, 14, 7, 1.6, BE); t.rrect(8, 2, 13, 6, 1, CR); // toast wing top
    t.rrect(7, 9, 14, 15, 1.6, BE); t.rrect(8, 10, 13, 14, 1, CR);
    t.poly([[2, 6], [0, 2], [3.6, 6]], R); t.circ(16, 7, 1.6, SK); t.dot(16, 7, PK);
    t.dot(10, 3, BR); t.dot(11, 12, BR);
  } },
  { name: '퐁퐁 비누거북', w: 22, h: 18, msg: '퐁퐁퐁! 비누거북 비눗방울에 비즈냥이 냥냥 펀치', draw: t => {
    t.ell(10, 12, 7.6, 4.6, MI); t.fill((x, y) => y < 12, LV, [MI]); t.ring(10, 12, 3, 3.8, PU, [LV]);
    t.circ(18.6, 11.6, 2.6, GR); t.dot(19, 11, BK); t.dot(20, 12, SP);
    t.rect(4, 15, 6, 17, GR); t.rect(13, 15, 15, 17, GR);
    t.ring(5, 3.6, 1.6, 2.6, SK); t.ring(11, 2.6, 1, 1.8, PK); t.ring(16, 4.6, 1.3, 2.2, Y);
  } },
  { name: '달그락 컵라면문어', w: 18, h: 22, msg: '후루룩 달그락! 컵라면문어 등장, 탕후루펭귄이랑 야식 파티 중', draw: t => {
    t.circ(9, 6, 5, PK); t.dot(7, 6, BK); t.dot(10, 6, BK); t.dot(8, 8, BU);
    t.path([[4, 4], [2, 1], [5, 1]], 1, Y); t.path([[13, 3], [16, 1.4]], 1, Y); // noodles on head
    t.poly([[2, 10], [16, 10], [14, 21], [4, 21]], W); t.rect(2, 10, 16, 11.6, R); t.fill((x, y) => y > 14 && y < 17, R, [W]);
    t.dot(8, 15, W); t.dot(9, 15, Y);
    for (const [x0, x1] of [[3, 0.4], [15, 17.6]]) t.path([[x0, 11], [x1, 15], [x0 === 3 ? 1.4 : 16.6, 19]], 1.4, PK);
  } },
];

function single(ch, s = 1) { const g = G(ch.w, ch.h, s); ch.draw(P(g, 0, 0, 1)); return g; }

// group photo: a 36x34 board, everyone lined up on two benches with a camera flash
function group() {
  const w = 44, h = 46, g = G(w, h);
  g.rect(0, 0, w - 1, h - 1, CR); g.fill((x, y) => y > 30, BE); g.fill((x, y) => y < 2.4 && Math.floor(x / 3) % 2 === 0, Y); g.fill((x, y) => y < 2.4, SP, [CR]);
  const k = .62, spots = [[1, 3.4], [15.4, 3.4], [29, 2.6], [1.6, 17], [15, 16.4], [29, 17.4], [7, 30.6], [24, 30]];
  CHARS.forEach((ch, i) => { const [x, y] = spots[i]; ch.draw(P(g, x, y, k)); });
  g.heart(40.6, 42, 2, PK); g.heart(3.4, 42.6, 1.6, PK);
  return { name: '브레인롯 단체사진', w, h, g, msg: '전설 도안! 클리즈 브레인롯 여덟 친구 단체사진 찰칵, 다 모아줘서 고마워' };
}
module.exports = { CHARS, single, group };

// node tools/brainrot.js -> patterns/301~308-*.png (levels) + patterns/secret/021-브레인롯 단체사진.png
if (require.main === module) {
  const fs = require('fs'), path = require('path'), { PNG } = require('pngjs'), { PAL } = require('./paint');
  const rgb = PAL.map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
  const out = (g, file) => { const png = new PNG({ width: g.w, height: g.h }); g.a.forEach((c, i) => { if (c >= 0) png.data.set([...rgb[c], 255], i * 4); }); fs.writeFileSync(file, PNG.sync.write(png)); };
  const dir = path.resolve(__dirname, '..', 'patterns');
  CHARS.forEach((ch, i) => out(single(ch, 1.3), path.join(dir, `${301 + i}-${ch.name}.png`)));
  const gp = group(); out(gp.g, path.join(dir, 'secret', `021-${gp.name}.png`));
  console.log('brainrot: 8 levels + group photo');
}
