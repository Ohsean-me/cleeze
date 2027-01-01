/* Cleeze game, part 11 of 11: js/boot.js. All parts share one scope and run in order (see index.html). */
/* ---------- boot ---------- */
// start screen: bouncing beads, play / continue, or make one from a photo
let firstTip=0;
const PHOTO_LV=100,photoOpen=()=>DEV_UNLOCK||cleared.includes(PHOTO_LV);
function lockPhoto(){const b=$('sPhoto'),o=photoOpen();b.classList.toggle('lockB',!o);b.innerHTML=o?'<span>내 사진<br>도안 만들기</span>':'<span>🔒 내 사진<br>도안<small>Class 100</small></span>';$('dPhoto').hidden=!o}
// home wall: the three pictures finished most recently, hung on nails (user 12-31), and three framed buttons; window outside follows the phone clock (snow some winter days)
// recently finished boards of every kind (class, legendary, photo), newest first (user 12-18)
const RECKEY='cleeze.recent';function getRecent(){try{return JSON.parse(localStorage.getItem(RECKEY))||[]}catch(e){return[]}}
function pushRecent(e){const same=x=>x.k===e.k&&(x.n??x.i??x.t)===(e.n??e.i??e.t);const L=[e,...getRecent().filter(x=>!same(x))].slice(0,6);try{localStorage.setItem(RECKEY,JSON.stringify(L))}catch(_){}}
function homeFrames(){const R=getRecent().filter(e=>e&&e.k!=='dl'&&(e.k!=='lv'||cleared.includes(e.n))),col=getCol();
  for(const k of cleared.filter(k=>typeof k==='number').slice().reverse()){if(R.length>=3)break;if(!R.some(x=>x.k==='lv'&&x.n===k))R.push({k:'lv',n:k})} // older saves: fill from cleared classes
  const thumb=pi=>{const P=PICS[pi]();return{w:P.w,h:P.h,c:P.cells,url:picThumb[pi]||(picThumb[pi]=picURL({w:P.w,h:P.h,c:P.cells},110))}};
  document.querySelectorAll('#sFrames .sFr.pic').forEach((b,j)=>{const e=R[j];let it=null,lab='';
    if(e&&e.k==='lv'){const pi=(e.n-1)%PICS.length;it=thumb(pi);lab=`클래스 ${e.n} ${PICS[pi]().name}`}
    else if(e&&e.k==='sec'&&SECRETS[e.i]){const P=SECRETS[e.i];it={w:P.w,h:P.h,c:P.cells};it.url=picURL(it,110);lab='전설 도안 '+P.name}
    else if(e&&e.k==='ph'){const o=col.find(x=>x.t===e.t);if(o){it={w:o.w,h:o.h,c:o.c,url:picURL(o,110)};lab='사진 도안'}}
    b._e=it?e:null;b.classList.toggle('empty',!it);b.innerHTML=hangPic(it||thumb((lv-1+j)%PICS.length),!it);b.setAttribute('aria-label',it?lab:'빈 자리')})}
function skyNow(){const d=new Date(),h=d.getHours(),m=d.getMonth(),win=m===11||m<=1,snow=win&&(d.getDate()*7+m)%3===0;return snow?'snow':h>=5&&h<9?'am':h>=9&&h<17?'day':h>=17&&h<19?'dusk':'night'}
function homeSky(){const t=skyNow();$('sWin').className='sWin '+t;$('sFriends').innerHTML=FR_IDS.filter(jkHere) /* only friends you really drew, also in developer mode (user 12-18) */.map(id=>FR2.svg(id,t)).join('');$('sWinBox').classList.toggle('hasFr',!!$('sFriends').firstChild);jkHome()}
function showStart(){fxClear();renderGems();lockPhoto();ftHome();homeFrames();homeSky();const st=$('startOv');st.hidden=false;st.classList.remove('out');
  $('sBeads').innerHTML=[6,2,12,9,7,5,3].map((c,k)=>`<i data-c="${c}" style="--img:url(${beadURL(c)});animation-delay:${k*.09}s"></i>`).join('');
  const started=S&&!S.photo&&leftCount()<S.total,side=sideBoard(),k=!!side,inBack=S&&S.photo,end=allDone()||inBack&&lv>=PICS.length&&cleared.includes(PICS.length);
  // a 놓친·전설·사진 도안 on the go: two buttons, the class on the left and that picture on the right (user 12-31, 01-02)
  $('sPlay').hidden=k&&end;$('sPast').hidden=!k;$('sPast').textContent=side?side.t:'';$('sGo').classList.toggle('two',k&&!end);
  $('sPlay').textContent=end?'모든 클래스 완료!':k||inBack?`클래스 ${lv}`:started?`이어하기 · 클래스 ${lv}`:`클래스 ${lv} 시작`}
