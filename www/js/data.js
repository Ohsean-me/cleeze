/* Cleeze game, part 1 of 11: js/data.js. All parts share one scope and run in order (see index.html). */
// bead colours, tuned so no two are easy to mix up on a board, bead or background (user 12-24). Order = colour number in pictures and saves:
// never reorder. Picture files keep their own fixed colours in tools/palette.cjs, so changing a value here never changes a picture.
const PAL=[['흰색','#fbfcfd'],['크림','#fff4b8'],['노랑','#ffc800'],['주황','#ff7f0a'],['빨강','#ea3a3c'],['딸기우유','#ffb6c8'],['핑크','#ff3f96'],['라벤더','#d3a8ff'],['보라','#7f48d8'],['하늘','#80d2ff'],['파랑','#1f78e6'],['남색','#17357a'],['민트','#8ff0d6'],['초록','#38bd50'],['진초록','#24774c'],['베이지','#d8b492'],['갈색','#8f5430'],['회색','#a0a2b2'],['진회색','#5a5a68'],['검정','#15151b'],['버건디','#a01838']];
// macaron pastel set (user 12-17): softer versions of the same colours, used only by pastel pictures (pa:1, colour index + 21)
const PASTEL=['#fbfcfd','#fcf8c8','#ffdf6c','#ffae62','#fa7c74','#ffd0d9','#ff8cbe','#e4ceff','#b084ee','#a6e2ff','#74a8fa','#747fb0','#aaf2e2','#86dc92','#74a688','#f0d6ba','#b28669','#c0c5d8','#8b8b95','#535158','#ae6a7e'];
const BASE_N=PAL.length;PAL.push(...PASTEL.map((h,i)=>['파스텔 '+PAL[i][0],h]));
const PVB=Math.max(0,...(window.CLEEZE_PATTERNS||[]).map(p=>p.pa?p.v|0:0)); // newest pastel batch in this build
const PV=4,KEY='bizkongkong.v3',BASE=48,SPARE=0,MAX=72;
const $=id=>document.getElementById(id);
/* Cleeze icons v2: original shapes, sticker look. modes: s die-cut sticker / o sticker + dark line / g sticker + gloss */
const ICC={g:'#6fcf7c',gl:'#a8e6a0',y:'#ffd04d',gr:'#b9b2cc',lv:'#c7b3f5',pk:'#ff8fb8',pl:'#ffc4d8',bl:'#86cdf7',w:'#fff3f7',cy:'#6dd5ef',cyl:'#c4f1fb',sf:'#9fdccf',br:'#c99064',bk:'#a8693f',bt:'#ecc896',pu:'#ffd877',cr:'#b0652f',rd:'#ff6b81',ct:'#ffc27a',kd:'#b9a8e8',kt:'#efe9ff',pt:'#ece6f4'};
const ICO=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const IRS=(cx,cy,R,r,n=5,rot=-90)=>{const P=[];for(let i=0;i<n*2;i++){const a=(rot+i*180/n)*Math.PI/180,q=i%2?r:R;P.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q])}const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],f=v=>v.toFixed(2);let s='';P.forEach((p,i)=>{const a=m(P[(i+P.length-1)%P.length],p),b=m(p,P[(i+1)%P.length]);s+=(i?'L':'M')+f(a[0])+' '+f(a[1])+'Q'+f(p[0])+' '+f(p[1])+' '+f(b[0])+' '+f(b[1])});return s+'Z'};
const ICONS={
  clover:[['f',ICO(8.3,8.3,3.75),'g'],['f',ICO(15.7,8.3,3.75),'g'],['f',ICO(15.7,15.7,3.75),'g'],['f',ICO(8.3,15.7,3.75),'g'],['f',ICO(12,12,2.1),'gl'],['l','M6.8 6.8l2.4 2.4M17.2 6.8 14.8 9.2M17.2 17.2 14.8 14.8M6.8 17.2 9.2 14.8'],['h','M6.2 7.6a2 1.3 -40 0 1 2.4-1.6c-.9.6-1.6 1.1-2.4 1.6Z']],
  lock:[['s','M8.4 11V8.7a3.6 3.6 0 0 1 7.2 0V11','gr',2.6],['f','M12 9.6c5 0 7.6 1.8 7.6 5.6S17 21 12 21s-7.6-2-7.6-5.8S7 9.6 12 9.6Z','lv'],['k','M12 17.8c-1.6-1-2.6-1.9-2.6-3a1.3 1.3 0 0 1 2.6-.5 1.3 1.3 0 0 1 2.6.5c0 1.1-1 2-2.6 3Z'],['h','M6.6 13.4c.4-1.2 1.4-1.8 2.6-2-.8.6-1.6 1.2-2.6 2Z']],
  ball:[['f','M15.2 3.4A8.6 8.6 0 1 0 20.8 16 7 7 0 0 1 15.2 3.4Z','y'],['f',IRS(18.6,6.8,2.6,1.3),'pl'],['l','M7.6 13.2q1 1 2 0'],['q',ICO(8.2,15.6,1)],['h','M5.6 10.4c.4-1.6 1.2-2.8 2.4-3.6-.6 1.2-1.4 2.4-2.4 3.6Z']],
  party:[['f','M11 12.2l-3 7.2 2.3-.6 1.7 1.8 1-8.4Z','pk'],['f','M13 12.2l3 7.2-2.3-.6-1.7 1.8-1-8.4Z','pk'],['f','M12 11.2C9 6.8 4.4 6.4 4.1 9.6 3.9 12.8 8 13.6 12 11.2Z','pk'],['f','M12 11.2c3-4.4 7.6-4.8 7.9-1.6.2 3.2-3.9 4-7.9 1.6Z','pk'],['f',ICO(12,11.2,2.1),'pl'],['f',ICO(5,4.6,1.1),'y'],['f',ICO(19.4,4.2,.9),'bl'],['f',IRS(12,3.6,1.8,.9),'y'],['h','M6 9.2c.3-.9 1-1.4 1.8-1.4-.6.4-1.2.9-1.8 1.4Z']],
  flower:[['f','M6.4 20.6c0-1.9 2.5-3 5.6-3s5.6 1.1 5.6 3Z','bk'],['s','M12 18.2v-6.4','g',2],['f','M12 12.6C11.6 8.6 8.2 6.4 4.6 7.4 5 11 8 13.2 12 12.6Z','g'],['f','M12 11.2c.6-4 3.6-6.6 7.6-6-.3 4-3.5 6.6-7.6 6Z','gl'],['l','M6.8 8.6l4.2 3M17.4 6.6 13 10.4'],['h','M15.6 6.4c.6-.4 1.3-.6 2-.6-.6.3-1.3.5-2 .6Z']],
  spark:[['f',IRS(12,12.6,9.4,4.6),'y'],['k',ICO(9.8,12.4,.9)],['k',ICO(14.2,12.4,.9)],['q',ICO(8.6,14.4,.9)],['q',ICO(15.4,14.4,.9)],['h','M8.4 7.8c.6-1 1.4-1.6 2.2-2-.5.8-1.2 1.6-2.2 2Z']],
  note:[['s','M15.4 4.4V16','lv',2.2],['s','M15.4 4.6q4.4 1 3.6 5.6','lv',2.2],['f','M9.2 17.2c0-2 1.8-3.4 3.8-3.4s3.2 1.2 3 2.6c-.2 2-2 3.4-4 3.4s-2.8-1-2.8-2.6Z','lv'],['h','M10.8 16.2c.4-.8 1.2-1.2 2-1.2-.6.4-1.2.8-2 1.2Z']],
  mallow:[['f','M6.4 6h11.2a2.8 2.8 0 0 1 2.8 2.8v8.4a3 3 0 0 1-3 3H6.6a3 3 0 0 1-3-3V8.8A2.8 2.8 0 0 1 6.4 6Z','w'],['l','M3.8 10.4c3.4 1.4 13 1.4 16.4 0'],['k',ICO(9.4,14.8,.85)],['k',ICO(14.6,14.8,.85)],['q',ICO(7.6,16.6,1)],['q',ICO(16.4,16.6,1)],['h','M5.6 8.2c.4-.8 1.2-1.2 2-1.2-.6.4-1.2.8-2 1.2Z']],
  gem:[['f','M12 3.4l7.6 4.3v8.6L12 20.6l-7.6-4.3V7.7Z','cy'],['f','M12 7.4l4 2.3v4.6L12 16.6l-4-2.3V9.7Z','cyl'],['l','M12 3.4v4M19.6 7.7 16 9.7M19.6 16.3 16 14.3M12 20.6v-4M4.4 16.3 8 14.3M4.4 7.7 8 9.7'],['h','M9.2 9.8 11 8.8v2.4l-1.8 1Z']],
  yarn:[['f',ICO(12,11.8,7.6),'pk'],['l','M5.4 9.6q6.4-3.2 12.8.4M4.8 12.8q7.2-3.4 14 0M6 16q5.8-2.8 11.8-.2'],['l','M9.6 4.8q-2.2 6.8 1.4 13.6M14.2 4.6q2.6 7-.6 13.8'],['l','M16.6 17.6q2.4 2.2 4.6.8'],['h','M7.6 8.2c.8-1.4 1.8-2.2 3-2.8-.8.9-1.8 1.8-3 2.8Z']],
  bubble:[['f',ICO(12,12,8.4),'bl'],['f','M6.6 13.8c1.4-4.4 6-6.2 9.4-3.4-3-.4-5.4.8-6.8 3.6-1 2-2.4 1.8-2.6-.2Z','pl'],['f','M17.6 10.6c.8 3.2-1 6.4-4.6 7.2 2.2-1.4 3.6-3.6 3.4-6.4 0-1 .8-1.6 1.2-.8Z','pl'],['h','M6.4 9.6c.6-1.6 1.8-2.8 3.2-3.4-.9 1.1-1.9 2.3-3.2 3.4Z']],
  shell:[['f','M6 8.4C8 4.4 15 3.8 18.6 7c2.6 2.4 2 8-1 10.6-3.4 3-9.6 3-12-.6C4 14.6 4.4 11.4 6 8.4Z','sf'],['l','M7.4 13.4q2.2-1.6 4.4 0t4.4 0'],['h',ICO(9,8.6,.9)],['h',ICO(15.6,9.4,.6)],['h',ICO(12.2,16.6,.6)],['h','M7.4 9.6c.4-1.2 1.2-2 2.4-2.6-.8.8-1.6 1.7-2.4 2.6Z']],
  log:[['f','M5 10v6.6c0 2 3.1 3.6 7 3.6s7-1.6 7-3.6V10Z','bk'],['f','M5 10a7 3.4 0 1 0 14 0 7 3.4 0 1 0-14 0Z','bt'],['l','M8.2 10a3.8 1.8 0 1 0 7.6 0 3.8 1.8 0 1 0-7.6 0ZM8 15.4v2.2M12 16.6v2.4M16 15.4v2.2'],['f','M14.2 7.2c.4-2 2-3.2 4-2.8-.4 2-2 3.2-4 2.8Z','g']],
  pudding:[['f','M3.6 18.4h16.8a1.2 1.2 0 0 1 0 2.4H3.6a1.2 1.2 0 0 1 0-2.4Z','pt'],['f','M7.2 9h9.6c.8 3 1.6 6.6 2 9.5H5.2c.4-2.9 1.2-6.5 2-9.5Z','pu'],['f','M7 9.6C7 6.8 9 5.6 12 5.6s5 1.2 5 4c-1 .8-2 .4-2.6 0-.8.7-1.7.7-2.4 0-.7.7-1.6.7-2.4 0-.6.4-1.6.8-2.6 0Z','cr'],['s','M12 4.2q.6-1.6 2-2','g',1.2],['f',ICO(12,4.8,1.6),'rd'],['k',ICO(10.2,13.8,.7)],['k',ICO(13.8,13.8,.7)],['q',ICO(8.8,15.4,.9)],['q',ICO(15.2,15.4,.9)]],
  cat:[['f','M5.5 9.5 5 4.2l4.6 2.6Q12 6 14.4 6.8L19 4.2l-.5 5.3c1.2 1.6 1.5 3 1.5 4.2 0 4-3.6 6.3-8 6.3s-8-2.3-8-6.3c0-1.2.3-2.6 1.5-4.2Z','ct'],['q','M6.2 6.4l.3 2.5 1.8-1.3Z'],['q','M17.8 6.4l-.3 2.5-1.8-1.3Z'],['l','M8 13q1.2-1.2 2.4 0M13.6 13q1.2-1.2 2.4 0M11 15.4q1 .9 1-.2 0 1.1 1 .2'],['q',ICO(7.6,15.2,1)],['q',ICO(16.4,15.2,1)]],
  key:[['f','M3.6 10.4 12 6l8.4 4.4v4.8L12 19.8l-8.4-4.6Z','kd'],['f','M6 10.2 12 7.2l6 3L12 13.4Z','kt'],['k','M12 11.8c-1-.6-1.6-1.1-1.6-1.6a.8.8 0 0 1 1.6-.2.8.8 0 0 1 1.6.2c0 .5-.6 1-1.6 1.6Z'],['l','M12 13.4v6.4']]
};
function icShade(c,t){const n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,f=v=>Math.round(t>0?v+(255-v)*t:v*(1+t));return'#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function icDefs(){return'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+Object.entries(ICC).map(([k,c])=>`<radialGradient id="icg-${k}" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="${icShade(c,.55)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${icShade(c,-.16)}"/></radialGradient>`).join('')+''+[['',.9,.22],['1',.5,.18],['3',1.4,.3]].map(([i,sc,f])=>`<filter id="icwob${i}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="1" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${sc}" xChannelSelector="R" yChannelSelector="G"/></filter>`).join('')+'</defs></svg>'}
const ICCEN={"clover":[12,12],"lock":[12,13.05],"ball":[12.75,11.79],"party":[12.1,11.33],"flower":[12.1,12.86],"spark":[12,11.91],"note":[14.16,12.1],"mallow":[12,13.1],"gem":[12,12],"bubble":[12,12],"yarn":[12.8,12.2],"shell":[12.41,12.36],"log":[12,12.26],"pudding":[12,11.5],"cat":[12,12.1],"key":[12,12.9]}; /* art centre of each icon, so it sits on the text midline (user 12-18) */
function ic(n,m){const P=ICONS[n];if(!P)return'';m=m||'o';const F=`url(#icwob${m==='o1'?'1':m==='o3'?'3':''})`;const DK='#4e3140';let base='',fill='',line='',det='';
  for(const[k,d,c,x]of P){const sw=typeof x==='number'?x:2,C=c&&ICC[c];
    if(k==='f'){base+=`<path d="${d}"/>`;fill+=`<path d="${d}" fill="${C}"/>`;line+=`<path d="${d}" fill="${DK}" stroke="${DK}" stroke-width="2.5" stroke-linejoin="round"/>`}
    else if(k==='s'){base+=`<path d="${d}" fill="none" stroke-width="${sw+3.6}"/>`;line+=`<path d="${d}" fill="none" stroke="${DK}" stroke-width="${sw+2.5}" stroke-linecap="round"/>`;fill+=`<path d="${d}" fill="none" stroke="${C}" stroke-width="${sw}" stroke-linecap="round"/>`}
    else if(k==='k')det+=`<path d="${d}" fill="${DK}"/>`;
    else if(k==='l')det+=`<path d="${d}" fill="none" stroke="${DK}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
    else if(k==='q')det+=`<path d="${d}" fill="#ff7fa6" opacity=".55"/>`;
    else if(k==='h')det+=`<path d="${d}" fill="#fff" opacity=".9"/>`}
  const[cx,cy]=ICCEN[n]||[12,12];return`<svg class="ic ic-o" viewBox="${(cx-15.5).toFixed(2)} ${(cy-15.5).toFixed(2)} 31 31" aria-hidden="true"><g fill="#fff" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" filter="${F}" style="filter:${F} drop-shadow(0 .7px .6px rgba(90,50,70,.35))">${base}</g><g filter="${F}">${line}</g><g transform="translate(-.2 -.2)">${fill}</g><g filter="${F}">${det}</g></svg>`}
/* drawn icons replace emoji everywhere (text nodes are swapped for inline SVG as they appear) */
const ICMODE='o';
const EMO={'🍀':'clover','🔒':'lock','🔮':'ball','🎉':'party','🌸':'flower','✨':'spark','✦':'spark','☁️':'mallow','☁':'mallow','💎':'gem','🫧':'bubble','🐚':'shell','🪵':'log','🧶':'yarn','🍮':'pudding','🐱':'cat','⌨️':'key','⌨':'key','♪':'note'};
const EMOK=Object.keys(EMO).sort((a,b)=>b.length-a.length),EMORX=new RegExp(EMOK.join('|'),'g'),EMOT=new RegExp(EMOK.join('|'));
function icHTML(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(EMORX,m=>ic(EMO[m],ICMODE))}
function icNode(t){if(!t.parentNode||!EMOT.test(t.data))return;const pe=t.parentElement;if(pe&&pe.closest('svg,script,style,textarea,title,option,.capTw,.gaFx,.tw'))return;const sp=document.createElement('span');sp.innerHTML=icHTML(t.data);t.replaceWith(...sp.childNodes)}
function icScan(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())if(EMOT.test(w.currentNode.data))L.push(w.currentNode);L.forEach(icNode)}
document.body.insertAdjacentHTML('afterbegin',icDefs());icScan(document.body);
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')icNode(m.target);else m.addedNodes.forEach(n=>n.nodeType===3?icNode(n):n.nodeType===1&&icScan(n))}}).observe(document.body,{childList:true,subtree:true,characterData:true});
const cv=$('cv'),wrap=$('wrap'),trayEl=$('tray');let peek=false;

/* ---------- color ---------- */
function rgb2lab(r,g,b){[r,g,b]=[r,g,b].map(v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92});let x=(r*.4124+g*.3576+b*.1805)/.95047,y=r*.2126+g*.7152+b*.0722,z=(r*.0193+g*.1192+b*.9505)/1.08883;const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;x=f(x);y=f(y);z=f(z);return[116*y-16,500*(x-y),200*(y-z)]}
const LAB=PAL.map(p=>{const n=parseInt(p[1].slice(1),16);return rgb2lab(n>>16,(n>>8)&255,n&255)});
function nearest(l,allow){let best=allow[0],bd=1e9;for(const i of allow){const q=LAB[i],d=(l[0]-q[0])**2+(l[1]-q[1])**2+(l[2]-q[2])**2;if(d<bd){bd=d;best=i}}return best}

