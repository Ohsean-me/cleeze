/* Cleeze game, part 9 of 11: js/screens.js. All parts share one scope and run in order (see index.html). */
/* ---------- collection: finished photo boards ---------- */
const COLKEY='cleeze.collection';
function getCol(){try{return JSON.parse(localStorage.getItem(COLKEY))||[]}catch(e){return[]}}
function addToCollection(){const L=getCol(),t=Date.now();L.unshift({w:S.w,h:S.h,c:S.tgt,t});pushRecent({k:'ph',t});try{localStorage.setItem(COLKEY,JSON.stringify(L.slice(0,200)))}catch(e){}}
function picURL(it,px){const c=document.createElement('canvas');c.style.cssText=`width:${px}px;position:fixed;left:-9999px`;document.body.appendChild(c);drawGrid(c,it.w,it.h,it.c,false);const u=c.toDataURL();c.remove();return u}
const fmtDate=t=>{const d=new Date(t);return`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`};
function openCollection(){const L=getCol(),g=$('colGrid');$('colBig').hidden=true;g.hidden=false;
  g.innerHTML=L.length?L.map((it,k)=>`<button class="colIt" data-k="${k}"><img alt="" src="${picURL(it,120)}"><span>${fmtDate(it.t)}</span></button>`).join(''):'<p class="colEmpty">아직 비어 있어!<br>사진으로 도안 만들어서 완성하면 여기 모여 ✨</p>';
  $('colTitle').textContent=`사진 컬렉션 ${L.length?L.length+'개':''}`;$('colOv').hidden=false}
$('colGrid').addEventListener('click',e=>{const b=e.target.closest('.colIt');if(!b)return;SFX.ui();const it=getCol()[+b.dataset.k];$('colBigImg').src=picURL(it,320);$('colBigTxt').textContent=`${fmtDate(it.t)} · ${it.w}×${it.h}`;$('colGrid').hidden=true;$('colBig').hidden=false});
$('colBack').onclick=()=>{$('colBig').hidden=true;$('colGrid').hidden=false};
$('colClose').onclick=()=>{$('colOv').hidden=true};
$('sCol').onclick=()=>{ac();SFX.ui();openCollection()};

/* ---------- level picker: every level is open, jump straight to any of them ---------- */
const picThumb={};
// cleared levels show their picture; the level being played is open but its picture stays a surprise; later ones are locked
const reachLv=()=>Math.max(lv,cleared.length?Math.max(...cleared)+1:1);
function openLevels(){const reach=reachLv(),top=Math.max(reach,PICS.length);let h='';
  for(let k=1;k<=top;k++){const pi=(k-1)%PICS.length,on=k===lv&&S&&!S.photo?' on':'';
    if(cleared.includes(k)){if(!picThumb[pi]){const P=PICS[pi]();picThumb[pi]=picURL({w:P.w,h:P.h,c:P.cells},110)}h+=`<button class="colIt${on}" data-lv="${k}"><img alt="" src="${picThumb[pi]}"><span>✓ 클래스 ${k}</span></button>`}
    else if(k<=reach)h+=`<button class="colIt lockIt open${on}" data-lv="${k}"><b>?</b><span>클래스 ${k} · 도전 중</span></button>`;
    else h+=`<button class="colIt lockIt" disabled><b>🔒</b><span>클래스 ${k}</span></button>`}
  if(SECRETS.length){h+=`<p class="secH">비밀 도안 🔮</p>`;SECRETS.forEach((P,i)=>{const own=has('sec:'+i);h+=own?`<button class="colIt" data-sec="${i}"><img alt="" src="${picURL({w:P.w,h:P.h,c:P.cells},110)}"><span>${P.name}</span></button>`:`<button class="colIt lockIt" disabled><b>?</b><span>뽑기에서</span></button>`})}
  $('lvGrid').innerHTML=h;$('lvOv').hidden=false;const on=$('lvGrid').querySelector('.on');if(on)on.scrollIntoView({block:'center'})}
$('lvGrid').addEventListener('click',e=>{const b=e.target.closest('.colIt');if(!b)return;if(b.dataset.sec){$('lvOv').hidden=true;playSecret(+b.dataset.sec);return}const k=+b.dataset.lv;$('lvOv').hidden=true;
  if(!(k===lv&&S&&!S.photo)){if(S&&S.photo)stash=null;lv=k;startLevel(builtin(),fracFor(lv))}hideStart()});
$('lvClose').onclick=()=>{$('lvOv').hidden=true};
$('sLv').onclick=()=>{ac();SFX.ui();openLevels()};

/* ---------- class collection (user 12-16): the classes you've finished, and your legendary pictures.
   Tap one: the picture drawn with the bead design you used when you finished it, and its one-line message. ---------- */
