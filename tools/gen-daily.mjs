// 일일도전 도안 만들기 (12-31): tools/daily/*.js 그림 365개 → archive/daily/daily.js (날짜순, 시작 배치까지 미리 섞어 둠)
//   node tools/gen-daily.mjs           그림·날짜·배치를 새로 만들고 규칙을 검사 (이미 있는 배치는 맞으면 그대로 둠)
//   node tools/gen-daily.mjs --sheet a.png [from to]   만들지 않고 한눈에 보기 그림만
// 규칙: 하루 하나, 이름·소재가 클래스 2000개와 안 겹침, 한줄 문구 필수, 가로로 긴 판 X, 한 색 절반 X, 70%는 사진 규칙 배치, 혼자 있는 비즈 X.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { photoDeal, photoStats } from './photo-deal.mjs';
const require = createRequire(import.meta.url), K = require('./new300-kit'), { G, C, PAL, hash } = require('./paint'), { PNG } = require('pngjs');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), www = f => path.join(root, 'www', f);
const { W, CR, Y, O, SP, PK, LV, SK, MI, GR, BE, GY, NV, BK, DGY, BU, DG, BR, BL, PU, R } = C, DARK = new Set([NV, BK, DGY, BU, DG, BR, BL, PU, R]);
// 바탕색이 그림 속 색이랑 헷갈리지 않게: 바탕 → 같이 있으면 안 되는 그림 색
const NEAR = { [W]: [CR, GY], [CR]: [W, Y, BE], [Y]: [CR, O], [BE]: [CR, O, BR], [SP]: [PK, LV], [LV]: [SP, PU], [SK]: [MI, BL], [MI]: [SK, GR], [GY]: [W, DGY] };
const near = (a, b) => (NEAR[a] || []).includes(b) || (NEAR[b] || []).includes(a);
const START = Date.UTC(2027, 0, 1), DAYS = 365;

// 날짜가 정해진 도안 (월-일: 이름)
const PIN = {
  '1-1': '붉은 양', '2-7': '세배하는 꼬마', '2-14': '하트 초콜릿 상자', '3-1': '삼태극', '3-14': '파이 기호', '4-1': '광대', '4-5': '새싹', '5-5': '깜짝 상자', '5-8': '꽃다발',
  '5-13': '연등', '7-7': '행운의 7', '7-17': '의사봉', '8-15': '달항아리', '9-15': '바람떡', '10-3': '고인돌', '10-9': '한글 가나다', '10-31': '사탕 바구니', '12-24': '호랑가시 열매', '12-25': '굴뚝', '12-30': '꼬마전구', '12-31': '괘종시계',
};

const src = require('./daily'), bad = [];
const pics = src.map(e => {
  const g = G(e.w, e.h); e.f(g); K.balance(g, .48); K.dropSpecks(g);
  let t = K.trim(g); const seed = Math.floor(hash(e.name.length * 31 + e.name.charCodeAt(0), e.name.charCodeAt(e.name.length - 1), 7) * 9999);
  if (t.w / t.h > 1.2) for (let lv = 0; lv < 4; lv++) {
    let hit = false; const has = lv < 2 ? 3 : 12, u = K.tall(t, seed, (x, y, used) => { const cols = Object.keys(used).map(Number).filter(c => used[c] > has); const ok = !DARK.has(x) && !DARK.has(y) && (lv % 2 || !near(x, y)) && (lv === 3 || !cols.some(c => near(x, c) || near(y, c))); hit = hit || ok; return ok; });
    if (hit || lv === 3) { t = u; break; }
  }
  const n = {}; let tot = 0; t.a.forEach(c => { if (c >= 0) { n[c] = (n[c] || 0) + 1; tot++; } });
  const top = Math.max(...Object.values(n)) / tot;
  if (top > .5) bad.push(`${e.name}: 한 색 ${Math.round(top * 100)}%`);
  if (t.w / t.h > 1.2) bad.push(`${e.name}: 가로로 김 ${t.w}x${t.h}`);
  if (!e.msg || !e.msg.trim()) bad.push(`${e.name}: 문구 없음`);
  return { name: e.name, msg: e.msg, file: e.file, w: t.w, h: t.h, cells: t.a, n: tot };
});
const names = new Set(); pics.forEach(p => { if (names.has(p.name)) bad.push('이름 두 번: ' + p.name); names.add(p.name); });

