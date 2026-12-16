// Exports everything the iOS app needs from the web game, so the native app looks and sounds exactly the same:
//  - game data (palette, levels, secret pictures, one-line messages, design/sound lists)  -> Game/data.json
//  - every bead design in every colour, drawn by the game's own canvas code          -> Game/beads/*.png
//  - empty-spot shapes per design                                                      -> Game/masks/*.png
//  - every sound effect, rendered by the game's own Web Audio code (offline)           -> Game/sounds/*.wav
//  - the app icon (1024, no alpha)                                                     -> Assets.xcassets/AppIcon.appiconset
// Usage (repo root):  node tools/build-patterns.mjs && node ios/tools/export-assets.cjs
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'ios/Cleeze/Game');
const ICON = path.join(ROOT, 'ios/Cleeze/Assets.xcassets/AppIcon.appiconset');
const R = 48;           // bead radius in pixels for the exported sprites (sprite canvas = ceil(R*2.2+2))
const VARIANTS = 4;     // random variations rendered per sound (the game wobbles pitch/loudness a little each time)

function wav(samples, sr) {
  const n = samples.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
}

(async () => {
  for (const d of ['beads', 'masks', 'sounds']) { fs.rmSync(path.join(OUT, d), { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, d), { recursive: true }); }
  fs.mkdirSync(ICON, { recursive: true });

  // a copy of the game page with a small hook inside its main script block, so this script can reach its functions
  let html = fs.readFileSync(path.join(ROOT, 'www/index.html'), 'utf8');
  const HOOK = `
window.__R={SFX,GS,PAL,STYLES,PUTS,DONES,LIFTS,LIFTNAME,BUNDLE,FAM,FREE:[...FREE],THEMES,SHELVES,EFFECTS,PLACED,LOUD,BGC,SOCK,PRIZES,TIER,ODDS,BR_SET,WINMSG,
  sprite,shapePath,drawSwitch,isKC,famOf,tierOf,
  setStyle:s=>{style=s},setPlaced:p=>{placedLook=p},setTheme:t=>{theme=t},clearSprites:()=>sprites.clear(),placedSprite,
  useCtx(c){c.resume=()=>Promise.resolve();AC=c;NZ=null;master=c.createGain();master.gain.value=1;const cp=c.createDynamicsCompressor();cp.threshold.value=-10;cp.knee.value=6;cp.ratio.value=4;cp.attack.value=.003;cp.release.value=.12;master.connect(cp);cp.connect(c.destination);muted=false;VS=1;VB=1},
  raw(k,...a){SG=1;SGon=true;try{SFX[k](...a)}finally{SG=1;SGon=false}},
  smpReady:()=>Object.keys(SMPB).length};
`;
  const anchor = '\napplyTheme();\nshowStart();\n}';
  if (!html.includes(anchor)) throw new Error('hook anchor not found in www/index.html');
  html = html.replace(anchor, '\n' + HOOK + anchor);
  // the PVS block keeps SMPB private: expose its readiness through a global it can see
  html = html.replace('const SMPB={};', 'const SMPB=window.__SMPB={};').replace('Object.keys(SMPB).length};', 'Object.keys(window.__SMPB).length};');
  const tmp = path.join(ROOT, 'www/__ios_export.html');
  fs.writeFileSync(tmp, html);

  const browser = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? {} : {});
  const page = await browser.newPage();
  page.on('pageerror', e => console.warn('page error:', e.message));
  await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await page.goto('file://' + tmp);
  await page.waitForFunction(() => window.__R && window.__R.smpReady() >= 2, null, { timeout: 20000 });

  // ---------- data ----------
  const data = await page.evaluate(() => {
    const R = window.__R;
    const liftFor = {};
    for (const [f, B] of Object.entries(R.BUNDLE)) { liftFor[f] = B.lift ? Object.fromEntries(B.puts.map(p => [p, B.lift(p)])) : null; }
    const bundle = Object.fromEntries(Object.entries(R.BUNDLE).map(([f, B]) => [f, { puts: B.puts, done: B.done, lift: liftFor[f] }]));
    return {
      pal: R.PAL, bgc: R.BGC, sock: R.SOCK,
      patterns: window.CLEEZE_PATTERNS, secrets: window.CLEEZE_SECRETS || [], msg: window.CLEEZE_MSG || {},
      styles: R.STYLES, puts: R.PUTS, dones: R.DONES, lifts: R.LIFTS, liftName: R.LIFTNAME, bundle, fam: R.FAM, free: R.FREE,
      themes: R.THEMES, shelves: R.SHELVES, effects: R.EFFECTS, placed: R.PLACED, brSet: R.BR_SET,
      prizes: R.PRIZES.map(p => ({ ...p, tier: R.tierOf(p) })), odds: R.ODDS, tier: R.TIER,
    };
  });
  fs.writeFileSync(path.join(OUT, 'data.json'), JSON.stringify(data));
  console.log(`data: ${data.patterns.length} levels, ${data.secrets.length} secrets, ${Object.keys(data.msg).length} messages, ${data.prizes.length} prizes`);

  // ---------- bead sprites ----------
  const styles = data.styles.map(s => s[0]);
  const imgs = await page.evaluate(({ styles, R0 }) => {
    const R = window.__R, out = {};
    const png = c => c.toDataURL('image/png').split(',')[1];
    for (const st of styles) {
      R.setStyle(st);
      for (let ci = 0; ci < R.PAL.length; ci++) {
        out[`${st}_${ci}`] = png(R.sprite(ci, R0, st));
        for (const pl of ['noshadow', 'matte', 'soft']) { R.setPlaced(pl); out[`${st}_${ci}_${pl}`] = png(R.placedSprite(ci, R0)); }
      }
      // empty-spot shape (white on transparent, tinted in the app); same canvas size as a sprite, centred
      const s = Math.ceil(R0 * 2.2 + 2), c = document.createElement('canvas'); c.width = c.height = s;
      const g = c.getContext('2d'); R.shapePath(g, st, s / 2, s / 2, R0); g.fillStyle = '#fff'; g.fill();
      out[`mask_${st}`] = png(c);
    }
    R.setStyle('gloss'); R.setPlaced('noshadow');
    return out;
  }, { styles, R0: R });
  let nb = 0;
  for (const [k, b64] of Object.entries(imgs)) {
    const dir = k.startsWith('mask_') ? 'masks' : 'beads', name = k.startsWith('mask_') ? k.slice(5) : k;
    fs.writeFileSync(path.join(OUT, dir, name + '.png'), Buffer.from(b64, 'base64')); nb++;
  }
  console.log(`images: ${nb}`);

  // ---------- sounds ----------
  // in-game (raw): put/done/lift played through SFX.put/done/lift, which does not apply the per-sound trim.
  // trimmed: menu / picker / capsule previews call the sound directly, so the LOUD trim applies (same as the web game).
  const jobs = [];
  const putKeys = data.puts.map(p => p[0]), doneKeys = data.dones.map(p => p[0]);
  const liftKeys = [...data.lifts.map(p => p[0]).filter(k => k !== 'off'), ...new Set(Object.values(data.bundle).flatMap(b => b.lift ? Object.values(b.lift) : []))];
  for (const k of putKeys) for (let v = 0; v < VARIANTS; v++) {
    jobs.push({ name: `p_${k}_${v}`, call: ['raw', 'p_' + k, 0, 0] });
    jobs.push({ name: `p_${k}_low_${v}`, call: ['raw', 'p_' + k, 0, 1] });
    jobs.push({ name: `t_p_${k}_${v}`, call: ['trim', 'p_' + k, 0, v % 2] });
  }
  for (const k of doneKeys) for (let v = 0; v < 2; v++) {
    jobs.push({ name: `d_${k}_${v}`, call: ['raw', 'd_' + k, 0] });
    jobs.push({ name: `t_d_${k}_${v}`, call: ['trim', 'd_' + k, 0] });
  }
  for (const k of [...new Set(liftKeys)]) for (const n of [1, 3, 5, 8]) for (let v = 0; v < 2; v++) {
    jobs.push({ name: `l_${k}_${n}_${v}`, call: ['raw', 'l_' + k, n] });
    jobs.push({ name: `t_l_${k}_${n}_${v}`, call: ['trim', 'l_' + k, n] });
  }
  for (const k of ['ui', 'magic', 'win', 'wrong', 'drop']) for (let v = 0; v < 2; v++) jobs.push({ name: `${k}_${v}`, call: ['trim', k] });
  for (let v = 0; v < 2; v++) jobs.push({ name: `ui_kbd_${v}`, call: ['trim', 'ui'], theme: 'keyboard' });
  for (const k of ['tick', 'rattle', 'plop', 'open', 'tease']) for (let v = 0; v < 2; v++) jobs.push({ name: `gs_${k}_${v}`, call: ['gs', k] });
  for (const n of [0, 1, 2]) jobs.push({ name: `gs_tap${n}_0`, call: ['gs', 'tap', n] });
  for (const t of ['nor', 'rare', 'sp', 'leg']) for (let v = 0; v < 2; v++) jobs.push({ name: `gs_reveal_${t}_${v}`, call: ['gs', 'reveal', t] });

  const SR = 44100, sizes = {};
  for (let i = 0; i < jobs.length; i += 40) {
    const batch = jobs.slice(i, i + 40);
    const res = await page.evaluate(async ({ batch, SR }) => {
      const R = window.__R, out = [];
      for (const j of batch) {
        const oc = new OfflineAudioContext(1, Math.round(SR * 3.2), SR);
        R.useCtx(oc); if (j.theme) R.setTheme(j.theme);
        const [kind, key, ...args] = j.call;
        try {
          if (kind === 'raw') R.raw(key, ...args);
          else if (kind === 'trim') R.SFX[key](...args);
          else R.GS[key](...args);
        } catch (e) { out.push({ name: j.name, err: String(e) }); continue; }
        if (j.theme) R.setTheme('base');
        const buf = await oc.startRendering(), d = buf.getChannelData(0);
        let end = d.length; while (end > 0 && Math.abs(d[end - 1]) < 1e-4) end--;
        out.push({ name: j.name, s: Array.from(d.subarray(0, Math.min(d.length, end + 400))) });
      }
      return out;
    }, { batch, SR });
    for (const r of res) {
      if (r.err) { console.warn('sound failed', r.name, r.err); continue; }
      if (!r.s.length) { console.warn('silent sound', r.name); continue; }
      fs.writeFileSync(path.join(OUT, 'sounds', r.name + '.wav'), wav(r.s, SR)); sizes[r.name] = r.s.length;
    }
  }
  console.log(`sounds: ${Object.keys(sizes).length} / ${jobs.length}`);

  // ---------- app icon: the Android launcher icon flattened on the game's pink (iOS icons have no transparency) ----------
  const icon = fs.readFileSync(path.join(ROOT, 'assets/icon-only.png')).toString('base64');
  const flat = await page.evaluate(async b64 => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
    g.fillStyle = '#ffe1ec'; g.fillRect(0, 0, 1024, 1024); g.drawImage(im, 0, 0, 1024, 1024);
    return c.toDataURL('image/png').split(',')[1];
  }, icon);
  fs.writeFileSync(path.join(ICON, 'icon-1024.png'), Buffer.from(flat, 'base64'));
  fs.writeFileSync(path.join(ICON, 'Contents.json'), JSON.stringify({ images: [{ filename: 'icon-1024.png', idiom: 'universal', platform: 'ios', size: '1024x1024' }], info: { author: 'xcode', version: 1 } }, null, 2));

  await browser.close();
  fs.unlinkSync(tmp);
})().catch(e => { console.error(e); process.exit(1); });