/* ---------- built-in pictures ---------- */
const STRAW=['................','......gG.Gg.....','.....GGGGGGG....','....gGGGGGGGg...','...RRRGGGGGRRR..','..RRRRRRRRRRRRR.','..RWRRYRRRRYRRR.','.RRWRRRRRRRRRRRr','.RRRKRRRRRRKRRRr','.RRRKRRRRRRKRRRr','.RPPRRRKKRRRPPRr','..RRRYRRRRRYRRr.','..RRRRRRRRRRRrr.','...RRRYRRRRRrr..','....RRRRRRrr....','......rrrr......'];
const SMAP={'.':-1,g:14,G:13,R:4,r:20,Y:2,W:0,P:5,K:19};
// level pictures come from image files (patterns/*.png -> patterns.js, built by tools/build-patterns.mjs):
// one letter per bead, a..u = PAL index, '.' = empty space. The strawberry below is only a fallback.
const decodePic=p=>({w:p.w,h:p.h,name:p.n,cells:[...p.d].map(ch=>ch==='.'?-1:ch.charCodeAt(0)-97)});
const SECRETS=(window.CLEEZE_SECRETS||[]).map(decodePic); // secret pictures, won from the capsule machine
// Cleeze brainrot set (user 12-16): clearing all 8 of these classes opens the legendary group photo
const BR_SET=['꾸덕꾸덕 푸딩악어','딸깍딸깍 키캡오리','비즈비즈 비즈냥','쏘옥쏘옥 탕후루펭귄','뽀용뽀용 젤리상어','붕붕 식빵비행기','퐁퐁 비누거북','달그락 컵라면문어'];
const GROUP_SEC=SECRETS.findIndex(P=>P.name==='브레인롯 단체사진');
const brLevels=()=>(window.CLEEZE_PATTERNS||[]).map((p,i)=>BR_SET.includes(p.n)?i+1:0).filter(Boolean);
const PICS=(window.CLEEZE_PATTERNS||[]).map(p=>()=>({w:p.w,h:p.h,name:p.n,cyc:p.cy,pa:p.pa,cells:[...p.d].map(ch=>ch==='.'?-1:ch.charCodeAt(0)-97+(p.pa?BASE_N:0))}));
// Moves a save from an older version to today's class list (user 12-17, 12-24). oldV = newest pastel batch, oldN = number of classes it knew.
// - pictures it knew keep their record: class numbers move to where those pictures are now (pastel ones slot in between, new ones go at the end)
// - after its last class the old version started over with picture 1 as class oldN+1, oldN+2 ... Those repeats are not today's new classes,
//   so they are dropped and the player goes on at the first new class
const OLD_N=[308,358,658,2000]; // class count per pastel batch, for saves from before the count was stored (np)
function migrateLv(oldV,oldN){const P=window.CLEEZE_PATTERNS||[],N=oldN||OLD_N[oldV]||P.length;
  if(!oldN&&oldV===2)repairRepeats();
  if(oldV>=PVB&&N>=P.length){cleared=cleared.filter(n=>n<=P.length);if(lv>P.length)dropBoard();return}
  const keep=[];P.forEach((p,i)=>{if(keep.length<N&&(!p.pa||(p.v|0)<=oldV))keep.push(i+1)});const last=keep[keep.length-1]||0;
  const ren=x=>{if(x&&!x.photo&&typeof x.name==='string')x.name=x.name.replace(/^클래스 \d+/,'클래스 '+lv)};
  cleared=cleared.filter(n=>n<=N).map(n=>keep[n-1]);
  const st={};for(const k in clearedSt){if(!/^\d+$/.test(k))st[k]=clearedSt[k];else if(+k<=N)st[keep[k-1]]=clearedSt[k]}clearedSt=st;
  if(lv>N||(lv===N&&cleared.includes(last))){lv=last+1;dropBoard()}else{lv=keep[lv-1];ren(S);ren(stash)}
  for(const x of[S,...past])if(x&&x.back&&keep[x.back-1]){x.back=keep[x.back-1];x.name=x.name.replace(/^클래스 \d+/,'클래스 '+x.back)}}
