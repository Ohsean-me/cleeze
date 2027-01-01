/* Cleeze game, part 8 of 11: js/gacha.js. All parts share one scope and run in order (see index.html). */
/* ---------- gems & gacha ---------- */
// The first items of each list are free; the rest come out of the capsule machine (30 gems a pull).
// 배경 and 선반 come in pairs (user 12-31): same position in SHELVES and THEMES = one pair. A new one on either side needs its partner.
const SHELVES=[['base','기본 선반','#f6e6d6'],['mint','민트 초코 선반','#a8e3cf'],['lav','라벤더 꽃 선반','#cbb6f2'],['cloud','구름 선반','#dff1ff'],['lemon','레몬 소다 선반','#ffe05e'],['keyboard','키보드 선반','#c3bacf'],['starry','별밤 선반','#2b2a5c'],['wood','원목 선반','#c98f5e'],['candy','캔디 줄무늬','#ffc4da'],['gingham','체크무늬','#ffd9d9']];
const WALLS=[['base','기본 벽','#557997'],['stripe','줄무늬 벽지','repeating-linear-gradient(90deg,#557997 0 9px,#5d82a0 9px 11px,#557997 11px 18px,#d6ef84 18px 19px)'],['dot','라임 꽃점 벽지','radial-gradient(circle,#d6ef84 0 2px,transparent 2.6px) 0 0/12px 12px,#557997'],['check','체크 벽지','linear-gradient(90deg,rgba(214,239,132,.3) 50%,transparent 50%) 0 0/14px 14px,linear-gradient(rgba(214,239,132,.3) 50%,transparent 50%) 0 0/14px 14px,#557997'],['tile','페인트 벽 + 타일','linear-gradient(#557997 0 55%,#f4f8fb 55% 60%,#e7f3bf 60%)']]; /* home wallpapers (gacha, user 12-21) */ const EFFECTS=[['base','알록달록 구슬 폭죽'],['hearts','둥실 하트 풍선'],['stars','별똥별'],['bubbles','보글보글 거품'],['petals','벚꽃 바람'],...FXM_LIST];
// free from the start (user 12-15): 동글 광택 bead, 톡 살짝 pick-up, 뾱 put, 반짝 종소리 done, the base theme. Everything else comes from the capsule.
// a special bead's own sounds come with the bead (see pkHas / effPut). 'off' (no pick-up sound) is a setting, not a prize.
const FREE=new Set(['gloss','soft','ppyok','chime','base','off','kpull']);
const THEMES=[['base','블루 라임','#557997'],['mint','민트 초코','#d6f5ea'],['lav','라벤더','#ebe0ff'],['sky','하늘 구름','#dcefff'],['lemon','레몬 소다','#fff6c9'],['keyboard','키보드','#e4e0ea'],['night','밤하늘','#1d1838'],['cabin','원목 오두막','#ecd8bb'],['candyshop','캔디 가게','#ffdce8'],['picnic','피크닉 잔디밭','#cfe6a6']];
const PRIZES=[...STYLES.filter(([k])=>!FREE.has(k)).map(([k,n])=>({k,n,t:'style',w:2,label:'비즈 디자인'})),
  ...PUTS.filter(([k])=>BUNDLE.n.puts.includes(k)&&!FREE.has(k)).map(([k,n])=>({k,n,t:'put',w:3,label:'비즈 넣는 소리'})),
  ...DONES.filter(([k])=>BUNDLE.n.done.includes(k)&&!FREE.has(k)).map(([k,n])=>({k,n,t:'done',w:3,label:'색 완성 소리'})),
  ...LIFTS.filter(([k])=>!FREE.has(k)).map(([k,n])=>({k,n,t:'lift',w:3,label:'비즈 집는 소리'})),
  ...Object.entries(BUNDLE).filter(([f])=>f!=='n').flatMap(([f,B])=>B.puts.slice(1).map(k=>({k,n:(PUTS.find(x=>x[0]===k)||[,k])[1],t:'put',w:3,label:(FAM[f]||'특수비즈')+' 소리',sp:1,fam:f}))),
  ...THEMES.filter(([k])=>!FREE.has(k)).map(([k,n,c])=>({k,n,c,t:'theme',w:3,label:'배경 테마'})),
  ...SHELVES.filter(([k])=>k!=='base').map(([k,n,c])=>({k:'sh:'+k,n,c,t:'shelf',w:3,label:'선반 꾸미기'})),
  ...EFFECTS.filter(([k])=>k!=='base').map(([k,n])=>({k:'fx:'+k,n,t:'effect',w:3,label:'완성 축하 이펙트'})),   ...WALLS.filter(([k])=>k!=='base').map(([k,n,c])=>({k:'wl:'+k,n,c,t:'wall',w:3,label:'홈 벽지'})),
  ...SECRETS.map((P,i)=>({k:'sec:'+i,n:P.name,t:'secret',w:1,i,label:'비밀 도안'})).filter(q=>q.i!==GROUP_SEC),
  ...[['chick','삐약'],['bunny','솜토'],['mouse','찍콩']].map(([id,n])=>({k:'fr:'+id,n,id,t:'friend',w:1,label:'비즈 친구'}))]; /* animal friends sit on the home window sill (user 12-18) */ // the group photo is never in the capsule: it opens by clearing the whole brainrot set
