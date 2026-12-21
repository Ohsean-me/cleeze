/* Cleeze game, part 8b: js/fortune.js. 오늘의 운세 (user 12-21): a fortune cookie next to the capsule machine on the home screen.
   10 clovers, once a day; after today's cookie it turns grey (tap it to see today's fortune again).
   Self-contained: the same code runs in the preview's candidate tab. FT_ICON = home icon look 'A' / 'B' / 'C'. */
const FT_KEY='cleeze.ft',FT_COST=10;
let FT_ICON='A';
const FT_PAL=[['흰색','#fbfaf7'],['크림','#fff0c2'],['노랑','#ffd23f'],['주황','#ff9a3c'],['빨강','#ee4545'],['딸기우유','#ffa8c0'],['핑크','#ff5f9c'],['라벤더','#c8a8ff'],['보라','#8757d6'],['하늘','#8fd4ff'],['파랑','#3b7ddd'],['남색','#283a7a'],['민트','#8ce8c6'],['초록','#4bbd68'],['진초록','#2b7a4b'],['베이지','#e9c59c'],['갈색','#98613d'],['회색','#b6b6c0'],['진회색','#5d5f70'],['검정','#24242c'],['버건디','#a8283d']];
const FT_MSG=[
 '오늘은 작은 일이 하나씩 딱딱 맞아떨어지는 날이야',
 '천천히 해도 괜찮아. 한 알씩 넣다 보면 그림이 돼',
 '반가운 연락이 하나 올지도 몰라',
 '오늘 고른 색이 생각보다 잘 어울릴 거야',
 '쉬어 가는 것도 실력이야. 따뜻한 거 한 잔 어때?',
 '미뤄 둔 일 하나를 끝내면 마음이 가벼워져',
 '오늘은 웃을 일이 평소보다 하나 더 많아',
 '작은 칭찬이 하루를 반짝이게 해 줄 거야',
 '길을 걷다 예쁜 걸 발견하는 날이야',
 '헷갈릴 땐 처음 마음을 따라가 봐',
 '오늘 만난 사람에게 좋은 기운을 나눠 줄 수 있어',
 '맛있는 걸 먹게 될 운이야. 기대해도 좋아',
 '잘 안 풀리던 게 갑자기 술술 풀릴지도',
 '오늘의 너는 평소보다 손이 빨라',
 '조금 느려도 끝까지 가면 다 채워져',
 '생각지 못한 선물 같은 순간이 찾아와',
 '좋아하는 노래가 우연히 들려올 거야',
 '오늘은 정리 운이 좋아. 하나만 치워 봐',
 '빈칸은 곧 채워질 자리일 뿐이야',
 '너의 꼼꼼함이 빛을 보는 날이야',
 '말랑말랑한 마음으로 보내면 다 잘 될 거야',
 '하늘을 한 번 올려다보면 기분이 좋아져',
 '오늘 한 다짐은 오래 갈 거야',
 '누군가 너를 떠올리며 웃고 있어',
 '새로 시작하기 딱 좋은 날이야',
 '잠깐 멈춰서 숨 한 번 크게. 그거면 충분해',
 '기다리던 소식이 가까워지고 있어',
 '오늘은 운이 동글동글 굴러들어 와',
 '작은 행운이 주머니에 쏙 들어오는 날',
 '실수해도 괜찮아. 다시 집으면 되니까',
 '오늘의 행운은 맨 처음 한 일에 숨어 있어',
 '반짝이는 생각이 떠오를 거야. 메모해 둬',
 '포근한 하루가 될 거야. 일찍 자면 더 좋아',
 '오늘은 고민보다 실행! 생각보다 쉬워',
 '익숙한 길에서 새로운 걸 보게 돼',
 '오늘은 친구에게 먼저 말 걸어 보기 좋은 날',
 '노력한 만큼 착착 쌓이는 날이야',
 '달콤한 간식 하나가 행운을 불러와',
 '마음에 드는 걸 하나 발견하게 될 거야',
 '오늘은 너에게 조금 더 다정해도 돼',
 '구름 사이로 해가 나오듯 기분이 맑아져',
 '느긋하게 가도 도착하는 곳은 같아',
 '오늘의 너는 꽤 멋져. 거울 한 번 봐',
 '작게 시작한 게 크게 자라는 날이야',
 '좋은 기운이 비즈처럼 줄줄이 이어져',
 '오늘은 고르는 것마다 정답이야',
 '피곤했던 만큼 푹 쉬는 운이 있어',
 '웃음 한 번이 다음 웃음을 데려와',
 '오늘은 행운이 색깔별로 정리되어 찾아와',
 '머리가 맑아서 뭐든 잘 보이는 날',
 '오늘 하루도 한 칸 한 칸 예쁘게 채워질 거야',
 '좋은 일은 생각보다 가까이에 있어',
 '반가운 얼굴을 보게 될지도 몰라',
 '살짝 용기 내면 기분 좋은 일이 생겨',
 '오늘은 끝까지 해내는 힘이 넘쳐',
 '작은 친절이 큰 고마움으로 돌아와',
 '평범한 하루 속에 반짝이는 순간이 숨어 있어',
 '오늘은 무엇이든 딱 알맞게 맞아들어가',
 '나만의 속도로 가면 그게 정답이야',
 '오늘의 행운 지수, 생각보다 훨씬 높아!'];
