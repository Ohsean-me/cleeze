/* Cleeze game, part 7 of 11: js/play.js. All parts share one scope and run in order (see index.html). */
/* ---------- tray render ---------- */
// trayVis: slots whose bead is still on its way. 'ghost' = bead hasn't left yet (still shown, lifted); 'pend' = bead hasn't arrived yet (slot still looks empty)
const trayVis=new Map();
function slotView(k){const c=S.tray[k],v=trayVis.get(k),now=performance.now();if(v&&now>=v.until){trayVis.delete(k)}else if(v){return v.kind==='ghost'?{c:v.c,up:1}:{c:-1}}return{c,up:c>=0&&sel&&sel.src==='tray'&&sel.idx.includes(k)}}
function updSlot(k,arr){const e=trayEl.querySelector(`[data-k="${k}"]`);if(!e)return;const v=slotView(k);const again=arr&&e.classList.contains('in');e.className='s'+(v.c>=0?' b':'')+(v.up?' up':'');if(v.c>=0)e.style.setProperty('--img',beadVar(v.c));else e.style.removeProperty('--img');if(arr&&v.c>=0){if(again)void e.offsetWidth;e.classList.add('in')}}
function boardBusy(){const now=performance.now();for(const a of anims.values())if(a.type==='pop'&&now<a.t0+(isKC(style)?240:120))return true;return false}
function trayBusy(){const now=performance.now();for(const v of trayVis.values())if(now<v.until)return true;return false}
function renderTray(arrive){
  const tg=$('selTag');if(sel&&sel.idx.length){const txt=`${PAL[sel.color][0]} ${sel.idx.length}개`,chg=tg.hidden||tg.lastChild.textContent!==txt;tg.hidden=false;tg.firstChild.style.setProperty('--img',beadVar(sel.color));tg.lastChild.textContent=txt;if(chg)bounce(tg)}else tg.hidden=true;
  trayEl.dataset.st=style;trayEl.classList.add('hole');const hu=`url(${holeURL()})`;if(trayEl._hole!==hu){trayEl._hole=hu;trayEl.style.setProperty('--hole',hu)}
  // only the spots that changed are rebuilt; a lifted or arriving bead always gets a fresh element so its little jump starts over
  const n=Math.max(MAX,S.tray.length);while(trayEl.children.length>n)trayEl.lastChild.remove();
  for(let k=0;k<n;k++){let e=trayEl.children[k];const on=k<S.tray.length,v=on?slotView(k):{c:-1},cls=on?'s'+(v.c>=0?' b':'')+(arrive&&arrive.has(k)?' in':'')+(v.up?' up':''):'s x';
    if(!e||/ (in|up)\b/.test(cls)||e.classList.contains('up')){const d=document.createElement('div');if(e)e.replaceWith(d);else trayEl.appendChild(d);e=d}
    if(e.className!==cls)e.className=cls;if(on){if(e.dataset.k!==''+k)e.dataset.k=k}else if(e.dataset.k!=null)delete e.dataset.k;
    const im=v.c>=0?beadVar(v.c):'';if(e.style.getPropertyValue('--img')!==im){if(im)e.style.setProperty('--img',im);else e.style.removeProperty('--img')}}
  const used=S.tray.filter(c=>c>=0).length;$('trayInfo').textContent=`${used}/${S.tray.length}칸`;
  $('bPlus').disabled=S.tray.length>=MAX;$('bPlus').textContent=S.tray.length>=MAX?'최대 6줄':adsOn()?'선반 늘리기':'애교로 +칸';
}
function bounce(el){if(!el)return;el.classList.remove('boing');void el.offsetWidth;el.classList.add('boing')}
function renderStat(){let n=0,ok=0;for(let i=0;i<S.tgt.length;i++)if(S.tgt[i]>=0){n++;if(S.cur[i]===S.tgt[i])ok++}const t=`${ok}/${n}`,e=$('sLeft'); /* placed right / all beads (user 12-18) */$('sName').textContent=S.name;if(e.textContent!==t){e.textContent=t;bounce(e)}}
function renderAll(){renderVol();if($("winPanel"))renderWin();renderTray();renderStat();drawBoard();kick();$('bMute').setAttribute('aria-pressed',!muted);$('bMute').querySelector('em').textContent=muted?'OFF':'ON';$('bFloat').setAttribute('aria-pressed',heldFloat);$('bFloat').querySelector('em').textContent=heldFloat?'ON':'OFF'}
let tT;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('show'),2200)}

