/* Cleeze game, part 6 of 11: js/draw.js. All parts share one scope and run in order (see index.html). */
/* ---------- board render ---------- */
const sprites=new Map();
/* ---------- bead designs ---------- */
const STYLES=[['gloss','동글 광택','n'],['jelly','말랑 젤리','n'],['heart','하트 비즈','n'],['star','별 비즈','n'],['flower','꽃 비즈','n'],['kcm','마시멜로 비즈','mm'],['kcp','푸딩','pud'],['kcpd','생크림 푸딩','pud'],['kcat','고양이','cat'],
 ['gemr','라운드 브릴리언트','gem'],['gems','쿠션 스텝 컷','gem'],['gem','팔각 에메랄드 컷','gem'],
 ['glass','맑은 유리구슬','glass'],['sea','젖빛 바다유리','sea'],['wdlog','오래된 통나무','wd'],['yarn','몽글 실뭉치','yn'],
 ['kc','동글 키캡','kc'],['kcj','젤리 키캡','kc']];
// "special beads" are a bundle: the design picks the family, and the family owns its pick-up, put and finish sounds.
// Inside a family any design goes with any of its put sounds. Ordinary beads pick their sounds freely from the ordinary lists.
const FAM={n:'일반 비즈',mm:'☁️ 마시멜로',gem:'💎 보석',glass:'🫧 유리알',sea:'🐚 바다유리',wd:'🪵 나무',yn:'🧶 털실',kc:'⌨️ 키캡',pud:'🍮 푸딩',cat:'🐱 고양이'};
const famOf=st=>(STYLES.find(x=>x[0]===st)||[0,0,'n'])[2];
const BUNDLE={
  n:{puts:['ppyok','kb_low','as_jjok','bubble','bell','marimba'],done:['chime','musicbox'],lift:null},
  kc:{puts:['k_cream','k_blue','k_silent','k_brown','k_pebble','k_pebble2'],done:['k_roll'],lift:()=>'kpull'},
  gem:{puts:['g_ssok','g_ttak'],done:['g_set'],lift:p=>p==='g_ttak'?'g_shine':'g_rattle'}, // each gem put sound brings its own pick-up sound
  glass:{puts:['gl_jjal','gl_ttok'],done:['gl_wind'],lift:()=>'gl_jjal'},
  sea:{puts:['s_sand'],done:['s_stones'],lift:()=>'s_swish'},
  yn:{puts:['yn_felt'],done:['yn_warm'],lift:()=>'yn_felt'}, /* 털실 (user 12-18) */
  wd:{puts:['wd_knock'],done:['wd_beat'],lift:()=>'wood'}, // 나무 (user 12-17): pick-up is the ordinary 똑 나무
  mm:{puts:['mm_chew'],done:['mm_chewy'],lift:()=>'mm_pok'},
  pud:{puts:['pd_tang'],done:['pd_shake'],lift:()=>'pd_wobble'}, // 푸딩·고양이: 키캡에서 분리(12-15), 소리는 후보 1번 임시
  cat:{puts:['ct_paw'],done:['ct_purr'],lift:()=>'ct_knead'}}; // marshmallow: listed with ordinary beads but has its own sounds
