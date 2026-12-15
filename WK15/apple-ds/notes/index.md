# HIG 전체 목차 (173페이지, 2026-12-15 수집)

왼쪽 메뉴의 모든 페이지를 JSON으로 받아 `local/hig/`에 두었다(gitignore). 각 줄은 페이지 이름과 한국어 한 줄 요약이다. ★는 이 프로젝트(저장됨 탐색, 상세페이지)에 직접 쓰이는 페이지로, `core.md`에 깊게 정리했다.

원문 찾기: `local/hig/txt/<페이지>.md`(전체), `local/hig/ios/<페이지>.md`(iOS 외 플랫폼 절을 뺀 것).

## 시작하기 (Getting started, 9)

- ★design-principles — 8가지 원칙: 목적, 주도권, 책임, 익숙함, 유연함, 단순함, 공예, 즐거움
- ★designing-for-ios — iPhone의 화면·손 위치·입력·사용 시간 특성과 iOS다운 앱의 조건
- designing-for-ipados · designing-for-macos · designing-for-tvos · designing-for-visionos · designing-for-watchos — 플랫폼별 특성
- designing-for-games — 게임 설계
- designing-for-iphone-duo — 접히는 두 화면 iPhone 대응

## 기초 (Foundations, 18)

- ★accessibility — 글자 크기 200%, 대비 4.5:1, 컨트롤 44pt, 모션 줄이기
- app-icons — 앱 아이콘은 Icon Composer 형식(레이어)으로, 기본·다크·클리어·틴트 네 가지 모습에서 핵심 형태를 유지
- branding — 브랜드는 절제해서. 꼭 필요할 때가 아니면 로고를 앱 곳곳에 넣지 않고 강조색·서체로
- ★color — 시스템 색, 리퀴드 글래스 색, 대비, 색 공간
- ★dark-mode — base/elevated 배경, 대비, 아이콘 대응
- ★icons — 인터페이스 아이콘 일관성, 광학 정렬, 표준 아이콘 목록
- images — 해상도 배율(@2x, @3x), 벡터 우선
- immersive-experiences — visionOS 몰입 공간
- inclusion — 포용적 언어와 표현
- ★layout — 시각 계층, 크기 등급, 세이프 에어리어
- ★materials — 리퀴드 글래스(regular, clear)와 표준 재질
- ★motion — 목적 있는 모션, 짧고 취소 가능
- privacy — 권한 요청 이유를 밝히고 최소 수집
- right-to-left — 아랍어·히브리어 좌우 반전
- ★sf-symbols — 렌더링 모드, 굵기·스케일, 변형, 애니메이션, 사용 제한
- spatial-layout — visionOS 공간 배치
- ★typography — SF Pro, 텍스트 스타일, Dynamic Type, 자간
- ★writing — 목소리와 톤, 행동 중심 문구, 빈 화면 안내

## 패턴 (Patterns, 25)

- charting-data — 차트로 데이터 전달
- collaboration-and-sharing — 공유와 협업 흐름
- drag-and-drop — 끌어서 옮기기·복제
- entering-data — 입력을 쉽고 실수 없게
- ★feedback — 중요도에 맞는 피드백, 데이터 손실 경고
- file-management — 문서와 파일 관리
- going-full-screen — 전체 화면 모드
- launching — 빠른 실행 경험
- live-viewing-apps — 실시간 시청 앱
- ★loading — 빨리 보여 주고 기다리는 동안 다른 일 가능하게
- managing-accounts — 계정은 필요할 때만
- managing-notifications — 알림 관리
- ★modality — 모달은 집중이 필요할 때만, 나가는 길을 분명히
- multitasking — 앱 전환
- offering-help — 맥락 도움말
- ★onboarding — 직접 해 보며 배우는 짧은 온보딩
- playing-audio · playing-haptics · playing-video — 소리, 햅틱, 영상
- printing — 인쇄
- ratings-and-reviews — 평가 요청 시점
- ★searching — 검색 위치, 범위, 제안
- settings — 설정은 최소로, 앱 안에서
- ★undo-and-redo — 되돌리기로 탐색을 안전하게
- workouts — 운동 앱