/* ---------- flying beads ---------- */
function cellRect(i){const rc=flyRc||cv.getBoundingClientRect(),c=baseC*view.z;return{x:rc.left+view.x+(i%S.w)*c+c*.05,y:rc.top+view.y+(i/S.w|0)*c+c*.05,s:c*.9}}
function slotRect(k){const e=trayEl.querySelector(`[data-k="${k}"]`);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left,y:r.top,s:r.width}}
// flying bead: both ends are looked up every frame, so panning/zooming mid-flight keeps it heading to the right spot.
// All beads in the air share one frame loop: first read every position, then move them all, so the page is measured only once per frame.
const flying=new Set(),flyPool=[];let flyRc=null,flyOn=false;
function flyStep(){flyRc=cv.getBoundingClientRect();const now=performance.now(),mv=[];
  for(const f of flying){const t=Math.min(1,(now-f.t0)/320),e=t<.5?2*t*t:1-(-2*t+2)**2/2,a=f.get(f.A)||f.a0,b=f.get(f.B);mv.push([f,b&&t<1,b&&[a.x+(b.x-a.x)*e,a.y+(b.y-a.y)*e,a.s+(b.s-a.s)*e]])}
  flyRc=null;
  for(const[f,on,m]of mv){if(on){f.d.style.transform=`translate(${m[0]}px,${m[1]}px) scale(${m[2]/f.s})`;f.d.style.visibility=''}else{f.d.style.visibility='hidden';flying.delete(f);if(flyPool.length<40)flyPool.push(f.d);else f.d.remove()}}
  if(flying.size)requestAnimationFrame(flyStep);else{flyOn=false;clearTimeout(flyStep.t);flyStep.t=setTimeout(()=>{if(!flying.size)flyPool.splice(0).forEach(d=>d.remove())},4000)}}
function fly(color,A,B,delay){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const get=v=>typeof v==='function'?v():v;
  setTimeout(()=>{const a0=get(A);if(!a0)return;const b0=get(B);if(!b0)return;let d=flyPool.pop();if(!d){d=document.createElement('i');d.className='fly';document.body.appendChild(d)}
    const s=Math.max(a0.s,b0.s);d.style.setProperty('--img',beadVar(color));d.style.width=d.style.height=s+'px';d.style.visibility='hidden';
    flying.add({d,A,B,a0,s,get,t0:performance.now()});if(!flyOn){flyOn=true;flyStep()}},delay)}

