// The one bead palette: read straight from the game (www/index.html, `const PAL=[['흰색','#fbfaf7'],...]`),
// so the picture tools and the game can never drift apart. Returns the 21 base colours as '#rrggbb'.
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'www', 'index.html'), 'utf8');
const m = /const PAL=(\[\[[^;]*?\]\]);/.exec(src);
if (!m) throw new Error('palette.cjs: could not find "const PAL=[[...]]" in www/index.html');
const PAL = JSON.parse(m[1].replace(/'/g, '"')).map(([, hex]) => hex);
if (PAL.length !== 21 || !PAL.every(h => /^#[0-9a-f]{6}$/i.test(h))) throw new Error('palette.cjs: unexpected palette ' + JSON.stringify(PAL));
module.exports = { PAL };
