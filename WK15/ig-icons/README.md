# 인스타그램 UI 아이콘 (WK15)

앱 프로토타입에 쓰는 아이콘은 여기서 꺼내 쓴다. 손으로 다시 그리지 않는다.

- 출처: 피그마 커뮤니티 파일 **Instagram - UI Icons (Community)**
  `https://www.figma.com/design/FThHLfUHOkLY9aDPDdIlGw/?node-id=5-426` (페이지 ⚜️ Icons, 컴포넌트 109개)
- 2026-12-15에 피그마 플러그인 API `exportAsync({format:"SVG_STRING"})`로 그대로 내보냈다. 고친 것 없음.

## 들어 있는 것

| 파일 | 내용 |
|---|---|
| `svg/16/*.svg`, `svg/24/*.svg`, `svg/32/*.svg` | 원본 SVG (검은색) 47 + 55 + 7개 |
| `icons.json` | 이름, 크기, 키, 파일, 피그마 노드 id 목록 |
| `ig-icons.js` | `window.IG_ICONS = { 키: "<svg…>" }`. 검은색만 `currentColor`로 바꿔 글자색을 따른다 |
| `index.html` | 한눈에 보는 표. 이름으로 찾고, 누르면 키가 복사된다 |

키 규칙: 24px은 이름 그대로(`save`, `save-filled`, `chevron-right`), 16·32px은 끝에 크기(`search16`, `like32`).

## 쓰는 법

1. `index.html`을 열어 필요한 아이콘을 찾는다.
2. WK14/proto처럼 자체 키트(`kit.js`)가 있으면 `ig-icons.js`의 해당 SVG를 옮겨 넣는다. 새 화면이면 `<script src="../../WK15/ig-icons/ig-icons.js">`로 불러 `IG_ICONS["save"]`처럼 쓴다.
3. 이 파일에 없는 아이콘(설정 화면의 보관·시간 관리·iPad·TV 등)만 실제 앱 화면을 보고 2px 선으로 따로 그리고, 따로 그렸다고 주석을 단다. WK14/proto/kit.js의 `st*` 키가 그 예다.

## 크기별 목록

- **24px (55)**: Home, Search, Create, Reels, Profile(각각 Filled 포함), Like, Like (Filled), Comment, Share, Save, Save (Filled), Notifications Off/On, Camera, Highlight Slides, Add Highlight, Highlight Added, Grid, Create Post, Grid (New), Create Post (New), Tag, Branded, Activity, People, Add User, Facebook, Threads, Instagram, Star, Star (Round), Filters, Exclusive, Link, Mention, Stickers, Text, Partnership, Music, Picture, Chevron Up Alt., Chevron Up, Chevron Left, Chevron Right, Download, Next, Plus, Close, Menu, Options
- **16px (47)**: Gallery, Reel, Pinned, Notify, Tagged, Suggested Users(+Filled), Link, Like(+Filled), Comment (Filled), Location(+Large), Sound On, No Sound, Soundwave, Music, Verified Badge(+Small), Check Round, Threads, Plays, Music Note, Gift, Star, Exclusive, Filters, Highlight, Expand, Sponsored, Mention, Camera(+Filled), Search, Poll, Hashtag, Donation, Lock(+Open), Quiet Mode, Chevron Down, Chevron Right, Arrow Top Right, Next, Options, Add, Close
- **32px (7)**: Like, Like (Filled), Comment, Share, Options, Music, Instagram (릴스 오른쪽 세로 버튼용)

피그마 원본 이름의 오타(Verfied)는 키에도 그대로 남겼다(`verfied-badge16`).