/* ---------- core loop ---------- */
// 1) tap a bead on the board: it and every connected bead of the same colour (diagonals too) float up.
// 2) then tap the shelf to park them, or tap an empty spot whose background colour matches to drop them in.
// Shelf beads work the same way: tap one to lift all of that colour, then tap a matching empty spot.
const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]; // diagonals count as connected
let sel=null,autoNext=false; // {src:'board'|'tray', idx:[cells or slots], color}
function region(i,ok){const out=[],seen=new Set([i]),q=[i];while(q.length){const p=q.shift();out.push(p);const x=p%S.w,y=p/S.w|0;for(const[a,b]of NB){const X=x+a,Y=y+b;if(X<0||Y<0||X>=S.w||Y>=S.h)continue;const j=Y*S.w+X;if(!seen.has(j)&&ok(j)){seen.add(j);q.push(j)}}}return out}
function deselect(){sel=null;renderTray();kick()}
function tap(i){
  if(peek||dealing)return; // taps are allowed while beads are still flying
  if(S.tgt[i]<0)return; // outside the picture's shape
  const have=S.cur[i];
  if(have>=0){
    if(!wrong(i)){anims.set(i,{type:'wob',t0:performance.now(),d:240});kick();return}
    if(sel&&sel.src==='board'&&sel.idx.includes(i)){deselect();return}
    sel={src:'board',color:have,t0:performance.now(),idx:region(i,j=>S.cur[j]===have&&wrong(j))};SFX.lift(sel.idx.length);renderTray();kick();return}
  // empty spot
  if(!sel){anims.set(i,{type:'shake',t0:performance.now(),d:320});kick();toast(`여긴 ${PAL[S.tgt[i]][0]} 비즈 자리야`);return}
  if(S.tgt[i]!==sel.color){anims.set(i,{type:'shake',t0:performance.now(),d:320});kick();toast(`여긴 ${PAL[S.tgt[i]][0]} 자리야`);return}
  // fill the tapped spot and the connected empty spots of the same colour, nearest first
  const holes=region(i,j=>S.cur[j]<0&&S.tgt[j]===sel.color),n=Math.min(holes.length,sel.idx.length),now=performance.now();
  combo=now-lastOk<1600?Math.min(combo+2,8):0;lastOk=now;
  const src=sel.idx.splice(0,n),gap=stepMs(n);putDuck(n,gap);
  holes.slice(0,n).forEach((p,k)=>{const sk=src[k],from=sel.src==='board'?()=>cellRect(sk):slotRect(sk),dl=k*gap;fly(sel.color,from,()=>cellRect(p),dl);
    if(sel.src==='board'){S.cur[sk]=-1;if(dl>0)anims.set(sk,{type:'ghost',c:sel.color,t0:now,d:dl})}else{S.tray[sk]=-1;if(dl>0)trayVis.set(sk,{kind:'ghost',c:sel.color,until:now+dl});setTimeout(()=>updSlot(sk),dl)}S.cur[p]=sel.color;anims.set(p,{type:'pop',t0:now+dl+300,d:famOf(style)==='pud'?950:300});SFX.put((dl+320)/1000)});PUTD=1;
  if(!sel.idx.length){autoNext=sel.src==='tray';sel=null} // a shelf colour used up: pick the next shelf colour once the beads land (user 12-15)
  finish(n*gap+340);
}
const stepMs=n=>Math.max(60,Math.min(90,1800/n)); // far enough apart that every bead gets its own 뾱
function toTray(){
  if(!sel||sel.src!=='board')return;
  const free=[];S.tray.forEach((c,k)=>{if(c<0)free.push(k)});
  if(!free.length){trayEl.classList.remove('shake');void trayEl.offsetWidth;trayEl.classList.add('shake');toast(`선반이 꽉 찼어! ${adsOn()?'애교나 광고':'애교'}로 칸을 늘려봐`);return}
  const n=Math.min(free.length,sel.idx.length),src=sel.idx.splice(0,n),arrive=new Set(),now=performance.now(),gap=stepMs(n);
  src.forEach((p,k)=>{const dl=k*gap;const fk=free[k];fly(sel.color,()=>cellRect(p),slotRect(fk),dl);S.tray[fk]=sel.color;S.cur[p]=-1;arrive.add(fk);if(dl>0)anims.set(p,{type:'ghost',c:sel.color,t0:now,d:dl});trayVis.set(fk,{kind:'pend',until:now+dl+320});setTimeout(()=>updSlot(fk,1),dl+320)});
  putDuck(n,gap);for(let k=0;k<n;k++)SFX.put((k*gap+320)/1000,1);PUTD=1;
  if(sel.idx.length)toast(`선반 자리가 모자라서 ${n}개만 올렸어`);else sel=null;
  busy=1;save();renderStat();kick();
  const B=S;setTimeout(()=>{if(S!==B)return;busy=0;renderTray();kick();if(stuck())toast(`막혔어! ${adsOn()?'애교나 광고':'애교'}로 선반을 늘려봐`)},n*gap+360);
}
// shelf beads always sit packed from the top-left, no gaps
function compact(){trayVis.clear();const b=S.tray.filter(c=>c>=0);S.tray=S.tray.map((_,k)=>k<b.length?b[k]:-1);if(sel&&sel.src==='tray'){const n=sel.idx.length;sel.idx=S.tray.map((c,k)=>c===sel.color?k:-1).filter(k=>k>=0).slice(0,n);if(!sel.idx.length)sel=null}}
function finish(ms){
  busy=1;save();renderStat();kick();
  // wait until every bead in flight has visibly landed before judging finished colours / the win
  const B=S,settle=()=>{if(S!==B)return; /* left this board meanwhile: resumeBoard() settles it on return (01-01) */if(trayBusy()||boardBusy())return setTimeout(settle,80);busy=0;compact();save();const gained=checkColors();if(autoNext){autoNext=false;const c=S.tray.find(c=>c>=0);if(!sel&&c!=null&&leftCount()){sel={src:'tray',color:c,idx:S.tray.map((t,k)=>t===c?k:-1).filter(k=>k>=0)};SFX.lift(sel.idx.length)}}renderTray(gained);renderStat();kick();if(!leftCount())setTimeout(win,300);else if(stuck())toast(`막혔어! ${adsOn()?'애교나 광고':'애교'}로 선반을 늘려봐`)};setTimeout(settle,ms);
}
trayEl.addEventListener('click',e=>{
  if(!S||dealing)return;ac();
  const el=e.target.closest('.s.b');
  if(sel&&sel.src==='board'&&!el){toTray();return}if(!el)return; // board beads picked: an empty shelf spot stores them, a shelf bead switches the pick to that shelf colour (user 12-15)
 const c=S.tray[+el.dataset.k];if(c<0)return;
  if(sel&&sel.src==='tray'&&sel.color===c){deselect();return}
  sel={src:'tray',color:c,idx:S.tray.map((t,k)=>t===c?k:-1).filter(k=>k>=0)};SFX.lift(sel.idx.length);renderTray();kick();
});
/* a board kept aside comes back. It may have been left while its last beads were still flying, so judge finished colours / the win here too (bug 01-01: a full board never finished) */
function resumeBoard(){busy=0;compact();const g=checkColors();save();renderAll();if(g.size)renderTray(g);if(!S.finished&&!leftCount())setTimeout(win,300)}
function addSlots(n){const st=S.tray.length,add=Math.max(0,Math.min(n,MAX-st));for(let k=0;k<add;k++)S.tray.push(-1);return new Set(Array.from({length:add},(_,k)=>st+k))}
function checkColors(){let got=new Set();for(const c of new Set(S.tgt)){if(c<0||S.awarded.includes(c)||!colorDone(c))continue;S.awarded.push(c);const a=addSlots(6);a.forEach(k=>got.add(k));shines.push({c,t0:performance.now()});SFX.done();kick()}if(got.size)save();return got}
function stuck(){if(S.tray.includes(-1))return false;const need=new Set();S.cur.forEach((c,i)=>{if(c<0&&S.tgt[i]>=0)need.add(S.tgt[i])});if(S.tray.some(c=>need.has(c)))return false;for(let i=0;i<S.cur.length;i++)if(wrong(i)&&need.has(S.cur[i]))return false;return true}

