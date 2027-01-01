/* Cleeze game, part 4 of 11: js/state.js. All parts share one scope and run in order (see index.html). */
/* ---------- state ---------- */
let shines=[]; // finished colours that glow once: {c, t0}
let S=null,lv=1,done=0,anims=new Map(),busy=0,hintUntil=0,lastOk=0,combo=0;
let stash=null; // the level-mode board kept aside while playing a photo board
let past=[]; // 놓친·전설·사진 도안 left halfway, newest first, kept aside while playing anything else (user 12-31, 01-02). The board in play (S) is never in here
(()=>{try{if(localStorage.getItem('cleeze.wipe')!=='1'){Object.keys(localStorage).filter(k=>k.startsWith('cleeze')||k.startsWith('bizkongkong')).forEach(k=>localStorage.removeItem(k));localStorage.setItem('cleeze.wipe','1')}}catch(e){}})(); // one-time full reset to a fresh install (user 12-15)
/* the bear friend became a mouse (user 12-23): whoever drew the bear keeps a friend */
/* also: 비즈 소용돌이 (v1.0.75 only) was taken out (user 12-31). Whoever pulled it gets the 50 clovers back; callers set gems before owned */
const frSwap=a=>{if(a.includes('fx:swirl')){a=a.filter(k=>k!=='fx:swirl');gems+=50}return[...new Set(a.map(k=>k==='fr:bear'?'fr:mouse':k))]};
function save(){if(dealing)return;try{localStorage.setItem(KEY,JSON.stringify({pv:PV,S,lv,done,muted,style,stash,past,sndLift,sndPut,sndDone,gems,owned,theme,shelf,wall,effect,placedLook,hf:heldFloat,cleared,cst:clearedSt,vs:VS,vb:VB,vc:VC,seaNew:!seaOld,glassNew:!glassOld,sm:sndMem,pvb:PVB,np:PICS.length,lmv:LMV}))}catch(e){}}
let savedPvb=PVB,savedNp=0,savedLmv=0;
function load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o){savedPvb=o.pvb|0;savedNp=o.np|0;savedLmv=o.lmv|0;if(o.vc&&typeof o.vc==='object')VC={...VC,...o.vc};seaOld=!o.seaNew;glassOld=!o.glassNew;heldFloat=!!o.hf;if(o.sm&&typeof o.sm==='object')sndMem=o.sm;if(typeof o.vs==='number')VS=Math.min(1,Math.max(0,o.vs));if(typeof o.vb==='number')VB=Math.min(1,Math.max(0,o.vb))}if(o&&o.S&&o.S.tgt&&o.pv!==PV){ // level list was rebuilt: start levels again from 1, keep gems, prizes and settings
    gems=o.gems|0;owned=Array.isArray(o.owned)?frSwap(o.owned):[];done=o.done||0;muted=!!o.muted;if(STYLES.some(x=>x[0]===o.style))style=o.style;if(typeof o.theme==='string')theme=o.theme;if(typeof o.shelf==='string')shelf=o.shelf;if(typeof o.wall==='string'&&WALLS.some(x=>x[0]===o.wall))wall=o.wall;if(PLACED.some(x=>x[0]===o.placedLook))placedLook=o.placedLook;if(typeof o.effect==='string')effect=o.effect==='swirl'?'base':o.effect;if(PUTS.some(x=>x[0]===o.sndPut))sndPut=o.sndPut;if(LIFTS.some(x=>x[0]===o.sndLift))sndLift=o.sndLift;if(DONES.some(x=>x[0]===o.sndDone))sndDone=o.sndDone;
    lv=1;cleared=[];clearedSt={};stash=null;S=null;return false}
  if(o&&o.S&&o.S.tgt){S=o.S;lv=o.lv||1;done=o.done||0;muted=!!o.muted;stash=o.stash&&o.stash.tgt?o.stash:null;past=(Array.isArray(o.past)?o.past:[o.past]).filter(x=>x&&x.tgt&&x.photo);if(S.daily){S=stash;stash=null} /* 일일도전 was taken out (user 12-31) */if(STYLES.some(x=>x[0]===o.style))style=o.style;gems=o.gems|0;owned=Array.isArray(o.owned)?frSwap(o.owned):[];if(typeof o.theme==='string')theme=o.theme;if(typeof o.shelf==='string')shelf=o.shelf;if(typeof o.wall==='string'&&WALLS.some(x=>x[0]===o.wall))wall=o.wall;clearedSt=o.cst&&typeof o.cst==='object'?o.cst:{};cleared=Array.isArray(o.cleared)?o.cleared:Array.from({length:Math.max(0,(o.lv||1)-1)},(_,k)=>k+1);if(PLACED.some(x=>x[0]===o.placedLook))placedLook=o.placedLook;if(typeof o.effect==='string')effect=o.effect==='swirl'?'base':o.effect;if(PUTS.some(x=>x[0]===o.sndPut))sndPut=o.sndPut;if(LIFTS.some(x=>x[0]===o.sndLift))sndLift=o.sndLift;if(DONES.some(x=>x[0]===o.sndDone))sndDone=o.sndDone;return true}}catch(e){}return false}
