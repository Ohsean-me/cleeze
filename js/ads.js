/* Cleeze game: js/ads.js. All parts share one scope and run in order (see index.html). */
/* ---------- ads (user 12-23: shelf ad the player chooses + a full-screen one every 5 finished boards) ----------
   No ad service is connected yet. window.CLEEZE_FAKE_ADS (set only by the preview's game.html) shows a stand-in ad;
   without it adsOn() is false, so an app build shows no ad buttons and no ads.
   When AdMob is connected: make adsOn() true in the app and have showAd() call the real ad, then done(true/false). */
const AD_EVERY=5,AD_SLOTS=12,ADKEY='cleeze.ad';
const adsOn=()=>!!window.CLEEZE_FAKE_ADS;
let adN=0,adEnd=null,adTm=0;try{adN=+localStorage.getItem(ADKEY)||0}catch(e){}
const adSave=()=>{try{localStorage.setItem(ADKEY,adN)}catch(e){}};
function adCount(){if(adsOn()){adN++;adSave()}} // called once for every finished board
// kind 'reward': watching to the end gives the reward. kind 'full': can be closed after a few seconds
function showAd(kind,done){
  const o=$('adOv'),x=$('adX'),n=$('adN');let left=kind==='reward'?5:3;
  $('adT').textContent=kind==='reward'?'끝까지 보면 선반이 늘어나':'5판마다 한 번 나오는 광고 자리';
  const tick=()=>{n.textContent=left>0?`${left}초`:kind==='reward'?'다 봤어!':'';x.hidden=kind==='full'&&left>0};
  adEnd=()=>{if(kind==='full'&&left>0)return;clearInterval(adTm);adEnd=null;o.hidden=true;done(left<=0)};
  clearInterval(adTm);tick();o.hidden=false;adTm=setInterval(()=>{left--;tick();if(left<=0)clearInterval(adTm)},1000);
}
$('adX').onclick=()=>{if(adEnd)adEnd()};
// between two boards: every AD_EVERY finished boards the ad comes first, then next() runs
function adBreak(next){if(!adsOn()||adN<AD_EVERY){next();return}adN=0;adSave();showAd('full',next)}
// shelf: the player picks this instead of the aegyo judge
function adShelf(){agClose();showAd('reward',ok=>{if(!ok){toast('끝까지 봐야 칸이 늘어나');return}const a=addSlots(AD_SLOTS);save();renderTray(a);SFX.win();toast(`선반 +${a.size}칸`)})}
$('agAd').onclick=()=>{SFX.ui();adShelf()};
if(adsOn()){const b=$('adTest');b.hidden=false;b.onclick=()=>{SFX.ui();$('menuOv').hidden=true;showAd('full',()=>{})}}
