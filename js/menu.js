/* Cleeze game: js/menu.js. The settings window (user 12-23): four tabs, real pictures for 배경·선반·벽지, reopens where it was closed.
   Loaded before screens.js, which fills the choices and calls menuDress() / menuBack(). */

/* The pictures are small copies of the screen, drawn with the game's own style rules: the rules for themes, shelves and
   wallpapers are repeated under .x- names inside a .mvSc box, so a picture can't drift from the real look. */
function menuRules(){const out=[];for(const sh of document.styleSheets){let R;try{if(!sh.href||!sh.href.includes('game.css'))continue;R=sh.cssRules}catch(e){continue}
 for(const r of R){if(!r.selectorText)continue;const sel=r.selectorText.split(/,(?![^(]*\))/).map(x=>x.trim());
  const rootVars=sel.includes(':root')&&r.style.getPropertyValue('--bg'),own=sel.filter(x=>/^html\[data-(theme|shelf|wall)|^\.(start|traySec|tray)(?!\w)/.test(x)).map(x=>x.replace(/^html/,'.mvSc').replace(/#(\w+)/g,'.x-$1').replace(/\.(start|traySec|tray)(?!\w)/g,'.x-$1'));
  if(rootVars)own.push('.mvSc[data-theme=base]');if(own.length)out.push(own.join(',')+'{'+r.style.cssText+'}')}}
 const st=document.createElement('style');st.textContent=out.join('\n');document.head.append(st)}
menuRules();
/* a finished picture hung on a nail by a string (user 12-31, instead of a frame). The string is tied to real beads near the top
   of the shape, one on each side of its middle, so it also fits pictures that aren't square. Box = 100 x 132, see .sFr.pic */
const HANG={H:132,nail:7,top:37,box:95};
function hangBody(it){const{w,h,c}=it,seen=[];let best=[]; /* biggest connected part: never tie the string to a loose sparkle */
 for(let i=0;i<w*h;i++)if(c[i]>=0&&!seen[i]){const q=[i];seen[i]=1;for(let a=0;a<q.length;a++){const x=q[a]%w,y=(q[a]-x)/w;for(let Y=Math.max(0,y-1);Y<=Math.min(h-1,y+1);Y++)for(let X=Math.max(0,x-1);X<=Math.min(w-1,x+1);X++){const j=Y*w+X;if(c[j]>=0&&!seen[j]){seen[j]=1;q.push(j)}}}if(q.length>best.length)best=q}
 const m=Array(w*h).fill(-1);best.forEach(i=>m[i]=c[i]);return m}
function hangEnds(it){const{w,h}=it,c=hangBody(it),top=[];let sum=0,n=0;for(let x=0;x<w;x++){top[x]=-1;for(let y=0;y<h;y++)if(c[y*w+x]>=0){if(top[x]<0)top[x]=y;sum+=x;n++}}
 const k=HANG.box/Math.max(w,h),mid=Math.max(1,Math.min(w-2,n?sum/n:w/2)),ny=(HANG.nail-HANG.top)/k;let best=null;
 const hid=(x,s)=>{let m=0;for(let i=x+s;s>0?i<mid:i>mid;i+=s)if(top[i]>=0&&ny+(top[x]+.5-ny)*(i-mid)/(x-mid)>top[i]+.5)m++;return m}; /* columns where the string would cross the picture */
 const side=(from,to,s)=>{const L=[];for(let x=from;x<=to;x++)if(top[x]>=0&&Math.abs(x-mid)>=1)L.push([x,-2*top[x]-3*hid(x,s)]);return L};
 const A=side(0,Math.floor(mid),1),B=side(Math.ceil(mid),w-1,-1);
 for(const[l,a]of A)for(const[r,b]of B){const v=a+b+Math.min(r-l,w*.8)-.5*Math.abs(l+r-2*mid)-(r-l<w*.3?w:0);if(!best||v>best.v)best={v,l,r}}
 return best?{mid,l:[best.l,top[best.l]],r:[best.r,top[best.r]]}:null}
function hangPic(it,sil){const k=HANG.box/Math.max(it.w,it.h),x0=(100-it.w*k)/2,e=hangEnds(it),f=v=>+v.toFixed(2),pt=p=>`${f(x0+(p[0]+.5)*k)} ${f(HANG.top+(p[1]+.5)*k)}`;
 const img=`<img${sil?' class="sil"':''} alt="" src="${it.url}" style="left:${f(x0)}%;top:${f(HANG.top/HANG.H*100)}%;width:${f(it.w*k)}%;height:${f(it.h*k/HANG.H*100)}%">`;if(!e)return img;
 const nx=f(x0+(e.mid+.5)*k),d=`M${pt(e.l)}L${nx} ${HANG.nail}L${pt(e.r)}`,knot=p=>{const[x,y]=pt(p).split(' ');return`<circle class="kn" cx="${x}" cy="${y}" r="2.6"/>`};
 return img+`<svg viewBox="0 0 100 ${HANG.H}" aria-hidden="true"><path class="s0" d="${d}"/><path class="s1" d="${d}"/><path class="s2" d="${d}"/>${knot(e.l)}${knot(e.r)}<circle class="n0" cx="${f(nx+1)}" cy="${HANG.nail+2}" r="4.4"/><circle class="n1" cx="${nx}" cy="${HANG.nail}" r="4.4"/><circle class="n2" cx="${f(nx-1.3)}" cy="${HANG.nail-1.4}" r="1.4"/></svg>`}
let menuPicL=null;const menuPics=()=>menuPicL||(menuPicL=[0,1,2].map(n=>{const P=PICS[n]();const it={w:P.w,h:P.h,c:P.cells};it.url=picURL(it,110);return it}));
const menuSlots=(n,on)=>`<div class="x-tray hole" data-st="${style}" style="--hole:url(${holeURL()});grid-template-columns:repeat(${n>12?12:6},minmax(0,1fr))">${Array.from({length:n},(_,i)=>on[i]===undefined?'<i class="s"></i>':`<i class="s b" style="--img:url(${beadURL(on[i])})"></i>`).join('')}</div>`;
const MENU_SCENE={
 themes:k=>`<div class="mvSc" data-theme="${k}" data-shelf="${shelf}"><div class="mvGame"><div class="mvTop"><u></u><b>클래스 1</b><em></em></div><img alt="" src="${menuPics()[0].url}"><div class="x-traySec">${menuSlots(12,[6,6,2,2,12])}</div></div></div>`,
 shelves:k=>`<div class="mvSc" data-shelf="${k}"><div class="x-traySec">${menuSlots(24,[6,6,6,2,2,12,12,12,9,9])}</div></div>`,
 walls:k=>`<div class="mvSc"${k==='base'?'':` data-wall="${k}"`}><div class="x-start"><div class="x-sFrames">${menuPics().map(p=>`<span class="sFr pic">${hangPic(p)}</span>`).join('')}</div></div></div>`};
const menuThumb=(id,k)=>`<span class="mvTh mvTh-${id}">${k?MENU_SCENE[id](k):'<q>?</q>'}</span>`;
/* small drawing for each finish effect */
const MENU_FX={base:'<circle cx="7" cy="8" r="4" fill="#ff9cc0"/><circle cx="19" cy="6" r="3" fill="#ffd84d"/><circle cx="29" cy="11" r="4.500" fill="#8fd8ff"/><circle cx="14" cy="18" r="4.500" fill="#d6ef84"/><circle cx="25" cy="22" r="3" fill="#c9a6ff"/>',
 hearts:'<path d="M12 20C4 14 4 6 9 6q3 0 3 3 0-3 3-3c5 0 5 8-3 14z" fill="#ff8fb5"/><path d="M27 26c-6-4-6-10-2-10q2 0 2 2 0-2 2-2c4 0 4 6-2 10z" fill="#ffc0d6"/>',
 stars:'<path d="m22 5 2.500 5.500 6 .6-4.500 4 1.300 6L22 18l-5.300 3.100 1.300-6-4.500-4 6-.6z" fill="#ffd84d"/><path d="M13 17 4 25M16 22l-6 5" stroke="#ffe99a" stroke-width="2" stroke-linecap="round"/>',
 bubbles:'<g fill="rgba(190,232,255,.35)" stroke="#bfe8ff" stroke-width="1.600"><circle cx="12" cy="17" r="8"/><circle cx="26" cy="9" r="5"/><circle cx="26" cy="23" r="3.500"/></g>',
 petals:'<g fill="#ffc0d6"><path d="M6 14c2-7 8-8 10-7 0 5-4 9-10 7z"/><path d="M18 24c0-6 6-9 10-8 0 5-4 10-10 8z"/><path d="M24 9c1-4 4-5 7-4 0 3-3 6-7 4z"/></g>',
 fire:'<g stroke-width="2.200" stroke-linecap="round"><path d="M13 7V3M13 17v4M8 12H4M18 12h4M9.500 8.500 7 6M16.500 8.500 19 6M9.500 15.500 7 18M16.500 15.500 19 18" stroke="#ff9cc0"/><path d="M27 18v-2.500M27 24v2.500M24 21h-2.500M30 21h2.500" stroke="#ffd84d"/></g><circle cx="13" cy="12" r="2" fill="#fff"/><circle cx="27" cy="21" r="1.500" fill="#fff"/>',
 paper:'<path d="m3 27 5-12 7 7z" fill="#ffd84d"/><path d="M14 14q6-1 4-6t4-5" stroke="#8fd8ff" stroke-width="2.200" fill="none" stroke-linecap="round"/><g fill="#ff8fb5"><path d="m9 5 4 1-1 4-4-1z"/><path d="m24 19 4-1 1 4-4 1z"/></g><path d="m27 8 4 2-2 4-4-2z" fill="#d6ef84"/><path d="m18 23 4 1-1 3-4-1z" fill="#c9a6ff"/>',
 snow:'<g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M13 3v18M5.200 7.500l15.600 9M20.800 7.500l-15.600 9M10.500 4.500 13 7l2.500-2.500M10.500 19.500 13 17l2.500 2.500" fill="none"/></g><g fill="#fff"><circle cx="28" cy="8" r="2.500"/><circle cx="26" cy="20" r="3.500"/><circle cx="6" cy="26" r="2"/></g>',
 swirl:'<g><circle cx="17.500" cy="4" r="3.500" fill="#ff8fb5"/><circle cx="27" cy="9" r="3" fill="#ffd84d"/><circle cx="29" cy="18" r="2.700" fill="#d6ef84"/><circle cx="22" cy="25" r="2.500" fill="#8fd8ff"/><circle cx="12" cy="24" r="2.300" fill="#c9a6ff"/><circle cx="7" cy="17" r="2" fill="#ff8fb5"/><circle cx="10" cy="10" r="1.800" fill="#ffd84d"/><circle cx="17" cy="11" r="1.600" fill="#d6ef84"/><circle cx="20" cy="16" r="1.400" fill="#8fd8ff"/></g>',
 fairy:'<path d="M4 25C10 28 17 24 21 15" stroke="#ffe99a" stroke-width="2" stroke-dasharray="1 4" fill="none" stroke-linecap="round"/><path d="M24 2q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8z" fill="#ffd84d"/><path d="M8 11q.6 3.400 4 4-3.400.6-4 4-.6-3.400-4-4 3.400-.6 4-4z" fill="#ffc0d6"/><path d="M27 21q.5 2.500 3 3-2.500.5-3 3-.5-2.500-3-3 2.500-.5 3-3z" fill="#bfe8ff"/>',
 candy:'<path d="m10 15-8-5 1.500 5L2 20zM25 15l8-5-1.500 5 1.500 5z" fill="#ffc0d6"/><circle cx="17.500" cy="15" r="8.500" fill="#ff8fb5"/><path d="M13 9q4 5 1 13M20 7q4 7 0 16" stroke="#fff" stroke-width="2.400" fill="none"/>',
 stamp:'<path d="M17.500 2c3 0 3.500 2 5.500 2.700S27.500 5 29 8s-.2 4.500 0 7 .8 4.500-1.300 6.700-4.200 1.500-6 2.800-2.600 2.500-4.200 2.500-2.400-1.200-4.200-2.500-4 .3-6-2.800S6.200 17.500 6 15s-1.500-4 0-7 4-2.600 6-3.300S14.500 2 17.500 2z" fill="#fffaf0" stroke="#e8445f" stroke-width="2"/><path d="m12 15 4 4 7.500-8.500" stroke="#e8445f" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'};
/* each kind of thing gets its own way of choosing:
   배경 = big screen + paint dots, 선반 = shelves stacked full width, 벽지 = rooms you swipe through, 제자리 = pictures to compare, 이펙트 = tap to play */
function menuDress(){if($('menuOv').hidden)return; /* only needed while it's open; menuBack() dresses it on opening */
 const each=(id,fn)=>$(id).querySelectorAll('button').forEach(b=>{if(b._d)return;b._d=1;fn(b,b.dataset.k,b.querySelector('i'))});
 each('themes',(b,k)=>{b.setAttribute('aria-label',k?b.textContent:'아직 못 뽑은 배경');b.innerHTML=k?`<i style="background:${THEMES.find(x=>x[0]===k)[2]}"></i>`:'<i class="q">?</i>'});
 ['shelves','walls'].forEach(id=>each(id,(b,k,i)=>{if(i)i.remove();b.insertAdjacentHTML('afterbegin',menuThumb(id,k))}));
 each('effects',(b,k)=>b.insertAdjacentHTML('afterbegin',k?`<svg viewBox="0 0 35 30" aria-hidden="true">${MENU_FX[k]||''}</svg>`:'<q>?</q>'));
 const big=$('mvBig'),key=theme+'|'+style+'|'+shelf;if(big._k!==key){big._k=key;big.innerHTML=menuThumb('themes',theme)+`<b>${THEMES.find(x=>x[0]===theme)[1]}</b>`}
 menuMid()}
function menuMid(){const w=$('walls'),b=w.querySelector('.on');if(b&&b.offsetParent)w.scrollLeft=b.offsetLeft-(w.clientWidth-b.offsetWidth)/2}

/* where the window was: tab, 꾸미기 part, and how far each page was scrolled */
const MPKEY='cleeze.menu',menuPos={tab:'bead',deco:'themes',y:{},...(()=>{try{return JSON.parse(localStorage.getItem(MPKEY))||{}}catch(e){return{}}})()};
const menuSave=()=>{try{localStorage.setItem(MPKEY,JSON.stringify(menuPos))}catch(e){}};
const menuPage=()=>menuPos.tab+(menuPos.tab==='deco'?'/'+menuPos.deco:'');
function menuShow(){
 if(!document.querySelector(`[data-pane="${menuPos.tab}"]`))menuPos.tab='bead';if(!document.querySelector(`[data-deco="${menuPos.deco}"]`))menuPos.deco='themes';
 document.querySelectorAll('.mtabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===menuPos.tab));
 document.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==menuPos.tab);
 document.querySelectorAll('#mvSeg button').forEach(b=>b.classList.toggle('on',b.dataset.k===menuPos.deco));
 document.querySelectorAll('[data-deco]').forEach(p=>p.hidden=p.dataset.deco!==menuPos.deco);
 document.querySelector(`[data-pane="${menuPos.tab}"]`).scrollTop=menuPos.y[menuPage()]||0;menuMid()}
function menuBack(){menuDress();menuShow()}
document.querySelectorAll('.mtabs button').forEach(b=>b.onclick=()=>{SFX.ui();menuPos.tab=b.dataset.tab;menuShow();menuSave()});
document.querySelectorAll('#mvSeg button').forEach(b=>b.onclick=()=>{SFX.ui();menuPos.deco=b.dataset.k;menuShow();menuSave()});
{let t=0;document.querySelectorAll('[data-pane]').forEach(p=>p.addEventListener('scroll',()=>{if(p.hidden||$('menuOv').hidden||p.dataset.pane!==menuPos.tab)return;menuPos.y[menuPage()]=Math.round(p.scrollTop);clearTimeout(t);t=setTimeout(menuSave,200)},{passive:true}))}