// landmark classes (www/landmarks.js) with their class number k, in class order
const LMS=(window.CLEEZE_LANDMARKS||[]).map(e=>({...e,k:(window.CLEEZE_PATTERNS||[]).findIndex(p=>p.n===e.n)+1})).filter(e=>e.k).sort((a,b)=>a.k-b.k);
const LMV=Math.max(0,...LMS.map(e=>e.v|0)); // newest landmark update in this build, stored in saves and codes (lmv)
// landmarks that came after the save took over the number of an older picture (user 12-31): that class counts as not finished, everything else keeps its record.
// A board of the old picture still in play is dropped, so it can't finish the landmark.
function lmFix(from){const L=LMS.filter(e=>(e.v|0)>(from|0)).map(e=>e.k);if(!L.length)return;
  cleared=cleared.filter(n=>!L.includes(n));for(const k of L)delete clearedSt[k];
  if(L.includes(lv)){stash=null;if(S&&!S.photo)S=null}
  past=past.filter(x=>!L.includes(x.back));
  if(S&&S.back&&L.includes(S.back)){S=stash;stash=null}}
const dropBoard=()=>{stash=null;if(S&&!S.photo)S=null}; // the class board in play was a repeat; a photo or legendary board stays
// v1.0.62-67 counted those repeats (classes 359+) as today's new classes. Take back only what is surely a repeat.
function repairRepeats(){const P=window.CLEEZE_PATTERNS||[],from=358,b=S&&!S.photo?S:stash,same=(x,i)=>{const q=PICS[i]();return q.w===x.w&&q.h===x.h&&q.cells.every((c,k)=>c===x.tgt[k])};let to=0;
  if(lv<=from)return;
  if(b&&b.tgt&&lv<=P.length&&!same(b,lv-1)&&PICS.slice(0,from).some((_,i)=>same(b,i))){to=lv+1;lv=from+1;dropBoard()} // still on a repeated picture: no new class was finished yet
  else for(let k=from+1;k<Math.min(lv,P.length+1);k++)if(P[k-1].pa&&!cleared.includes(k))to=k; // classes are played in order, so a skipped pastel one means everything before it was a repeat
  cleared=cleared.filter(n=>n<=from||n>=to);for(const k in clearedSt)if(+k>from&&+k<to)delete clearedSt[k]}
