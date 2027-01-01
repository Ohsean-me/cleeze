/* Cleeze game, part 8c: js/junk.js. 하찮은 뽑기 (user 12-31): once every capsule prize is collected the same machine costs 20 clovers and gives
   useless little things with a one-line message (they just disappear), now and then a fake "legendary", and now and then a snack for the bead friends.
   A snack is kept (cleeze.jk) until it is given: 주러 가기 -> home window -> tap a friend -> they eat it.
   gacha.js asks jkOn() / gaPrice() / jkRoll(); boot.js homeSky() asks jkHere() and calls jkHome(). New prizes added later turn the normal capsule back on by themselves.
   sounds/jk-eat.mp3 = a small animal nibbling (Freesound CC0 382007). */
const JK_COST=20,JK_KEY='cleeze.jk',JK_ODDS=[['junk',72],['snack',20],['fake',8]];
let jkTry=false;try{jkTry=!!window.CLEEZE_FAKE_ADS&&localStorage.getItem('cleeze.jktry')==='1'}catch(e){} /* preview only: act as if everything were collected */
const jkOn=()=>jkTry||!left_().length,gaPrice=()=>jkOn()?JK_COST:COST;
Object.assign(ICC,{jw:'#fffaf2',jg:'#c9ced6',jd:'#8d95a3',jb:'#8fb8e8',jr:'#f0606c',jo:'#ff9d45',jy:'#ffe08a',jt:'#e8c79a',jn:'#9a6236',jv:'#6fbf73',jk:'#5a4650',jc:'#f7ecd6'});
/* art in the icon sticker style (data.js ic()): f fill, s stroke, k dark, l thin line, q blush, h highlight */
const JK_ART={
 sock:[['f','M8 3.6h7.400v8.200c0 1 .5 1.700 1.500 2.300l2.300 1.500c2.400 1.600 1.300 5-1.700 5h-3.300c-1.500 0-2.700-.5-3.700-1.500L8.600 17.200C7.900 16.400 7.700 15.600 7.700 14.600Z','jw'],['f','M7.800 3.200h7.800v3H7.800Z','jr'],['f','M16.400 14.200l2.500 1.500c2.400 1.600 1.300 4.900-1.700 4.900h-1.600c-.8-2.400-.6-4.600.8-6.400Z','jr'],['l','M8 8.600h7.200M8 11h7.200']],
 jelly:[['f','M6.600 8.200C7 5.600 9 4.600 11.600 4.600c1.200 0 2.100.2 3 .6-.7 1.500 0 2.700 1.500 2.900-.5 1.700.5 2.900 2.100 2.700l.6 5.600c.2 2.300-1 3.600-3.200 3.600H8.200c-2.200 0-3.400-1.300-3.200-3.600Z','jv'],['k',ICO(9.200,13,.85)],['k',ICO(13.800,13,.85)],['l','M10.600 15.400q.9-.8 1.800 0'],['h','M7.600 9.200c.4-1.300 1.200-2 2.400-2.400-.6.900-1.300 1.700-2.400 2.400Z']],
 button:[['f',ICO(12,12,8),'jb'],['l','M12 6.400a5.600 5.600 0 1 0 .01 0Z'],['k',ICO(10,10,1.100)],['k',ICO(14,10,1.100)],['k',ICO(10,14,1.100)],['k',ICO(14,14,1.100)],['l','M14 14.400c2 1.400 1.200 4 3.600 5.200 1.600.8 2.600-.2 3-1.200']],
 clip:[['s','M6.400 17.800 13.600 7.200c1.800-2.600 5.400-.4 4 2.400l-1.400 2.800M6.400 17.800c-1.400 2.400 1.600 4 3.200 1.800l4.800-7.200','jg',1.700],['s','M16.200 12.400q1.200 4.200 4.200 5.600','jg',1.700]],
 pencil:[['f','M5.600 13.200 13.400 5.400l5.200 5.200-7.800 7.800Z','jy'],['f','M5.600 13.200l5.200 5.200-7 2Z','jt'],['k','M4.500 17.600l1.900 1.900-2.900 1Z'],['f','M13.400 5.400l1.300-1.300c1.600-1.600 6.600 3.600 5.200 5.200l-1.300 1.300Z','pk'],['l','M8.200 15.800l7.800-7.800']],
 battery:[['f','M9.800 3.200h4.400v2.600H9.800Z','jg'],['f','M7 5.400h10a1 1 0 0 1 1 1v13.200a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6.400a1 1 0 0 1 1-1Z','jd'],['f','M6 15.400h12v4.200a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1Z','jr'],['l','M8.400 9.600l2 1.600M10.400 9.600l-2 1.600M13.600 9.600l2 1.600M15.600 9.600l-2 1.600M10.600 13.600q1.400-1.200 2.800 0']],
 receipt:[['f','M6 3.600l2 1.200 2-1.400 2 1.400 2-1.400 2 1.400 2.200-1-.8 7.600 1 8.400-2.200-1.200-2 1.600-2.200-1.600-2 1.400-2-1.400-2.200 1.200.8-7.800Z','jw'],['l','M8.600 8h6.600M8.600 10.600h4M14.400 10.600h1.200M8.600 13.200h5M15 13.200h.8M8.600 16h7.200'],['l','M6.400 12l2.200 1.200-1.800 1.600']],
 balloon:[['s','M12.400 15c-2 2 2 3.200 0 5.800','jg',.8],['f','M12.200 5.600c4 0 6.400 1.600 6 4.400-.4 2.600-3 2.400-4.400 3.600-.6.600-.9 1.200-1.400 1.200s-1-.6-1.700-1.100C9 12.500 6 12.600 5.800 9.800c-.2-2.600 2.600-4.200 6.400-4.200Z','pk'],['f','M12.300 14l1.700 2.400h-3.200Z','pk'],['l','M9 8.200q1 2 .2 3.600M14.800 7.800q-1 2.200.2 4M12 9q-.4 2.400.2 4']],
 gum:[['f','M4.400 8.800l3-2 9.400 2.400 3-1.200-.8 7.400-3 1.600L6.800 14.600l-3 1Z','jg'],['f','M7.600 8.600l8.800 2.200-.6 4.800-8.800-2.200Z','jv'],['l','M9.400 11l5 1.200M9.200 12.800l3.400.9'],['l','M4.800 9.600l2 4.200M18.800 9.600l-2 5.600']],
 chop:[['s','M6 20 17.600 4.600','jn',2.600],['s','M14.600 8.600 17.600 4.600','jr',2.600],['l','M14 7.600l2 1.600M12.800 9.200l2 1.600']],
 yogurt:[['f','M8.800 5.400h6.400v3.200c0 1.200 1.600 1.600 1.600 3.200 0 1.200-.8 1.500-.8 2.500s.8 1.300.8 2.500v1.800c0 1.200-.8 2-2 2H9.200c-1.200 0-2-.8-2-2v-1.800c0-1.200.8-1.500.8-2.500s-.8-1.300-.8-2.500c0-1.600 1.600-2 1.600-3.200Z','jc'],['f','M8 3.800h8v2.200H8Z','jr'],['l','M8 14.300h8'],['k',ICO(10.200,11.800,.7)],['k',ICO(13.800,11.800,.7)],['l','M11.200 13q.8.600 1.600 0']],
 wrap:[['f','M4.600 6.400Q12 4 19.400 6.400 21 12 19.400 17.600 12 20 4.600 17.600 3 12 4.600 6.400Z','cyl'],['f','M12 7.400c3 0 5 2 5 4.600s-2 4.600-5 4.600-5-2-5-4.600 2-4.600 5-4.600Z','bl'],['l','M8.600 10.400l2.800 1.200-1.400 2.200M15.400 10l-2.200 2 1.600 2.200M11.400 11.600l1.800.4'],['h','M6 8.400c.6-.8 1.400-1.100 2.400-1.200-.8.4-1.500.8-2.400 1.200Z']],
 band:[['s','M8 6.600C12 3.600 19 6 18.600 10.600c-.3 3.400-5 2.400-6 5-.9 2.400-1.700 4-4 3.600C4.400 18.400 3.800 9.800 8 6.600Z','jo',2.200]],
 eraser:[['f','M6.400 9.200c0-1.400 1-2.200 2.600-2.200h6.600c1.900 0 3 1.100 3 3v4.400c0 1.700-1 2.600-2.700 2.600H8.800c-1.700 0-2.700-1-2.700-2.500Z','jw'],['f','M11.600 7h4c1.900 0 3 1.100 3 3v4.400c0 1.700-1 2.600-2.700 2.600h-4.300Z','jb'],['l','M8 9.600l1.600 1M7.600 13.600l1.400-.6'],['k',ICO(4.800,19,.7)],['k',ICO(7.600,20,.5)],['k',ICO(10.400,19.400,.6)]],
 shellegg:[['f','M4.800 11.400l2.200 1.800 2-2.400 2.400 2.600 2.200-2.800 2.200 2.600 3.400-2.200c.4 5.200-3 8.800-7.200 8.800S4.400 16.400 4.800 11.400Z','jc'],['f','M13.600 7.200C15 5 17.600 4 19.200 5.200c1.400 1.100 1 3.200-.2 4.600l-1.800-.8-1 1.200-1-1.900Z','jc'],['h','M7 15.600c.4 1.300 1.200 2.100 2.200 2.700-1.300-.2-2.200-1.200-2.200-2.700Z']],
 leaf:[['f','M18.800 4.400C19.600 11 17.200 17 9.600 17c-3.200 0-4.600-2-4.200-4.800C6 7.400 11.400 5 18.800 4.400Z','jo'],['s','M9 14.600 4.800 20','jn',1.200],['l','M16.600 6.800Q12 10.400 8.600 15M12 11l-.4-3M10.400 13l3.600.2M14 9l2.400.4']],
 stone:[['f','M4 16c-.4-3.600 2-5.200 3.600-7.400C9.200 6.400 12 6 14.600 7.400c2.200 1.200 2.800 3 4.200 5 1.400 2.100 1.400 4.400-.6 5.400-2.600 1.300-8.800 1.400-11.600.8C5 18.200 4.200 17.400 4 16Z','jd'],['l','M9 11l1.600-1M15.200 12.400l1.400 1.200M8 15.600l1.200.4M13 16.200l1.600-.2'],['h','M8.200 9.800c.6-1 1.500-1.500 2.600-1.600-.8.500-1.600 1-2.600 1.600Z']],
 key:[['s','M10.600 13.400 19 5M16 8l2.400 2.400M13.800 10.200l1.800 1.800','jy',2],['f','M7.800 11.800a4.400 4.400 0 1 1-.01 0ZM7.800 14.600a1.600 1.600 0 1 0 .01 0Z','jy']],
 ice:[['f','M3.600 18c0-1.900 3.600-2.600 8.400-2.600s8.600.8 8.600 2.600-3.800 2.600-8.600 2.600S3.600 19.900 3.600 18Z','bl'],['f','M8 9.400c0-1.400.9-2 2.200-2h3.800c1.400 0 2.200.7 2.200 2l.6 7.200c0 1-1.600 1.600-4.700 1.600s-4.700-.6-4.700-1.600Z','cyl'],['k',ICO(10.400,12.600,.75)],['k',ICO(13.900,12.600,.75)],['l','M11.200 14.800q.9-.8 1.900 0'],['h','M9.200 9.800c.4-.8 1-1.100 1.900-1.200-.6.400-1.200.8-1.900 1.200Z']],
 stick:[['s','M8 20 15.400 7.600','jw',2],['f','M14.200 8.800c-1-1.600-.2-3.400 1.400-3.800 1.800-.4 3 1.200 2.400 2.600-.6 1.400-2.200 2.200-3.800 1.200Z','pk'],['h','M15.200 6.600c.3-.5.700-.7 1.200-.7-.4.200-.8.4-1.200.7Z']],
 bung:[['f','M4 8.400l5.400 1.800c2-1.600 5-2 7.200-1.200l1 1.500-1.400 1 1.800 1.200-1.800 1.200 1 1.600c-2.600 1.500-5.600 1.300-7.800-.300L4 17.400c-.8.200-1.200-.5-.8-1.200l1.800-3.300-1.800-3.300c-.4-.8.100-1.500.8-1.200Z','jt'],['f','M16.600 9l1 1.500-1.400 1 1.800 1.200-1.800 1.200 1 1.600c-1-.8-1.700-1.800-1.700-3s.4-2.600 1.100-3.500Z','cr'],['l','M10.600 11q-1 1.700 0 3.600M13 10.600q-1.100 2 0 4.300M5.400 10.400l2 1M5.400 15.400l2-1']],
 straw:[['f','M3.800 15.600 17 5.400c1.200-.8 2.600.8 1.600 1.800L15.400 9l1 1.200-2.200.6.6 1.400-2.200.4.400 1.500-2.200.2.200 1.600-2.400-.2-2.600 2.200c-1.400 1.200-3.400-1.200-2.200-2.300Z','jw'],['l','M7.600 14.800l1.400 1M10 12.800l1.600 1.200M12.400 11l1.600 1M14.800 9l1 .8']],
 nail:[['s','M7.400 6.600C10.400 9 9 12.400 11.600 14.400c2 1.600 4.600.8 6.800 4','jd',2],['f','M5.200 8.200l3.600-4 1.600 1.400-3.600 4Z','jd']],
 cola:[['f','M6.800 6h10.400l-1.400 13.400c-.1.800-.7 1.200-1.500 1.200H9.700c-.8 0-1.400-.4-1.500-1.200Z','cyl'],['f','M7.400 10.600h9.200l-.9 8.600c-.1.600-.6 1-1.200 1h-5c-.6 0-1.100-.4-1.200-1Z','cr'],['s','M13 10.400l1.600-7 2.400-.6','jr',1.300],['k',ICO(10.400,14.400,.7)],['k',ICO(13.600,14.400,.7)],['l','M11 17q1-.9 2 0']],
 dust:[['f','M12 8.600c1.200-1 2.700-.6 3 .7 1.500-.1 2.300 1.300 1.600 2.500 1.200.8 1 2.500-.4 3 .1 1.500-1.400 2.200-2.600 1.500-.8 1.200-2.500 1.200-3.200 0-1.300.6-2.700-.2-2.600-1.600-1.400-.4-1.700-2.100-.5-3-.6-1.300.3-2.600 1.700-2.400.3-1.300 1.900-1.700 3-.7Z','gr'],['k',ICO(10.400,12.300,.7)],['k',ICO(13.600,12.300,.7)],['q',ICO(9.200,13.800,.8)],['q',ICO(14.800,13.800,.8)],['l','M11.300 14q.7.500 1.400 0']],
 hair:[['f','M4.600 6.200Q12 5 19.400 6.200 20 12 19.400 18 12 19.200 4.600 18 4 12 4.600 6.200Z','jw'],['l','M6.800 15.800C8 10.400 11.800 7.600 13.600 9.600c1.800 2.200-2 4.600-3 2.800-1-2 3-4.200 6.800-3.600']],
 empty:[['f','M4.400 13.400a7.600 7.600 0 0 0 15.200 0Z','jw'],['f','M6.200 10.400C5.400 6.400 9 2.800 13 3.200c3.800.4 6.200 3.400 6 6.400Z','cyl'],['l','M9.600 16.600q2.400 1.600 4.800 0'],['h','M8.600 7.600c.6-1.300 1.500-2 2.800-2.400-.8.900-1.700 1.700-2.800 2.400Z']],
 rice:[['f','M12.600 6.400c2.600.6 4 3.200 3.200 6.400-.8 3.300-3 5.200-5.200 4.700C8.200 17 7.200 14.200 8 11.200c.8-3.200 2.600-5.300 4.600-4.800Z','jw'],['k',ICO(10.600,12,.65)],['k',ICO(13.400,12.600,.65)],['l','M11.200 13.900q.6.500 1.200.2']],
 berry:[['f','M12 20.800C7.600 19 4.600 14.600 5.200 10.600 5.700 7.600 9 6.400 12 7.800c3-1.400 6.300-.2 6.800 2.800.6 4-2.400 8.400-6.800 10.200Z','jr'],['f','M12 8.800C10 10 7.800 9.600 6.800 7.800c1.800-.2 2.800-1 3.200-2 .8-.4 1.300-1.200 1.600-2.600h1c.2 1.400.7 2.200 1.500 2.600.4 1 1.400 1.800 3.200 2-1 1.800-3.300 2.200-5.300 1Z','jv'],['h',ICO(9,12.600,.6)],['h',ICO(12.200,13.200,.6)],['h',ICO(15.200,12.400,.6)],['h',ICO(10.600,16,.6)],['h',ICO(13.800,16,.6)]],
 cookie:[['f',ICO(12,12,8),'jt'],['k',ICO(9,9,1.300)],['k',ICO(14.600,8.400,1)],['k',ICO(15.400,13.600,1.400)],['k',ICO(10.400,15.200,1.200)],['k',ICO(7.200,12.800,.7)],['k',ICO(12.200,11.600,.8)],['h','M6.400 9.600c.6-1.600 1.700-2.600 3-3.200-.8 1.100-1.800 2.200-3 3.200Z']],
 carrot:[['s','M15.600 8.400 18 4M16 8.600l4-2.200M15.400 8l.2-4.200','jv',1.800],['f','M17.400 6.800c2 2 1 4-1 6.200-3 3.200-7.200 6-11 7.400-.8.300-1.400-.3-1.100-1.100C5.800 15.400 8.400 11 11.400 8c2.200-2.200 4-3.200 6-1.200Z','jo'],['l','M12 9.400l2 1.600M9 13l2.200 1.600M13.800 13.200l1.200 1M7.400 16l1.400 1'],['h','M12.400 8.800c.7-.8 1.500-1.200 2.400-1.200-.7.500-1.500.9-2.400 1.200Z']],
 cheese:[['f','M3.800 11.600 15.400 5c2.800.8 4.600 3 4.800 6.400v6.200c0 .8-.4 1.200-1.200 1.200H5c-.8 0-1.200-.4-1.200-1.200Z','jy'],['l','M4 11.800h16'],['f',ICO(8.400,15.400,1.500),'jo'],['f',ICO(14.800,14.800,1.100),'jo'],['f',ICO(14,8.800,1),'jo']],
 corn:[['f','M12 3.400c3 0 4.400 3.600 4.400 7.800S14.800 19 12 19s-4.400-3.600-4.400-7.800S9 3.400 12 3.400Z','jy'],['l','M9.400 5.800v10M12 4v13M14.600 5.800v10M8 8.400h8M7.800 11.200h8.400M8 14h8'],['f','M12 21C7.600 21 5 17.600 5.200 11.400c3.200 1 6 4.400 6.800 9.600Z','jv'],['f','M12 21c4.400 0 7-3.400 6.800-9.600-3.200 1-6 4.400-6.800 9.600Z','jv']]};