const wrong=i=>S.cur[i]>=0&&S.cur[i]!==S.tgt[i];
/* ---------- save code: move progress to another phone without a server ----------
   "CLZ1-" + base64(JSON) + "-" + 4-letter checksum. Holds level, cleared levels, gems, prizes and settings (not the board in play). */
const ckSum=t=>{let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return h.toString(36).slice(-4).padStart(4,'0')};
const ranges=a=>{const s=[...new Set(a)].sort((x,y)=>x-y),o=[];for(const n of s){const L=o[o.length-1];if(L&&L[1]===n-1)L[1]=n;else o.push([n,n])}return o.map(([a,b])=>a===b?a:a+'~'+b).join(',')};
const unranges=t=>(t||'').split(',').filter(Boolean).flatMap(p=>{const[a,b]=p.split('~').map(Number);return b?Array.from({length:b-a+1},(_,k)=>a+k):[a]}).filter(n=>n>0);
function makeCode(){const o={v:1,c:ranges(cleared),lv,done,gems,owned,style,sndLift,sndPut,sndDone,theme,shelf,wall,effect,placedLook,hf:heldFloat,sc:Object.fromEntries(Object.entries(clearedSt).filter(([k])=>k[0]==='s')),vs:VS,vb:VB,vc:VC,seaNew:!seaOld,glassNew:!glassOld,sm:sndMem,pvb:PVB,np:PICS.length,lmv:LMV};const b=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));return'CLZ1-'+b+'-'+ckSum(b)}
function readCode(t){const m=/CLZ1-([A-Za-z0-9+/=]+)-([0-9a-z]{4})/.exec((t||'').replace(/\s+/g,''));if(!m||ckSum(m[1])!==m[2])return null;
  try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0))));return o&&o.v===1?o:null}catch(e){return null}}
function applyCode(o){if(o.vc&&typeof o.vc==='object')VC={...VC,...o.vc};seaOld=!o.seaNew;glassOld=!o.glassNew;if('hf'in o)heldFloat=!!o.hf;if(o.sc&&typeof o.sc==='object')clearedSt={...Object.fromEntries(Object.entries(clearedSt).filter(([k])=>k[0]!=='s')),...o.sc}; /* legendary pictures finished (bug 01-01: forgotten, so they paid again) */if(o.sm&&typeof o.sm==='object')sndMem=o.sm;lv=Math.max(1,o.lv|0);done=o.done|0;gems=Math.max(0,o.gems|0);owned=Array.isArray(o.owned)?frSwap(o.owned.filter(k=>typeof k==='string')):[];cleared=unranges(o.c);
  if(STYLES.some(x=>x[0]===o.style))style=o.style;if(PUTS.some(x=>x[0]===o.sndPut))sndPut=o.sndPut;if(LIFTS.some(x=>x[0]===o.sndLift))sndLift=o.sndLift;if(DONES.some(x=>x[0]===o.sndDone))sndDone=o.sndDone;
  if(typeof o.theme==='string')theme=o.theme;if(typeof o.shelf==='string')shelf=o.shelf;if(typeof o.wall==='string'&&WALLS.some(x=>x[0]===o.wall))wall=o.wall;if(typeof o.effect==='string')effect=o.effect==='swirl'?'base':o.effect;if(PLACED.some(x=>x[0]===o.placedLook))placedLook=o.placedLook;if(typeof o.vs==='number')VS=Math.min(1,Math.max(0,o.vs));if(typeof o.vb==='number')VB=Math.min(1,Math.max(0,o.vb));
  stash=null;past=[];S=null;migrateLv(o.pvb|0,o.np|0);lmFix(o.lmv);applyTheme();startClass();renderGems();renderStyles()}
