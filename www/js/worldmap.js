/* Cleeze game: js/worldmap.js (after screens.js). All parts share one scope and run in order (see index.html). */
/* ---------- landmark world map (user 12-31) ----------
   Opened from the top of the class collection. Every landmark class sits at its real place: finished = its picture, not yet = a dark silhouette.
   Places come from www/landmarks.js. WM_LAND = the continents as a grid of beads, 1 bit each, from Natural Earth (public domain) land-50m. */
const WM_W=132,WM_H=62,WM_LAND='0000000fe7fffe001e000000200000000|00003247c7fffe00000000001e0000000|0000541e807ffe0000001003ff0020000|00007f77e03ffc000000209ffffc78000|1f831f9bf83ffc0003c001ffffffffc00|3ffffdbf9e1fe0000ff8ffffffffffffc|7fffffff1e1f83801fe7ffffffffffffe|1ffffff90c0e01007fffffffffffffff0|3ffffff0700e0000fbffffffffffff7c0|1c1ffff03a000000f9ffffffffffe2400|0807fffc3f0000085bffffffffff80c00|0003ffff7f8000147fffffffffff01c00|0001ffffffc00016ffffffffffffe0800|0001ffffff400007ffffffffffffe0000|00007ffffe600007ffffffffffffc0000|00007fffff000003ffffffffffff80000|00007ffffa000007ef87ffffffff30000|00007ffff000001e17b7fffffffc00000|00007fffe000001c42ffffffffd800000|00007fffc000001c52ffffffffec40000|00003fffc000000fc01fffffffc180000|00001fff8000001ff21fffffffe200000|00000fff8000001fffffffffffe000000|00000fe08000003fffff7fffffe000000|000003e08000007fffef9fffffc000000|000001e00000007fffeff1ffffe000000|000000e0000000fffff7f0feff0000000|000000e4180000fffff7f07cfa0000000|0000007c000000fffffbe0787c2000000|0000000f000000fffffb80703c2000000|00000003000000fffffe00303c0000000|000000011c00007fffff80300c1000000|00000000bf00007fffff8030200800000|000000003f80003fffff0000100000000|000000003fe000007fff000010c000000|000000003ff000003ffe000031c000000|000000007ff800003ffc0000139000000|000000007ffc00003ff800001da1c0000|000000007fff80003ff800000800f0000|000000007fffc0001ff80000040078000|000000007fffc0001ff80000000028000|000000003fff80001ff80000000000000|000000003fff00001ff88000000320000|000000001fff00001ff98000000f30000|000000000fff00001ff38000001ff0000|0000000007ff00001fe10000003ff8000|0000000007fe00001fe3000000fff8000|000000000ff800000fe3000000fffc000|000000000ff800000fc0000000fffc000|000000000ff000000fc0000000fffe000|000000000ff0000007c0000000fffe000|000000000fe000000780000000f1fc000|000000000fc00000000000000000fc000|000000001fc0000000000000000038020|000000001f00000000000000000000020|000000001e00000000000000000018060|000000001e00000000000000000000080|000000001c00000000000000000000080|000000001c00000000000000000000000|000000001800000000000000000000000|000000001800000000000000000000000|000000000800000000000000000000000'.split('|').map(r=>[...r].map(h=>parseInt(h,16).toString(2).padStart(4,'0')).join(''));
const WM_C=8,WM_PIC=66; /* px per map bead, px per picture */
const wmXY=e=>[((e.lon+170+360)%360)/360*WM_W*WM_C,(80-e.lat)/136*WM_H*WM_C];
/* bead colour by place: snow in the far north, sand in the deserts, two greens elsewhere */
function wmCol(x,y){const lon=x/WM_W*360-170,lat=80-y/WM_H*136;if(lat>71||(lat>60&&lon>-55&&lon<-20))return'#eef5f8';
  if((lat>15&&lat<31&&lon>-17&&lon<58)||(lat<-19&&lat>-30&&lon>118&&lon<142)||(lat>38&&lat<45&&lon>78&&lon<108))return(x+y)%2?'#efd8ad':'#e8cd9b';return(x*7+y*13)%5<2?'#8ecf9c':'#9ddaa6'}
