/* Cleeze game: js/fx-more.js. New celebration effects (user 12-31), candidates shown on the preview page.
   playFxMore(key, opt) draws one effect on a canvas over opt.box (default: the whole screen), in a 300-wide space like confetti().
   opt.pic = {x,y,c,w,h,tgt} : where the finished picture sits (css px inside the box), its cell size, and its cells (-1 = empty)
   opt.colors = bead colours (hex) by cell value. Every effect is a pure function of time, so a slow phone only skips frames. */
const FXM_LIST=[['fire','팡팡 불꽃놀이'],['paper','종이 꽃가루'],['snow','소복소복 함박눈'],['rainbow','구름 무지개'],['swirl','비즈 소용돌이'],['fairy','요정 가루'],['candy','사탕 비'],['stamp','참 잘했어요 도장']];
function playFxMore(key,opt={}){
  const box=opt.box||document.body,full=!opt.box,bw=full?innerWidth:box.clientWidth,bh=full?innerHeight:box.clientHeight;
  box.querySelectorAll(':scope>.fxM').forEach(e=>e.remove());const old=full&&document.getElementById('fxCv');if(old)old.remove();
  const cv=document.createElement('canvas');cv.className='fxM';if(full)cv.id='fxCv';
  cv.style.cssText=`position:${full?'fixed':'absolute'};inset:0;width:${full?'100vw':'100%'};height:${full?'100vh':'100%'};pointer-events:none;z-index:60;border-radius:0`;box.appendChild(cv);
  const u=bw/300,W=300,H=bh/u,d=Math.min(2.5,window.devicePixelRatio||1)*u,g=cv.getContext('2d');cv.width=Math.round(W*d);cv.height=Math.round(H*d);
  const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0],cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
  const out3=t=>1-(1-cl(t))**3,back=t=>{t=cl(t);const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2};
  /* the picture in 300-wide units */
  const P0=opt.pic,q=P0?{x:P0.x/u,y:P0.y/u,c:P0.c/u,w:P0.w,h:P0.h,tgt:P0.tgt}:{x:40,y:H*.2,c:22,w:10,h:14,tgt:null};
  const pw=q.w*q.c,ph=q.h*q.c,cx=q.x+pw/2,cy=q.y+ph/2;
  let L=['#ff7ab6','#ffd23f','#7be3a6','#7ad7ff','#b48cff','#ff9a3c'];
  if(q.tgt&&opt.colors){const n={};q.tgt.forEach(c=>{if(c>=0)n[c]=(n[c]||0)+1});const o=Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,7).map(c=>opt.colors[c]);if(o.length>1)L=o}
  const CONF=['#ff6fa8','#ffcf3a','#59d39a','#5cc4ff','#a886ff','#ff9350'];
  /* small pictures drawn once, then stamped */
  const spr=(w,h,f)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);const x=c.getContext('2d');x.scale(d,d);x.translate(w/2,h/2);f(x);return{c,w,h}};
  const put=(s,x,y,sc=1,rot=0,a=1,sx=1)=>{if(a<=0||sc<=0)return;g.globalAlpha=cl(a);const co=Math.cos(rot)*sc*d,si=Math.sin(rot)*sc*d;g.setTransform(co*sx,si*sx,-si,co,x*d,y*d);g.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);g.setTransform(d,0,0,d,0,0);g.globalAlpha=1};
  const glow=(r,c)=>spr(r*2,r*2,x=>{const k=x.createRadialGradient(0,0,0,0,0,r);k.addColorStop(0,'#fff');k.addColorStop(.18,c);k.addColorStop(.45,c+'55');k.addColorStop(1,c+'00');x.fillStyle=k;x.fillRect(-r,-r,r*2,r*2)});
  const tw4=(r,c)=>spr(r*2+2,r*2+2,x=>{x.beginPath();for(let i=0;i<4;i++){const a=i*TAU/4;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);const b=a+TAU/4;x.quadraticCurveTo(0,0,Math.cos(b)*r,Math.sin(b)*r)}x.fillStyle=c;x.fill()});
  const bead=(r,c)=>spr(r*2+2,r*2+2,x=>{x.beginPath();x.arc(0,0,r,0,TAU);x.fillStyle=c;x.fill();let k=x.createRadialGradient(0,-r*.2,r*.5,0,0,r);k.addColorStop(0,'rgba(0,0,0,0)');k.addColorStop(1,'rgba(20,20,50,.22)');x.fillStyle=k;x.fill();k=x.createRadialGradient(-r*.35,-r*.4,0,-r*.35,-r*.4,r*.55);k.addColorStop(0,'rgba(255,255,255,.95)');k.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=k;x.fill()});
  const F={
   /* rockets climb, then open as a ball, a double ring, a heart or a golden willow; the screen dims a little so the light shows */
   fire(){const Y=(a,b)=>R(H*a,H*b),S=[[0,75,Y(.2,.26),0],[.3,220,Y(.14,.2),1],[.7,150,Y(.28,.34),2],[1.15,60,Y(.36,.42),1],[1.4,240,Y(.32,.38),0],[1.75,150,Y(.17,.22),3]].map(([t,x,y,k],i)=>{
      const c=['#ff7ab6','#ffd23f','#ff5f8f','#7ad7ff','#9dffb0','#ffcf6a'][i],c2=['#ffd9ea','#7ad7ff','#ffc0d6','#c9a2ff','#ffd23f','#ffe9b0'][i],n=[72,60,54,84][k],p=[];
      for(let j=0;j<n;j++){let a=j/n*TAU,v,w=c;if(k===0){v=150*Math.sqrt(1-R(0,.96)**2)*R(.92,1.05);a+=R(-.1,.1);w=j%3?c:c2;v*=1.35}else if(k===1){const o=j%2;v=o?205:120;w=o?c:c2}else if(k===2){const X=16*Math.sin(a)**3,Z=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));v=Math.hypot(X,Z)*12.5;a=Math.atan2(Z,X)}else{v=R(50,205);a=R(0,TAU)}
        p.push({vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:w,tw:R(0,7)})}return{t,x,y,k,p,c,sx:x+R(-18,18)}});
     const G={};S.forEach(s=>[s.c,...s.p.map(p=>p.c)].forEach(c=>G[c]=G[c]||glow(7.5,c)));const flash=glow(60,'#fff6d8');
     return{dur:3.7,draw(t){g.fillStyle=`rgba(16,20,52,${.5*cl(t/.35)*cl((3.7-t)/.6)})`;g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
      for(const s of S){const a=t-s.t;if(a<0)continue;if(a<.5){for(let i=0;i<9;i++){const e=out3((a-i*.018)/.5);if(a-i*.018>0)put(G[s.c],mix(s.sx,s.x,e)+Math.sin(i*9+a*40)*.6,mix(H+8,s.y,e),.8-i*.07,0,1-i/9)}continue}
       const b=a-.5,life=s.k===3?1.45:1.15;if(b>life)continue;if(b<.16)put(flash,s.x,s.y,.6+b*5,0,1-b/.16);
       const at=(p,b)=>{const k=s.k===3?1.9:2.6,e=(1-Math.exp(-k*b))/k*(s.k===3?1.15:1.35);return[s.x+p.vx*e,s.y+p.vy*e+(s.k===3?42:24)*b*b]};
       g.lineCap='round';for(const p of s.p){const[x,y]=at(p,b),[x0,y0]=at(p,Math.max(0,b-(s.k===3?.22:.1))),f=cl((life-b)/.5)*(b>life*.6?.55+.45*Math.sin(b*38+p.tw):1);g.globalAlpha=f*.75;g.strokeStyle=p.c;g.lineWidth=2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x,y);g.stroke();put(G[p.c],x,y,.85,0,f)}}
      g.globalCompositeOperation='source-over'}}},
   /* two party poppers in the bottom corners throw paper bits and curly streamers */
   paper(){const p=[],s=[];for(const[t0,side]of[[0,0],[.12,1],[.75,0],[.87,1]]){const X=side?W+4:-4;for(let i=0;i<58;i++){const a=(side?Math.PI:0)+(side?1:-1)*R(.72,1.42),v=R(600,1750);p.push({t:t0+R(0,.05),x:X,vx:Math.cos(a)*v*.5,vy:Math.sin(a)*v,c:pick(CONF),s:R(3.8,6.6),l:R(.5,1.1),k:i%5===0?1:0,f:R(5,11),ph:R(0,7),rv:R(-4,4),sw:R(6,16),g:R(58,100)})}
      for(let i=0;i<3;i++){const a=(side?Math.PI:0)+(side?1:-1)*R(.95,1.35),v=R(1000,1650);s.push({t:t0,x:X,vx:Math.cos(a)*v*.5,vy:Math.sin(a)*v,c:pick(CONF),ph:R(0,7),g:R(70,95),r:R(-.5,.5)})}}
     const y0=H*.88,pos=(o,b)=>{const e=(1-Math.exp(-2.9*b))/2.9;return[o.x+o.vx*e,y0+o.vy*e+o.g*b*b*.9]},dk=c=>{const n=parseInt(c.slice(1),16);return`rgb(${(n>>16)*.76|0},${(n>>8&255)*.76|0},${(n&255)*.76|0})`},D={};CONF.forEach(c=>D[c]=dk(c));
     return{dur:3.6,draw(t){const end=cl((3.6-t)/.5);for(const o of s){const b=t-o.t;if(b<0)continue;const[x,y]=pos(o,b),n=26,op=cl(b/.5),pt=i=>[x+Math.sin(i*.75+o.ph+b*5)*5.5*op,y+i*2.1*op];const co=Math.cos(o.r),si=Math.sin(o.r);g.lineWidth=3;g.lineCap='round';g.lineJoin='round';
        for(const h of[0,1]){g.beginPath();for(let i=0;i<n;i++){const[X,Y]=pt(i),rx=X-x,ry=Y-y,PX=x+rx*co-ry*si,PY=y+rx*si+ry*co;const back=Math.cos(i*.75+o.ph+b*5)<0;if(back===!h)g.lineTo(PX,PY);else g.moveTo(PX,PY)}g.globalAlpha=end;g.strokeStyle=h?o.c:D[o.c];g.stroke()}}
       for(const o of p){const b=t-o.t;if(b<0)continue;let[x,y]=pos(o,b);x+=Math.sin(b*3+o.ph)*o.sw*cl(b-.4);if(y>H+10&&b>1)continue;const f=Math.cos(b*o.f+o.ph);g.setTransform(d,0,0,d,x*d,y*d);g.rotate(o.ph+b*o.rv);g.scale(1,Math.max(.12,Math.abs(f)));g.globalAlpha=end;g.fillStyle=f>0?o.c:D[o.c];g.beginPath();if(o.k)g.arc(0,0,o.s*.62,0,TAU);else g.rect(-o.s*.5,-o.s*o.l,o.s,o.s*o.l*2);g.fill()}
       g.setTransform(d,0,0,d,0,0);g.globalAlpha=1}}},
   /* fluffy snow at three depths; it settles on top of the picture, then melts away */
   snow(){const puff=spr(16,16,x=>{const k=x.createRadialGradient(0,0,0,0,0,8);k.addColorStop(0,'#fff');k.addColorStop(.6,'#fff');k.addColorStop(.74,'rgba(150,188,226,.6)');k.addColorStop(1,'rgba(150,188,226,0)');x.fillStyle=k;x.fillRect(-8,-8,16,16)}),
      cry=[0,1].map(v=>spr(26,26,x=>{x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=1.7;x.shadowColor='rgba(60,110,170,.55)';x.shadowBlur=3*d;for(let i=0;i<6;i++){x.save();x.rotate(i*TAU/6);x.beginPath();x.moveTo(0,0);x.lineTo(0,-10);for(const[y,l]of v?[[5,3.4]]:[[4.4,2.6],[7.4,2.4]]){x.moveTo(-l,-y-l*.8);x.lineTo(0,-y);x.lineTo(l,-y-l*.8)}x.stroke();x.restore()}}));
     const f=[];for(let i=0;i<120;i++){const z=Math.random();f.push({x:R(-20,W+20),t:R(-.35,2.1),v:mix(120,250,z),s:mix(.35,1.15,z),sw:R(6,20),ph:R(0,7),w:R(1,2.2),k:z>.55&&i%4===0?1+(i%8===0?1:0):0,r:R(-1.4,1.4)})}
     /* snow bank along the top cell of every column */
     const bank=[];if(q.tgt)for(let x=0;x<q.w;x++)for(let y=0;y<q.h;y++)if(q.tgt[y*q.w+x]>=0){const X=q.x+x*q.c,Y=q.y+y*q.c;for(let j=0;j<3;j++)bank.push({x:X+q.c*(j+.5)/3+R(-.8,.8),y:Y+1,r:q.c*R(.26,.42),t:.55+R(0,.9)});break}
     return{dur:3.9,draw(t){const melt=cl((3.9-t)/.7);
       if(bank.length){g.globalAlpha=melt;for(const[c,o]of[['rgba(120,160,205,.55)',1.3],['#fff',0]]){g.fillStyle=c;g.beginPath();for(const b of bank){const r=b.r*back((t-b.t)/.55);if(t>b.t&&r>0){g.moveTo(b.x+r*1.25,b.y+o);g.ellipse(b.x,b.y+o,r*1.25,r,0,0,TAU)}}g.fill()}g.globalAlpha=1}
       for(const o of f){const b=t-o.t;if(b<0)continue;const y=-14+o.v*b;if(y>H+14)continue;const x=o.x+Math.sin(b*o.w+o.ph)*o.sw;if(o.k)put(cry[o.k-1],x,y,o.s*.85,b*o.r,melt);else put(puff,x,y,o.s,0,melt*.95)}}}},
   /* two sleepy clouds pop up, a rainbow is drawn from one to the other */
   rainbow(){const C=['#ff8fa8','#ffb877','#ffe37a','#9fe6a5','#8fd0ff','#c3a6ff'],r=118,by=Math.min(H*.56,cy+30),bx=150,wB=9;
     const cloud=m=>spr(104,70,x=>{const sh=(o,c)=>{x.fillStyle=c;x.beginPath();for(const[a,b,k]of[[-26,8,15],[-9,-5,20],[14,-3,18],[29,9,13],[0,12,17]]){x.moveTo(a+k,b+o);x.arc(a,b+o,k,0,TAU)}x.fill()};sh(3,'#c5d9ee');sh(0,'#fff');x.strokeStyle='#6b7fa0';x.lineWidth=1.8;x.lineCap='round';for(const e of[-9,9]){x.beginPath();x.arc(e*m+2,3,3.2,.15*Math.PI,.85*Math.PI);x.stroke()}x.beginPath();x.arc(2,8,2.4,.1*Math.PI,.9*Math.PI);x.stroke();x.fillStyle='rgba(255,150,180,.6)';for(const e of[-16,16]){x.beginPath();x.ellipse(e+2,9.5,3.6,2.3,0,0,TAU);x.fill()}});
     const A=cloud(1),B=cloud(-1),st=['#fff3a6','#ffffff','#ffd1e3'].map(c=>tw4(7,c)),s=[];for(let i=0;i<34;i++){const a=Math.PI*(1+i/33);s.push({a,x:bx+Math.cos(a)*(r+R(-6,46)),y:by+Math.sin(a)*(r+R(-6,46)),s:R(.5,1.25),i:i%3})}
     return{dur:3.7,draw(t){const go=cl((t-.3)/.95),e=go<.5?2*go*go:1-(2-2*go)**2/2,fade=cl((3.7-t)/.5);g.lineCap='butt';for(let i=0;i<6;i++){g.globalAlpha=.93*fade;g.strokeStyle=C[i];g.lineWidth=wB+.6;g.beginPath();g.arc(bx,by,r-i*wB+20,Math.PI,Math.PI*(1+e));if(e>0)g.stroke()}
       g.globalAlpha=1;const bob=Math.sin(t*3.2)*2.2,k=i=>back((t-i)/.45)*(t>3.3?mix(1,.0,out3((t-3.3)/.4)):1);put(A,34,by+6+bob,.98*k(0));put(B,266,by+6-bob,.98*k(.95));
       for(const o of s){const b=t-(.3+.95*((o.a/Math.PI)-1))-.08;if(b<0||b>1.7)continue;put(st[o.i],o.x,o.y-b*7,o.s*Math.sin(cl(b/1.7)*Math.PI)*(.8+.35*Math.sin(b*9+o.a*5)),b*.6)}}}},
   /* beads in the picture's own colours fly in, circle it, and burst outwards */
   swirl(){const n=60,sp=L.map(c=>bead(7.6,c)),st=tw4(6,'#fff6c2'),rx=Math.min(138,Math.max(pw/2+13,96)),ry=Math.min(H*.36,Math.max(ph/2+13,96)),p=[],T=2.05;for(let i=0;i<n;i++){const l=i%3;p.push({a:((i/3|0)+l/3)/(n/3)*TAU,l,s:[1,.82,.66][l]*R(.9,1.08),k:i%sp.length,t:i*.009,b:R(.75,1.3),j:R(-.25,.25)})}
     const pos=(o,t)=>{const e=out3((t-o.t)/1.05),rr=mix(2.3,1-o.l*.12,e),a=o.a+t*2.5+(1-e)*-2.4;return[cx+Math.cos(a)*rx*rr,cy+Math.sin(a)*ry*rr,a]};
     return{dur:3.4,draw(t){for(const o of p){if(t<o.t)continue;if(t<T){const pinch=1-.13*Math.sin(cl((t-T+.3)/.3)*Math.PI/2);for(let j=3;j>=0;j--){const[x,y]=pos(o,t-j*.028);put(sp[o.k],cx+(x-cx)*pinch,cy+(y-cy)*pinch,o.s*(1-j*.17),0,j?.3-.06*j:1)}}
        else{const b=t-T,[x0,y0,a]=pos(o,T),X=cx+(x0-cx)*.87,Y=cy+(y0-cy)*.87,e=(1-Math.exp(-2.4*b))/2.4,v=300*o.b;put(sp[o.k],X+Math.cos(a+o.j)*v*e,Y+Math.sin(a+o.j)*v*e-70*b+190*b*b,o.s,0,cl((1.35-b)/.35))}}
       const b=t-T;if(b>0&&b<.45){g.globalAlpha=(1-b/.45)*.8;g.strokeStyle='#fff';g.lineWidth=5*(1-b/.45);g.beginPath();g.ellipse(cx,cy,rx*(.85+b*1.3),ry*(.85+b*1.3),0,0,TAU);g.stroke();g.globalAlpha=1}
       if(b>0)for(let i=0;i<16;i++){const a=i/16*TAU+.2,e=out3(b/1.1);put(st,cx+Math.cos(a)*rx*(.9+e*.45),cy+Math.sin(a)*ry*(.9+e*.45),(i%2?1.2:.8)*Math.sin(cl(b/1.1)*Math.PI),b)}}}},
   /* a fairy light loops around the picture, leaving glitter that drifts down */
   fairy(){const gold=['#ffc93c','#ffdf6b','#ff9ccb','#8fd6ff'],dot=gold.map(c=>glow(7,c)),st=gold.map(c=>spr(20,20,x=>{x.shadowColor=c;x.shadowBlur=4*d;x.fillStyle=c;for(const[r,f]of[[9,c],[5.5,'#fff']]){x.beginPath();for(let i=0;i<4;i++){const a=i*TAU/4,b=a+TAU/4;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);x.quadraticCurveTo(0,0,Math.cos(b)*r,Math.sin(b)*r)}x.fillStyle=f;x.fill()}})),head=glow(26,'#ffd54a'),D=2.05,rx=Math.min(132,pw/2+16),ry=Math.min(H*.33,ph/2+14);
     const at=s=>{const a=-Math.PI*.75+s*TAU*1.62,k=s<.12?mix(1.9,1,out3(s/.12)):s>.8?mix(1,0,(s-.8)/.2*((s-.8)/.2)):1;return[cx+Math.cos(a)*rx*k+Math.sin(s*31)*5,cy+Math.sin(a)*ry*k+Math.cos(s*27)*5]};
     const p=[];for(let i=0;i<270;i++){const s=i/270,[x,y]=at(s);p.push({t:s*D,x:x+R(-3,3),y:y+R(-3,3),vx:R(-13,13),vy:R(-8,10),l:R(.7,1.5),s:R(.45,1.1),k:i%4,q:i%3===0,ph:R(0,7)})}
     const B=[];for(let i=0;i<54;i++){const a=R(0,TAU),v=R(60,330);B.push({vx:Math.cos(a)*v,vy:Math.sin(a)*v,k:i%4,q:i%3===0,s:R(.6,1.5),l:R(.8,1.35),ph:R(0,7)})}
     return{dur:3.5,draw(t){for(const o of p){const b=t-o.t;if(b<0||b>o.l)continue;const f=cl((o.l-b)/.5)*(.6+.4*Math.sin(b*16+o.ph)),x=o.x+o.vx*b,y=o.y+o.vy*b+24*b*b;put(o.q?st[o.k]:dot[o.k],x,y,o.s*(o.q?1.15:1),o.q?o.ph+b:0,f)}
       if(t<D){const[x,y]=at(t/D);put(head,x,y,1+.12*Math.sin(t*30));put(st[1],x,y,1.5,t*4)}else{const b=t-D,[X,Y]=at(1);if(b<.5)put(head,X,Y,1+b*13,0,1-b/.5);for(const o of B){if(b>o.l)continue;const e=(1-Math.exp(-2.6*b))/2.6;put(o.q?st[o.k]:dot[o.k],X+o.vx*e,Y+o.vy*e+34*b*b,o.s*(o.q?1.5:1.3),o.ph+b*2,cl((o.l-b)/.45)*(.7+.3*Math.sin(b*18+o.ph)))}}}}},
   /* sweets drop, bounce off the panel's top edge and tumble away */
   candy(){const P=['#ff86b0','#ffc845','#7fdcb4','#79c8ff','#b79bff'],ln='rgba(90,50,80,.32)';
     const wrap=c=>spr(46,30,x=>{x.lineWidth=1.1;x.strokeStyle=ln;x.lineJoin='round';for(const m of[-1,1]){x.beginPath();x.moveTo(m*9,0);x.lineTo(m*20,-8);x.quadraticCurveTo(m*17,-3.5,m*20.5,0);x.quadraticCurveTo(m*17,3.5,m*20,8);x.closePath();x.fillStyle=c;x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.moveTo(m*10,0);x.lineTo(m*18,-3);x.lineTo(m*18,3);x.fill()}x.beginPath();x.arc(0,0,11,0,TAU);x.fillStyle=c;x.fill();x.save();x.clip();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3.6;for(const i of[-1,0,1]){x.beginPath();x.moveTo(i*8-5,-12);x.quadraticCurveTo(i*8+4,0,i*8-3,12);x.stroke()}x.restore();x.strokeStyle=ln;x.lineWidth=1.1;x.beginPath();x.arc(0,0,11,0,TAU);x.stroke();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(-4.2,-5.6,3,1.7,-.6,0,TAU);x.fill()});
     const lolly=c=>spr(30,54,x=>{x.lineCap='round';x.strokeStyle='#d9c9bb';x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(0,24);x.stroke();x.strokeStyle='#fffaf3';x.lineWidth=2.6;x.stroke();x.translate(0,-11);x.beginPath();x.arc(0,0,12.5,0,TAU);x.fillStyle=c;x.fill();x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();for(let a=0;a<15;a+=.2){const r=a*.72;x[a?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.stroke();x.strokeStyle=ln;x.lineWidth=1.1;x.beginPath();x.arc(0,0,12.5,0,TAU);x.stroke();x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.ellipse(-5,-7,3,1.6,-.6,0,TAU);x.fill()});
     const donut=c=>spr(34,34,x=>{const ring=(r,i,c)=>{x.beginPath();x.arc(0,0,r,0,TAU);x.arc(0,0,i,0,TAU,true);x.fillStyle=c;x.fill()};ring(14,4.2,'#e6b478');x.beginPath();for(let a=0;a<=TAU+.01;a+=.1){const r=12.2+Math.sin(a*7)*.9;x[a?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.moveTo(5.4,0);x.arc(0,0,5.4,0,TAU,true);x.fillStyle=c;x.fill();for(let i=0;i<13;i++){const a=i*2.4,r=7.4+(i%3)*1.4;x.save();x.translate(Math.cos(a)*r,Math.sin(a)*r);x.rotate(i*1.7);x.fillStyle=['#fff','#ffe27a','#8fe0ff'][i%3];x.fillRect(-1.7,-.6,3.4,1.2);x.restore()}x.strokeStyle=ln;x.lineWidth=1.1;x.beginPath();x.arc(0,0,14,0,TAU);x.stroke()});
     const all=[wrap(P[0]),lolly(P[3]),wrap(P[1]),donut(P[0]),wrap(P[2]),lolly(P[0]),wrap(P[4]),donut('#a8734c'),wrap(P[3])],fl=opt.floor?opt.floor/u-9:H*.7,G=780,p=[];
     for(let i=0;i<40;i++){const s=R(.8,1.15),v0=R(40,150),h=fl+34,tf=(-v0+Math.sqrt(v0*v0+2*G*h))/G;p.push({t:i<4?i*.05:R(0,1.75),x:(i*.618%1)*(W-30)+15,vx:R(-16,16),v0,tf,up:-(v0+G*tf)*R(.36,.5),s,k:i%all.length,r:R(0,7),w:R(-2.6,2.6)})}
     return{dur:3.9,draw(t){for(const o of p){const b=t-o.t;if(b<0)continue;let y,x=o.x+o.vx*b,sq=1,w=o.r+o.w*b;if(b<o.tf)y=-34+o.v0*b+G*b*b/2;else{const c=b-o.tf;y=fl+o.up*c+G*c*c/2;x+=o.vx*c*2.6;w+=o.w*c*1.4;if(c<.09)sq=1+.2*Math.sin(c/.09*Math.PI)}if(y>H+40)continue;put(all[o.k],x,y,o.s,w,cl((3.9-t)/.4),sq)}}}},
   /* a teacher's flower stamp thumps down on the corner of the picture */
   stamp(){const rr=43,ink='#e8445f',S=spr(116,116,x=>{const fl=r=>{x.beginPath();for(let a=0;a<=TAU+.01;a+=.03){const k=r*(.9+.1*Math.abs(Math.cos(a*4)));x[a?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}x.closePath()};
        x.save();x.shadowColor='rgba(30,30,60,.35)';x.shadowBlur=5*d;x.shadowOffsetY=2.5*d;fl(rr+9);x.fillStyle='#fffaf0';x.fill();x.restore();x.strokeStyle=ink;x.lineJoin='round';fl(rr+3);x.lineWidth=3.4;x.stroke();fl(rr-3.5);x.lineWidth=1.3;x.stroke();
        x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';x.font='25px Jua,"Gowun Dodum",sans-serif';x.fillText('참',0,-19);x.fillText('잘했어요',0,8);
        for(const i of[-1,0,1]){x.save();x.translate(i*13,26);x.scale(i?.75:1,i?.75:1);x.beginPath();for(let j=0;j<10;j++){const a=j*TAU/10-TAU/4,k=j%2?2.6:5.6;x.lineTo(Math.cos(a)*k,Math.sin(a)*k)}x.fill();x.restore()}
        /* worn ink */x.fillStyle='#fffaf0';for(let i=0;i<90;i++){const a=R(0,TAU),r=Math.sqrt(Math.random())*(rr+4);x.globalAlpha=R(.35,.9);x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,R(.25,.8),0,TAU);x.fill()}});
     const X=Math.min(W-58,q.x+pw-24),Y=Math.min(q.y+ph-14,(opt.floor?opt.floor/u:H*.7)-50),hit=.3,st=['#ffd23f','#ff9cc4','#fff'].map(c=>tw4(9,c)),b0=[];for(let i=0;i<20;i++){const a=i/20*TAU+R(-.1,.1);b0.push({a,v:R(200,380),s:R(.6,1.25),k:i%3})}
     return{dur:3.5,draw(t){const b=t-hit;if(b>0){if(b<.5){g.globalAlpha=(1-b/.5)*.75;g.strokeStyle='#fff';g.lineWidth=9*(1-b/.5);g.beginPath();g.arc(X,Y,50+out3(b/.5)*46,0,TAU);g.stroke();g.globalAlpha=1}for(const o of b0){const e=(1-Math.exp(-3.4*b))/3.4;if(b<1)put(st[o.k],X+Math.cos(o.a)*(44+o.v*e*.7),Y+Math.sin(o.a)*(44+o.v*e*.7)+50*b*b,o.s,b*3+o.a,cl((1-b)/.4))}}
       const fade=cl((3.5-t)/.35);if(b<0){const k=cl(t/hit);put(S,X+(1-k)*26,Y-(1-k*k)*70,mix(2.5,1,k*k),mix(.25,-.21,k),cl(t/.12))}else{const w=Math.exp(-b*9);put(S,X,Y,1-.13*w*Math.cos(b*34),-.21+.05*w*Math.sin(b*40),fade)}}}},
  };
  const fx=(F[key]||F.fire)();let t0=0;
  const frame=t=>{g.setTransform(d,0,0,d,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);fx.draw(t)};
  if(opt.at!=null){frame(opt.at);return cv} /* still frame, for checking */
  const step=now=>{if(!cv.isConnected)return;if(!t0)t0=now;const t=(now-t0)/1000;if(t>=fx.dur){cv.remove();return}frame(t);requestAnimationFrame(step)};requestAnimationFrame(step);return cv}