const leftCount=()=>S.cur.reduce((a,c,i)=>a+(c!==S.tgt[i]),0);
const colorDone=c=>S.tgt.every((t,i)=>t!==c||S.cur[i]===c);
/* boards are dealt in a background worker so big boards no longer freeze the screen (review 12-21).
   extra = fields put on the new board (photo/secret/back), after = runs once it is on screen.
   While dealing, taps on the old board are ignored and nothing is saved, so closing the app then keeps the old save. */
let dealW,dealSeq=0,dealing=false,dealT=0;
function dealWorker(){if(dealW!==undefined)return dealW;try{const src=`const BASE=${BASE};const rnd=${rnd};const pick=${pick};${shuffle};${makeLevel};onmessage=e=>{const{id,P,f}=e.data;postMessage({id,L:makeLevel(P,f)})}`;
  dealW=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){dealW=null}return dealW}
function startLevel(P,frac,extra,after){fxClear();sel=null;autoNext=false;const id=++dealSeq;
  const go=L=>{if(id!==dealSeq)return;dealing=false;clearTimeout(dealT);$('dealTag').hidden=true;view.z=1;view.x=view.y=0;S=L;if(extra)Object.assign(S,extra);S.total=leftCount();S.awarded=[...new Set(S.tgt)].filter(c=>c>=0&&colorDone(c));anims.clear();trayVis.clear();busy=0;save();renderAll();if(after)after()};
  const pre=dealOf(P);if(pre){go(pre);return} /* built-in pictures start from their checked, pre-dealt layout (user 12-21) */
  const w=S?dealWorker():null; /* very first board (no S yet) is dealt right away: tutorial boards are tiny */
  if(!w){go(makeLevel(P,frac));return}
  dealing=true;renderTray();clearTimeout(dealT);dealT=setTimeout(()=>{if(dealing)$('dealTag').hidden=false},200);
  const P2={w:P.w,h:P.h,cells:P.cells,name:P.name,cyc:P.cyc,pa:P.pa};
  const onMsg=e=>{if(e.data.id!==id)return;w.removeEventListener('message',onMsg);w.removeEventListener('error',onErr);go(e.data.L)};
  const onErr=()=>{w.removeEventListener('message',onMsg);w.removeEventListener('error',onErr);dealW=null;go(makeLevel(P,frac))}; /* worker broke: deal here instead */
  w.addEventListener('message',onMsg);w.addEventListener('error',onErr);w.postMessage({id,P:P2,f:frac})}
// Starts the class at lv. After the last class the pictures no longer start over (user 12-24): the finished last board stays,
// and when an update adds classes the player goes on at the first new one.
const allDone=()=>lv>=PICS.length&&!!S&&!S.photo&&!!S.finished;
function startClass(after){const N=PICS.length;while(lv<=N&&cleared.includes(lv))lv++;
  if(lv<=N){startLevel(builtin(),fracFor(lv),null,after);return}
  lv=N;const P=builtin();startLevel(P,5,{cur:P.cells.slice(),finished:true},()=>{S.total=P.cells.filter(c=>c>=0).length;save();renderAll();if(after)after()})}
function builtin(){const P=PICS[(lv-1)%PICS.length]();P.name=`클래스 ${lv} · ${P.name}`;return P}
// clump size jumps around level to level (1 = small fiddly clumps, 10 = big easy ones).
// Hard pictures (outlined ones, marked hd in patterns/hard.txt) always get small clumps.
// difficulty (user 12-15): frac 10 = big easy clumps, no colour-cycle trick ... 1 = small mixed bits. Levels 1-10 are tutorial pictures that step
// from 10 down to 6; after that random: 35% easy (8-10), 50% medium (4-7), 15% hard (2-3). Frac 1 is no longer used (too fiddly).
// outlined (hd) pictures stay hard. frac is rolled when a level starts; the started board is saved, so reloading keeps it.
const fracFor=l=>{if(l<=10)return 10-Math.floor((l-1)/2);const P=window.CLEEZE_PATTERNS||[],p=P.length?P[(l-1)%P.length]:null,r=Math.random();if(p&&p.hd)return 2+(r<.5);return r<.35?8+Math.floor(Math.random()*3):r<.85?4+Math.floor(Math.random()*4):2+(Math.random()<.5)};

