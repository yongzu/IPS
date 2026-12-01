# Noto Sans KR → Apple SD Gothic Neo (피그마 로컬 플러그인)

Claude가 원격으로 피그마를 편집할 때는 PC에 설치된 Apple SD Gothic Neo를 쓸 수 없어, 한글을 Noto Sans KR로 넣는다. 이 플러그인을 데스크톱 피그마에서 실행하면 그 한글이 Apple SD Gothic Neo로 바뀐다. 영문·숫자(SF Pro)는 그대로 둔다.

- 굵기 대응: Regular → R, Medium → M, Bold → SemiBold(SB), Light → L, Thin → T, Black → Heavy(H)
- 글꼴 이름: "Apple SD Gothic Neo"(굵기별 스타일)가 있으면 그것을, 없으면 Windows에 등록된 굵기별 이름(AppleSDGothicNeoR00, SB00 등)을 쓴다.

## 처음 한 번: 불러오기
데스크톱 피그마 → 메뉴 Plugins → Development → Import plugin from manifest… → 이 폴더의 `manifest.json`

## 쓰기
바꿀 프레임을 선택(없으면 현재 페이지 전체) → Plugins → Development → Noto Sans KR → Apple SD Gothic Neo