const putGroup=()=>DEV_UNLOCK?PUTS.map(x=>x[0]):BUNDLE[famOf(style)].puts,doneGroup=()=>DEV_UNLOCK?DONES.map(x=>x[0]):BUNDLE[famOf(style)].done; /* developer mode: any bead with any sound (user 12-18) */
// a special bead brings its first put sound, its done sound and its pick-up sound; its other put sounds are capsule prizes (user 12-15)
const famOk=k=>{const f=famOf(style),B=BUNDLE[f];return f==='n'?has(k):k===B.puts[0]||B.done.includes(k)||has(k)};
const effPut=()=>{const G=putGroup().filter(famOk);return G.includes(sndPut)?sndPut:G[0]},effDone=()=>{const G=doneGroup().filter(famOk);return G.includes(sndDone)?sndDone:G[0]},effLift=()=>{const b=BUNDLE[famOf(style)];const ml=DEV_UNLOCK&&sndMem[style]&&sndMem[style].lift;if(ml&&LIFTS.some(x=>x[0]===ml))return ml;return b.lift?b.lift(effPut()):has(sndLift)?sndLift:'soft'};
const isKC=st=>famOf(st)==='kc'||st==='kcc'||st==='kcl';
/* 나무 bead "오래된 통나무" (user 12-17 picked 5차 1): bumpy irregular log slice, living rings, matte, no shine */
const WDhx=h=>{const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]};
const WDhex=(a,b,t)=>{const A=WDhx(a),B=WDhx(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const WDrgba=(h,a)=>{const n=WDhx(h);return`rgba(${n[0]},${n[1]},${n[2]},${a})`};
const W5rng=seed=>{let s=seed;return()=>(s=s*16807%2147483647)/2147483647};
const W5shape=seed=>{const r=W5rng(seed);const H=[];for(let f=2;f<=11;f++)H.push([f,(.05/Math.pow(f,.75))*(.5+r()),r()*7]);return H};
const W5path=(g,x,y,r,H,{ph=0,jit=0}={})=>{g.beginPath();for(let i=0;i<=120;i++){const an=i/120*Math.PI*2;let q=1;H.forEach(([f,a,p])=>q+=a*Math.sin(f*an+p+ph*f*.07));q+=jit*Math.sin(an*7+ph);g.lineTo(x+Math.cos(an)*q*r,y+Math.sin(an)*q*r)}g.closePath()};
const W5fit=H=>.95/(1+H.reduce((s,h)=>s+h[1],0)*.75);
const WLOG_H=W5shape(101),WLOG_K=W5fit(WLOG_H);
function woodLog(g,x,y,r,c){const seed=101,o={k:7},H=WLOG_H,R0=r*WLOG_K,dull=WDhex(c,'#8a7a6a',.06); // colour B (user 12-17): bead colour painted inside, same brown bark for all
  W5path(g,x,y,R0,H);g.fillStyle=WDhex('#6b4a30',c,.15);g.fill();
  const RI=R0*(o.bark||.86);W5path(g,x,y,RI,H,{ph:1});g.fillStyle=dull;g.fill();
  g.save();g.clip();const cx=x+(o.cx||0)*r,cy=y+(o.cy||0)*r;
  const cg=g.createRadialGradient(cx,cy,0,cx,cy,RI);cg.addColorStop(0,WDhex(dull,'#ffffff',.18));cg.addColorStop(1,WDhex(dull,'#000000',.08));g.fillStyle=cg;g.fillRect(x-r,y-r,2*r,2*r);
  const K=o.k||6;for(let i=1;i<=K;i++){const q=RI*(1.1)*i/(K+.4);g.strokeStyle=WDrgba(WDhex(dull,'#2a1a10',.6),i%2?.32:.18);g.lineWidth=Math.max(.8,r*(i%2?.035:.02));W5path(g,cx,cy,q,H,{ph:i*1.3,jit:.025});g.stroke()}
  g.beginPath();g.arc(cx,cy,r*.045,0,7);g.fillStyle=WDhex(dull,'#2a1a10',.45);g.fill();
  g.restore();
  W5path(g,x,y,R0,H);g.save();g.clip();g.strokeStyle=WDrgba('#1e140c',.35);g.lineWidth=r*.025;const rb=W5rng(seed+5);for(let j=0;j<30;j++){const an=j/30*Math.PI*2+rb()*.1;g.beginPath();g.moveTo(x+Math.cos(an)*RI*.98,y+Math.sin(an)*RI*.98);g.lineTo(x+Math.cos(an+.04)*R0*1.3,y+Math.sin(an+.04)*R0*1.3);g.stroke()}g.restore()}
/* ---------- special bead designs (gem, glass, sea glass, extra keycaps): drawn around (x,y) with radius r ---------- */
/* 털실 bead '몽글 실뭉치' (user 12-18 picked C): code copied from the candidates page */
const YARN=(()=>{
const hx=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},sh=(h,t)=>{const c=hx(h).map(v=>Math.round(t>0?v+(255-v)*t:v*(1+t)));return`rgb(${c})`},sha=(h,t,a)=>{const c=hx(h).map(v=>Math.round(t>0?v+(255-v)*t:v*(1+t)));return`rgba(${c},${a})`};
/* 3D wound yarn (12-18 user: thick plump strands like a real yarn ball, not a texture on a ball).
   Each strand is a circle on the sphere, projected; front half only; shaded by the ball's light per segment;
   later bundles sit a hair outside earlier ones so they lie on top and poke past the outline. */
const yarn3=(g,x,y,r,h,{w=.17,nb=6,ns=4,fz=.4,seed=3,fl=0,halo=0})=>{
  let sd=seed*9973+7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const L=[-.42,-.52,.74],Ln=Math.hypot(...L),LX=L.map(v=>v/Ln),W=r*w,R0=r*(1-w*.45);
  const K=1-fl*.6,col=(l,t)=>sh(h,Math.max(-.55,Math.min(.3,(t+(l-.55)*.7)*K)));
  g.fillStyle=sh(h,-.6*K);g.beginPath();g.arc(x,y,R0*.98,0,7);g.fill();
  /* fuzzy halo: stray fibres all round the ball */
  g.lineCap='round';for(let i=0;i<90*halo;i++){const a=rnd()*Math.PI*2,q=R0*(.98+rnd()*.12),l=r*(.05+rnd()*.1),t=a+(rnd()-.5)*1.4;g.strokeStyle=sha(h,rnd()>.4?.22:-.05,.5);g.lineWidth=Math.max(.4,r*.016);g.beginPath();g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q);g.quadraticCurveTo(x+Math.cos(a)*q+Math.cos(t)*l*.6,y+Math.sin(a)*q+Math.sin(t)*l*.6+l*.15,x+Math.cos(a)*q+Math.cos(t)*l,y+Math.sin(a)*q+Math.sin(t)*l);g.stroke()}
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const m=Math.hypot(...a);return a.map(v=>v/m)};
  for(let bi=-1;bi<nb;bi++){
    const th=rnd()*Math.PI*2,ph=Math.acos(rnd()*2-1);const n=[Math.sin(ph)*Math.cos(th),Math.sin(ph)*Math.sin(th),Math.cos(ph)];
    const u=nrm(cross(n,Math.abs(n[2])<.9?[0,0,1]:[1,0,0])),v=cross(n,u);const Rl=R0*(1+bi*.018);
    const lat0=(rnd()-.5)*.5,NS=bi<0?Math.ceil(2.6/(w*.95)):ns;
    for(let si=0;si<NS;si++){const phi=bi<0?-1.3+si*w*.95:lat0+(si-(ns-1)/2)*w*.95,cp=Math.cos(phi),spp=Math.sin(phi);
      const P=[];const M=90;for(let i=0;i<=M;i++){const t=i/M*Math.PI*2,p=[0,1,2].map(j=>Rl*(cp*(Math.cos(t)*u[j]+Math.sin(t)*v[j])+spp*n[j]));P.push(p)}
      /* split into visible (z>0) runs */
      const runs=[];let cur=null;P.forEach(p=>{if(p[2]>-W*.2){(cur||(cur=[],runs.push(cur),cur)).push(p)}else cur=null});
      if(runs.length>1&&P[0][2]>-W*.2&&P[M][2]>-W*.2){const a=runs.shift();runs[runs.length-1]=runs[runs.length-1].concat(a.slice(1))}
      runs.forEach(run=>{if(run.length<2)return;const S=run.map(p=>[x+p[0],y+p[1]]),lit=run.map(p=>{const q=nrm(p);return Math.max(0,q[0]*LX[0]+q[1]*LX[1]+q[2]*LX[2])});
        const pass=(lw,colf,ox=0,oy=0)=>{g.lineWidth=lw;for(let i=1;i<S.length;i++){g.strokeStyle=colf(i);g.beginPath();g.moveTo(S[i-1][0]+ox,S[i-1][1]+oy);g.lineTo(S[i][0]+ox,S[i][1]+oy);g.stroke()}};
        g.lineCap='round';
        pass(W*1.35,()=>sha(h,-.7,.22*K),W*.12*K,W*.16*K);
        pass(W*1.02,i=>col(lit[i],-.32));
        pass(W*.74,i=>col(lit[i],-.08));
        if(K>.7)pass(W*.36,i=>col(lit[i],.1),-W*.12,-W*.14);
        /* twist: slanted grooves spaced along the 3D length (bunch up at the rim like a real round cord) */
        let acc=0;g.lineWidth=Math.max(.5,W*.1);
        for(let i=1;i<run.length;i++){const d=Math.hypot(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1],run[i][2]-run[i-1][2]);acc+=d;if(acc<W*.5)continue;acc=0;
          const dx=S[i][0]-S[i-1][0],dy=S[i][1]-S[i-1][1],Ls=Math.hypot(dx,dy)||1,tx=dx/Ls,ty=dy/Ls,nx=-ty,ny=tx,c=Math.cos(.7),s=Math.sin(.7),ux=nx*c+tx*s,uy=ny*c+ty*s;
          g.strokeStyle=col(lit[i],-.42*(1-fl*.35));g.beginPath();g.moveTo(S[i][0]-ux*W*.38,S[i][1]-uy*W*.38);g.quadraticCurveTo(S[i][0]+tx*W*.08,S[i][1]+ty*W*.08,S[i][0]+ux*W*.38,S[i][1]+uy*W*.38);g.stroke();
          for(let fi=0;fi<Math.ceil(fz);fi++)if(rnd()<fz/Math.ceil(fz)){const sd2=rnd()>.5?1:-1,l=W*(.3+rnd()*.55),px=S[i][0]+nx*sd2*W*.45,py=S[i][1]+ny*sd2*W*.45,a=Math.atan2(ny*sd2,nx*sd2)+(rnd()-.5)*1.2;g.strokeStyle=sha(h,.25,.5);g.lineWidth=Math.max(.35,W*.045);g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);g.stroke();g.lineWidth=Math.max(.5,W*.1)}}})}}};
/* soft fuzz over the whole ball: many short faint hairs */
const fuzz=(g,x,y,r,h,n,seed)=>{let sd=seed*31+5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;g.lineCap='round';
  for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*r*1.02,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d,l=r*(.04+rnd()*.07),t=rnd()*Math.PI*2;
    g.strokeStyle=sha(h,.35+rnd()*.25,.18+rnd()*.22);g.lineWidth=Math.max(.35,r*.012);g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+Math.cos(t)*l*.5+l*.2,py+Math.sin(t)*l*.5,px+Math.cos(t)*l,py+Math.sin(t)*l);g.stroke()}};