const FR_IDS=FR2.ids; /* drawn in friends.js */
const COST=50/* user 12-31, was 40 */,REFUND=10;
const left_=()=>PRIZES.filter(q=>!owned.includes(q.k)&&(!q.fam||STYLES.some(([k,,f])=>f===q.fam&&has(k)))); // a special bead's extra sounds only come out once you own that bead (user 12-18) // prizes not collected yet: the capsule only ever gives these
// developer switch: tap the menu title "Cleeze" 7 times to open (or close) everything. Players see items they haven't won as ???.
let DEV_UNLOCK=(()=>{try{return localStorage.getItem('cleeze.dev')==='1'}catch(e){return false}})();
const has=k=>DEV_UNLOCK||FREE.has(k)||owned.includes(k);
function applyTheme(){const d=document.documentElement.dataset;if(theme==='base')delete d.theme;else d.theme=theme;if(shelf==='base')delete d.shelf;else d.shelf=shelf;if(wall==='base')delete d.wall;else d.wall=wall}
function renderGems(){document.querySelectorAll('.gemN').forEach(e=>e.textContent=gems);$('gaCost').classList.toggle('no',gems<gaPrice());$('gaGot').textContent=`모은 것 ${PRIZES.filter(p=>owned.includes(p.k)).length} / ${PRIZES.length}`}
function prizeArt(p){if(p.t==='junk')return`<span class="jkArt">${jkArt(p.art)}</span>`;if(p.t==='style'){const c=document.createElement('canvas');c.width=150;c.height=52;const g=c.getContext('2d');[6,12,2].forEach((ci,j)=>g.drawImage(sprite(ci,20,p.k),j*50+1,1));return`<img alt="" src="${c.toDataURL()}" style="width:150px">`}
  if(p.t==='theme'||p.t==='shelf'||p.t==='wall')return`<i class="gaSw" style="background:${p.c}"></i>`;if(p.t==='secret'){const P=SECRETS[p.i];return`<img alt="" src="${picURL({w:P.w,h:P.h,c:P.cells},140)}" style="width:140px">`}if(p.t==='friend')return`<div class="gaFr">${FR2.svg(p.id,skyNow(),true)}</div>`;if(p.t==='effect')return'<b class="gaNote">✨</b>';return'<b class="gaNote">♪</b>'}
// Capsule machine: crank the knob -> a capsule (colour = rarity) pops out -> tap it 3 times -> it bursts open.
const TIER={nor:['일반','#ffc4da'],rare:['레어 ✦','#ffcd3c'],sp:['특수 ✦✦','#a77bf0'],leg:['전설 ✦✦✦','#ff7ab6']};
// grades (user 12-15): 일반 = 젤리·하트·별·꽃 designs, themes, sounds, shelves, effects / 레어 = special beads' extra put sounds /
// 특수 = 마시멜로·푸딩·고양이 and the special bead designs (보석·유리·바다유리·키캡) / 전설 = secret pictures
const tierOf=p=>p.t==='secret'||p.t==='friend'?'leg':p.t==='style'?(famOf(p.k)==='n'?'nor':'sp'):p.sp?'rare':'nor';
const ODDS=[['nor',60],['rare',29],['sp',10],['leg',1]];
// roll the grade first (60/29/10/1, over grades that still have something you don't own), then any prize of it you don't own: never a duplicate
function rollPrize(){const left=left_(),O=ODDS.filter(([k])=>left.some(p=>tierOf(p)===k)),tot=O.reduce((a,[,w])=>a+w,0);let r=Math.random()*tot,t=O[0][0];for(const[k,w]of O){if(r<w){t=k;break}r-=w}return pick(left.filter(p=>tierOf(p)===t))}
const CAPC=['#ff9cc4','#8fe3c7','#9fd4ff','#ffe27a','#c9b3ff','#ffb98a'];
let ga=null,gaT=[];
const gaLater=(f,ms)=>gaT.push(setTimeout(f,ms));
/* 효과음 개편 3차 (user 12-22, recordings): 손잡이 = 동전 넣고 떨어짐, 전설 예고 = 작은북 드르르, 공개 일반 = 여럿이 오오~, 레어 = 짧은 박수,
   특수(sp) = 파티 나팔 + 박수 짝짝짝, 뽑기 전설 = 크래커 팡+박수 + 야호, 전설 도안 클리어(legwin) = 야호, 포춘쿠키 운세 도착(ft) = 지도 펼치기 */