for(const k in JK_ART)ICONS['jk_'+k]=JK_ART[k];
/* same drawing as the icons, a little larger in its box, with a roomier filter area so thin things (chopstick, nail) aren't cut off at the edge */
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="jkwob" filterUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="1" seed="7"/><feDisplacementMap in="SourceGraphic" scale=".9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
const jkArt=k=>ic('jk_'+k).replaceAll('url(#icwob)','url(#jkwob)').replace(/viewBox="[^"]*"/,'viewBox="-.5 -.5 25 25"');
/* [art, name, one-line message] */
const JK_JUNK=[
 ['sock','양말 한 짝','나머지 한 짝은 세탁기만 알아'],['jelly','먹다 남은 젤리','어제의 내가 남겨 뒀어'],['button','주인 없는 단추','누군가의 셔츠가 허전하겠다'],
 ['clip','휘어진 클립','종이는 못 집어도 마음은 집어'],['pencil','몽당연필','아직 세 글자는 더 쓸 수 있어'],['battery','다 쓴 건전지','월요일의 나랑 똑같네'],
 ['receipt','구겨진 영수증','클로버 20개, 환불은 안 돼'],['balloon','바람 빠진 풍선','피슈우우…'],['gum','껌 종이','껌은 누가 먹었을까'],
 ['chop','젓가락 한 짝','꼬치인 척하면 쓸 만해'],['yogurt','빈 요구르트병','한 방울도 안 남았어'],['wrap','뽁뽁이 한 칸','아쉽게도 이미 터졌어'],
 ['band','늘어난 고무줄','어디 쓸지는 나중에 생각하자'],['eraser','닳은 지우개','실수를 참 많이도 지웠다'],['shellegg','달걀 껍데기','안에 있던 애는 외출 중'],
 ['leaf','낙엽 한 장','가을이 깜빡 두고 갔대'],['stone','평범한 돌멩이','아무리 봐도 그냥 돌이야'],['key','어디 건지 모를 열쇠','맞는 문을 찾으면 알려 줘'],
 ['ice','녹아 버린 얼음','조금만 일찍 열지 그랬어'],['stick','사탕 막대','달콤한 건 추억 속에 있어'],['bung','붕어빵 꼬리','팥은 머리 쪽에 다 있었대'],
 ['straw','빨대 껍질','후 불면 멀리 날아가'],['nail','구부러진 못','박히기 직전에 딴생각했대'],['cola','김빠진 콜라','톡 쏘던 시절도 있었지']];
