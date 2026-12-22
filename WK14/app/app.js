// 저장됨. 데이터는 data.js(window.SAVED), 썸네일은 ../ut/capture/tiles/ (로컬에만 있음)
(() => {
  const IMG = window.TILE_BASE || "../ut/capture/tiles/";   // 아티팩트 사본은 index.html에서 "tiles/"로 바꾼다
  const TODAY = new Date(2026, 11, 8);
  // 맨 앞 저장물은 릴스(../reels 의 영상). 누르면 게시물이 아니라 릴스 화면이 열린다. 사용자가 공개하기로 한 영상이다(2026-12-22)
  const REEL_D = "2026-12-08";
  const REEL = { k: 0, v: "../reels/media/reel1.mp4", d: REEL_D, h: 0, likes: 639, near: [], a: "username" };
  const pic = it => it.v ? "../reels/reel1.jpg" : `${IMG}${it.f}.jpg`;
  const ALL = [REEL, ...(window.SAVED || [])];
  const BY = new Map(ALL.map(it => [it.k, it]));
  const favs = new Set(ALL.filter(it => it.h).map(it => it.k));

  const S = {
    cols: 3, sort: "new", favOnly: false,
    col: null, from: "",      // 새 화면: 들어가 있는 컬렉션과 온 곳(cview = 컬렉션 목록)
    f: [],                    // 필터로 고른 컬렉션(고른 순서). 비어 있으면 ALL
    pick: null,               // 옮기기·나누기: 고른 저장물(Set). null 이면 고르는 중이 아님
    job: "split",             // 고른 다음 할 일: move(옮기기) 또는 split(나누기)
    csel: null,               // 컬렉션 목록에서 고른 컬렉션(Set). null 이면 고르는 중이 아님
  };
  const $ = s => document.querySelector(s);
  const phone = $("#phone"), scroll = $("#scroll"), grid = $("#grid"), tools = $("#tools");
  const post = $("#post"), feed = $("#feed"), layer = $("#layer");

  // ---- 아이콘 ----
  // 머리 단추와 게시물은 앱 전체와 같은 아이콘(../proto/kit.js), 나머지 작은 것은 직접 그린 것
  const K = n => (window.KIT && KIT[n]) || "";
  document.querySelectorAll("[data-i]").forEach(el => { el.innerHTML = K(el.dataset.i); });
  const I = {
    cal: c => `<svg width="14" height="14" viewBox="0 0 12 12" fill="none"><rect x="1.5" y="2.5" width="9" height="8" rx="1.5" stroke="${c}"/><path d="M1.5 5h9M4 1.5v2M8 1.5v2" stroke="${c}"/></svg>`,
    caret: c => `<svg width="9" height="9" viewBox="0 0 8 8" fill="none"><path d="M1.5 3l2.5 2.5L6.5 3" stroke="${c}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    sort: c => `<svg width="14" height="14" viewBox="0 0 12 12" fill="none"><path d="M3.5 2v8M1.5 8l2 2 2-2M8.5 10V2M6.5 4l2-2 2 2" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    star: (on = true, s = 14) => `<svg width="${s}" height="${s}" viewBox="1 1 22 22"><path d="M12 2.6 14.9 8.5 21.4 9.45 16.7 14.05 17.8 20.55 12 17.5 6.2 20.55 7.3 14.05 2.6 9.45 9.1 8.5Z" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,   // 즐겨찾기
    bookmark: (fill = "#000", s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 3h14v18l-7-5.5L5 21z" fill="${fill}" stroke="${fill === "none" ? "#000" : fill}" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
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

  // ---- 컬렉션 (이 창에서만 바뀐다. 새로 고치면 처음 값) ----
  let COLS = (window.COLLECTIONS || []).map((c, i) => ({ id: i + 1, n: c.n, ks: c.ks.slice() })), nextId = COLS.length + 1;
  const colOf = id => COLS.find(c => c.id === id);
  const cover = c => { const it = ALL.find(o => c.ks.includes(o.k)); return it ? `<img src="${pic(it)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ""; };
  const esc = t => t.replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  // (으)로: 받침이 있으면 '으로', 없거나 ㄹ 받침이면 '로'
  const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xac00, f = c >= 0 && c < 11172 ? c % 28 : 0; return w + (f && f !== 8 ? "으로" : "로"); };

  // ---- 지금 보이는 목록 ----
  function base() {
    const c = S.col && colOf(S.col); if (!c && !S.f.length) return ALL.slice();
    const has = new Set(c ? c.ks : S.f.flatMap(id => colOf(id).ks)); return ALL.filter(it => has.has(it.k));
  }
  function list() {
    let a = base();
    if (S.favOnly) a = a.filter(it => favs.has(it.k));
    if (S.sort === "old") a.reverse();
    return a;
  }

  // ---- 격자 ----
  const CK = `<svg width="12" height="9" viewBox="0 0 12 9" fill="none"><path d="M1.2 4.6 4.5 7.8 10.8 1.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const RI = `<svg class="ri" viewBox="0 0 15 17" fill="none"><rect width="15" height="17" rx="4.5" fill="#fff"/><path d="M5.4 5.6v5.8a.5.5 0 0 0 .76.43l4.7-2.9a.5.5 0 0 0 0-.86l-4.7-2.9a.5.5 0 0 0-.76.43Z" fill="#000"/></svg>`;   // 릴스 표시(다른 칸은 사진에 이미 있다)
  function tileHTML(it, badge) {
    const on = S.pick && S.pick.has(it.k);
    return `<button class="tile${on ? " on" : ""}" data-k="${it.k}"><img src="${pic(it)}" alt="" loading="lazy" decoding="async" onerror="this.remove();this.parentNode&&this.parentNode.classList.add('noimg')">${it.v ? RI : ""}${badge && favs.has(it.k) ? `<span class="fv">${I.star(true, "100%")}</span>` : ""}${S.pick ? `<i class="ck">${CK}</i>` : ""}</button>`;
  }
  function renderGrid() {
    const a = list();
    grid.style.setProperty("--cols", S.cols);
    grid.dataset.cols = S.cols;
    if (!a.length) { grid.innerHTML = `<p class="empty">${S.favOnly ? "즐겨찾기한 저장물이 없어요" : "저장물이 없어요"}</p>`; return; }
    const out = []; let cur = null, buf = [];
    const flush = () => { if (!cur) return; out.push(`<h3 class="mh" id="m-${cur}">${monthName(cur)}<small>${buf.length}개</small>${S.pick ? `<button class="link" data-mall="${cur}">${buf.every(it => S.pick.has(it.k)) ? "선택 해제" : "모두 선택"}</button>` : ""}</h3>`, ...buf.map(it => tileHTML(it, true)), `<i class="mgap"></i>`); };
    for (const it of a) { const mk = monthKey(it.d); if (mk !== cur) { flush(); cur = mk; buf = []; } buf.push(it); }
    flush();
    grid.innerHTML = out.join("");
  }
  function renderTools() {
    tools.innerHTML =
      `<button class="chip" data-act="date">${I.cal("#000")}날짜로 이동${I.caret("#000")}</button>` +
      `<button class="chip${S.sort === "old" ? " dark" : ""}" data-act="sort">${I.sort(S.sort === "old" ? "#fff" : "#000")}${S.sort === "old" ? "오래된 순" : "최근 저장순"}${I.caret(S.sort === "old" ? "#fff" : "#000")}</button>` +
      `<button class="chip${S.favOnly ? " dark" : ""}" data-act="fav">${I.star(S.favOnly)}즐겨찾기</button>` +
      `<span class="sp"></span>` +
      `<span class="zoom"><button data-act="in" aria-label="열 줄이기" ${S.cols <= 3 ? "disabled" : ""}>${I.minus}</button><span>${S.cols}열</span><button data-act="out" aria-label="열 늘리기" ${S.cols >= 7 ? "disabled" : ""}>${I.plus}</button></span>`;
  }
  function render() {
    S.f = S.f.filter(colOf);                                 // 합쳐지거나 나뉘어 없어진 컬렉션은 필터에서도 뺀다
    renderHead(); renderFilter(); renderTools(); renderGrid(); renderBar();
  }

  // 머리줄과 컬렉션 자리: 저장됨 전체 / 컬렉션 안 / 나누기(고르는 중)
  function renderHead() {
    const c = S.col ? colOf(S.col) : null;
    $("#list").classList.toggle("incol", !!c);
    $("#listTtl").innerHTML = S.pick ? `${S.pick.size}개 선택됨` : c ? `${esc(c.n)}<small>${c.ks.length}개</small>` : "저장됨";
    const back = $("#listBack");
    c ? back.removeAttribute("data-go") : back.setAttribute("data-go", "back");   // 컬렉션 안에서는 앱 밖으로 나가지 않는다
    $("#listR").hidden = !!c;
    $("#listAct").innerHTML = S.pick ? `<button class="txt" data-act="pcancel">취소</button>` : c ? `<button class="circ" data-act="cmenu" aria-label="컬렉션 메뉴">${K("options")}</button>` : "";
  }

  // ---- 컬렉션 필터 ----
  // 고른 알약은 맨 앞 알약(ALL) 안으로 미끄러져 들어가 붙고 체크가 생긴다. 다시 누르면 떨어져 나온다. ALL 을 누르면 모두 풀린다
  // 흰 모양(#goo, 물방울 효과)과 글자 단추(.gl)를 따로 두고 같은 자리로 옮긴다
  const gf = $("#gf"), goo = $("#goo"), gfin = $("#gfin"), gfAll = $("#gfAll"), chips = new Map();   // 컬렉션 id → { b: 단추, i: 모양 }
  const X0 = 16, GAP = 8, LAP = 8;                                                // 왼쪽 여백, 알약 사이, 붙었을 때 겹치는 폭
  $("#gfN").innerHTML = [0, 1, 2].map(() => `<i><u>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].join("<br>")}</u></i>`).join("");
  gfAll.firstElementChild.innerHTML = CK;
  const still = matchMedia("(prefers-reduced-motion:reduce)");
  let raf = 0, last = 0;
  const main = { x: X0, tx: X0, vx: 0, w: 0, tw: 0, vw: 0, i: goo.firstElementChild };
  const draw = c => { const t = `translateX(${c.x.toFixed(2)}px)`; c.i.style.transform = t; c.i.style.width = Math.max(0, c.w).toFixed(2) + "px"; if (c.b) c.b.style.transform = t; };
  // 자리와 폭을 용수철처럼 옮긴다. 모양과 글자가 늘 같은 자리에 있게 직접 계산한다
  function tick(now) {
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; let busy = false;
    for (const c of [main, ...chips.values()]) {
      for (const [p, t, v] of [["x", "tx", "vx"], ["w", "tw", "vw"]]) {
        c[v] += ((c[t] - c[p]) * 240 - c[v] * 25) * dt; c[p] += c[v] * dt;
        if (Math.abs(c[t] - c[p]) < .1 && Math.abs(c[v]) < 2) { c[p] = c[t]; c[v] = 0; } else busy = true;
      }
      draw(c);
    }
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  const chipW = (b, on) => b.lastElementChild.offsetWidth + (on ? 46 : 28);        // 글자 + 양쪽 14, 고르면 체크 18 만큼 넓어진다
  function renderFilter() {
    if (S.col) return;
    const snap = !main.w || still.matches;                                         // 처음에는 움직이지 않고 제자리에 놓는다
    for (const [id, c] of chips) if (!colOf(id)) { c.b.remove(); c.i.remove(); chips.delete(id); }
    for (const c of COLS) if (!chips.has(c.id)) {
      const b = document.createElement("button"), i = document.createElement("i");
      b.className = "gl"; b.dataset.f = c.id; b.innerHTML = `<i class="gk">${CK}</i><span>${esc(c.n)}</span>`; gfin.appendChild(b); goo.appendChild(i);
      chips.set(c.id, { b, i, x: main.x + main.w, tx: 0, vx: 0, w: chipW(b, false), tw: 0, vw: 0 });
    }
    const any = S.f.length > 0, put = (c, x, on) => { c.tx = x; c.tw = chipW(c.b, on); c.b.classList.toggle("on", on); c.b.setAttribute("aria-pressed", on); return x + c.tw; };
    gfAll.classList.toggle("on", !any); gfAll.classList.toggle("sel", any); gfAll.setAttribute("aria-pressed", !any); gfAll.setAttribute("aria-label", "전체 보기");
    main.i.classList.toggle("sel", any);
    let x = X0 + chipW(gfAll, !any);
    for (const id of S.f) x = put(chips.get(id), x - LAP, true);
    main.tw = x - X0; x += GAP;
    for (const c of COLS) if (!S.f.includes(c.id)) x = put(chips.get(c.id), x, false) + GAP;
    gfin.style.width = x - GAP + X0 + "px";
    if (snap) for (const c of [main, ...chips.values()]) { c.x = c.tx; c.w = c.tw; c.vx = c.vw = 0; draw(c); }
    else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    const n = list().length, ds = String(n);                                       // 지금 보이는 개수. 숫자가 굴러가며 바뀐다
    $("#gfN").parentElement.setAttribute("aria-label", `컬렉션, 게시물 ${n}개`);
    $("#gfN").querySelectorAll("i").forEach((el, k) => {
      const d = ds[k - (3 - ds.length)]; el.classList.toggle("no", d === undefined); el.firstElementChild.style.transform = `translateY(${-10 * (d || 0)}%)`;
    });
  }
  new ResizeObserver(() => renderFilter()).observe(gf);                            // 숨어 있다가 열리거나 폭이 바뀌면 글자 폭을 다시 잰다
  document.fonts.ready.then(() => renderFilter());
  // 고른 알약들이 붙은 자리의 오른쪽 끝이 화면 안에 보이게
  const showPicked = how => gf.scrollTo({ left: Math.max(0, X0 + main.tw - gf.clientWidth + 60), behavior: how });
  function pickFilter(id) {
    S.f = S.f.includes(id) ? S.f.filter(o => o !== id) : [...S.f, id];
    renderFilter(); renderTools(); renderGrid(); showPicked("smooth");
  }

  // ---- 컬렉션 목록 ----
  const cview = $("#cview"), bar = $("#bar");
  function renderCols() {
    const sel = S.csel;
    $("#cTtl").textContent = sel ? `${sel.size}개 선택됨` : "컬렉션 관리";
    $("#cSel").textContent = sel ? "취소" : "선택";
    $("#cgrid").innerHTML = COLS.map(c => `<button class="cc${sel && sel.has(c.id) ? " on" : ""}" data-col="${c.id}" ${sel ? `aria-pressed="${sel.has(c.id)}"` : ""}><i class="cv">${cover(c)}${sel ? `<i class="ck">${CK}</i>` : ""}</i><b>${esc(c.n)}</b><small>${c.ks.length}개</small></button>`).join("");
    renderBar();
  }
  function openCols() { S.csel = null; cview.hidden = false; renderCols(); }
  function closeCols() { S.csel = null; cview.hidden = true; render(); }
  function openCol(id, from) {
    S.col = id; S.from = from; S.pick = null; S.favOnly = false; S.sort = "new";
    cview.hidden = true; render(); scroll.scrollTop = 0;
  }
  function leaveCol() {
    const f = S.from; S.col = null; S.pick = null; S.favOnly = false; S.sort = "new";
    render(); scroll.scrollTop = 0; if (f === "cview") openCols();
  }

  // ---- 아래 단추 줄: 옮기기·나누기·합치기 ----
  function renderBar() {
    let h = "";
    if (!cview.hidden && S.csel) {
      const cs = [...S.csel].map(colOf), n = cs.length;
      const names = cs.map(c => esc(c.n));
      const hint = n === 0 ? "옮기거나 나누려면 1개, 합치려면 2개 이상 선택하세요" : n === 1 ? `${names[0]}에서 옮기거나 나눈다` : `${names.slice(0, 3).join(" + ")}${n > 3 ? ` 외 ${n - 3}개` : ""} → 하나로 합친다`;
      const one = n === 1 && cs[0].ks.length > 0, b = (act, on, label) => `<button class="${on ? "pri" : ""}" data-act="${act}" ${on ? "" : "disabled"}>${label}</button>`;
      h = `<p>${hint}</p><div>${b("move", one, "옮기기")}${b("split", one, "나누기")}${b("merge", n >= 2, "합치기")}</div>`;
    } else if (cview.hidden && S.pick && S.job === "move") {
      const n = S.pick.size;
      h = `<p>${n ? `${esc(colOf(S.col).n)}에서 ${n}개를 옮긴다` : "옮길 게시물을 선택하세요"}</p><div><button class="${n ? "pri" : ""}" data-act="movego" ${n ? "" : "disabled"}>다른 컬렉션으로 옮기기</button></div>`;
    } else if (cview.hidden && S.pick) {
      const n = S.pick.size, all = colOf(S.col).ks.length, ok = n > 0 && n < all;
      h = `<p>${n === 0 ? "새 컬렉션으로 옮길 게시물을 선택하세요" : n === all ? "모두 선택하면 나눌 수 없어요" : `${esc(colOf(S.col).n)} ${all - n}개 + 새 컬렉션 ${n}개`}</p><div><button class="${ok ? "pri" : ""}" data-act="splitgo" ${ok ? "" : "disabled"}>새 컬렉션으로 나누기</button></div>`;
    }
    bar.innerHTML = h; bar.hidden = !h;
    phone.classList.toggle("hasbar", !!h);
  }

  // 이름 정하는 시트
  let sheetDone = null;
  function nameSheet(title, sub, names, value, btn, done) {
    sheetDone = done;
    layer.innerHTML = `<div class="dim" data-act="close"><div class="sheet nm"><div class="grab"></div><h4>${title}</h4><p>${sub}</p>
      <input id="nmIn" type="text" maxlength="20" placeholder="컬렉션 이름" aria-label="컬렉션 이름" autocomplete="off" value="${esc(value)}">
      ${names.length ? `<div class="nmc">${names.map(n => `<button class="chip${n === value ? " on" : ""}" data-nm="${esc(n)}">${esc(n)}</button>`).join("")}</div>` : ""}
      <button class="pri" data-act="nmok" ${value ? "" : "disabled"}>${btn}</button></div></div>`;
    const inp = $("#nmIn");
    inp.addEventListener("input", () => { $("[data-act=nmok]").disabled = !inp.value.trim(); layer.querySelectorAll("[data-nm]").forEach(b => b.classList.toggle("on", b.dataset.nm === inp.value.trim())); });
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing && inp.value.trim()) $("[data-act=nmok]").click(); });
    if (!value) inp.focus();
  }

  // 바꾸기 전 상태를 담아 두고 '되돌리기'를 띄운다
  let undoT = 0, before = null;
  function change(msg, fn) {
    before = COLS.map(c => ({ ...c, ks: c.ks.slice() }));
    fn();
    const u = $("#undo"); u.innerHTML = `<span>${msg}</span><button data-act="undo">되돌리기</button>`; u.hidden = false;
    clearTimeout(undoT); undoT = setTimeout(() => { u.hidden = true; }, 6000);
  }
  function undo() {
    if (!before) return;
    COLS = before; before = null; $("#undo").hidden = true;
    if (S.col && !colOf(S.col)) { S.col = null; S.from = ""; S.pick = null; cview.hidden = false; }
    if (S.csel) S.csel = null;
    render(); if (!cview.hidden) renderCols();
  }
  function merge() {
    const cs = COLS.filter(c => S.csel.has(c.id)), ks = [...new Set(cs.flatMap(c => c.ks))].sort((a, b) => a - b);
    const names = cs.map(c => c.n);
    nameSheet("컬렉션 합치기", `${cs.length}개 컬렉션의 게시물 ${ks.length}개가 하나로 모여요`, names, names[0], "합치기", name => {
      change(`컬렉션 ${cs.length}개를 ${esc(ro(name))} 합쳤어요`, () => {
        const at = COLS.indexOf(cs[0]), one = { id: nextId++, n: name, ks };
        COLS = COLS.filter(c => !cs.includes(c)); COLS.splice(at, 0, one);
      });
      S.csel = null; renderCols(); render();
    });
  }
  function startPick(job, id, from) { if (S.col !== id) openCol(id, from); S.job = job; S.pick = new Set(); S.csel = null; const y = scroll.scrollTop; render(); scroll.scrollTop = y; }
  function split() {
    const src = colOf(S.col), ks = src.ks.filter(k => S.pick.has(k));
    nameSheet("새 컬렉션으로 나누기", `${esc(src.n)}에서 고른 게시물 ${ks.length}개를 옮겨요`, [], "", "나누기", name => {
      change(`${ks.length}개를 ${esc(name)} 컬렉션으로 나눴어요`, () => {
        src.ks = src.ks.filter(k => !S.pick.has(k));
        COLS.splice(COLS.indexOf(src) + 1, 0, { id: nextId++, n: name, ks });
      });
      S.col = null; S.from = ""; S.pick = null; S.favOnly = false; S.sort = "new"; render(); scroll.scrollTop = 0; openCols();   // 나뉜 두 컬렉션이 나란히 보이는 목록으로
    });
  }

  // 옮기기: 고른 게시물을 이미 있는 다른 컬렉션으로 보낸다. 받는 쪽에 이미 있던 것은 겹치지 않는다
  function moveSheet() {
    layer.innerHTML = `<div class="dim" data-act="close"><div class="sheet mv"><div class="grab"></div><h4>어디로 옮길까요?</h4><p>${esc(colOf(S.col).n)}에서 고른 게시물 ${S.pick.size}개</p>${COLS.filter(c => c.id !== S.col).map(c =>
      `<button data-to="${c.id}"><i class="cv">${cover(c)}</i><b>${esc(c.n)}</b><small>${c.ks.length}개</small></button>`).join("")}</div></div>`;
  }
  function moveTo(id) {
    const src = colOf(S.col), to = colOf(id), ks = src.ks.filter(k => S.pick.has(k));
    closeLayer();
    change(`${ks.length}개를 ${esc(ro(to.n))} 옮겼어요`, () => {
      src.ks = src.ks.filter(k => !S.pick.has(k));
      to.ks = [...new Set([...to.ks, ...ks])].sort((a, b) => a - b);
    });
    S.pick = null; const y = scroll.scrollTop; render(); scroll.scrollTop = y;   // 보던 컬렉션에 그대로 남는다
  }

  // 확대·축소: 맨 위에 보이던 칸이 그대로 위에 오게
  const toolsBottom = () => tools.getBoundingClientRect().bottom;
  function setCols(n) {
    n = Math.max(3, Math.min(7, n)); if (n === S.cols) return;
    const tb = toolsBottom();
    const anchor = [...grid.querySelectorAll(".tile")].find(t => t.getBoundingClientRect().bottom > tb + 4);
    const k = anchor && anchor.dataset.k, off = anchor ? anchor.getBoundingClientRect().top : 0;
    S.cols = n; render();
    const now = k && grid.querySelector(`.tile[data-k="${k}"]`);
    if (now) scroll.scrollTop += now.getBoundingClientRect().top - Math.max(off, tb + 40);
  }
  const zoomIn = () => setCols(S.cols === 7 ? 5 : 3);
  const zoomOut = () => setCols(S.cols === 3 ? 5 : 7);

  // 두 손가락 오므리기 / PC는 ctrl+휠
  let pinch0 = 0;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  scroll.addEventListener("touchstart", e => { if (e.touches.length === 2) pinch0 = dist(e.touches); }, { passive: true });
  scroll.addEventListener("touchmove", e => {
    if (!pinch0 || e.touches.length !== 2) return;
    e.preventDefault();
    const r = dist(e.touches) / pinch0;
    if (r > 1.3) { zoomIn(); pinch0 = dist(e.touches); } else if (r < 0.77) { zoomOut(); pinch0 = dist(e.touches); }
  }, { passive: false });
  scroll.addEventListener("touchend", e => { if (e.touches.length < 2) pinch0 = 0; });
  let wheelAcc = 0;
  scroll.addEventListener("wheel", e => {
    if (!e.ctrlKey) return;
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
  function openColMenu(btn) {
    const p = phone.getBoundingClientRect(), c = btn.getBoundingClientRect();
    layer.innerHTML = `<div class="clear" data-act="close"></div><div class="menu" style="right:16px;top:${c.bottom - p.top + 6}px"><button data-act="csplit">나누기</button><button data-act="cmerge">다른 컬렉션과 합치기</button><button data-act="cmove">옮기기</button></div>`;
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
    const h = favs.has(it.k);
    const liker = `계정 ${(it.k * 37) % 300 + 3}`;
    return `<article class="pitem" data-k="${it.k}">
      <div class="acc"><span class="av" style="--h:${accHue(it.a)}"><i></i></span><b>${it.a}</b><button class="follow" data-smooth="10">팔로잉</button><button class="more" aria-label="더 보기">${K("options")}</button></div>
      <div class="pimg">${it.v ? `<video src="${it.v}" poster="${pic(it)}" muted loop autoplay playsinline></video>` : `<img src="${pic(it)}" alt="" decoding="async" onerror="this.remove()">`}</div>
      <div class="acts"><span>${K("like")}${num(it.likes)}</span><span>${K("comment")}</span><span>${K("repost")}${Math.max(1, Math.round(it.likes / 85))}</span><span>${K("share")}</span><span class="bm">${K("saveOn")}</span></div>
      <p class="likes"><b>${liker}</b>님 외 여러 명이 좋아합니다</p>
      <p class="cap"><b>${it.a}</b> 캡션 내용<span class="m">... 더 보기</span></p>
      <p class="when">${ago(it.d)} · 번역 보기</p>
      <div class="sinfo">${I.bookmark("#3c3c3c", 16)}${fullDate(it.d)}에 저장<button class="hbtn${h ? " on" : ""}" data-fav="${it.k}" aria-pressed="${h}">${I.star(h)}즐겨찾기</button></div>${relHTML(it)}
      <div class="sep"></div>
    </article>`;
  }
  function fillFeed(n) {
    const top = stack[stack.length - 1];
    const end = Math.min(top.order.length, top.shown + n);
    feed.insertAdjacentHTML("beforeend", top.order.slice(top.shown, end).map(k => postHTML(BY.get(k))).join(""));
    top.shown = end;
    if (window.SMOOTH) SMOOTH(feed);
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
  // 릴스는 앱(WK14/proto)의 릴스 화면에서 연다. 따로 열었을 때는 릴스 시안으로 간다
  function openReel() {
    if (window.parent !== window) window.parent.postMessage({ ips: "go", to: "reel" }, "*");
    else location.href = "../reels/index.html#saved";
  }
  function backPost() {
    stack.pop();
    if (stack.length) showTop(); else { post.hidden = true; feed.innerHTML = ""; renderFilter(); renderTools(); renderGrid(); }
  }
  feed.addEventListener("scroll", () => {
    const top = stack[stack.length - 1];
    if (top && top.shown < top.order.length && feed.scrollTop + feed.clientHeight > feed.scrollHeight - 1200) fillFeed(4);
  });

  // ---- 클릭 ----
  document.addEventListener("click", e => {
    const t = e.target.closest("button,[data-act]"); if (!t) return;
    if (t.dataset.month) return goMonth(t.dataset.month);
    if (t.dataset.sort) { S.sort = t.dataset.sort; closeLayer(); render(); scroll.scrollTop = 0; return; }
    if (t.dataset.fav) {
      const k = +t.dataset.fav; favs.has(k) ? favs.delete(k) : favs.add(k);
      const on = favs.has(k);
      document.querySelectorAll(`[data-fav="${k}"]`).forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.innerHTML = `${I.star(on)}즐겨찾기`; });
      return;
    }
    if (t.dataset.nm) { const i = $("#nmIn"); i.value = t.dataset.nm; i.dispatchEvent(new Event("input")); return; }
    if (t.dataset.to) return moveTo(+t.dataset.to);
    if (t.dataset.f) return pickFilter(+t.dataset.f);
    if (t.dataset.col) {
      const id = +t.dataset.col;
      if (S.csel && !cview.hidden) { S.csel.has(id) ? S.csel.delete(id) : S.csel.add(id); return renderCols(); }
      return openCol(id, cview.hidden ? "" : "cview");
    }
    if (t.dataset.mall) {
      const a = list().filter(it => monthKey(it.d) === t.dataset.mall), on = a.every(it => S.pick.has(it.k));
      a.forEach(it => on ? S.pick.delete(it.k) : S.pick.add(it.k));
      const y = scroll.scrollTop; render(); scroll.scrollTop = y; return;
    }
    if (t.id === "listBack") { if (S.pick) { S.pick = null; const y = scroll.scrollTop; render(); scroll.scrollTop = y; } else if (S.col) leaveCol(); return; }
    if (t.classList.contains("tile")) {
      const k = +t.dataset.k;
      if (S.pick && !t.closest("#feed")) {
        const on = !S.pick.has(k); on ? S.pick.add(k) : S.pick.delete(k); t.classList.toggle("on", on);
        const it = BY.get(k), m = grid.querySelector(`[data-mall="${monthKey(it.d)}"]`);
        if (m) m.textContent = list().filter(o => monthKey(o.d) === monthKey(it.d)).every(o => S.pick.has(o.k)) ? "선택 해제" : "모두 선택";
        renderHead(); renderBar(); return;
      }
      if (k === REEL.k) return openReel();
      return openPost(k, t.closest("#feed") ? null : list());
    }
    if (t.id === "postBack") return backPost();
    switch (t.dataset.act) {
      case "close": if (e.target === t) closeLayer(); return;
      case "date": return openDateSheet();
      case "sort": return openSortMenu(t);
      case "fav": S.favOnly = !S.favOnly; render(); scroll.scrollTop = Math.min(scroll.scrollTop, grid.offsetTop - 160); return;
      case "in": return zoomIn();
      case "out": return zoomOut();
      case "cols": return openCols();
      case "fall": S.f = []; renderFilter(); renderTools(); renderGrid(); gf.scrollTo({ left: 0, behavior: "smooth" }); return;
      case "cback": if (S.csel) { S.csel = null; return renderCols(); } return closeCols();
      case "csel": S.csel = S.csel ? null : new Set(); return renderCols();
      case "cmenu": return openColMenu(t);
      case "cmove": case "csplit": closeLayer(); if (!colOf(S.col).ks.length) return; return startPick(t.dataset.act.slice(1), S.col, S.from);
      case "cmerge": { const id = S.col; closeLayer(); S.col = null; S.from = ""; render(); openCols(); S.csel = new Set([id]); return renderCols(); }
      case "pcancel": { S.pick = null; const y = scroll.scrollTop; render(); scroll.scrollTop = y; return; }
      case "merge": return merge();
      case "move": case "split": return startPick(t.dataset.act, [...S.csel][0], "cview");
      case "movego": return moveSheet();
      case "splitgo": return split();
      case "nmok": { const v = $("#nmIn").value.trim(), f = sheetDone; closeLayer(); sheetDone = null; if (v && f) f(v); return; }
      case "undo": return undo();
    }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { if (layer.innerHTML) closeLayer(); else if (!post.hidden) backPost(); else if (!cview.hidden) $("[data-act=cback]").click(); else if (S.col) $("#listBack").click(); } });

  // ---- 방금 저장한 것 (홈·릴스에서 저장하면 ../proto 가 알려 준다) ----
  // 맨 앞(오늘)으로 옮기고, 체크한 컬렉션에 넣는다. 저장을 취소하면 처음 자리로 돌린다
  const ORDER = ALL.slice(), fresh = new Map();   // k → { d: 원래 날짜, ids: 새로 넣은 컬렉션 }
  function setFresh(l) {
    for (const [k, o] of fresh) { BY.get(k).d = o.d; o.ids.forEach(id => { const c = colOf(id); if (c) c.ks = c.ks.filter(x => x !== k); }); }
    fresh.clear();
    const top = [];
    for (const { k, cols } of l) {
      const it = BY.get(k); if (!it) continue;
      const add = COLS.filter(c => cols.includes(c.n) && !c.ks.includes(k)); add.forEach(c => c.ks.push(k));
      fresh.set(k, { d: it.d, ids: add.map(c => c.id) }); it.d = REEL_D; top.unshift(it);
    }
    ALL.splice(0, ALL.length, ...top, ...ORDER.filter(it => !fresh.has(it.k)));
  }
  // 컬렉션 이름들만 켠 저장됨을 맨 위부터 보여 준다. 이름이 없으면 ALL
  function openAt(names) {
    closeLayer(); if (!post.hidden) backPost();
    Object.assign(S, { col: null, from: "", pick: null, csel: null, favOnly: false, sort: "new", f: COLS.filter(c => names.includes(c.n)).map(c => c.id) });
    cview.hidden = true; render(); scroll.scrollTop = 0; showPicked("auto");
  }
  addEventListener("message", e => {
    const d = e.data; if (!d || d.ips !== "saved") return;
    const key = JSON.stringify(d.list), same = key === setFresh.key;
    if (!same) { setFresh.key = key; setFresh(d.list); }
    if (d.open) openAt(d.open); else if (!same && !S.pick) { const y = scroll.scrollTop; render(); scroll.scrollTop = y; }
  });

  render();
  if (location.hash.startsWith("#c=")) openAt(decodeURIComponent(location.hash.slice(3)).split(","));
})();
