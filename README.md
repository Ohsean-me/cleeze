# Cleeze

귀염뽀짝 비즈 컬러링 게임.

- 안드로이드 설치 파일: [Cleeze.apk 받기](https://github.com/Ohsean-me/cleeze/releases/latest/download/Cleeze.apk)
- 게임 소스: `www/index.html`
- `main`에 push하면 GitHub Actions가 APK를 새로 빌드해서 Releases에 올림.

## 도안 추가하기
- `patterns/` 폴더에 PNG 이미지를 넣으면 레벨 도안이 됨. 1픽셀 = 비즈 1알, 투명한 부분 = 빈 공간(네모 아닌 모양 가능).
- 색은 게임의 비즈 색 21개 중 가장 가까운 색으로 맞춰짐. 40칸보다 크면 자동으로 줄임.
- 파일 이름 순서대로 레벨이 됨. 앞 번호는 순서용이고 뒤가 레벨 이름: `066-곰인형.png` → "곰인형".
- 한 색이 전체의 절반을 넘으면 "시작할 때 모든 비즈가 제자리 아님"이 불가능하니, 한 색은 45% 아래로.
- 레벨 96~125는 `www/patterns-cycle.js`의 색 순환 도안(2~3색이 서로 자리를 돌려 뭉쳐 시작). `node tools/gen-cycle.js www/patterns-cycle.js`로 다시 만듦. 새 PNG 도안은 이 앞(레벨 95 뒤)에 끼어듦.
- `patterns/secret/` 폴더의 그림은 레벨이 아니라 뽑기에서 나오는 비밀 도안이 됨.
- GitHub에서 파일을 올리면(Add file → Upload files) 자동으로 새 APK가 빌드됨.
