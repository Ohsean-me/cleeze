// 겹치는 소재 검사: 도안을 넣거나 바꾼 뒤 실행. node tools/check-subjects.mjs
// 이름이 같은 것뿐 아니라 띄어쓰기·표기만 다른 이름, 뜻이 같은 이름, 거의 똑같이 생긴 그림까지 찾고 하나라도 있으면 실패한다.
// 진짜로 다른 소재인데 걸리면 patterns/subjects-ok.txt 에 "이름|이름"으로 한 줄 적기.
import fs from 'node:fs';
const ctx = {};
for (const f of ['patterns.js', 'patterns-cycle.js', 'patterns-pastel.js']) new Function('window', fs.readFileSync(new URL('../www/' + f, import.meta.url), 'utf8'))(ctx);
const P = ctx.CLEEZE_PATTERNS.map((p, i) => ({ ...p, cls: i + 1 }));
const okFile = new URL('../patterns/subjects-ok.txt', import.meta.url);
const OK = new Set(fs.existsSync(okFile) ? fs.readFileSync(okFile, 'utf8').split('\n').filter(l => l.includes('|') && !l.startsWith('#')).map(l => l.trim().split('|').map(s => s.trim()).sort().join('|')) : []);
// 뜻이 같은 이름: 한 줄에 하나만 쓸 수 있음 (이름 전체가 같을 때만)
const SAME = ['막대사탕 롤리팝', '토네이도 회오리 회오리바람', '플로피디스크 디스켓', '손세정제 손소독제', '공구상자 공구함', '정원요정 정원노움인형 정원노움', '쓰레기통 휴지통', '밥솥 전기밥솥', '약밥 약식', '조리 쪼리 플립플롭', '풍경 처마풍경', '고리행성 토성', '돛단배 요트', '여객선 유람선 크루즈',
  '동네문방구 문구점앞 문방구 문구점', '나무위오두막 나무위비밀기지 트리하우스', '코르크메모판 코르크보드', '요구르트 야쿠르트', '해녀 해녀할머니', '영화티켓 영화표', '드라이버 스크루드라이버', '슬리퍼 실내화', '여우원숭이 알락꼬리여우원숭이', '사탕지팡이 캔디케인 지팡이사탕', '곱창밴드 스크런치', '전기드릴 전동드릴', '패러글라이딩 패러글라이더',
  '비행선 기구', '지구 지구본', '송사리 피라미', '돼지저금통 동전저금통 저금통', '과녁 다트판 양궁과녁', '바다사자 물개 바다표범', '체온계 온도계', '시계탑 시계탑빅벤 빅벤', '수박 수박한조각 수박조각', '해골 두개골', '오토바이헬멧 바이크헬멧', '산타 산타할아버지', '티라노 티라노사우루스 공룡'].map(l => l.split(' '));
const flat = s => s.replace(/\s+/g, '');
// 소리가 비슷한 표기를 한 가지로: 쳐/처, ㅐ/ㅔ, 된소리·거센소리, 받침 ㅅ/ㅈ/ㅊ/ㅌ, 프루트/후르츠
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', cMap = { ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㄸ: 'ㄷ', ㅌ: 'ㄷ', ㅃ: 'ㅂ', ㅍ: 'ㅂ', ㅉ: 'ㅈ', ㅊ: 'ㅈ', ㅆ: 'ㅅ' };
const jMap = [0, 1, 0, 1, 4, 5, 4, 5, 8, 0, 1, 1, 8, 13, 4, 5, 16, 13, 18, 16, 20];
const sound = s => [...flat(s).replace(/후르츠|프루츠|후르트/g, '프루트').replace(/햇님/g, '해님')].map(ch => { const k = ch.charCodeAt(0) - 0xac00; if (k < 0 || k > 11171) return ch; const c = CHO[Math.floor(k / 588)], t = k % 28; return (cMap[c] || c) + jMap[Math.floor((k % 588) / 28)] + (t ? '.' + ([19, 20, 22, 23, 25].includes(t) ? 19 : t) : ''); }).join(' ');
const bad = [], seen = new Set();
const hit = (a, b, why) => { const k = [a.n, b.n].sort().join('|'), id = [a.cls, b.cls].join(); if (OK.has(k) || seen.has(id)) return; seen.add(id); bad.push(`${a.cls} ${a.n} ↔ ${b.cls} ${b.n}: ${why}`); };
const by = (key, why) => { const m = new Map(); for (const p of P) { const k = key(p); if (k == null) continue; if (m.has(k)) hit(m.get(k), p, why); else m.set(k, p); } };
by(p => flat(p.n), '같은 이름'); by(p => sound(p.n), '표기만 다른 이름');
by(p => { const g = SAME.findIndex(l => l.includes(flat(p.n))); return g < 0 ? null : g; }, '같은 소재');
// 그림 비교: 20x20 칸으로 줄여서 모양과 색이 같은 칸의 비율
const S = 20, thumb = p => { const r = new Int8Array(S * S), m = Math.max(p.w, p.h); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = Math.floor((i + .5) / S * m - (m - p.w) / 2), y = Math.floor((j + .5) / S * m - (m - p.h) / 2); const c = x >= 0 && y >= 0 && x < p.w && y < p.h ? p.d.charCodeAt(y * p.w + x) : 46; r[j * S + i] = c === 46 ? -1 : c - 97; } return r; };
const T = P.map(thumb), F = T.map(t => t.reduce((n, c) => n + (c >= 0), 0)); let top = [];
for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) {
  if (Math.min(F[a], F[b]) / Math.max(F[a], F[b]) < .8) continue; let same = 0, any = 0;
  for (let k = 0; k < S * S; k++) { const x = T[a][k], y = T[b][k]; if (x >= 0 || y >= 0) { any++; if (x === y) same++; } }
  if (same / any > .7) hit(P[a], P[b], `그림이 ${Math.round(same / any * 100)}% 같음`); 
}
if (P.length !== 2000) console.log('도안 수:', P.length);
if (bad.length) { console.error(`겹치는 소재 ${bad.length}쌍\n` + bad.join('\n')); process.exit(1); }
console.log(`겹치는 소재 없음 (${P.length}개)`);
