// Tiny pixel painter for drawing Cleeze level pictures in code (used by gen-more.js and gen-cycle.js).
// A picture is a w*h grid of bead colours (PAL index) or -1 for empty space.
// Shapes use continuous coordinates: cell (i,j) has its centre at (i+.5, j+.5).
const C = { W: 0, CR: 1, Y: 2, O: 3, R: 4, SP: 5, PK: 6, LV: 7, PU: 8, SK: 9, BL: 10, NV: 11, MI: 12, GR: 13, DG: 14, BE: 15, BR: 16, GY: 17, DGY: 18, BK: 19, BU: 20 };
const PAL = ['#fbfaf7', '#fff0c2', '#ffd23f', '#ff9a3c', '#ee4545', '#ffa8c0', '#ff5f9c', '#c8a8ff', '#8757d6', '#8fd4ff', '#3b7ddd', '#283a7a', '#8ce8c6', '#4bbd68', '#2b7a4b', '#e9c59c', '#98613d', '#b6b6c0', '#5d5f70', '#24242c', '#a8283d'];

function segDist(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
  let t = l ? ((px - x0) * dx + (py - y0) * dy) / l : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - x0 - t * dx, py - y0 - t * dy);
}
function inPoly(x, y, pts) {
  let ins = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}

// s = scale (design pixel -> s cells), pad = empty cells added round the edge (room for an outline)
function G(w, h, s = 1, pad = 0, oy = 0) {
  const W = Math.round(w * s) + 2 * pad, H = Math.round(h * s) + 2 * pad;
  const a = new Array(W * H).fill(-1);
  const dx = i => (i - pad + .5) / s, cell = v => Math.floor(v * s) + pad, dy = j => dx(j) - oy, celly = v => cell(v + oy);
  const g = {
    w: W, h: H, a, s, pad,
    // get/set use design coordinates (integer design pixels)
    get: (x, y) => { const i = cell(x + .5), j = celly(y + .5); return i >= 0 && j >= 0 && i < W && j < H ? a[j * W + i] : -1; },
    set(x, y, c) { for (let j = celly(y); j < Math.max(celly(y + 1), celly(y) + 1); j++) for (let i = cell(x); i < Math.max(cell(x + 1), cell(x) + 1); i++) if (i >= 0 && j >= 0 && i < W && j < H) a[j * W + i] = c; return g; },
    cget: (i, j) => (i >= 0 && j >= 0 && i < W && j < H ? a[j * W + i] : -1),
    // paint every cell whose centre passes test(x, y, designX, designY); `on` limits it to cells holding one of these colours (-1 = empty)
    fill(test, c, on) {
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const cur = a[j * W + i];
        if (on && !on.includes(cur)) continue;
        const x = dx(i), y = dy(j);
        if (test(x, y, Math.floor(x), Math.floor(y))) a[j * W + i] = typeof c === 'function' ? c(x, y, cur, Math.floor(x), Math.floor(y)) : c;
      }
      return g;
    },
    ell: (cx, cy, rx, ry, c, on) => g.fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c, on),
    circ: (cx, cy, r, c, on) => g.ell(cx, cy, r, r, c, on),
    ring: (cx, cy, r0, r1, c, on) => g.fill((x, y) => { const d = Math.hypot(x - cx, y - cy); return d >= r0 && d <= r1; }, c, on),
    // rect over design pixels x0..x1, y0..y1 (inclusive)
    rect: (x0, y0, x1, y1, c, on) => g.fill((x, y) => x >= x0 && x < x1 + 1 && y >= y0 && y < y1 + 1, c, on),
    rrect: (x0, y0, x1, y1, r, c, on) => g.fill((x, y) => {
      const qx = Math.max(x0 + r - x, 0, x - (x1 - r)), qy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && Math.hypot(qx, qy) <= r;
    }, c, on),
    poly: (pts, c, on) => g.fill((x, y) => inPoly(x, y, pts), c, on),
    line: (x0, y0, x1, y1, wd, c, on) => g.fill((x, y) => segDist(x, y, x0, y0, x1, y1) <= Math.max(wd, 1 / s) / 2, c, on),
    path: (pts, wd, c, on) => { for (let i = 1; i < pts.length; i++) g.line(...pts[i - 1], ...pts[i], wd, c, on); return g; },
    heart: (cx, cy, sz, c, on) => g.fill((x, y) => { const X = (x - cx) / sz, Y = -(y - cy) / sz + .15; return (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 <= 0; }, c, on),
    star: (cx, cy, R, r, c, n = 5, rot = -Math.PI / 2, on) => g.fill((x, y) => {
      let t = Math.atan2(y - cy, x - cx) - rot; const st = 2 * Math.PI / n; t = ((t % st) + st) % st;
      const k = Math.abs(t - st / 2) / (st / 2); return Math.hypot(x - cx, y - cy) <= r + (R - r) * k;
    }, c, on),
    // cells of colour `of` (or any filled cell) that touch empty space (4-neighbour) become c
    outline(c, of) {
      const m = [];
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const v = a[j * W + i]; if (v < 0 || (of != null && ![].concat(of).includes(v))) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, w]) => g.cget(i + u, j + w) < 0)) m.push(j * W + i);
      }
      m.forEach(i => (a[i] = c)); return g;
    },
    swap: (from, to, test = () => true) => g.fill(test, to, [].concat(from)),
    px(list, c) { list.forEach(([x, y]) => g.set(x, y, c)); return g; },
  };
  return g;
}
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
module.exports = { C, PAL, G, hash };
