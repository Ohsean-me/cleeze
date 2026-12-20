/* Cleeze game, part 8 of 11: js/gacha.js. All parts share one scope and run in order (see index.html). */
/* ---------- gems & gacha ---------- */
// The first items of each list are free; the rest come out of the capsule machine (30 gems a pull).
const SHELVES=[['base','기본 선반','#f6e6d6'],['wood','원목 선반','#c98f5e'],['candy','캔디 줄무늬','#ffc4da'],['starry','별밤 선반','#2b2a5c'],['cloud','구름 선반','#dff1ff'],['gingham','체크무늬','#ffd9d9']];
const WALLS=[['base','기본 벽','#557997'],['stripe','줄무늬 벽지','repeating-linear-gradient(90deg,#557997 0 9px,#5d82a0 9px 11px,#557997 11px 18px,#d6ef84 18px 19px)'],['dot','라임 꽃점 벽지','radial-gradient(circle,#d6ef84 0 2px,transparent 2.6px) 0 0/12px 12px,#557997'],['check','체크 벽지','linear-gradient(90deg,rgba(214,239,132,.3) 50%,transparent 50%) 0 0/14px 14px,linear-gradient(rgba(214,239,132,.3) 50%,transparent 50%) 0 0/14px 14px,#557997'],['tile','페인트 벽 + 타일','linear-gradient(#557997 0 55%,#f4f8fb 55% 60%,#e7f3bf 60%)']]; /* home wallpapers (gacha, user 12-21) */ const EFFECTS=[['base','알록달록 구슬 폭죽'],['hearts','둥실 하트 풍선'],['stars','별똥별'],['bubbles','보글보글 거품'],['petals','벚꽃 바람']];
// free from the start (user 12-15): 동글 광택 bead, 톡 살짝 pick-up, 뾱 put, 반짝 종소리 done, the base theme. Everything else comes from the capsule.
// a special bead's own sounds come with the bead (see pkHas / effPut). 'off' (no pick-up sound) is a setting, not a prize.
const FREE=new Set(['gloss','soft','ppyok','chime','base','off','kpull']);
const THEMES=[['base','블루 라임','#557997'],['mint','민트 초코','#d6f5ea'],['lav','라벤더','#ebe0ff'],['sky','하늘 구름','#dcefff'],['lemon','레몬 소다','#fff6c9'],['keyboard','키보드','#e4e0ea'],['night','밤하늘','#1d1838']];
const PRIZES=[...STYLES.filter(([k])=>!FREE.has(k)).map(([k,n])=>({k,n,t:'style',w:2,label:'비즈 디자인'})),
  ...PUTS.filter(([k])=>BUNDLE.n.puts.includes(k)&&!FREE.has(k)).map(([k,n])=>({k,n,t:'put',w:3,label:'비즈 넣는 소리'})),
  ...DONES.filter(([k])=>BUNDLE.n.done.includes(k)&&!FREE.has(k)).map(([k,n])=>({k,n,t:'done',w:3,label:'색 완성 소리'})),
  ...LIFTS.filter(([k])=>!FREE.has(k)).map(([k,n])=>({k,n,t:'lift',w:3,label:'비즈 집는 소리'})),
  ...Object.entries(BUNDLE).filter(([f])=>f!=='n').flatMap(([f,B])=>B.puts.slice(1).map(k=>({k,n:(PUTS.find(x=>x[0]===k)||[,k])[1],t:'put',w:3,label:(FAM[f]||'특수비즈')+' 소리',sp:1,fam:f}))),
  ...THEMES.filter(([k])=>!FREE.has(k)).map(([k,n,c])=>({k,n,c,t:'theme',w:3,label:'배경 테마'})),
  ...SHELVES.filter(([k])=>k!=='base').map(([k,n,c])=>({k:'sh:'+k,n,c,t:'shelf',w:3,label:'선반 꾸미기'})),
  ...EFFECTS.filter(([k])=>k!=='base').map(([k,n])=>({k:'fx:'+k,n,t:'effect',w:3,label:'완성 축하 이펙트'})),   ...WALLS.filter(([k])=>k!=='base').map(([k,n,c])=>({k:'wl:'+k,n,c,t:'wall',w:3,label:'홈 벽지'})),
  ...SECRETS.map((P,i)=>({k:'sec:'+i,n:P.name,t:'secret',w:1,i,label:'비밀 도안'})).filter(q=>q.i!==GROUP_SEC),
  ...[['chick','삐약'],['bunny','솜토'],['bear','곰돌콩']].map(([id,n])=>({k:'fr:'+id,n,id,t:'friend',w:1,label:'비즈 친구'}))]; /* animal friends sit on the home window sill (user 12-18) */ // the group photo is never in the capsule: it opens by clearing the whole brainrot set
