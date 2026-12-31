// 일일도전 도안 (12-31): 하루 하나, 2027-01-01 ~ 12-31. d(name, msg, w, h, draw)
const K = require('../more/kit');
const FILES = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8'];
module.exports = FILES.flatMap(f => { const L = []; let m; try { m = require('./' + f); } catch (e) { if (e.code === 'MODULE_NOT_FOUND' && e.message.includes('./' + f)) return L; throw e; } m((name, msg, w, h, fn) => L.push({ name, msg, w, h, f: fn, file: f }), K); return L; });