const yf=(o,n)=>(g,x,y,r,h)=>{yarn3(g,x,y,r,h,o);fuzz(g,x,y,r,h,n,o.seed)};
return yf({w:0.16,nb:8,ns:4,seed:91,fl:.8,fz:2.6,halo:2.2},320)})();
const XD=(()=>{
function hx(h){const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]}
function mix(a,b,t){const A=hx(a),B=hx(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`}
const sh=(h,t)=>t<0?mix(h,'#000000',-t):mix(h,'#ffffff',t);
const rgba=(h,a)=>{const[r,g,b]=hx(h);return`rgba(${r},${g},${b},${a})`};
function poly(g,pts){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
const ring=(n,R,x,y,rot=0)=>[...Array(n)].map((_,k)=>{const a=rot+k*2*Math.PI/n;return[x+Math.cos(a)*R,y+Math.sin(a)*R]});

function star(g,x,y,s){g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.moveTo(x,y-s);g.quadraticCurveTo(x,y,x+s,y);g.quadraticCurveTo(x,y,x,y+s);g.quadraticCurveTo(x,y,x-s,y);g.quadraticCurveTo(x,y,x,y-s);g.fill()}
const rr2=(g,x,y,w,h,q)=>{g.beginPath();g.roundRect(x,y,w,h,q)};
// pudding (user 12-15: like a real pudding, not a keycap): flan body in the bead colour, caramel on top
const PDCAR='#8a4a1c';

return{gemr:(g,x,y,r,c)=>{
   g.beginPath();g.arc(x,y+r*.06,r,0,7);g.fillStyle=sh(c,-.35);g.fill();
   g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();
   const O=ring(16,r,x,y,-Math.PI/2),M=ring(8,r*.62,x,y,-Math.PI/2+Math.PI/8),T=ring(8,r*.42,x,y,-Math.PI/2);
   for(let k=0;k<16;k++){const m=M[k>>1];poly(g,[O[k],O[(k+1)%16],m]);g.fillStyle=k%2?rgba('#ffffff',.22):rgba('#000000',.12);g.fill()}
   for(let k=0;k<8;k++){poly(g,[M[k],T[k],T[(k+1)%8]]);g.fillStyle=k%3?rgba('#ffffff',.3):rgba('#000000',.08);g.fill()}
   poly(g,T);g.fillStyle=sh(c,.3);g.fill();
   g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(x-r*.2,y-r*.25,r*.16,r*.07,-.6,0,7);g.fill();
   star(g,x+r*.42,y-r*.42,r*.16)},
gems:(g,x,y,r,c)=>{
   const rr=(s,q,dy=0)=>{g.beginPath();g.roundRect(x-s,y-s+dy,s*2,s*2,q)};
   rr(r*.92,r*.34,r*.08);g.fillStyle=sh(c,-.35);g.fill();
   [[.92,.34,0],[.76,.26,.18],[.6,.2,-.06],[.44,.14,.28]].forEach(([s,q,t])=>{rr(r*s,r*q);g.fillStyle=t>=0?sh(c,t):sh(c,t);g.fill()});
   g.strokeStyle=rgba('#ffffff',.35);g.lineWidth=r*.05;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{g.beginPath();g.moveTo(x+a*r*.44,y+b*r*.44);g.lineTo(x+a*r*.82,y+b*r*.82);g.stroke()});
   g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(x-r*.2,y-r*.22,r*.14,r*.06,-.5,0,7);g.fill();star(g,x+r*.36,y-r*.4,r*.14)},
gem:(g,x,y,r,c)=>{
   const oct=(R,dy=0)=>ring(8,R,x,y+dy,Math.PI/8);
   poly(g,oct(r*1.02,r*.08));g.fillStyle=sh(c,-.38);g.fill();
   const O=oct(r*1.02),I=oct(r*.6);poly(g,O);g.fillStyle=c;g.fill();
   for(let k=0;k<8;k++){poly(g,[O[k],O[(k+1)%8],I[(k+1)%8],I[k]]);const a=Math.PI/8+k*Math.PI/4+Math.PI/8,l=-Math.sin(a)*.6-Math.cos(a)*.3;g.fillStyle=l>0?rgba('#ffffff',.12+l*.3):rgba('#000000',-l*.22);g.fill()}
   poly(g,I);const gr=g.createLinearGradient(x-r*.6,y-r*.6,x+r*.6,y+r*.6);gr.addColorStop(0,sh(c,.4));gr.addColorStop(1,sh(c,.05));g.fillStyle=gr;g.fill();
   g.strokeStyle=rgba('#ffffff',.45);g.lineWidth=r*.04;poly(g,I);g.stroke();
   g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(x-r*.18,y-r*.2,r*.18,r*.07,-.6,0,7);g.fill();star(g,x+r*.18,y+r*.18,r*.12)},
glass:(g,x,y,r,c)=>{ // user 12-16 pick A: deep, nearly solid glass so the colour reads on any spot
   if(glassOld){ // 예전 맑은 유리 (user 12-17: toggle in the bead menu, like sea glass)
   g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=rgba(c,.42);g.fill();
   const gr=g.createRadialGradient(x+r*.25,y+r*.35,r*.05,x,y,r);gr.addColorStop(0,rgba('#ffffff',.55));gr.addColorStop(.5,rgba(c,.1));gr.addColorStop(1,rgba(sh(c,-.4).replace(/rgb\((.*)\)/,'#000000'),0));g.fillStyle=gr;g.fill();
   g.strokeStyle=sh(c,-.15);g.lineWidth=r*.1;g.beginPath();g.arc(x,y,r*.95,0,7);g.stroke();
   g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.ellipse(x-r*.35,y-r*.4,r*.28,r*.15,-.7,0,7);g.fill();
   g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(x+r*.38,y+r*.42,r*.09,0,7);g.fill();return}
   g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=rgba(c,.9);g.fill();
   const gr=g.createRadialGradient(x+r*.3,y+r*.35,r*.05,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.45)');gr.addColorStop(.6,'rgba(255,255,255,0)');g.fillStyle=gr;g.fill();
   g.strokeStyle=sh(c,-.35);g.lineWidth=r*.12;g.beginPath();g.arc(x,y,r*.94,0,7);g.stroke();
   g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.ellipse(x-r*.35,y-r*.4,r*.28,r*.15,-.7,0,7);g.fill();
   g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(x+r*.38,y+r*.42,r*.09,0,7);g.fill()},
wdlog:(g,x,y,r,c)=>woodLog(g,x,y,r,c),
yarn:(g,x,y,r,c)=>YARN(g,x,y,r,c),
sea:(g,x,y,r,c)=>{
   // round pebble with a slightly rough, nibbled edge (fixed pattern, so every bead looks the same)
   const N=26,P=[...Array(N)].map((_,k)=>{const a=k*2*Math.PI/N,w=Math.abs(Math.sin(k*12.9898+3.1)*43758.5453)%1,q=r*(.93+.07*w);return[x+Math.cos(a)*q,y+Math.sin(a)*q]});
   const path=()=>{g.beginPath();P.forEach((p,i)=>{const n=P[(i+1)%N],m=[(p[0]+n[0])/2,(p[1]+n[1])/2];i?g.quadraticCurveTo(p[0],p[1],m[0],m[1]):g.moveTo(m[0],m[1])});const p=P[0],n=P[1];g.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2);g.closePath()};
   g.save();g.translate(0,r*.07);path();g.fillStyle=rgba(sh(c,-.3).startsWith('rgb')?'#7a6a80':'#000000',.25);g.fill();g.restore();
   if(seaOld){ // milky look; the milk is thin enough that the bead still reads as its board colour (user 01-01: bead and board were too different). Other recipes: preview candidates tab
     const M=SEA_MILK;path();g.fillStyle=mix(c,'#ffffff',M.mix);g.fill();
     g.save();path();g.clip();let s=7;const R2=()=>(s=s*16807%2147483647)/2147483647;for(let k=0;k<40;k++){g.fillStyle=`rgba(255,255,255,${M.fl+R2()*M.fl*1.5})`;g.beginPath();g.arc(x+(R2()-.5)*2*r,y+(R2()-.5)*2*r,r*(.04+R2()*.06),0,7);g.fill()}
     const gr=g.createLinearGradient(x,y-r,x,y+r);gr.addColorStop(0,`rgba(255,255,255,${M.top})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);
     if(M.rim){const q=g.createRadialGradient(x,y,r*.5,x,y,r);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,`rgba(255,255,255,${M.rim})`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
     g.restore();return}
   // body in the bead's own colour (user 12-17: it was washed out and didn't match the board colour); frost only as a faint fleck and edge
   const SV='B',lt=0; // user 12-17 pick B: own colour + frosted rim
   path();g.fillStyle=lt?mix(c,'#ffffff',lt):c;g.fill();
   g.save();path();g.clip();let s=7;const R2=()=>(s=s*16807%2147483647)/2147483647;const fa=SV==='B'?.06:.1;for(let k=0;k<40;k++){g.fillStyle=`rgba(255,255,255,${fa*.6+R2()*fa})`;g.beginPath();g.arc(x+(R2()-.5)*2*r,y+(R2()-.5)*2*r,r*(.04+R2()*.06),0,7);g.fill()}
   if(SV==='B'){g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=r*.22;path();g.stroke()}
   const gr=g.createLinearGradient(x,y-r,x,y+r);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore()},
kcp:(g,x,y,r,c)=>{ // classic custard flan: body in colour, caramel cap with drips, plate shadow
 const a=r*.95;g.fillStyle='rgba(120,60,40,.18)';g.beginPath();g.ellipse(x,y+a*.86,a*1.0,a*.2,0,0,7);g.fill();
 flan(g,x,y+a*.1,a,a*.62,a*.95,a*1.5,a*.22);const gr=g.createLinearGradient(x-a,0,x+a,0);gr.addColorStop(0,sh(c,.25));gr.addColorStop(.6,c);gr.addColorStop(1,sh(c,-.15));g.fillStyle=gr;g.fill();
 g.save();flan(g,x,y+a*.1,a,a*.62,a*.95,a*1.5,a*.22);g.clip();const cc=mix(c,PDCAR,.75);g.fillStyle=cc;g.beginPath();g.moveTo(x-a,y-a);g.lineTo(x+a,y-a);g.lineTo(x+a,y-a*.42);
 [[.8,-.42],[.62,-.2],[.45,-.38],[.2,-.3],[0,-.1],[-.2,-.34],[-.42,-.24],[-.62,-.4],[-.8,-.3],[-1,-.42]].forEach(([u,v])=>g.lineTo(x+u*a,y+v*a));g.closePath();g.fill();
 g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(x-a*.25,y-a*.55,a*.25,a*.07,0,0,7);g.fill();g.restore();
 g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(x-a*.55,y+a*.25,a*.08,a*.28,.1,0,7);g.fill()},
kcpd:(g,x,y,r,c)=>{ // plump flan with whipped cream swirl on top
 const a=r*.95;g.fillStyle='rgba(120,60,40,.16)';g.beginPath();g.ellipse(x,y+a*.88,a*.95,a*.18,0,0,7);g.fill();
 flan(g,x,y+a*.2,a,a*.7,a*.95,a*1.35,a*.28);g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle=mix(c,PDCAR,.7);g.fillRect(x-a,y-a*.6,a*2,a*.38);
 [[-.6,.15],[-.15,.22],[.35,.12],[.7,.2]].forEach(([u,l])=>{g.beginPath();g.ellipse(x+u*a,y-a*.25,a*.1,l*a,0,0,7);g.fill()});const gr=g.createLinearGradient(x-a,0,x+a,0);gr.addColorStop(0,'rgba(255,255,255,.3)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=gr;g.fillRect(x-a,y-a,a*2,a*2);g.restore();
 g.fillStyle='#fffdf8';[[0,-.62,.32],[-.22,-.55,.22],[.22,-.55,.22],[0,-.82,.2]].forEach(([u,v,s])=>{g.beginPath();g.arc(x+u*a,y+v*a,s*a,0,7);g.fill()});g.fillStyle='rgba(200,170,160,.35)';g.beginPath();g.arc(x+a*.08,y-a*.6,a*.12,0,7);g.fill()},
kcat:(g,x,y,r,c)=>{const a=r*.86;
   [[-1],[1]].forEach(([s])=>{g.beginPath();g.moveTo(x+s*a*.95,y-a*.35);g.lineTo(x+s*a*.75,y-a*1.12);g.lineTo(x+s*a*.25,y-a*.75);g.closePath();g.fillStyle=sh(c,-.12);g.fill();g.beginPath();g.moveTo(x+s*a*.78,y-a*.5);g.lineTo(x+s*a*.72,y-a*.92);g.lineTo(x+s*a*.42,y-a*.7);g.closePath();g.fillStyle=mix(c,'#ffffff',.5);g.fill()});
   rr2(g,x-a,y-a*.72+a*.18,a*2,a*1.72,a*.6);g.fillStyle=sh(c,-.3);g.fill();rr2(g,x-a,y-a*.72,a*2,a*1.7,a*.6);g.fillStyle=sh(c,.08);g.fill();
   g.fillStyle='#4b2a3b';[-1,1].forEach(s=>{g.beginPath();g.arc(x+s*a*.36,y+a*.02,a*.1,0,7);g.fill()});g.beginPath();g.arc(x-a*.06,y+a*.28,a*.07,0,Math.PI);g.arc(x+a*.06,y+a*.28,a*.07,0,Math.PI);g.strokeStyle='#4b2a3b';g.lineWidth=r*.05;g.stroke();
   g.fillStyle='rgba(255,140,170,.5)';[-1,1].forEach(s=>{g.beginPath();g.ellipse(x+s*a*.6,y+a*.25,a*.14,a*.08,0,0,7);g.fill()})},
kcm:(g,x,y,r,c)=>{const a=r*.95;rr2(g,x-a,y-a+a*.16,a*2,a*1.84,a*.7);g.fillStyle=sh(c,-.22);g.fill();
   rr2(g,x-a,y-a,a*2,a*1.84,a*.7);const gr=g.createRadialGradient(x-a*.3,y-a*.4,a*.1,x,y,a*1.3);gr.addColorStop(0,mix(c,'#ffffff',.6));gr.addColorStop(1,c);g.fillStyle=gr;g.fill();
   g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(x-a*.35,y-a*.5,a*.32,a*.14,-.4,0,7);g.fill()}};
})();