const stName=k=>(STYLES.find(x=>x[0]===k)||[,'동글 광택'])[1];
// classes before the current one that aren't finished: skipped new pictures and new landmarks
const missList=()=>{const m=[];for(let k=1;k<Math.min(lv,PICS.length+1);k++)if(!cleared.includes(k))m.push(k);return m};
const nextMiss=k=>{const m=missList();return m.find(x=>x>k)||m[0]||0}; // the one after k, then round to the first
function openClasses(){const L=[...cleared].sort((a,b)=>a-b);let h='';
  /* fast open (user 12-21): names are cached and thumbnails are drawn lazily, a few per frame, only when scrolled into view */
  const it=(attr,k,pi,lab)=>`<button class="colIt" ${attr}="${k}"><img alt="" data-pi="${pi}"${picThumb[pi]?` src="${picThumb[pi]}"`:''}><span>${lab}</span></button>`;
  h+=L.length?L.map(k=>{const pi=(k-1)%PICS.length;return it('data-lv',k,pi,`클래스 ${k}<br><b class="clsTag">${picName(pi)}</b>`)}).join(''):'<p class="colEmpty">아직 깬 클래스가 없어!<br>판을 완성하면 여기 하나씩 모여 ✨</p>';
  // pictures added before where you are now (new pastel ones): play them from here, first clear pays 10 like any class (user 12-17)
  const miss=missList();
  if(miss.length){h=`<p class="secH">놓친 도안 🌸 ${miss.length}개<br><small>하나 고르면 쭉 이어서 깰 수 있어</small></p>`+miss.map(k=>it('data-new',k,k-1,`클래스 ${k}<br><b class="clsTag">${picName(k-1)}</b>`)).join('')+(L.length?`<p class="secH">깬 클래스</p>`:'')+h}
  const own=SECRETS.map((P,i)=>[P,i]).filter(([,i])=>has('sec:'+i));
  if(own.length){h+=`<p class="secH">전설 도안 ✦</p>`;own.forEach(([P,i])=>{h+=it('data-sec',i,'s'+i,`${clearedSt['s'+i]?'✓ ':''}${P.name}`)})}
  $('clsGrid').innerHTML=wmBtn()+h;wmStrip();$('clsTitle').textContent=`클래스 컬렉션 ${L.length?L.length+'개':''}`;$('clsOv').hidden=false;lazyThumbs($('clsGrid'))}
const picNames={};function picName(pi){return picNames[pi]??(picNames[pi]=PICS[pi]().name)}
function thumbOf(pi){if(picThumb[pi])return picThumb[pi];let P;if(typeof pi==='string'){P=SECRETS[+pi.slice(1)];}else P=PICS[pi]();return picThumb[pi]=picURL({w:P.w,h:P.h,c:P.cells},110)}
let thQ=[],thRun=0,thIO=null;function thPump(){thRun=0;const t0=performance.now();while(thQ.length&&performance.now()-t0<12){const im=thQ.shift();if(!im.isConnected||im.src)continue;const k=im.dataset.pi;im.src=thumbOf(/^s/.test(k)?k:+k)}if(thQ.length){thRun=1;requestAnimationFrame(thPump)}}
function lazyThumbs(root){if(thIO)thIO.disconnect();thQ=[];thIO=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){thIO.unobserve(e.target);thQ.push(e.target)}});if(thQ.length&&!thRun){thRun=1;requestAnimationFrame(thPump)}},{rootMargin:'300px'});root.querySelectorAll('img[data-pi]:not([src])').forEach(im=>thIO.observe(im))}
// the picture filled with real beads of the given design
function drawBeadPic(cv,P,st){const W=300,dpr=Math.min(2,window.devicePixelRatio||1),c=Math.max(4,Math.floor(W/Math.max(P.w,P.h))),w=c*P.w,h=c*P.h;cv.width=w*dpr;cv.height=h*dpr;cv.style.width=w+'px';cv.style.height=h+'px';
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);const r=c*.46*dpr;
  for(let i=0;i<P.cells.length;i++){const ci=P.cells[i];if(ci<0)continue;const sp=sprite(ci,r,st),sz=sp.width/dpr;g.drawImage(sp,(i%P.w)*c+c/2-sz/2,((i/P.w)|0)*c+c/2-sz/2,sz,sz)}}
let clsPick=null;
function showClass(kind,k){let P,no,st;if(kind==='new'){P=PICS[k-1]();no=`클래스 ${k} · 놓친 도안`;st=style}else if(kind==='lv'){P=PICS[(k-1)%PICS.length]();no=`클래스 ${k}`;st=clearedSt[k]}else{P=SECRETS[k];no='전설 도안';st=clearedSt['s'+k]}
  const use=st&&STYLES.some(x=>x[0]===st)?st:'gloss';clsPick={kind,k};
  $('clsNo').textContent=no;$('clsName').textContent=P.name;drawBeadPic($('clsCv'),P,use);$('clsMsg').textContent=kind==='new'?'놓친 도안이야. 처음 깨면 🍀10!':kind==='sec'&&!st?'아직 안 깬 전설 도안이야. 도전해 봐!':(P.msg||WINMSG[P.name]||'한 알 한 알 다 채웠어!');
  $('clsSt').textContent='';$('clsPlay').hidden=kind!=='sec'&&kind!=='new';$('clsPop').hidden=false}