function ftDay(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function ftGet(){try{const f=JSON.parse(localStorage.getItem(FT_KEY));return f&&f.d===ftDay()?f:null}catch(e){return null}}
/* a new fortune for today: never the same line or colour as the last one */
function ftNew(){let last=null;try{last=JSON.parse(localStorage.getItem(FT_KEY))}catch(e){}
  let m,c;do{m=(Math.random()*FT_MSG.length)|0}while(last&&m===last.m);do{c=(Math.random()*FT_PAL.length)|0}while(last&&c===last.c);
  const r=Math.random(),s=r<.35?3:r<.75?4:5;return{d:ftDay(),m,c,s}}
function ftSave(f){try{localStorage.setItem(FT_KEY,JSON.stringify(f))}catch(e){}}
function ftBead(c){if(typeof beadURL==='function')return`<img class="ftBd" alt="" src="${beadURL(c)}">`;const h=FT_PAL[c][1];return`<i class="ftBd" style="background:radial-gradient(circle at 34% 30%,#fff 0 12%,transparent 13%),radial-gradient(circle at 50% 45%,${h} 55%,color-mix(in srgb,${h},#000 22%) 72%)"></i>`}
function ftCardHTML(f){const d=new Date(),L=[1,2,3,4,5].map(i=>`<span class="${i>f.s?'off':''}">🍀</span>`).join('');
  return`<div class="ftCard"><small class="ftDate">${d.getMonth()+1}월 ${d.getDate()}일 · 오늘의 운세</small><div class="ftLuck" aria-label="행운 ${f.s}/5">${L}</div><p class="ftMsg">${FT_MSG[f.m]}</p><div class="ftCol">${ftBead(f.c)}<span>행운의 색 <b>${FT_PAL[f.c][0]}</b></span></div><p class="ftNext">내일 또 뽑을 수 있어</p><button class="ftOk">닫기</button></div>`}
/* the cookie: folded crescent, paper slip peeking out of the fold. Cracks show on the 1st and 2nd tap. */
const FT_CK=`<path d="M22 62C34 50 46 46 60 46 74 46 86 50 98 62 86 58 74 57 60 58 46 57 34 58 22 62Z" fill="#d8933e" stroke="#4e3140" stroke-width="3" stroke-linejoin="round"/>
<path d="M60 52l14 16-4 4-13-15z" fill="#fff" stroke="#4e3140" stroke-width="2" stroke-linejoin="round"/><path d="M63 58l6 7" stroke="#ff7a9a" stroke-width="1.6" stroke-linecap="round"/>
<path d="M22 62C10 50 10 26 32 16 42 11 52 11 60 14 68 11 78 11 88 16 110 26 110 50 98 62 86 50 74 44 60 44 46 44 34 50 22 62Z" fill="#f4c46a" stroke="#4e3140" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M60 15C56 26 57 36 60 44" fill="none" stroke="#c98a3a" stroke-width="2.6" stroke-linecap="round"/>
<path d="M24 34C26 26 32 20 40 18" fill="none" stroke="#fff6d8" stroke-width="3.4" stroke-linecap="round"/><path d="M80 18C86 19 92 23 95 28" fill="none" stroke="#fff6d8" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
const FT_CRACK=`<path class="crack a" d="M34 18l6 9-5 5 7 8" fill="none" stroke="#4e3140" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path class="crack b" d="M88 19l-6 9 6 5-6 8" fill="none" stroke="#4e3140" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const FT_STK=`<g fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"><path d="M22 62C10 50 10 26 32 16 42 11 52 11 60 14 68 11 78 11 88 16 110 26 110 50 98 62L74 74 60 60 22 62Z"/></g>`;
/* home icon looks (candidates): A 쪽지 삐죽 쿠키 / B 리본 봉지 쿠키 / C 접시 위 쿠키 */
const FT_ICONS={
 A:{n:'A 쪽지 삐죽 쿠키',d:'쿠키 하나에 운세 쪽지가 삐죽. 제일 단순하고 또렷해',svg:`<svg viewBox="0 0 120 84" class="ftIc" aria-hidden="true">${FT_STK}${FT_CK}</svg>`},
 B:{n:'B 리본 봉지 쿠키',d:'투명 봉지에 담고 라임 리본으로 묶은 선물 느낌',svg:`<svg viewBox="0 0 120 96" class="ftIc" aria-hidden="true"><path d="M22 30C20 26 30 22 38 22h44c8 0 18 4 16 8l6 54c0 6-6 10-12 10H28c-6 0-12-4-12-10Z" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><g transform="translate(14 26) scale(.78)">${FT_CK}</g><path d="M30 30c10 4 50 4 60 0" fill="none" stroke="#fff" stroke-width="2.4" opacity=".8"/><path d="M60 22c-8-10-22-12-20-3 2 6 14 5 20 3Zm0 0c8-10 22-12 20-3-2 6-14 5-20 3Z" fill="#d6ef84" stroke="#4e3140" stroke-width="2.6" stroke-linejoin="round"/><path d="M57 22l-6 12M63 22l6 12" stroke="#4e3140" stroke-width="5" stroke-linecap="round"/><path d="M57 22l-6 12M63 22l6 12" stroke="#d6ef84" stroke-width="2.6" stroke-linecap="round"/><circle cx="60" cy="22" r="4" fill="#d6ef84" stroke="#4e3140" stroke-width="2.4"/><path d="M28 44v26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>`},
 C:{n:'C 접시 위 쿠키',d:'작은 접시에 쿠키를 올리고 반짝반짝. 간식 느낌',svg:`<svg viewBox="0 0 120 96" class="ftIc" aria-hidden="true"><ellipse cx="60" cy="80" rx="52" ry="12" fill="#fff" stroke="#4e3140" stroke-width="3"/><ellipse cx="60" cy="78" rx="36" ry="6" fill="#e8eef4"/><g transform="translate(6 10) scale(.9)">${FT_STK}${FT_CK}</g><path d="M104 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#ffd36b" stroke="#4e3140" stroke-width="2" stroke-linejoin="round"/><path d="M14 30l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#fff"/></svg>`}};
const FT_CSS=`
.ftHost{position:absolute;inset:0}
.ftHost .ftObj{position:absolute;left:150px;top:150px;width:180px;margin:-60px 0 0 -90px;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.ftHost .ftObj svg{display:block;width:100%;height:auto;overflow:visible}
.ftObj.bob svg{animation:ftBob 1.1s ease-in-out infinite}
.ftObj.wig svg{animation:ftWig .32s}
.ftObj .crack{opacity:0;transition:opacity .12s}.ftObj.c1 .crack.a,.ftObj.c2 .crack{opacity:1}
.ftTag{position:absolute;left:150px;top:62px;transform:translateX(-50%);font-family:Jua,sans-serif;font-size:15px;line-height:1;white-space:nowrap;background:#fff;color:#5a4030;border:2px solid #ffd36b;border-radius:99px;padding:4px 10px;box-shadow:0 2px 0 rgba(0,0,0,.12);pointer-events:none;animation:ftTagF 2.2s ease-in-out infinite}
.ftTag.no{color:#999;border-color:#bbb}
.ftHalf{position:absolute;left:150px;top:150px;width:180px;margin:-60px 0 0 -90px;pointer-events:none}.ftHalf svg{display:block;width:100%;height:auto}
.ftCard{position:relative;width:236px;padding:16px 16px 14px;border-radius:20px;background:#fffaf0;color:#4a3b45;border:3px solid #ffd36b;box-shadow:0 6px 0 rgba(0,0,0,.18),0 0 24px rgba(255,214,107,.55);text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}
.ftCard .ftDate{font-family:Jua,sans-serif;font-size:15px;color:#c0873a}
.ftCard .ftLuck{font-size:20px;letter-spacing:2px;line-height:1}.ftCard .ftLuck .off{opacity:.22;filter:grayscale(1)}
.ftCard .ftMsg{margin:0;font-family:"IBM Plex Sans KR","Gowun Dodum",sans-serif;font-weight:500;font-size:17px;line-height:1.45;word-break:keep-all;color:#4a3b45}
.ftCard .ftCol{display:flex;align-items:center;gap:8px;font-family:Jua,sans-serif;font-size:15px;padding:4px 12px 4px 6px;border-radius:99px;background:#fff1d0}
.ftCard .ftCol b{font-weight:400;color:#c0873a}
.ftCard .ftBd{width:26px;height:26px;border-radius:50%;display:block}
.ftCard .ftNext{margin:0;font-size:12px;color:#a8968f}
.ftCard .ftOk{min-height:40px;padding:0 22px;border-radius:99px;border:none;background:#ffd36b;color:#5a4030;font-family:Jua,sans-serif;font-size:16px;cursor:pointer;box-shadow:none}
.ftRays{position:absolute;left:150px;top:160px;width:440px;height:440px;margin:-220px;border-radius:50%;pointer-events:none;background:repeating-conic-gradient(rgba(255,214,107,.6) 0 9deg,transparent 9deg 22deg);-webkit-mask:radial-gradient(closest-side,#000 25%,transparent);mask:radial-gradient(closest-side,#000 25%,transparent);animation:ftSpin 9s linear infinite}
.ftWrap{position:absolute;left:150px;top:160px;translate:-50% -50%}
.ftIc{display:block;width:100%;height:auto;overflow:visible}
@keyframes ftSpin{to{rotate:360deg}}
@keyframes ftWig{0%,100%{rotate:0deg}25%{rotate:-8deg}75%{rotate:8deg}}
@keyframes ftBob{0%,100%{translate:0 0}50%{translate:0 -7px}}
@keyframes ftTagF{0%,100%{translate:-50% 0}50%{translate:-50% -5px}}
`;
function ftCss(){if(document.getElementById('ftCss'))return;const s=document.createElement('style');s.id='ftCss';s.textContent=FT_CSS;document.head.appendChild(s)}
/* the finished card in the middle of the stage, light rays behind */
function ftReveal(host,f,snd,onClose){const r=document.createElement('i');r.className='ftRays';const w=document.createElement('div');w.className='ftWrap';w.innerHTML=ftCardHTML(f);host.append(r,w);
  w.animate([{scale:.3,opacity:0},{scale:1.08,opacity:1,offset:.7},{scale:1}],{duration:520,easing:'cubic-bezier(.3,1.4,.5,1)'});
  w.querySelector('.ftOk').onclick=e=>{e.stopPropagation();snd.ui&&snd.ui();onClose&&onClose()};return w}
/* stage 300 x 330: a big cookie bobs with a 🍀10 tag. pay() is asked on the first tap (false = not enough clovers, nothing happens).
   3 taps: wiggle + cracks, then the halves fly apart, a slip unrolls and turns into the card.
   snd = {tap(n),open(),reveal(),ui(),hint(text,pulse),burst(n)} */
function ftStage(host,snd,pay,onClose,cost){ftCss();host.innerHTML='';host.classList.add('ftHost');const H=snd.hint||(()=>{});
  const o=document.createElement('div');o.className='ftObj bob';o.innerHTML=`<svg viewBox="0 0 120 84">${FT_STK}${FT_CK}${FT_CRACK}</svg>`;
  const tag=document.createElement('span');tag.className='ftTag';tag.textContent='🍀'+cost;host.append(o,tag);
  H('쿠키를 톡톡 눌러 깨봐! ○○○',true);let taps=0,f=null;
  o.onclick=()=>{if(taps>=3)return;if(!taps){f=pay();if(!f)return;tag.remove()}taps++;snd.tap&&snd.tap(taps-1);
    o.classList.remove('wig');void o.offsetWidth;o.classList.add('wig');o.classList.add(taps===1?'c1':'c2');
    if(taps<3){H('톡! '.repeat(taps)+'●'.repeat(taps)+'○'.repeat(3-taps),false);snd.burst&&snd.burst(4+taps*3);return}
    o.remove();snd.open&&snd.open();snd.burst&&snd.burst(26);
    [-1,1].forEach(s=>{const h=document.createElement('div');h.className='ftHalf';h.innerHTML=`<svg viewBox="0 0 120 84"><defs><clipPath id="ftc${s}"><rect x="${s<0?0:60}" y="0" width="60" height="84"/></clipPath></defs><g clip-path="url(#ftc${s})">${FT_CK}</g></svg>`;host.append(h);
      h.animate([{transform:'none',opacity:1},{transform:`translate(${s*70}px,${40}px) rotate(${s*70}deg)`,opacity:0}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});setTimeout(()=>h.remove(),640)});
    const slip=document.createElement('div');slip.className='ftWrap';slip.innerHTML='<div style="width:236px;height:26px;border-radius:4px;background:#fffaf0;box-shadow:0 2px 0 rgba(0,0,0,.15)"></div>';host.append(slip);
    slip.animate([{transform:'scaleX(.08) rotate(40deg)',opacity:1},{transform:'scaleX(1) rotate(0)',opacity:1,offset:.6},{transform:'scaleX(1) scaleY(7)',opacity:0}],{duration:560,easing:'cubic-bezier(.3,1.2,.5,1)',fill:'forwards'});
    setTimeout(()=>{slip.remove();ftReveal(host,f,snd,onClose);snd.reveal&&snd.reveal();snd.burst&&snd.burst(20);H('오늘의 운세 도착!',false)},520)}}
/* today's fortune again, no cookie */
function ftAgain(host,f,snd,onClose){ftCss();host.innerHTML='';host.classList.add('ftHost');ftReveal(host,f,snd,onClose);snd.hint&&snd.hint('오늘 운세는 이거야. 내일 또 만나!',false)}

/* ---------- game hook-up ---------- */
if(typeof GS!=='undefined'){ftCss();
  $('sGacha').insertAdjacentHTML('afterend',`<button id="sFortune" class="sFt" aria-label="오늘의 운세 (클로버 ${FT_COST}개)"><span class="sFtL">운세 🍀${FT_COST}</span><span class="sFtM">${FT_ICONS[FT_ICON].svg}</span></button>`);
  document.body.insertAdjacentHTML('beforeend',`<div id="ftOv" class="ov" hidden style="z-index:46"><div class="card" style="text-align:center"><h2>오늘의 운세</h2><p class="gaTop">🍀 <span class="gemN">${gems}</span> · 하루 한 번</p><div id="ftStage" class="ftStage"><div id="ftHost"></div></div><p id="ftHint" class="gaHint"></p><div class="row" style="justify-content:center;margin-top:12px"><button id="ftClose">닫기</button></div></div></div>`)}
const ftSnd=()=>({tap:n=>GS.tap(n),open:()=>GS.open(),reveal:()=>GS.reveal('rare'),ui:()=>SFX.ui(),hint:(t,p)=>{const h=$('ftHint');h.textContent=t;h.classList.toggle('pulse',!!p)},burst:n=>ftBurst(n)});
/* the capsule machine's sparkle burst, borrowed into the fortune stage while it is open */
function ftBurst(n){const fx=$('gaFx');if(fx.parentNode.id!=='ftStage')$('ftStage').appendChild(fx);gaBurst('rare',n)}
/* grey once today's cookie is opened */
function ftHome(){const b=$('sFortune');if(b)b.classList.toggle('used',!!ftGet())}
function ftClose(){$('ftOv').hidden=true;$('ftHost').innerHTML='';const fx=$('gaFx');fx.innerHTML='';if(fx.parentNode.id==='ftStage')$('gaStage').appendChild(fx);ftHome()}
function openFortune(){ac();SFX.ui();const st=$('ftHost'),today=ftGet();$('ftOv').hidden=false;renderGems();
  if(today){ftAgain(st,today,ftSnd(),ftClose);return}
  ftStage(st,ftSnd(),()=>{if(gems<FT_COST){SFX.wrong();toast(`클로버가 ${FT_COST}개 필요해! 판을 깨면 10개씩 받아`);return null}
    gems-=FT_COST;const f=ftNew();ftSave(f);save();renderGems();ftHome();return f},ftClose,FT_COST)}
if(typeof GS!=='undefined'){$('sFortune').onclick=openFortune;$('ftClose').onclick=()=>{SFX.ui();ftClose()};ftHome()}