const at = process.argv.indexOf('--sheet');
if (at > 0) {
  const from = +(process.argv[at + 2] || 0), to = +(process.argv[at + 3] || pics.length), L = pics.slice(from, to), per = 16, S = 5, CW = 23 * S + 6, CH = 24 * S + 6;
  const img = new PNG({ width: per * CW, height: Math.ceil(L.length / per) * CH }); for (let k = 0; k < img.data.length; k += 4) img.data.set([74, 107, 133, 255], k);
  L.forEach((p, n) => { const ox = n % per * CW + ((23 - p.w) * S >> 1), oy = (n / per | 0) * CH + ((24 - p.h) * S >> 1); p.cells.forEach((v, i) => { if (v < 0) return; const q = [1, 3, 5].map(z => parseInt(PAL[v].substr(z, 2), 16)); for (let y = 0; y < S - 1; y++) for (let x = 0; x < S - 1; x++) img.data.set([...q, 255], ((oy + (i / p.w | 0) * S + y) * img.width + ox + i % p.w * S + x) * 4); }); });
  fs.writeFileSync(process.argv[at + 1], PNG.sync.write(img)); console.log(L.length + '개 그림'); if (bad.length) console.log(bad.join('\n')); process.exit();
}

// 겹침 검사: 이름(띄어쓰기 무시)과 그림 (check-subjects.mjs와 같은 방법). 뜻이 겹치는지는 사람이 눈으로 봐야 함
const ctx = { window: {}, performance, Math, console, BASE: 48 }; vm.createContext(ctx);
for (const f of ['patterns.js', 'patterns-cycle.js', 'patterns-pastel.js']) vm.runInContext(fs.readFileSync(www(f), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(www('js/level.js'), 'utf8') + ';this.makeLevel=makeLevel;this.dealOK=dealOK;this.patKey=patKey;', ctx);
const { dealOK, patKey } = ctx, flat = s => s.replace(/\s+/g, '');
const old = [...ctx.window.CLEEZE_PATTERNS, ...(ctx.window.CLEEZE_SECRETS || [])].map(p => ({ name: p.n, w: p.w, h: p.h, cells: [...p.d].map(ch => ch === '.' ? -1 : ch.charCodeAt(0) - 97) }));
const S = 20, thumb = p => { const r = new Int8Array(S * S), m = Math.max(p.w, p.h); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = Math.floor((i + .5) / S * m - (m - p.w) / 2), y = Math.floor((j + .5) / S * m - (m - p.h) / 2); r[j * S + i] = x >= 0 && y >= 0 && x < p.w && y < p.h ? p.cells[y * p.w + x] : -1; } return r; };
const all = [...old, ...pics], T = all.map(thumb), alike = [], oldName = new Set(old.map(p => flat(p.name)));
pics.forEach(p => { if (oldName.has(flat(p.name))) bad.push('클래스에 이미 있음: ' + p.name); });
for (let b = old.length; b < all.length; b++) for (let a = 0; a < b; a++) { let same = 0, any = 0; for (let k = 0; k < S * S; k++) { const x = T[a][k], y = T[b][k]; if (x >= 0 || y >= 0) { any++; if (x === y) same++; } } if (same / any > .55) alike.push([same / any, `${all[b].name} ↔ ${all[a].name}`]); }
alike.sort((a, b) => b[0] - a[0]).forEach(([v, s]) => { if (v > .7) bad.push(`그림이 ${Math.round(v * 100)}% 같음: ${s}`); else console.log(`비슷함 ${Math.round(v * 100)}% ${s}`); });
if (pics.length !== DAYS) bad.push(`도안이 ${pics.length}개 (${DAYS}개여야 함)`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }

// 날짜 나누기: 정해진 날 먼저, 나머지는 같은 묶음(파일)이 이틀 이어지지 않게 섞기 (씨앗 고정이라 늘 같은 순서)
const order = new Array(DAYS).fill(null), by = new Map(pics.map(p => [p.name, p]));
for (const [k, n] of Object.entries(PIN)) { const [m, d] = k.split('-').map(Number), i = Math.round((Date.UTC(2027, m - 1, d) - START) / 864e5); if (!by.has(n)) throw new Error('고정 도안 없음: ' + n); order[i] = by.get(n); by.delete(n); }
let sd = 20270101; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const pool = [...by.values()]; for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
for (let i = 0; i < DAYS; i++) { if (order[i]) continue; const left = {}; pool.forEach(p => (left[p.file] = (left[p.file] || 0) + 1)); const no = [order[i - 1]?.file, order[i + 1]?.file]; const big = Object.keys(left).filter(f => !no.includes(f)).sort((a, b) => left[b] - left[a])[0]; let k = pool.findIndex(p => !no.includes(p.file)); if (big && left[big] > (DAYS - i) * .4) k = pool.findIndex(p => p.file === big); order[i] = pool.splice(Math.max(0, k), 1)[0]; }

// 시작 배치: 10일마다 7일은 사진 규칙, 나머지는 게임의 섞기
const out = path.join(root, 'archive/daily/daily.js'); let prev = {}; if (fs.existsSync(out)) { const c = { window: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync(out, 'utf8'), c); prev = c.window.CLEEZE_DAILY_DEALS || {}; }
const deals = {}, fail = []; let photo = 0;
order.forEach((p, i) => {
  const t0 = Date.now(), key = patKey(p), code = cur => String.fromCharCode(...cur.map(c => c + 48)), keep = p.n < 150 ? .85 : .94; let cur = null; if (key in deals) throw new Error('같은 그림: ' + p.name);
  if (prev[key]) { const c = [...prev[key]].map(ch => ch.charCodeAt(0) - 48); if (dealOK(p, c)) cur = c; }
  if (!cur && photo < Math.round((i + 1) * .7)) cur = photoDeal(p, key, c => dealOK(p, c));
  for (let t = 0; !cur && t < 12; t++) { ctx.P_ = p; let L; try { L = vm.runInContext(`makeLevel(P_,${6 + i % 4})`, ctx, { timeout: 2500 }); } catch (e) { break; } const c = []; L.cur.forEach((v, k) => { if (p.cells[k] >= 0) c.push(v); }); if (dealOK(p, c)) cur = c; }
  if (!cur) cur = photoDeal(p, key, c => dealOK(p, c), 300); // 게임 섞기가 안 끝나는 그림(가늘거나 한 색이 많음)은 사진 규칙으로
  if (!cur) { fail.push(p.name); return; }
  if (photoStats(p, cur).keep >= keep) photo++; if (Date.now() - t0 > 4000) console.log(`오래 걸림 ${p.name} ${Date.now() - t0}ms`);
  deals[key] = code(cur);
});
if (fail.length) { console.error('못 섞음 (그림을 더 두껍게, 한 색을 줄이기): ' + fail.join(', ')); process.exit(1); }
const d = p => p.cells.map(c => c < 0 ? '.' : String.fromCharCode(97 + c)).join('');
fs.writeFileSync(out, '// generated by tools/gen-daily.mjs: 일일도전 365일 (2027-01-01부터 하루 하나)과 시작 배치. Do not edit by hand.\nwindow.CLEEZE_DAILY=[' + order.map(p => JSON.stringify({ n: p.name, m: p.msg, w: p.w, h: p.h, d: d(p) })).join(',\n') + '];\nwindow.CLEEZE_DAILY_DEALS={' + Object.keys(deals).map(k => JSON.stringify(k) + ':' + JSON.stringify(deals[k])).join(',\n') + '};\n');
const ns = order.map(p => p.n).sort((a, b) => a - b); console.log(`daily.js: ${order.length}일, 비즈 ${ns[0]}~${ns.at(-1)}알 (가운데 ${ns[ns.length >> 1]}), 사진 규칙 ${photo}일`);