function rrect(g,x,y,w,h,q){g.moveTo(x+q,y);g.arcTo(x+w,y,x+w,y+h,q);g.arcTo(x+w,y+h,x,y+h,q);g.arcTo(x,y+h,x,y,q);g.arcTo(x,y,x+w,y,q);g.closePath()}
let style='gloss';
let SEA_MILK={mix:.18,fl:.09,top:.25,rim:.14}; /* 젖빛 바다유리: white mixed into the body, frost flecks, milk from the top, milky rim */
function shade(hex,a){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const t=a<0?0:255,p=Math.abs(a);r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return`rgb(${r},${g},${b})`}
// empty-spot outline: octagon for the cut-gem style, round for every other style
function flan(g,x,y,a,topW,botW,h,q){const t=y-h/2,b=y+h/2;g.beginPath();g.moveTo(x-topW+q,t);g.lineTo(x+topW-q,t);g.quadraticCurveTo(x+topW,t,x+topW+q*.15,t+q);g.lineTo(x+botW,b-q);g.quadraticCurveTo(x+botW,b,x+botW-q,b);g.lineTo(x-botW+q,b);g.quadraticCurveTo(x-botW,b,x-botW,b-q);g.lineTo(x-topW-q*.15,t+q);g.quadraticCurveTo(x-topW,t,x-topW+q,t);g.closePath()}
const BSZ={heart:1.12,star:1.06,kcp:1.12,kcpd:1.08,wdlog:1.13}; // designs that looked small next to 동글 광택 (user 12-18)
const BOY={heart:-.12,kcp:-.13,kcat:-.08,kcj:-.07,star:-.03,kcpd:-.03}; /* shift so the bead looks centred in its cell (user 12-18) */
let BOYIN=0;
function shapePath(g,st,x,y,R){R*=BSZ[st]||1;if(!BOYIN)y+=(BOY[st]||0)*R;g.beginPath();
  if(st==='gem'){for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}g.closePath()}
  else if(st==='gems'){const a=R*.92;rrect(g,x-a,y-a,a*2,a*2,R*.34)}
  else if(st==='sea'){g.arc(x,y,R*.97,0,7)}
  else if(st==='wdlog'){W5path(g,x,y,R*WLOG_K,WLOG_H);g.moveTo(x,y)}
  else if(st==='kcp'){const a=R*.95;flan(g,x,y+a*.1,a,a*.62,a*.95,a*1.5,a*.22)}
  else if(st==='kcpd'){const a=R*.95;flan(g,x,y+a*.2,a,a*.7,a*.95,a*1.35,a*.28);g.moveTo(x+a*.32,y-a*.62);g.arc(x,y-a*.62,a*.32,0,7)}
  else if(st==='kcat'){const a=R*.86;rrect(g,x-a,y-a*.72,a*2,a*1.72,a*.6);[-1,1].forEach(s=>{g.moveTo(x+s*a*.95,y-a*.35);g.lineTo(x+s*a*.75,y-a*1.12);g.lineTo(x+s*a*.25,y-a*.75);g.closePath()})}
  else if(st==='kcm'){rrect(g,x-R*.95,y-R*.95,R*1.9,R*1.84,R*.66)}
  else if(st==='heart'){g.moveTo(x,y+R*.92);g.bezierCurveTo(x-R*1.35,y+R*.05,x-R*.8,y-R*1.1,x,y-R*.38);g.bezierCurveTo(x+R*.8,y-R*1.1,x+R*1.35,y+R*.05,x,y+R*.92);g.closePath()}
  else if(st==='star'){for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?R*.55:R*1.08;g.lineTo(x+Math.cos(a)*q,y+.08*R+Math.sin(a)*q)}g.closePath()}
  else if(st==='flower'){for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5,cx=x+Math.cos(a)*R*.5,cy=y+Math.sin(a)*R*.5;g.moveTo(cx+R*.5,cy);g.arc(cx,cy,R*.5,0,7)}g.moveTo(x+R*.5,y);g.arc(x,y,R*.5,0,7)}
  else if(isKC(st)){const a=R*.94;rrect(g,x-a,y-a,a*2,a*2,a*(st==='kcj'?.55:st==='kcc'?.24:.34))}
  else g.arc(x,y,R,0,7)}
