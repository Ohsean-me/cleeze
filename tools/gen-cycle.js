// builds 30 new "colour cycle" level pictures for Cleeze -> patterns-cycle.js
const C={wh:0,cr:1,ye:2,or:3,re:4,sm:5,pk:6,lv:7,pu:8,sk:9,bl:10,nv:11,mi:12,gr:13,dg:14,be:15,br:16,gy:17,dgy:18,bk:19,bu:20};
const d=(x,y,a,b)=>Math.hypot(x-a,y-b);
const E=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
const heart=(x,y,cx,cy,s)=>{const X=(x-cx)/s,Y=-(y-cy)/s+.15;return(X*X+Y*Y-1)**3-X*X*Y**3<=0};
const star=(x,y,cx,cy,R,r,n=5,rot=-Math.PI/2)=>{let a=Math.atan2(y-cy,x-cx)-rot;const s=2*Math.PI/n;a=((a%s)+s)%s;const t=Math.abs(a-s/2)/(s/2);// t=1 at tip, 0 between
  const lim=r+(R-r)*t;return d(x,y,cx,cy)<=lim};
const P=[];
const {G,C:K}=require('./paint');
function addG(n,w,h,f){const g=G(w,h);f(g);P.push({n,w,h,cells:g.a})}
function add(n,w,h,f){const cells=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=f(x+.5,y+.5,w,h);cells.push(v==null?-1:v)}P.push({n,w,h,cells})}
// 1 target candy
add('과녁 사탕',18,18,(x,y)=>{const r=d(x,y,9,9);if(r>8.6)return;return[C.re,C.wh,C.pk,C.wh,C.re,C.wh,C.pk][Math.floor(r/1.25)]??C.re});
// 2 rainbow heart
addG('비치 의자',20,22,g=>{g.poly([[4,1],[12,1],[17,15],[9,15]],K.W);g.fill((x,y)=>Math.floor((x-y*.55+10)/2.2)%3===0,K.R,[K.W]);g.fill((x,y)=>Math.floor((x-y*.55+10)/2.2)%3===1,K.SK,[K.W]);g.line(5,2,3,21,1,K.BR);g.line(11,2,18,21,1,K.BR);g.line(9,15,6,21,1,K.BR);g.rect(2,15,18,16,K.BE);g.rect(0,21,19,21.6,K.Y)});
// 3 beach ball
add('줄무늬 비치볼',18,18,(x,y)=>{const r=d(x,y,9,9);if(r>8.5)return;if(r<1.6)return C.wh;const a=(Math.atan2(y-9,x-9)+Math.PI)/(2*Math.PI);return[C.re,C.wh,C.bl,C.ye,C.wh,C.mi][Math.floor(a*6)%6]});
// 4 donut
addG('사탕 지팡이',16,24,g=>{g.ring(8,6,2.4,5.6,K.W);g.fill((x,y)=>y>6&&x<8,-1,[K.W]);g.rect(10.4,6,13.6,23,K.W);g.fill((x,y)=>Math.floor((x+y)/2.2)%4===0,K.R,[K.W]);g.fill((x,y)=>Math.floor((x+y)/2.2)%4===2,K.SP,[K.W]);g.fill((x,y)=>Math.floor((x+y)/2.2)%4===1,K.GR,[K.W]);g.fill((x,y)=>x>12.4,K.GY,[K.W]);g.ell(10,4,1.2,.8,K.SP,[K.W])});
// 5 flower
addG('나무 나이테',20,20,g=>{g.circ(10,10,9.6,K.BR);g.fill((x,y)=>Math.hypot(x-10.4,y-9.6)<8.6,(x,y)=>[K.BE,K.CR,K.BE,K.O][Math.floor(Math.hypot(x-10.4+Math.sin(y)*.3,y-9.6)/1.5)%4]);g.circ(10.4,9.6,1.2,K.BR);g.line(10.4,9.6,17,4,.6,K.BU,[K.BE,K.CR,K.O])});
// 6 star candy
addG('색연필 세트',22,20,g=>{[K.R,K.O,K.Y,K.GR,K.SK,K.PU].forEach((c,k)=>{const x=1.6+k*3.4;g.rect(x,6,x+2.6,19,c);g.poly([[x,6],[x+2.6,6],[x+1.3,1+(k%2)]],K.BE);});g.rect(0,14,21,16,K.W)});
// 7 watermelon
addG('키위 조각',20,20,g=>{g.circ(10,10,9.6,K.BR);g.circ(10,10,8.6,K.GR);g.circ(10,10,6.4,K.MI);g.fill((x,y)=>x+y>26,K.DG,[K.GR]);g.circ(10,10,2.4,K.CR);for(let k=0;k<12;k++){const a=k*Math.PI/6;g.set(Math.floor(10+4*Math.cos(a)),Math.floor(10+4*Math.sin(a)),K.BK)}});
// 8 fried egg
add('달걀 프라이',20,18,(x,y)=>{const blob=d(x,y,10,9)<7.6+1.2*Math.sin(Math.atan2(y-9,x-10)*5);if(!blob)return;const r=d(x,y,9,8.5);if(r<2.8)return C.or;if(r<4.4)return C.ye;if(r<6)return C.cr;return C.wh});
// 9 waves
addG('조개껍데기',20,18,g=>{g.fill((x,y)=>{const r=Math.hypot(x-10,y-16),a=Math.atan2(y-16,x-10);return r<15&&a<-0.25&&a>-Math.PI+0.25&&r<13.2+1.2*Math.abs(Math.sin(a*14/2))},(x,y)=>[K.SP,K.CR,K.PK][Math.floor((Math.atan2(y-16,x-10)+Math.PI)/Math.PI*7)%3]);g.rrect(6,14,14,17.5,1.4,K.PK);g.rect(8,15,11,16,K.SP)});
// 10 checker blanket
add('체크 담요',20,20,(x,y)=>{const i=Math.floor(x/4),j=Math.floor(y/4);return[C.sm,C.cr,C.mi][(i+j*2)%3]});
// 11 rainbow arch
addG('꽃병',16,22,g=>{g.ell(8,15,6.6,6.4,K.BL);g.rect(5,3,10,9,K.BL);g.ell(8,3,3.6,1.2,K.NV);g.fill((x,y)=>y>12.5&&y<15,K.W,[K.BL]);g.fill((x,y)=>y>16.5&&y<18,K.Y,[K.BL]);g.fill((x,y)=>x<6&&y>9,K.SK,[K.BL]);g.fill((x,y)=>y<9&&y>5,K.LV,[K.BL]);g.fill((x,y)=>y>18.5,K.PK,[K.BL]);g.rect(5,21,10,21,K.NV)});
// 12 lemon slice
addG('쌓인 책',20,22,g=>{[[2,18,K.R,K.Y],[3,17,K.BL,K.W],[1,16,K.GR,K.Y],[4,18,K.PU,K.LV],[2,17,K.O,K.CR],[3,16,K.SK,K.W]].forEach(([a,b,c,s],k)=>{const y=19-k*3.2;g.rrect(a,y,b,y+2.8,.6,c);g.rect(a+2,y+1,a+3,y+1.8,s);g.rect(b-1.2,y+.4,b-.4,y+2.4,K.W)});g.circ(10,1.6,1.4,K.PK);g.rect(9.6,2.6,10.4,3.4,K.DG)});
// 13 penguin
addG('마트료시카',16,22,g=>{g.circ(8,6,5.4,K.R);g.ell(8,15,6.6,6.6,K.R);g.circ(8,6.4,3.6,K.BE);g.ell(8,15,4.4,4.6,K.Y);g.heart(8,15,2.6,K.PK);g.set(6,6,K.BK).set(9,6,K.BK);g.set(5,8,K.SP).set(10,8,K.SP);g.fill((x,y)=>y<4,K.R,[K.BE]);g.fill((x,y)=>y>10&&y<12,K.Y,[K.R]);g.fill((x,y)=>y>19,K.GR,[K.R])});
// 14 mushroom
addG('무지개 계단',20,20,g=>{[K.R,K.O,K.Y,K.GR,K.BL,K.PU].forEach((c,k)=>g.rect(1+k*3,2+k*3,19,19,c));g.fill((x,y)=>y>18,K.BR)});
// 15 ice cream cone
addG('무지개 스프링',18,24,g=>{for(let k=0;k<10;k++){g.ell(9,3+k*2,7.4,1.9,[K.R,K.O,K.Y,K.GR,K.SK,K.PU][k%6])}g.ell(9,3,4.6,.8,K.W)});
// 16 balloons
add('풍선 셋',22,22,(x,y)=>{if(E(x,y,6,6.5,4.2,5))return d(x,y,4.6,4.6)<1.2?C.wh:C.re;if(E(x,y,16,6,4.2,5))return d(x,y,14.6,4.2)<1.2?C.wh:C.sk;if(E(x,y,11,10.5,4.2,5))return d(x,y,9.6,8.6)<1.2?C.wh:C.ye;if(y>15&&(Math.abs(x-11+(y-15)*.05)<.5))return C.gy});
// 17 cat face
addG('실타래',20,20,g=>{g.circ(10,10,8.8,K.PK);g.fill((x,y)=>Math.hypot(x-10,y-10)<8.8,(x,y)=>[K.PK,K.SP,K.LV][Math.floor((y-(x-10)*.7+30)/3.2)%3]);g.ring(10,10,8,8.8,K.PU);g.line(17,15,19.5,19.5,.8,K.PK)});
// 18 sun
addG('줄무늬 러그',18,24,g=>{g.rect(2,1,15,22,K.CR);g.fill((x,y)=>Math.floor(y/3)%3===1,K.R,[K.CR]);g.fill((x,y)=>Math.floor(y/3)%3===2,K.NV,[K.CR]);g.fill((x,y)=>Math.abs((x-8.5)%6)<1&&Math.floor(y/3)%3===0,K.Y,[K.CR]);for(let x=2;x<16;x+=2){g.set(x,0,K.BE);g.set(x,23,K.BE)}});
// 19 planet
add('고리 행성',24,18,(x,y)=>{const ring=E(x,y,12,9,11.6,3.2)&&!E(x,y,12,9,8.6,1.8);const pl=d(x,y,12,9)<6.6;const front=y>9;if(ring&&(front||!pl))return C.cr;if(pl){const b=Math.floor((y-2.4)/2.2);return[C.lv,C.pu,C.lv,C.sm,C.pu,C.lv][b]??C.lv}});
// 20 cupcake
addG('층층 젤리',18,20,g=>{g.rrect(1,4,17,18,2,K.R);g.fill((x,y)=>y>8.4,K.O,[K.R]);g.fill((x,y)=>y>13,K.Y,[K.O]);g.fill((x,y)=>x<4&&y<16,K.SP,[K.R,K.O,K.Y]);g.ell(9,4,7,1.6,K.W);g.circ(9,2,1.6,K.R);g.rect(0,18,17,19,K.MI)});
// 21 gift box
addG('서핑보드',14,24,g=>{g.ell(7,12,5.6,11.4,K.SK);g.fill((x,y)=>Math.abs(x-7)<1.4,K.Y,[K.SK]);g.fill((x,y)=>y>15&&y<18,K.O,[K.SK,K.Y]);g.fill((x,y)=>y>18&&y<20,K.R,[K.SK,K.Y]);g.fill((x,y)=>y>9&&y<15,K.MI,[K.SK]);g.star(7,6,2.2,1,K.W)});
// 22 leaf
addG('기하 큐브',20,22,g=>{g.poly([[10,1],[19,6],[10,11],[1,6]],K.SK);g.poly([[1,6],[10,11],[10,21],[1,16]],K.BL);g.poly([[10,11],[19,6],[19,16],[10,21]],K.NV);g.fill((x,y)=>Math.abs(x-10)<.6&&y>11,K.W);g.fill((x,y)=>Math.abs(y-6-Math.abs(x-10)*.55)<.4&&y<11,K.W,[K.SK])});
// 23 striped fish
addG('줄무늬 양말',14,22,g=>{g.rect(1,0,8,15,K.W);g.ell(8,17,5.8,4,K.W);g.rect(1,15,8,18,K.W);g.fill((x,y,i,j)=>Math.floor(j/2)%3===0,K.R,[K.W]);g.fill((x,y,i,j)=>Math.floor(j/2)%3===1,K.SK,[K.W]);g.rect(1,0,8,1,K.CR);g.fill((x,y)=>x>10.5&&y>13,K.PK,[K.W,K.R,K.SK]);g.fill((x,y)=>x<3.5&&y>17,K.PK,[K.W,K.R,K.SK])});
// 24 sheep
add('구름 양',22,18,(x,y)=>{if(y>14.2&&y<17.6&&[6,9,13,16].some(c=>Math.abs(x-c)<.9))return C.dgy;if(E(x,y,5.4,8.6,3.2,3.4))return d(x,y,4.4,8)<.7||d(x,y,6.6,8)<.7?C.bk:(E(x,y,5.4,10.6,1.4,.7)?C.sm:C.gy);const puffs=[[9,6],[13,5],[17,6.5],[18,10.5],[14,12],[10,12],[8,9.5],[13,8.6]];let r=puffs.reduce((m,[a,b])=>Math.min(m,d(x,y,a,b)),99);if(r<3.6)return r<2?C.wh:C.cr});
// 25 heart cookie
addG('지그재그 쿠션',20,20,g=>{g.rrect(1,2,19,18,3,K.Y);g.fill((x,y)=>Math.floor((y+Math.abs((x%4)-2)*1.2)/2.6)%3===0,K.MI,[K.Y]);g.fill((x,y)=>Math.floor((y+Math.abs((x%4)-2)*1.2)/2.6)%3===1,K.PK,[K.Y]);[[1,2],[19,2],[1,18],[19,18]].forEach(([x,y])=>g.circ(x,y,1.2,K.O))});
// 26 starry night
addG('오로라',20,22,g=>{g.rect(0,0,19,21,K.NV);g.fill((x,y)=>Math.abs(y-6-Math.sin(x/3)*2.6)<2,K.MI,[K.NV]);g.fill((x,y)=>Math.abs(y-10-Math.sin(x/3+1)*2.6)<2,K.GR,[K.NV]);g.fill((x,y)=>Math.abs(y-13.4-Math.sin(x/3+2)*2)<1.6,K.LV,[K.NV]);g.fill((x,y)=>y>17.6-Math.abs(x-10)*.3,K.W);g.fill((x,y)=>y>19.6,K.SK,[K.W])});
// 27 pinwheel
add('바람개비',20,20,(x,y)=>{const u=x-10,v=y-10;if(Math.abs(u)>9.4||Math.abs(v)>9.4)return;if(d(x,y,10,10)<1.3)return C.ye;const q=(u>=0?(v>=0?0:3):(v>=0?1:2));const tri=[v>=0&&u>=0&&u>=v,u<0&&v>=0&&v>=-u,u<0&&v<0&&-u>=-v,u>=0&&v<0&&-v>=u][q];if(!tri)return;return[C.re,C.ye,C.bl,C.gr][q]});
// 28 panda face
addG('방패 문장',18,22,g=>{g.poly([[1,1],[17,1],[17,11],[9,21],[1,11]],K.NV);g.fill((x,y)=>(x<9)!==(y<9),K.R,[K.NV]);g.ring(9,9,0,0,K.W);g.fill((x,y)=>Math.abs(x-9)<.8||Math.abs(y-9)<.8,K.Y,[K.NV,K.R]);g.star(9,9,2.6,1.1,K.W)});
// 29 strawberry cake slice
addG('모래 아트 병',16,22,g=>{g.rrect(2,5,14,21,2.4,K.W);g.rect(5,1,11,5,K.W);g.rect(5,0,11,1,K.BR);[[K.PK,7],[K.Y,10],[K.MI,13],[K.LV,16],[K.SK,21]].reduce((y0,[c,y1])=>{g.fill((x,y)=>y>=y0+Math.sin(x*.9)*.8&&y<y1+Math.sin(x*.9)*.8,c,[K.W]);return y1},5.6);g.fill((x,y)=>x<4.2,K.W,[K.PK,K.Y,K.MI,K.LV,K.SK])});
// 30 bow
addG('줄무늬 넥타이',14,24,g=>{g.poly([[4,1],[10,1],[8.6,4.6],[5.4,4.6]],K.BL);g.poly([[5.4,4.6],[8.6,4.6],[12,19],[7,23.4],[2,19]],K.BL);g.fill((x,y)=>Math.floor((y-x*.7+20)/2.4)%3===0,K.Y,[K.BL]);g.fill((x,y)=>Math.floor((y-x*.7+20)/2.4)%3===1,K.NV,[K.BL])});
const enc=p=>({n:p.n,w:p.w,h:p.h,d:p.cells.map(c=>c<0?'.':String.fromCharCode(97+c)).join(''),cy:1});
const out=P.map(enc);
console.log('n',out.length);
for(const p of P){const cnt={};let t=0;p.cells.forEach(c=>{if(c>=0){cnt[c]=(cnt[c]||0)+1;t++}});const mx=Math.max(...Object.values(cnt))/t;if(mx>.45)console.log('DOMINANT',p.n,mx.toFixed(2))}
require('fs').writeFileSync(process.argv[2],'// Colour-cycle levels (made with tools/gen-cycle.js): two or three colours start in each other\'s spots.\n// They are levels 106-135: placed right before the first picture file numbered 136 or more (patterns/136-*.png ...), else at the end.\n// cy:1 makes the level generator lean hard on the colour-cycle gimmick.\n(function(){const P=window.CLEEZE_PATTERNS=window.CLEEZE_PATTERNS||[];const at=P.findIndex(p=>p.i>135);P.splice(at<0?P.length:at,0,...'+JSON.stringify(out)+');})();\n');
// ascii previews
const ch='abcdefghijklmnopqrstu';process.argv[3]&&require("fs").writeFileSync(process.argv[3],P.map(p=>p.n+'\n'+Array.from({length:p.h},(_,y)=>p.cells.slice(y*p.w,y*p.w+p.w).map(c=>c<0?'.':ch[c]).join('')).join('\n')).join('\n\n'));
