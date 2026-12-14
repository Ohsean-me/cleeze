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
add('무지개 하트',20,18,(x,y)=>{if(!heart(x,y,10,9.5,8.6))return;if(!heart(x,y,10,9.8,6.4))return C.re;if(!heart(x,y,10,10.1,4.2))return C.or;return C.ye});
// 3 beach ball
add('줄무늬 비치볼',18,18,(x,y)=>{const r=d(x,y,9,9);if(r>8.5)return;if(r<1.6)return C.wh;const a=(Math.atan2(y-9,x-9)+Math.PI)/(2*Math.PI);return[C.re,C.wh,C.bl,C.ye,C.wh,C.mi][Math.floor(a*6)%6]});
// 4 donut
add('딸기 도넛',20,20,(x,y)=>{const r=d(x,y,10,10);if(r>9.2||r<3)return;const spr=(Math.floor(x)*7+Math.floor(y)*13)%11;if(r<7.6&&r>3.8&&y<13.5){if(spr===0)return C.ye;if(spr===5)return C.sk;return C.pk}if(r<3.8||r>8.3)return C.br;return C.be});
// 5 flower
add('세 겹 꽃',20,20,(x,y)=>{const r=d(x,y,10,10),a=Math.atan2(y-10,x-10),pet=6.2+2.6*Math.abs(Math.cos(a*3));if(r>pet)return;if(r<2.4)return C.ye;if(r<4.6)return C.or;if(r<pet-1.6)return C.sm;return C.pk});
// 6 star candy
add('별사탕',20,20,(x,y)=>{if(!star(x,y,10,10.6,9.8,4.4))return;if(!star(x,y,10,10.6,7.8,3.5))return C.or;if(!star(x,y,10,10.6,5.4,2.4))return C.ye;return C.cr});
// 7 watermelon
addG('키위 조각',20,20,g=>{g.circ(10,10,9.6,K.BR);g.circ(10,10,8.6,K.GR);g.circ(10,10,6.4,K.MI);g.fill((x,y)=>x+y>26,K.DG,[K.GR]);g.circ(10,10,2.4,K.CR);for(let k=0;k<12;k++){const a=k*Math.PI/6;g.set(Math.floor(10+4*Math.cos(a)),Math.floor(10+4*Math.sin(a)),K.BK)}});
// 8 fried egg
add('달걀 프라이',20,18,(x,y)=>{const blob=d(x,y,10,9)<7.6+1.2*Math.sin(Math.atan2(y-9,x-10)*5);if(!blob)return;const r=d(x,y,9,8.5);if(r<2.8)return C.or;if(r<4.4)return C.ye;if(r<6)return C.cr;return C.wh});
// 9 waves
addG('조개껍데기',20,18,g=>{g.fill((x,y)=>{const r=Math.hypot(x-10,y-16),a=Math.atan2(y-16,x-10);return r<15&&a<-0.25&&a>-Math.PI+0.25&&r<13.2+1.2*Math.abs(Math.sin(a*14/2))},(x,y)=>[K.SP,K.CR,K.PK][Math.floor((Math.atan2(y-16,x-10)+Math.PI)/Math.PI*7)%3]);g.rrect(6,14,14,17.5,1.4,K.PK);g.rect(8,15,11,16,K.SP)});
// 10 checker blanket
add('체크 담요',20,20,(x,y)=>{const i=Math.floor(x/4),j=Math.floor(y/4);return[C.sm,C.cr,C.mi][(i+j*2)%3]});
// 11 rainbow arch
addG('소용돌이 사탕',18,24,g=>{g.circ(9,8.6,8.4,K.R);g.fill((x,y)=>{const a=Math.atan2(y-8.6,x-9),r=Math.hypot(x-9,y-8.6);return((r-a*1.3)%4.1+4.1)%4.1<2},(x,y)=>Math.hypot(x-9,y-8.6)>4.6?K.Y:K.W,[K.R]);g.ring(9,8.6,4.6,5.6,K.PK,[K.R]);g.rect(8,17,9,23,K.W);g.rect(8,19,9,19,K.SP);g.rect(7,15,10,16,K.LV)});
// 12 lemon slice
add('레몬 조각',20,20,(x,y)=>{const r=d(x,y,10,10);if(r>9.2)return;if(r>8.2)return C.ye;if(r>7.2)return C.wh;if(r<1.3)return C.wh;const a=(Math.atan2(y-10,x-10)+Math.PI)/(2*Math.PI)*8;if(Math.abs(a-Math.round(a))<.12)return C.wh;return Math.floor(a)%2?C.ye:C.cr});
// 13 penguin
add('아기 펭귄',16,20,(x,y)=>{if(E(x,y,8,11,7,8.4)||E(x,y,8,5,5.4,4.6)){if((d(x,y,6,5)<1||d(x,y,10,5)<1))return C.bk;if(E(x,y,8,7.2,1.6,1)&&y>6.4)return C.or;if(E(x,y,8,12,4.6,6.4)||E(x,y,8,5.6,3.8,3.4))return y>15.6?C.cr:C.wh;if(y>12&&(x<3.2||x>12.8))return C.bl;return C.nv}if(y>18.8&&(Math.abs(x-5)<2||Math.abs(x-11)<2))return C.or});
// 14 mushroom
add('물방울 버섯',18,18,(x,y)=>{if(y<10&&E(x,y,9,10,8.6,8.4)){const dot=d(x,y,5,5)<1.6||d(x,y,11,3.5)<1.5||d(x,y,13.5,7.5)<1.4||d(x,y,8,8)<1.2;if(y>8.9)return C.bu;return dot?C.wh:C.re}if(y>=10&&Math.abs(x-9)<3.4+(y-10)*.15&&y<17.2)return Math.abs(x-9)<1.6?C.cr:C.be});
// 15 ice cream cone
add('두 스쿱 콘',16,24,(x,y)=>{if(d(x,y,8,5)<4.8)return C.pk;if(d(x,y,8,10.5)<5.2)return y>13.3&&(Math.floor(x)%3===0)?C.pk:C.mi;if(y>13&&Math.abs(x-8)<(23.5-y)*.5)return(Math.floor(x+y)%4===0)?C.br:C.be});
// 16 balloons
add('풍선 셋',22,22,(x,y)=>{if(E(x,y,6,6.5,4.2,5))return d(x,y,4.6,4.6)<1.2?C.wh:C.re;if(E(x,y,16,6,4.2,5))return d(x,y,14.6,4.2)<1.2?C.wh:C.sk;if(E(x,y,11,10.5,4.2,5))return d(x,y,9.6,8.6)<1.2?C.wh:C.ye;if(y>15&&(Math.abs(x-11+(y-15)*.05)<.5))return C.gy});
// 17 cat face
add('회색 냥이',20,18,(x,y)=>{const ear=(y<8&&((x>2&&x<8&&y>(2+(x<5?(5-x)*-1:(x-5))*1.2))||(x>12&&x<18&&y>(2+(x<15?(15-x)*-1:(x-15))*1.2))));const head=E(x,y,10,10.5,8.6,7);if(!head&&!ear)return;if(ear&&!head)return(Math.abs(x-5)<1.4||Math.abs(x-15)<1.4)&&y>4.5?C.sm:C.gy;if(d(x,y,6.5,9.5)<1.2||d(x,y,13.5,9.5)<1.2)return C.bk;if(E(x,y,10,13.6,5.6,3.6))return d(x,y,10,12.2)<.9?C.pk:C.wh;if(y<8.4&&Math.floor(x)%3===0)return C.dgy;if(y>14.2)return C.wh;if(E(x,y,10,4.6,2.6,2.2))return C.wh;if(y>8&&(x<4.2||x>15.8)&&Math.floor(y)%2===0)return C.dgy;return C.gy});
// 18 sun
add('해님 얼굴',22,22,(x,y)=>{const r=d(x,y,11,11),a=Math.atan2(y-11,x-11);if(r<6.9){if(r>5.9)return C.or;if(d(x,y,8.8,10)<.9||d(x,y,13.2,10)<.9)return C.br;if(d(x,y,7.6,12.6)<1||d(x,y,14.4,12.6)<1)return C.sm;if(Math.abs(d(x,y,11,11.4)-2.4)<.5&&y>12)return C.br;return C.ye}if(r<8)return r>6.9?C.re:C.or;if(r<10.6&&Math.cos(a*8)>.35)return r>9?C.re:C.or;if(r<9.6&&Math.cos(a*8+Math.PI)>.6)return C.ye});
// 19 planet
add('고리 행성',24,18,(x,y)=>{const ring=E(x,y,12,9,11.6,3.2)&&!E(x,y,12,9,8.6,1.8);const pl=d(x,y,12,9)<6.6;const front=y>9;if(ring&&(front||!pl))return C.cr;if(pl){const b=Math.floor((y-2.4)/2.2);return[C.lv,C.pu,C.lv,C.sm,C.pu,C.lv][b]??C.lv}});
// 20 cupcake
add('딸기 컵케이크',18,22,(x,y)=>{if(y>12.5&&y<21&&Math.abs(x-9)<6.6-(y-12.5)*.22)return Math.floor(x)%3===0?C.pk:C.sm;if(d(x,y,9,2.4)<1.8)return C.re;if(E(x,y,9,9.6,7.8,3.6))return C.cr;if(E(x,y,9,6.6,5.8,2.8))return C.pk;if(E(x,y,9,4.4,3.4,1.8))return C.cr});
// 21 gift box
add('리본 선물',20,20,(x,y)=>{if(y<6&&(E(x,y,6.6,4,3.4,2.2)||E(x,y,13.4,4,3.4,2.2)))return E(x,y,6.6,4,1.6,.9)||E(x,y,13.4,4,1.6,.9)?C.pu:C.lv;if(y<6||x<1.5||x>18.5)return;if(Math.abs(x-10)<1.6||(y>6&&y<9.2))return Math.abs(x-10)<1.6&&y>6&&y<9.2?C.pu:C.lv;if(y<9.2)return C.mi;return(Math.floor(x)%4===1&&Math.floor(y)%4===1)||(Math.floor(x)%4===3&&Math.floor(y)%4===3)?C.wh:(y>14.5?C.bl:C.sk)});
// 22 leaf
add('초록 잎사귀',18,22,(x,y)=>{const u=(x-9),v=y;if(v>19.5&&Math.abs(u)<.8)return C.br;const half=Math.sin(Math.min(Math.PI,Math.max(0,(v-1)/18.5*Math.PI)))*7.6;if(Math.abs(u)>half)return;if(Math.abs(u)<.7)return C.mi;if(Math.abs(Math.abs(u)-(v-6)*.5)<.6&&v>6&&Math.abs(u)<5)return C.mi;return u<0?C.gr:C.dg});
// 23 striped fish
addG('줄무늬 양말',14,22,g=>{g.rect(1,0,8,15,K.W);g.ell(8,17,5.8,4,K.W);g.rect(1,15,8,18,K.W);g.fill((x,y,i,j)=>Math.floor(j/2)%3===0,K.R,[K.W]);g.fill((x,y,i,j)=>Math.floor(j/2)%3===1,K.SK,[K.W]);g.rect(1,0,8,1,K.CR);g.fill((x,y)=>x>10.5&&y>13,K.PK,[K.W,K.R,K.SK]);g.fill((x,y)=>x<3.5&&y>17,K.PK,[K.W,K.R,K.SK])});
// 24 sheep
add('구름 양',22,18,(x,y)=>{if(y>14.2&&y<17.6&&[6,9,13,16].some(c=>Math.abs(x-c)<.9))return C.dgy;if(E(x,y,5.4,8.6,3.2,3.4))return d(x,y,4.4,8)<.7||d(x,y,6.6,8)<.7?C.bk:(E(x,y,5.4,10.6,1.4,.7)?C.sm:C.gy);const puffs=[[9,6],[13,5],[17,6.5],[18,10.5],[14,12],[10,12],[8,9.5],[13,8.6]];let r=puffs.reduce((m,[a,b])=>Math.min(m,d(x,y,a,b)),99);if(r<3.6)return r<2?C.wh:C.cr});
// 25 heart cookie
add('하트 쿠키',20,18,(x,y)=>{if(!heart(x,y,10,9.4,8.6))return;if(!heart(x,y,10,9.6,7.2))return C.br;if(!heart(x,y,10,9.8,5.4))return C.be;const s=(Math.floor(x)*3+Math.floor(y)*7)%9;return s===0?C.wh:C.pk});
// 26 starry night
add('별 헤는 밤',22,18,(x,y)=>{if(d(x,y,16,6)<4.2&&d(x,y,17.8,4.8)>3.4)return C.ye;if(star(x,y,5,5,2.8,1.2)||star(x,y,9,13,2.4,1)||star(x,y,17,14,2,.9))return C.cr;if(y>14.8)return y>16.4?C.dg:C.gr;return y<7?C.nv:C.bl});
// 27 pinwheel
add('바람개비',20,20,(x,y)=>{const u=x-10,v=y-10;if(Math.abs(u)>9.4||Math.abs(v)>9.4)return;if(d(x,y,10,10)<1.3)return C.ye;const q=(u>=0?(v>=0?0:3):(v>=0?1:2));const tri=[v>=0&&u>=0&&u>=v,u<0&&v>=0&&v>=-u,u<0&&v<0&&-u>=-v,u>=0&&v<0&&-v>=u][q];if(!tri)return;return[C.re,C.ye,C.bl,C.gr][q]});
// 28 panda face
add('판다 얼굴',20,18,(x,y)=>{if(d(x,y,3.6,4)<2.8||d(x,y,16.4,4)<2.8)return C.bk;if(!E(x,y,10,10,8.6,7.4))return;if(E(x,y,6.6,9.2,2,2.6)||E(x,y,13.4,9.2,2,2.6))return d(x,y,6.9,8.6)<.8||d(x,y,13.1,8.6)<.8?C.wh:C.bk;if(E(x,y,10,13,1.4,.9))return C.bk;if(E(x,y,10,13.6,4.8,3.2))return C.cr;if(d(x,y,4.6,13)<1.8||d(x,y,15.4,13)<1.8)return C.sm;if(y>14.6)return C.cr;return C.wh});
// 29 strawberry cake slice
add('딸기 조각케이크',24,18,(x,y)=>{if(y<3&&[5,10,15].some(c=>d(x,y,c,2)<1.8))return C.re;if(y<3.4||x<1||x>23||x>3+(y-3.4)*-.2+20)return;const L=[C.cr,C.wh,C.pk,C.be,C.wh,C.pk,C.be,C.br];return L[Math.floor((y-3.4)/1.85)]??C.br});
// 30 bow
add('나비 리본',22,16,(x,y)=>{const L=Math.abs(y-8)<(11-x)*.7+1&&x<11,R=Math.abs(y-8)<(x-11)*.7+1&&x>11;if(Math.abs(x-11)<1.8&&Math.abs(y-8)<2.4)return C.bu;if(!(L||R)||x<1||x>21)return;const e=Math.min(Math.abs(x-11),11);const inner=Math.abs(y-8)<(e)*.7-.6&&e>2.6&&e<9.6;if(inner)return d(x,y,x<11?5:17,8)<1.6?C.wh:C.sm;return e>9||Math.abs(y-8)>5.4?C.bu:C.re});
const enc=p=>({n:p.n,w:p.w,h:p.h,d:p.cells.map(c=>c<0?'.':String.fromCharCode(97+c)).join(''),cy:1});
const out=P.map(enc);
console.log('n',out.length);
for(const p of P){const cnt={};let t=0;p.cells.forEach(c=>{if(c>=0){cnt[c]=(cnt[c]||0)+1;t++}});const mx=Math.max(...Object.values(cnt))/t;if(mx>.45)console.log('DOMINANT',p.n,mx.toFixed(2))}
require('fs').writeFileSync(process.argv[2],'// Colour-cycle levels (made with tools/gen-cycle.js): two or three colours start in each other\'s spots.\n// They are levels 106-135: placed right before the first picture file numbered 136 or more (patterns/136-*.png ...), else at the end.\n// cy:1 makes the level generator lean hard on the colour-cycle gimmick.\n(function(){const P=window.CLEEZE_PATTERNS=window.CLEEZE_PATTERNS||[];const at=P.findIndex(p=>p.i>135);P.splice(at<0?P.length:at,0,...'+JSON.stringify(out)+');})();\n');
// ascii previews
const ch='abcdefghijklmnopqrstu';process.argv[3]&&require("fs").writeFileSync(process.argv[3],P.map(p=>p.n+'\n'+Array.from({length:p.h},(_,y)=>p.cells.slice(y*p.w,y*p.w+p.w).map(c=>c<0?'.':ch[c]).join('')).join('\n')).join('\n\n'));