const GS={tick(t=0){smp('sx_turn',t,{j:0})},
  rattle(t=0){},
  plop(t=0){smp('sx_plop',t,{j:0})}, /* 캡슐 툭 1 달걀 톡 (user 12-22) */
  tap(n){smp('sx_tap',0,{j:0})}, /* 캡슐 톡 1 플라스틱 통 톡 */
  open(){smp('sx_open',0,{j:0});SFX.magic()}, /* 캡슐 열림 5 플라스틱 딱 + 마법 */
  tease(){smp('sx_tease',0,{j:0})},
  reveal(tier){smp({nor:'sx_nor',rare:'sx_rare',sp:'sx_sp',leg:'sx_gleg',legwin:'sx_lwin',ft:'sx_ft'}[tier]||'sx_rare',0,{j:0})}};
// capsule machine sounds use the same loudness trims (reveal is trimmed per rarity)
for(const k of Object.keys(GS)){const f=GS[k];GS[k]=function(...a){const key=k==='reveal'?'gs_reveal_'+a[0]:'gs_'+k;if(SGon)return f.apply(this,a);SG=(LOUD[key]||1)*VS;SGon=true;try{return f.apply(this,a)}finally{SG=1;SGon=false}}}
function gaHint(t,pulse){const h=$('gaHint');h.textContent=t;h.classList.toggle('pulse',!!pulse)}
function gaBalls(scatter){$('gaBalls').querySelectorAll('i').forEach(b=>{b.style.transform=scatter?`translate(${(Math.random()*40-20)|0}px,${(Math.random()*-46)|0}px) rotate(${(Math.random()*360)|0}deg)`:`rotate(${b.dataset.r}deg)`})}
function gaReset(){gaT.forEach(clearTimeout);gaT=[];ga=null;$('gaRes').hidden=true;$('gaCap').hidden=true;$('gaCap').getAnimations().forEach(a=>a.cancel());$('gaFx').innerHTML='';
  $('gaMachine').className='gaMachine idle';$('gaKnob').classList.add('hl');$('gaStage').classList.remove('quake','quake2');$('gaKnob').style.transform='';$('gaKnob').disabled=false;gaBalls(false);gaHint('손잡이를 눌러봐!',true);jkDress();renderGems()}
function openGacha(){$('gaBalls').innerHTML=CAPC.concat(CAPC).slice(0,11).map((c,k)=>{const r=(k*67)%360;return`<i data-r="${r}" style="--c:${c};left:${6+(k%5)*18+(k>4&&k<10?8:0)}%;top:${k<5?62:k<10?40:20}%;--dl:${-(k*.37).toFixed(2)}s;--sp:${(2.2+(k%4)*.35).toFixed(2)}s"></i>`}).join('');gaReset();$('gaOv').hidden=false}
function gaBurst(tier,n){const fx=$('gaFx'),cols=tier==='leg'?['#ff7ab6','#ffd23f','#7be3a6','#7ad7ff','#b48cff']:tier==='sp'?['#a77bf0','#d6c2ff','#fff','#7d55d9']:tier==='rare'?['#ffcd3c','#ffe680','#fff','#ffb21f']:['#ff9cc4','#8fe3c7','#9fd4ff','#ffe27a','#fff'];
  const beads=[6,2,12,9,7,5,3,13];let h='';
  for(let k=0;k<n;k++){const a=Math.random()*Math.PI*2,r=80+Math.random()*(tier==='leg'?200:tier==='nor'?130:165),c=cols[k%cols.length],s=8+Math.random()*14,d=(.7+Math.random()*.7).toFixed(2)+'s';
    const v=`--x:150px;--y:132px;--dx:${(Math.cos(a)*r)|0}px;--dy:${(Math.sin(a)*r)|0}px;--r:${(Math.random()*540-270)|0}deg;--c:${c};--d:${d};`;
    if(k%3===0)h+=`<i class="star" style="${v}--s:${(s+6)|0}px">✦</i>`;
    else if(k%3===1)h+=`<i style="${v}--s:${s|0}px;--bg2:url(${beadURL(beads[k%beads.length])})"></i>`;
    else h+=`<i style="${v}--s:${(s*.7)|0}px"></i>`}
  fx.insertAdjacentHTML('beforeend',h);gaLater(()=>{fx.innerHTML=''},1600)}