$('clsGrid').addEventListener('click',e=>{if(e.target.closest('#wmOpen')){SFX.ui();openMap();return}const b=e.target.closest('.colIt');if(!b)return;SFX.ui();if(b.dataset.sec)showClass('sec',+b.dataset.sec);else if(b.dataset.new)showClass('new',+b.dataset.new);else showClass('lv',+b.dataset.lv)});
$('clsPopClose').onclick=()=>{SFX.ui();$('clsPop').hidden=true};
$('clsPlay').onclick=()=>{if(!clsPick||(clsPick.kind!=='sec'&&clsPick.kind!=='new'))return;$('clsPop').hidden=true;$('clsOv').hidden=true;if(clsPick.kind==='new')playBack(clsPick.k);else playSecret(clsPick.k)};
function playBack(k){const P=PICS[k-1];if(!P)return;$('doneOv').hidden=true;if(S&&S.back===k&&!S.finished){if(!$('startOv').hidden)hideStart();return} /* already on it */
  SFX.magic();leaveClass();if(past&&past.back===k){sel=null;anims.clear();view.z=1;view.x=view.y=0;S=past;past=null;resumeBoard();if(!$('startOv').hidden)hideStart();return} /* left halfway: go on where it stopped */
  past=null;const Q=P();startLevel({...Q,name:`클래스 ${k} · ${Q.name}`},fracFor(k),{photo:true,back:k});if(!$('startOv').hidden)hideStart()}
$('clsClose').onclick=()=>{$('clsOv').hidden=true};
$('sCls').onclick=()=>{ac();SFX.ui();openClasses()};

/* ---------- buttons ---------- */
$('bPlus').onclick=()=>{if(S.tray.length>=MAX)return;SFX.ui();agOpen()};
const pk=v=>{peek=v;drawBoard()};
$('bMute').onclick=()=>{muted=!muted;save();renderAll();SFX.ui()};
$('bFloat').onclick=()=>{heldFloat=!heldFloat;save();renderAll();SFX.ui()};
function renderVC(){document.querySelectorAll('.vcR').forEach(r=>{r.value=Math.round(VC[r.dataset.k]*100)});document.querySelectorAll('.vcV').forEach(b=>{b.textContent=Math.round(VC[b.dataset.k]*100)+'%'})}
function renderVol(){renderVC();$('volS').value=Math.round(VS*100);$('volB').value=Math.round(VB*100);$('volSv').textContent=Math.round(VS*100)+'%';$('volBv').textContent=Math.round(VB*100)+'%'}
let volT=0;const volTry=f=>{clearTimeout(volT);volT=setTimeout(f,120)};
document.querySelectorAll('.vcR').forEach(r=>r.oninput=()=>{const k=r.dataset.k;VC[k]=r.value/100;renderVC();save();volTry(()=>{if(k==='lift')(SFX['l_'+PK.lift]||SFX.l_soft)(LCNT.has(PK.lift)?4:0);else if(k==='put')(SFX['p_'+PK.put]||SFX.ppyok)();else (SFX['d_'+PK.done]||SFX.d_chime)()})});
$('volS').oninput=e=>{VS=e.target.value/100;renderVol();save();volTry(()=>SFX.put())};
$('volB').oninput=e=>{VB=e.target.value/100;renderVol();save();volTry(()=>SFX.ui())};
new ResizeObserver(()=>drawBoard()).observe(wrap);

