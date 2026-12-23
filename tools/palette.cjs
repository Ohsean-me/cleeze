// The 21 colours used inside the picture files (patterns/*.png), as '#rrggbb', in bead colour order.
// These are only a code for "which bead": they stay fixed even when the game's bead colours change
// (PAL in www/js/data.js), otherwise old pictures would be read as different beads.
const PAL = ['#fbfaf7', '#fff0c2', '#ffd23f', '#ff9a3c', '#ee4545', '#ffa8c0', '#ff5f9c', '#c8a8ff', '#8757d6', '#8fd4ff', '#3b7ddd', '#283a7a', '#8ce8c6', '#4bbd68', '#2b7a4b', '#e9c59c', '#98613d', '#b6b6c0', '#5d5f70', '#24242c', '#a8283d'];
// a new bead colour must be added in both places
const fs = require('node:fs');
const path = require('node:path');
const m = /const PAL=(\[\[[^;]*?\]\]);/.exec(fs.readFileSync(path.join(__dirname, '..', 'www', 'js', 'data.js'), 'utf8'));
if (!m || JSON.parse(m[1].replace(/'/g, '"')).length !== PAL.length) throw new Error('palette.cjs: the number of colours differs from PAL in www/js/data.js');
module.exports = { PAL };
