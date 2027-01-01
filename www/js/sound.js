/* Cleeze game, part 3 of 11: js/sound.js. All parts share one scope and run in order (see index.html). */
/* ---------- sound: no BGM, only cute sfx ---------- */
let AC,master,muted=false;
function ac(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=1;const cp=AC.createDynamicsCompressor();cp.threshold.value=-10;cp.knee.value=6;cp.ratio.value=4;cp.attack.value=.003;cp.release.value=.12;master.connect(cp);cp.connect(AC.destination)}if(AC.state!=='running')AC.resume() /* iPhone says 'interrupted' after a call */;return AC}catch(e){return null}}
let combo2=0;
let NZ=null;const KV=3.4; // keycap sounds sit at about the same loudness as the other bead sounds
const jit=()=>1+(Math.random()-.5)*.16,vj=()=>.8+Math.random()*.35; // tiny pitch wobble so repeats don't sound copy-pasted
let SG=1,SGon=false,VS=1,VB=1; // VS = sound effect volume, VB = button/start sound volume (menu 기타 tab)
let VC={lift:1,put:1,done:1}; // per-sound volume from the bead picker sliders (user 12-17)
const sndCat=k=>/^(p_|put$|ppyok$)/.test(k)?'put':/^(d_|done$)/.test(k)?'done':/^(l_|lift$)/.test(k)?'lift':null;
const BTNK=new Set(['ui','magic']);let PUTD=1;const putDuck=(n,gap)=>{const ov=Math.min(n,250/gap);PUTD=ov>1?Math.pow(ov,-.4):1};const catV=k=>BTNK.has(k)?VB:VS*(VC[sndCat(k)]??1)*(sndCat(k)==='put'?PUTD:1); // loudness trim of the sound being played (see LOUD)
function nz(f,o={}){if(muted)return;const c=ac();if(!c)return;o={...o,v:(o.v??.3)*SG*(SGon?1:VS)};if(!NZ){NZ=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const{t=0,q=1,d=.04,v=.3,type='bandpass',a=.001}=o,s=c.currentTime+t,src=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();src.buffer=NZ;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+a);g.gain.exponentialRampToValueAtTime(.0001,s+d);src.connect(fl);fl.connect(g);g.connect(master);src.start(s,Math.random()*.4);src.stop(s+d+.02)}
function tone(f,o={}){if(muted)return;const c=ac();if(!c)return;o={...o,v:(o.v??.25)*SG*(SGon?1:VS)};const{t=0,d=.12,type='sine',v=.25,f2=0,a=.006}=o,s=c.currentTime+t,os=c.createOscillator(),g=c.createGain();os.type=type;os.frequency.setValueAtTime(f,s);if(f2)os.frequency.exponentialRampToValueAtTime(f2,s+d*.8);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+a);g.gain.exponentialRampToValueAtTime(.0001,s+d);os.connect(g);g.connect(master);os.start(s);os.stop(s+d+.03)}
const PENT=[523,587,659,784,880,1047,1175,1319,1568,1760,2093];
// selectable sound sets (menu): one sound per bead placed, and one for finishing a colour
const PUTS=[['yn_felt','펠트 톡'],['mm_chew','몰캉 쫀득'],['pd_tang','쪼옥 쩍'],['ct_paw','뽀용 꾸욱'],['k_cream','크림 도각'],['k_blue','청축'],['k_silent','저소음'],['k_brown','갈축'],['k_pebble','자갈 또각'],['k_pebble2','자갈 또각 + 딸깍'],['g_ssok','보석함 쏙'],['g_ttak','수정 딱'],['gl_jjal','유리구슬 짤랑'],['gl_ttok','맑은 똑'],['s_sand','모래 서걱'],['wd_knock','원목 노크 콩'],['ppyok','뾱'],['kb_low','키보드 낮은 톡'],['as_jjok','입소리 쪽'],['bubble','뽁 버블'],['bell','딸랑 방울'],['marimba','통 마림바']];
const DONES=[['yn_warm','포근 화음'],['mm_chewy','쫀득쫀득'],['pd_shake','푸딩 뚜껑 퐁'],['ct_purr','냐아옹'],['k_roll','다다닥 띵'],['g_set','보석 세팅 반짝'],['gl_wind','유리 풍경'],['s_stones','조약돌 탑'],['wd_beat','우드블록 박자'],['chime','반짝 종소리'],['musicbox','오르골']];
const LIFTS=[['kpull','키캡 뽑기'],['soft','톡 살짝'],['pong','퐁 동글'],['wood','똑 나무'],['blip','뽀글 방울'],['twinkle','띵 반짝'],['off','소리 없음']];
let seaOld=true,glassOld=true,sndMem={},sndLift='soft',sndPut='ppyok',sndDone='chime',gems=0,owned=[],theme='base',shelf='base',wall='base',effect='base',cleared=[],clearedSt={}; // clearedSt: bead design used when each class (or 's'+secret index) was finished
const SFX={
  put(t=0,low=0){const f=SFX['p_'+effPut()]||SFX.ppyok;f(t,low)},
  done(t=0){(SFX['d_'+effDone()]||SFX.ppyorong)(t)},
  p_ppyok(t,low){SFX.ppyok(t,low)},
  // keycap sounds: a tiny plastic snap as the cap seats on the stem, then the switch itself
  // keycap sounds, tuned to stay easy on the ears when they repeat fast: soft attacks, no low boom, no piercing highs,
  // and every hit varies a little in pitch and loudness so a run of beads never sounds like one copy-pasted clip
  snap(t,v=1){const k=jit();nz(2400*k,{t,q:2.5,d:.012,v:KV*.07*v,a:.002});nz(1400*k,{t:t+.004,q:2,d:.016,v:KV*.05*v,a:.002})},
  p_k_red(t,low){t+=.07;const v=vj()*(low?.8:1);SFX.snap(t,v*.7);const k=jit();nz(850*k,{t:t+.05,q:1.3,d:.04,v:KV*.15*v,a:.003})},
  // gem beads: dull mineral knocks
  // glass beads: clear little rings
  // sea glass: sandy and dull
  p_k_type(t,low){t+=.07;const v=vj()*(low?.8:1);SFX.snap(t,v*.7);const k=jit();nz(2200*k,{t:t+.045,q:2,d:.018,v:KV*.12*v,a:.002});nz(850*k,{t:t+.05,q:1,d:.045,v:KV*.12*v,a:.003});tone(1760*k,{t:t+.07,d:.12,v:KV*.018})},
  d_k_roll(t=0){for(let i=0;i<6;i++){const k=jit(),v=vj();nz(1000*k,{t:t+i*.06,q:1.6,d:.035,v:KV*.12*v,a:.003});nz(2400*k,{t:t+i*.06,q:2.5,d:.01,v:KV*.04*v})}[1568,2093,2637].forEach((f,i)=>tone(f,{t:t+.42+i*.06,d:.3,v:KV*.04}))},
  l_kpull(n){const k=jit();nz(1200*k,{q:1.4,d:.03,v:KV*.09,a:.003});nz(2200*k,{t:.028,q:2.5,d:.01,v:KV*.035})},
  p_drop(t,low){const f=(low?1500:1900)*(1+(Math.random()-.5)*.06);tone(f,{t,d:.09,f2:f*.35,v:.26,a:.002});tone(f*.5,{t:t+.03,d:.05,v:.05,type:'triangle'})},
  p_bubble(t,low){const f=(low?320:420)*(1+(Math.random()-.5)*.1);tone(f,{t,d:.08,f2:f*3.2,v:.3,a:.002})},
  p_squeak(t,low){const f=(low?1400:1750)*(1+(Math.random()-.5)*.06);tone(f,{t,d:.05,f2:f*1.5,v:.12,type:'square',a:.002});tone(f*1.5,{t:t+.045,d:.06,f2:f*1.1,v:.08,type:'square'})},
  p_marimba(t,low){const f=PENT[(Math.random()*5|0)+(low?2:4)];tone(f,{t,d:.22,v:.26,a:.002});tone(f*4,{t,d:.05,v:.06,a:.001})},
  p_coin(t,low){const f=low?988:1319;tone(f,{t,d:.05,v:.08,type:'square',a:.001});tone(f*1.335,{t:t+.05,d:.12,v:.08,type:'square',a:.001})},
  p_meow(t,low){const f=(low?620:780)*(1+(Math.random()-.5)*.08);tone(f,{t,d:.16,f2:f*1.6,v:.14,type:'triangle',a:.01});tone(f*1.6,{t:t+.08,d:.1,f2:f*1.1,v:.1,type:'triangle'})},
  p_spring(t,low){const f=low?300:380;tone(f,{t,d:.14,f2:f*4,v:.14,type:'triangle',a:.003});tone(f*2,{t:t+.02,d:.12,f2:f*5,v:.04,type:'square'})},
  p_bell(t,low){const f=(low?2093:2637)*(1+(Math.random()-.5)*.03);tone(f,{t,d:.3,v:.1,a:.001});tone(f*1.5,{t,d:.18,v:.05,a:.001});tone(f*2.76,{t,d:.08,v:.03,a:.001})},
  d_musicbox(t=0){[1047,1319,1568,2093,1568,2637].forEach((f,i)=>{tone(f,{t:t+i*.13,d:.6,v:.11,a:.001});tone(f*3,{t:t+i*.13,d:.12,v:.025})})},
  d_fanfare(t=0){[[523,.0],[523,.1],[523,.2],[784,.32]].forEach(([f,d])=>{tone(f,{t:t+d,d:d>.3?.5:.08,type:'square',v:.07});tone(f*1.5,{t:t+d,d:d>.3?.5:.08,type:'triangle',v:.06})});tone(1047,{t:t+.32,d:.5,type:'triangle',v:.1})},
  d_ppyorong(t){SFX.ppyorong(t)},
  d_chime(t=0){[1568,2093,2637,3136].forEach((f,i)=>{tone(f,{t:t+i*.09,d:.7,v:.1,a:.003});tone(f*2.01,{t:t+i*.09,d:.3,v:.03})})},
  d_harp(t=0){[523,659,784,988,1047,1319,1568,1976,2093].forEach((f,i)=>tone(f,{t:t+i*.04,d:.5,type:'triangle',v:.1,a:.003}))},
  d_tada(t=0){tone(784,{t,d:.12,type:'triangle',v:.16});[1047,1319,1568].forEach(f=>tone(f,{t:t+.14,d:.6,type:'triangle',v:.12}))},
  d_powerup(t=0){for(let i=0;i<8;i++)tone(440*2**(i/4),{t:t+i*.045,d:.06,type:'square',v:.06,a:.001})},
  shelf(n){for(let k=0;k<Math.min(n,8);k++)tone(1500-k*70,{t:k*.035,d:.07,type:'triangle',v:.08,f2:1100-k*60})},
  drop(){tone(900,{d:.08,f2:600,v:.12,type:'triangle'})},
  lift(n){const k=effLift(),f=SFX['l_'+k]||SFX.l_soft;f(LCNT.has(k)||!SFX['l_'+k]?n|0:0)}, /* special pick-ups take a start time, not a count (fix 12-18: they played n seconds late) */
  // pick-up sounds: kept short and soft, the put sound carries the "one per bead" feel
  l_soft(n){tone(520,{d:.07,f2:700,v:.12,a:.004});if(n>4)tone(780,{t:.05,d:.06,v:.05})},
  l_pong(n){tone(587,{d:.14,f2:880,v:.1,a:.008});tone(1175,{t:.01,d:.08,v:.025})},
  l_wood(n){tone(1250,{d:.035,f2:900,type:'triangle',v:.1,a:.002});tone(420,{d:.05,v:.06,a:.002})},
  l_blip(n){const k=Math.min(3,Math.max(1,Math.ceil(n/3)));for(let i=0;i<k;i++)tone(440+i*110,{t:i*.05,d:.06,f2:700+i*120,v:.08,a:.005})},
  l_twinkle(n){tone(1568,{d:.22,v:.045,a:.004});tone(2093,{t:.04,d:.18,v:.025})},
  l_orig(n){for(let k=0;k<Math.min(n,8);k++)tone(900+k*90,{t:k*.035,d:.06,type:'triangle',v:.08,f2:1300+k*90})},
  l_off(){},
  out(t=0){tone(1400,{t,d:.06,type:'triangle',v:.08,f2:900})},
  // one squeaky 'ppyo/kkyo' per bead as it lands; alternates and wobbles a bit so a run sounds like 뾱꾝뾱꾝뾰꾝
  ppyok(t=0,low=0){const f=(low?1050:1320)*(1+(Math.random()-.5)*.05);tone(f*.55,{t,d:.06,f2:f*1.3,v:.24,a:.002})},
  bbyo(k,t=0,low=0){const base=(k%2?1180:1480)*(1+(Math.random()-.5)*.12)*(low?.8:1)*(1+Math.min(k,24)*.006);tone(base*.6,{t,d:.055,f2:base*1.35,v:.2,a:.003});tone(base*2.2,{t:t+.012,d:.04,type:'triangle',v:.035})},
  pop(n,t=0){const f=PENT[Math.min(n,PENT.length-1)];tone(f*.55,{t,d:.09,f2:f*1.7,v:.3});tone(f*2,{t:t+.035,d:.14,type:'triangle',v:.06})},
  wrong(){tone(392,{d:.16,type:'triangle',v:.18,f2:330});tone(330,{t:.13,d:.24,type:'triangle',v:.16,f2:247})},
  boop(){tone(660,{d:.1,f2:480,v:.14})},
  hole(){tone(520,{d:.12,f2:300,v:.15,type:'triangle'})},
  ui(){if(theme==='keyboard'){nz(1100*jit(),{q:1.4,d:.025,v:.2,a:.003});return}tone(950,{d:.05,v:.1,f2:1150})},
  // 뾰로롱~ : three quick rising chirps and a sparkly tail, played when a colour is finished
  ppyorong(t=0){[[880,1320],[1175,1760],[1568,2350]].forEach(([a,b],i)=>{tone(a,{t:t+i*.075,d:.11,f2:b,v:.16,a:.004});tone(b*1.5,{t:t+i*.075+.02,d:.08,type:'triangle',v:.04})});tone(2093,{t:t+.24,d:.45,type:'triangle',v:.09,f2:2349});for(let i=0;i<5;i++)tone(2600+Math.random()*1400,{t:t+.28+i*.06,d:.12,v:.035})},
  plus(){[784,988,1175,1568].forEach((f,i)=>tone(f,{t:i*.06,d:.14,type:'triangle',v:.13}))},
  twinkle(){for(let i=0;i<6;i++)tone(2000+Math.random()*1500,{t:i*.06,d:.1,v:.05})},
  magic(){[660,784,988,1175,1397,1760].forEach((f,i)=>tone(f,{t:i*.05,d:.18,type:'triangle',v:.1}))},
  win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,{t:i*.1,d:.4,type:'triangle',v:.18}));for(let i=0;i<10;i++)tone(1800+Math.random()*1600,{t:.55+i*.07,d:.12,v:.05})}
};

