// 인스타그램 저장 — 앱 전체 프로토타입.
// 홈·메시지·탐색·프로필은 여기서 그리고, 릴스(../reels)와 저장됨(../app)은 iframe 으로 끼운다.
// 사진은 저장됨과 같은 썸네일(../ut/capture/tiles/, 로컬에만 있음)을 쓰고, 없으면 회색 칸으로 둔다.
(() => {
  const IMG = window.TILE_BASE || "../ut/capture/tiles/";
  const ALL = window.SAVED || [];
  const $ = s => document.querySelector(s);
  const phone = $("#phone"), layer = $("#layer"), root = document.documentElement;
  const K = name => (window.KIT && KIT[name]) || (window.IG_ICONS && IG_ICONS[name]) || "";
  const img = it => it ? `<img src="${IMG}${it.f}.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : "";
  const fmt = n => n.toLocaleString("ko-KR");

  const S = {
    scr: "home",
    from: {},             // 뒤로 갈 곳
    saved: new Set(),     // 홈·탐색 게시물 저장 상태(이 화면 안에서만)
    liked: new Set(),
  };

  // ---- PC 틀 / 폰 화면 가득 ----
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden";
  document.body.appendChild(probe);
  const fit = () => {
    root.classList.toggle("framed", innerWidth > 500);
    root.style.setProperty("--sat", probe.offsetHeight + "px");
  };
  fit(); addEventListener("resize", fit);

  // ---- 아이콘 채우기 ----
  const fill = (el = document) => el.querySelectorAll("[data-k]").forEach(n => { if (!n.innerHTML) n.innerHTML = K(n.dataset.k); });
  fill();

  // ---- 홈 ----
  const NAMES = ALL.length ? [...new Set(ALL.map(it => it.a))] : Array.from({ length: 12 }, (_, i) => `계정 ${i + 1}`);
  $("#stories").innerHTML =
    `<span class="st"><span class="me"><i class="av"></i><em>${K("plus")}</em></span><small>내 스토리</small></span>` +
    NAMES.slice(0, 8).map(n => `<span class="st"><span class="ring"><i class="av"></i></span><small>${n}</small></span>`).join("");

  const SUBS = ["오리지널 오디오", "추천", "서울", "오리지널 오디오", ""];
  function postHTML(it, i) {
    const key = it ? String(it.k) : "p" + i;
    const name = it ? it.a : `계정 ${i + 1}`;
    const likes = it ? it.likes : 100 + i * 37;
    const sv = S.saved.has(key), lk = S.liked.has(key);
    return `<article class="fp" data-key="${key}">
      <header class="fph"><span class="ring"><i class="av"></i></span><p><b>${name}</b>${SUBS[i % SUBS.length] ? `<small>${SUBS[i % SUBS.length]}</small>` : ""}</p><span class="ic" data-k="options"></span></header>
      <div class="fpm">${img(it)}</div>
      <div class="fpa">
        <span><button class="ic${lk ? " liked" : ""}" data-act="like" aria-label="좋아요">${K(lk ? "likeOn" : "like")}</button>${fmt(likes + (lk ? 1 : 0))}</span>
        <span><button class="ic" aria-label="댓글">${K("comment")}</button>${Math.round(likes / 23)}</span>
        <span><button class="ic" aria-label="리포스트">${K("repost")}</button>${Math.round(likes / 90)}</span>
        <span><button class="ic" aria-label="공유">${K("share")}</button>${Math.round(likes / 40)}</span>
        <button class="ic sv" data-act="save" aria-label="저장" aria-pressed="${sv}">${K(sv ? "saveOn" : "save")}</button>
      </div>
      <p class="fpl"><i><b></b><b></b><b></b></i><span><strong>friend</strong>님 외 <strong>${fmt(likes * 11)}명</strong>이 좋아합니다</span></p>
      <p class="fpd"><b>${name}</b> 캡션 내용<span class="m">... 더 보기</span></p>
      <p class="fpt">${(i % 20) + 1}시간 전</p>
    </article>`;
  }
  const FEED = ALL.length ? ALL.filter((_, i) => i % 3 === 0) : Array.from({ length: 12 }, () => null);
  let shown = 0;
  const feed = $("#feed");
  function more(n = 6) {
    feed.insertAdjacentHTML("beforeend", FEED.slice(shown, shown + n).map((it, j) => postHTML(it, shown + j)).join(""));
    shown = Math.min(FEED.length, shown + n);
    fill(feed);
  }
  more(6);
  $("#homeBody").addEventListener("scroll", e => { const b = e.target; if (shown < FEED.length && b.scrollTop + b.clientHeight > b.scrollHeight - 1500) more(4); });

  // ---- 메시지 ----
  const MSG = ["사진을 보냈습니다", "릴스를 보냈습니다", "ㅋㅋㅋ 이거 봐", "내일 몇 시에 봐?", "고마워!", "좋아요를 눌렀습니다", "게시물을 보냈습니다", "확인했어", "ㅇㅋ", "다음에 같이 가자"];
  const TIMES = ["방금", "12분", "1시간", "3시간", "5시간", "1일", "2일", "3일", "1주", "2주"];
  $("#threads").innerHTML = NAMES.slice(0, 10).map((n, i) =>
    `<button class="th${i < 2 ? " new" : ""}" data-chat="${i}"><i class="av"></i><p><b>${n}</b><small>${MSG[i % MSG.length]} · ${TIMES[i]}</small></p><span class="cam">${K("camera")}</span></button>`).join("");
  // 대화: 실제 앱처럼 공유한 릴스는 오른쪽 카드(옆에 공유·저장 단추), 그 아래 회색 안내 줄, 가운데 시간, 말풍선, '새 메시지' 줄
  const pick = n => ALL.length ? ALL[n % ALL.length] : null;
  function reelCard(it, n, saved) {
    return `<div class="rmsg">
      <div class="rside"><button class="rbtn" aria-label="보내기">${K("share")}</button><button class="rbtn" data-act="csave" data-key="${it ? it.k : ""}" aria-pressed="${saved}" aria-label="저장">${K(saved ? "saveOn" : "save")}</button></div>
      <div class="rcard">${img(it)}<span class="rh"><i class="av"></i><b>${it ? it.a : NAMES[n % NAMES.length]}</b></span><span class="rplay">${K("playBig")}</span><span class="rbadge">${K("reelBadge")}</span></div>
    </div>`;
  }
  function openChat(i) {
    $("#chatName").textContent = NAMES[i];
    $("#chatBody").innerHTML = `
      <p class="ctime">어제 21:14</p>
      <p class="cb them"><i class="av"></i><span>이거 봤어?</span></p>
      ${reelCard(pick(i * 7 + 1), i + 1, true)}
      <p class="csys">컬렉션에 추가했습니다: <b>컬렉션 1</b></p>
      ${reelCard(pick(i * 7 + 2), i + 2, true)}
      <p class="csys">컬렉션에 추가했습니다: <b>컬렉션 1</b></p>
      <p class="ctime">17:05</p>
      <p class="cb me"><span>안녕하세요</span></p>
      <p class="cnew"><span>새 메시지</span></p>
      <p class="cb them"><i class="av"></i><span>안녕하세요</span></p>`;
    go("chat", "dm");
    const b = $("#chatBody"); b.scrollTop = b.scrollHeight;    // 실제 앱처럼 맨 아래(최근)부터
  }

  // ---- 알림 (홈 하트) ----
  // 묶음 제목 + 줄. 사진 고리(스토리 있음)는 한 사람, 겹친 동그라미는 여럿. 왼쪽 아래 빨간 하트 배지
  const nm = n => `<b>${NAMES[n % NAMES.length]}</b>`;
  const NOTI = [
    ["추천"],
    { hl: 1, ring: 1, t: `${nm(0)}님이 회원님의 스토리를 좋아합니다.`, ago: "24분", msg: 1 },
    ["오늘"],
    { t: `${nm(1)}님과 ${nm(2)}님이 회원님이 리포스트한 ${nm(3)}님의 릴스를 좋아합니다.`, ago: "3시간" },
    { t: `${nm(4)}님, ${nm(1)}님 외 1명이 회원님이 리포스트한 ${nm(5)}님의 게시물을 좋아합니다.`, ago: "13시간" },
    { t: `${nm(6)}님, ${nm(7)}님 외 1,255명이 회원님의 댓글을 좋아합니다: 댓글 내용`, ago: "15시간" },
    ["어제"],
    { ring: 1, t: `${nm(8)}님이 회원님이 리포스트한 ${nm(9)}님의 릴스를 좋아합니다.`, ago: "1일", msg: 1 },
    ["최근 7일"],
    { t: `${nm(10)}님, ${nm(11)}님 외 3명이 회원님의 스토리를 좋아합니다.`, ago: "1일" },
    { t: `${nm(10)}님과 ${nm(2)}님이 회원님의 스토리를 좋아합니다.`, ago: "1일" },
    { t: `${nm(5)}님이 회원님의 게시물을 저장했습니다.`, ago: "2일" },
    { t: `${nm(3)}님, ${nm(4)}님 외 12명이 회원님의 릴스를 좋아합니다.`, ago: "3일" },
    { ring: 1, t: `${nm(7)}님이 회원님을 팔로우하기 시작했습니다.`, ago: "4일", msg: 1 },
    { t: `${nm(6)}님과 ${nm(9)}님이 회원님의 게시물을 좋아합니다.`, ago: "6일" },
  ];
  const heart = `<em class="nhrt">${K("likeOn")}</em>`;
  $("#notifBody").innerHTML =
    `<button class="nreq"><span class="nav2"><i class="av"></i><i class="av"></i></span><p><b>팔로우 요청</b><small>${NAMES[3 % NAMES.length]}님 외 7명</small></p><i class="bd"></i><span class="chev" data-k="chevR"></span></button>` +
    NOTI.map((n, i) => Array.isArray(n) ? `<p class="nhead">${n[0]}</p>` :
      `<div class="nrow${n.hl ? " hl" : ""}">
        ${n.ring ? `<span class="nav1"><span class="ring"><i class="av"></i></span>${heart}</span>` : `<span class="nav2"><i class="av"></i><i class="av"></i>${heart}</span>`}
        <p>${n.t} <small>${n.ago}</small>${n.msg ? `<span class="nmsg">메시지</span>` : ""}</p>
        <span class="nth">${img(pick(i * 11 + 5))}</span>
      </div>`).join("");
  fill($("#notifBody"));

  // ---- 탐색 ----
  const XS = ALL.length ? ALL : Array.from({ length: 30 }, () => null);
  $("#xgrid").innerHTML = XS.slice(0, 60).map((it, i) => {
    const g = Math.floor(i / 5), p = i % 5;            // 5칸씩 한 묶음, 묶음마다 세로로 긴 칸 하나(왼쪽·오른쪽 번갈아)
    const tall = p === 0;
    const col = tall ? (g % 2 ? 3 : 1) : 0;
    return `<button class="xt${tall ? " tall" : ""}" data-x="${i}"${col ? ` style="grid-column:${col}"` : ""}>${img(it)}${tall ? `<span class="rb">${K("reelsOn")}</span>` : ""}</button>`;
  }).join("");
  function openPost(i, title, back) {
    $("#postTitle").textContent = title;
    const list = XS.slice(i).concat(XS.slice(0, i)).slice(0, 12);
    $("#postBody").innerHTML = list.map((it, j) => postHTML(it, i + j)).join("");
    fill($("#postBody"));
    $("#postBody").scrollTop = 0;
    $("#s-post").dataset.tab = back;
    go("post", back);
  }

  // ---- 프로필 ----
  function renderPGrid(t) {
    const g = $("#pgrid");
    g.className = "pgrid" + (t === "reels" ? " r" : "");
    g.innerHTML = t === "grid" ? "<i></i>".repeat(12) : t === "reels" ? "<i></i>".repeat(6) : `<p class="pempty">아직 없습니다</p>`;
    document.querySelectorAll("#ptabs button").forEach(b => {
      const on = b.dataset.pt === t; b.classList.toggle("on", on);
      const k = b.dataset.pt === "grid" ? (on ? "gridOn" : "grid") : b.dataset.pt === "tag" ? (on ? "tagOn" : "tag") : b.dataset.pt === "reels" ? (on ? "reelsOn" : "reels") : (on ? "repostOn" : "repost");
      b.firstElementChild.innerHTML = K(k);
    });
  }
  renderPGrid("grid");

  // ---- 탭 막대 (떠 있는 유리 알약) ----
  const tabbar = $("#tabbar"), pill = tabbar.querySelector(".pill");
  const TABS = ["home", "reels", "dm", "search", "profile"];
  const ICON = { home: ["tbHome2", "tbHomeOn"], reels: ["tbReels", "tbReelsOn"], dm: ["tbDm", "tbDmOn"], search: ["tbSearch", "tbSearchOn"] };
  let curTab = null;
  function paintTabs(tab) {
    const i = TABS.indexOf(tab);
    tabbar.querySelectorAll(".t").forEach(b => {
      const t = b.dataset.tab, on = t === tab;
      b.classList.toggle("on", on);
      b.setAttribute("aria-current", on ? "page" : "false");
      if (ICON[t]) (b.querySelector(".ic") || b.firstElementChild).innerHTML = K(ICON[t][on ? 1 : 0]);
    });
    if (curTab !== null && curTab !== tab) { pill.classList.remove("move"); void pill.offsetWidth; pill.classList.add("move"); }
    pill.style.setProperty("--i", Math.max(0, i));
    curTab = tab;
    tabbar.classList.toggle("dk", S.scr === "reels");
  }
  pill.addEventListener("animationend", () => pill.classList.remove("move"));
  const mini = on => tabbar.classList.toggle("mini", on);
  // 누르는 동안 살짝 커진다
  tabbar.addEventListener("pointerdown", () => { tabbar.classList.add("press"); mini(false); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => tabbar.addEventListener(ev, () => setTimeout(() => tabbar.classList.remove("press"), 120)));

  // 내리면 탭 막대가 작아지고 위쪽이 흐려진다. 홈은 내비 막대가 위로 숨는다. 올리면 돌아온다
  document.addEventListener("scroll", e => {
    const b = e.target;
    if (!b.classList || !b.classList.contains("body")) return;
    const sc = b.closest(".scr"); if (!sc || !sc.classList.contains("on")) return;
    const y = b.scrollTop, dy = y - (b._y || 0); b._y = y;
    sc.classList.toggle("scrolled", y > 2);
    if (y <= 10) { mini(false); sc.classList.remove("hidehead"); return; }
    if (y + b.clientHeight >= b.scrollHeight - 2 && dy < 0) return;   // 맨 아래에서 튕기는 것은 무시
    if (Math.abs(dy) < 4) return;
    const down = dy > 0;
    mini(down);
    if (sc.id === "s-home") sc.classList.toggle("hidehead", down && y > 80);
  }, true);

  // 크롬 계열에서만 가장자리 굴절. 지도: 빨강은 왼쪽→오른쪽, 초록은 위→아래로 커지고, 가운데는 흐린 회색(=밀지 않음)
  if (navigator.userAgentData && navigator.userAgentData.brands && navigator.userAgentData.brands.some(x => /Chromium/.test(x.brand))) {
    const map = `<svg xmlns="http://www.w3.org/2000/svg" width="354" height="62" viewBox="0 0 354 62">
      <defs><linearGradient id="r"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
      <linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient>
      <filter id="b" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <rect width="354" height="62" fill="url(#r)"/><rect width="354" height="62" fill="url(#g)" style="mix-blend-mode:screen"/>
      <rect x="12" y="10" width="330" height="42" rx="21" fill="#808000" filter="url(#b)"/></svg>`;
    document.getElementById("lensMap").setAttribute("href", "data:image/svg+xml;charset=utf-8," + encodeURIComponent(map));
    root.classList.add("lens");
  }

  // ---- 화면 이동 ----
  const NOTAB = new Set(["chat", "menu", "saved", "notif"]);   // 릴스는 어두운 유리 탭 막대를 띄운다
  const DARK = new Set(["reels", "saved"]);
  function go(scr, back) {
    if (back) S.from[scr] = back;
    const solo = scr === "reels" && S.from.reels === "saved";      // 저장됨에서 연 릴스: 탭 막대 대신 댓글 칸
    closePop(); SaveToast.hide();
    const el = $("#s-" + scr);
    if (el.tagName === "IFRAME") {
      const h = solo ? "#saved" : "#";
      if (!el.src) el.src = el.dataset.src + h;
      else if (scr === "reels") { const L = el.contentWindow.location; L.replace(L.pathname + L.search + h); }
    }
    document.querySelectorAll(".scr").forEach(s => s.classList.toggle("on", s === el));
    el.classList.toggle("full", solo || NOTAB.has(scr));
    phone.classList.toggle("notab", solo || NOTAB.has(scr));
    phone.classList.toggle("dark", DARK.has(scr));
    root.classList.toggle("dark", scr === "reels");               // 릴스만 상태 막대 뒤도 검정
    $('meta[name="theme-color"]').content = scr === "reels" ? "#000000" : "#ffffff";
    S.scr = scr;
    if (scr === "saved") tellSaved();
    if (window.SMOOTH && el.tagName !== "IFRAME") SMOOTH(el);
    paintTabs(el.dataset.tab);
    mini(false);
    const bd = el.querySelector && el.querySelector(".body");
    if (bd) { bd._y = bd.scrollTop; el.classList.toggle("scrolled", bd.scrollTop > 2); el.classList.remove("hidehead"); }
    // 릴스 영상은 릴스 화면에 있을 때만 돈다
    try { const rv = $("#s-reels").contentDocument && $("#s-reels").contentDocument.getElementById("vid"); if (rv && rv.src) scr === "reels" ? rv.play().catch(() => {}) : rv.pause(); } catch (_) {}
  }
  function back() {
    const to = S.from[S.scr] || "home";
    if (S.scr === "saved" && to === "reels") delete S.from.reels;   // 릴스 → 저장됨 → 릴스로 맴돌지 않게
    go(to);
  }
  function tab(t) {
    delete S.from[t];
    if (t === S.scr && t !== "reels") { const b = $("#s-" + t + " .body"); if (b) b.scrollTo({ top: 0, behavior: "smooth" }); return; }
    go(t);
  }

  // ---- 저장 (홈·탐색 게시물) ----
  function setSaved(art, on) {
    const key = art.dataset.key;
    on ? S.saved.add(key) : S.saved.delete(key);
    PICKS.delete(key);
    document.querySelectorAll(`.fp[data-key="${key}"] [data-act="save"]`).forEach(b => { b.innerHTML = K(on ? "saveOn" : "save"); b.setAttribute("aria-pressed", on); });
  }
  const COLS = ["UXUI", "타이포그래피", "모션그래픽", "브랜딩", "제품디자인", "튜토리얼", "디자인", "편집디자인"];
  const PICKS = new Map();                                         // 게시물마다 체크한 컬렉션
  let popArt = null;
  let REELSAVE = null;                                             // 릴스 화면(../reels)에서 저장했으면 담은 컬렉션 이름들
  const picked = key => [...(PICKS.get(key) || [])].map(i => COLS[i]);
  const thumb = key => { const it = ALL.find(o => String(o.k) === key); return it ? `${IMG}${it.f}.jpg` : ""; };
  // 저장됨(../app)에 방금 저장한 것과 켤 필터를 알린다. 아직 안 열렸으면 열린 다음에 보낸다
  const savedEl = $("#s-saved"); let savedReady = false, wait = null;
  const send = m => savedEl.contentWindow.postMessage(m, "*");
  savedEl.addEventListener("load", () => { if (!savedEl.src) return; savedReady = true; if (wait) { send(wait); wait = null; } });
  function tellSaved(open) {
    const list = [...S.saved].filter(k => /^\d+$/.test(k)).map(k => ({ k: +k, cols: picked(k) }));
    if (REELSAVE) list.push({ k: 0, cols: REELSAVE });
    const m = { ips: "saved", list, open };
    savedReady ? send(m) : wait = m;
  }
  // 알림의 '보기': 담은 컬렉션만 켠 저장됨으로 간다. 뒤로 누르면 보던 화면으로 돌아온다
  function openSaved(names) {
    if (S.scr === "reels" && S.from.reels === "saved") go("saved"); else go("saved", S.scr);
    tellSaved(names);
  }
  function openPop(btn) {
    popArt = btn.closest(".fp");
    const pr = phone.getBoundingClientRect(), br = btn.getBoundingClientRect();
    const sc = pr.width / phone.offsetWidth || 1;                  // 폰이 줄어 보일 때(높이 제한) 배율
    const cy = (br.top + br.height / 2 - pr.top) / sc, left = (br.left - pr.left) / sc;
    // 릴스처럼 아이콘 왼쪽에 붙이고 아래 끝은 아이콘 가운데보다 20px 아래. 위로 넘치면 내린다
    const bottom = Math.max(Math.min(phone.offsetHeight - (cy + 20), phone.offsetHeight - 323 - 60), 12);
    layer.innerHTML = `<div class="shield" data-act="shield"></div>
      <div class="pop" role="group" aria-label="컬렉션에 추가" style="left:${Math.max(8, left - 10 - 152)}px;bottom:${bottom}px"><div class="list">
        ${`<button class="m new" type="button"><i class="cpl"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 .75v12.5M.75 7h12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></i><span>새 컬렉션</span></button>`}
        ${COLS.map((n, i) => `<button class="m c" type="button" role="checkbox" aria-checked="false" data-c="${i}"><i class="cth"></i><span>${n}</span><i class="ck"><svg width="12" height="9" viewBox="0 0 12 9" fill="none"><path d="M1.2 4.6 4.5 7.8 10.8 1.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i></button>`).join("")}
      </div></div>`;
    const list = layer.querySelector(".list");
    list.addEventListener("scroll", () => list.parentNode.classList.toggle("end", list.scrollTop + list.clientHeight > list.scrollHeight - 8));
  }
  function closePop() { if (popArt) SaveToast.release(); layer.innerHTML = ""; popArt = null; }

  // ---- 클릭 ----
  document.addEventListener("click", e => {
    const t = e.target.closest("button,[data-act]"); if (!t) return;
    if (t.closest("#tabbar")) return tab(t.dataset.tab);
    if (t.hasAttribute("data-back")) return back();
    if (t.dataset.chat) return openChat(+t.dataset.chat);
    if (t.dataset.x) return openPost(+t.dataset.x, "탐색 탭", "search");
    if (t.dataset.pt) return renderPGrid(t.dataset.pt);
    if (t.dataset.open === "menu") return go("menu", "profile");
    if (t.dataset.open === "notif") return go("notif", "home");
    if (t.dataset.act === "csave") {
      const on = t.getAttribute("aria-pressed") !== "true", k = t.dataset.key;
      t.setAttribute("aria-pressed", on); t.innerHTML = K(on ? "saveOn" : "save");
      if (k) { on ? S.saved.add(k) : S.saved.delete(k); PICKS.delete(k); }
      return on ? SaveToast.show({ img: thumb(k), view: () => openSaved([]) }) : SaveToast.hide();
    }
    if (t.dataset.open === "saved") return go("saved", S.scr === "search" ? "search" : "menu");  // 탐색 검색칸 옆 저장 아이콘에서도 연다
    switch (t.dataset.act) {
      case "like": {
        const art = t.closest(".fp"), key = art.dataset.key, on = !S.liked.has(key);
        on ? S.liked.add(key) : S.liked.delete(key);
        t.classList.toggle("liked", on); t.innerHTML = K(on ? "likeOn" : "like");
        const n = t.parentNode.lastChild; n.textContent = fmt(+n.textContent.replace(/\D/g, "") + (on ? 1 : -1));
        return;
      }
      case "save": {
        const art = t.closest(".fp"), on = S.saved.has(art.dataset.key);
        // 릴스와 같다. 누르면 바로 저장되고 컬렉션 메뉴가 뜬다. 바깥을 누르면 닫히고, 저장된 것을 누르면 취소
        setSaved(art, !on);
        if (on) { SaveToast.hide(); return; }
        openPop(t);
        const key = art.dataset.key;
        SaveToast.show({ img: thumb(key), hold: true, view: () => openSaved(picked(key)) });
        return;
      }
      case "shield": return closePop();
    }
    if (t.dataset.c && popArt) {
      const key = popArt.dataset.key, set = PICKS.get(key) || new Set(), i = +t.dataset.c;
      set.has(i) ? set.delete(i) : set.add(i); PICKS.set(key, set);
      t.setAttribute("aria-checked", set.has(i));
      SaveToast.names(picked(key));
    }
  });

  // 끼운 화면(릴스·저장됨)에서 오는 신호
  addEventListener("message", e => {
    const d = e.data; if (!d) return;
    if (d.ips === "reelsave") { REELSAVE = d.on ? d.cols : null; return; }
    if (d.ips !== "go") return;
    if (d.to === "back") { if (S.scr === "saved" && !S.from.saved) S.from.saved = "menu"; return back(); }
    if (d.to === "saved") return openSaved(d.cols);
    if (d.to === "reels") return;
    if (d.to === "reel") return go("reels", "saved");
    tab(d.to);
  });

  addEventListener("keydown", e => { if (e.key === "Escape") { if (layer.innerHTML) closePop(); else if (S.from[S.scr]) back(); } });

  go("home");

  // ---- 홈 화면 앱(PWA): 인터넷 없이도 열리게 ../sw.js 를 등록한다 ----
  // 배포한 주소(https)에서만. 이 PC에서 시험할 때는 주소에 ?sw 를 붙인다(고치는 중인 파일이 담기지 않게)
  if ("serviceWorker" in navigator && (location.protocol === "https:" || /[?&]sw\b/.test(location.search)))
    navigator.serviceWorker.register("../sw.js").catch(() => {});
})();