function holePath(g,x,y,R){shapePath(g,style,x,y,R)}
let NS=false; // true while painting a bead with its shadow left out (beads already in place)
function paintBead(g,m,r,hex,st){const o=(BOY[st]||0)*r*(BSZ[st]||1);if(!o||BOYIN)return paintBead0(g,m,r,hex,st);g.save();g.translate(0,o);BOYIN=1;try{paintBead0(g,m,r,hex,st)}finally{BOYIN=0;g.restore()}}
function paintBead0(g,m,r,hex,st){r*=BSZ[st]||1;
  if(XD[st]){if(NS&&st!=='kcat'){g.save();shapePath(g,st,m,m,r*1.03);g.clip();XD[st](g,m,m,r,hex);g.restore()}else XD[st](g,m,m,r,hex);return}
  if(isKC(st)){ // keycaps: a skirt underneath, a top face, and a dished top lit from above
    const a=r*.94,q=a*(st==='kcj'?.42:st==='kcc'?.24:.34),P=(x,y,w,h,k)=>{g.beginPath();rrect(g,x,y,w,h,k)};
    if(st==='kcj'){ // squishy jelly (user 12-16 pick A): soft glow in the middle, darker edge, big wet highlight
      P(m-a,m-a*.9,a*2,a*1.95,a*.55);const gr=g.createRadialGradient(m,m-a*.1,a*.1,m,m,a*1.3);gr.addColorStop(0,shade(hex,.4));gr.addColorStop(.6,hex);gr.addColorStop(1,shade(hex,-.25));g.fillStyle=gr;g.fill();g.strokeStyle=shade(hex,-.3);g.lineWidth=Math.max(1,r*.08);g.stroke();
      g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(m-a*.3,m-a*.5,a*.42,a*.18,-.3,0,7);g.fill();g.beginPath();g.arc(m+a*.5,m-a*.55,a*.08,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(m+a*.15,m+a*.62,a*.5,a*.12,0,0,7);g.fill();return}
    const low=st==='kcl',skirt=low?.1:.2;
    if(!NS){P(m-a,m-a+a*skirt,a*2,a*2-a*skirt,q);g.fillStyle=shade(hex,-.3);g.fill()}
    P(m-a,m-a,a*2,a*(2-skirt*(NS?0:1.1)),q);g.fillStyle=shade(hex,-.1);g.fill();
    const ti=st==='kcc'?.2:low?.16:.24;const tx=m-a+a*ti,ty=m-a+a*ti*.7,tw=a*2*(1-ti),th=a*2*(1-ti)-a*(low?.2:.36);
    P(tx,ty,tw,th,q*.8);const gr=g.createLinearGradient(0,ty,0,ty+th);gr.addColorStop(0,shade(hex,.22));gr.addColorStop(1,hex);g.fillStyle=gr;g.fill();
    if(!low){g.fillStyle='rgba(255,255,255,.35)';P(tx+tw*.12,ty+th*.1,tw*.5,th*.16,th*.08);g.fill()}
    return}
  if(st==='heart'||st==='star'||st==='flower'||st==='candy'||st==='glitter'){ // gacha bead designs
    const sh=st==='candy'||st==='glitter'?'gloss':st;
    if(!NS){shapePath(g,sh,m,m+r*.07,r);g.fillStyle=shade(hex,-.22);g.fill()}
    shapePath(g,sh,m,m,r);g.fillStyle=hex;g.fill();
    g.save();shapePath(g,sh,m,m,r);g.clip();
    if(st==='candy'){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=r*.28;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(m+k*r*.62-r,m+r);g.lineTo(m+k*r*.62+r,m-r);g.stroke()}}
    const gr=g.createRadialGradient(m-r*.35,m-r*.42,r*.05,m,m,r*1.1);gr.addColorStop(0,'rgba(255,255,255,.8)');gr.addColorStop(.35,'rgba(255,255,255,.12)');gr.addColorStop(.85,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${NS?0:.18})`);g.fillStyle=gr;g.fillRect(m-r*1.2,m-r*1.2,r*2.4,r*2.4);
    if(st==='glitter'){g.fillStyle='rgba(255,255,255,.9)';for(const[a,b,q]of[[-.3,.3,.09],[.35,-.25,.07],[.2,.45,.06],[-.45,-.1,.05],[.5,.15,.05],[0,-.5,.06]]){g.beginPath();g.arc(m+a*r,m+b*r,q*r+.4,0,7);g.fill()}}
    if(st==='flower'){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(m,m,r*.26,0,7);g.fill()}
    g.restore();return}
  const circ=(R,y=0)=>{g.beginPath();g.arc(m,m+y,R,0,7)};
  if(st==='jelly'&&hex===PAL[0][1]){ // white jelly (user 12-27, pick D): shaded body, bright inside at the bottom, so the white highlight shows
    circ(r);g.fillStyle=NS?'#cfd8e6':'#aeb9cb';g.fill();circ(r*.92);g.fillStyle='#e2e8f1';g.fill();
    g.save();circ(r*.92);g.clip();const t=g.createRadialGradient(m+r*.12,m+r*.5,0,m+r*.12,m+r*.5,r*.85);t.addColorStop(0,'#fff');t.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=t;g.fillRect(m-r,m-r,r*2,r*2);g.restore();
    g.fillStyle='#fff';g.beginPath();g.ellipse(m-r*.28,m-r*.42,r*.38,r*.18,-.5,0,7);g.fill();g.beginPath();g.arc(m+r*.42,m+r*.38,r*.1,0,7);g.fill();
  }else if(st==='jelly'){
    circ(r);g.fillStyle=NS?hex:shade(hex,-.18);g.fill();
    const gr=g.createRadialGradient(m,m+r*.15,r*.1,m,m,r*.95);gr.addColorStop(0,shade(hex,.35));gr.addColorStop(1,hex);circ(r*.9);g.fillStyle=gr;g.fill();
    g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(m-r*.28,m-r*.42,r*.38,r*.18,-.5,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.6)';circ(r*.09);g.beginPath();g.arc(m+r*.42,m+r*.38,r*.09,0,7);g.fill();
  }else if(st==='gem'){
    const oct=(R,y=0)=>{g.beginPath();for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;g.lineTo(m+Math.cos(a)*R,m+y+Math.sin(a)*R)}g.closePath()};
    if(!NS){oct(r*1.04,r*.08);g.fillStyle=shade(hex,-.3);g.fill()}
    oct(r*1.04);g.fillStyle=hex;g.fill();
    for(let k=0;k<8;k++){const a1=Math.PI/8+k*Math.PI/4,a2=a1+Math.PI/4;g.beginPath();g.moveTo(m+Math.cos(a1)*r*1.04,m+Math.sin(a1)*r*1.04);g.lineTo(m+Math.cos(a2)*r*1.04,m+Math.sin(a2)*r*1.04);g.lineTo(m+Math.cos(a2)*r*.6,m+Math.sin(a2)*r*.6);g.lineTo(m+Math.cos(a1)*r*.6,m+Math.sin(a1)*r*.6);g.closePath();const s=Math.sin(a1+Math.PI/8);g.fillStyle=s<0?'rgba(255,255,255,.28)':'rgba(0,0,0,.12)';g.fill()}
    oct(r*.6);g.fillStyle=shade(hex,.22);g.fill();
    g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(m-r*.18,m-r*.22,r*.2,r*.1,-.6,0,7);g.fill();
  }else if(st==='flat'){
    if(!NS){circ(r*.96,r*.1);g.fillStyle=shade(hex,-.25);g.fill()}
    circ(r*.96,-r*.04);g.fillStyle=hex;g.fill();
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=r*.12;circ(r*.7,-r*.04);g.stroke();
  }else if(st==='pearl'){
    const gr=g.createRadialGradient(m-r*.3,m-r*.35,r*.05,m,m,r);gr.addColorStop(0,'#fff');gr.addColorStop(.35,shade(hex,.45));gr.addColorStop(.85,hex);gr.addColorStop(1,NS?hex:shade(hex,-.2));circ(r);g.fillStyle=gr;g.fill();
    const sh=g.createLinearGradient(m-r,m+r,m+r,m-r);sh.addColorStop(0,'rgba(180,220,255,.25)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(255,190,230,.25)');circ(r);g.fillStyle=sh;g.fill();
  }else{
    circ(r);g.fillStyle=hex;g.fill();
    const gr=g.createRadialGradient(m-r*.35,m-r*.42,r*.05,m,m,r);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(.35,'rgba(255,255,255,.12)');gr.addColorStop(.8,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${NS?0:.2})`);circ(r);g.fillStyle=gr;g.fill();
  }
}
// beads already in their right spot are drawn plainer so the ones still to move stand out
let placedLook='noshadow';
const HELD=[['white','하얀 빛 테두리'],['pink','진한 후광'],['float','둥실 띄우기'],['dim','주변 살짝 어둡게'],['fade','나머지 흐리게'],['cream','크림 받침'],['off','기본']]; /* how a picked-up group on the board stands out (user 12-18) */
let heldFloat=false; /* 기타 탭 '집은 비즈 더 띄우기' (user 12-18): on = 둥실 띄우기, off = the original lift */
// menu preview of a placed-bead look (user 12-17): left two beads in their spots with this look, right one ordinary bead not in place
function placedPrev(look){const C=32,c=document.createElement('canvas'),R=Math.round(C*.43),dpr=2;c.width=3*C*dpr;c.height=C*dpr;const g=c.getContext('2d');g.scale(dpr,dpr);const ci=[6,9,13],keep=placedLook;placedLook=look;
  ci.forEach((k,i)=>{g.fillStyle=BGC[k];g.fillRect(i*C,0,C,C);const sp=i<2?placedSprite(k,R*dpr):sprite(2,R*dpr),sz=sp.width/dpr;g.drawImage(sp,i*C+C/2-sz/2,C/2-sz/2,sz,sz)});placedLook=keep;return c.toDataURL()}
