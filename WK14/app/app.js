// 저장됨 — 지금과 새 화면. 데이터는 data.js(window.SAVED), 썸네일은 ../ut/capture/tiles/ (로컬에만 있음)
(() => {
  const IMG = window.TILE_BASE || "../ut/capture/tiles/";   // 아티팩트 사본은 index.html에서 "tiles/"로 바꾼다
  const TODAY = new Date(2026, 11, 8);
  const ALL = window.SAVED || [];
  const BY = new Map(ALL.map(it => [it.k, it]));
  const hearts = new Set(ALL.filter(it => it.h).map(it => it.k));

  const S = {
    // #asis / #tobe (예전 주소 ?mode=asis 도 받음). 아티팩트 주소는 # 만 넘긴다
    mode: (location.hash.slice(1) || new URLSearchParams(location.search).get("mode")) === "asis" ? "asis" : "tobe",
    cols: 3, sort: "new", heartOnly: false,
  };
  const $ = s => document.querySelector(s);
  const phone = $("#phone"), scroll = $("#scroll"), grid = $("#grid"), tools = $("#tools");
  const post = $("#post"), feed = $("#feed"), layer = $("#layer");

  // ---- 아이콘 (직접 그린 것) ----
  const I = {
    cal: c => `<svg width="14" height="14" viewBox="0 0 12 12" fill="none"><rect x="1.5" y="2.5" width="9" height="8" rx="1.5" stroke="${c}"/><path d="M1.5 5h9M4 1.5v2M8 1.5v2" stroke="${c}"/></svg>`,
    caret: c => `<svg width="9" height="9" viewBox="0 0 8 8" fill="none"><path d="M1.5 3l2.5 2.5L6.5 3" stroke="${c}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    sort: c => `<svg width="14" height="14" viewBox="0 0 12 12" fill="none"><path d="M3.5 2v8M1.5 8l2 2 2-2M8.5 10V2M6.5 4l2-2 2 2" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    heart: (c, s = 14) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.9 4.5 6.7 4.5c2.2 0 3.9 1.3 5.3 3.1 1.4-1.8 3.1-3.1 5.3-3.1 3.8 0 5.8 4 4.3 7.3C19.5 16.4 12 21 12 21z" fill="${c}"/></svg>`,
    heartO: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.3-9-8.6C1.6 8.3 3.5 4.8 6.9 4.8c2 0 3.6 1.2 5.1 3 1.5-1.8 3.1-3 5.1-3 3.4 0 5.3 3.5 3.9 6.6-2 4.3-9 8.6-9 8.6z" stroke="#000" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    comment: `<svg width="25" height="25" viewBox="0 0 24 24" fill="none"><path d="M20.5 12a8.5 8.5 0 1 1-3.2-6.6A8.5 8.5 0 0 1 20.5 12z" stroke="#000" stroke-width="1.8"/><path d="M17.5 18.5l3.5 2.5-1-4" stroke="#000" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    repost: `<svg width="25" height="25" viewBox="0 0 24 24" fill="none"><path d="M5 11V9a3 3 0 0 1 3-3h10M15 3l3 3-3 3M19 13v2a3 3 0 0 1-3 3H6M9 21l-3-3 3-3" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    send: `<svg width="25" height="25" viewBox="0 0 24 24" fill="none"><path d="M21 3L3 10l7 3 3 7 8-17z" stroke="#000" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    bookmark: (fill = "#000", s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 3h14v18l-7-5.5L5 21z" fill="${fill}" stroke="${fill === "none" ? "#000" : fill}" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    more: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M3 8h16M3 14h11" stroke="#000" stroke-width="2" stroke-linecap="round"/></svg>`,
    minus: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7" stroke="#000" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    plus: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6 2.5v7" stroke="#000" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 12 12" fill="none"><path d="M2 6.5l2.5 2.5L10 3.5" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  // ---- 날짜 ----
  const ymd = d => d.split("-").map(Number);
  const fullDate = d => { const [y, m, dd] = ymd(d); return `${y}년 ${m}월 ${dd}일`; };
  const monthKey = d => d.slice(0, 7);
  const monthName = k => { const [y, m] = ymd(k); return `${y}년 ${m}월`; };
  function ago(d) {
    const [y, m, dd] = ymd(d);
    const days = Math.round((TODAY - new Date(y, m - 1, dd)) / 864e5);
    if (days <= 0) return "오늘";
    if (days < 7) return `${days}일 전`;
    if (days < 35) return `${Math.floor(days / 7)}주 전`;
    return y === TODAY.getFullYear() ? `${m}월 ${dd}일` : `${y}년 ${m}월 ${dd}일`;
  }
  const num = n => n.toLocaleString("ko-KR");

  // ---- 지금 보이는 목록 ----
  function list() {
    let a = ALL.slice();
    if (S.mode === "tobe") {
      if (S.heartOnly) a = a.filter(it => hearts.has(it.k));
      if (S.sort === "old") a.reverse();
    }
    return a;
  }

  // ---- 격자 ----
  function tileHTML(it, badge) {
    return `<button class="tile" data-k="${it.k}"><img src="${IMG}${it.f}.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove();this.parentNode&&this.parentNode.classList.add('noimg')">${badge && hearts.has(it.k) ? `<span class="hb">${I.heart("#ff3040", "100%")}</span>` : ""}</button>`;
  }
  function renderGrid() {
    const tobe = S.mode === "tobe", a = list();
    grid.style.setProperty("--cols", tobe ? S.cols : 3);
    grid.dataset.cols = tobe ? S.cols : 3;
    if (!a.length) { grid.innerHTML = `<p class="empty">하트한 저장물이 없어요</p>`; return; }
    if (!tobe) { grid.innerHTML = a.map(it => tileHTML(it, false)).join(""); return; }
    const out = []; let cur = null, buf = [];
    const flush = () => { if (!cur) return; out.push(`<h3 class="mh" id="m-${cur}">${monthName(cur)}<small>${buf.length}개</small></h3>`, ...buf.map(it => tileHTML(it, true)), `<i class="mgap"></i>`); };
    for (const it of a) { const mk = monthKey(it.d); if (mk !== cur) { flush(); cur = mk; buf = []; } buf.push(it); }
    flush();
    grid.innerHTML = out.join("");
  }
  function renderTools() {
    tools.hidden = S.mode !== "tobe";
    if (tools.hidden) return;
    const nh = hearts.size;
    tools.innerHTML =
      `<button class="chip" data-act="date">${I.cal("#000")}날짜로 이동${I.caret("#000")}</button>` +
      `<button class="chip${S.sort === "old" ? " dark" : ""}" data-act="sort">${I.sort(S.sort === "old" ? "#fff" : "#000")}${S.sort === "old" ? "오래된 순" : "최근 저장순"}${I.caret(S.sort === "old" ? "#fff" : "#000")}</button>` +
      `<button class="chip${S.heartOnly ? " dark" : ""}" data-act="heart">${I.heart("#ff3040")}${S.heartOnly ? `하트 ${nh}` : "하트"}</button>` +
      `<span class="sp"></span>` +
      `<span class="zoom"><button data-act="out" aria-label="작게" ${S.cols >= 7 ? "disabled" : ""}>${I.minus}</button><span>${S.cols}열</span><button data-act="in" aria-label="크게" ${S.cols <= 3 ? "disabled" : ""}>${I.plus}</button></span>`;
  }
  function render() {
    document.querySelectorAll(".mode button").forEach(b => b.classList.toggle("on", b.dataset.mode === S.mode));
    renderTools(); renderGrid();
  }

  // 확대·축소: 맨 위에 보이던 칸이 그대로 위에 오게
  const toolsBottom = () => (S.mode === "tobe" ? tools : grid).getBoundingClientRect()[S.mode === "tobe" ? "bottom" : "top"];
  function setCols(n) {
    n = Math.max(3, Math.min(7, n)); if (n === S.cols) return;
    const tb = toolsBottom();
    const anchor = [...grid.querySelectorAll(".tile")].find(t => t.getBoundingClientRect().bottom > tb + 4);
    const k = anchor && anchor.dataset.k, off = anchor ? anchor.getBoundingClientRect().top : 0;
    S.cols = n; render();
    const now = k && grid.querySelector(`.tile[data-k="${k}"]`);
    if (now) scroll.scrollTop += now.getBoundingClientRect().top - Math.max(off, tb + (S.mode === "tobe" ? 40 : 0));
  }
  const zoomIn = () => setCols(S.cols === 7 ? 5 : 3);
  const zoomOut = () => setCols(S.cols === 3 ? 5 : 7);

  // 두 손가락 오므리기 / PC는 ctrl+휠
  let pinch0 = 0;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  scroll.addEventListener("touchstart", e => { if (S.mode === "tobe" && e.touches.length === 2) pinch0 = dist(e.touches); }, { passive: true });
  scroll.addEventListener("touchmove", e => {
    if (!pinch0 || e.touches.length !== 2) return;
    e.preventDefault();
    const r = dist(e.touches) / pinch0;
    if (r > 1.3) { zoomIn(); pinch0 = dist(e.touches); } else if (r < 0.77) { zoomOut(); pinch0 = dist(e.touches); }
  }, { passive: false });
  scroll.addEventListener("touchend", e => { if (e.touches.length < 2) pinch0 = 0; });
  let wheelAcc = 0;
  scroll.addEventListener("wheel", e => {
    if (!e.ctrlKey || S.mode !== "tobe") return;
    e.preventDefault(); wheelAcc += e.deltaY;
    if (wheelAcc < -60) { zoomIn(); wheelAcc = 0; } else if (wheelAcc > 60) { zoomOut(); wheelAcc = 0; }
  }, { passive: false });

  // ---- 시트와 메뉴 ----
  const closeLayer = () => { layer.innerHTML = ""; };
  function openDateSheet() {
    const a = list(), cnt = new Map();
    a.forEach(it => cnt.set(monthKey(it.d), (cnt.get(monthKey(it.d)) || 0) + 1));
    const ks = ALL.map(it => monthKey(it.d)); const hi = ks[0], lo = ks[ks.length - 1];
    const months = [];
    for (let [y, m] = ymd(hi); `${y}-${String(m).padStart(2, "0")}` >= lo; m--) { if (m === 0) { y--; m = 12; } months.push(`${y}-${String(m).padStart(2, "0")}`); }
    if (S.sort === "old") months.reverse();
    const years = [...new Set(months.map(k => k.slice(0, 4)))];
    layer.innerHTML = `<div class="dim" data-act="close"><div class="sheet"><div class="grab"></div><h4>날짜로 이동</h4>${years.map(y =>
      `<h5>${y}년</h5><div class="ms">${months.filter(k => k.startsWith(y)).map(k =>
        `<button data-month="${k}" ${cnt.get(k) ? "" : "disabled"}>${+k.slice(5)}월<small>${cnt.get(k) || 0}개</small></button>`).join("")}</div>`).join("")}</div></div>`;
  }
  function goMonth(k) {
    closeLayer();
    const h = document.getElementById("m-" + k); if (!h) return;
    scroll.scrollTop += h.getBoundingClientRect().top - tools.getBoundingClientRect().bottom;
  }
  function openSortMenu(chip) {
    const p = phone.getBoundingClientRect(), c = chip.getBoundingClientRect();
    layer.innerHTML = `<div class="clear" data-act="close"></div><div class="menu" style="left:${c.left - p.left}px;top:${c.bottom - p.top + 6}px">` +
      [["new", "최근 저장순"], ["old", "오래된 순"]].map(([v, l]) => `<button data-sort="${v}" class="${S.sort === v ? "on" : ""}">${l}${S.sort === v ? I.check : ""}</button>`).join("") + `</div>`;
  }

  // ---- 게시물 열기 ----
  const stack = [];
  const accHue = a => [...a].reduce((s, ch) => s + ch.charCodeAt(0) * 7, 0) % 360;
  function relHTML(it) {
    const same = ALL.filter(o => o.a === it.a && o.k !== it.k).sort((x, y) => y.d.localeCompare(x.d));
    const near = it.near.map(k => BY.get(k)).filter(Boolean);
    const row = (title, sub, arr) => arr.length ? `<div class="rel"><h3>${title}<small>${sub}</small></h3><div class="rrow">${arr.map(o =>
      `<div class="rt">${tileHTML(o, true)}<small>${fullDate(o.d)}</small></div>`).join("")}</div></div>` : "";
    return row("같은 계정에서 저장한 것", `${same.length}개`, same) + row("비슷한 때 저장한 비슷한 것", "앞뒤 3주", near);
  }
  function postHTML(it) {
    const tobe = S.mode === "tobe", h = hearts.has(it.k);
    const liker = `계정 ${(it.k * 37) % 300 + 3}`;
    return `<article class="pitem" data-k="${it.k}">
      <div class="acc"><span class="av" style="--h:${accHue(it.a)}"><i></i></span><b>${it.a}</b><button class="follow">팔로잉</button><button class="more" aria-label="더 보기">${I.more}</button></div>
      <div class="pimg"><img src="${IMG}${it.f}.jpg" alt="" decoding="async" onerror="this.remove()"></div>
      <div class="acts"><span>${I.heartO}${num(it.likes)}</span><span>${I.comment}</span><span>${I.repost}${Math.max(1, Math.round(it.likes / 85))}</span><span>${I.send}</span><span class="bm">${I.bookmark()}</span></div>
      <p class="likes"><b>${liker}</b>님 외 여러 명이 좋아합니다</p>
      <p class="cap"><b>${it.a}</b> 게시물 설명 자리<span class="m">... 더 보기</span></p>
      <p class="when">${ago(it.d)} · 번역 보기</p>
      ${tobe ? `<div class="sinfo">${I.bookmark("#3c3c3c", 16)}${fullDate(it.d)}에 저장<button class="hbtn${h ? " on" : ""}" data-heart="${it.k}">${I.heart(h ? "#ff3040" : "#c7c7c7")}하트</button></div>${relHTML(it)}` : ""}
      <div class="sep"></div>
    </article>`;
  }
  function fillFeed(n) {
    const top = stack[stack.length - 1];
    const end = Math.min(top.order.length, top.shown + n);
    feed.insertAdjacentHTML("beforeend", top.order.slice(top.shown, end).map(k => postHTML(BY.get(k))).join(""));
    top.shown = end;
  }
  function showTop() {
    const top = stack[stack.length - 1];
    const n = Math.max(4, top.shown - top.idx);
    feed.innerHTML = ""; top.shown = top.idx; fillFeed(n);
    feed.scrollTop = top.scroll || 0;
  }
  function openPost(k, from) {
    if (stack.length) stack[stack.length - 1].scroll = feed.scrollTop;
    let order = (from || list()).map(it => it.k);
    if (!order.includes(k)) order = ALL.map(it => it.k);
    const idx = order.indexOf(k);
    stack.push({ order, idx, shown: idx, scroll: 0 });
    post.hidden = false; feed.innerHTML = ""; feed.scrollTop = 0; fillFeed(4);
  }
  function backPost() {
    stack.pop();
    if (stack.length) showTop(); else { post.hidden = true; feed.innerHTML = ""; if (S.mode === "tobe") { renderTools(); renderGrid(); } }
  }
  feed.addEventListener("scroll", () => {
    const top = stack[stack.length - 1];
    if (top && top.shown < top.order.length && feed.scrollTop + feed.clientHeight > feed.scrollHeight - 1200) fillFeed(4);
  });

  // ---- 클릭 ----
  document.addEventListener("click", e => {
    const t = e.target.closest("button,[data-act]"); if (!t) return;
    if (t.dataset.mode) { S.mode = t.dataset.mode; try { history.replaceState(null, "", "#" + S.mode); } catch (_) {} stack.length = 0; post.hidden = true; closeLayer(); scroll.scrollTop = 0; render(); return; }
    if (t.dataset.month) return goMonth(t.dataset.month);
    if (t.dataset.sort) { S.sort = t.dataset.sort; closeLayer(); render(); scroll.scrollTop = 0; return; }
    if (t.dataset.heart) {
      const k = +t.dataset.heart; hearts.has(k) ? hearts.delete(k) : hearts.add(k);
      const on = hearts.has(k);
      document.querySelectorAll(`[data-heart="${k}"]`).forEach(b => { b.classList.toggle("on", on); b.innerHTML = `${I.heart(on ? "#ff3040" : "#c7c7c7")}하트`; });
      return;
    }
    if (t.classList.contains("tile")) {
      const k = +t.dataset.k;
      return openPost(k, t.closest("#feed") ? null : list());
    }
    if (t.id === "postBack") return backPost();
    switch (t.dataset.act) {
      case "close": if (e.target === t) closeLayer(); return;
      case "date": return openDateSheet();
      case "sort": return openSortMenu(t);
      case "heart": S.heartOnly = !S.heartOnly; render(); scroll.scrollTop = Math.min(scroll.scrollTop, grid.offsetTop - 160); return;
      case "in": return zoomIn();
      case "out": return zoomOut();
    }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { if (layer.innerHTML) closeLayer(); else if (!post.hidden) backPost(); } });

  render();
})();