/* ---------- photo modal ---------- */
let pImg=null,pPat=null;const pvBox=$('pvBox');
function openModal(){$('modal').hidden=false;SFX.ui()}
function closeModal(){$('modal').hidden=true}
function preview(){const N=+$('rN').value,K=+$('rK').value;$('vN').textContent=N;$('vK').textContent=K;$('vH').textContent=$('rH').value;if(pImg)pPat=convert(pImg,N,K);if(!pPat)return;pvBox.innerHTML='<canvas></canvas>';drawGrid(pvBox.firstChild,pPat.w,pPat.h,pPat.cells,false);$('mGo').disabled=false}
function loadFile(f){if(!f||!f.type.startsWith('image/')){toast('이미지 파일만 돼');return}const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{pImg=im;$('dropTxt').textContent='다른 사진 고르기';SFX.magic();preview();URL.revokeObjectURL(u)};im.onerror=()=>toast('사진을 못 읽었어. 다른 사진으로 해볼래?');im.src=u}
$('file').onchange=e=>loadFile(e.target.files[0]);
const drop=$('drop');['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('over')}));drop.addEventListener('drop',e=>loadFile(e.dataTransfer.files[0]));
['rN','rK'].forEach(id=>$(id).addEventListener('input',preview));$('rH').addEventListener('input',()=>$('vH').textContent=$('rH').value);
$('mCancel').onclick=()=>{SFX.ui();closeModal()};
$('mGo').onclick=()=>{if(!pPat)return;if(new Set(pPat.cells).size<2){SFX.ui();toast('색이 하나뿐이라 도안이 안 돼. 다른 사진으로 해볼래?');return}closeModal();if(!$('startOv').hidden)hideStart();$('doneOv').hidden=true;SFX.magic();leaveClass();startLevel(pPat,+$('rH').value,{photo:true})};
function backToLevels(){keepPast();sel=null;anims.clear();view.z=1;view.x=view.y=0;SFX.magic();const hi=()=>toast(`${S.name} 이어서 하자!`);if(stash){S=stash;stash=null;resumeBoard();hi()}else startClass(()=>{if(!allDone())hi()})}
$('bPhoto').onclick=()=>{$('menuOv').hidden=true;openModal()};
// sound pickers: tapping one plays it (4 quick beads, or the finish sound) and keeps it
function renderSnds(){if($('cur-styles'))setTimeout(renderMenuCur);
  const lockN=a=>a.filter(([k])=>!has(k)).length,hint=n=>'',qs=(n,sw)=>Array.from({length:n},()=>`<button class="lk" data-lk="1">${sw?'<i class="qsw">?</i>':''}???</button>`).join('');
  $('sndLift').innerHTML=LIFTS.map(([k,n])=>`<button data-k="${k}" class="${k===sndLift?'on':''}">${n}</button>`).join('');
  $('sndLift').querySelectorAll('button').forEach(b=>b.onclick=()=>{ac();sndLift=b.dataset.k;save();renderSnds();SFX.lift(5)});
  const fam=famOf(style),kc=fam!=='n',pg=PUTS.filter(([k])=>putGroup().includes(k)),dg=DONES.filter(([k])=>doneGroup().includes(k)),tip=kc?`<span class="lockHint">${FAM[fam]} 특수비즈 전용 소리</span>`:'';
  $('sndPut').innerHTML=tip+pg.filter(([k])=>has(k)).map(([k,n])=>`<button data-k="${k}" class="${k===effPut()?'on':''}">${n}</button>`).join('')+hint(lockN(pg));
  $('sndDone').innerHTML=tip+dg.filter(([k])=>has(k)).map(([k,n])=>`<button data-k="${k}" class="${k===effDone()?'on':''}">${n}</button>`).join('')+hint(lockN(dg));
  $('liftSec').hidden=kc;
  $('themes').innerHTML=THEMES.filter(([k])=>has(k)).map(([k,n,c])=>`<button data-k="${k}" class="${k===theme?'on':''}"><i style="background:${c}"></i>${n}</button>`).join('')+qs(lockN(THEMES),1)+hint(lockN(THEMES));
  const okW=([k])=>k==='base'||has('wl:'+k);$('walls').innerHTML=WALLS.filter(okW).map(([k,n,c])=>`<button data-k="${k}" class="${k===wall?'on':''}"><i style="background:${c}"></i>${n}</button>`).join('')+qs(WALLS.filter(x=>!okW(x)).length,1)+hint(WALLS.filter(x=>!okW(x)).length);   const okS=([k])=>k==='base'||has('sh:'+k),okE=([k])=>k==='base'||has('fx:'+k);
  $('shelves').innerHTML=SHELVES.filter(okS).map(([k,n,c])=>`<button data-k="${k}" class="${k===shelf?'on':''}"><i style="background:${c}"></i>${n}</button>`).join('')+qs(SHELVES.filter(x=>!okS(x)).length,1)+hint(SHELVES.filter(x=>!okS(x)).length);
  $('effects').innerHTML=EFFECTS.filter(okE).map(([k,n])=>`<button data-k="${k}" class="${k===effect?'on':''}">${n}</button>`).join('')+qs(EFFECTS.filter(x=>!okE(x)).length)+hint(EFFECTS.filter(x=>!okE(x)).length);
  ['themes','shelves','walls','effects'].forEach(id=>$(id).querySelectorAll('button[data-lk]').forEach(b=>b.onclick=e=>{e.stopImmediatePropagation();pkLockMsg()}));
  $('shelves').querySelectorAll('button:not([data-lk])').forEach(b=>b.onclick=()=>{shelf=b.dataset.k;applyTheme();save();renderSnds();SFX.ui()});   $('walls').querySelectorAll('button:not([data-lk])').forEach(b=>b.onclick=()=>{wall=b.dataset.k;applyTheme();save();renderSnds();SFX.ui()});
  $('effects').querySelectorAll('button:not([data-lk])').forEach(b=>b.onclick=()=>{effect=b.dataset.k;save();renderSnds();confetti()});
  $('placed').innerHTML=PLACED.map(([k,n])=>`<button data-k="${k}" class="plB ${k===placedLook?'on':''}"><img alt="" src="${placedPrev(k)}">${n}</button>`).join('');
  $('placed').querySelectorAll('button').forEach(b=>b.onclick=()=>{placedLook=b.dataset.k;save();renderSnds();drawBoard();SFX.ui()});
  $('themes').querySelectorAll('button:not([data-lk])').forEach(b=>b.onclick=()=>{theme=b.dataset.k;applyTheme();save();renderSnds();SFX.ui()});menuDress(); /* pictures for 배경·선반·벽지·이펙트 (menu.js) */
  $('sndPut').querySelectorAll('button').forEach(b=>b.onclick=()=>{ac();sndPut=b.dataset.k;save();renderSnds();for(let i=0;i<4;i++)SFX.put(i*.09)});
  $('sndDone').querySelectorAll('button').forEach(b=>b.onclick=()=>{ac();sndDone=b.dataset.k;save();renderSnds();SFX.done()})}
function renderMenuCur(){const nm=(L,k)=>(L.find(x=>x[0]===k)||[,''])[1];
  $('cur-styles').textContent=nm(STYLES,style);$('cur-sndLift').textContent=nm(LIFTS,sndLift);$('cur-sndPut').textContent=nm(PUTS,effPut());$('cur-sndDone').textContent=nm(DONES,effDone())}
function renderStyles(){renderSnds();renderMenuCur();const box=$('styles'),ls=STYLES.filter(([k])=>!has(k)).length;
  box.innerHTML=Object.keys(FAM).map(f=>{const L=STYLES.filter(x=>x[2]===f&&has(x[0]));return L.length?`<p class="famH">${FAM[f]}${f==='n'?'':' <small>특수비즈</small>'}</p>`+L.map(([k,n])=>`<button data-st="${k}" class="${k===style?'on':''}"><canvas width="144" height="52"></canvas>${n}</button>`).join(''):''}).join('')+(ls?`<span class="lockHint">🔒 ${ls}개는 뽑기에서</span>`:'');
  box.querySelectorAll('button[data-st]').forEach(b=>{const g=b.firstChild.getContext('2d');[6,12,2].forEach((ci,j)=>g.drawImage(sprite(ci,20,b.dataset.st),j*48+1,1));b.onclick=()=>{ac();style=b.dataset.st;for(let i=0;i<2;i++)SFX.put(i*.09);save();renderStyles();renderTray();drawBoard()}})}

/* ---------- bead picker (menu, bead tab): browse with arrows, hear it, then 확인 to use it ---------- */
const LCNT=new Set(['kpull','soft','pong','wood','blip','twinkle','orig','off']); /* pick-ups whose argument is how many beads */
const LIFTNAME={yn_felt:'작은 펠트 톡',wood:'똑 나무',mm_pok:'폭',pd_wobble:'꿀렁 들기',ct_knead:'꾹 뽀잉',kpull:'키캡 뽑기',g_rattle:'달그락',g_shine:'반짝 들기',gl_jjal:'유리 짤',s_swish:'물기 스윽'};
let PK=null,pkT0=0;
// every item is listed; ones not won yet show as ??? (can't be heard or picked) so players wonder what's inside
const pkLists=()=>{const f=famOf(PK.style),B=BUNDLE[f],st=STYLES.map(x=>x[0]);return{style:[...st.filter(k=>has(k)),...st.filter(k=>!has(k))], // designs you own come first (user 12-17)

  lift:DEV_UNLOCK?LIFTS.map(x=>x[0]):B.lift?[B.lift(PK.put)]:LIFTS.map(x=>x[0]).filter(k=>k!=='kpull'),put:DEV_UNLOCK?PUTS.map(x=>x[0]):B.puts.slice(),done:DEV_UNLOCK?DONES.map(x=>x[0]):B.done.slice()}};
// a special bead's own sounds come with the bead; ordinary pick-up sounds are always free
const pkHas=s=>{const f=famOf(PK.style);if(s==='style')return has(PK.style);if(f!=='n'){if(!has(PK.style))return false;if(s==='done')return true;return PK.put===BUNDLE[f].puts[0]||has(PK.put)}return has(PK[s])};
const pkLockMsg=()=>{SFX.ui()};
function pkFix(){const L=pkLists();if(!L.put.includes(PK.put))PK.put=L.put[0];if(!L.done.includes(PK.done))PK.done=L.done[0];const L2=pkLists();if(!L2.lift.includes(PK.lift))PK.lift=BUNDLE[famOf(PK.style)].lift&&!DEV_UNLOCK?L2.lift[0]:(L2.lift.includes(sndLift)?sndLift:L2.lift[0])}
function pkInit(){pkT0=0;renderVC();PK={style,put:effPut(),done:effDone(),lift:effLift()};pkFix();pkRender()}
function pkLocked(g){g.clearRect(0,0,600,170);for(let i=0;i<6;i++){const x=50+i*100;g.fillStyle='#e9e4ee';g.fillRect(x-50,0,100,170);
  [48,133].forEach(y=>{g.beginPath();g.arc(x,y,y<100?30:27,0,7);g.fillStyle=y<100?'#bdb6c8':'#d6d0de';g.fill();if(y<100){g.fillStyle='#fff';g.font='bold 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',x,y+1)}})}}
