// 도안 2000개 채우기 (사용자 12-28 "2천개까지"): new pictures in stages, each stage added at the end (regular files)
// and as a new pastel batch, so old saves never move. Every design file calls
//   d(name, msg, w, h, f, opt)   opt: { bg: 'stripe'|..., pa: 1 (pastel), A: 1 (never a background) }
// kind: 'o' object (A or B), 'd' character (22x26 chibi), 'c' big scene (32x32)
const K = require('./kit');
const STAGES = [
  { files: [['o', './s1o1'], ['o', './s1o2'], ['o', './s1o3'], ['o', './s1o4'], ['d', './s1d'], ['c', './s1c']] },
  { files: [['o', './s2o1'], ['o', './s2o2'], ['o', './s2o3'], ['o', './s2o4'], ['o', './s2o5'], ['d', './s2d'], ['c', './s2c']] },
  { files: [['o', './s3o1'], ['o', './s3o2'], ['o', './s3o3'], ['o', './s3o4'], ['o', './s3o5'], ['o', './s3o6'], ['o', './s3o7'], ['o', './s3o8'], ['d', './s3d'], ['c', './s3c']] },
  { files: [['o', './s4o1'], ['o', './s4o2'], ['o', './s4o3'], ['o', './s4o4'], ['d', './s4d'], ['c', './s4c']] },
];
function load(stageNo) {
  const L = [];
  STAGES.slice(0, stageNo).forEach((st, si) => st.files.forEach(([kind, f]) => {
    try { require(f); } catch (e) { if (e.code === 'MODULE_NOT_FOUND' && e.message.includes(f.slice(2))) return; throw e; }
    require(f)((name, msg, w, h, fn, opt = {}) => L.push({ kind, name, msg, w, h, f: fn, opt, stage: si + 1 }), K);
  }));
  return L;
}
module.exports = { STAGES, load };