/* the picture for the second button: the board in play, the next 놓친 도안 once one is finished, or the one left halfway last. null = none */
function sideBoard(){const lab=x=>x.back?`놓친 도안 ${x.back}`:x.secret?'전설 도안':'사진 도안',on=S&&S.photo;if(on&&!S.finished)return{t:lab(S),go:()=>hideStart()};
  const n=on&&S.back?nextMiss(S.back):0;if(n)return{t:`놓친 도안 ${n}`,go:()=>playBack(n)};
  const x=past[0];return x?{t:lab(x),go:()=>resumePast(x)}:null}
function hideStart(){ac();SFX.magic();const st=$('startOv');st.classList.add('out');setTimeout(()=>{if(st.classList.contains('out'))st.hidden=true;drawBoard()},450);if(firstTip){firstTip=0;setTimeout(()=>toast('비즈를 톡 집어서 선반이나 같은 배경색 빈자리에 놓아줘'),600)}}
const sGoPress=(id,go)=>{$(id).onclick=()=>{ac();const b=$(id);b.classList.remove('press');void b.offsetWidth;b.classList.add('press');setTimeout(go,160)}};
sGoPress('sPlay',()=>{if(S&&S.photo)backToLevels();hideStart()});sGoPress('sPast',()=>{const x=sideBoard();if(x)x.go()});
document.querySelectorAll('#sFrames .sFr.pic').forEach(b=>b.onclick=()=>{SFX.ui();const e=b._e;if(!e)return toast('판을 완성하면 여기 걸려!');if(e.k==='lv')showClass('lv',e.n);else if(e.k==='sec')showClass('sec',e.i);else $('sCol').click()});$('sPhoto').onclick=()=>{if(!photoOpen()){SFX.ui();toast('Class 100을 깨면 열려!');return}openModal()} /* over the home screen, so 닫기 comes back here */;
// a finished board stays up (with its next-level panel) until the player moves on
const loaded=load();if(loaded){migrateLv(savedPvb,savedNp);lmFix(savedLmv);if(S)save()}
try{if(loaded&&!localStorage.getItem('cleeze.ynfix')){delete sndMem.yarn;if(style==='yarn'){sndPut='yn_felt';sndDone='yn_warm';sndLift='yn_felt'}if(S)save()}localStorage.setItem('cleeze.ynfix','1')}catch(e){} /* once (12-18): 털실 picked up the previous bead's sounds in developer mode */
if(loaded&&S){compact();renderAll();if(!S.finished&&!leftCount())setTimeout(win,300)}else{startClass();if(!loaded)firstTip=1}
// one-time gift (user 12-16): 100 gems for the legendary reward missed in v1.0.40-41. Runs once per install.
try{if(localStorage.getItem('cleeze.gift1')!=='1'){gems+=100;localStorage.setItem('cleeze.gift1','1');save();renderGems();setTimeout(()=>toast('🍀 클로버 100개 선물 도착!'),800)}}catch(e){}
applyTheme();
showStart();
// back from the background on the home screen: the sky and the fortune cookie follow the clock again
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('startOv').hidden&&!jkOnFeed&&!jkBusy&&$('sWin').className!=='sWin '+skyNow())homeSky();if(!document.hidden)ftHome()});
if(brPending())setTimeout(()=>{if(!$('startOv').hidden&&brPending())brShow()},900);
