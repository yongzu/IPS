/* 저장 프로토타입 데이터.
   - MEDIA: 사용자가 준 영상과 이미지. media/ 폴더에 파일을 넣고 아래에 한 줄씩 더한다.
     { src: 'media/파일.mp4', poster: 'media/파일.jpg'(없어도 됨), user: '계정', caption: '설명', topic: '디자인' }
     MEDIA가 있으면 릴스 피드 맨 앞에 나온다.
   - 나머지는 자리 표시용 가짜 컨텐츠(색 배경 + 큰 글자)다. 저장함을 그럴듯하게 채우는 데 쓴다.
   - SEED: 처음 열었을 때의 저장 상태(인터뷰에서 본 모습: 대부분 전체에만, 일부만 컬렉션에). */
(() => {
  const MEDIA = [
    // { src: 'media/sample.mp4', poster: 'media/sample.jpg', user: 'my.project', caption: '프로젝트 영상', topic: '디자인' },
  ];

  const TOPICS = {
    디자인: { users: ['design.daily', 'layout.lab', 'grid.notes', 'studio.mono'], bg: [['#e9e4dc', '#c9c0b3'], ['#1d1d1f', '#3a3a3c'], ['#f2efe9', '#d8d2c6'], ['#203040', '#4a6278']], fg: ['#111', '#fff', '#111', '#fff'],
      titles: ['랜딩 페이지 레이아웃 7가지', '여백으로 위계 만들기', '포트폴리오 첫 장 구성', '카드 UI 그림자 정리', '디자인 시스템 토큰 이름 짓기', '아이콘 굵기 맞추는 법', '대시보드 정보 밀도', '온보딩 화면 레퍼런스', '모바일 탭바 비교', '컬러 팔레트 뽑는 법'] },
    타이포그래피: { users: ['type.archive', 'letter.form'], bg: [['#111', '#2b2b2b'], ['#f4f1ea', '#e2dccf']], fg: ['#f5f5f5', '#111'],
      titles: ['한글 본문 서체 추천', '자간 행간 기준표', '포스터 타이포 레이아웃', '가변 폰트 모션', '제목과 본문 크기 비율'] },
    피그마: { users: ['figma.tips.kr', 'auto.layout'], bg: [['#2c2c2c', '#0d99ff'], ['#f5f5f5', '#a259ff']], fg: ['#fff', '#111'],
      titles: ['오토 레이아웃 꿀팁 5', '컴포넌트 변형 정리', '프로토타입 스마트 애니메이트', '변수로 다크 모드', '피그마 단축키 모음'] },
    웹모션: { users: ['motion.web', 'scroll.fx'], bg: [['#0b0b14', '#3b2fd9'], ['#101010', '#ff5a36']], fg: ['#fff', '#fff'],
      titles: ['스크롤 따라 커지는 이미지', '호버 애니메이션 3종', '페이지 전환 모션', '텍스트 마스크 등장'] },
    맛집: { users: ['seoul.eats', 'bab.diary', 'mangwon.food'], bg: [['#f6d9b8', '#d9894f'], ['#3d2314', '#8a4b2a'], ['#f3e6cf', '#c8a272']], fg: ['#2b1608', '#fff', '#2b1608'],
      titles: ['망원 파스타 맛집', '성수 브런치 카페', '을지로 노포 국밥', '연남 디저트 투어', '합정 수제버거', '강남역 점심 혼밥', '서촌 한식 오마카세'] },
    카페: { users: ['cafe.hop', 'coffee.map'], bg: [['#efe6da', '#b9a184'], ['#2a211b', '#6b513d']], fg: ['#2a1d12', '#fff'],
      titles: ['작업하기 좋은 카페', '창 넓은 한옥 카페', '디저트 맛있는 카페', '조용한 동네 카페'] },
    도쿄: { users: ['tokyo.walk', 'japan.trip'], bg: [['#dfe8f1', '#8fa8c4'], ['#f4d7d7', '#c97b84']], fg: ['#14202e', '#2a0f13'],
      titles: ['도쿄 3박 4일 동선', '시부야 편집숍 지도', '나카메구로 카페', '도쿄 디자인 서점'] },
    후쿠오카: { users: ['fukuoka.go'], bg: [['#e3efe3', '#8fb58f']], fg: ['#132413'],
      titles: ['후쿠오카 라멘 지도', '하카타역 근처 숙소', '후쿠오카 당일치기'] },
    운동: { users: ['home.fit', 'run.club.kr'], bg: [['#14261f', '#2f6b52'], ['#e8eef2', '#9fb6c6']], fg: ['#fff', '#10202b'],
      titles: ['하체 루틴 15분', '거북목 스트레칭', '러닝 자세 교정', '덤벨 하나 전신 운동'] },
    레시피: { users: ['cook.simple', 'one.pan'], bg: [['#fbe9d2', '#e8a25f'], ['#eef3e6', '#9bb77a']], fg: ['#2e1a06', '#1c2a10'],
      titles: ['원팬 토마토 파스타', '10분 계란 요리', '자취생 밀프렙', '두부 스테이크'] },
    인테리어: { users: ['room.tour', 'small.home'], bg: [['#ece7df', '#a99a86']], fg: ['#1f1a14'],
      titles: ['원룸 가구 배치', '조명 하나로 분위기', '책상 셋업 투어'] }
  };

  const AUDIO = ['오리지널 오디오', 'NewJeans · Ditto', '추천 오디오', 'lofi beats', 'Daniel Caesar · Best Part', '오리지널 오디오'];
  const AV = ['#c9a98f', '#9fb0c2', '#b5c6a2', '#cfaeae', '#bcb3cf', '#a6c2bd', '#dcc79f', '#a8bad0'];

  // 같은 결과가 나오도록 간단한 고정 난수
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  const items = [];
  MEDIA.forEach((m, i) => {
    items.push({
      id: 'm' + (i + 1), kind: 'reel', src: m.src, poster: m.poster || '', user: m.user || 'my.project',
      avatar: AV[i % AV.length], title: '', caption: m.caption || '', topic: m.topic || '', audio: m.audio || '오리지널 오디오',
      likes: m.likes || 1200 + i * 37, comments: m.comments || 24, reposts: 3, shares: 41, saves: m.saves || 7, real: true
    });
  });

  let n = 0;
  Object.entries(TOPICS).forEach(([topic, t]) => {
    t.titles.forEach((title, j) => {
      n++;
      const k = j % t.bg.length;
      const kind = rnd() < 0.7 ? 'reel' : 'post';
      items.push({
        id: 'p' + n, kind, pages: kind === 'post' && rnd() < 0.7 ? 2 + Math.floor(rnd() * 8) : 1, user: t.users[j % t.users.length], avatar: pick(AV),
        title, topic, bg: t.bg[k], fg: t.fg[k],
        caption: title + '\n저장해 두고 필요할 때 보세요 #' + topic,
        audio: pick(AUDIO),
        likes: Math.floor(300 + rnd() * 48000), comments: Math.floor(5 + rnd() * 900),
        reposts: Math.floor(rnd() * 300), shares: Math.floor(10 + rnd() * 5000), saves: Math.floor(10 + rnd() * 9000)
      });
    });
  });

  // 처음 저장 상태: 인터뷰에서 본 모습을 흉내 낸다.
  // 저장물 대부분은 전체(저장됨)에만 있고, 몇 개만 컬렉션에 들어 있다. 같은 주제가 여러 컬렉션에 흩어져 있다.
  const byTopic = (tp) => items.filter((x) => x.topic === tp && !x.real).map((x) => x.id);
  const savedIds = [
    ...byTopic('디자인'), ...byTopic('타이포그래피'), ...byTopic('피그마'), ...byTopic('웹모션'),
    ...byTopic('맛집').slice(0, 5), ...byTopic('카페').slice(0, 3), ...byTopic('도쿄'), ...byTopic('후쿠오카').slice(0, 2),
    ...byTopic('운동').slice(0, 2), ...byTopic('레시피').slice(0, 3), ...byTopic('인테리어').slice(0, 1)
  ];
  const DAY = 86400000;
  const now = Date.now();
  // 오래된 것부터 저장한 것으로 둔다(하루 0.3~3일 간격).
  let t0 = now - 400 * DAY;
  const order = savedIds.slice().sort(() => rnd() - 0.5);
  const savedAt = {};
  order.forEach((id) => { t0 += (0.3 + rnd() * 3) * DAY; savedAt[id] = Math.min(t0, now - DAY); });

  const col = (name, ids, extra = {}) => ({ id: 'c_' + name, name, items: ids.filter((id) => savedAt[id]).map((id) => ({ id, at: savedAt[id] })), ...extra });
  const SEED = {
    saved: order.map((id) => ({ id, at: savedAt[id] })),
    collections: [
      col('UI', byTopic('디자인').slice(0, 3)),
      col('브랜딩', byTopic('디자인').slice(6, 8)),
      col('튜토리얼', [...byTopic('피그마').slice(0, 2), byTopic('웹모션')[0]]),
      col('디자인', [...byTopic('디자인').slice(3, 6), ...byTopic('타이포그래피').slice(0, 1)]),
      col('타이포그래피', byTopic('타이포그래피').slice(1, 3)),
      col('도쿄 여행', byTopic('도쿄').slice(0, 3), { shared: 2 }),
      col('맛집', byTopic('맛집').slice(0, 2)),
      col('운동', byTopic('운동').slice(0, 1))
    ]
  };

  window.PROTO_DATA = {
    me: { user: 'yongzu.design', name: '용주', avatar: '#b7a6c4', posts: 12, followers: 318, following: 274, bio: 'Phi IPS · 저장 프로토타입' },
    items,
    seed: SEED,
    friends: [
      ['yongzu.sub', '#b7a6c4'], ['seyoung', '#cfaeae'], ['gaeun.yu', '#a8bad0'], ['jungwoo.p', '#b5c6a2'], ['soyoon', '#dcc79f'],
      ['hyuna.k', '#9fb0c2'], ['seulgi', '#c9a98f'], ['juyeon', '#a6c2bd'], ['sehee.park', '#d8b8a0']
    ]
  };
})();
