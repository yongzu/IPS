# 애플 디자인 시스템 학습 (WK15, 2026-12-15)

저장됨 탐색 컨셉의 상세페이지를 만들기 위해 애플 HIG, SF Symbols, iOS 27 피그마 키트를 맥 없이 윈도우에서 쓸 수 있게 정리했다.

## 파일

| 경로 | 내용 | 저장소 |
|---|---|---|
| `design-standard.md` | 상세페이지 디자인 기준(글꼴, 색, 여백, 재질, 모션, 아이콘, 목업) | 커밋 |
| `notes/core.md` | HIG 핵심 페이지 정리와 수치(색, 텍스트 스타일, 자간, 44pt 등) | 커밋 |
| `notes/index.md` | HIG 173페이지 전체 목차와 한 줄 요약 | 커밋 |
| `local/hig/` | HIG 원문 JSON 173개, 텍스트 변환본(`txt/`, `ios/`) | 로컬만 |
| `local/sfsym/` | SF Symbols 27 설치 파일에서 꺼낸 글꼴·메타데이터, 로컬 뷰어 | 로컬만 |

`local/`은 `.gitignore`에 있다. 애플 원문, 글꼴, 앱 파일은 공개 저장소에 올리지 않는다.

## 윈도우에서 쓰는 방법

### SF Symbols

맥 앱은 윈도우에서 실행되지 않는다. 대신 설치 파일(`SF-Symbols-27.dmg`) 안의 글꼴과 데이터를 꺼냈다.

1. 글꼴 설치: `local/sfsym/x/Library/Fonts/`의 `SF-Pro.ttf`(필요하면 `SF-Pro-Display-*`, `SF-Pro-Text-*`, `SF-Pro-Rounded-*`, `SF-Compact*`)를 우클릭 → 설치. 설치 후 피그마를 다시 연다.
2. 심볼 찾기: 미리보기 서버(`ips-static`, 5512)를 켜고 `http://localhost:5512/WK15/apple-ds/local/sfsym/viewer.html`을 연다.
   - 이름·키워드로 검색, 굵기 슬라이더, 클릭하면 문자 복사.
   - 이름은 2019년판 공개 목록(1,672개)만 붙어 있다. 그 뒤에 추가된 심볼(전체 8,564개)은 그리드로 훑거나 코드포인트(`U+1038` 등)로 찾는다. 코드포인트는 대체로 추가 순서다.
3. 피그마에 붙여 넣기: 텍스트 레이어에 붙여 넣고 글꼴을 SF Pro로 두면 심볼이 된다. 굵기는 글꼴 굵기로 바꾼다.

### Icon Composer

`Icon_Composer_27.3.dmg` 안에는 맥 앱만 있어 윈도우에서는 쓸 수 없다. 앱 아이콘을 만들 일이 생기면 HIG `app-icons`의 규칙(레이어 구조, 기본·다크·클리어·틴트 네 모습)을 따라 피그마에서 레이어로 그리고, 맥이 있는 환경에서 Icon Composer로 옮긴다. 상세페이지에는 필요 없다.

### iOS 27 피그마 키트

피그마 파일 `ETkbkT3Jd5GJelB0Lk6YsJ`에 커뮤니티 라이브러리 "iOS and iPadOS 27"이 연결되어 있다. 쓸 만한 것: Tab Bar - iPhone, Liquid Glass - Regular Small/Medium/Large, Liquid Glass - Clear, Button - Liquid Glass, Status Bar - iPhone, 변수 컬렉션 "Kit"(Liquid Glass 불투명도, 빛 각도, 굴절, Frost 등).

## 라이선스 요약 (SF Symbols 27 설치 파일의 License.rtf, 영문판 기준)

법률 자문이 아니라 내가 읽고 정리한 요지다. 원문은 `local/sfsym/License_en.txt`.

- **허용**: 애플 플랫폼(iOS, iPadOS, macOS, tvOS, watchOS)에서 도는 앱의 **UI 목업**을 만드는 데 심볼과 SF 글꼴을 쓰는 것. 그 목업을 스크린샷·이미지로 디지털·인쇄물에 보여 주는 것도 포함.
- **금지**
  - 애플이 아닌 운영체제용 UI 목업
  - 웹사이트 콘텐츠, 문서, 아트워크로 쓰는 것(목업 이미지 제외), 클립아트·이미지 소스로 재배포
  - 앱 아이콘, 로고, 상표로 쓰는 것(비슷하게 그린 것도)
  - 글꼴을 앱이나 다른 제품에 넣는 것, 네트워크로 여러 사람이 쓰게 하는 것(웹폰트 포함)
  - 역설계, 수정, 2차 저작
- **조건**: 등록된 Apple Developer여야 한다. Apple ID로 무료 등록(developer.apple.com, 유료 프로그램 아님)으로 충분하다.

이 프로젝트에 적용하면

- iPhone 화면 목업(인스타그램 저장됨 컨셉) 안: SF Pro, SF Symbols, iOS 27 키트 사용 가능.
- 상세페이지 자체의 글과 아이콘: Pretendard와 직접 그린 아이콘을 쓴다. 자세한 기준은 `design-standard.md`.
- SVG로 심볼을 뽑아내 따로 쓰지 않는다. 뷰어는 설치한 글꼴로 화면에 그리기만 한다.

## HIG를 어떻게 읽었나

- 왼쪽 메뉴의 모든 페이지(173개)를 애플이 제공하는 JSON 경로(`developer.apple.com/tutorials/data/design/human-interface-guidelines/<페이지>.json`)로 받아 텍스트로 바꿨다. 표 안의 색상 값은 이미지 대체 텍스트에 들어 있어 함께 꺼냈다.
- 핵심 페이지는 끝까지 읽고 `notes/core.md`에, 나머지는 요약과 구조를 읽고 `notes/index.md`에 정리했다.
- 다음에 특정 주제가 필요하면 `local/hig/txt/`에서 검색하면 원문 전체를 볼 수 있다.
- 다시 받기: `local/hig/` 를 지우고 같은 JSON 경로를 첫 페이지부터 따라가면 된다(BFS로 173개).