function pkDraw(){const cv=$('pkCv'),g=cv.getContext('2d'),now=performance.now(),R=34,st=PK.style,kc=isKC(st);g.clearRect(0,0,cv.width,cv.height);if(!has(st)){pkLocked(g);return}
  const cols=[...Array(6)].map((_,i)=>Math.floor((i+.5)*BASE_N/6)),bead=(ci,x,y,r,sx=1,sy=1)=>{const sp=sprite(ci,r,st),s=r*2.2+2;g.save();g.translate(x,y);g.scale(sx,sy);g.drawImage(sp,-s/2,-s/2,s,s);g.restore()};
  cols.forEach((ci,i)=>{const x=50+i*100;g.fillStyle=BGC[ci];g.fillRect(x-50,0,100,96);
    // 들어보기: the bead being picked rises and swells (like a pick on the board), then sinks back after the last bead is in (user 12-15)
    if(i===1&&pkT0){const el=now-pkT0,end=250+6*130+300,up=el<end?Math.min(1,el/180):Math.max(0,1-(el-end)/200),o=1-(1-up)**2,w=el<220?Math.sin(el/220*Math.PI)*.08:0;
      g.save();g.fillStyle='rgba(60,20,45,.18)';g.beginPath();g.ellipse(x,48+R*.9,R*.8*(1-.25*o),R*.22,0,0,7);g.fill();g.restore();bead(ci,x,48-9*o,R,1+.1*o+w,1+.1*o-w*.6);return}
    bead(ci,x,48,R)});
  const ci=cols[1],t0=pkT0+250;
  for(let i=0;i<6;i++){const x=50+i*100,y=133;g.fillStyle=BGC[ci];g.fillRect(x-50,96,100,74);
    const t=pkT0?(now-t0-i*130)/(kc?320:260):-1;
    if(t<0||!pkT0){if(kc)drawSwitch(g,x,y,R*.82,ci);else{shapePath(g,st,x,y,R*.84);g.fillStyle=SOCK[ci];g.fill()}continue}
    if(kc){let dy=0,sx=1,sy=1,p=0;if(t<.4)dy=-30*(1-(t/.4)**2);else if(t<.72){const e=(t-.4)/.32;sy=1-.13*Math.sin(e*Math.PI);sx=1+.05*Math.sin(e*Math.PI);p=Math.sin(e*Math.PI)}
      if(t<.75)drawSwitch(g,x,y,R*.82,ci,p);bead(ci,x,y+dy,Math.round(R*.82),sx,sy)}
    else{const p=Math.min(1,t),b=p<.6?1.25*p/.6:1.25-.25*(p-.6)/.4;bead(ci,x,y,Math.round(R*.82),b,b)}}
  const gt=(now-t0-6*130-200)/700;if(pkT0&&gt>0&&gt<1){g.fillStyle=`rgba(255,255,255,${.6*Math.sin(Math.PI*gt)})`;g.fillRect(0,96,600,74)}
  if(pkT0&&now-pkT0<2800)requestAnimationFrame(pkDraw)}