function gaPrizeSnd(p){if(p.t==='put')return d=>{for(let i=0;i<4;i++)(SFX['p_'+p.k]||SFX.put)(d+i*.09)};if(p.t==='done')return d=>(SFX['d_'+p.k]||SFX.done)(d);if(p.t==='lift')return d=>setTimeout(()=>(SFX['l_'+p.k]||SFX.l_soft)(LCNT.has(p.k)?3:0),d*1000);return null}
function gaQuake(k){const st=$('gaStage');st.classList.remove('quake','quake2');void st.offsetWidth;st.classList.add(k)}
/* a sound only works with its own kind of bead. When the bead in use is another kind, remember it for the beads it belongs to and say so (bug 01-01: it said 장착 but nothing changed) */
const sndOn=(p,st)=>{const B=BUNDLE[famOf(st)];return p.t==='lift'?!B.lift:B[p.t==='put'?'puts':'done'].includes(p.k)};
const sndFits=p=>DEV_UNLOCK||sndOn(p,style);
function sndLater(p){const L=STYLES.map(x=>x[0]).filter(st=>has(st)&&sndOn(p,st));for(const st of L){const B=BUNDLE[famOf(st)];sndMem[st]={put:B.puts[0],done:B.done[0],lift:B.lift?B.lift(B.puts[0]):has(sndLift)?sndLift:'soft',...sndMem[st],[p.t]:p.k}}
  save();$('gaUse').hidden=true;toast(L.length?`${FAM[famOf(L[0])]}${famOf(L[0])==='n'?'':' 비즈'}로 바꾸면 이 소리가 나!`:'이 소리가 나는 비즈가 아직 없어')}
function gaShowPrize(){const{p,isNew,tier}=ga;const R=$('gaRes');R.className='gaRes '+tier;
  $('gaTier').textContent=p.tn||TIER[tier][0];$('gaArt').innerHTML=prizeArt(p);$('gaKind').textContent=p.label;$('gaName').textContent=p.n;
  $('gaNew').textContent=isNew?'':`이미 있어서 🍀${REFUND} 돌려받았어`;$('gaNew').hidden=isNew;$('gaNew').className=isNew?'gaNew':'gaDup';
  $('gaUse').hidden=!isNew||p.t==='friend';$('gaUse').textContent=p.t==='secret'?'바로 해보기':'바로 적용';$('gaUse').onclick=()=>{if(['put','done','lift'].includes(p.t)&&!sndFits(p)){sndLater(p);return}if(p.t==='style'){style=p.k;renderTray();drawBoard();homeAgain()}else if(p.t==='put'){sndPut=p.k;for(let i=0;i<4;i++)(SFX['p_'+p.k]||SFX.put)(i*.09)}else if(p.t==='done'){sndDone=p.k;(SFX['d_'+p.k]||SFX.done)()}else if(p.t==='lift'){sndLift=p.k;(SFX['l_'+p.k]||SFX.l_soft)(3)}else if(p.t==='shelf'){shelf=p.k.slice(3);applyTheme()}else if(p.t==='wall'){wall=p.k.slice(3);applyTheme()}else if(p.t==='effect'){effect=p.k.slice(3);confetti()}else if(p.t==='secret'){$('gaOv').hidden=true;gaReset();playSecret(p.i);return}else{theme=p.k;applyTheme()}save();$('gaUse').hidden=true;toast(`${p.n} 장착!`)};
  if(p.t==='junk'){$('gaNew').textContent=p.msg;$('gaNew').hidden=false;$('gaNew').className='jkMsg'}
  const snd=gaPrizeSnd(p);$('gaRes').querySelector('.gaResIn').onclick=e=>{if(e.target.closest('button')||!snd)return;ac();snd(0)};
  R.hidden=false;if(isNew)GS.reveal(tier);else SFX.drop();if(snd)snd(p.t==='lift'?.9:p.t==='done'?1:.9);
  gaHint(isNew?(tier==='leg'?'우와아 전설이야!!':tier==='sp'?'특수 등급이다!':tier==='rare'?'반짝반짝 레어!':'짜잔!'):'아깝다! 다음엔 새 거 나올 거야',false);
  if(p.t==='junk')jkCard(p); /* everything collected: junk.js */
  renderGems();$('gaKnob').disabled=false;$('gaKnob').classList.add('hl');ga.stage='done'}