// zoom & pan inside the board only (page never scrolls): pinch / two fingers, mouse wheel, or the zoom button.
// One finger: tap = play, drag (when zoomed) = pan.
const view={z:1,x:0,y:0};
function clampView(){if(!S)return;const W=cv.clientWidth,H=cv.clientHeight;view.z=Math.min(4,Math.max(1,view.z));const bw=baseC*S.w*view.z,bh=baseC*S.h*view.z;
  view.x=bw<=W?(W-bw)/2:Math.min(0,Math.max(W-bw,view.x));view.y=bh<=H?(H-bh)/2:Math.min(0,Math.max(H-bh,view.y))}
function zoomAt(z,px,py){const k=z/view.z;view.x=px-(px-view.x)*k;view.y=py-(py-view.y)*k;view.z=z;clampView();drawBoard();$('bZoom').textContent=view.z>1.05?'축소':'확대'}
const ptrs=new Map();let gest=null;
cv.addEventListener('pointerdown',e=>{if(!S)return;ac();try{cv.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1)gest={type:'tap',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y};
  else if(ptrs.size===2){const[a,b]=[...ptrs.values()],rc=cv.getBoundingClientRect();gest={type:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,z0:view.z,mx:(a.x+b.x)/2-rc.left,my:(a.y+b.y)/2-rc.top,vx:view.x,vy:view.y}}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId)||!gest)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(gest.type==='pinch'&&ptrs.size>=2){const[a,b]=[...ptrs.values()],rc=cv.getBoundingClientRect(),d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2-rc.left,my=(a.y+b.y)/2-rc.top,z=Math.min(4,Math.max(1,gest.z0*d/gest.d0)),k=z/gest.z0;
    view.z=z;view.x=mx-(gest.mx-gest.vx)*k;view.y=my-(gest.my-gest.vy)*k;clampView();drawBoard();$('bZoom').textContent=view.z>1.05?'축소':'확대';return}
  if(gest.type==='tap'&&view.z>1.01&&Math.hypot(e.clientX-gest.sx,e.clientY-gest.sy)>10)gest.type='pan';
  if(gest.type==='pan'){view.x=gest.vx+e.clientX-gest.sx;view.y=gest.vy+e.clientY-gest.sy;clampView();drawBoard()}});
function ptrEnd(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
  if(gest&&gest.type==='tap'&&e.type==='pointerup'&&Math.hypot(e.clientX-gest.sx,e.clientY-gest.sy)<=10)playAt(gest.sx,gest.sy);
  if(!ptrs.size)gest=null;else if(gest&&gest.type==='pinch')gest={type:'pan-lock'}}
cv.addEventListener('pointerup',ptrEnd);cv.addEventListener('pointercancel',ptrEnd);
cv.addEventListener('wheel',e=>{if(!S)return;e.preventDefault();const rc=cv.getBoundingClientRect();zoomAt(Math.min(4,Math.max(1,view.z*(e.deltaY<0?1.15:1/1.15))),e.clientX-rc.left,e.clientY-rc.top)},{passive:false});
$('bZoom').onclick=()=>{SFX.ui();const W=cv.clientWidth,H=cv.clientHeight;zoomAt(view.z>1.05?1:2.2,W/2,H/2)};
// forgiving touch: with beads lifted, a tap that lands next to a matching empty spot still counts
// finger-friendly taps (user 12-16): a tap that lands on a bead already in place (or an empty/void spot it can't use)
// goes to the nearest bead or hole that can actually be used, within about a fingertip. Small cells on big boards get a bigger reach.
function playAt(clientX,clientY){const rc=cv.getBoundingClientRect(),c=baseC*view.z,fx=(clientX-rc.left-view.x)/c,fy=(clientY-rc.top-view.y)/c,x=Math.floor(fx),y=Math.floor(fy);
  if(x<-1||y<-1||x>S.w||y>S.h)return;
  const inb=(X,Y)=>X>=0&&Y>=0&&X<S.w&&Y<S.h,hole=j=>sel&&S.cur[j]<0&&S.tgt[j]===sel.color,stray=j=>S.cur[j]>=0&&wrong(j)&&!(sel&&S.cur[j]===sel.color);
  const useful=j=>S.tgt[j]>=0&&(hole(j)||stray(j)||(sel&&sel.src==='board'&&sel.idx.includes(j)));
  if(inb(x,y)&&useful(y*S.w+x)){tap(y*S.w+x);return}
  const R=Math.max(1.1,28/c);let best=-1,bd=1e9;
  for(let Y=Math.floor(fy-R);Y<=Math.floor(fy+R);Y++)for(let X=Math.floor(fx-R);X<=Math.floor(fx+R);X++){if(!inb(X,Y))continue;const j=Y*S.w+X;if(!useful(j))continue;
    const d=Math.hypot(X+.5-fx,Y+.5-fy)-(hole(j)?.15:0); // with a bead in hand, a matching hole wins a near tie
    if(d<=R&&d<bd){bd=d;best=j}}
  if(best>=0){tap(best);return}
  if(!inb(x,y))return;tap(y*S.w+x)}