function pkRender(){const gl=PK.style==='glass';$('pkSea').hidden=PK.style!=='sea'&&!gl;$('pkSeaOld').checked=!(gl?glassOld:seaOld);$('pkOldTxt').textContent=gl?'또렷한 유리로 보기':'또렷한 바다유리로 보기';const L=pkLists(),nm=(A,k)=>(A.find(x=>x[0]===k)||[,k])[1],f=famOf(PK.style);
  const q='???',sOk=has(PK.style);
  $('pkNm').textContent=sOk?nm(STYLES,PK.style):q;{const gd=!sOk?null:FREE.has(PK.style)?['일반','no']:{sp:['특수','sp'],rare:['레어','ra'],leg:['전설','lg'],nor:['일반','no']}[tierOf({t:'style',k:PK.style})];$('pkFam').innerHTML=gd?`<i class="grd ${gd[1]}">${gd[0]}</i>`:''}
  $('pkLift').textContent=pkHas('lift')?LIFTNAME[PK.lift]||nm(LIFTS,PK.lift):q;$('pkPut').textContent=pkHas('put')?nm(PUTS,PK.put):q;$('pkDone').textContent=pkHas('done')?nm(DONES,PK.done):q;
  ['lift','put','done'].forEach(k=>$('pk'+k[0].toUpperCase()+k.slice(1)).classList.toggle('lk',!pkHas(k)));
  const all=sOk&&pkHas('lift')&&pkHas('put')&&pkHas('done');$('pkOk').disabled=!all;$('pkPlay').disabled=!all;
  document.querySelectorAll('#picker .pkA').forEach(b=>{const A=L[b.dataset.s],i=A.indexOf(PK[b.dataset.s]),j=i+ +b.dataset.d;b.disabled=A.length<2||j<0||j>=A.length});pkDraw()}
