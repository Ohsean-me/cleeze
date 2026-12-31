# Cleeze

귀염뽀짝 비즈 컬러링 게임.

- 안드로이드 설치 파일: [Cleeze.apk 받기](https://github.com/Ohsean-me/cleeze/releases/latest/download/Cleeze.apk)
- 게임 소스: `www/index.html`(화면 뼈대) + `www/css/game.css` + `www/js/*.js`. 빌드 과정 없이 그대로 실행됨.
  js 파일들은 index.html에 적힌 순서대로 실행되고 서로의 변수·함수를 그대로 씀(한 파일이던 걸 나눈 것):
  `data`(색·도안·사진 변환) → `level`(시작 배치 섞기) → `sound`(효과음) → `state`(저장·저장 코드) → `sound-special`(특수비즈 소리)
  → `draw`(판·비즈 그리기) → `ads`(광고 자리, 진짜 광고는 아직 연결 안 됨) → `play`(선반·날아가기·누르기·완성) → `friends`(비즈 친구 그림) → `gacha`(클로버·뽑기) → `junk`(다 모은 뒤 하찮은 뽑기·비즈 친구 간식) → `menu`(설정창 탭·미리보기 그림·위치 기억) → `screens`(컬렉션·메뉴·비즈 고르기) → `extras`(애교 심사·앱 설치) → `boot`(시작 화면).
  새 전역 이름은 다른 파일과 겹치면 안 됨. 파일 로딩 중에 바로 실행되는 코드는 앞 파일에 있는 것만 부를 수 있음.
- `main`에 push하면 GitHub Actions가 APK를 새로 빌드해서 Releases에 올림.

## 도안 추가하기
- 시작 배치 "사진 규칙"(12-31): 전체 판의 70%(10판마다 7판, 목록 `patterns/photo-rule.txt`)는 그림 칸 모양대로 비즈가 통째로 뭉쳐서 시작함.
  ① 한 색 칸 = 다른 색 비즈 한 덩어리 ② 배경처럼 너무 큰 칸만 큼직하게 나눔 ③ 덩어리는 색당 1~2개 ④ 눈·점 같은 1~2칸은 둘레 색에 묻힘 ⑤ 제자리·혼자 있는 비즈 없음.
  만드는 코드 `tools/photo-deal.mjs`, 적용은 `tools/build-deals.mjs`(새 도안도 70%가 될 때까지 자동). 나머지 30%(테두리 있는 어려운 판 포함)는 옛 섞기 그대로.
- `patterns/` 폴더에 PNG 이미지를 넣으면 레벨 도안이 됨. 1픽셀 = 비즈 1알, 투명한 부분 = 빈 공간(네모 아닌 모양 가능).
- 색은 게임의 비즈 색 21개 중 가장 가까운 색으로 맞춰짐. 40칸보다 크면 자동으로 줄임.
- 파일 이름 순서대로 레벨이 됨. 앞 번호는 순서용이고 뒤가 레벨 이름: `066-곰인형.png` → "곰인형".
- 한 색이 전체의 절반을 넘으면 "시작할 때 모든 비즈가 제자리 아님"이 불가능하니, 한 색은 45% 아래로.
- 레벨 96~125는 `www/patterns-cycle.js`의 색 순환 도안(2~3색이 서로 자리를 돌려 뭉쳐 시작). `node tools/gen-cycle.js www/patterns-cycle.js`로 다시 만듦. 새 PNG 도안은 이 앞(레벨 95 뒤)에 끼어듦.
- `patterns/secret/` 폴더의 그림은 레벨이 아니라 뽑기에서 나오는 비밀 도안이 됨.
- GitHub에서 파일을 올리면(Add file → Upload files) 자동으로 새 APK가 빌드됨.