const PLACED=[['noshadow','그림자만 없앰'],['matte','광택 없이 납작'],['off','구분 안 함']]; // 반투명 removed (user 12-17)
function placedSprite(ci,r){const k='P'+placedLook+style+ci+'_'+r;if(sprites.has(k))return sprites.get(k);const c=document.createElement('canvas'),s=Math.ceil(r*2.2+2),m=s/2,g=c.getContext('2d'),hex=PAL[ci][1],sh=['gem','gems','sea','wdlog','yarn','kcm','kcp','kcpd','kcat','heart','star','flower'].includes(style)||isKC(style)?style:'gloss';c.width=c.height=s;
  if(placedLook==='noshadow'){NS=true;try{paintBead(g,m,r,hex,style)}finally{NS=false}}
  else if(placedLook==='matte'){shapePath(g,sh,m,m,r*.96);g.fillStyle=hex;g.fill()}
  else if(placedLook==='sunk'){shapePath(g,sh,m,m,r*.88);g.fillStyle=shade(hex,-.06);g.fill();g.save();shapePath(g,sh,m,m,r*.88);g.clip();g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=r*.22;shapePath(g,sh,m,m-r*.06,r*.98);g.stroke();g.restore()}
  else if(placedLook==='soft'){g.globalAlpha=.55;shapePath(g,sh,m,m,r*.96);g.fillStyle=hex;g.fill();g.globalAlpha=1}
  else if(placedLook==='rim'){shapePath(g,sh,m,m,r*.96);g.fillStyle=hex;g.fill();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=Math.max(1,r*.12);shapePath(g,sh,m,m,r*.8);g.stroke()}
  sprites.set(k,c);return c}