/* Cleeze bead friends: original characters, hand-drawn sticker look (same as icons). Outfits follow the home window time. */
const FC={y:'#ffd65a',o:'#ff9e4a',w:'#fff6f0',pk:'#ff9fc0',br:'#c98a5c',lb:'#f0d2b0',mw:'#fff0f5',pu:'#ffd877',cr:'#b0652f',jl:'#ff8fb8',mt:'#8fe0c8',st:'#ffd04d',ht:'#ff86ad',wg:'#eaf6ff',rd:'#ff6b6b',bl:'#7aa6f0',nv:'#5b6fc4',sw:'#f3d38a',sc:'#ffa94d',kn:'#ff6f7d',gd:'#ffd34d'};
const FO=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const FE=(x,y,rx,ry)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
const FSTAR=(cx,cy,R,r)=>{const P=[];for(let i=0;i<10;i++){const a=(-90+i*36)*Math.PI/180,q=i%2?r:R;P.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q])}const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],f=v=>v.toFixed(2);let s='';P.forEach((p,i)=>{const a=m(P[(i+9)%10],p),b=m(p,P[(i+1)%10]);s+=(i?'L':'M')+f(a[0])+' '+f(a[1])+'Q'+f(p[0])+' '+f(p[1])+' '+f(b[0])+' '+f(b[1])});return s+'Z'};
/* each friend: parts behind the face, face centre (fx,fy), head top (top), neck line (neck) */
const FRIENDS={
  chick:{n:'삐약',body:[['f','M30 13c-1-4 1-7 3-6-1 2-1 4-1 6Z','y'],['f',FO(30,35,17),'y'],['f','M14 37c-4 0-6 3-4 5 2 1 4 0 5-2Z','y'],['f','M46 37c4 0 6 3 4 5-2 1-4 0-5-2Z','y']],extra:[['f','M27.6 38.6h4.8l-2.4 2.6Z','o']],fx:30,fy:34,top:18,neck:42,w:17},
  bunny:{n:'솜토',body:[['f','M22 22c-3-9-1-17 3-17s4 9 1 17Z','w'],['f','M38 22c3-9 1-17-3-17s-4 9-1 17Z','w'],['f',FO(30,36,16),'w']],extra:[['q','M23 19c-1.6-5-.6-10 1.6-10s2 5 .6 10Z'],['q','M37 19c1.6-5 .6-10-1.6-10s-2 5-.6 10Z'],['k','M28.8 39.4h2.4l-1.2 1.2Z']],fx:30,fy:35,top:20,neck:43,w:16},
  bear:{n:'곰돌콩',body:[['f',FO(17.5,22,5.5),'br'],['f',FO(42.5,22,5.5),'br'],['f',FO(30,35,17),'br']],extra:[['q',FO(17.5,22,2.6)],['q',FO(42.5,22,2.6)],['f',FE(30,40.4,5.6,4),'lb'],['k',FE(30,38.8,1.7,1.2)]],fx:30,fy:33,top:18,neck:42,w:17}
};
/* outfits by window time: am 아침, day 낮, dusk 노을, night 밤, snow 눈 */
function outfit(F,t){const x=30,T=F.top,N=F.neck,W=F.w,P=[];
  if(t==='am'){P.push(['f',`M${x+5} ${T+1}c-3-4-8-4-8-1s5 3 8 1Z`,'pk'],['f',`M${x+5} ${T+1}c3-4 8-4 8-1s-5 3-8 1Z`,'pk'],['f',FO(x+5,T+1,1.8),'ht'])}
  if(t==='day'){P.push(['f',FE(x,T+2,W*.85,3.2),'sw'],['f',`M${x-8} ${T+2}c0-7 3-9.6 8-9.6s8 2.6 8 9.6Z`,'sw'],['f',`M${x-8} ${T+.4}h16v1.8h-16Z`,'rd'])}
  if(t==='dusk'){P.push(['f',`M${x-W*.8} ${N-3}h${W*1.6}a2 2 0 0 1 0 4h${-W*1.6}a2 2 0 0 1 0-4Z`,'sc'],['f',`M${x+W*.35} ${N}l2 7 3.4-1-2-6.6Z`,'sc'])}
  if(t==='night'){P.push(['f',`M${x-9} ${T+3}Q${x-2} ${T-12} ${x+12} ${T-8}L${x+9} ${T+3}Z`,'nv'],['f',`M${x-10} ${T+1.6}h20a1.6 1.6 0 0 1 0 3.2h-20a1.6 1.6 0 0 1 0-3.2Z`,'wg'],['f',FO(x+12.4,T-8,2.4),'wg'])}
  if(t==='snow'){P.push(['f',`M${x-10} ${T+4}a10 9 0 0 1 20 0Z`,'kn'],['f',`M${x-11} ${T+2.4}h22a1.8 1.8 0 0 1 0 3.6h-22a1.8 1.8 0 0 1 0-3.6Z`,'wg'],['f',FO(x,T-5,2.6),'wg'],['f',`M${x-W*.8} ${N-3}h${W*1.6}a2 2 0 0 1 0 4h${-W*1.6}a2 2 0 0 1 0-4Z`,'kn'],['f',`M${x-W*.3} ${N}l-1.6 7 3.4.6 1-7Z`,'kn'])}
  return P}