const JK_FAKE=[['dust','먼지 한 톨','이렇게 번쩍였는데 먼지야'],['hair','머리카락 한 올','누구 건지는 묻지 말자'],['empty','빈 캡슐','캡슐 안에 캡슐, 그 안엔 아무것도'],['rice','쌀 한 톨','전설의 쌀은 아니고 그냥 쌀']];
/* fav = the friend who loves it most */
const JK_SNACK=[['berry','딸기','새콤달콤, 누구나 좋아해'],['cookie','쿠키','바삭한 소리가 날 거야'],['carrot','당근','솜토가 귀를 쫑긋했어','bunny'],['cheese','치즈','찍콩이 벌써 냄새 맡았어','mouse'],['corn','옥수수','삐약이가 콩콩 뛰고 있어','chick']];
const jkSt=(()=>{try{const o=JSON.parse(localStorage.getItem(JK_KEY));if(o&&Array.isArray(o.sn))return{sn:o.sn.filter(k=>JK_SNACK.some(s=>s[0]===k)),r:Array.isArray(o.r)?o.r:[]}}catch(e){}return{sn:[],r:[]}})();
const jkSave=()=>{try{localStorage.setItem(JK_KEY,JSON.stringify(jkSt))}catch(e){}};
/* roll the kind, then an item that hasn't come out lately. A snack is put away right here, so closing the app never loses it */
function jkRoll(){let r=Math.random()*100,kind='junk';for(const[k,w]of JK_ODDS){if(r<w){kind=k;break}r-=w}
  const L=kind==='junk'?JK_JUNK:kind==='fake'?JK_FAKE:JK_SNACK,F=L.filter(x=>!jkSt.r.slice(0,L.length>12?12:2+(L.length>4)).includes(x[0])),x=pick(F.length?F:L);
  jkSt.r=[x[0],...jkSt.r.filter(k=>k!==x[0])].slice(0,30);if(kind==='snack')jkSt.sn.push(x[0]);jkSave();
  return{k:'jk:'+x[0],n:x[1],msg:x[2],jk:kind,art:x[0],t:'junk',tier:kind==='junk'?'nor':kind==='snack'?'rare':'leg',tn:kind==='junk'?'하찮음':kind==='snack'?'간식':0,label:kind==='snack'?'비즈 친구 간식':'하찮은 물건'}}