document.querySelectorAll('#picker .pkA').forEach(b=>b.onclick=()=>{ac();const s=b.dataset.s,L=pkLists()[s],i=L.indexOf(PK[s]);const j=i+ +b.dataset.d;if(j<0||j>=L.length)return;PK[s]=L[j];if(s==='style'&&sndMem[PK.style]){const m=sndMem[PK.style];PK.put=m.put;PK.done=m.done;if(m.lift)PK.lift=m.lift}else if(s==='style'&&famOf(PK.style)!=='n'){const B=BUNDLE[famOf(PK.style)];PK.put=B.puts[0];PK.done=B.done[0];if(B.lift)PK.lift=B.lift(PK.put)} /* a special bead starts with its own sounds, also in developer mode (fix 12-18: 털실 kept the old bead's 뾱) */pkFix();pkRender();
  if(!pkHas(s)||s==='style'&&!pkHas('put')){SFX.ui();return}
  if(s==='style'){pkT0=0;for(let i=0;i<2;i++)(SFX['p_'+PK.put]||SFX.ppyok)(i*.09)}else if(s==='lift')(SFX['l_'+PK.lift]||SFX.l_soft)(LCNT.has(PK.lift)?4:0);else if(s==='put')for(let i=0;i<3;i++)(SFX['p_'+PK.put]||SFX.ppyok)(i*.1);else (SFX['d_'+PK.done]||SFX.d_chime)()});
$('pkLift').onclick=()=>{ac();if(!pkHas('lift'))return pkLockMsg();(SFX['l_'+PK.lift]||SFX.l_soft)(LCNT.has(PK.lift)?4:0)};$('pkPut').onclick=()=>{ac();if(!pkHas('put'))return pkLockMsg();for(let i=0;i<3;i++)(SFX['p_'+PK.put]||SFX.ppyok)(i*.12)};$('pkDone').onclick=()=>{ac();if(!pkHas('done'))return pkLockMsg();(SFX['d_'+PK.done]||SFX.d_chime)()};
$('pkSeaOld').onchange=e=>{if(PK.style==='glass')glassOld=!e.target.checked;else seaOld=!e.target.checked;sprites.clear();urls.clear();save();SFX.ui();pkDraw();renderTray();drawBoard()};
$('pkPlay').onclick=()=>{ac();pkT0=performance.now();(SFX['l_'+PK.lift]||SFX.l_soft)(LCNT.has(PK.lift)?4:0);const kc=isKC(PK.style);for(let i=0;i<6;i++)(SFX['p_'+PK.put]||SFX.ppyok)(.25+i*.13+(kc?.06:.03),i%2);(SFX['d_'+PK.done]||SFX.d_chime)(.25+6*.13+.2);pkDraw()};
$('pkOk').onclick=()=>{style=PK.style;sndPut=PK.put;sndDone=PK.done;if(!BUNDLE[famOf(style)].lift||DEV_UNLOCK)sndLift=PK.lift;sndMem[style]={put:PK.put,done:PK.done,lift:PK.lift};save();renderStyles();renderTray();drawBoard();SFX.ui();$('menuOv').hidden=true;homeAgain();toast(`${(STYLES.find(x=>x[0]===style)||[,''])[1]}(으)로 바꿨어!`)};
$('bMenu').onclick=()=>{SFX.ui();renderStyles();pkInit();$('menuOv').hidden=false;menuBack()}; /* back to where it was closed (menu.js) */
$('sSet').onclick=()=>{ac();$('bMenu').onclick()}; /* same menu from the home screen (user 12-23) */
const homeAgain=()=>{if(!$('startOv').hidden)showStart()}; /* menu changed something the home screen shows */
$('menuClose').onclick=()=>{SFX.ui();$('menuOv').hidden=true};
{let armed=0;
$('bCode').onclick=()=>{SFX.ui();$('codeOut').value=makeCode();$('codeIn').value='';armed=0;$('codeLoad').textContent='불러오기';$('menuOv').hidden=true;$('codeOv').hidden=false};
$('codeIn').oninput=()=>{armed=0;$('codeLoad').textContent='불러오기'}; /* another code: ask again */
$('codeCopy').onclick=async()=>{SFX.ui();const t=$('codeOut');t.select();let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(e2){}}toast(ok?'복사했어! 메모장이나 카톡 나에게 보내기에 붙여 둬':'코드를 길게 눌러 직접 복사해줘')};
$('codeLoad').onclick=()=>{const o=readCode($('codeIn').value);if(!o){SFX.ui();toast('코드가 이상해. 끝까지 다 붙여 넣었는지 봐줘');return}
  if(!armed){armed=1;SFX.ui();$('codeLoad').textContent=`클래스 ${o.lv} · 🍀${o.gems|0} 로 덮어쓸까? 한 번 더 눌러`;return}
  applyCode(o);$('codeOv').hidden=true;homeAgain();SFX.magic();toast(`불러왔어! 클래스 ${lv}부터 이어서 하자`)};
