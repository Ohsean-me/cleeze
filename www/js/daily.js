/* Cleeze game, part 8d: js/daily.js. 일일도전 (user 12-31): one simple picture a day for the whole of 2027, on a calendar left of the capsule machine.
   Past days stay playable (DL_PAST), days to come are locked. First clear of a day pays DL_PAY clovers.
   Pictures and start layouts: www/daily.js, made by tools/gen-daily.mjs from tools/daily/*.js. */
const DL_PAY=20,DL_PAST=true,DL_KEY='cleeze.daily',DL_Y=2027,DL_DAY=864e5;
const DAILY=(window.CLEEZE_DAILY||[]).map(p=>({...decodePic(p),msg:p.m}));
window.CLEEZE_DEALS=Object.assign(window.CLEEZE_DEALS||{},window.CLEEZE_DAILY_DEALS);
let dlDone={}; /* day number (1 = 1월 1일) -> bead design it was finished with */
try{const o=JSON.parse(localStorage.getItem(DL_KEY));if(o&&typeof o==='object'&&!Array.isArray(o))dlDone=o}catch(e){}
const dlSave=()=>{try{localStorage.setItem(DL_KEY,JSON.stringify(dlDone))}catch(e){}};
let dlShift=0; /* preview page only: pretend it is this many days later */
/* today as a day number: 0 or less = not started yet. Dates are counted in UTC so summer time can never skip a day */
const dlNow=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(DL_Y,0,1))/DL_DAY)+1+dlShift};
const dlDate=k=>new Date(Date.UTC(DL_Y,0,k)),dlTxt=k=>{const d=dlDate(k);return`${d.getUTCMonth()+1}월 ${d.getUTCDate()}일`};
const dlOpen=k=>{const t=dlNow();return k>=1&&k<=DAILY.length&&(DL_PAST?k<=t:k===t)};
const dlHas=k=>!!dlDone[k],dlCount=()=>Object.keys(dlDone).filter(k=>DAILY[k-1]).length;
const dlThumbs={},dlThumb=k=>{const P=DAILY[k-1];return dlThumbs[k]||(dlThumbs[k]=picURL({w:P.w,h:P.h,c:P.cells},96))};
/* finished: marks the day, returns the clovers for it */
function dlWin(k){const first=!dlHas(k);dlDone[k]=style;dlSave();pushRecent({k:'dl',n:k});return first?DL_PAY:0}
function playDaily(k){if(!dlOpen(k))return;$('dlOv').hidden=true;$('clsPop').hidden=true;$('doneOv').hidden=true;
  if(!(S&&S.daily===k&&!S.finished)){const P=DAILY[k-1];SFX.magic();leaveClass();startLevel({...P,name:`${dlTxt(k)} · ${P.name}`},7,{photo:true,daily:k})}
  if(!$('startOv').hidden)hideStart()}
/* save code */
const dlCode=()=>ranges(Object.keys(dlDone).map(Number));
function dlFrom(t){if(typeof t!=='string')return;dlDone={};unranges(t).forEach(k=>{if(k<=366)dlDone[k]='gloss'});dlSave()}

/* ---------- home icon: a tear-off calendar with today's date, stamped once today is done ---------- */
function dlIcon(m,d,ok){return`<svg viewBox="0 0 76 74" aria-hidden="true"><rect x="7" y="12" width="62" height="59" rx="11" fill="#b9d3e6"/><rect x="7" y="9" width="62" height="58" rx="11" fill="#fff"/><path d="M7 27V20a11 11 0 0 1 11-11h40a11 11 0 0 1 11 11v7Z" fill="#ff7f9f"/>
<text x="38" y="23.5" text-anchor="middle" font-family="Jua,sans-serif" font-size="13" fill="#fff">${m}월</text><text x="38" y="58" text-anchor="middle" font-family="Jua,sans-serif" font-size="32" fill="#5a4a58">${d}</text>
${[22,54].map(x=>`<rect x="${x-3}" y="3" width="6" height="13" rx="3" fill="#8fa4b8"/><rect x="${x-3}" y="3" width="3" height="13" rx="1.5" fill="#c9d8e4"/>`).join('')}
${ok?'<g transform="translate(19 19) scale(.8) rotate(-12 54 54)"><circle cx="54" cy="54" r="14" fill="#7be3a6" stroke="#fff" stroke-width="3"/><path d="M47.500 54.500l4.500 4.500 8.500-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>':''}</svg>`}
function dlHome(){const b=$('sDaily');if(!b)return;const t=dlNow(),k=Math.min(Math.max(t,1),DAILY.length),d=dlDate(k),ok=dlHas(k)&&t<=DAILY.length;b.querySelector('.sDlM').innerHTML=dlIcon(d.getUTCMonth()+1,d.getUTCDate(),ok);b.classList.toggle('done',ok)}