if(!PICS.length)PICS.push(
  ()=>{const c=[];STRAW.forEach((r,y)=>{for(let x=0;x<16;x++){let k=SMAP[r[x]||'.'];if(k===4&&x+y>=19)k=20;if(k===4&&(x-5)**2+(y-7)**2<5)k=5;c.push(k)}});return{w:16,h:16,cells:c,name:'딸기'}});

/* ---------- photo -> pattern ---------- */
function convert(img,N,K){
  const s=Math.min(img.width,img.height),sx=(img.width-s)/2,sy=(img.height-s)/2,M=4,T=N*M;
  const c=document.createElement('canvas');c.width=c.height=T;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,T,T);g.imageSmoothingQuality='high';g.drawImage(img,sx,sy,s,s,0,0,T,T);
  const d=g.getImageData(0,0,T,T).data,labs=[],all=PAL.slice(0,BASE_N).map((_,i)=>i),cnt=new Array(PAL.length).fill(0);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let r=0,gg=0,b=0;for(let j=0;j<M;j++)for(let i=0;i<M;i++){const k=((y*M+j)*T+x*M+i)*4;r+=d[k];gg+=d[k+1];b+=d[k+2]}const n=M*M,l=rgb2lab(r/n,gg/n,b/n);labs.push(l);cnt[nearest(l,all)]++}
  const keep=all.filter(i=>cnt[i]>0).sort((a,b)=>cnt[b]-cnt[a]).slice(0,K);
  return{w:N,h:N,cells:labs.map(l=>nearest(l,keep)),name:'내 사진'};
}

