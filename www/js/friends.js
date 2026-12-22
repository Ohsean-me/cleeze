/* 비즈 친구 = 봉제 인형 (user 12-23: candidate C, moved as is). No dot texture, no filters.
   FR2.svg(id, time, bright): time = am/day/dusk/night/snow outfit; at night the colours go dim and bluish
   so the friends don't stand out in the window, unless bright (capsule prize card). */
const FR2=(()=>{let uid=0;
const hx=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const E=(x,y,a,b=a,r=0)=>{const c=Math.cos(r*Math.PI/180),s=Math.sin(r*Math.PI/180),f=v=>v.toFixed(2);return`M${f(x-a*c)} ${f(y-a*s)}A${a} ${b} ${r} 1 1 ${f(x+a*c)} ${f(y+a*s)}A${a} ${b} ${r} 1 1 ${f(x-a*c)} ${f(y-a*s)}Z`};
/* 비율은 모두 120x146 칸, 바닥 y=132 */
const C={chick:'#ffd45e',bunny:'#fff1ee',mouse:'#b9b4c6',pink:'#ffb3c6',or:'#ff9d45',cream:'#f8dfc2',straw:'#f4d58c',red:'#f0737c',navy:'#6b7fd0',white:'#fbf8ff',scarf:'#ff9f62',green:'#b9d96a'};
const INK='#4a3540';
function outfit(t,T,N,w,nw){const x=60,P=[];
  const scarf=c=>{P.push([`M${x-nw} ${N-5}Q${x} ${N+5} ${x+nw} ${N-5}Q${x+nw+5} ${N+1} ${x+nw-1} ${N+6}Q${x} ${N+16} ${x-nw+1} ${N+6}Q${x-nw-5} ${N+1} ${x-nw} ${N-5}Z`,c,'knit'],[`M${x+nw*.35} ${N+6}l10 -2q5 11 5 21q-6 3 -12 1q0 -10 -3 -20Z`,c,'knit'])};
  if(t==='am'){const a=x+w*.5,b=T+7;P.push([`M${a} ${b}C${a-6} ${b-13} ${a-21} ${b-12} ${a-19} ${b}C${a-20} ${b+11} ${a-7} ${b+10} ${a} ${b}Z`,C.pink],[`M${a} ${b}C${a+6} ${b-12} ${a+20} ${b-9} ${a+18} ${b+3}C${a+17} ${b+13} ${a+6} ${b+10} ${a} ${b}Z`,C.pink],[E(a,b,4.6),'#ff8fae'])}
  if(t==='day')P.push([E(x,T+9,w*.98,7.5,-4),C.straw,'straw'],[`M${x-w*.56} ${T+8}C${x-w*.56} ${T-20} ${x+w*.5} ${T-23} ${x+w*.56} ${T+4}Q${x} ${T+13} ${x-w*.56} ${T+8}Z`,C.straw,'straw'],[`M${x-w*.57} ${T+2}Q${x} ${T+7} ${x+w*.56} ${T-2}L${x+w*.57} ${T+4.4}Q${x} ${T+13} ${x-w*.57} ${T+8.6}Z`,C.red]);
  if(t==='dusk')scarf(C.scarf);
  if(t==='night')P.push([`M${x-w*.66} ${T+10}C${x-w*.5} ${T-16} ${x+w*.2} ${T-28} ${x+w*.95} ${T-6}Q${x+w*1.1} ${T+2} ${x+w*1.05} ${T+12}Q${x+w*.8} ${T-1} ${x+w*.66} ${T+8}Z`,C.navy],[E(x+w*1.05,T+15,6.5),C.white],[`M${x-w*.7} ${T+6}Q${x} ${T-3} ${x+w*.7} ${T+5}q4 5 -1 9Q${x} ${T+5} ${x-w*.68} ${T+15}q-6 -4 -2 -9Z`,C.white]);
  if(t==='snow'){scarf(C.red);P.push([E(x,T-15,7.5),C.white],[`M${x-w*.66} ${T+9}C${x-w*.68} ${T-19} ${x+w*.68} ${T-19} ${x+w*.66} ${T+9}Z`,C.red,'knit'],[`M${x-w*.72} ${T+3}Q${x} ${T-6} ${x+w*.72} ${T+3}q5 5 0 10Q${x} ${T+4} ${x-w*.72} ${T+13}q-5 -5 0 -10Z`,C.white])}
  return P}
/* 몸: [모양, 색, 무늬]. back = 얼굴 뒤, 순서대로 그림 */
const G={
 chick:{p:[[E(45,130,9,5),C.or],[E(75,130,9,5),C.or],['M57 27C50 19 51 9 58 9C60 14 61 18 62 27Z',C.chick],['M60 27C61 17 67 11 73 14C72 20 69 25 65 28Z',C.chick],['M60 24C86 24 99 55 99 86C99 116 84 130 60 130C36 130 21 116 21 86C21 55 34 24 60 24Z',C.chick,'body'],[E(60,106,25,20),mix(C.chick,'#ffffff',.55),'soft'],[E(22,92,8,17,18),mix(C.chick,'#f0a030',.22)],[E(98,92,8,17,-18),mix(C.chick,'#f0a030',.22)]],
  f:[['M51 72Q60 64 69 72Q60 82 51 72Z',C.or]],ey:64,ex:19,T:26,N:89,w:29,nw:36},
 bunny:{p:[[E(37,24,10,28,-13),C.bunny],[E(37,25,5,20,-13),C.pink,'soft'],[E(83,24,10,28,13),C.bunny],[E(83,25,5,20,13),C.pink,'soft'],[E(60,106,25,25),C.bunny,'body'],[E(43,127,13,8,-6),C.bunny],[E(77,127,13,8,6),C.bunny],[E(60,64,37,30),C.bunny,'body'],[E(38,103,7.5,12,28),C.bunny],[E(82,103,7.5,12,-28),C.bunny]],
  f:[['M56.5 70.5h7q0 3 -3.5 4.4q-3.5 -1.4 -3.5 -4.400Z','#ff8fae']],m:1,ey:66,ex:19,T:36,N:93,w:25,nw:23},
 mouse:{p:[['M80 122C100 128 114 118 109 104C106 95 96 98 99 105C101 110 107 108 106 104C109 113 98 121 80 114Z',C.pink],[E(29,36,18,18),C.mouse],[E(29,37,11.5,11.5),C.pink,'soft'],[E(91,36,18,18),C.mouse],[E(91,37,11.5,11.5),C.pink,'soft'],[E(60,107,25,24),C.mouse,'body'],[E(60,111,15,15),C.cream,'soft'],[E(44,128,11,7,-6),C.pink],[E(76,128,11,7,6),C.pink],[E(60,66,36,28.5),C.mouse,'body'],[E(60,78,13,9),C.cream,'soft'],[E(39,103,7,11.5,28),C.mouse],[E(81,103,7,11.5,-28),C.mouse]],
  f:[[E(60,72.5,4.2,3.2),'#ff8fae']],m:1,wh:1,ey:66,ex:19,T:38,N:94,w:26,nw:23}};
function eyes(g,t){const{ex,ey}=g,L=60-ex,R=60+ex;if(t==='night')return`<path d="M${L-5} ${ey}q5 5 10 0M${R-5} ${ey}q5 5 10 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  return[L,R].map(x=>`<circle cx="${x}" cy="${ey}" r="4.6" fill="#33262e"/><circle cx="${x}" cy="${ey}" r="3.2" fill="none" stroke="#6b5560" stroke-width=".8"/><circle cx="${x-1.5}" cy="${ey-1.7}" r="1.4" fill="#fff"/>`).join('')}
const probe=document.createElementNS('http://www.w3.org/2000/svg','path');
function hair(d,seed){probe.setAttribute('d',d);const n=probe.getTotalLength();let s=seed*7919+13,o='';const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let l=0;l<n;l+=1.5){const p=probe.getPointAtLength(l),q=probe.getPointAtLength(Math.min(n,l+.6)),L=Math.hypot(q.x-p.x,q.y-p.y)||1,nx=(q.y-p.y)/L,ny=-(q.x-p.x)/L,h=1.2+R()*2,k=(R()-.5)*2.4;o+=`M${(p.x-nx).toFixed(1)} ${(p.y-ny).toFixed(1)}l${(nx*h+ny*k).toFixed(1)} ${(ny*h-nx*k).toFixed(1)}`}return o}
const hc={};
let NT=0;const night=c=>NT?mix(c,'#232552',.44):c;
function part([d,c,k],i){const id='f2'+(uid++),lite=c===C.bunny||c===C.white,W=NT?'#a9aede':'#ffffff';let dark=lite?mix(c,'#a58bb8',.38):mix(c,'#8a3a4a',.3);c=night(c);dark=night(dark);
  if(k==='soft')return`<path d="${d}" fill="${c}" opacity=".9"/>`+(`<path d="${d}" fill="none" stroke="${dark}" stroke-width="1" stroke-dasharray="3 2.4" stroke-linecap="round" opacity=".7"/>`);
  let tex='';
  if(k==='knit')tex=`<path d="M0 0${Array.from({length:42},(_,j)=>`M${j*3.4-10} -30v200`).join('')}" stroke="${dark}" stroke-width=".9" opacity=".35"/>`;
  if(k==='straw')tex=`<path d="${Array.from({length:16},(_,j)=>`M0 ${j*4-25}q60 9 120 -4`).join('')}" stroke="${dark}" stroke-width=".9" fill="none" opacity=".45"/>`;
  const clip=`<clipPath id="${id}"><path d="${d}"/></clipPath>`;
  const key=d+c,h=hc[key]||(hc[key]=hair(d,i+1));
  return`${clip}<radialGradient id="${id}g" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="${mix(c,W,.22)}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${mix(c,dark,.75)}"/></radialGradient><path d="${h}" stroke="${mix(c,dark,.6)}" stroke-width="1" stroke-linecap="round" fill="none"/><path d="${d}" fill="url(#${id}g)"/><path d="${h}" stroke="${mix(c,W,.25)}" stroke-width=".6" stroke-linecap="round" fill="none"/><g clip-path="url(#${id})">${tex}</g>`}
function svg(id,t,bright){NT=t==='night'&&!bright?1:0;let body,ey='',oy=60;
  {const g=G[id],blush=NT?.28:.6;let i=0;
    body=g.p.map(p=>part(p,i++)).join('');
    let face=[60-g.ex-8,60+g.ex+8].map(x=>`<ellipse cx="${x}" cy="${g.ey+10}" rx="6" ry="3.8" fill="#ff7f9f" opacity="${blush}"/>`).join('')+g.f.map(([d,c])=>`<path d="${d}" fill="${night(c)}" stroke="${night(mix(c,'#5a2030',.35))}" stroke-width="1"/>`).join('');
    if(g.m)face+=`<path d="M60 ${g.ey+11}q-1 4 -5 3.500M60 ${g.ey+11}q1 4 5 3.5" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`;
    if(g.wh)face+=`<path d="M31 ${g.ey+7}l-13 -3M31 ${g.ey+12}l-13 2M89 ${g.ey+7}l13 -3M89 ${g.ey+12}l13 2" fill="none" stroke="${night('#7d7690')}" stroke-width="1.4" stroke-linecap="round"/>`;
    body+=`<path d="M60 ${g.T+3}v${g.ey-g.T-14}" stroke="${night(mix(id==='bunny'?'#e6c6d2':g.p[g.p.length-1][1],'#7a4030',.35))}" stroke-width="1.1" stroke-dasharray="3 2.5" stroke-linecap="round" opacity=".75"/>`;
    i+=g.f.length;body+=face+outfit(t,g.T,g.N,g.w,g.nw).map(p=>part(p,i++)).join('');ey=eyes(g,t);oy=g.ey}
  return`<svg viewBox="-4 -22 128 158" class="f2 f2-${id}" data-id="${id}" aria-hidden="true"><ellipse cx="60" cy="133" rx="34" ry="3.5" fill="#20303c" opacity=".22"/><g class="f2b">${body}<g class="f2e" style="transform-origin:60px ${oy}px">${ey}</g></g></svg>`}
return{svg,ids:['chick','bunny','mouse']}})();