/* ---------- the calendar window ---------- */
let dlM=0; /* month shown, 0-11 */
function dlRender(){const t=dlNow(),first=Math.round((Date.UTC(DL_Y,dlM,1)-Date.UTC(DL_Y,0,1))/DL_DAY)+1,days=new Date(Date.UTC(DL_Y,dlM+1,0)).getUTCDate(),lead=dlDate(first).getUTCDay();let h='',got=0;
  for(let i=0;i<lead;i++)h+='<i></i>';
  for(let i=0;i<days;i++){const k=first+i,on=dlOpen(k),ok=dlHas(k),now=k===t;if(ok)got++;
    h+=`<button class="dlD${ok?' ok':on?' go':' no'}${now?' now':''}" data-k="${k}" aria-label="${dlTxt(k)} ${ok?DAILY[k-1].name+' 완료':on?'도전하기':'아직 잠김'}">${ok?`<img alt="" src="${dlThumb(k)}">`:''}<b>${i+1}</b></button>`}
  $('dlGrid').innerHTML=h;$('dlMon').textContent=`${DL_Y}년 ${dlM+1}월`;$('dlPrev').disabled=dlM<1;$('dlNext').disabled=dlM>10;
  $('dlSub').innerHTML=`하루 하나, 깨면 🍀${DL_PAY}`;$('dlSum').textContent=`이번 달 ${got}/${days} · 모두 ${dlCount()}/${DAILY.length}`;
  const b=$('dlGo'),up=t>=1&&t<=DAILY.length&&dlHas(t);
  b.disabled=t<1||t>DAILY.length||up;b.textContent=t<1?'1월 1일에 시작해!':t>DAILY.length?'지난 날짜를 골라봐':up?'오늘 건 다 했어! 내일 또 만나':S&&S.daily===t&&!S.finished?'오늘 도전 이어하기':'오늘 도전하기';
  $('dlTest').hidden=!window.CLEEZE_FAKE_ADS;$('dlTestN').textContent=t<1?'아직 시작 전':`오늘을 ${dlTxt(Math.min(t,DAILY.length))}로 보는 중`}
function openDaily(){dlM=dlDate(Math.min(Math.max(dlNow(),1),DAILY.length)).getUTCMonth();dlRender();$('dlOv').hidden=false}
if(DAILY.length){
  $('sGacha').insertAdjacentHTML('afterend',`<button id="sDaily" class="sFt sDl" aria-label="일일도전 (클로버 ${DL_PAY}개)"><span class="sFtL sDlL">일일도전 🍀${DL_PAY}</span><span class="sFtM sDlM"></span></button>`);
  document.body.insertAdjacentHTML('beforeend',`<div id="dlOv" class="ov" hidden style="z-index:44"><div class="card dlCard"><h2>일일도전</h2><p id="dlSub" class="dlSub"></p>
<div class="dlNav"><button id="dlPrev" aria-label="지난달">‹</button><b id="dlMon"></b><button id="dlNext" aria-label="다음 달">›</button></div>
<div class="dlWk">${[...'일월화수목금토'].map(c=>`<span>${c}</span>`).join('')}</div><div id="dlGrid" class="dlGrid"></div><p id="dlSum" class="dlSum"></p>
<button id="dlGo" class="pri"></button><div class="row" style="justify-content:center;margin-top:10px"><button id="dlClose">닫기</button></div>
<div id="dlTest" class="dlTest" hidden><span id="dlTestN"></span><button data-d="1">+1일</button><button data-d="30">+30일</button><button data-d="0">원래대로</button><small>미리보기에만 있는 버튼이야</small></div></div></div>`);
  $('sDaily').onclick=()=>{ac();SFX.ui();openDaily()};
  $('dlClose').onclick=()=>{SFX.ui();$('dlOv').hidden=true};
  $('dlPrev').onclick=()=>{SFX.ui();dlM=Math.max(0,dlM-1);dlRender()};$('dlNext').onclick=()=>{SFX.ui();dlM=Math.min(11,dlM+1);dlRender()};
  $('dlGo').onclick=()=>{ac();playDaily(dlNow())};
  $('dlGrid').addEventListener('click',e=>{const b=e.target.closest('.dlD');if(!b)return;ac();const k=+b.dataset.k;if(dlHas(k)){SFX.ui();showClass('dl',k)}else if(dlOpen(k))playDaily(k);else{SFX.ui();toast(k>dlNow()?`${dlTxt(k)}에 열려!`:'지난 날짜는 못 깨')}});
  $('dlTest').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SFX.ui();const d=+b.dataset.d;if(!d)dlShift=0;else dlShift+=d+Math.max(0,1-dlNow())-(dlNow()<1?1:0);dlM=dlDate(Math.min(Math.max(dlNow(),1),DAILY.length)).getUTCMonth();dlRender();dlHome()});
  dlHome()}