## 컴포넌트 (Components, 8묶음 · 74)

### 콘텐츠
- charts · image-views · text-views · web-views — 차트, 이미지, 여러 줄 텍스트, 웹 콘텐츠

### 레이아웃과 구성
- boxes — 관련 정보 묶음 상자
- ★collections — 이미지 중심 그리드
- column-views · outline-views · split-views — 계층 탐색, 여러 창(iPad·Mac 중심)
- disclosure-controls — 펼치기·접기
- labels — 정적 글자
- ★lists-and-tables — 행 목록
- lockups — 여러 뷰를 한 단위로(tvOS)
- tab-views — 같은 영역에서 패널 전환

### 메뉴와 동작
- activity-views — 공유 시트
- ★buttons — 스타일, 내용, 역할, 44pt
- ★context-menus — 길게 눌러 나오는 관련 기능
- dock-menus · the-menu-bar — Mac 전용
- edit-menus — 선택한 콘텐츠 편집
- home-screen-quick-actions — 홈 화면 길게 누르기
- menus · pop-up-buttons · pull-down-buttons — 메뉴와 메뉴 버튼
- ornaments — visionOS 창 부속 컨트롤
- ★toolbars — 자주 쓰는 동작과 이동, 그룹 배치

### 이동과 검색
- path-controls — 파일 경로(Mac)
- ★search-fields — 검색 탭, 툴바 검색, 인라인 검색, scope bar, token
- sidebars — 사이드바(iPad·Mac)
- ★tab-bars — 떠 있는 리퀴드 글래스 탭 바, 스크롤 시 최소화
- token-fields — 글자를 토큰으로

### 표시
- action-sheets — 동작 선택 모달
- alerts — 중요한 정보만
- page-controls — 페이지 점
- panels — Mac 보조 창
- popovers — 잠깐 뜨는 뷰
- ★scroll-views — 스크롤, 스크롤 가장자리 효과
- ★sheets — 짧은 작업, detent, 그래버
- windows — 창

### 선택과 입력
- color-wells · combo-boxes · image-wells — 색·콤보·이미지 입력
- digit-entry-views — PIN 입력(tvOS)
- pickers — 스크롤 선택
- ★segmented-controls — 몇 개 중 하나 고르기
- sliders · steppers · toggles — 값 조절, 켜고 끄기
- text-fields — 한 줄 입력
- virtual-keyboards — 화상 키보드

### 상태
- activity-rings · gauges · progress-indicators · rating-indicators — 활동 링, 게이지, 진행 표시, 별점

### 시스템 경험
- app-shortcuts · snippets · controls — Siri·단축어·제어 센터
- complications · watch-faces — Apple Watch
- live-activities — 잠금 화면 실시간 현황
- notifications — 알림 내용 쓰기
- status-bars — 상태 막대
- top-shelf — Apple TV
- widgets — 위젯

## 입력 (Inputs, 13)

- action-button · camera-control · digital-crown · remotes — 하드웨어 버튼
- apple-pencil-and-scribble — 펜슬
- eyes — 시선 입력(visionOS)
- focus-and-selection — 포커스 표시
- game-controls — 게임 조작
- ★gestures — 탭·스와이프·드래그 같은 표준 제스처를 쓰고, 단축 제스처는 보조로만
- gyro-and-accelerometer · nearby-interactions — 센서
- keyboards · pointing-devices — 키보드, 마우스·트랙패드

## 기술 (Technologies, 29)

- airplay · always-on · app-clips · apple-in-app-purchase · apple-pay · augmented-reality · carekit · carplay · game-center · generative-ai · healthkit · homekit · icloud · id-verifier · imessage-apps-and-stickers · live-photos · mac-catalyst · machine-learning · maps · nfc · photo-editing · researchkit · shareplay · shazamkit · sign-in-with-apple · siri · tap-to-pay-on-iphone · voiceover · wallet — 각 애플 기술을 앱에 넣을 때의 지침
- 이 프로젝트와 닿는 것: generative-ai(추천·자동 분류를 설명할 때), machine-learning(자동 정리 결과를 보여 주는 방법), voiceover(접근성)