// one line per picture when it's done (patterns/messages.txt -> patterns.js); some point at other pictures (편지 봉투 -> 우체통 ...)
const WINMSG=window.CLEEZE_MSG||{};
function zoomHome(ms=650){const z0=view.z,x0=view.x,y0=view.y;if(z0<=1.01)return;const t0=performance.now(),W=cv.clientWidth,H=cv.clientHeight;view.z=1;view.x=view.y=0;clampView();const x1=view.x,y1=view.y;
  const st=()=>{const t=Math.min(1,(performance.now()-t0)/ms),e=1-(1-t)**3;view.z=z0+(1-z0)*e;view.x=x0+(x1-x0)*e;view.y=y0+(y1-y0)*e;drawBoard();if(t<1)requestAnimationFrame(st);else{clampView();drawBoard();$('bZoom').textContent='확대'}};st()}
function win(){
  if(!S||S.finished||leftCount())return;S.finished=true;zoomHome(); // the finished picture comes back to full size (user 12-15)
 confetti();done++;adCount();
  const first=S.back?!cleared.includes(S.back):S.photo||!cleared.includes(lv); /* clovers only for the first clear of a class (review 12-21: replaying a tiny class farmed clovers); my-photo boards always pay 10 (user 12-21) */
  if(S.photo&&!S.secret&&!S.back)addToCollection();
  if(S.back){if(!cleared.includes(S.back))cleared.push(S.back);clearedSt[S.back]=style} // every finished photo board is kept in the collection
  // every finished board pays 10 gems; a legendary (secret) picture pays 100 only the first time, nothing when replayed from the collection (user 12-16)
  const legSec=S.secret?SECRETS.findIndex(P=>P.name===(S.name||'').split(' · ').pop()):-1,pay=S.secret?(legSec>=0&&!clearedSt['s'+legSec]?40:0):first?10:0;/* legendary first clear: 40 (user 12-18, was 100) */gems+=pay;
  if(!S.photo&&!cleared.includes(lv))cleared.push(lv);
  if(S.back)pushRecent({k:'lv',n:S.back});else if(S.secret){if(legSec>=0)pushRecent({k:'sec',i:legSec})}else if(!S.photo)pushRecent({k:'lv',n:lv}); // home frames (photo boards are added in addToCollection)
  if(brUnlock())setTimeout(()=>brShow(true),1600); /* after the whole-picture glow */
  if(!S.photo)clearedSt[lv]=style;const secI=S.secret?SECRETS.findIndex(P=>P.name===(S.name||'').split(' · ').pop()):-1;if(secI>=0)clearedSt['s'+secI]=style;
  const c=document.createElement('canvas');c.style.cssText='width:320px;position:fixed;left:-9999px';document.body.appendChild(c);drawGrid(c,S.w,S.h,S.tgt,false);$('doneImg').src=c.toDataURL();c.remove();
  // the whole picture glows once, then stays on screen to admire; the shelf turns into the "next" panel
  const t0=performance.now();new Set(S.tgt).forEach(c=>{if(c>=0)shines.push({c,t0})});kick();
  const pn=(S.name||'').split(' · ').pop();$('wTxt').textContent=`${pn} 완료!`;$('wMsg').textContent=S.photo&&!S.secret&&!S.back?'세상에 하나뿐인 내 사진 도안 완성! 진짜 작품이야':(WINMSG[pn]||'한 알 한 알 다 채웠어! 오늘도 멋지게 해냈어');$('wGem').textContent=pay?`🍀${gems} (+${pay})`:`🍀${gems}`;
  S.finished=true;save();renderWin();renderGems();if(!$('startOv').hidden)showStart(); /* went home while the last bead was flying */
  if(S.secret)legendWin((S.name||'').split(' · ').pop(),pay);
}
// all 8 brainrot classes cleared: the group photo opens, and a popup shows the friends with a button straight to it (user 12-25)
function brUnlock(){if(GROUP_SEC<0||owned.includes('sec:'+GROUP_SEC))return false;const L=brLevels();if(L.length!==BR_SET.length||!L.every(n=>cleared.includes(n)))return false;owned.push('sec:'+GROUP_SEC);return true}
const BRKEY='cleeze.brpop'; // shown once per install
function brShow(snd){try{localStorage.setItem(BRKEY,'1')}catch(e){}
  $('brGrid').innerHTML=brLevels().map((n,k)=>`<span style="--k:${k}"><img alt="" src="${thumbOf(n-1)}">${picName(n-1).split(' ').pop()}</span>`).join('');
  $('brOv').hidden=false;if(snd)GS.reveal('leg');confetti()}
