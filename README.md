# 만화로 일본어

만화로 일본어를 배우는 개인 학습 앱(설치형 웹앱).

- 앱 주소: https://caterjuni9048-cell.github.io/manga-nihongo/
- 수정: `src/` 파일을 고친 뒤 `python3 build.py` → `index.html` 생성
- 만화·그림·대본·한국어 뜻은 이 앱을 위해 새로 만든 것.

## 새 버전 내보내기
1. `VERSION` 숫자를 올린다(예: v5 → v6).
2. `python3 build.py` → index.html·version.json·sw.js가 새 버전으로 바뀜.
3. push. 설치된 앱은 열 때·다시 돌아올 때·30분마다 version.json을 확인해 자동으로 새 버전을 적용한다(공부 중이면 '지금 업데이트' 버튼).

## Pepper&Carrot 일본어판 1~3화
- 그림·일본어 대사: Pepper&Carrot by David Revoy (https://www.peppercarrot.com), CC BY 4.0.
- 일본어 번역: Pepper&Carrot 번역 참여자(3화 guruguru). 2017년 공식 번역 저장소(Deevad/peppercarrot_ep01~03_translation)의 ja 판.
- 변경: 그림을 1000px JPEG로 줄이고, 말풍선 누르는 칸·후리가나·한국어 뜻·단어 풀이를 더함(`pc/`, `src/pc.js`, `tools/`).