function face(F,t,stage){const{fx:x,fy:y}=F,P=[];
  if(t==='night')P.push(['l',`M${x-7.6} ${y}q2 1.8 4 0M${x+3.6} ${y}q2 1.8 4 0`]);else P.push(['k',FO(x-5.6,y,1.7)],['k',FO(x+5.6,y,1.7)],['h',FO(x-5,y-.6,.55)],['h',FO(x+6.2,y-.6,.55)]);
  P.push(['q',FE(x-9,y+3.6,2.6,1.8)],['q',FE(x+9,y+3.6,2.6,1.8)]);
  if(F!==FRIENDS.chick&&F!==FRIENDS.bear&&F!==FRIENDS.bunny)P.push(['l',`M${x-1.6} ${y+3.4}q1.6 1.6 3.2 0`]);
  if(stage>=3)P.push(['f',FSTAR(x+14,y-14,3.6,1.8),'gd']);
  return P}
function friendSVG(id,t,stage){const F=FRIENDS[id],DK='#4e3140',P=[...F.body,...F.extra,...face(F,t,stage),...outfit(F,t)];let base='',line='',fill='',det='';
  for(const[k,d,c,x]of P){const C=c&&FC[c];
    if(k==='f'){base+=`<path d="${d}"/>`;line+=`<path d="${d}" fill="${DK}" stroke="${DK}" stroke-width="2.8" stroke-linejoin="round"/>`;fill+=`<path d="${d}" fill="${C}"/>`}
    else if(k==='s'){base+=`<path d="${d}" fill="none" stroke-width="${x+4}"/>`;line+=`<path d="${d}" fill="none" stroke="${DK}" stroke-width="${x+2.6}" stroke-linecap="round"/>`;fill+=`<path d="${d}" fill="none" stroke="${C}" stroke-width="${x}" stroke-linecap="round"/>`}
    else if(k==='k')det+=`<path d="${d}" fill="${DK}"/>`;
    else if(k==='l')det+=`<path d="${d}" fill="none" stroke="${DK}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    else if(k==='q')det+=`<path d="${d}" fill="#ff7fa6" opacity=".5"/>`;
    else if(k==='h')det+=`<path d="${d}" fill="#fff" opacity=".9"/>`}
  /* line and fill are interleaved part by part so later parts (hats, ears) keep their own outline */
  let lay='';P.forEach(([k,d,c,x])=>{const C=c&&FC[c];if(k==='f')lay+=`<g filter="url(#icwob)"><path d="${d}" fill="${DK}" stroke="${DK}" stroke-width="2.8" stroke-linejoin="round"/></g><path d="${d}" fill="${C}"/>`;else if(k==='s')lay+=`<g filter="url(#icwob)"><path d="${d}" fill="none" stroke="${DK}" stroke-width="${x+2.6}" stroke-linecap="round"/></g><path d="${d}" fill="none" stroke="${C}" stroke-width="${x}" stroke-linecap="round"/>`});
  const sc=stage===1?.82:stage===2?1:1.08;
  return`<svg viewBox="0 -6 60 66" class="bf" aria-hidden="true"><g transform="translate(30 60) scale(${sc}) translate(-30 -60)"><g fill="#fff" stroke="#fff" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round" filter="url(#icwob)" style="filter:url(#icwob) drop-shadow(0 1px 1px rgba(90,50,70,.35))">${base}</g>${lay}<g filter="url(#icwob)">${det}</g></g></svg>`}
/* 비즈 친구 새 그림 후보 (user 12-18: hand-sketch look, little idle moves, tap = 뽀용) */
const SK={
 A:{n:'A 연필 스케치',d:'연필로 두 번 그은 듯한 선, 연한 색, 아래쪽에 빗금 그림자'},
 B:{n:'B 크레용',d:'몸 색보다 진한 크레용 선, 크레용 결이 보이는 색칠'},
 C:{n:'C 사인펜 낙서',d:'굵은 사인펜 선에 색이 살짝 삐져나간 낙서 느낌'}};
const dk=(h,t)=>{const n=parseInt(h.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>Math.round(v*(1-t)));return`rgb(${c})`};
function friendSketch(id,t,st){const F=FRIENDS[id],L='#5a4650',fc=face(F,t,2),eyes=t==='night'?[]:fc.slice(0,4),rest=t==='night'?fc:fc.slice(4),P=[...F.body,...F.extra,...outfit(F,t)];
  const parts=P.filter(p=>p[0]==='f'||p[0]==='s');let g='';
  const detail=list=>list.map(([k,d])=>k==='k'?`<path d="${d}" fill="${L}"/>`:k==='l'?`<path d="${d}" fill="none" stroke="${L}" stroke-width="1.3" stroke-linecap="round"/>`:k==='q'?`<path d="${d}" fill="#ff7fa6" opacity=".45"/>`:k==='h'?`<path d="${d}" fill="#fff"/>`:'').join('');
  for(const[k,d,c,x]of P){const C=c&&FC[c];if(k!=='f'&&k!=='s'){continue}
    const isS=k==='s',fillA=isS?`fill="none" stroke="${C}" stroke-width="${x}" stroke-linecap="round"`:`fill="${C}"`;
    if(st==='A'){g+=`<path d="${d}" ${isS?fillA:`fill="${C}" opacity=".78"`}/>`+(isS?'':`<path d="${d}" fill="url(#hatch)" opacity=".5" clip-path="none"/>`)+`<g filter="url(#skA1)"><path d="${d}" fill="none" stroke="${L}" stroke-width="1.1" stroke-linejoin="round"/></g><g filter="url(#skA2)"><path d="${d}" fill="none" stroke="${L}" stroke-width=".7" opacity=".7"/></g>`}
    if(st==='B'){const D=dk(C,.35);g+=`<g filter="url(#skB)"><path d="${d}" ${fillA}/></g><g filter="url(#skA1)"><path d="${d}" fill="none" stroke="${D}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></g>`}
    if(st==='C'){g+=`<g transform="translate(1.2 1)"><path d="${d}" ${fillA}/></g><g filter="url(#skA1)"><path d="${d}" fill="none" stroke="#3b2a33" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g>`}}
  const ex=F.fx,ey=F.fy;
  return`<svg viewBox="0 -6 60 66" class="fr2 st${st} fr-${id}" aria-hidden="true" data-fr="${id}"><g class="frB">${g}<g filter="url(#skA1)">${detail(rest)}</g><g class="blink" style="transform-origin:${ex}px ${ey}px">${detail(eyes)}</g></g></svg>`}
const FR_IDS=['chick','bunny','bear'];
const COST=40,REFUND=10;
const left_=()=>PRIZES.filter(q=>!owned.includes(q.k)&&(!q.fam||STYLES.some(([k,,f])=>f===q.fam&&has(k)))); // a special bead's extra sounds only come out once you own that bead (user 12-18) // prizes not collected yet: the capsule only ever gives these
// developer switch: tap the menu title "Cleeze" 7 times to open (or close) everything. Players see items they haven't won as ???.
let DEV_UNLOCK=(()=>{try{return localStorage.getItem('cleeze.dev')==='1'}catch(e){return false}})();
const has=k=>DEV_UNLOCK||FREE.has(k)||owned.includes(k);
function applyTheme(){const d=document.documentElement.dataset;if(theme==='base')delete d.theme;else d.theme=theme;if(shelf==='base')delete d.shelf;else d.shelf=shelf;if(wall==='base')delete d.wall;else d.wall=wall}
function renderGems(){document.querySelectorAll('.gemN').forEach(e=>e.textContent=gems);$('gaCost').classList.toggle('no',gems<COST||!left_().length);$('gaGot').textContent=`모은 것 ${PRIZES.filter(p=>owned.includes(p.k)).length} / ${PRIZES.length}`}
function prizeArt(p){if(p.t==='style'){const c=document.createElement('canvas');c.width=150;c.height=52;const g=c.getContext('2d');[6,12,2].forEach((ci,j)=>g.drawImage(sprite(ci,20,p.k),j*50+1,1));return`<img alt="" src="${c.toDataURL()}" style="width:150px">`}
  if(p.t==='theme'||p.t==='shelf'||p.t==='wall')return`<i class="gaSw" style="background:${p.c}"></i>`;if(p.t==='secret'){const P=SECRETS[p.i];return`<img alt="" src="${picURL({w:P.w,h:P.h,c:P.cells},140)}" style="width:140px">`}if(p.t==='friend')return`<div class="gaFr">${friendSketch(p.id,skyNow(),'B')}</div>`;if(p.t==='effect')return'<b class="gaNote">✨</b>';return'<b class="gaNote">♪</b>'}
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
const GS={tick(t=0){tone(1500,{t,d:.025,type:'square',v:.05});tone(520,{t:t+.015,d:.05,type:'triangle',v:.12})},
  rattle(t=0){for(let i=0;i<5;i++)tone(700+Math.random()*900,{t:t+i*.05+Math.random()*.02,d:.04,type:'triangle',v:.06})},
  plop(t=0){tone(420,{t,d:.16,f2:180,v:.22});tone(300,{t:t+.17,d:.1,f2:160,v:.12});tone(260,{t:t+.3,d:.07,f2:150,v:.06})},
  tap(n){const b=[660,880,1175][n]||1175;tone(b,{d:.1,type:'triangle',v:.16,f2:b*1.5});tone(b*2,{t:.04,d:.08,v:.05})},
  open(){tone(1600,{d:.12,f2:300,type:'square',v:.06});tone(200,{d:.2,f2:60,v:.25});SFX.magic()},
  tease(){[1319,1568,1976,2637].forEach((f,i)=>tone(f,{t:i*.07,d:.25,v:.07}))},
  reveal(tier){if(tier==='nor'){SFX.win();return}
    if(tier==='rare'||tier==='sp'){SFX.win();[1568,1976,2349,2637,3136].forEach((f,i)=>tone(f,{t:.6+i*.06,d:.2,v:.07}));return}
    [[523,659,784],[587,740,880],[659,831,988],[784,988,1175,1568]].forEach((ch,k)=>ch.forEach(f=>tone(f,{t:k*.18,d:k===3?.9:.2,type:'triangle',v:.1})));
    for(let i=0;i<18;i++)tone(1600+Math.random()*2200,{t:.75+i*.06,d:.14,v:.045})}};
// capsule machine sounds use the same loudness trims (reveal is trimmed per rarity)
for(const k of Object.keys(GS)){const f=GS[k];GS[k]=function(...a){const key=k==='reveal'?'gs_reveal_'+a[0]:'gs_'+k;if(SGon)return f.apply(this,a);SG=(LOUD[key]||1)*VS;SGon=true;try{return f.apply(this,a)}finally{SG=1;SGon=false}}}
function gaHint(t,pulse){const h=$('gaHint');h.textContent=t;h.classList.toggle('pulse',!!pulse)}
function gaBalls(scatter){$('gaBalls').querySelectorAll('i').forEach(b=>{b.style.transform=scatter?`translate(${(Math.random()*40-20)|0}px,${(Math.random()*-46)|0}px) rotate(${(Math.random()*360)|0}deg)`:`rotate(${b.dataset.r}deg)`})}
function gaReset(){gaT.forEach(clearTimeout);gaT=[];ga=null;$('gaRes').hidden=true;$('gaCap').hidden=true;$('gaCap').getAnimations().forEach(a=>a.cancel());$('gaFx').innerHTML='';
  $('gaMachine').className='gaMachine idle';$('gaKnob').classList.add('hl');$('gaStage').classList.remove('quake','quake2');$('gaKnob').style.transform='';$('gaKnob').disabled=false;gaBalls(false);gaHint('손잡이를 눌러봐!',true);renderGems()}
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
function gaShowPrize(){const{p,isNew,tier}=ga;const R=$('gaRes');R.className='gaRes '+tier;
  $('gaTier').textContent=TIER[tier][0];$('gaArt').innerHTML=prizeArt(p);$('gaKind').textContent=p.label;$('gaName').textContent=p.n;
  $('gaNew').textContent=isNew?'':`이미 있어서 🍀${REFUND} 돌려받았어`;$('gaNew').hidden=isNew;$('gaNew').className=isNew?'gaNew':'gaDup';
  $('gaUse').hidden=!isNew||p.t==='friend';$('gaUse').textContent=p.t==='secret'?'바로 해보기':'바로 적용';$('gaUse').onclick=()=>{if(p.t==='style'){style=p.k;renderTray();drawBoard()}else if(p.t==='put'){sndPut=p.k;for(let i=0;i<4;i++)(SFX['p_'+p.k]||SFX.put)(i*.09)}else if(p.t==='done'){sndDone=p.k;(SFX['d_'+p.k]||SFX.done)()}else if(p.t==='lift'){sndLift=p.k;(SFX['l_'+p.k]||SFX.l_soft)(3)}else if(p.t==='shelf'){shelf=p.k.slice(3);applyTheme()}else if(p.t==='wall'){wall=p.k.slice(3);applyTheme()}else if(p.t==='effect'){effect=p.k.slice(3);confetti()}else if(p.t==='secret'){$('gaOv').hidden=true;gaReset();playSecret(p.i);return}else{theme=p.k;applyTheme()}save();$('gaUse').hidden=true;toast(`${p.n} 장착!`)};
  const snd=gaPrizeSnd(p);$('gaRes').querySelector('.gaResIn').onclick=e=>{if(e.target.closest('button')||!snd)return;ac();snd(0)};
  R.hidden=false;if(isNew)GS.reveal(tier);else SFX.drop();if(snd)snd(p.t==='lift'?.9:p.t==='done'?1:.9);
  gaHint(isNew?(tier==='leg'?'우와아 전설이야!!':tier==='sp'?'특수 등급이다!':tier==='rare'?'반짝반짝 레어!':'짜잔!'):'아깝다! 다음엔 새 거 나올 거야',false);
  renderGems();$('gaKnob').disabled=false;$('gaKnob').classList.add('hl');ga.stage='done'}
function gaTap(){if(!ga||ga.stage!=='tap')return;ac();const cap=$('gaCap'),inn=cap.querySelector('.capIn');ga.taps++;
  if(ga.taps<3){GS.tap(ga.taps-1);gaQuake('quake');inn.classList.remove('w1','w2');void inn.offsetWidth;inn.classList.add(ga.taps===1?'w1':'w2');gaBurst(ga.tier,4+ga.taps*3);gaHint('톡! '.repeat(ga.taps)+'●'.repeat(ga.taps)+'○'.repeat(3-ga.taps),false);return}
  ga.stage='open';GS.tap(2);GS.open();gaQuake('quake2');cap.classList.remove('wait');
  cap.querySelector('.capT').animate([{transform:'none',opacity:1},{transform:'translate(-90px,-130px) rotate(-120deg) scale(1.2)',opacity:0}],{duration:600,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
  cap.querySelector('.capB').animate([{transform:'none',opacity:1},{transform:'translate(80px,120px) rotate(90deg) scale(1.2)',opacity:0}],{duration:600,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
  const fl=document.createElement('i');fl.className='gaFlash';if(ga.tier!=='nor')fl.style.background=ga.tier==='sp'?'radial-gradient(#fff,#c9b0ff)':ga.tier==='leg'?'radial-gradient(#fff,#ffd23f,#ff7ab6)':'radial-gradient(#fff,#ffe680)';$('gaStage').appendChild(fl);gaLater(()=>fl.remove(),600);
  gaBurst(ga.tier,ga.tier==='leg'?64:ga.tier!=='nor'?46:30);gaLater(()=>gaBurst(ga.tier,ga.tier==='nor'?10:22),280);gaLater(()=>{$('gaCap').hidden=true;gaShowPrize()},260)}
function pull(){if(ga&&ga.stage!=='done')return;
  if(!left_().length){SFX.wrong();toast('뽑기 상품을 전부 모았어! 🎉');return}
  if(gems<COST){SFX.wrong();toast(`클로버가 ${COST}개 필요해! 판을 깨면 10개씩 받아`);return}
  gaReset();gems-=COST;const p=rollPrize();
  const isNew=!owned.includes(p.k);if(isNew)owned.push(p.k);else gems+=REFUND;save();renderGems();
  const tier=tierOf(p);ga={p,isNew,tier,taps:0,stage:'crank'};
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
$('sFriends').onpointerdown=e=>{const f=e.target.closest('.fr2');if(!f)return;ac();f.classList.remove('boing');void f.getBoundingClientRect();f.classList.add('boing');SFX.fr_boing(0)};
$('sBeads').onpointerdown=e=>{const b=e.target.closest('i');if(!b||b.classList.contains('pop'))return;ac();b.classList.add('pop');(SFX.p_bubble||SFX.put)(0);
  const box=$('sBeads'),R=box.getBoundingClientRect(),r=b.getBoundingClientRect(),cx=r.left-R.left+r.width/2,cy=r.top-R.top+r.height/2,col=PAL[+b.dataset.c][1];
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+Math.random()*.4,d=18+Math.random()*16,q=document.createElement('b');q.style.cssText=`left:${cx-3.5}px;top:${cy-3.5}px;--c:${col};--dx:${Math.cos(a)*d|0}px;--dy:${Math.sin(a)*d|0}px`;box.appendChild(q);setTimeout(()=>q.remove(),500)}
  if(!box.querySelector('i:not(.pop)'))setTimeout(()=>{SFX.magic&&SFX.magic()},350)};

/* leaving a class board for a photo/legend/replay board: an unfinished class is kept aside, a finished one moves on to the next class
   (bug 12-21: coming back replayed the class just cleared) */
function leaveClass(){if(S&&!S.photo){if(S.finished){lv++;stash=null}else stash=S}}
function playSecret(i){const P=SECRETS[i];if(!P)return;$('doneOv').hidden=true;SFX.magic();leaveClass();startLevel({...P,cells:P.cells.slice(),name:'비밀 · '+P.name},5,{photo:true,secret:true});hideStart()}

