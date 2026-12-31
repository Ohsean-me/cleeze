# Cleeze

귀염뽀짝 비즈 컬러링 게임.

- 안드로이드 설치 파일: [Cleeze.apk 받기](https://github.com/Ohsean-me/cleeze/releases/latest/download/Cleeze.apk)
- 게임 소스: `www/index.html`(화면 뼈대) + `www/css/game.css` + `www/js/*.js`. 빌드 과정 없이 그대로 실행됨.
  js 파일들은 index.html에 적힌 순서대로 실행되고 서로의 변수·함수를 그대로 씀(한 파일이던 걸 나눈 것):
  `data`(색·도안·사진 변환) → `level`(시작 배치 섞기) → `sound`(효과음) → `state`(저장·저장 코드) → `sound-special`(특수비즈 소리)
  → `draw`(판·비즈 그리기) → `ads`(광고 자리, 진짜 광고는 아직 연결 안 됨) → `play`(선반·날아가기·누르기·완성) → `friends`(비즈 친구 그림) → `gacha`(클로버·뽑기) → `junk`(다 모은 뒤 하찮은 뽑기·비즈 친구 간식) → `menu`(설정창 탭·미리보기 그림·위치 기억) → `screens`(컬렉션·메뉴·비즈 고르기) → `worldmap`(랜드마크 세계지도) → `extras`(애교 심사·앱 설치) → `boot`(시작 화면).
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
- 랜드마크 도안은 `www/landmarks.js`에 이름·나라·경도/위도를 적으면 세계지도에 뜸. 이미 있던 번호에 새로 넣거나 다시 그린 랜드마크는 `v`를 지금 제일 큰 값보다 1 크게(옛 저장에서 그 번호가 안 깬 도안으로 돌아감).
- 새 도안을 넣거나 바꾼 뒤 `node tools/check-subjects.mjs`로 소재가 겹치지 않는지 확인(띄어쓰기·표기만 다른 이름, 뜻이 같은 이름, 거의 같은 그림까지 찾음, 빌드 때도 돌아감). 진짜 다른 소재면 `patterns/subjects-ok.txt`에 "이름|이름"으로 적기.
- 클래스 번호로 다시 그린 도안은 `tools/redraw/*.js`에 있음(랜드마크는 a-landmarks.js). `node tools/gen-redraw.js` → build-patterns → check-subjects → build-deals 순서. gen-2000·gen-pastel·gen-cycle을 다시 돌리면 이것도 꼭 다시 돌릴 것.
- 랜드마크·문화재는 100~150판마다 하나, 40칸 가까이 크게.
- `patterns/secret/` 폴더의 그림은 레벨이 아니라 뽑기에서 나오는 비밀 도안이 됨.
- GitHub에서 파일을 올리면(Add file → Upload files) 자동으로 새 APK가 빌드됨.

## 일일도전 (12-31)

- 2027-01-01부터 하루 하나, 365일. 홈 뽑기 왼쪽 달력. 처음 깨면 클로버 20, 지난 날짜도 가능(`DL_PAST`), 앞날은 잠김.
- 그림 `tools/daily/*.js` → `node tools/gen-daily.mjs` → `www/daily.js` (날짜, 문구, 시작 배치). 날짜를 정해 둔 도안은 `PIN`.
- 클래스 도안을 새로 넣거나 바꾸면 `gen-daily.mjs`도 돌려 볼 것: 이름·그림이 일일도전과 겹치면 실패함. 출시한 뒤에는 순서가 바뀌면 깬 날짜와 그림이 어긋나니 도안 추가·삭제 대신 같은 자리에서 고칠 것.
- 화면 `www/js/daily.js`. 깬 날은 `cleeze.daily`에 저장, 저장 코드에도 들어감.
