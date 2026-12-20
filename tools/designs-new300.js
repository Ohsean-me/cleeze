// 12-20 새 도안 300개 (사용자: "A 소품 40% · B 무늬 배경 30% · D 캐릭터 20% · C 큰 장면 10%, 파스텔도 넣고, 한 알짜리 무늬는 빼").
// All four style files in one list. PASTEL = the 50 played with the macaron pastel colours (tools/gen-pastel.js picks them up).
const L = [];
const add = (style, s) => require(s)((name, w, h, f, bg) => L.push({ style, name, w, h, f, bg }));
add('A', './designs5a'); add('B', './designs5b'); add('D', './designs5d'); add('C', './designs5c');
const PASTEL = new Set([
  '원피스', '데이지', '수국', '파르페', '슈크림', '크레페', '카스텔라', '딸랑이', '손수건', '슬리퍼', '가습기', '요구르트', '경단', '초코 소라빵', '레모네이드', '나팔꽃', '풍선껌', '양말 인형', '유리병 편지', '거품 목욕',
  '젤리곰', '샹들리에', '인형의 집', '목련', '진달래', '매화', '브로치', '목걸이', '리치', '라즈베리', '꽃 화관', '유리구두', '카네이션', '티백', '거울 화장대',
  '친칠라 발레리나', '양 뜨개질', '우파루파 수영', '구름 간호사', '슬로로리스 잠꾸러기', '벌새 요정', '코뿔새 피에로', '두루미 무용수', '뱁새 우산', '별 요정 망토',
  '라벤더 들판', '꽃 피는 온실', '카페 창가', '등불 축제', '비 갠 무지개 다리']);
const SCALE = { A: 1.2, B: 1, D: 1, C: 1 };
module.exports = { L, PASTEL, SCALE };
