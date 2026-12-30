// Deals every built-in picture's start layout ahead of time into www/deals.js (user 12-21).
// The game then starts each class from this layout: the same for everyone, no waiting, and checked here so that
// no bead starts in its own spot and no bead starts alone (clump under 3, diagonals count) unless its colour has
// fewer than 3 beads on the whole board. Uses the game's own makeLevel / dealOK from www/js/level.js.
//
// Layouts already in www/deals.js are kept while they still pass the check, so a build only deals new pictures.
// 70% of the pictures use the "photo rule" (user 12-31, tools/photo-deal.mjs): beads follow the drawing, areas trade colours whole.
// Which ones is listed in patterns/photo-rule.txt (key name); new pictures join it until 70% is reached again.
// The other 30% keep the mixed layout of makeLevel: 3 in every 10 classes, the outlined hard ones and colour-cycle ones first.
// Run after tools/build-patterns.mjs:  node tools/build-deals.mjs        (--fresh deals every picture again, --photo only the listed ones)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { photoDeal, photoStats } from './photo-deal.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const www = f => path.join(root, 'www', f);
const fresh = process.argv.includes('--fresh');

// the game's own code, in a sandbox with just what level.js needs
const ctx = { window: {}, performance, Math, console, BASE: 48 };
vm.createContext(ctx);
for (const f of ['patterns.js', 'patterns-cycle.js', 'patterns-pastel.js']) if (fs.existsSync(www(f))) vm.runInContext(fs.readFileSync(www(f), 'utf8'), ctx, { filename: f });
vm.runInContext(fs.readFileSync(www('js/level.js'), 'utf8') + ';this.makeLevel=makeLevel;this.dealOK=dealOK;this.patKey=patKey;', ctx, { filename: 'level.js' });
const { makeLevel, dealOK, patKey } = ctx;

// colour index the same way the game reads pictures (www/js/data.js PICS): pastel pictures use index + BASE_N
const dataJs = fs.readFileSync(www('js/data.js'), 'utf8');
const BASE_N = JSON.parse(/const PAL=(\[\[[^;]*?\]\]);/.exec(dataJs)[1].replace(/'/g, '"')).length;
const pats = ctx.window.CLEEZE_PATTERNS || [];
const pics = pats.map(p => ({ w: p.w, h: p.h, name: p.n, cyc: p.cy, pa: p.pa, cells: [...p.d].map(ch => ch === '.' ? -1 : ch.charCodeAt(0) - 97 + (p.pa ? BASE_N : 0)) }));

// clump size (frac) the same spread as fracFor in www/js/state.js, but fixed per picture so the layout never changes:
// levels 1-10 step 10 -> 6, outlined (hd) pictures 2-3, else 35% easy 8-10, 50% medium 4-7, 15% hard 2-3
function fracOf(i, key) {
  if (i < 10) return 10 - Math.floor(i / 2);
  let s = parseInt(key, 36) % 2147483646 + 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const a = r(), b = r();
  if (pats[i].hd) return 2 + (a < .5);
  return a < .35 ? 8 + Math.floor(b * 3) : a < .85 ? 4 + Math.floor(b * 4) : 2 + (b < .5);
}

const out = www('deals.js');
let old = {};
if (!fresh && fs.existsSync(out)) { const c = { window: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync(out, 'utf8'), c); old = c.window.CLEEZE_DEALS || {}; }

const PHOTO = path.join(root, 'patterns', 'photo-rule.txt'), SHARE = .7, keepMin = cur => cur.length < 150 ? .85 : .94; // least share of neighbours inside an area that carry the same bead (reference photo 98.6%; small boards have more edges)
const redo = fresh || process.argv.includes('--photo');
const listed = new Map(fs.existsSync(PHOTO) ? fs.readFileSync(PHOTO, 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => [l.split(' ')[0], l]) : []);
const keyOf = pics.map(P => patKey(P)), here = new Set(keyOf); for (const k of [...listed.keys()]) if (!here.has(k)) listed.delete(k); // picture was redrawn or removed
const store = cur => { if (cur.some(c => c > 43)) throw new Error('colour index too big to store'); return String.fromCharCode(...cur.map(c => c + 48)); };
const load = str => [...str].map(ch => ch.charCodeAt(0) - 48);
const photo = (P, key) => { const cur = photoDeal(P, key, c => dealOK(P, c)); return cur && photoStats(P, cur).keep >= keepMin(cur) ? cur : null; };

const deals = { ...old }; let kept = 0, made = 0; const t0 = Date.now();
pics.forEach((P, i) => {
  const key = keyOf[i], prev = old[key], valid = prev && dealOK(P, load(prev));
  const join = !listed.has(key) && !prev && !pats[i].hd && !P.cyc && listed.size < Math.round(pics.length * SHARE);
  if (listed.has(key) || join) {
    if (valid && !redo && photoStats(P, load(prev)).keep >= keepMin(prev)) { kept++; return; }
    const cur = photo(P, key);
    if (cur) { deals[key] = store(cur); made++; if (join) listed.set(key, key + ' ' + P.name); return; }
    if (!join) throw new Error(`build-deals: class ${i + 1} (${P.name}) is in photo-rule.txt but the rule does not fit it`);
  }
  if (valid && !fresh) { kept++; return; }
  const f = fracOf(i, key);
  for (let t = 1; ; t++) {
    const L = makeLevel(P, f), cur = [];
    L.cur.forEach((c, k) => { if (P.cells[k] >= 0) cur.push(c); });
    if (dealOK(P, cur)) { deals[key] = store(cur); made++; break; }
    if (t >= 100) throw new Error(`build-deals: could not deal class ${i + 1} (${P.name}) without a lonely bead after 100 tries`);
  }
});
const keys = Object.keys(deals).sort();
fs.writeFileSync(out, '// generated by tools/build-deals.mjs: the start layout of every built-in picture, keyed by patKey(). Do not edit by hand.\n' +
  'window.CLEEZE_DEALS={' + keys.map(k => JSON.stringify(k) + ':' + JSON.stringify(deals[k])).join(',\n') + '};\n');
fs.writeFileSync(PHOTO, '# 사진 규칙(12-31)으로 시작하는 판: 그림 칸 모양대로 비즈가 통째로 뭉쳐 있음. "키 이름", build-deals가 관리함\n' + keyOf.filter(k => listed.has(k)).map(k => listed.get(k)).join('\n') + '\n');
console.log(`photo rule: ${listed.size} of ${pics.length} pictures`);
console.log(`deals.js: ${pics.length} pictures, ${kept} kept, ${made} newly dealt (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
