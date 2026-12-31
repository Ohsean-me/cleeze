// Landmark classes shown on the world map (class collection → 랜드마크 세계지도).
// n = picture name, exactly as in patterns/ (the game finds the class number by this name)   at = country and city   lon/lat = place on the map (east/north +)
// v = 1: new, moved or redrawn in the 12-31 update. Saves from before it get this class back as not finished yet. 0: same number and picture as v1.0.72.
//     For a later update use 2, 3 ... (always one more than the highest so far).
// bg (optional) = background colour letters (as in patterns.js "d") left out of the silhouette
window.CLEEZE_LANDMARKS=[
  {n:'첨성대',at:'한국 경주',lon:129.22,lat:35.83,v:1},
  {n:'에펠탑',at:'프랑스 파리',lon:2.29,lat:48.86,v:1},
  {n:'스핑크스',at:'이집트 기자',lon:31.14,lat:29.98,v:1},
  {n:'도리이',at:'일본 히로시마',lon:132.32,lat:34.30,v:1},
  {n:'자유의 여신상',at:'미국 뉴욕',lon:-74.04,lat:40.69,v:1},
  {n:'피사의 사탑',at:'이탈리아 피사',lon:10.40,lat:43.72,v:1},
  {n:'타지마할',at:'인도 아그라',lon:78.04,lat:27.17,v:1},
  {n:'모아이 석상',at:'칠레 이스터섬',lon:-109.35,lat:-27.12,v:1},
  {n:'숭례문',at:'한국 서울',lon:126.98,lat:37.56,v:1},
  {n:'오페라하우스',at:'호주 시드니',lon:151.21,lat:-33.86,v:1},
  {n:'치첸이트사',at:'멕시코 유카탄',lon:-88.57,lat:20.68,v:1},
  {n:'시계탑 빅벤',at:'영국 런던',lon:-0.12,lat:51.50,v:1},
  {n:'만리장성',at:'중국 베이징',lon:116.57,lat:40.43,v:1},
  {n:'예수상',at:'브라질 리우',lon:-43.21,lat:-22.95,v:1},
  {n:'앙코르와트',at:'캄보디아 시엠레아프',lon:103.87,lat:13.41,v:1},
  {n:'금문교',at:'미국 샌프란시스코',lon:-122.48,lat:37.82,v:1},
  {n:'돌하르방',at:'한국 제주',lon:126.55,lat:33.40,v:1},
  {n:'양파 지붕 성당',at:'러시아 모스크바',lon:37.62,lat:55.75,v:1}
];