function gaTap(){if(!ga||ga.stage!=='tap')return;ac();const cap=$('gaCap'),inn=cap.querySelector('.capIn');ga.taps++;
  if(ga.taps<3){GS.tap(ga.taps-1);gaQuake('quake');inn.classList.remove('w1','w2');void inn.offsetWidth;inn.classList.add(ga.taps===1?'w1':'w2');gaBurst(ga.tier,4+ga.taps*3);gaHint('톡! '.repeat(ga.taps)+'●'.repeat(ga.taps)+'○'.repeat(3-ga.taps),false);return}
  ga.stage='open';GS.tap(2);GS.open();gaQuake('quake2');cap.classList.remove('wait');
  cap.querySelector('.capT').animate([{transform:'none',opacity:1},{transform:'translate(-90px,-130px) rotate(-120deg) scale(1.2)',opacity:0}],{duration:600,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
  cap.querySelector('.capB').animate([{transform:'none',opacity:1},{transform:'translate(80px,120px) rotate(90deg) scale(1.2)',opacity:0}],{duration:600,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
  const fl=document.createElement('i');fl.className='gaFlash';if(ga.tier!=='nor')fl.style.background=ga.tier==='sp'?'radial-gradient(#fff,#c9b0ff)':ga.tier==='leg'?'radial-gradient(#fff,#ffd23f,#ff7ab6)':'radial-gradient(#fff,#ffe680)';$('gaStage').appendChild(fl);gaLater(()=>fl.remove(),600);
  gaBurst(ga.tier,ga.tier==='leg'?64:ga.tier!=='nor'?46:30);gaLater(()=>gaBurst(ga.tier,ga.tier==='nor'?10:22),280);gaLater(()=>{$('gaCap').hidden=true;gaShowPrize()},260)}
function pull(){if(ga&&ga.stage!=='done')return;
  const J=jkOn(),cost=gaPrice(); /* everything collected -> 하찮은 뽑기 (junk.js) */
  if(gems<cost){SFX.wrong();toast(`클로버가 ${cost}개 필요해! 판을 깨면 10개씩 받아`);return}
  gaReset();gems-=cost;const p=J?jkRoll():rollPrize();
  const isNew=J||!owned.includes(p.k);if(J);else if(isNew)owned.push(p.k);else gems+=REFUND;save();renderGems();
  const tier=J?p.tier:tierOf(p);ga={p,isNew,tier,taps:0,stage:'crank'};
  $('gaKnob').disabled=true;$('gaKnob').classList.remove('hl');gaHint('드르륵…',false);
  const m=$('gaMachine'),knob=$('gaKnob');m.classList.remove('idle');void knob.offsetWidth;knob.style.transform='rotate(360deg)';GS.tick();GS.rattle(.03);gaBalls(true);m.classList.add('shake');gaLater(()=>gaBalls(true),150);
  if(tier==='leg'){m.classList.add('tease');GS.tease();gaHint('어?! 뭔가 반짝반짝…!',false)}
  const drop=tier==='leg'?900:420;
  gaLater(()=>{gaBalls(false);const cap=$('gaCap');cap.className='gaCap '+tier;cap.style.setProperty('--pc',CAPC[(Math.random()*CAPC.length)|0]);cap.querySelector('.capIn').className='capIn';
    cap.querySelectorAll('span').forEach(e=>e.getAnimations().forEach(a=>a.cancel()));cap.hidden=false;
    cap.animate([{transform:'translateY(200px) scale(.4) rotate(0)'},{transform:'translateY(286px) scale(1.15,.82) rotate(240deg)',offset:.45},{transform:'translateY(262px) scale(.96,1.05) rotate(320deg)',offset:.65},{transform:'translateY(284px) scale(1.04,.96) rotate(350deg)',offset:.82},{transform:'translateY(280px) scale(1) rotate(360deg)'}],{duration:460,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'});
    gaLater(()=>{GS.plop();gaQuake('quake')},200)},drop);
  gaLater(()=>{m.classList.remove('shake','tease');m.classList.add('dim');SFX.lift(3);
    $('gaCap').animate([{transform:'translateY(280px) scale(1) rotate(360deg)'},{transform:'translateY(150px) scale(1.7) rotate(160deg)',offset:.45},{transform:'translateY(88px) scale(2.6) rotate(-12deg)',offset:.75},{transform:'translateY(100px) scale(2.35) rotate(0deg)'}],{duration:650,easing:'cubic-bezier(.3,1.2,.5,1)',fill:'forwards'});gaLater(()=>{gaQuake('quake');gaBurst(ga.tier,ga.tier==='nor'?8:16);$('gaCap').classList.add('wait')},580);
    ga.stage='tap';gaHint('캡슐을 톡톡 눌러 열어봐! ○○○',true)},drop+620)}
$('gaKnob').onclick=()=>{ac();pull()};$('gaCap').onclick=gaTap;$('gaClose').onclick=()=>{$('gaOv').hidden=true;gaReset()};$('gaResClose').onclick=()=>{SFX.ui();gaReset()};
$('bHome').onclick=()=>{SFX.ui();showStart()};
$('sGacha').onclick=()=>{ac();SFX.ui();openGacha()};
// logo beads: tap to pop 뽁, they stay popped until the start screen opens again
$('sFriends').onpointerdown=e=>{const f=e.target.closest('.f2');if(!f)return;ac();f.classList.remove('hop');void f.getBoundingClientRect();f.classList.add('hop');setTimeout(()=>f.classList.remove('hop'),640);SFX.fr_boing(0)};
$('sBeads').onpointerdown=e=>{const b=e.target.closest('i');if(!b||b.classList.contains('pop'))return;ac();b.classList.add('pop');SFX.logo_pop(0);
  const box=$('sBeads'),R=box.getBoundingClientRect(),r=b.getBoundingClientRect(),cx=r.left-R.left+r.width/2,cy=r.top-R.top+r.height/2,col=PAL[+b.dataset.c][1];
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+Math.random()*.4,d=18+Math.random()*16,q=document.createElement('b');q.style.cssText=`left:${cx-3.5}px;top:${cy-3.5}px;--c:${col};--dx:${Math.cos(a)*d|0}px;--dy:${Math.sin(a)*d|0}px`;box.appendChild(q);setTimeout(()=>q.remove(),500)}
  if(!box.querySelector('i:not(.pop)'))setTimeout(()=>{SFX.magic&&SFX.magic()},350)};

/* leaving a class board for a photo/legend/replay board: an unfinished class is kept aside, a finished one moves on to the next class
   (bug 12-21: coming back replayed the class just cleared) */
function leaveClass(){keepPast();if(S&&!S.photo){if(S.finished){lv++;stash=null}else stash=S}}
const PAST_MAX=6,sameSide=(a,b)=>a.back?a.back===b.back:!!a.secret&&!!b.secret&&a.name===b.name;
function keepPast(){if(!S||!S.photo||S.finished||past.includes(S))return;
  if(S.secret&&leftCount()===S.total&&S.tray.every(c=>c<0))return; /* a legendary only looked at: it can be opened again any time */
  past=[S,...past.filter(x=>!sameSide(x,S))].slice(0,PAST_MAX)}
/* go on with a board left halfway */
function resumePast(x){SFX.magic();leaveClass();past=past.filter(y=>y!==x);sel=null;anims.clear();view.z=1;view.x=view.y=0;S=x;resumeBoard();if(!$('startOv').hidden)hideStart()}
function playSecret(i){const P=SECRETS[i];if(!P)return;$('doneOv').hidden=true;if(S&&S.secret&&!S.finished&&S.name==='비밀 · '+P.name){hideStart();return} /* already on it: keep the beads */const kept=past.find(x=>x.secret&&x.name==='비밀 · '+P.name);if(kept){resumePast(kept);return}SFX.magic();leaveClass();startLevel({...P,cells:P.cells.slice(),name:'비밀 · '+P.name},5,{photo:true,secret:true});hideStart()}