/* the machine's title, odds and price for the mode it is in */
const JK_CARD={h:document.querySelector('#gaOv h2'),o:document.querySelector('#gaOv .gaOdds')};JK_CARD.t0=JK_CARD.h.textContent;JK_CARD.o0=JK_CARD.o.innerHTML;let jkWas=null;
const jkGrey=()=>document.documentElement.toggleAttribute('data-junk',jkOn()); /* grey machine, here and on the home screen (user 12-31) */
function jkDress(){const on=jkOn();jkGrey();$('gaCost').textContent='🍀'+gaPrice();$('gaKnob').setAttribute('aria-label',`손잡이 돌리기 (클로버 ${gaPrice()}개)`);
  if(on!==jkWas){jkWas=on;JK_CARD.h.textContent=on?'하찮은 뽑기':JK_CARD.t0;JK_CARD.o.innerHTML=on?JK_ODDS.map(([k,w])=>`<i class="grd ${{junk:'no',snack:'ra',fake:'lg'}[k]}">${{junk:'하찮은 것',snack:'간식',fake:'전설…?'}[k]} ${w}%</i>`).join(''):JK_CARD.o0}
  if(on&&!ga)gaHint('다 모았으니까 이제 하찮은 것만 나와!',true)}
/* the result card's button and hint */
function jkCard(p){const b=$('gaUse');b.hidden=false;b.textContent=p.jk==='snack'?'주러 가기':'한 번 더';b.onclick=()=>{if(p.jk==='snack'){SFX.ui();$('gaOv').hidden=true;gaReset();if($('startOv').hidden)showStart();jkFeed(true)}else{ga=null;ac();pull()}};
  if(p.jk==='fake')gaLater(()=>gaHint('…어? 이게 전설이라고?',false),1100);else gaHint(p.jk==='snack'?'오, 간식이다!':pick(['음… 그렇구나','쓸데는 없어!','고이 보내 주자','이걸 왜 넣어 놨지']),false)}