// opened it before this popup existed, or closed the app before it came up: show it on the start screen, unless the photo is already finished or in play
function brPending(){try{return GROUP_SEC>=0&&owned.includes('sec:'+GROUP_SEC)&&!clearedSt['s'+GROUP_SEC]&&!(S&&S.secret&&S.name.endsWith(SECRETS[GROUP_SEC].name))&&localStorage.getItem(BRKEY)!=='1'}catch(e){return false}}
$('brGo').onclick=()=>{ac();$('brOv').hidden=true;playSecret(GROUP_SEC)};
$('brTest').hidden=!window.CLEEZE_FAKE_ADS;$('brTest').onclick=()=>{ac();$('menuOv').hidden=true;brShow(true)}; // preview page only
$('brLater').onclick=()=>{ac();SFX.ui();$('brOv').hidden=true};
// legendary (secret) picture finished: a big rainbow moment, then the gems counting up (user 12-16)
function legendWin(name,got){const o=$('legOv');$('legName').textContent=name;$('legGemN').textContent='+0';$('legTot').textContent='';o.hidden=false;
  setTimeout(()=>{GS.reveal('legwin');confetti();setTimeout(confetti,700)},250);
  const t0=performance.now()+600;const step=()=>{const p=Math.min(1,(performance.now()-t0)/900);if(p>0){$('legGemN').textContent='+'+Math.round(got*p)}if(p<1)requestAnimationFrame(step);else{$('legTot').textContent=got?`🍀${gems} (+${got})`:'다시 깬 거라 클로버는 없어';SFX.ui()}};requestAnimationFrame(step)}
$('legOk').onclick=()=>{SFX.ui();$('legOv').hidden=true};
// celebration effects (user 12-17 picked 구슬 A, 하트 A, 별똥별 C, 비눗방울 C, 꽃잎 B from the candidates page): one canvas over the whole screen,
// drawn in a 300-wide coordinate space so it looks the same on every phone
const FXK={base:'beadA',hearts:'heartA',stars:'starC',bubbles:'bubC',petals:'petalB'};
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;if(!EFFECTS.some(x=>x[0]===effect))effect='base';if(FXM_LIST.some(x=>x[0]===effect)){fxMoreStart();return}
  const old=document.getElementById('fxCv');if(old)old.remove();const cv=document.createElement('canvas');cv.id='fxCv';cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:60';document.body.appendChild(cv);
  const W=300,H=Math.round(300*innerHeight/innerWidth),d=Math.min(2.5,devicePixelRatio||1)*innerWidth/300,g=cv.getContext('2d');cv.width=Math.round(W*d);cv.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);
  let parts=[],t0=performance.now(),last=t0,raf=0;
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
const RAIN=['#ff7ab6','#ffd23f','#7be3a6','#7ad7ff','#b48cff','#ff9a3c'];
// shapes
function heart(x,y,s,c){g.save();g.translate(x,y);g.scale(s/16,s/16);g.beginPath();g.moveTo(0,5);g.bezierCurveTo(-14,-5,-6,-16,0,-7);g.bezierCurveTo(6,-16,14,-5,0,5);g.fillStyle=c;g.fill();g.restore()}
function star(x,y,r,c,rot=0,n=5){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fillStyle=c;g.fill();g.restore()}
function petal(x,y,s,rot,flip,c){g.save();g.translate(x,y);g.rotate(rot);g.scale(Math.max(.08,Math.abs(flip)),1);g.beginPath();g.moveTo(0,-s);g.bezierCurveTo(s*.9,-s*.6,s*.7,s*.7,0,s);g.bezierCurveTo(-s*.7,s*.7,-s*.9,-s*.6,0,-s);
  const gr=g.createLinearGradient(0,-s,0,s);gr.addColorStop(0,flip>0?'#ffd6e4':'#ffc0d6');gr.addColorStop(1,c);g.fillStyle=gr;g.fill();g.beginPath();g.moveTo(0,-s);g.lineTo(-s*.18,-s*.72);g.lineTo(s*.18,-s*.72);g.fillStyle='rgba(255,255,255,.9)';g.fill();g.restore()}
