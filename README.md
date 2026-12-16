# 만화로 일본어

만화로 일본어를 배우는 개인 학습 앱(설치형 웹앱).

- 앱 주소: https://caterjuni9048-cell.github.io/manga-nihongo/
- 수정: `src/` 파일을 고친 뒤 `python3 build.py` → `index.html` 생성
- 만화·그림·대본·한국어 뜻은 이 앱을 위해 새로 만든 것.

## 새 버전 내보내기
1. `VERSION` 숫자를 올린다(예: v5 → v6).
2. `python3 build.py` → index.html·version.json·sw.js가 새 버전으로 바뀜.
3. push. 설치된 앱은 열 때·다시 돌아올 때·30분마다 version.json을 확인해 자동으로 새 버전을 적용한다(공부 중이면 '지금 업데이트' 버튼).