/* ---------- home window: snacks waiting, and feeding ---------- */
const jkHere=id=>jkTry||owned.includes('fr:'+id);
const jkBtn=document.createElement('button'),jkBar=document.createElement('div');let jkOnFeed=false,jkBusy=false;
jkBtn.id='jkBtn';jkBtn.hidden=true;jkBar.id='jkBar';jkBar.hidden=true;$('sWinBox').append(jkBtn);$('sGo').after(jkBar); /* next to #sGo, never inside it: #sGo is hidden while feeding (bug 01-01: the bar vanished with it since v1.0.75) */
jkBtn.onclick=()=>{ac();SFX.ui();jkFeed(true)};
function jkHome(){jkGrey();jkOnFeed=false;jkBusy=false;jkShow()}
function jkShow(){const n=jkSt.sn.length,fr=!!$('sFriends').firstChild,on=jkOnFeed&&n>0&&fr;$('startOv').classList.toggle('jkOn',on);jkBtn.hidden=on||!n||!fr;jkBar.hidden=!on;
  if(!jkBtn.hidden){jkBtn.innerHTML=jkArt(jkSt.sn[0])+(n>1?`<b>${n}</b>`:'');jkBtn.setAttribute('aria-label',`간식 주기 (${n}개)`)}
  if(on){const s=JK_SNACK.find(x=>x[0]===jkSt.sn[0]);jkBar.innerHTML=`<span class="jkS">${jkArt(s[0])}</span><span class="jkT"><b>${s[1]}</b><small>줄 친구를 눌러봐</small></span><button>나중에</button>`;jkBar.lastChild.onclick=()=>{SFX.ui();jkFeed(false)}}}