function blossom(x,y,s,rot){for(let k=0;k<5;k++){const a=rot+k*Math.PI*2/5;petal(x+Math.cos(a)*s*.55,y+Math.sin(a)*s*.55,s*.6,a+Math.PI/2,1,'#ff9cc4')}g.beginPath();g.arc(x,y,s*.25,0,7);g.fillStyle='#ffd23f';g.fill()}
function bead(x,y,r,c){const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,'#fff');gr.addColorStop(.25,c);gr.addColorStop(1,c);g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=gr;g.fill()}
function bubble(x,y,r,hue,a=1){g.save();g.globalAlpha=a;const gr=g.createRadialGradient(x,y,r*.6,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.05)');gr.addColorStop(.8,`hsla(${hue},90%,80%,.35)`);gr.addColorStop(1,`hsla(${hue+60},90%,70%,.75)`);g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=gr;g.fill();
  g.beginPath();g.ellipse(x-r*.35,y-r*.4,r*.28,r*.16,-.6,0,7);g.fillStyle='rgba(255,255,255,.9)';g.fill();g.beginPath();g.arc(x+r*.42,y+r*.3,r*.07,0,7);g.fill();g.restore()}
const FX={
 // ---------- 알록달록 구슬 ----------
 beadA:{n:'A 팡! 구슬 폭죽',init(){for(let k=0;k<3;k++)setTimeout(()=>{const x=R(60,240),y=R(120,260);for(let i=0;i<34;i++){const a=R(0,7),v=R(2.5,7);parts.push({k:'b',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:R(4,8),c:pick(RAIN),life:R(1.6,2.4)})}},k*253)}},
 // ---------- 하트 ----------
 heartA:{n:'A 둥실 하트 풍선',spawn(t){if(t<2&&Math.random()<.35)parts.push({k:'hb',x:R(20,W-20),y:H+20,vx:0,vy:-R(1.2,2.2),s:R(18,30),c:pick(['#ff7ab6','#ff9cc4','#ff5f9c','#ffb3cf']),ph:R(0,7),life:4})}},
 // ---------- 별똥별 ----------
 starC:{n:'C 큰 별똥별 + 반짝 터짐',spawn(t){if(t<2.2&&Math.random()<.55)parts.push({k:'m',x:R(0,W+100),y:R(-40,H*.5),vx:-R(6,9),vy:R(4,6),len:R(30,60),w:R(1,2),c:'#fff',life:R(.7,1.1)});if([.2,.9,1.6].some(s=>t>s&&t-1/60<=s))parts.push({k:'M',x:R(W*.6,W+40),y:R(-20,80),vx:-6,vy:4.4,life:1.3,boom:1})}},
 // ---------- 비눗방울 ----------
 bubC:{n:'C 보글보글 거품',spawn(t){if(t<2.4)for(let i=0;i<3;i++)parts.push({k:'bu',x:W/2+R(-60,60),y:H+10,vx:R(-1.2,1.2),vy:-R(1.6,3.4),r:R(4,11),hue:R(170,320),ph:R(0,7),life:R(1.8,3),pop:1})}},
 // ---------- 꽃잎 ----------
 petalB:{n:'B 바람에 휘날리는 벚꽃',spawn(t){if(t<2.4)for(let i=0;i<2;i++)parts.push({k:'p',x:-15,y:R(-20,H*.8),vx:R(2.5,4.5),vy:R(-.4,.9),s:R(6,10),rot:R(0,7),vr:R(-.12,.12),ph:R(0,7),fs:R(.1,.2),c:pick(['#ff9cc4','#ffb3cf','#ffc8da']),life:3.6,gust:1})}},
};
const cur=FX[FXK[effect]||'beadA'],dark=cur.dark?1:0;if(cur.init)cur.init();
function step(now){if(!cv.isConnected)return;const SP=1.5,t=(now-t0)/1000*SP,dt=Math.min(2,(now-last)/16.67)*SP; /* user 12-17: whole effect plays 1.5x faster so it clears before the next board */last=now;g.clearRect(0,0,W,H);
  if(dark){const a=Math.min(1,t/.4)*Math.max(0,Math.min(1,(4.2-t)/.6))*.75;g.fillStyle=`rgba(20,18,50,${a})`;g.fillRect(0,0,W,H)}
  if(cur.spawn)cur.spawn(t);
  parts=parts.filter(p=>{p.age=(p.age||0)+dt/60;if(p.delay&&p.age<p.delay)return true;const a=p.age-(p.delay||0);if(a>p.life)return false;const fade=Math.min(1,(p.life-a)/.4);g.globalAlpha=fade;
    switch(p.k){
     case 'b':p.vy+=.18*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.bounce&&p.y>H-20&&p.vy>0){p.y=H-20;p.vy*=-.55;p.vx*=.8}bead(p.x,p.y,p.r,p.c);break;
     case 'hb':p.y+=p.vy*dt;p.x+=Math.sin(a*2+p.ph)*.6*dt;g.strokeStyle='rgba(180,120,150,.6)';g.lineWidth=1;g.beginPath();g.moveTo(p.x,p.y+p.s*.3);g.quadraticCurveTo(p.x+4,p.y+p.s,p.x,p.y+p.s*1.8);g.stroke();heart(p.x,p.y,p.s,p.c);g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(p.x-p.s*.25,p.y-p.s*.2,p.s*.1,p.s*.06,-.6,0,7);g.fill();break;
     case 'h':if(p.grav)p.vy+=p.grav*dt;p.x+=(p.vx+Math.sin(a*3+p.ph)*.8)*dt;p.y+=p.vy*dt;g.save();g.translate(p.x,p.y);g.rotate(p.rot+Math.sin(a*4+p.ph)*.3);heart(0,0,p.s,p.c);g.restore();break;
     case 'big':{const s=a<.5?40+a*160:120;g.globalAlpha=a<.6?1:Math.max(0,1-(a-.6)/.3);heart(p.x,p.y,s,'#ff5f9c');break}
     case 'm':{p.x+=p.vx*dt;p.y+=p.vy*dt;const L=Math.hypot(p.vx,p.vy),ux=-p.vx/L,uy=-p.vy/L,gr=g.createLinearGradient(p.x,p.y,p.x+ux*p.len,p.y+uy*p.len);gr.addColorStop(0,p.c);gr.addColorStop(1,'rgba(255,255,255,0)');if(p.glow){g.shadowColor=p.c;g.shadowBlur=8}g.strokeStyle=gr;g.lineWidth=p.w;g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+ux*p.len,p.y+uy*p.len);g.stroke();g.beginPath();g.arc(p.x,p.y,p.w*1.1,0,7);g.fillStyle='#fff';g.fill();g.shadowBlur=0;break}
     case 'M':{p.x+=p.vx*dt;p.y+=p.vy*dt;const ln=150,gr=g.createLinearGradient(p.x,p.y,p.x+ln*.8,p.y-ln*.6);gr.addColorStop(0,'#fff8c9');gr.addColorStop(1,'rgba(255,214,120,0)');g.strokeStyle=gr;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+ln*.8,p.y-ln*.6);g.stroke();star(p.x,p.y,9,'#fff3a6',a*6);
       if(p.boom&&a>.9){p.boom=0;for(let i=0;i<18;i++){const an=R(0,7),v=R(1.5,4);parts.push({k:'sp',x:p.x,y:p.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,r:R(3,6),c:pick(['#fff3a6','#ffd23f','#fff','#ffc8da']),life:R(.8,1.3)})}}break}
     case 'sp':p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;star(p.x,p.y,p.r,p.c,a*4);break;
     case 'tw':g.globalAlpha=fade*(.4+.6*Math.abs(Math.sin(a*3+p.ph)));g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fillStyle='#fff';g.fill();break;
     case 'bu':p.x+=(p.vx+Math.sin(a*2+p.ph)*.5)*dt;p.y+=p.vy*dt;if(p.pop&&a>p.life-.25){const q=(a-(p.life-.25))/.25;g.strokeStyle=`hsla(${p.hue},90%,75%,${1-q})`;g.lineWidth=2;for(let i=0;i<8;i++){const an=i*Math.PI/4;g.beginPath();g.moveTo(p.x+Math.cos(an)*p.r*(.8+q*.5),p.y+Math.sin(an)*p.r*(.8+q*.5));g.lineTo(p.x+Math.cos(an)*p.r*(1+q*.8),p.y+Math.sin(an)*p.r*(1+q*.8));g.stroke()}}else bubble(p.x,p.y,p.r,p.hue+a*40);break;
     case 'p':{const sw=p.gust?Math.sin(a*5+p.ph)*1.2:Math.sin(a*1.6+p.ph)*1.4;p.x+=(p.vx+sw)*dt;p.y+=(p.vy+(p.gust?Math.cos(a*4+p.ph)*.6:0))*dt;p.rot+=p.vr*dt;petal(p.x,p.y,p.s,p.rot+Math.sin(a*2+p.ph)*.5,Math.cos(a*p.fs*60+p.ph),p.c);break}
     case 'fl':p.x+=(p.vx+Math.sin(a*1.4)*.5)*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;blossom(p.x,p.y,p.s,p.rot);break;
    }
    g.globalAlpha=1;return true});
  if(t<5.2)raf=requestAnimationFrame(step);else{g.clearRect(0,0,W,H);cv.remove()}}
requestAnimationFrame(step)}


