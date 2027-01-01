// Quick check before every APK build (user 12-22): opens the game in a real browser and plays a little.
// Fails (exit 1) on any script error, failed file load, or a step that doesn't work, so a broken build never ships.
//   node tools/smoke-test.mjs            (uses Chrome; set CHROME_PATH to use another Chromium)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const www = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'www');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const f = path.join(www, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(www) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const problems = [];
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
page.on('pageerror', e => problems.push('script error: ' + e.message));
page.on('console', m => { if (m.type() === 'error') problems.push('console error: ' + m.text()); });
page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) problems.push(`file not found (${r.status()}): ${r.url().slice(base.length)}`); });
page.on('requestfailed', r => { if (r.url().startsWith(base)) problems.push('file failed to load: ' + r.url().slice(base.length)); });
const step = async (name, fn) => { try { await fn(); } catch (e) { problems.push(`${name}: ${e.message.split('\n')[0]}`); } };
const until = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn)) return; await page.waitForTimeout(100); } throw new Error('timed out'); };

await step('open the game', async () => { await page.goto(base + 'index.html'); await page.waitForTimeout(1500); });
await step('every picture has a checked start layout', async () => {
  const miss = await page.evaluate(() => PICS.map((p, i) => dealOf(p()) ? 0 : i + 1).filter(Boolean));
  if (miss.length) throw new Error(`classes without a pre-dealt layout: ${miss.slice(0, 20).join(', ')}${miss.length > 20 ? ' …' : ''}`);
});
await step('start class', async () => { await page.click('#sPlay'); await until(() => document.getElementById('startOv').hidden); });
await step('tap beads and the shelf', async () => {
  const b = await page.locator('#cv').boundingBox();
  for (let k = 0; k < 24; k++) { await page.mouse.click(b.x + b.width * (.2 + .6 * Math.random()), b.y + b.height * (.2 + .6 * Math.random())); await page.waitForTimeout(60); if (k % 3 === 2) { await page.click('#tray', { position: { x: 150, y: 20 } }); await page.waitForTimeout(350); } }
});
await step('finish a class and go to the next', async () => {
  const lv0 = await page.evaluate(() => lv);
  await page.evaluate(() => { S.cur = S.tgt.slice(); win(); });
  await until(() => S.finished && !document.getElementById('winPanel').hidden);
  await page.click('#wNext'); await until(() => !dealing && !S.finished);
  if (await page.evaluate(() => lv) !== lv0 + 1) throw new Error('did not move on to the next class');
});
await step('new celebration effects play and leave with the next board', async () => {
  for (const k of await page.evaluate(() => FXM_LIST.map(x => x[0]))) {
    await page.evaluate(k => { effect = k; S.cur = S.tgt.slice(); win(); }, k);
    await until(() => !!document.querySelector('#fxCv.fxM')); await page.waitForTimeout(250);
    await page.click('#wNext'); if (await page.evaluate(() => !!document.getElementById('fxCv'))) throw new Error(k + ' still playing on the next board'); await until(() => !dealing && !S.finished);
  }
  await page.evaluate(() => { effect = 'base'; });
});
await step('brainrot set popup leads to the legendary picture', async () => {
  await page.evaluate(() => { const L = brLevels(); if (L.length !== 8) throw new Error('brainrot classes missing'); window._keep = lv; lv = L[7]; cleared.push(...L.slice(0, 7)); startLevel(builtin(), 5); });
  await until(() => !dealing && S.name.includes(BR_SET[7]));
  await page.evaluate(() => { S.cur = S.tgt.slice(); win(); });
  await until(() => !document.getElementById('brOv').hidden);
  const n = await page.evaluate(() => [...document.querySelectorAll('#brGrid img')].filter(i => i.src).length); if (n !== 8) throw new Error(`popup shows ${n} friends`);
  await page.waitForTimeout(1200); await page.click('#brGo');
  await until(() => !dealing && document.getElementById('brOv').hidden && S.secret && S.name.endsWith('브레인롯 단체사진') && !S.finished);
  await page.evaluate(() => { cleared = cleared.filter(k => k < _keep); lv = _keep; S = null; startClass(); }); await until(() => !dealing && S && !S.photo);
});
await step('menu', async () => { await page.click('#bMenu'); await until(() => !document.getElementById('menuOv').hidden); await page.mouse.click(4, 4); await until(() => document.getElementById('menuOv').hidden); });
await step('home', async () => { await page.click('#bHome'); await until(() => !document.getElementById('startOv').hidden); await page.waitForTimeout(500); });
await step('settings from home', async () => { await page.click('#sSet'); await until(() => !document.getElementById('menuOv').hidden); await page.click('[data-tab=etc]'); await page.click('#bCode'); await until(() => !document.getElementById('codeOv').hidden); await page.mouse.click(4, 4); await until(() => document.getElementById('codeOv').hidden); if (await page.evaluate(() => document.getElementById('startOv').hidden)) throw new Error('left the home screen'); });
await step('settings pictures', async () => {
  await page.evaluate(() => { DEV_UNLOCK = true; }); await page.click('#sSet'); await page.click('[data-tab=deco]');
  for (const k of ['themes', 'shelves', 'walls', 'placed', 'effects']) {
    await page.click(`#mvSeg [data-k=${k}]`);
    const n = await page.evaluate(k => { const b = [...document.querySelectorAll(`#${k} button`)]; return b.length && b.every(x => x.offsetParent && x.querySelector(k === 'themes' ? 'i' : '.mvTh,img,svg')); }, k);
    if (!n) throw new Error(`no pictures in ${k}`);
  }
});
await step('settings reopen where they were closed', async () => {
  await page.click('#mvSeg [data-k=shelves]'); await page.evaluate(() => { document.querySelector('[data-pane=deco]').scrollTop = 120; }); await page.waitForTimeout(400);
  await page.mouse.click(4, 4); await page.evaluate(() => localStorage.setItem('cleeze.dev', '1')); await page.reload(); await page.waitForTimeout(1500); await page.click('#sSet');
  const at = await page.evaluate(() => [document.querySelector('.mtabs .on').dataset.tab, document.querySelector('#mvSeg .on').dataset.k, document.querySelector('[data-pane=deco]').scrollTop]);
  if (at[0] !== 'deco' || at[1] !== 'shelves' || Math.abs(at[2] - 120) > 2) throw new Error('came back at ' + at.join(' '));
  await page.click('[data-tab=bead]'); await page.mouse.click(4, 4); await page.evaluate(() => { DEV_UNLOCK = false; localStorage.removeItem('cleeze.dev'); });
});
await step('capsule machine', async () => { await page.click('#sGacha'); await until(() => !document.getElementById('gaOv').hidden); await page.click('#gaClose'); await until(() => document.getElementById('gaOv').hidden); });
await step('everything collected: the machine gives junk for 20, and a snack is fed to a friend', async () => {
  await page.evaluate(() => { window._own = owned.slice(); window._gems = gems; owned = PRIZES.map(p => p.k); gems = 100; window._rnd = Math.random; Math.random = () => .8; });
  await page.click('#sGacha'); await page.click('#gaKnob'); await until(() => ga && ga.stage === 'tap');
  await page.waitForTimeout(700); for (let i = 0; i < 3; i++) await page.click('#gaCap', { force: true });
  await until(() => !document.getElementById('gaRes').hidden);
  if (await page.evaluate(() => gems !== 80 || ga.p.jk !== 'snack')) throw new Error('did not cost 20 or give a snack');
  await page.evaluate(() => { Math.random = window._rnd; homeSky(); }); await page.click('#gaUse');
  await until(() => !document.getElementById('jkBar').hidden); if (!await page.isVisible('#jkBar')) throw new Error('the feeding bar is not on screen'); await page.click('#sFriends .f2-bunny', { force: true });
  await until(() => !jkSt.sn.length && document.getElementById('jkBar').hidden && !document.querySelector('.jkFly'));
  await page.evaluate(() => { owned = window._own; gems = window._gems; save(); homeSky(); });
});
await step('fortune cookie', async () => {
  await page.evaluate(() => { gems = Math.max(gems, 50); localStorage.removeItem('cleeze.ft'); ftHome(); });
  await page.click('#sFortune'); await until(() => !document.getElementById('ftOv').hidden);
  for (let i = 0; i < 3; i++) { await page.click('.ftObj', { force: true }); await page.waitForTimeout(800); }
  await until(() => !!document.querySelector('#ftHost .ftPaper'));
  await page.waitForTimeout(500); await page.click('#ftClose'); await until(() => document.getElementById('ftOv').hidden);
});
await step('landmarks are real classes', async () => { const m = await page.evaluate(() => (window.CLEEZE_LANDMARKS || []).filter(e => !LMS.some(L => L.n === e.n)).map(e => e.n)); if (m.length) throw new Error('no picture with this name: ' + m.join(', ')); });
await step('unfinished classes play on one after another', async () => {
  await page.evaluate(() => { window._k = { lv, cleared: cleared.slice(), S, stash }; lv = 30; cleared = Array.from({ length: 29 }, (_, i) => i + 1).filter(k => ![5, 12, 20].includes(k)); startClass(); });
  await until(() => !dealing && !S.photo);
  await page.evaluate(() => playBack(12));
  for (const want of [12, 20, 5]) {
    await until(() => !dealing && S.back && !S.finished); if (await page.evaluate(() => S.back) !== want) throw new Error('wrong order, expected class ' + want);
    await page.evaluate(() => { document.getElementById('startOv').hidden = true; S.cur = S.tgt.slice(); win(); }); await page.waitForTimeout(200); await page.click('#wNext');
  }
  await until(() => !dealing && !S.photo && lv === 30 && !S.finished);
});
await step('a missed class on the go: two home buttons, both boards keep their beads', async () => {
  const mark = () => page.evaluate(() => { const i = S.cur.findIndex((c, i) => c >= 0 && c !== S.tgt[i]); S.tray[0] = S.cur[i]; S.cur[i] = -1; save(); return JSON.stringify([S.cur, S.tray]); });
  const now = () => page.evaluate(() => JSON.stringify([S.cur, S.tray])), home = () => page.evaluate(() => showStart());
  const closed = () => until(() => !dealing && document.getElementById('startOv').hidden);
  await home(); if (await page.isVisible('#sPast')) throw new Error('second button without a missed class on the go');
  await page.evaluate(() => { cleared = cleared.filter(k => k !== 12 && k !== 20); hideStart(); }); await closed(); const a = await mark();
  await page.evaluate(() => playBack(12)); const b = await mark(); await home();
  if (await page.textContent('#sPast') !== '놓친 도안 12' || await page.textContent('#sPlay') !== '클래스 30') throw new Error('wrong button names');
  await page.click('#sPlay'); await closed(); if (await page.evaluate(() => !!S.photo) || await now() !== a) throw new Error('class board lost');
  const k = await page.evaluate(() => _k); await page.reload(); await page.waitForTimeout(1500); await page.evaluate(k => { window._k = k; }, k); await page.click('#sPast'); await closed(); if (await page.evaluate(() => S.back) !== 12 || await now() !== b) throw new Error('missed board lost');
  await home(); await page.click('#sPlay'); await closed(); if (await now() !== a) throw new Error('class board lost the second time');
});
await step('new landmarks come back as unfinished in an old save', async () => {
  const r = await page.evaluate(() => { const keep = LMS.map(L => L.v), a = LMS[0], b = LMS[1]; lv = b.k + 5; cleared = [a.k, b.k, 3]; LMS.forEach(L => { L.v = 0; }); a.v = 9; lmFix(8); const out = [cleared.includes(a.k), cleared.includes(b.k), cleared.includes(3), missList().includes(a.k)].join(); LMS.forEach((L, i) => { L.v = keep[i]; }); return out; });
  if (r !== 'false,true,true,true') throw new Error(r);
  await page.evaluate(() => { ({ lv, cleared, S, stash } = window._k); renderAll(); showStart(); });
});
await step('a board left while its last beads fly still finishes', async () => {
  await page.evaluate(() => { window._k = { lv, cleared: cleared.slice(), S, stash, past }; lv = 4; cleared = [1, 2]; past = []; startClass(); });
  await until(() => !dealing && !S.photo);
  await page.evaluate(() => { const c = S.tgt.find(t => t >= 0), i = S.tgt.indexOf(c); S.cur = S.tgt.slice(); S.cur[i] = -1; S.tray[0] = c; sel = { src: 'tray', color: c, idx: [0] }; tap(i); playBack(3); });
  await page.waitForTimeout(900); if (await page.evaluate(() => S.back !== 3 || S.finished)) throw new Error('the other board was touched');
  await page.evaluate(() => backToLevels()); await until(() => lv === 4 && S.finished);
  await page.evaluate(() => { ({ lv, cleared, S, stash, past } = window._k); renderAll(); showStart(); });
});
await step('a legendary and a photo board left halfway both wait on the home screen', async () => {
  const ready = () => until(() => !dealing), home = () => page.evaluate(() => showStart());
  const mark = () => page.evaluate(() => { const i = S.cur.findIndex((c, i) => c >= 0 && c !== S.tgt[i]); S.tray[0] = S.cur[i]; S.cur[i] = -1; save(); return JSON.stringify([S.cur, S.tray]); });
  const now = () => page.evaluate(() => JSON.stringify([S.cur, S.tray])), names = async () => [await page.textContent('#sPlay'), await page.textContent('#sPast')].join();
  const same = async (want, what) => { await until(() => !dealing && document.getElementById('startOv').hidden); if (await now() !== want) throw new Error(what + ' lost its beads'); };
  await page.evaluate(() => { window._k = { lv, cleared: cleared.slice(), S, stash, past }; lv = 4; cleared = [1, 2, 3]; past = []; startClass(); hideStart(); }); await ready(); const a = await mark();
  await page.evaluate(() => playSecret(0)); await ready(); const b = await mark(); await home();
  if (await names() !== '클래스 4,전설 도안') throw new Error('wrong buttons: ' + await names());
  await page.click('#sPlay'); await same(a, 'class board');
  await page.evaluate(() => { leaveClass(); const P = PICS[20](); startLevel({ ...P, name: '내 사진' }, 6, { photo: true }); }); await ready(); const c = await mark(); await home();
  if (await names() !== '클래스 4,사진 도안') throw new Error('wrong buttons: ' + await names());
  const k = await page.evaluate(() => _k); await page.reload(); await page.waitForTimeout(1500); await page.evaluate(k => { window._k = k; }, k);
  await page.click('#sPast'); await same(c, 'photo board');
  await page.evaluate(() => playSecret(0)); await same(b, 'legendary board'); await home(); await page.click('#sPlay'); await same(a, 'class board again');
  await home(); if (await names() !== '클래스 4,전설 도안' && await names() !== '이어하기 · 클래스 4,전설 도안') throw new Error('wrong buttons at the end: ' + await names());
  await page.click('#sPast'); await same(b, 'legendary board again'); await page.evaluate(() => backToLevels()); if (await page.evaluate(() => past.length) !== 2) throw new Error('a board was dropped');
  await page.evaluate(() => { ({ lv, cleared, S, stash, past } = window._k); save(); renderAll(); showStart(); });
});
await step('save code keeps finished legendaries and the float switch', async () => {
  const o = await page.evaluate(() => { const k = [heldFloat, clearedSt]; heldFloat = true; clearedSt = { s0: 'gloss' }; const o = readCode(makeCode()); [heldFloat, clearedSt] = k; return o; });
  if (!o.hf || o.sc.s0 !== 'gloss') throw new Error(JSON.stringify(o));
});
await step('class collection', async () => { await page.click('#sCls'); await until(() => !document.getElementById('clsOv').hidden); await page.waitForTimeout(500); });

await step('world map', async () => { await page.click('#wmOpen'); await until(() => !document.getElementById('wmOv').hidden && document.querySelectorAll('.wmPin').length === LMS.length); await page.click('#wmClose'); await until(() => document.getElementById('wmOv').hidden); });

await browser.close(); server.close();
if (problems.length) { console.error('SMOKE TEST FAILED\n- ' + [...new Set(problems)].join('\n- ')); process.exit(1); }
console.log('smoke test passed');