function jkFeed(on){jkOnFeed=on;if(on){if(jkTry)homeSkyFriends();jkSnd(0)}jkShow()}
function homeSkyFriends(){if($('sFriends').childElementCount<FR_IDS.length){homeSky();jkOnFeed=true}}
const JK_SAY=['냠냠, 맛있다!','또 먹고 싶어','배가 통통해졌어','고마워!'],JK_FAV={chick:'삐약! 옥수수 최고!',bunny:'아삭아삭, 당근 최고!',mouse:'찍! 치즈다 치즈!'};
/* v 0 = only load it, so the first bite isn't late */
function jkSnd(v){if(muted&&v)return;const c=ac();if(c)ftSmp(c,master,'jk-eat',v?VS*LOUD['jk-eat']:0)}
LOUD['jk-eat']=.09; /* as loud as the cookie crack */
$('sFriends').addEventListener('pointerdown',e=>{if(!jkOnFeed)return;const f=e.target.closest('.f2');if(!f)return;e.stopPropagation();e.preventDefault();if(!jkBusy)jkEat(f)},true);
function jkEat(f){ac();jkBusy=true;const k=jkSt.sn.shift(),s=JK_SNACK.find(x=>x[0]===k),id=f.dataset.id,fav=s[3]===id,box=$('sWinBox'),B=box.getBoundingClientRect(),F=f.getBoundingClientRect(),from=jkBar.querySelector('.jkS').getBoundingClientRect();jkSave();
  const w=Math.max(30,F.width*.52),x=F.left-B.left+F.width/2,y=F.top-B.top+F.height*.66,d=document.createElement('span');d.className='jkFly';d.innerHTML=jkArt(k);d.style.cssText=`left:${x-w/2}px;top:${y-w/2}px;width:${w}px;height:${w}px`;box.append(d);jkBar.querySelector('.jkS').style.visibility='hidden';jkBar.querySelector('small').textContent='냠냠냠…';jkBar.lastChild.style.visibility='hidden';
  const dx=from.left+from.width/2-B.left-x,dy=from.top+from.height/2-B.top-y,live=()=>f.isConnected&&jkBusy;SFX.lift(1);
  d.animate([{transform:`translate(${dx}px,${dy}px) scale(1.2)`},{transform:`translate(${dx*.45}px,${dy*.4-46}px) scale(1.25) rotate(-14deg)`,offset:.55},{transform:'none'}],{duration:480,easing:'cubic-bezier(.4,0,.4,1)'});
  setTimeout(()=>{if(!live())return d.remove();jkSnd(1);f.classList.add('munch');
    [0,300,620].forEach((t,i)=>setTimeout(()=>{if(!live())return;d.dataset.b=i+1;for(let j=0;j<4;j++){const c=document.createElement('i');c.className='jkCr';c.style.cssText=`left:${x}px;top:${y}px`;box.append(c);c.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${(Math.random()*44-22)|0}px,${14+Math.random()*16|0}px)`,opacity:0}],{duration:480,easing:'ease-in',fill:'forwards'}).onfinish=()=>c.remove()}},t));
    setTimeout(()=>{d.remove();f.classList.remove('munch');if(!live())return;f.classList.add('hop');SFX.fr_boing(0);setTimeout(()=>f.classList.remove('hop'),640);
      const b=document.createElement('span');b.className='jkSay';b.textContent=fav?JK_FAV[id]:pick(JK_SAY);box.append(b);const bw=b.offsetWidth;b.style.left=Math.max(4,Math.min(B.width-bw-4,x-bw/2))+'px';b.style.top=(F.top-B.top-30)+'px';
      for(let j=0;j<(fav?7:3);j++){const h=document.createElement('i');h.className='jkHt';h.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20C5 15 3 11.500 3 8.500a4.500 4.500 0 0 1 9-1.500 4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500Z" fill="#ff7fa6" stroke="#fff" stroke-width="2"/></svg>';h.style.cssText=`left:${x-9}px;top:${y-30}px`;box.append(h);const a=(j-(fav?3:1))*(fav?16:24);h.animate([{transform:'translate(0,0) scale(.2)',opacity:0},{transform:`translate(${a*.6}px,-24px) scale(1)`,opacity:1,offset:.35},{transform:`translate(${a}px,${-58-Math.random()*22|0}px) scale(.8)`,opacity:0}],{duration:1100,delay:j*70,easing:'ease-out',fill:'both'}).onfinish=()=>h.remove()}
      setTimeout(()=>{b.remove();if(!live())return;jkBusy=false;if(!jkSt.sn.length)jkOnFeed=false;jkShow()},1500)},1000)},480)}
$('gaClose').addEventListener('click',()=>{if(!$('startOv').hidden)jkHome()});
/* preview page only: try it without having collected everything */
if(window.CLEEZE_FAKE_ADS){const b=document.createElement('button');b.id='jkTest';b.style.cssText='display:block;margin:10px auto 0;font-size:14px';const t=()=>b.textContent=jkTry?'미리보기: 원래 뽑기로':'미리보기: 다 모은 상태로 해보기';t();$('gaClose').parentNode.after(b);
  b.onclick=()=>{SFX.ui();jkTry=!jkTry;try{localStorage.setItem('cleeze.jktry',jkTry?'1':'0')}catch(e){}t();if(jkTry&&gems<200){gems=200;save();toast('미리보기라 클로버 200개로 채웠어')}gaReset();homeSky()}}
