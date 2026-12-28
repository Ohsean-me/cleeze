// shared drawing helpers for tools/more/*.js (도안 2000개 채우기, 12-28)
const { C, hash } = require('../paint');
const { W, CR, Y, O, R, SP, PK, LV, PU, SK, BL, NV, MI, GR, DG, BE, BR, GY, DGY, BK, BU } = C;
const SH = { [R]: BU, [Y]: O, [W]: GY, [CR]: BE, [PK]: SP, [SP]: PK, [SK]: BL, [BL]: NV, [GR]: DG, [DG]: BK, [O]: BR, [LV]: PU, [PU]: NV, [GY]: DGY, [DGY]: BK, [BR]: BU, [BE]: BR, [NV]: BK, [MI]: GR, [BU]: BK, [BK]: DGY };
const K = {
  C, hash, SH,
  eyes: (g, x1, x2, y, c = BK) => g.set(x1, y, c).set(x2, y, c),
  face: (g, cx, cy, sp = 2, c = BK) => { g.set(cx - sp, cy, c).set(cx + sp, cy, c); g.path([[cx - .8, cy + 1.2], [cx, cy + 1.7], [cx + .8, cy + 1.2]], .5, BU); },
  cheeks: (g, cx, cy, sp = 3.4) => { g.set(cx - sp, cy, SP).set(cx + sp, cy, SP); },
  // shaded sphere: lower-right shade + small highlight
  ball: (g, cx, cy, r, c, sh = SH[c], hi = W) => { g.circ(cx, cy, r, c); if (sh != null) g.fill((x, y) => Math.hypot(x - cx + r * .35, y - cy + r * .35) > r * 1.05, sh, [c]); if (hi != null) g.ell(cx - r * .42, cy - r * .45, Math.max(r * .26, .8), Math.max(r * .17, .6), hi); },
  // shade the right part (x > cx + k) of colour c
  shadeR: (g, c, x0, sh = SH[c]) => g.fill((x) => x > x0, sh, [c]),
  shadeB: (g, c, y0, sh = SH[c]) => g.fill((x, y) => y > y0, sh, [c]),
  petals: (g, cx, cy, n, R0, r, c, rot = -Math.PI / 2) => { for (let k = 0; k < n; k++) { const a = rot + k * 2 * Math.PI / n; g.circ(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0, r, c); } },
  epetals: (g, cx, cy, n, R0, rx, ry, c, rot = -Math.PI / 2) => { for (let k = 0; k < n; k++) { const a = rot + k * 2 * Math.PI / n; const px = cx + Math.cos(a) * R0, py = cy + Math.sin(a) * R0; g.fill((x, y) => { const u = (x - px) * Math.cos(a) + (y - py) * Math.sin(a), v = -(x - px) * Math.sin(a) + (y - py) * Math.cos(a); return (u / rx) ** 2 + (v / ry) ** 2 <= 1; }, c); } },
  leaf: (g, x, y, rx, ry, c = GR, ang = 0) => g.fill((X, Y) => { const u = (X - x) * Math.cos(ang) + (Y - y) * Math.sin(ang), v = -(X - x) * Math.sin(ang) + (Y - y) * Math.cos(ang); return (u / rx) ** 2 + (v / ry) ** 2 <= 1; }, c),
  stem: (g, x0, y0, x1, y1, c = GR, w = 1.2) => g.line(x0, y0, x1, y1, w, c),
  wheel: (g, x, y, r = 1.8, c = DGY, hub = GY) => { g.circ(x, y, r, c); g.circ(x, y, r * .45, hub); },
  dots: (g, list, c, r = .6) => list.forEach(([x, y]) => g.circ(x, y, r, c)),
  stripesX: (g, step, w, c, on) => g.fill((x) => ((x % step) + step) % step < w, c, on),
  stripesY: (g, step, w, c, on) => g.fill((x, y) => ((y % step) + step) % step < w, c, on),
  speck: (g, seed, p, c, on) => g.fill((x, y, i, j) => hash(i, j, seed) < p, c, on),
  // fish facing left: body ellipse, tail on the right
  fish: (g, o) => { const cx = o.cx ?? 10, cy = o.cy ?? 10, rx = o.rx ?? 7, ry = o.ry ?? 4.6; g.poly([[cx + rx - 1.4, cy], [cx + rx + 3.6, cy - (o.tail ?? 4)], [cx + rx + 3.6, cy + (o.tail ?? 4)]], o.fin ?? o.body); if (o.top !== false) g.poly([[cx - rx * .4, cy - ry + .6], [cx + rx * .1, cy - ry - (o.top ?? 2.6)], [cx + rx * .6, cy - ry + .8]], o.fin ?? o.body); g.ell(cx, cy, rx, ry, o.body); if (o.belly != null) g.fill((x, y) => y > cy + ry * .25, o.belly, [o.body]); if (o.pat) o.pat(g, cx, cy, rx, ry); g.circ(cx - rx * .55, cy - ry * .2, Math.max(ry * .22, .9), W); g.set(cx - rx * .6, cy - ry * .2, BK); if (o.mouth !== false) g.set(cx - rx + .2, cy + ry * .18, o.mouthC ?? BU); g.ell(cx - rx * .05, cy + ry * .35, rx * .22, ry * .18, o.fin ?? SH[o.body]); },
  // bird facing left, standing
  bird: (g, o) => { const cx = o.cx ?? 11, cy = o.cy ?? 11; if (o.tailF) o.tailF(g); else g.poly([[cx + 4, cy + 1], [cx + 10, cy + (o.tailUp ?? 3)], [cx + 9, cy + (o.tailUp ?? 3) + 2.4]], o.tail ?? o.wing ?? o.body); g.ell(cx + 1, cy + 2, 6, 4.6, o.body); if (o.belly != null) g.ell(cx - 1, cy + 3.6, 3.8, 2.8, o.belly, [o.body]); g.circ(cx - 3.4, cy - 2.6, o.hr ?? 3.6, o.head ?? o.body); if (o.cheek != null) g.circ(cx - 3.8, cy - 1.6, 1.3, o.cheek); g.ell(cx + 2.4, cy + 1.6, 3.6, 2.4, o.wing ?? SH[o.body], [o.body]); g.poly([[cx - 6.4, cy - 3.2], [cx - 9.6 - (o.bl ?? 0), cy - 2 + (o.bd ?? 0)], [cx - 6.4, cy - 1.4]], o.beak ?? O); g.set(cx - 4.4, cy - 3.4, BK); g.line(cx, cy + 6.4, cx - .4, cy + 8.6, .7, o.leg ?? O); g.line(cx + 2.4, cy + 6.4, cx + 2.4, cy + 8.6, .7, o.leg ?? O); if (o.extra) o.extra(g); },
  // bug from above
  bug: (g, o) => { const cx = o.cx ?? 10, cy = o.cy ?? 11; for (let k = -1; k <= 1; k++) { g.line(cx - 3, cy + k * 2.6, cx - 7, cy + k * 3.4 + 1, .7, o.leg ?? BK); g.line(cx + 3, cy + k * 2.6, cx + 7, cy + k * 3.4 + 1, .7, o.leg ?? BK); } g.ell(cx, cy + 1.4, o.rx ?? 4.6, o.ry ?? 6.4, o.body); g.circ(cx, cy - (o.ry ?? 6.4) + .6, o.hr ?? 2.6, o.head ?? BK); if (o.pat) o.pat(g, cx, cy); if (o.ant !== false) { g.line(cx - 1, cy - 7.4, cx - 3, cy - 10, .6, o.head ?? BK); g.line(cx + 1, cy - 7.4, cx + 3, cy - 10, .6, o.head ?? BK); } },
  // potted plant base
  pot: (g, x0, y0, x1, y1, c = O, rim) => { g.poly([[x0, y0], [x1, y0], [x1 - 1.4, y1], [x0 + 1.4, y1]], c); g.rect(x0 - .6, y0, x1 + .6, y0 + 1.4, rim ?? SH[c]); },
  // bottle: neck + body
  bottle: (g, cx, y0, w, h, c, neck = 2, cap = R) => { g.rect(cx - neck / 2, y0, cx + neck / 2, y0 + 3, c); g.rect(cx - neck / 2 - .3, y0 - 1, cx + neck / 2 + .3, y0, cap); g.rrect(cx - w / 2, y0 + 3, cx + w / 2, y0 + h, 1.6, c); },
  // mug with handle on the right
  mug: (g, x0, y0, x1, y1, c, inner = BR) => { g.ring(x1 + .6, (y0 + y1) / 2, 1.2, 2.6, c); g.rrect(x0, y0, x1, y1, 1.2, c); g.rect(x0 + .6, y0, x1 - .6, y0 + 1, inner); },
  // tiny house
  roof: (g, x0, x1, y0, top, c) => g.poly([[x0 - 1, y0], [(x0 + x1) / 2, top], [x1 + 1, y0]], c),
  win: (g, x0, y0, x1, y1, c = SK, fr = W) => { g.rect(x0 - .5, y0 - .5, x1 + .5, y1 + .5, fr); g.rect(x0, y0, x1, y1, c); },
  cloud: (g, x, y, s = 1, c = W) => { g.ell(x, y, 3 * s, 1.4 * s, c); g.circ(x - 1 * s, y - 1 * s, 1.4 * s, c); g.circ(x + 1.2 * s, y - 1.2 * s, 1.8 * s, c); },
  sparkle: (g, x, y, c = Y) => { g.rect(x, y - 1, x, y + 1, c); g.rect(x - 1, y, x + 1, y, c); },
};
module.exports = K;