$('codeOv').addEventListener('click',e=>{if(e.target.id==='codeOv')$('codeOv').hidden=true})}
{let n=0,t=0;document.querySelector('#menuOv h2').addEventListener('click',()=>{const now=Date.now();n=now-t<800?n+1:1;t=now;if(n<7)return;n=0;DEV_UNLOCK=!DEV_UNLOCK;try{localStorage.setItem('cleeze.dev',DEV_UNLOCK?'1':'0')}catch(e){}renderStyles();pkInit();homeAgain();toast(DEV_UNLOCK?'개발자 모드: 전부 열림':'개발자 모드 끔: 못 뽑은 건 ???')})}
// one tap sets: keyboard ASMR (keycaps, switch sounds, keyboard theme) or back to the original beads. Each piece can still be changed on its own below.
const setPack=(st,put,lift,dn,th,msg)=>{ac();style=st;sndPut=put;sndLift=lift;sndDone=dn;theme=th;applyTheme();save();renderStyles();renderTray();drawBoard();for(let i=0;i<3;i++)SFX.put(i*.13);toast(msg)};
$('bKbd').onclick=()=>setPack('kc','k_cream','kpull','k_roll','keyboard','키보드 ASMR 모드!');
$('bOrig').onclick=()=>setPack('gloss','ppyok','soft','chime','base','기본 비즈로 돌아왔어');
$('menuOv').addEventListener('click',e=>{if(e.target.id==='menuOv')$('menuOv').hidden=true});
$('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
const WBACK=$('wBack').textContent;
function renderWin(){const fin=!!(S&&S.finished);$('winPanel').hidden=!fin;document.querySelector('.traySec').hidden=fin;if(fin&&allDone()){$('wTxt').textContent='모든 클래스 완료!';$('wMsg').textContent='끝까지 다 깼어, 진짜 대단해! 새 클래스가 나오면 여기서 이어서 할 수 있어';$('wNext').textContent='홈으로'}
  // a finished "not yet" picture goes straight on to the next one (user 12-31); the other button leaves for the current class
  const nx=fin&&S.back?nextMiss(S.back):0;$('wBack').hidden=!nx;$('wBack').textContent=WBACK;if(fin&&!allDone())$('wNext').textContent=nx?`다음 놓친 도안 (${missList().length}개 남음)`:S.photo?'클래스로 돌아가기':'다음 클래스';if(fin)bounce($('winPanel'))}
$('wBack').onclick=()=>adBreak(()=>{if(S.photo)backToLevels()});
$('wNext').onclick=()=>$('dNext').onclick();
$('dNext').onclick=()=>adBreak(()=>{$('doneOv').hidden=true;const nx=S.back?nextMiss(S.back):0;if(nx){playBack(nx);return}if(S.photo){backToLevels();return}if(allDone()){SFX.magic();showStart();return}lv++;SFX.magic();startClass()});
$('dPhoto').onclick=()=>{if(!photoOpen())return;$('doneOv').hidden=true;if(!S.photo){lv++;stash=null}save();openModal()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();agClose()}});
/* back button (user 12-17: one press closed the whole app). A spare history entry catches the press:
   top open window closes first, then the board goes back to the start screen, and on the start screen a second press within 2 s leaves */
{const guard=()=>{try{history.pushState({cz:1},'')}catch(e){}};guard();let quitAt=0;
 const OVS=['adOv','brOv','legOv','clsPop','wmOv','clsOv','colOv','lvOv','codeOv','gaOv','ftOv','agOv','modal','menuOv','doneOv'];
 addEventListener('popstate',()=>{const top=OVS.map(id=>document.getElementById(id)).find(o=>o&&!o.hidden);
  if(top){if(top.id==='adOv')$('adX').click();else if(top.id==='gaOv')$('gaClose').click();else if(top.id==='ftOv')$('ftClose').click();else if(top.id==='colOv'&&!$('colBig').hidden)$('colBack').click();else if(top.id==='modal')$('mCancel').click();else if(top.id==='legOv'){const b=top.querySelector('button');if(b)b.click();else top.hidden=true}else top.hidden=true;guard();return}
  if($('startOv').hidden){showStart();guard();return}
  if(Date.now()-quitAt<2000)return history.back();quitAt=Date.now();toast('한 번 더 누르면 나가져');guard()})}
new MutationObserver(()=>{sprites.clear();urls.clear();drawBoard();if(typeof renderTray==='function')renderTray()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-mode']});
// screen mode (user 12-17): 자동 follows the phone, or always light / always dark
function setMode(m){try{localStorage.setItem('cleeze.mode',m)}catch(e){}if(m==='auto')delete document.documentElement.dataset.mode;else document.documentElement.dataset.mode=m;document.querySelectorAll('.modeRow button').forEach(b=>b.classList.toggle('on',b.dataset.m===m))}
document.querySelectorAll('.modeRow button').forEach(b=>b.onclick=()=>{SFX.ui();setMode(b.dataset.m)});setMode((()=>{try{return localStorage.getItem('cleeze.mode')||'auto'}catch(e){return 'auto'}})());