function sprite(ci,r,st=style){const k=st+ci+'_'+r;if(sprites.has(k))return sprites.get(k);const c=document.createElement('canvas'),s=Math.ceil(r*2.2+2);c.width=c.height=s;paintBead(c.getContext('2d'),s/2,r,PAL[ci][1],st);sprites.set(k,c);return c}
const urls=new Map();
function holeURL(){const k='hole:'+style;if(!urls.has(k)){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');shapePath(g,style,32,32,isKC(style)?27:29);g.fillStyle='#000';g.fill();urls.set(k,c.toDataURL())}return urls.get(k)}
function beadURL(ci){const k=style+ci;if(!urls.has(k))urls.set(k,sprite(ci,26).toDataURL());return urls.get(k)}
// the same picture as a short CSS name: the long image text is handed to the page once per colour instead of on every tap
const beadVars=new Map();
function beadVar(ci){const n='--bd-'+style+ci,u=beadURL(ci);if(beadVars.get(n)!==u){beadVars.set(n,u);document.documentElement.style.setProperty(n,`url(${u})`)}return`var(${n})`}
const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
function css(v){probe.style.color=`var(${v})`;return getComputedStyle(probe).color}
// background picture: flat colour fields, same colours merge into one shape, no lines
function lum(hex){const n=parseInt(hex.slice(1),16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255}
/* board colour = the bead colour, only a little lighter: dark colours hardly change, or black's background looks like a dark grey bead (user 12-24) */
const BGC=PAL.map(([,h])=>{const l=lum(h);return shade(h,l>.85?-.05:Math.min(.15,.05+l*.3))}),SOCK=PAL.map(([,h])=>shade(h,lum(h)>.85?-.2:-.22));
let bgCache=null;
function bgLayer(w,h,cells,c,dpr){const key=w+'x'+h+':'+c.toFixed(3)+':'+dpr+':'+cells.join('');if(bgCache&&bgCache.key===key)return bgCache.cv;
  const cv2=document.createElement('canvas');cv2.width=Math.round(w*c*dpr);cv2.height=Math.round(h*c*dpr);const g=cv2.getContext('2d');g.scale(dpr,dpr);
  for(let i=0;i<cells.length;i++){const x=i%w,y=i/w|0;g.fillStyle=BGC[cells[i]];g.fillRect(Math.floor(x*c),Math.floor(y*c),Math.ceil(c)+1,Math.ceil(c)+1)}
  bgCache={key,cv:cv2};return cv2}
// boxes: only repaint these cell rectangles [x0,y0,x1,y1) of what is already on the canvas (moving beads); without it the whole picture is painted
function drawGrid(canvas,w,h,cells,live,boxes){
  const g=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2.5),main=canvas===cv,W=main&&fitW?fitW:canvas.clientWidth||300,c0=main?baseC:W/w,H=main?(fitH||canvas.clientHeight||c0*h):c0*h;
  if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);if(!main)canvas.style.height=H+'px'}
  const z=main?view.z:1,vx=main?view.x:0,vy=main?view.y:0,c=c0*z,ex=k=>Math.round((vx+k*c)*dpr),ey=k=>Math.round((vy+k*c)*dpr);
  const selSet=live&&sel&&sel.src==='board'?new Set(sel.idx):null,r=c*.43,rs=Math.round(r*dpr),now=performance.now(),tw=live&&now<hintUntil,hm=selSet&&heldFloat?'float':'off';
  for(const B of boxes||[null]){const bx0=B?B[0]:0,by0=B?B[1]:0,bx1=B?B[2]:w,by1=B?B[3]:h;
  g.setTransform(1,0,0,1,0,0);if(B){const X=ex(bx0),Y=ey(by0),BW=ex(bx1)-X,BH=ey(by1)-Y;g.save();g.beginPath();g.rect(X,Y,BW,BH);g.clip();g.clearRect(X,Y,BW,BH)}else g.clearRect(0,0,canvas.width,canvas.height);
  {// background drawn in device pixels on the exact cell grid, so beads sit dead-centre in their squares at any zoom
    const bg=live?S.tgt:cells;
    for(let y=Math.max(0,by0);y<Math.min(h,by1);y++){const Y0=ey(y),Y1=ey(y+1);if(Y1<0||Y0>canvas.height)continue;const xe=Math.min(w,bx1);let x=Math.max(0,bx0);while(x<xe){const k=bg[y*w+x];let e=x+1;while(e<xe&&bg[y*w+e]===k)e++;if(k>=0){g.fillStyle=BGC[k];g.fillRect(ex(x),Y0,ex(e)-ex(x),Y1-Y0)}x=e}}}
  g.setTransform(dpr,0,0,dpr,0,0);
  for(const pass of selSet?[0,1]:[0]){
  if(pass===1)drawHeld(g,selSet,w,c,vx,vy,now,dpr,hm);else if(hm==='fade')g.globalAlpha=.45;
  for(let yy=Math.max(0,by0-1);yy<Math.min(h,by1+1);yy++)for(let xx=Math.max(0,bx0-1);xx<Math.min(w,bx1+1);xx++){const i=yy*w+xx; /* a bead never reaches further than the next cell */
    if(selSet&&(pass===0)===selSet.has(i))continue;
    const x=i%w,y=i/w|0,cx=Math.round((vx+x*c+c/2)*dpr)/dpr,cy=Math.round((vy+y*c+c/2)*dpr)/dpr,ci=cells[i],an=live&&anims.get(i);
    if(cx<-c||cy<-c||cx>W+c||cy>H+c)continue;
    if((live?S.tgt[i]:ci)<0)continue; // void: not part of the picture
    let sc=1,ox=0,kx=1,ky=1,kd=0,pw=0,pt=0;
    if(an){const t=(now-an.t0)/(an.d||300);if(t<0)sc=0;else if(t<1){if(an.type==='pop'&&isKC(style)){if(t<.4){const e=(t/.4)**2;kd=-c*.6*(1-e);sc=1.14-.1*e}else if(t<.55){sc=1.04}else if(t<.72){const e=(t-.55)/.17;sc=1.02;ky=1-.15*Math.sin(e*Math.PI/2);kx=1+.05*Math.sin(e*Math.PI/2)}else{const e=(t-.72)/.28;ky=.85+.15*e+.05*Math.sin(e*Math.PI);kx=1.05-.05*e}}
      else if(an.type==='pop'&&famOf(style)==='pud'){ // pudding (user 12-15): small pop, then a very slight side-to-side wave that starts at the base and dies out
        const T=t*(an.d||300)/300;sc=T>=1?1:T<.6?1.1*T/.6:1.1-.1*(T-.6)/.4;if(T>.4){const w=(T-.4)/((an.d||300)/300-.4);pw=.055*(1-w)**1.6;pt=w*Math.PI*5}}
      else if(an.type==='pop')sc=t<.6?1.3*t/.6:1.3-.3*(t-.6)/.4;else if(an.type==='wob')sc=1+.15*Math.sin(t*Math.PI);else if(an.type==='lift')sc=t<1?0:1;else if(an.type==='shake')ox=Math.sin(t*30)*c*.12*(1-t)}}
    if(an&&an.type==='ghost'&&now<an.t0+an.d){const sp=sprite(an.c,rs),sz=sp.width/dpr*1.16;g.fillStyle='rgba(60,20,45,.22)';g.beginPath();g.ellipse(cx,cy+c*.2,r*.8,r*.35,0,0,7);g.fill();g.drawImage(sp,cx-sz/2,cy-sz/2-c*.1,sz,sz);continue}
    if(ci<0||sc===0){ // empty spot: a recessed socket in the background colour
      const k=live?S.tgt[i]:ci,X=cx+ox;
      if(isKC(style)){drawSwitch(g,X,cy,r,k);continue}g.fillStyle=SOCK[k];holePath(g,X,cy,r*1.02);g.fill(); // hole has the same shape as the bead style in use
      g.fillStyle=BGC[k];g.globalAlpha=.55;holePath(g,X,cy+c*.035,r*.86);g.fill();g.globalAlpha=1;continue}
    if(an&&an.type==='pop'&&isKC(style)){const t=(now-an.t0)/(an.d||300);if(t>=0&&t<.75)drawSwitch(g,cx,cy,r,live?S.tgt[i]:ci,t<.3?0:t<.55?(t-.3)/.25:Math.max(0,1-(t-.55)/.2))}
    let oy=0;if(live&&selSet&&selSet.has(i)){const p=Math.min(1,(now-(sel.t0||0))/380),b=1+2.7*(p-1)**3+1.7*(p-1)**2;const fl=hm==='float';sc*=1+(fl?.26:.16)*b;oy=-c*(fl?.28:.1)*b;if(!fl){g.fillStyle='rgba(60,20,45,.22)';g.beginPath();g.ellipse(cx,cy+c*.2,r*.8,r*.35,0,0,7);g.fill()}}
    const sp=live&&placedLook!=='off'&&ci===S.tgt[i]&&!(an&&an.type==='pop')?placedSprite(ci,rs):sprite(ci,rs),sz=sp.width/dpr*sc,dw=sz*kx,dh=sz*ky;if(pw){const n=8,sw=sp.width,shh=sp.height,y0=cy+sz/2-dh+oy+kd;for(let q=0;q<n;q++){const h=1-(q+.5)/n,dx=pw*c*Math.sin(pt-h*2.2)*h*1.6;g.drawImage(sp,0,shh*q/n,sw,shh/n,cx-dw/2+ox+dx,y0+dh*q/n,dw,dh/n+.6)}}else g.drawImage(sp,cx-dw/2+ox,cy+sz/2-dh+oy+kd,dw,dh);
    if(live&&shines.length)for(const sh of shines){if(S.tgt[i]!==sh.c)continue;const t=(now-sh.t0-(x+y)*22)/520;if(t<=0||t>=1)continue;const a=Math.sin(t*Math.PI);
      g.globalAlpha=a;g.drawImage(shineSprite(c*dpr),cx-c,cy-c,c*2,c*2);g.globalAlpha=1;
      if((x*7+y*13)%5===0){const s2=c*.38*a;g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.moveTo(cx,cy-s2);g.lineTo(cx+s2*.22,cy-s2*.22);g.lineTo(cx+s2,cy);g.lineTo(cx+s2*.22,cy+s2*.22);g.lineTo(cx,cy+s2);g.lineTo(cx-s2*.22,cy+s2*.22);g.lineTo(cx-s2,cy);g.lineTo(cx-s2*.22,cy-s2*.22);g.fill()}}
    if(tw&&cells[i]!==S.tgt[i]){const a=.5+.5*Math.sin(now/120+i);g.fillStyle=`rgba(255,255,255,${.85*a})`;g.beginPath();const s=c*.32*a+1;g.moveTo(cx,cy-s);g.lineTo(cx+s*.25,cy-s*.25);g.lineTo(cx+s,cy);g.lineTo(cx+s*.25,cy+s*.25);g.lineTo(cx,cy+s);g.lineTo(cx-s*.25,cy+s*.25);g.lineTo(cx-s,cy);g.lineTo(cx-s*.25,cy-s*.25);g.fill()}
    if(an&&an.type==='pop'&&!isKC(style)){const t=(now-an.t0)/480;if(t>0&&t<1){g.fillStyle=PAL[ci][1];g.globalAlpha=1-t;for(let k=0;k<6;k++){const a=k/6*Math.PI*2+.3,d=c*(.5+t*.7);g.beginPath();g.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,c*.08*(1-t)+.5,0,7);g.fill()}g.globalAlpha=1}}
  }
  g.globalAlpha=1}
  if(B)g.restore()}
}
// the soft light of the finished-colour wave, painted once per size
let shineCv=null;
function shineSprite(R){R=Math.round(R);if(shineCv&&shineCv.R===R)return shineCv;const c=document.createElement('canvas');c.width=c.height=R*2;c.R=R;const g=c.getContext('2d'),gr=g.createRadialGradient(R,R,0,R,R,R*.75);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.6,'rgba(255,250,220,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,R*2,R*2);return shineCv=c}
let hgCv=null;
function hgBlob(set,w,c,vx,vy,oy,R,col,W,H,dpr){if(!hgCv)hgCv=document.createElement('canvas');if(hgCv.width!==W||hgCv.height!==H){hgCv.width=W;hgCv.height=H}const q=hgCv.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);q.setTransform(dpr,0,0,dpr,0,0);q.fillStyle=col;for(const i of set){const x=i%w,y=i/w|0;q.beginPath();q.arc(vx+x*c+c/2,vy+y*c+c/2+oy,R,0,7);q.fill()}return hgCv}
let hgCv2=null;
function drawHeld(g,set,w,c,vx,vy,now,dpr,hm){if(hm==='off'||hm==='fade')return;const W=g.canvas.width,H=g.canvas.height,p=Math.min(1,(now-(sel.t0||0))/380),u=c*dpr/28,bl=v=>`blur(${Math.max(1,v*u).toFixed(1)}px)`,B=(oy,R,col)=>hgBlob(set,w,c,vx,vy,oy,R,col,W,H,dpr);
  g.save();g.setTransform(1,0,0,1,0,0);
  if(hm==='white'){if(!hgCv2)hgCv2=document.createElement('canvas');if(hgCv2.width!==W||hgCv2.height!==H){hgCv2.width=W;hgCv2.height=H}const q=hgCv2.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);const b=B(-c*.1*p,c*.74,'#fff');q.filter=bl(4);q.drawImage(b,0,0);q.drawImage(b,0,0);q.filter='none';g.globalAlpha=p;g.drawImage(hgCv2,0,0);g.drawImage(hgCv2,0,0);g.drawImage(hgCv2,0,0)}
  else if(hm==='pink'){g.globalAlpha=.95*p;g.filter=bl(9);g.drawImage(B(-c*.1*p,c*.95,'#ff7fb2'),0,0);g.globalAlpha=p;g.filter=bl(3);g.drawImage(B(-c*.1*p,c*.66,'#fff'),0,0)}
  else if(hm==='float'){g.globalAlpha=.45*p;g.filter=bl(5);g.drawImage(B(c*.25,c*.62,'#3c142d'),0,0)}
  else if(hm==='dim'){if(!hgCv2)hgCv2=document.createElement('canvas');if(hgCv2.width!==W||hgCv2.height!==H){hgCv2.width=W;hgCv2.height=H}const q=hgCv2.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);q.fillStyle='rgba(40,20,40,.34)';q.fillRect(0,0,W,H);q.globalCompositeOperation='destination-out';q.filter=bl(6);q.drawImage(B(0,c*.8,'#000'),0,0);q.filter='none';q.globalCompositeOperation='source-over';g.globalAlpha=p;g.drawImage(hgCv2,0,0)}
  else if(hm==='cream'){g.globalAlpha=p;g.shadowColor='rgba(90,40,70,.28)';g.shadowBlur=10*u;g.shadowOffsetY=3*u;g.drawImage(B(-c*.1*p,c*.78,'#fff8ef'),0,0)}
  g.filter='none';g.restore()}