let wmBase=null;
function wmLand(){if(wmBase)return wmBase;const d=Math.min(2,devicePixelRatio||1),c=document.createElement('canvas'),C=WM_C;c.width=WM_W*C*d;c.height=WM_H*C*d;const g=c.getContext('2d');g.scale(d,d);
  WM_LAND.forEach((r,y)=>{for(let x=0;x<WM_W;x++)if(r[x]==='1'){const X=x*C+C/2,Y=y*C+C/2;g.fillStyle=wmCol(x,y);g.beginPath();g.arc(X,Y,C*.46,0,7);g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(X-C*.13,Y-C*.15,C*.12,0,7);g.fill()}});return wmBase=c}
/* silhouette: every bead of the picture in one dark colour, without its background (bg letters, or for a full picture whatever joins the edge in the colours of the top half's edge) */
const wmSils={};
function wmSil(L){if(wmSils[L.k])return wmSils[L.k];const P=PICS[L.k-1](),{w,h,cells}=P,out=new Set();
  if(L.bg){const b=new Set([...L.bg].map(ch=>ch.charCodeAt(0)-97+(P.pa?BASE_N:0)));cells.forEach((c,i)=>{if(b.has(c))out.add(i)})}
  else if(!cells.includes(-1)){const b=new Set(),q=[];cells.forEach((c,i)=>{const x=i%w,y=i/w|0;if(y===0||(y<h/2&&(x===0||x===w-1)))b.add(c);if((y===0||y===h-1||x===0||x===w-1))q.push(i)});
    while(q.length){const i=q.pop();if(out.has(i)||!b.has(cells[i]))continue;out.add(i);const x=i%w;if(x)q.push(i-1);if(x<w-1)q.push(i+1);if(i>=w)q.push(i-w);if(i+w<w*h)q.push(i+w)}}
  const s=5,c=document.createElement('canvas');c.width=w*s;c.height=h*s;const g=c.getContext('2d');g.fillStyle='#24384a';cells.forEach((v,i)=>{if(v>=0&&!out.has(i))g.fillRect(i%w*s,(i/w|0)*s,s,s)});return wmSils[L.k]=c.toDataURL()}
/* pictures stand above their place. Where places are close together each picture takes the nearest free spot, off the other dots, joined to its own dot by a line;
   a few orders are tried and the tidiest one (short lines, none crossing) is kept */
let wmSpots=null;
function wmPlace(){if(wmSpots)return wmSpots;const W=WM_W*WM_C,H=WM_H*WM_C,R=WM_PIC/2,D=LMS.map(L=>{const[x,y]=wmXY(L);return{L,x,y}}),turn=(a,b,c)=>Math.sign((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
  const off=[];for(let dy=-168;dy<=168;dy+=12)for(let dx=-168;dx<=168;dx+=12)off.push([dx,dy,Math.hypot(dx,dy)]);off.sort((a,b)=>a[2]-b[2]);
  let best=null,bs=1e9,seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let t=0;t<40;t++){const A=[];let sc=0;
    for(const d of D.map(d=>[rnd(),d]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])){let got=null;
      for(const[dx,dy,l]of off){const px=d.x+dx,py=d.y-R-26+dy;if(px<R+8||px>W-R-8||py<R+6||py>H-R-22)continue;
        if(A.some(a=>Math.abs(a.px-px)<WM_PIC+10&&Math.abs(a.py-py)<WM_PIC+24)||D.some(o=>Math.abs(o.x-px)<R+5&&o.y>py-R-5&&o.y<py+R+22))continue;got={...d,px,py};sc+=l*l/100;break}
      if(!got)got={...d,px:Math.min(W-R-8,Math.max(R+8,d.x)),py:Math.max(R+6,d.y-R-26)},sc+=1e4;A.push(got)}
    for(let i=0;i<A.length;i++)for(let j=0;j<i;j++){const a=A[i],b=A[j],p={x:a.px,y:a.py},q={x:b.px,y:b.py};if(turn(a,p,b)!==turn(a,p,q)&&turn(b,q,a)!==turn(b,q,p))sc+=300}
    if(sc<bs){bs=sc;best=A}}
  return wmSpots=best.sort((a,b)=>a.L.k-b.L.k)}