// the board canvas fills the whole play area (top bar to shelf), so zooming in uses the full screen, not just the picture's box
let baseC=10,fitW=0,fitH=0;
function drawSwitch(g,x,y,r,k,p=0){const a=r*.8,q=a*.22,dy=a*.14*p,sy=1-.1*p; // p: 0 = up, 1 = pushed down by a keycap
  // empty keycap spot (user 12-16 pick B): pale socket + a big stem in the exact answer colour, so white / gray / dark gray never blur together
  const h=PAL[k][1];g.save();g.translate(x,y+dy);g.scale(1,sy);
  g.beginPath();rrect(g,-a,-a,a*2,a*2,q);g.fillStyle='rgba(255,255,255,.55)';g.fill();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=Math.max(1,r*.05);g.stroke();
  const L=a*1.15*(1-.2*p),T=a*.46;g.beginPath();g.rect(-T/2,-L/2,T,L);g.rect(-L/2,-T/2,L,T);g.strokeStyle=shade(h,-.5);g.lineWidth=Math.max(1.5,r*.11);g.stroke();g.fillStyle=h;g.fill();
  g.restore()}
function fit(){const W=Math.floor(wrap.clientWidth),H=Math.floor(wrap.clientHeight);if(!W||!H)return;fitW=W;fitH=H;baseC=Math.min(W/S.w,H/S.h);if(cv.style.width!==W+'px'||cv.style.height!==H+'px'){cv.style.width=W+'px';cv.style.height=H+'px'} /* height too: the shelf growing to 6 rows shrinks the board area (bug 12-17: board covered the shelf) */clampView()}
function drawBoard(){if(!S)return;fit();drawGrid(cv,S.w,S.h,peek?S.tgt:S.cur,!peek);painted=null;if(!peek)boardSig();warmSprites()}
/* ---------- repaint only what moves ---------- */
// painted = what each cell looked like when it was last put on the canvas. -1 = it was moving, so it has to be painted again next time.
let painted=null,paintKey='';
function boardSig(){const now=performance.now(),n=S.cur.length,q=new Int32Array(n),onB=sel&&sel.src==='board',hold=onB?new Set(sel.idx):null,rise=onB&&now-(sel.t0||0)<380;
  for(let i=0;i<n;i++){const t=S.tgt[i];if(t<0)continue;const c=S.cur[i],a=anims.get(i);let v=((c+1)*64+t+1)*8;
    if(a){if(a.type==='pop'&&now<a.t0)v=((c+1)*64+t+1)*8+1; /* its bead is still on the way: an empty spot */
      else if(a.type==='ghost')v=now<a.t0+a.d?((a.c+1)*64+t+1)*8+2:v;
      else v=-1}
    if(hold&&hold.has(i))v=rise?-1:v+3;
    if(v!==-1)for(const sh of shines)if(sh.c===t){const e=now-sh.t0-(i%S.w+(i/S.w|0))*22;if(e>0&&e<520){v=-1;break}}
    q[i]=v}
  const old=painted;painted=q;paintKey=[S.w,S.h,baseC,view.z,view.x,view.y,style,placedLook,devicePixelRatio,cv.width,cv.height].join();return old}
function drawMoving(){if(!S)return;const key=paintKey,old=painted,now=performance.now();
  if(peek||!old||old.length!==S.cur.length||now<hintUntil||(heldFloat&&sel&&sel.src==='board')){drawBoard();return}
  boardSig();if(paintKey!==key){drawBoard();return}
  const w=S.w,h=S.h;let L=[];
  for(let i=0;i<old.length;i++)if(painted[i]===-1||painted[i]!==old[i]){const x=i%w,y=i/w|0;L.push([x-1,y-1,x+2,y+2]) /* may stick out past the picture: edge beads do too */}
  if(!L.length)return;
  // join boxes that touch, so no spot is painted twice
  for(let go=true;go;){go=false;const M=[];for(const b of L){const m=M.find(m=>b[0]<m[2]&&m[0]<b[2]&&b[1]<m[3]&&m[1]<b[3]);if(m){m[0]=Math.min(m[0],b[0]);m[1]=Math.min(m[1],b[1]);m[2]=Math.max(m[2],b[2]);m[3]=Math.max(m[3],b[3]);go=true}else M.push(b)}L=M}
  drawGrid(cv,w,h,S.cur,true,L)}
// a phone may drop the canvas while the app is in the background: paint everything again on return
document.addEventListener('visibilitychange',()=>{if(!document.hidden)drawBoard()});addEventListener('pageshow',e=>{if(e.persisted)drawBoard()});
// get every bead picture of this board ready ahead of time, one colour at a time, so the first tap doesn't have to wait for it
let warmKey='',warmT=0;
function warmSprites(){if(peek||view.z>1.01||!fitW)return;const rs=Math.round(baseC*.43*Math.min(devicePixelRatio||1,2.5)),k=[style,placedLook,rs,S.name,seaOld,glassOld].join();if(k===warmKey)return;warmKey=k;clearTimeout(warmT);
  const L=[...new Set(S.tgt)].filter(c=>c>=0);const one=()=>{if(warmKey!==k||!L.length)return;if(!anims.size){const c=L.pop();beadVar(c);sprite(c,rs);if(placedLook!=='off')placedSprite(c,rs)}warmT=setTimeout(one,30)};warmT=setTimeout(one,200)}
let looping=false;
function loop(){const now=performance.now();shines=shines.filter(sh=>now-sh.t0<(S?(S.w+S.h)*22:0)+600);for(const[k,a]of anims)if(now-a.t0>(a.d||300)+300)anims.delete(k);drawMoving();if(anims.size||shines.length||now<hintUntil||(sel&&now-(sel.t0||0)<420))requestAnimationFrame(loop);else looping=false}
function kick(){if(!looping){looping=true;requestAnimationFrame(loop)}}