const wmDone=()=>LMS.filter(L=>cleared.includes(L.k)).length;
const wmNext=()=>LMS.find(L=>!cleared.includes(L.k));
let wmPick=null;
function openMap(){const W=WM_W*WM_C,H=WM_H*WM_C,A=wmPlace(),nx=wmNext(),box=$('wmIn');box.style.width=W+'px';box.style.height=H+'px';
  box.innerHTML=`<svg width="${W}" height="${H}" aria-hidden="true">${A.map(a=>`<line x1="${a.x}" y1="${a.y}" x2="${a.px}" y2="${a.py+WM_PIC/2}"/><circle cx="${a.x}" cy="${a.y}" r="5"/>`).join('')}</svg>`+
    A.map(a=>{const L=a.L,ok=cleared.includes(L.k);return`<button class="wmPin${ok?' ok':''}${L===nx?' nx':''}" data-k="${L.k}" style="left:${a.px}px;top:${a.py}px" aria-label="${ok?L.n:`아직 못 깬 랜드마크, 클래스 ${L.k}`}"><img alt="" src="${ok?thumbOf(L.k-1):wmSil(L)}"><span>${ok?L.n:`클래스 ${L.k}`}</span></button>`}).join('');
  box.prepend(wmLand());$('wmTitle').textContent=`랜드마크 세계지도 ${wmDone()}/${LMS.length}`;$('wmOv').hidden=false;wmShow(nx||LMS[LMS.length-1]);
  const a=A.find(a=>a.L===wmPick),v=$('wmView');if(a){v.scrollLeft=a.px-v.clientWidth/2;v.scrollTop=a.py-v.clientHeight/2}}
/* the line under the map: where the chosen landmark is and how to get there */
function wmShow(L){wmPick=L;const ok=cleared.includes(L.k),left=L.k-lv,b=$('wmGo');document.querySelectorAll('.wmPin').forEach(p=>p.classList.toggle('on',+p.dataset.k===L.k));
  $('wmAt').textContent=ok?`${L.at} · ${L.n}`:`${L===wmNext()?'다음 여행지 · ':''}${L.at}`;
  $('wmTxt').textContent=ok?`클래스 ${L.k}에서 완성했어`:left>0?`클래스 ${L.k}에서 만나. ${left}판 남았어`:`클래스 ${L.k}. 지금 바로 깰 수 있어`;
  b.hidden=!ok&&left>0;b.textContent=ok?'크게 보기':'깨러 가기'}
$('wmIn').addEventListener('click',e=>{const p=e.target.closest('.wmPin');if(!p||wmDrag)return;SFX.ui();wmShow(LMS.find(L=>L.k===+p.dataset.k))});
$('wmGo').onclick=()=>{const L=wmPick;if(!L)return;if(cleared.includes(L.k)){SFX.ui();showClass('lv',L.k);return}
  $('wmOv').hidden=true;$('clsOv').hidden=true;if(L.k<lv){if(S&&S.back===L.k&&!S.finished)hideStart();else playBack(L.k)}else{if(S&&S.photo)backToLevels();hideStart()}};
$('wmClose').onclick=()=>{$('wmOv').hidden=true};
/* fingers scroll the map by themselves; a mouse drags it */
let wmDrag=false;{const v=$('wmView');let m=null;v.addEventListener('pointerdown',e=>{wmDrag=false;if(e.pointerType==='mouse')m=[e.clientX,e.clientY,v.scrollLeft,v.scrollTop]});
  addEventListener('pointermove',e=>{if(!m)return;const dx=e.clientX-m[0],dy=e.clientY-m[1];if(Math.abs(dx)+Math.abs(dy)>6)wmDrag=true;if(wmDrag){v.scrollLeft=m[2]-dx;v.scrollTop=m[3]-dy}});addEventListener('pointerup',()=>{m=null})}
/* the button at the top of the class collection: a strip of the map itself */
const wmBtn=()=>LMS.length?`<button id="wmOpen" class="wmOpen"><span>랜드마크 세계지도</span><b>${wmDone()}/${LMS.length}</b></button>`:'';
function wmStrip(){const b=$('wmOpen');if(!b)return;const c=document.createElement('canvas'),s=wmLand();c.width=s.width;c.height=Math.round(s.width*.3);c.getContext('2d').drawImage(s,0,-s.height*.1);b.prepend(c)}
