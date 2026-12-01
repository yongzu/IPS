/* 저장 프로토타입 (인스타그램 저장 개선 콘셉트, 비공식).
   지금 인스타그램(2026-11 캡처 기준)의 저장 흐름을 기준선(baseline)으로 그대로 따라 만든다.
   - 릴스 저장 버튼 → '컬렉션에 추가' 시트 → 컬렉션 고르기 → '○○에 저장됨 · 보기' 알림
   - 저장됨 들어가는 길: 프로필 → 메뉴 → 설정 및 활동 → 저장됨, 지름길: 탐색 탭 오른쪽 위 저장 아이콘
   새 피처는 Flows에 흐름을 하나 더해 끼운다. 주소 뒤 ?flow=이름 으로 고른다. ?reset 은 처음 상태로.
   누른 것은 모두 기록(log)에 남는다. 설정 및 활동 → 테스트 기록에서 본다. */
(() => {
  'use strict';
  const D = window.PROTO_DATA;
  const app = document.getElementById('app');
  const byId = new Map(D.items.map((x) => [x.id, x]));
  const qs = new URLSearchParams(location.search);
  const FLOW = qs.get('flow') || 'baseline';

  /* ---------- 작은 도구 ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const fmt = (n) => n >= 10000 ? (Math.round(n / 1000) / 10).toString().replace(/\.0$/, '') + '만' : n.toLocaleString('ko-KR');
  const ago = (t) => { const d = (Date.now() - t) / 1000; if (d < 60) return '방금'; if (d < 3600) return Math.floor(d / 60) + '분 전'; if (d < 86400) return Math.floor(d / 3600) + '시간 전'; if (d < 86400 * 7) return Math.floor(d / 86400) + '일 전'; if (d < 86400 * 365) return Math.floor(d / 86400 / 7) + '주 전'; return Math.floor(d / 86400 / 365) + '년 전'; };
  let rs = 11; const rnd = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280; };

  /* ---------- 아이콘 (직접 그린 선 아이콘) ---------- */
  const P = {
    heart: '<path d="M16.8 3.6c-2 0-3.7 1.1-4.8 2.7-1.1-1.6-2.8-2.7-4.8-2.7C4.3 3.6 2 6 2 9.1c0 5.5 7.4 10.3 10 11.8 2.6-1.5 10-6.3 10-11.8 0-3.1-2.3-5.5-5.2-5.5z"/>',
    comment: '<path d="M20.6 16.9A9.6 9.6 0 1 0 17 20.5L21.8 21.8z"/>',
    repost: '<path d="M4.5 12.5V9.5a3 3 0 0 1 3-3h12"/><path d="M16.5 3.5l3 3-3 3"/><path d="M19.5 11.5v3a3 3 0 0 1-3 3h-12"/><path d="M7.5 20.5l-3-3 3-3"/>',
    send: '<path d="M21.8 2.8 9.3 10"/><path d="M21.8 2.8 11.8 20.4 9.3 10 2.2 3z"/>',
    save: '<path d="M19.5 21 12 14.4 4.5 21V3.5h15z"/>',
    more: '<circle cx="5.5" cy="12" r="1.6" class="fillc"/><circle cx="12" cy="12" r="1.6" class="fillc"/><circle cx="18.5" cy="12" r="1.6" class="fillc"/>',
    morev: '<circle cx="12" cy="5.5" r="1.4" class="fillc"/><circle cx="12" cy="12" r="1.4" class="fillc"/><circle cx="12" cy="18.5" r="1.4" class="fillc"/>',
    home: '<path d="M3.5 10.2 12 3.3l8.5 6.9v9.3a1.5 1.5 0 0 1-1.5 1.5h-4.3v-6.3H9.3V21H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
    reels: '<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5"/><path d="M10 8.6v6.8l5.6-3.4z"/>',
    search: '<circle cx="10.6" cy="10.6" r="7.1"/><path d="M16 16l5 5"/>',
    plus: '<path d="M12 4.5v15M4.5 12h15"/>',
    plusSq: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
    menu: '<path d="M3.5 6h17M3.5 12h17M3.5 18h17"/>',
    back: '<path d="M15.5 4 7.5 12l8 8"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    chevDown: '<path d="M6 9l6 6 6-6"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c.6-3.4 3-5.3 6-5.3s5.4 1.9 6 5.3"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.3c2.5.1 4.1 1.8 4.5 4.6"/>',
    music: '<path d="M9 17.5V5.5l11-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/>',
    volOff: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    volOn: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    tag: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="10" r="3"/><path d="M6.5 20c1-3 3-4.5 5.5-4.5s4.5 1.5 5.5 4.5"/>',
    reelSmall: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l3 5M14 3l3 5"/><path d="M10 11.5v5.5l4.5-2.75z"/>',
    meta: '<path d="M2.5 14.5c0-4 2-7.5 4.6-7.5 3.6 0 5.8 10 9.6 10 2.1 0 4.8-2.6 4.8-5.8C21.5 8 19.6 7 18 7c-3.6 0-6.1 10-9.8 10C5 17 2.5 17 2.5 14.5z"/>',
    history: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/><path d="M12 8v4.5l3 2"/>',
    activity: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 12h4l2-4 3 8 2-4h7"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
    ipad: '<rect x="5.5" y="2.5" width="13" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    star: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l1.3 2.8 3 .3-2.3 2 .7 3-2.7-1.6-2.7 1.6.7-3-2.3-2 3-.3z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M2.5 20.5h19"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5"/>',
    story: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 2.2"/><path d="M12 8v8M8 12h8"/>',
    edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l2 2"/>',
    notInt: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    report: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    trash: '<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14"/>',
    select: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>',
    pin: '<path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/>',
    camera: '<path d="M3 8.5a2.5 2.5 0 0 1 2.5-2.5h2l1.5-2.3h6L16.5 6h2A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="12.8" r="3.8"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.8"/><path d="M21 15.5l-5-5L6 20.5"/>',
    sticker: '<path d="M21 12a9 9 0 1 1-9-9h4.5L21 7.5z"/><path d="M8.5 14.5c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8M9 10h.01M15 10h.01"/>',
    phone: '<path d="M5 3.5h3l1.5 4.5-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4.5 1.5v3A2 2 0 0 1 16.5 19 13.5 13.5 0 0 1 3 5.5a2 2 0 0 1 2-2z"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5 21.5 7v10l-6-3.5"/>'
  };
  const ic = (k, cls = '') => `<svg viewBox="0 0 24 24" class="ic ${cls}">${P[k]}</svg>`;
  const style = document.createElement('style');
  style.textContent = '.ic .fillc{fill:currentColor;stroke:none}';
  document.head.appendChild(style);

  /* ---------- 상태(이 브라우저에만 저장) ---------- */
  const KEY = 'ips-proto-state-v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function fresh() {
    const s = clone(D.seed);
    s.collections.forEach((c, i) => { c.updatedAt = c.items.length ? Math.max(...c.items.map((x) => x.at)) : Date.now() - (i + 1) * 86400000; });
    return { v: 1, saved: s.saved, collections: s.collections, liked: {}, log: [], startedAt: Date.now() };
  }
  let S = null;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || S.v !== 1 || qs.has('reset')) S = fresh();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 사생활 보호 창 등 */ } };
  persist();

  function log(type, data = {}) {
    S.log.push({ t: Date.now(), type, flow: FLOW, ...data });
    if (S.log.length > 3000) S.log.shift();
    persist();
  }

  const isSaved = (id) => S.saved.some((x) => x.id === id);
  const inCol = (c, id) => c.items.some((x) => x.id === id);
  const colById = (cid) => S.collections.find((c) => c.id === cid);
  const colsSorted = () => S.collections.slice().sort((a, b) => b.updatedAt - a.updatedAt);
  const savedList = () => S.saved.filter((x) => byId.has(x.id)).sort((a, b) => b.at - a.at).map((x) => byId.get(x.id));
  const colList = (c) => c.items.filter((x) => byId.has(x.id)).sort((a, b) => b.at - a.at).map((x) => byId.get(x.id));
  const colCover = (c) => colList(c)[0];
  function changed(id) {
    persist();
    document.querySelectorAll(`[data-save="${id}"] .sv`).forEach((el) => { el.innerHTML = el.closest('.rail2') ? RI.save(isSaved(id)) : ic('save', isSaved(id) ? 'fill' : ''); });
  }
  function saveItem(id) { if (!isSaved(id)) S.saved.push({ id, at: Date.now() }); changed(id); }
  function unsaveItem(id) { S.saved = S.saved.filter((x) => x.id !== id); S.collections.forEach((c) => { c.items = c.items.filter((x) => x.id !== id); }); changed(id); }
  function addToCol(c, id) {
    if (!isSaved(id)) S.saved.push({ id, at: Date.now() });
    if (!inCol(c, id)) c.items.push({ id, at: Date.now() });
    c.updatedAt = Date.now();
    changed(id);
  }
  function removeFromCol(c, id) { c.items = c.items.filter((x) => x.id !== id); changed(id); }
  function createCol(name, id) {
    const c = { id: 'c' + Date.now(), name, items: [], updatedAt: Date.now(), createdAt: Date.now() };
    S.collections.push(c);
    if (id) addToCol(c, id); else persist();
    return c;
  }

  /* ---------- 컨텐츠 그리기 ---------- */
  const isImg = (src) => /\.(jpe?g|png|webp|gif|avif)$/i.test(src || '');
  function media(item, o = {}) {
    if (item.src) {
      if (isImg(item.src)) return `<img class="media" src="${esc(item.src)}" alt="" draggable="false">`;
      if (o.play) return `<video class="media" src="${esc(item.src)}"${item.poster ? ` poster="${esc(item.poster)}"` : ''} muted playsinline loop preload="metadata"></video>`;
      if (item.poster) return `<img class="media" src="${esc(item.poster)}" alt="" draggable="false">`;
      return `<video class="media" src="${esc(item.src)}#t=0.1" muted playsinline preload="metadata"></video>`;
    }
    return `<div class="ph${o.small ? ' sm' : ''}" style="--b1:${item.bg[0]};--b2:${item.bg[1]};--f:${item.fg}"><b>${esc(item.title)}</b><i>@${esc(item.user)}</i></div>`;
  }
  const tile = (item, cls = '') => `<button class="tile ${cls}" data-open="${item.id}">${media(item, { small: true })}${item.kind === 'reel' ? `<span class="kind">${ic('reelSmall')}</span>` : ''}</button>`;

  /* ---------- 상태 표시줄, 탭바, 화면 쌓기 ---------- */
  // 목업 틀에서만 보이는 상태 표시줄(실제 폰에서는 iOS 상태 표시줄이 그 자리에 뜬다)
  const statusbar = h(`<div class="statusbar"><span class="tm"></span><span class="r">
    <svg class="sig" viewBox="0 0 19 12" width="19" height="12"><rect x="0" y="7.5" width="3.4" height="4.5" rx="1" fill="currentColor"/><rect x="5.1" y="5" width="3.4" height="7" rx="1" fill="currentColor"/><rect x="10.2" y="2.5" width="3.4" height="9.5" rx="1" fill="currentColor"/><rect x="15.3" y="0" width="3.4" height="12" rx="1" fill="currentColor" opacity=".35"/></svg>
    <svg class="wifi" viewBox="0 0 17 12" width="17" height="12"><path d="M8.5 2.4c2.4 0 4.6.9 6.3 2.5l1.3-1.3A10.6 10.6 0 0 0 8.5.6 10.6 10.6 0 0 0 .9 3.6l1.3 1.3a8.8 8.8 0 0 1 6.3-2.5zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.3-1.3a7.1 7.1 0 0 0-10 0l1.3 1.3c1-.9 2.3-1.4 3.7-1.4zm0 3.5a1.4 1.4 0 0 0-1 .4L8.5 11l1-1.1a1.4 1.4 0 0 0-1-.4z" fill="currentColor"/></svg>
    <span class="bat"><b>88</b><i></i></span></span></div>`);
  const tickClock = () => { const d = new Date(); statusbar.querySelector('.tm').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  tickClock(); setInterval(tickClock, 20000);

  const TABS = ['home', 'reels', 'dm', 'search', 'profile'];
  const tabbar = h(`<nav class="tabbar">
    <button data-tab="home"></button><button data-tab="reels"></button><button data-tab="dm"></button><button data-tab="search"></button>
    <button data-tab="profile"><i class="me" style="background:${D.me.avatar}"></i></button></nav>`);
  function paintTabs() {
    const set = (t, html) => { tabbar.querySelector(`[data-tab="${t}"]`).innerHTML = html; };
    set('home', ic('home', cur === 'home' ? 'fill' : ''));
    set('reels', cur === 'reels' ? `<svg viewBox="0 0 24 24" class="ic"><rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5" fill="currentColor"/><path d="M10 8.6v6.8l5.6-3.4z" fill="${tabbar.classList.contains('dark') ? '#000' : '#fff'}" stroke="none"/></svg>` : ic('reels'));
    set('dm', ic('send'));
    set('search', `<svg viewBox="0 0 24 24" class="ic" style="stroke-width:${cur === 'search' ? 3 : 2}">${P.search}</svg>`);
    tabbar.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === cur));
  }

  let cur = null;
  const roots = {};
  const stack = [];
  const top = () => stack[stack.length - 1] || roots[cur];
  function chrome() {
    const t = top();
    const dark = !!(t && t.dark);
    tabbar.classList.toggle('dark', dark);
    statusbar.classList.toggle('dark', dark);
    app.classList.toggle('no-tab', !!(t && t.cover));
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = dark ? '#000000' : '#ffffff';
    paintTabs();
  }
  function makeRoot(t) {
    const v = { home: HomeView, reels: ReelsTab, dm: DMView, search: ExploreView, profile: ProfileView }[t]();
    v.el.classList.add('tabroot');
    roots[t] = v;
    app.insertBefore(v.el, tabbar);
    return v;
  }
  function switchTab(t, from = 'tab') {
    if (t === cur && stack.length) { while (stack.length) popNow(); roots[cur].show && roots[cur].show(); chrome(); return; }
    if (t === cur) { const sc = roots[cur].el.querySelector('.scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    while (stack.length) popNow();
    if (cur && roots[cur]) { roots[cur].el.style.display = 'none'; roots[cur].hide && roots[cur].hide(); }
    cur = t;
    const v = roots[t] || makeRoot(t);
    v.el.style.display = '';
    v.show && v.show();
    log('tab', { tab: t, from });
    chrome();
  }
  function push(v) {
    const prev = top();
    prev && prev.hide && prev.hide();
    v.el.classList.add('push');
    if (v.cover) v.el.classList.add('cover');
    stack.push(v);
    app.insertBefore(v.el, tabbar);
    v.show && v.show();
    edgeSwipe(v);
    chrome();
  }
  function popNow() { const v = stack.pop(); if (!v) return; v.hide && v.hide(); v.destroy && v.destroy(); v.el.remove(); }
  function pop() {
    const v = stack.pop();
    if (!v) return;
    v.hide && v.hide();
    v.el.classList.add('out');
    setTimeout(() => { v.destroy && v.destroy(); v.el.remove(); }, 230);
    const t = top();
    t && t.show && t.show();
    chrome();
  }
  // 왼쪽 가장자리에서 밀어 뒤로 가기
  function edgeSwipe(v) {
    let sx = null, dx = 0, id = null;
    v.el.addEventListener('pointerdown', (e) => {
      const r = app.getBoundingClientRect();
      if (e.clientX - r.left > 22) return;
      sx = e.clientX; dx = 0; id = e.pointerId; v.el.setPointerCapture(id); v.el.style.transition = 'none';
    });
    v.el.addEventListener('pointermove', (e) => { if (sx == null || e.pointerId !== id) return; dx = Math.max(0, e.clientX - sx); v.el.style.transform = `translateX(${dx}px)`; });
    const end = () => {
      if (sx == null) return;
      sx = null; v.el.style.transition = 'transform .2s';
      if (dx > app.clientWidth / 3) { v.el.style.transform = 'translateX(100%)'; log('back', { how: 'swipe' }); setTimeout(() => { if (top() === v) { v.el.classList.remove('push'); pop(); } }, 180); }
      else v.el.style.transform = '';
    };
    v.el.addEventListener('pointerup', end); v.el.addEventListener('pointercancel', end);
  }

  /* ---------- 공통 화면 틀 ---------- */
  function navbar({ left = '', title = '', right = '', line = false } = {}) {
    return `<header class="nav${line ? ' line' : ''}"><div class="nav-in"><div class="side">${left}</div><div class="t">${title}</div><div class="side r">${right}</div></div></header>`;
  }
  const backBtn = `<button class="ib" data-act="back" aria-label="뒤로">${ic('back')}</button>`;

  /* ---------- 바텀 시트 ---------- */
  let sheetNow = null;
  function openSheet(inner, { cls = '', onClose, height } = {}) {
    if (sheetNow) sheetNow.close('replace', true);
    const dim = h('<div class="dim"></div>');
    const sh = h(`<div class="sheet ${cls}"><div class="grab"><i></i></div>${inner}</div>`);
    if (height) sh.style.height = height;
    app.append(dim, sh);
    let closed = false;
    const vv = window.visualViewport;
    const onVV = () => { const off = Math.max(0, window.innerHeight - vv.height - vv.offsetTop); sh.style.bottom = off + 'px'; };
    if (vv) vv.addEventListener('resize', onVV);
    const api = {
      el: sh,
      close(why = 'dismiss', instant = false) {
        if (closed) return; closed = true;
        if (vv) vv.removeEventListener('resize', onVV);
        const a = document.activeElement; if (a && sh.contains(a)) a.blur();
        if (sheetNow === api) sheetNow = null;
        if (instant) { dim.remove(); sh.remove(); } else { dim.classList.add('out'); sh.classList.add('out'); setTimeout(() => { dim.remove(); sh.remove(); }, 220); }
        onClose && onClose(why);
      }
    };
    dim.addEventListener('click', () => api.close('dim'));
    // 손잡이나 머리를 끌어 내리면 닫힌다
    let sy = null, dy = 0, t0 = 0;
    sh.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.grab, .sh-head, .sh-head3') || e.target.closest('button, input')) return;
      sy = e.clientY; dy = 0; t0 = Date.now(); sh.setPointerCapture(e.pointerId); sh.style.transition = 'none';
    });
    sh.addEventListener('pointermove', (e) => { if (sy == null) return; dy = Math.max(0, e.clientY - sy); sh.style.transform = `translateY(${dy}px)`; });
    const end = () => {
      if (sy == null) return; sy = null;
      const fast = dy / Math.max(1, Date.now() - t0) > 0.6;
      if (dy > 110 || (fast && dy > 30)) { sh.style.transition = 'transform .18s'; sh.style.transform = 'translateY(100%)'; setTimeout(() => api.close('drag', true), 170); }
      else { sh.style.transition = 'transform .2s'; sh.style.transform = ''; }
    };
    sh.addEventListener('pointerup', end); sh.addEventListener('pointercancel', end);
    sheetNow = api;
    return api;
  }

  /* ---------- 알림(토스트) ---------- */
  let toastNow = null;
  function toast({ item, text, action, onAction, ms = 3500 }) {
    if (toastNow) toastNow.remove();
    const el = h(`<div class="toast">${item ? `<span class="th">${media(item, { small: true })}</span>` : ''}<span>${text}</span>${action ? `<button><b>${action}</b></button>` : ''}</div>`);
    app.appendChild(el);
    toastNow = el;
    const kill = () => { if (!el.isConnected) return; el.classList.add('out'); setTimeout(() => el.remove(), 200); if (toastNow === el) toastNow = null; };
    if (action) el.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); kill(); onAction && onAction(); });
    setTimeout(kill, ms);
  }
  const notYet = (what) => toast({ text: `프로토타입: ${what}은(는) 아직 동작하지 않습니다` });

  /* ---------- 저장 흐름 (피처를 여기에 더한다) ---------- */
  const Flows = {
    // 지금 인스타그램: 저장 버튼 한 번 → 저장됨(전체)에 들어가고 '컬렉션에 추가' 시트가 뜬다.
    baseline: {
      tapSave(item, from) {
        if (isSaved(item.id)) { unsaveItem(item.id); log('unsave', { id: item.id, from }); return; }
        saveItem(item.id);
        log('save', { id: item.id, from });
        AddToCollectionSheet(item, from);
      }
    }
  };
  const flow = Flows[FLOW] || Flows.baseline;

  function AddToCollectionSheet(item, from) {
    log('sheet_open', { id: item.id, from });
    const row = (c) => {
      const cv = colCover(c); const on = inCol(c, item.id);
      return `<button class="crow" data-k="col" data-c="${c.id}"><span class="cov">${cv ? media(cv, { small: true }) : ''}</span><span class="nm"><b>${esc(c.name)}</b><span>${c.shared ? `회원 ${c.shared + 1}명` : '비공개'}</span></span><span class="radio${on ? ' on' : ''}">${on ? ic('check') : ''}</span></button>`;
    };
    const s = openSheet(`<div class="sh-head"><span class="t">컬렉션에 추가</span><button class="lnk" data-k="new">새 컬렉션</button></div>
      <div class="sh-body">
        <div class="crow" data-k="all"><span class="cov">${media(item, { small: true })}</span><span class="nm"><b>저장됨</b><span>비공개 · <em data-k="viewall">모두 보기</em></span></span><span class="radio on">${ic('check')}</span></div>
        <div class="rows">${colsSorted().map(row).join('')}</div><div style="height:14px"></div>
      </div>`, { height: '64%', onClose: (why) => { if (why !== 'next') log('sheet_close', { id: item.id, why }); } });
    s.el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      const kind = k.dataset.k;
      if (kind === 'viewall') { log('sheet_viewall', { id: item.id }); s.close('next'); push(SavedView('sheet')); return; }
      if (kind === 'new') { log('sheet_new', { id: item.id }); s.close('next', true); NewCollectionSheet(item); return; }
      if (kind === 'all') { unsaveItem(item.id); log('unsave', { id: item.id, from: 'sheet' }); s.close('next'); return; }
      if (kind === 'col') {
        const c = colById(k.dataset.c);
        if (inCol(c, item.id)) { removeFromCol(c, item.id); log('col_remove', { id: item.id, col: c.name }); k.outerHTML = row(c); return; }
        addToCol(c, item.id);
        log('col_pick', { id: item.id, col: c.name });
        s.close('next');
        toast({ item, text: `${esc(c.name)}에 저장됨`, action: '보기', onAction: () => { log('toast_view', { col: c.name }); push(CollectionView(c.id, 'toast')); } });
      }
    });
  }

  function NewCollectionSheet(item) {
    log('newcol_open', { id: item && item.id });
    const s = openSheet(`<div class="sh-head3"><button class="l" data-k="cancel">취소</button><span class="t">새 컬렉션</span><button class="r" data-k="save" disabled>저장</button></div>
      <div class="sh-body newcol">
        <div class="cov">${item ? media(item, { small: true }) : ''}</div>
        <div class="field"><label>컬렉션 이름</label><input maxlength="40" autocomplete="off" autocorrect="off" enterkeyhint="done"><span class="cnt">0 / 40</span><button class="x" data-k="clear" aria-label="지우기">${ic('x')}</button></div>
        <div class="addpeople">${ic('people')}<div><b>컬렉션에 사람 추가</b><span>함께 컬렉션에 저장해보세요</span></div>${ic('chev')}</div>
      </div>`, { cls: 'tall', onClose: (why) => { if (why !== 'done') log('newcol_close', { why }); } });
    const inp = s.el.querySelector('input'); const btn = s.el.querySelector('[data-k="save"]'); const cnt = s.el.querySelector('.cnt');
    const sync = () => { cnt.textContent = `${inp.value.length} / 40`; btn.disabled = !inp.value.trim(); };
    inp.addEventListener('input', sync);
    const t0 = Date.now();
    const done = () => {
      const name = inp.value.trim(); if (!name) return;
      const c = createCol(name, item && item.id);
      log('col_create', { id: item && item.id, col: name, typingMs: Date.now() - t0 });
      s.close('done');
      if (item) toast({ item, text: `${esc(name)}에 저장됨`, action: '보기', onAction: () => { log('toast_view', { col: name }); push(CollectionView(c.id, 'toast')); } });
      const t = top(); t && t.show && t.show();
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); });
    s.el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'cancel') s.close('cancel');
      if (k.dataset.k === 'clear') { inp.value = ''; sync(); inp.focus(); }
      if (k.dataset.k === 'save') done();
      if (k.closest('.addpeople')) notYet('사람 추가');
    });
    s.el.querySelector('.addpeople').addEventListener('click', () => notYet('사람 추가'));
    inp.focus();
  }

  /* ---------- 다른 시트: 공유, 댓글, 더 보기 ---------- */
  // 메시지 보내기(공유) 시트: 친구를 고르고, 한마디를 붙여 보낸다. 보낸 것은 그 대화방에 카드로 남는다.
  function ShareSheet(item) {
    log('share_open', { id: item.id });
    const sel = new Set();
    const order = threadsSorted().concat(D.friends.map(([n]) => n)).filter((n, i, a) => a.indexOf(n) === i);
    const s = openSheet(`<div class="sh-search"><div class="search" style="margin:0;flex:1">${ic('search')}<span>검색</span></div><button class="ib">${ic('people')}</button></div>
      <div class="sh-body"><div class="share-grid">${order.map((n) => `<button data-f="${esc(n)}">${avt(n, 76)}<span>${esc(n)}</span></button>`).join('')}</div></div>
      <div class="foot"></div>`, { height: '72%' });
    const foot = s.el.querySelector('.foot');
    const acts = `<div class="share-acts">${[['story', '스토리에 추가'], ['link', '링크 복사'], ['send', '공유'], ['save', isSaved(item.id) ? '저장됨' : '저장']].map(([k, t]) => `<button data-a="${k}"><span class="c">${ic(k)}</span>${t}</button>`).join('')}</div>`;
    const paint = () => {
      if (!sel.size) { foot.innerHTML = acts; return; }
      if (!foot.querySelector('.msgline')) foot.innerHTML = `<div class="msgline"><input placeholder="메시지 쓰기..." autocomplete="off"></div><button class="sendbtn" data-a="sendnow"></button>`;
      foot.querySelector('.sendbtn').textContent = sel.size > 1 ? '따로 보내기' : '보내기';
    };
    paint();
    s.el.addEventListener('click', (e) => {
      const f = e.target.closest('[data-f]');
      if (f) { const n = f.dataset.f; sel.has(n) ? sel.delete(n) : sel.add(n); f.classList.toggle('on', sel.has(n)); paint(); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'sendnow') {
        const txt = (foot.querySelector('.msgline input') || {}).value || '';
        sel.forEach((n) => { sendDM(n, { me: true, kind: 'item', id: item.id }); if (txt.trim()) sendDM(n, { me: true, kind: 'text', text: txt.trim() }); });
        log('share_send', { id: item.id, to: [...sel].join(','), withText: !!txt.trim() });
        s.close('sent'); toast({ item, text: '보냄' });
      } else if (a.dataset.a === 'save') { s.close('save', true); flow.tapSave(item, 'share'); }
      else if (a.dataset.a === 'link') { log('share_link', { id: item.id }); s.close('link'); toast({ text: '링크가 복사되었습니다' }); }
      else notYet(a.textContent.trim());
    });
  }
  function CommentsSheet(item) {
    log('comments_open', { id: item.id });
    const names = ['gaeun.yu', 'seyoung', 'jungwoo.p', 'soyoon', 'hyuna.k'];
    const lines = ['저장해 둡니다', '이거 어디예요?', '나중에 꼭 해 봐야지', '친구한테 보내야겠다', '정리 감사합니다'];
    openSheet(`<div class="sh-head" style="justify-content:center"><span class="t" style="font-size:16px">댓글</span></div>
      <div class="sh-body">${names.map((n, i) => `<div class="cmt"><i class="av" style="--a:${D.friends[i + 1][1]}"></i><div><b>${n}</b>${lines[i]}<div class="s">${i + 1}일 · 답글 달기</div></div></div>`).join('')}<div style="height:30px"></div></div>`, { height: '62%' });
  }
  function MoreSheet(item, from) {
    log('more_open', { id: item.id, from });
    const s = openSheet(`<div class="menu-list">
      <button data-m="save">${ic('save', isSaved(item.id) ? 'fill' : '')}${isSaved(item.id) ? '저장 취소' : '저장'}</button>
      <button data-m="int">${ic('plusSq')}관심 있음</button>
      <button data-m="notint">${ic('notInt')}관심 없음</button>
      <button data-m="link">${ic('link')}링크 복사</button>
      <button data-m="report" class="red">${ic('report')}신고</button></div>`);
    s.el.addEventListener('click', (e) => {
      const m = e.target.closest('[data-m]'); if (!m) return;
      if (m.dataset.m === 'save') { s.close('save', true); flow.tapSave(item, 'more'); return; }
      s.close(m.dataset.m);
      if (m.dataset.m === 'link') toast({ text: '링크가 복사되었습니다' });
    });
  }

  /* ---------- 게시물 위 공통 버튼(좋아요, 댓글, 공유, 저장, 더 보기) ---------- */
  function likeItem(id, on) {
    S.liked[id] = on === undefined ? !S.liked[id] : on;
    persist();
    document.querySelectorAll(`[data-like="${id}"]`).forEach((b) => {
      b.classList.toggle('liked', !!S.liked[id]);
      b.querySelector('.lk').innerHTML = b.closest('.rail2') ? RI.heart(!!S.liked[id]) : ic('heart', S.liked[id] ? 'fill' : '');
      const n = b.querySelector('.n'); if (n) n.textContent = fmt(byId.get(id).likes + (S.liked[id] ? 1 : 0));
    });
    document.querySelectorAll(`[data-likecount="${id}"]`).forEach((n) => { n.textContent = fmt(byId.get(id).likes + (S.liked[id] ? 1 : 0)); });
  }
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const host = b.closest('[data-id]'); const item = host && byId.get(host.dataset.id);
    const from = host && host.dataset.from;
    switch (b.dataset.act) {
      case 'back': log('back', { how: 'button' }); pop(); break;
      case 'like': likeItem(item.id); log('like', { id: item.id, on: !!S.liked[item.id] }); break;
      case 'comment': CommentsSheet(item); break;
      case 'repost': log('repost', { id: item.id }); b.style.color = b.style.color ? '' : '#3ad07a'; break;
      case 'share': ShareSheet(item); break;
      case 'save': flow.tapSave(item, from || 'reel'); break;
      case 'more': MoreSheet(item, from); break;
      case 'follow': b.textContent = b.textContent === '팔로우' ? '팔로잉' : '팔로우'; break;
      case 'go-saved': log('open_saved', { from: b.dataset.from }); push(SavedView(b.dataset.from)); break;
      default: break;
    }
  });
  const saveBtn = (item, count) => `<button data-act="save" data-save="${item.id}"><span class="sv">${ic('save', isSaved(item.id) ? 'fill' : '')}</span>${count ? `<span>${fmt(item.saves)}</span>` : ''}</button>`;
  const likeBtn = (item, cls = '') => `<button data-act="like" data-like="${item.id}" class="${S.liked[item.id] ? 'liked' : ''} ${cls}"><span class="lk">${ic('heart', S.liked[item.id] ? 'fill' : '')}</span><span class="n">${fmt(item.likes + (S.liked[item.id] ? 1 : 0))}</span></button>`;

  /* ---------- 릴스 ---------- */
  // 치수: 사용자 iPhone 16 Pro 릴스 캡처(2026-12-01, 기본 화면 402x874pt)에서 잰 값. 단위 px = pt.
  // 글자 크기는 설치한 SF Pro 파일로 캡처의 글자 폭을 재어 구했다.
  // 오른쪽 버튼 열과 아래 정보는 무대(stage) 아래쪽에서 잰 거리(bottom)로 둔다. 무대 아래쪽 = 댓글 칸(또는 탭바) 위쪽(874-83=791pt).
  // 아이콘은 캡처의 모양과 크기에 맞춰 직접 그렸다(인스타그램 파일을 가져오지 않음).
  const RI = {
    back: '<svg viewBox="0 0 12 22" width="12" height="22" class="ic" style="stroke-width:2.1"><path d="M10.4 1.4 1.6 11l8.8 9.6"/></svg>',
    camera: '<svg viewBox="0 0 24 23" width="24" height="23" class="ic" style="stroke-width:2"><path d="M1.5 8.6a3 3 0 0 1 3-3h2.6l1.7-2.7h6.4l1.7 2.7h2.6a3 3 0 0 1 3 3v9.4a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3z"/><circle cx="12" cy="13.2" r="4.3"/></svg>',
    heart: (on) => `<svg viewBox="0 0 27 24" width="27" height="24" class="ic${on ? ' fill' : ''}" style="stroke-width:2;${on ? 'color:#ff3040' : ''}"><path d="M19.2 1.6c-2.5 0-4.5 1.3-5.7 3.3-1.2-2-3.2-3.3-5.7-3.3-3.6 0-6.4 2.9-6.4 6.6 0 6.2 7.8 11.3 12.1 14.1 4.3-2.8 12.1-7.9 12.1-14.1 0-3.7-2.8-6.6-6.4-6.6z"/></svg>`,
    comment: '<svg viewBox="0 0 26 26" width="26" height="26" class="ic" style="stroke-width:2"><path d="M22.7 18.7A11.4 11.4 0 1 0 18.6 22.6L24.4 24.4z"/></svg>',
    repost: '<svg viewBox="0 0 25 27" width="25" height="27" class="ic" style="stroke-width:2"><path d="M3.2 12.6V9.4a3.4 3.4 0 0 1 3.4-3.4h14"/><path d="M16.8 2.2 20.6 6l-3.8 3.8"/><path d="M21.8 14.4v3.2a3.4 3.4 0 0 1-3.4 3.4h-14"/><path d="M8.2 24.8 4.4 21l3.8-3.8"/></svg>',
    send: '<svg viewBox="0 0 31 27" width="31" height="27" class="ic" style="stroke-width:2"><path d="M2.2 2.6h26.6L13.4 24.6z"/><path d="M28.8 2.6 10.6 13.2"/></svg>',
    save: (on) => `<svg viewBox="0 0 21 24" width="21" height="24" class="ic${on ? ' fill' : ''}" style="stroke-width:2.2"><path d="M2.1 1.6h16.8v20.8l-8.4-7.4-8.4 7.4z"/></svg>`,
    menu: '<svg viewBox="0 0 21 11" width="21" height="11" class="ic" style="stroke-width:2.2"><path d="M1.6 1.8h17.8M1.6 9.2h12.2"/></svg>'
  };
  // 아이콘, 숫자의 가운데를 무대 아래쪽에서 잰 거리
  const RAIL = { heart: 352, likeN: 323, comment: 284, commentN: 256, repost: 214, repostN: 182, send: 142, sendN: 115, save: 72, menu: 29 };
  const dotsHTML = (n) => Array.from({ length: Math.min(n, 5) }, (_, i) => `<i class="${i === 0 ? 'on' : ''}${i === 4 && n > 5 ? ' sm' : ''}"></i>`).join('');
  let muted = true;
  function Reels(list, { start = 0, viewer = false, from = 'reels' } = {}) {
    const el = h(`<div class="reels${viewer ? ' viewer' : ''}">
      <div class="stage"><div class="reels-feed"></div></div>
      ${viewer
        ? `<div class="rv-head"><button class="rv-back" data-act="back" aria-label="뒤로">${RI.back}</button><button class="rv-cam" aria-label="카메라">${RI.camera}</button></div>
           <div class="rv-bar"><div class="rv-field">댓글 추가...</div></div>`
        : '<div class="reels-top"><span class="on">릴스</span><span>친구</span></div>'}
    </div>`);
    const feed = el.querySelector('.reels-feed');
    const at = (k, hgt) => `bottom:${RAIL[k] - hgt / 2}px`;
    feed.innerHTML = list.map((it, idx) => {
      const p34 = viewer && it.kind === 'post';
      const pages = it.pages || 1;
      const fr = (k) => D.friends[1 + ((idx + k) % (D.friends.length - 1))];
      const f1 = fr(0), f2 = fr(3), f3 = fr(5);
      const liked = !!S.liked[it.id];
      return `<section class="reel${p34 ? ' p34' : ''}" data-id="${it.id}" data-from="${from}">
        <div class="rm">${media(it, { play: true })}${pages > 1 ? `<span class="pg">1/${pages}</span><span class="dots">${dotsHTML(pages)}</span>` : ''}</div>
        ${p34 ? '' : '<div class="shade"></div>'}
        <div class="rail2">
          <button class="ri" style="${at('heart', 24)}" data-act="like" data-like="${it.id}"><span class="lk">${RI.heart(liked)}</span></button>
          <span class="rc" style="${at('likeN', 13)}" data-likecount="${it.id}">${fmt(it.likes + (liked ? 1 : 0))}</span>
          <button class="ri" style="${at('comment', 26)}" data-act="comment">${RI.comment}</button>
          <span class="rc" style="${at('commentN', 13)}">${fmt(it.comments)}</span>
          <button class="ri" style="${at('repost', 27)}" data-act="repost">${RI.repost}</button>
          <span class="rc" style="${at('repostN', 13)}">${fmt(it.reposts)}</span>
          <button class="ri" style="${at('send', 27)}" data-act="share">${RI.send}</button>
          <span class="rc" style="${at('sendN', 13)}">${fmt(it.shares)}</span>
          <button class="ri" style="${at('save', 24)}" data-act="save" data-save="${it.id}"><span class="sv">${RI.save(isSaved(it.id))}</span></button>
          <button class="ri" style="${at('menu', 11)}" data-act="more">${RI.menu}</button>
        </div>
        <div class="info">
          <div class="au"><i class="av" style="--a:${it.avatar}"></i><div class="nm"><b>${esc(it.user)}</b><span>${esc(it.sub || it.audio)}</span></div><button class="fl" data-act="follow">팔로우</button></div>
          <div class="cp">${esc(it.caption)}</div>
          <div class="lb"><span class="avs"><i style="--a:${f1[1]}"></i><i style="--a:${f2[1]}"></i><i style="--a:${f3[1]}"></i></span><span class="t"><b>${esc(f1[0])}</b>님 외 <b>${(it.likes - 1).toLocaleString('ko-KR')}명</b>이 좋아합니다</span></div>
        </div>
        ${it.src && !isImg(it.src) ? '<div class="prog"><i></i></div>' : ''}</section>`;
    }).join('');

    let active = null, visible = false;
    const vid = (sec) => sec && sec.querySelector('video');
    const play = (sec) => { const v = vid(sec); if (v && visible) { v.muted = muted; v.play().catch(() => {}); } };
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (en.isIntersecting && en.intersectionRatio >= 0.6) {
          if (active && active !== en.target) { const v = vid(active); v && v.pause(); }
          active = en.target; play(active);
          log('view', { id: active.dataset.id, from });
        }
      });
    }, { root: feed, threshold: [0.6] });
    feed.querySelectorAll('.reel').forEach((s) => {
      io.observe(s);
      const v = vid(s); if (v) v.addEventListener('timeupdate', () => { const p = s.querySelector('.prog i'); if (p && v.duration) p.style.width = (v.currentTime / v.duration * 100) + '%'; });
    });

    // 한 번 누르면 소리 켜고 끄기, 두 번 누르면 좋아요, 길게 누르면 멈춤
    let down = null, lastTap = 0, single = null, hold = null, held = false;
    feed.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, .info, .rail2')) return;
      if (e.clientX - app.getBoundingClientRect().left < 22) return;
      down = { x: e.clientX, y: e.clientY, t: Date.now() }; held = false;
      hold = setTimeout(() => { held = true; const v = vid(active); v && v.pause(); }, 380);
    });
    feed.addEventListener('pointermove', (e) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) { clearTimeout(hold); down = null; } });
    const up = (e) => {
      clearTimeout(hold);
      if (!down) return;
      const d = down; down = null;
      if (held) { play(active); return; }
      const sec = e.target.closest('.reel'); if (!sec) return;
      const now = Date.now();
      if (now - lastTap < 280) {
        clearTimeout(single); lastTap = 0;
        const r = el.getBoundingClientRect(); const sc = r.width / el.offsetWidth || 1;
        const hrt = h(`<div class="bigheart" style="left:${(d.x - r.left) / sc}px;top:${(d.y - r.top) / sc}px">${ic('heart', 'fill')}</div>`);
        el.appendChild(hrt); setTimeout(() => hrt.remove(), 850);
        likeItem(sec.dataset.id, true); log('like', { id: sec.dataset.id, on: true, how: 'double' });
        return;
      }
      lastTap = now;
      single = setTimeout(() => {
        muted = !muted;
        document.querySelectorAll('.reels video').forEach((v) => { v.muted = muted; });
        const f = h(`<div class="flash">${ic(muted ? 'volOff' : 'volOn')}</div>`); sec.querySelector('.rm').appendChild(f); setTimeout(() => f.remove(), 750);
      }, 280);
    };
    feed.addEventListener('pointerup', up);
    feed.addEventListener('pointercancel', () => { clearTimeout(hold); down = null; });
    el.addEventListener('click', (e) => { const t = e.target.closest('.info .cp'); if (t) t.classList.toggle('open'); });

    let positioned = false;
    return {
      el,
      show() {
        visible = true;
        if (!positioned) { positioned = true; requestAnimationFrame(() => { feed.scrollTop = start * feed.clientHeight; }); }
        play(active);
      },
      hide() { visible = false; feed.querySelectorAll('video').forEach((v) => v.pause()); },
      destroy() { io.disconnect(); }
    };
  }
  function ReelsTab() {
    const real = D.items.filter((x) => x.real);
    const rest = D.items.filter((x) => !x.real).slice().sort(() => rnd() - 0.5);
    const r = Reels([...real, ...rest], { from: 'reels' });
    const v = { el: h('<div class="view" style="background:#000"></div>'), dark: true, show: r.show, hide: r.hide };
    v.el.appendChild(r.el);
    return v;
  }
  // 저장됨, 탐색, 프로필에서 연 릴스와 게시물: 위에 뒤로와 카메라, 아래에 댓글 칸, 탭바 없음
  function ReelsViewer(list, start, from) {
    const r = Reels(list, { start, viewer: true, from });
    const v = { el: h('<div class="view" style="background:#000"></div>'), dark: true, cover: true, show: r.show, hide: r.hide, destroy: r.destroy };
    v.el.appendChild(r.el);
    return v;
  }

  /* ---------- 게시물(피드 형태) ---------- */
  const postHTML = (it, from) => `<article class="post" data-id="${it.id}" data-from="${from}">
      <div class="ph-head"><i class="av" style="--a:${it.avatar}"></i><span>${esc(it.user)}</span><span class="sp"></span><button data-act="more">${ic('more')}</button></div>
      <div class="pm">${media(it, { play: true })}</div>
      <div class="acts">${likeBtn(it)}<button data-act="comment">${ic('comment')}<span>${fmt(it.comments)}</span></button><button data-act="repost">${ic('repost')}<span>${fmt(it.reposts)}</span></button><button data-act="share">${ic('send')}<span>${fmt(it.shares)}</span></button><span class="sp"></span>${saveBtn(it, false)}</div>
      <div class="ptxt"><div><b>${esc(it.user)}</b> ${esc(it.caption)}</div><div class="m">댓글 ${fmt(it.comments)}개 모두 보기</div><div class="d">${Math.floor(rnd() * 6) + 1}일 전</div></div></article>`;
  function bindPostVideos(root) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { const v = en.target.querySelector('video'); if (!v) return; if (en.isIntersecting) { v.muted = muted; v.play().catch(() => {}); } else v.pause(); }), { root, threshold: 0.6 });
    root.querySelectorAll('.pm').forEach((p) => io.observe(p));
    root.addEventListener('dblclick', (e) => { const p = e.target.closest('.pm'); if (!p) return; const id = p.closest('[data-id]').dataset.id; likeItem(id, true); log('like', { id, on: true, how: 'double' }); });
    return io;
  }
  function PostsView(list, start, from) {
    const el = h(`<div class="view">${navbar({ left: backBtn, title: '게시물' })}<div class="scroll">${list.map((it) => postHTML(it, from)).join('')}</div></div>`);
    const sc = el.querySelector('.scroll');
    const io = bindPostVideos(sc);
    let placed = false;
    return { el, show() { if (!placed) { placed = true; requestAnimationFrame(() => { const t = sc.children[start]; if (t) sc.scrollTop = t.offsetTop; }); } }, hide() { sc.querySelectorAll('video').forEach((v) => v.pause()); }, destroy() { io.disconnect(); } };
  }
  // 목록 안의 하나를 연다: 릴스는 릴스 화면, 게시물은 게시물 화면
  function openFrom(list, id, from) {
    const it = byId.get(id);
    log('open_item', { id, from });
    // 지금 인스타그램: 저장됨, 탐색, 프로필에서 연 릴스와 게시물은 같은 몰입형 보기(위아래로 넘김)로 열린다
    push(ReelsViewer(list, list.indexOf(it), from));
  }

  /* ---------- 공통: 사람, 아바타 ---------- */
  const AVC = ['#c9a98f', '#9fb0c2', '#b5c6a2', '#cfaeae', '#bcb3cf', '#a6c2bd', '#dcc79f', '#a8bad0'];
  const colorOf = (name) => { const f = D.friends.find((x) => x[0] === name); if (f) return f[1]; const it = D.items.find((x) => x.user === name); if (it) return it.avatar; let h2 = 0; for (const c of name) h2 = (h2 * 31 + c.charCodeAt(0)) >>> 0; return AVC[h2 % AVC.length]; };
  const avt = (name, size, ring = '') => `<i class="avt${ring ? ' ' + ring : ''}" style="--a:${colorOf(name)};--s:${size}px"></i>`;
  const people = () => { const m = new Map(); D.friends.forEach(([n]) => m.set(n, { user: n, name: '' })); D.items.forEach((it) => { if (!m.has(it.user)) m.set(it.user, { user: it.user, name: it.topic ? it.topic + ' 계정' : '' }); }); return [...m.values()]; };
  const ago2 = (t) => { const d = (Date.now() - t) / 1000; if (d < 3600) return Math.max(1, Math.floor(d / 60)) + '분'; if (d < 86400) return Math.floor(d / 3600) + '시간'; if (d < 86400 * 7) return Math.floor(d / 86400) + '일'; return Math.floor(d / 86400 / 7) + '주'; };

  /* ---------- 홈 ---------- */
  function HomeView() {
    const list = D.items.slice().sort(() => rnd() - 0.5).slice(0, 16);
    const el = h(`<div class="view home"><header class="nav"><div class="home-head"><span class="logo" data-k="logo">Instagram</span><button class="ib" data-k="noti" aria-label="알림">${ic('heart')}<i class="badge"></i></button></div></header>
      <div class="scroll"><div class="stories">
        <button class="story me" data-k="story">${avt(D.me.user, 78)}<span class="plus">${ic('plus')}</span><span class="t">내 스토리</span></button>
        ${D.friends.slice(1).map(([n], i) => `<button class="story" data-k="story">${avt(n, 78, i > 4 ? 'seen' : 'ring')}<span class="t">${esc(n)}</span></button>`).join('')}
      </div>${list.map((it) => postHTML(it, 'home')).join('')}<div style="height:24px"></div></div></div>`);
    const sc = el.querySelector('.scroll');
    bindPostVideos(sc);
    el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'noti') { log('noti_open', {}); push(NotificationsView()); }
      if (k.dataset.k === 'story') notYet('스토리');
    });
    return { el, hide() { sc.querySelectorAll('video').forEach((v) => v.pause()); } };
  }
  function NotificationsView() {
    const now = Date.now(), H = 3600000;
    const pick = (i) => D.items[(i * 7) % D.items.length];
    const rows = [
      ['오늘', [[D.friends[2][0], '님이 회원님의 릴스를 좋아합니다.', 2 * H, pick(1)], [D.friends[3][0], '님이 회원님을 팔로우하기 시작했습니다.', 5 * H, null]]],
      ['이번 주', [[D.friends[1][0], '님이 회원님의 게시물에 댓글을 남겼습니다: 저장해 둡니다', 30 * H, pick(2)], [D.friends[4][0], '님 외 12명이 회원님의 게시물을 좋아합니다.', 50 * H, pick(3)], [D.friends[6][0], '님이 회원님을 팔로우하기 시작했습니다.', 70 * H, null]]],
      ['이번 달', [[D.friends[5][0], '님이 회원님의 게시물을 공유했습니다.', 200 * H, pick(4)], [D.friends[7][0], '님이 회원님의 컬렉션에 저장했습니다: 도쿄 여행', 300 * H, pick(5)]]]
    ];
    const el = h(`<div class="view">${navbar({ left: backBtn, title: '알림' })}<div class="scroll">
      ${rows.map(([g, list]) => `<div class="ntf-g">${g}</div>${list.map(([n, txt, dt, it]) => `<div class="ntf">${avt(n, 44)}<p><b>${esc(n)}</b>${esc(txt)} <span>${ago2(now - (now - dt))}</span></p>${it ? `<span class="th">${media(it, { small: true })}</span>` : '<button class="btn blue">팔로우</button>'}</div>`).join('')}`).join('')}
      <div style="height:30px"></div></div></div>`);
    return { el };
  }

  /* ---------- 탐색, 검색 (오른쪽 위 저장 아이콘 = 저장됨 지름길) ---------- */
  function ExploreView() {
    const list = D.items.slice().sort(() => rnd() - 0.5);
    const el = h(`<div class="view"><header class="nav"><div class="nav-in" style="gap:12px;padding:0 16px"><button class="search" data-k="search" style="flex:1;margin:0">${ic('search')}<span>검색</span></button>
      <button class="ib" data-act="go-saved" data-from="explore" aria-label="저장됨">${ic('save')}</button></div></header>
      <div class="scroll"><div class="explore">${list.map((it, i) => tile(it, i % 10 === 2 || i % 10 === 5 ? 'tall' : '')).join('')}</div></div></div>`);
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-k="search"]')) { log('search_open', {}); push(SearchView()); return; }
      const t = e.target.closest('[data-open]'); if (t) openFrom(list, t.dataset.open, 'explore');
    });
    return { el };
  }
  function SearchView() {
    const all = people();
    let recent = S.recentSearch || (S.recentSearch = all.slice(2, 7).map((p) => p.user));
    const el = h(`<div class="view"><header class="nav"><div class="nav-in" style="gap:12px;padding:0 16px"><div class="search" style="flex:1;margin:0">${ic('search')}<input placeholder="검색" enterkeyhint="search" autocomplete="off"></div><button class="cancel" data-k="cancel">취소</button></div></header>
      <div class="scroll"><div class="res"></div></div></div>`);
    const inp = el.querySelector('input'); const res = el.querySelector('.res');
    const row = (p, x) => `<button class="acct" data-u="${esc(p.user)}">${avt(p.user, 44)}<span class="nm"><b>${esc(p.user)}</b><span>${esc(p.name || '팔로우하지 않음')}</span></span>${x ? `<span class="x" data-x="${esc(p.user)}">${ic('x')}</span>` : ''}</button>`;
    const paint = () => {
      const q = inp.value.trim().toLowerCase();
      if (!q) { res.innerHTML = `<div class="sec"><b style="font-size:16px">최근 검색 항목</b><button data-k="clear">모두 지우기</button></div>${recent.map((u) => row(all.find((p) => p.user === u) || { user: u }, true)).join('') || '<div class="empty-s">최근 검색 항목이 없습니다.</div>'}`; return; }
      const hit = all.filter((p) => p.user.includes(q) || (p.name || '').includes(q));
      res.innerHTML = hit.map((p) => row(p, false)).join('') || `<div class="empty-s">"${esc(q)}"에 대한 결과가 없습니다.</div>`;
    };
    inp.addEventListener('input', paint);
    el.addEventListener('click', (e) => {
      const x = e.target.closest('[data-x]'); if (x) { recent = S.recentSearch = recent.filter((u) => u !== x.dataset.x); persist(); paint(); return; }
      const a = e.target.closest('[data-u]'); if (a) { const u = a.dataset.u; recent = S.recentSearch = [u, ...recent.filter((v) => v !== u)].slice(0, 8); persist(); log('search_pick', { user: u }); push(UserView(u)); return; }
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'cancel') pop();
      if (k.dataset.k === 'clear') { recent = S.recentSearch = []; persist(); paint(); }
    });
    paint();
    return { el, show() { paint(); }, focus: inp };
  }

  /* ---------- 메시지(DM): 받은 메시지함, 대화방 ---------- */
  function seedDM() {
    const now = Date.now(), H = 3600000;
    const sv = savedList(); const by = (tp) => (sv.find((x) => x.topic === tp) || sv[0]).id;
    return {
      'yongzu.sub': sv.slice(0, 5).map((it, i) => ({ me: true, kind: 'item', id: it.id, t: now - (60 - i * 9) * H })).concat([{ me: true, kind: 'text', text: '이거 주말에 다시 보기', t: now - 3 * H }]),
      'gaeun.yu': [{ me: false, kind: 'text', text: '어제 말한 카페 어디였지?', t: now - 6 * H }, { me: true, kind: 'item', id: by('카페'), t: now - 5.8 * H }, { me: false, kind: 'text', text: '오 여기 저장해둘게', t: now - 2 * H }],
      'seyoung': [{ me: false, kind: 'item', id: D.items[5].id, t: now - 26 * H }, { me: true, kind: 'text', text: 'ㅋㅋㅋ 이거 완전 나', t: now - 25 * H }],
      'jungwoo.p': [{ me: false, kind: 'text', text: '도쿄 여행 컬렉션에 넣어놨어', t: now - 50 * H }, { me: true, kind: 'text', text: '고마워 확인할게', t: now - 49 * H }],
      'soyoon': [{ me: false, kind: 'text', text: '내일 봐', t: now - 72 * H }],
      'hyuna.k': [{ me: false, kind: 'item', id: D.items[12].id, t: now - 9 * H }],
      'seulgi': [{ me: true, kind: 'text', text: '사진 보냈어', t: now - 120 * H }, { me: false, kind: 'text', text: '고마워', t: now - 119 * H }],
      'juyeon': [{ me: false, kind: 'text', text: '이거 저장해 둬', t: now - 150 * H }],
      'sehee.park': [{ me: true, kind: 'text', text: '맛집 리스트 공유해줘', t: now - 200 * H }]
    };
  }
  if (!S.dm) { S.dm = seedDM(); S.unread = { 'gaeun.yu': true, 'hyuna.k': true }; persist(); }
  const lastMsg = (n) => { const m = S.dm[n]; return m && m[m.length - 1]; };
  const threadsSorted = () => Object.keys(S.dm).sort((a, b) => (lastMsg(b) ? lastMsg(b).t : 0) - (lastMsg(a) ? lastMsg(a).t : 0));
  const preview = (n) => { const m = lastMsg(n); if (!m) return ''; if (m.kind === 'item') { const it = byId.get(m.id); const what = it && it.kind === 'post' ? '게시물' : '릴스'; return m.me ? `회원님이 ${what}을 보냈습니다` : `${what}을 보냈습니다`; } return (m.me ? '회원님: ' : '') + m.text; };
  function sendDM(name, msg) { (S.dm[name] = S.dm[name] || []).push({ ...msg, t: Date.now() }); persist(); }

  function DMView() {
    const el = h(`<div class="view dm"><header class="nav"><div class="nav-in" style="padding:0 16px">
        <span class="dm-me">${esc(D.me.user)}${ic('chevDown')}</span><button class="ib" data-k="new" aria-label="새 메시지">${ic('edit')}</button></div></header>
      <div class="scroll"><div class="search" style="margin:4px 16px 12px">${ic('search')}<span>검색</span></div>
        <div class="notes">
          <div class="note me">${avt(D.me.user, 74)}<span class="bub add">메모 남기기...</span><span class="t">내 메모</span></div>
          ${D.friends.slice(1, 7).map(([n], i) => `<div class="note">${avt(n, 74)}${i % 2 === 0 ? `<span class="bub">${['오늘 뭐 먹지', '전시 추천받아요', '♫ lofi beats'][i / 2]}</span>` : ''}<span class="t">${esc(n)}</span></div>`).join('')}
        </div>
        <div class="sec" style="padding-top:6px"><b style="font-size:16px">메시지</b><button style="color:var(--fg2);font-weight:500">요청</button></div>
        <div class="threads"></div><div style="height:20px"></div></div></div>`);
    const box = el.querySelector('.threads');
    const paint = () => {
      box.innerHTML = threadsSorted().map((n) => { const m = lastMsg(n); const un = !!S.unread[n];
        return `<button class="thr${un ? ' un' : ''}" data-u="${esc(n)}">${avt(n, 56)}<span class="nm"><b>${esc(n)}</b><span><em>${esc(preview(n))}</em> · ${m ? ago2(m.t) : ''}</span></span>${un ? '<i class="dot"></i>' : ''}<span class="cam">${ic('camera')}</span></button>`; }).join('');
    };
    el.addEventListener('click', (e) => {
      const t = e.target.closest('[data-u]'); if (t) { push(ChatView(t.dataset.u, 'inbox')); return; }
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'new') NewMessageSheet();
    });
    paint();
    return { el, show: paint };
  }
  function NewMessageSheet() {
    const s = openSheet(`<div class="sh-head3"><span></span><span class="t">새 메시지</span><span></span></div>
      <div class="to-row"><b>받는 사람:</b><input placeholder="검색" autocomplete="off"></div>
      <div class="sh-body"><div class="grp">추천</div>${D.friends.map(([n]) => `<button class="acct" data-u="${esc(n)}">${avt(n, 44)}<span class="nm"><b>${esc(n)}</b><span>${esc(n)}</span></span><span class="radio"></span></button>`).join('')}<div style="height:20px"></div></div>`, { cls: 'tall' });
    s.el.addEventListener('click', (e) => { const a = e.target.closest('[data-u]'); if (!a) return; s.close('pick'); push(ChatView(a.dataset.u, 'new')); });
  }
  function ChatView(name, from) {
    delete S.unread[name]; persist();
    log('chat_open', { to: name, from });
    const el = h(`<div class="view chat"><header class="nav line"><div class="nav-in" style="padding:0 12px 0 8px">
        <button class="ib" data-act="back" aria-label="뒤로">${ic('back')}</button>
        <div class="who">${avt(name, 32)}<span><b>${esc(name)}</b><em>${esc(name)}</em></span></div>
        <button class="ib">${ic('phone')}</button><button class="ib">${ic('video')}</button></div></header>
      <div class="scroll"><div class="intro">${avt(name, 96)}<b>${esc(name)}</b><span>${esc(name)} · Instagram</span><button class="btn gray" data-k="profile">프로필 보기</button></div><div class="msgs"></div></div>
      <div class="composer"><div class="pill"><span class="camc">${ic('camera')}</span><input placeholder="메시지 보내기..." enterkeyhint="send" autocomplete="off"><span class="acts">${ic('mic')}${ic('image')}${ic('sticker')}</span><button class="send" data-k="send">보내기</button></div></div></div>`);
    const sc = el.querySelector('.scroll'); const box = el.querySelector('.msgs'); const inp = el.querySelector('input'); const pill = el.querySelector('.pill');
    const bubble = (m, last) => {
      const side = m.me ? 'me' : 'them';
      const pic = !m.me && last ? avt(name, 28) : (!m.me ? '<i class="avt-gap"></i>' : '');
      if (m.kind === 'item') {
        const it = byId.get(m.id); if (!it) return '';
        return `<div class="row ${side}">${pic}<button class="card" data-open="${it.id}"><span class="ch">${avt(it.user, 24)}<b>${esc(it.user)}</b></span><span class="cm">${media(it, { small: true })}${it.kind === 'reel' ? `<span class="kind">${ic('reelSmall')}</span>` : ''}</span><span class="cc">${esc(it.caption.split('\n')[0])}</span></button></div>`;
      }
      return `<div class="row ${side}">${pic}<span class="bb">${esc(m.text)}</span></div>`;
    };
    const paint = () => {
      const ms = S.dm[name] || [];
      let html = '', prevT = 0;
      ms.forEach((m, i) => {
        if (m.t - prevT > 3600000) html += `<div class="stamp">${new Date(m.t).toLocaleString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' })}</div>`;
        prevT = m.t;
        const next = ms[i + 1]; const last = !next || next.me !== m.me;
        html += bubble(m, last);
      });
      box.innerHTML = html;
      requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; });
    };
    const send = () => { const v = inp.value.trim(); if (!v) return; sendDM(name, { me: true, kind: 'text', text: v }); log('dm_send', { to: name, len: v.length }); inp.value = ''; pill.classList.remove('typing'); paint(); };
    inp.addEventListener('input', () => pill.classList.toggle('typing', !!inp.value.trim()));
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
    el.addEventListener('click', (e) => {
      const c = e.target.closest('[data-open]'); if (c) { const ids = (S.dm[name] || []).filter((m) => m.kind === 'item').map((m) => byId.get(m.id)).filter(Boolean); log('chat_open_item', { id: c.dataset.open, to: name }); push(ReelsViewer(ids, ids.findIndex((x) => x.id === c.dataset.open), 'dm')); return; }
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'send') send();
      if (k.dataset.k === 'profile') push(UserView(name));
    });
    paint();
    return { el, cover: true, show: paint };
  }

  /* ---------- 프로필 → 메뉴 → 설정 및 활동 → 저장됨 ---------- */
  function profileHTML({ user, name, bio, posts, followers, following, mine, grid, reels }) {
    return `<div class="scroll">
      <div class="pf-top">
        <span class="pf-av">${avt(user, 86)}${mine ? `<span class="plus">${ic('plus')}</span>` : ''}</span>
        <div class="pf-r"><b class="pf-name">${esc(name || user)}</b>
          <div class="stats"><div><b>${posts}</b><span>게시물</span></div><div><b>${fmt(followers)}</b><span>팔로워</span></div><div><b>${fmt(following)}</b><span>팔로잉</span></div></div></div>
      </div>
      <div class="pf-bio">${esc(bio || '')}</div>
      <div class="pf-btns">${mine ? '<button data-k="edit">프로필 편집</button><button data-k="share">프로필 공유</button>' : '<button class="blue" data-k="follow">팔로우</button><button data-k="msg">메시지</button>'}<button class="sq" data-k="addp">${ic('people')}</button></div>
      <div class="hl">${mine ? `<div class="h1"><i class="new">${ic('plus')}</i><span>신규</span></div>` : ''}${['여행', '카페', '작업', '도쿄'].map((t, i) => `<div class="h1">${avt(t + i, 64, 'hlr')}<span>${t}</span></div>`).join('')}</div>
      <div class="pf-tabs"><button class="on" data-tabk="grid">${ic('grid')}</button><button data-tabk="reels">${ic('reelSmall')}</button><button data-tabk="tag">${ic('tag')}</button></div>
      <div class="pf-body" data-grid="${grid.length}" data-reels="${reels.length}"></div>
    </div>`;
  }
  function bindProfile(el, { grid, reels, from }) {
    const body = el.querySelector('.pf-body');
    let tab = 'grid';
    const paint = () => {
      el.querySelectorAll('[data-tabk]').forEach((b) => b.classList.toggle('on', b.dataset.tabk === tab));
      if (tab === 'grid') body.innerHTML = `<div class="grid3 g34">${grid.map((it) => tile(it)).join('')}</div>`;
      else if (tab === 'reels') body.innerHTML = `<div class="grid3 g916">${reels.map((it) => `<button class="tile" data-open="${it.id}">${media(it, { small: true })}<span class="views">${ic('reels')}${fmt(Math.round(it.likes * 7.3))}</span></button>`).join('')}</div>`;
      else body.innerHTML = `<div class="empty">${ic('tag')}<b>회원님이 나온 사진 및 동영상</b>사람들이 회원님을 사진 및 동영상에 태그하면 태그된 사진 및 동영상이 여기에 표시됩니다.</div>`;
    };
    el.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tabk]'); if (t) { tab = t.dataset.tabk; paint(); return; }
      const o = e.target.closest('[data-open]'); if (o) { openFrom(tab === 'reels' ? reels : grid, o.dataset.open, from); return; }
    });
    paint();
  }
  function ProfileView() {
    const grid = D.items.filter((x) => !x.real && (x.topic === '디자인' || x.topic === '타이포그래피')).slice(0, D.me.posts);
    const reels = grid.filter((x) => x.kind === 'reel');
    const el = h(`<div class="view"><header class="nav"><div class="pf-head"><span class="u">${esc(D.me.user)}${ic('chevDown')}</span>
        <button class="ib" data-k="create">${ic('plusSq')}</button><button class="ib" data-k="menu" aria-label="메뉴">${ic('menu')}</button></div></header>
      ${profileHTML({ user: D.me.user, name: D.me.name, bio: D.me.bio, posts: D.me.posts, followers: D.me.followers, following: D.me.following, mine: true, grid, reels })}</div>`);
    bindProfile(el, { grid, reels, from: 'profile' });
    el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'menu') { log('menu_open', {}); push(SettingsView()); }
      else if (['edit', 'share', 'create', 'addp'].includes(k.dataset.k)) notYet(k.textContent.trim() || '만들기');
    });
    return { el };
  }
  // 다른 사람 프로필(검색, 대화방에서 연다)
  function UserView(user) {
    const grid = D.items.filter((x) => x.user === user);
    const reels = grid.filter((x) => x.kind === 'reel');
    const el = h(`<div class="view">${navbar({ left: backBtn, title: esc(user), right: `<button class="ib">${ic('more')}</button>` })}
      ${profileHTML({ user, name: user, bio: grid[0] ? grid[0].topic + ' 이야기를 올립니다' : '', posts: grid.length, followers: 1200 + user.length * 311, following: 180 + user.length * 7, mine: false, grid, reels })}</div>`);
    bindProfile(el, { grid, reels, from: 'user' });
    el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'follow') { k.classList.toggle('blue'); k.textContent = k.classList.contains('blue') ? '팔로우' : '팔로잉'; }
      if (k.dataset.k === 'msg') push(ChatView(user, 'profile'));
    });
    return { el };
  }
  function SettingsView() {
    const r = (k, icon, name, sub = '', val = '') => `<button class="row" data-k="${k}">${ic(icon)}<span class="nm"><b>${name}</b>${sub ? `<span>${sub}</span>` : ''}</span>${val ? `<span class="val">${val}</span>` : ''}${ic('chev', 'chev')}</button>`;
    const el = h(`<div class="view">${navbar({ left: backBtn, title: '설정 및 활동' })}<div class="scroll">
      <div class="search">${ic('search')}<span>검색</span></div>
      <div class="grp">내 계정</div>${r('x', 'meta', 'Meta 계정', '비밀번호, 보안, 개인정보, 크로스 프로필 환경, 광고 기본 설정')}<div class="gap8"></div>
      <div class="grp">내 Instagram 사용 방식</div>
      ${r('saved', 'save', '저장됨')}${r('x', 'history', '보관')}${r('x', 'activity', '내 활동')}${r('x', 'bell', '알림')}${r('x', 'clock', '시간 관리')}${r('x', 'ipad', 'iPad용 Instagram')}
      <div class="gap8"></div><div class="grp">구독</div>${r('x', 'star', 'Meta One', '', '구독하지 않음')}${r('x', 'star', 'Instagram Plus', '', '구독하지 않음')}
      <div class="gap8"></div><div class="grp">프로토타입 (IPS 콘셉트, 비공식)</div>
      ${r('log', 'activity', '테스트 기록', `지금까지 ${S.log.length}개`)}${r('reset', 'history', '처음 상태로 되돌리기', '저장, 컬렉션, 기록을 모두 지운다')}
      <div class="note">인스타그램 저장(Saved) 개선 콘셉트를 위한 수업용 프로토타입입니다. 메타, 인스타그램과 관계없습니다. 흐름: ${esc(FLOW)}</div><div style="height:30px"></div>
      </div></div>`);
    el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'saved') { log('open_saved', { from: 'settings' }); push(SavedView('settings')); }
      else if (k.dataset.k === 'log') push(LogView());
      else if (k.dataset.k === 'reset') { if (confirm('저장, 컬렉션, 테스트 기록을 처음 상태로 되돌릴까요?')) { S = fresh(); persist(); location.reload(); } }
      else notYet(k.querySelector('b').textContent);
    });
    return { el, show() { const s = el.querySelector('[data-k="log"] .nm span'); if (s) s.textContent = `지금까지 ${S.log.length}개`; } };
  }
  function LogView() {
    const el = h(`<div class="view">${navbar({ left: backBtn, title: '테스트 기록', right: '<button data-k="copy" style="color:var(--blue);font-weight:600">복사</button>' })}<div class="scroll"><div class="log"></div>
      <div style="padding:0 16px 40px"><button data-k="clear" style="color:#ed4956">기록만 지우기</button></div></div></div>`);
    const line = (x) => { const s = Math.round((x.t - S.startedAt) / 1000); const rest = Object.entries(x).filter(([k]) => !['t', 'type', 'flow'].includes(k)).map(([k, v]) => `${k}=${v}`).join(' '); return `${new Date(x.t).toLocaleTimeString('ko-KR')} (+${s}s) ${x.type} ${rest}`; };
    const paint = () => { el.querySelector('.log').innerHTML = S.log.slice().reverse().map((x) => `<div>${esc(line(x))}</div>`).join('') || '<div>아직 기록이 없습니다</div>'; };
    el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'copy') { const txt = S.log.map(line).join('\n'); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast({ text: '기록을 복사했습니다' })).catch(() => toast({ text: '복사할 수 없습니다' })); }
      if (k.dataset.k === 'clear' && confirm('테스트 기록만 지울까요? 저장 상태는 그대로 둡니다.')) { S.log = []; S.startedAt = Date.now(); persist(); paint(); }
    });
    return { el, show: paint };
  }

  /* ---------- 저장됨 ---------- */
  const CHIPS = ['모두', '컬렉션', '장편 영상', '시리즈', '릴스', '게시물', '오디오'];
  function SavedView(from) {
    let chip = '모두';
    const el = h(`<div class="view">${navbar({ left: backBtn, title: '저장됨', right: `<button class="ib" data-k="search">${ic('search')}</button><button class="ib" data-k="plus">${ic('plus')}</button>` })}
      <div class="chips">${CHIPS.map((c) => `<button data-chip="${c}" class="${c === chip ? 'on' : ''}">${c}</button>`).join('')}</div><div class="scroll"></div></div>`);
    const sc = el.querySelector('.scroll');
    const sub = (c) => c.shared ? `<span>${ic('people')}회원 ${c.shared + 1}명</span>` : `<span>${ic('lock')}비공개</span>`;
    const cov = (it) => it ? media(it, { small: true }) : '';
    function paint() {
      const all = savedList();
      el.querySelectorAll('[data-chip]').forEach((b) => b.classList.toggle('on', b.dataset.chip === chip));
      if (chip === '모두') {
        const cols = colsSorted().slice(0, 4);
        sc.innerHTML = `<div class="sec"><b>컬렉션</b><button data-k="allcols">모두 보기</button></div>
          <div class="minicols">${cols.map((c) => `<button class="minicol" data-col="${c.id}"><span class="cov">${cov(colCover(c))}</span><span class="nm"><b>${esc(c.name)}</b>${sub(c)}</span></button>`).join('')}</div>
          <div class="sec" style="padding-top:22px"><b>릴스 및 게시물</b><button data-k="manage">관리</button></div>
          ${all.length ? `<div class="grid3">${all.map((it) => tile(it)).join('')}</div>` : emptyHTML()}`;
      } else if (chip === '컬렉션') {
        const q = all.slice(0, 4);
        sc.innerHTML = `<div class="bigcols"><button class="bigcol" data-col="all"><span class="cov quad">${[0, 1, 2, 3].map((i) => `<div>${cov(q[i])}</div>`).join('')}</span><span class="nm"><b>모든 게시물</b></span></button>
          ${colsSorted().map((c) => `<button class="bigcol" data-col="${c.id}"><span class="cov">${cov(colCover(c))}</span><span class="nm"><b>${esc(c.name)}</b>${sub(c)}</span></button>`).join('')}</div>`;
      } else if (chip === '릴스' || chip === '게시물') {
        const k = chip === '릴스' ? 'reel' : 'post';
        const l = all.filter((x) => x.kind === k);
        sc.innerHTML = l.length ? `<div class="grid3">${l.map((it) => tile(it)).join('')}</div>` : emptyHTML();
      } else sc.innerHTML = emptyHTML(chip);
    }
    const emptyHTML = (what) => `<div class="empty">${ic('save')}<b>${what ? `저장한 ${what} 없음` : '저장'}</b>${what ? '' : '다시 보고 싶은 사진과 동영상을 저장하세요. 콘텐츠를 저장해도 다른 사람에게 알림이 전송되지 않으며, 저장된 콘텐츠는 회원님만 볼 수 있습니다.'}</div>`;
    el.addEventListener('click', (e) => {
      const c = e.target.closest('[data-chip]'); if (c) { chip = c.dataset.chip; log('saved_chip', { chip }); paint(); sc.scrollTop = 0; return; }
      const col = e.target.closest('[data-col]'); if (col) { push(CollectionView(col.dataset.col, 'saved')); return; }
      const t = e.target.closest('[data-open]'); if (t) { const all = savedList(); openFrom(chip === '릴스' ? all.filter((x) => x.kind === 'reel') : chip === '게시물' ? all.filter((x) => x.kind === 'post') : all, t.dataset.open, 'saved'); return; }
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'allcols') { chip = '컬렉션'; log('saved_chip', { chip, how: 'viewall' }); paint(); sc.scrollTop = 0; }
      if (k.dataset.k === 'plus') NewCollectionSheet(null);
      if (k.dataset.k === 'manage') notYet('관리');
      if (k.dataset.k === 'search') notYet('저장됨 검색');
    });
    log('saved_view', { from });
    return { el, show: paint };
  }
  // 컬렉션 안: 3열 격자, ⋯ → 선택(여러 개 골라 컬렉션에서 삭제, 다른 컬렉션으로 이동, 저장 취소) / 컬렉션 수정(이름, 삭제)
  function CollectionView(cid, from) {
    const isAll = cid === 'all';
    const c = isAll ? null : colById(cid);
    const name = () => isAll ? '모든 게시물' : (c ? c.name : '');
    let selecting = false; const sel = new Set();
    const el = h(`<div class="view col-view">${navbar({ left: backBtn, title: '', right: '' })}<div class="col-title"></div><div class="scroll"></div><div class="selbar"></div></div>`);
    const sc = el.querySelector('.scroll'); const bar = el.querySelector('.selbar');
    const list = () => isAll ? savedList() : (c ? colList(c) : []);
    const head = () => {
      el.querySelector('.nav .t').textContent = selecting ? (sel.size ? `${sel.size}개 선택됨` : '항목 선택') : name();
      el.querySelector('.nav .side.r').innerHTML = selecting ? '<button class="txtbtn" data-k="done">취소</button>' : `<button class="ib" data-k="more">${ic('more')}</button>`;
      el.classList.toggle('selecting', selecting);
      bar.innerHTML = selecting ? `<button data-k="unsave" ${sel.size ? '' : 'disabled'}>저장 취소</button>${isAll ? '' : `<button data-k="remove" ${sel.size ? '' : 'disabled'}>컬렉션에서 삭제</button>`}<button data-k="move" ${sel.size ? '' : 'disabled'}>컬렉션에 추가</button>` : '';
    };
    const paint = () => {
      const l = list();
      sc.innerHTML = l.length ? `<div class="grid3 g34">${l.map((it) => `<button class="tile${sel.has(it.id) ? ' sel' : ''}" data-open="${it.id}">${media(it, { small: true })}${it.kind === 'reel' ? `<span class="kind">${ic('reelSmall')}</span>` : ''}<span class="chk">${ic('check')}</span></button>`).join('')}</div>` : `<div class="empty">${ic('save')}<b>이 컬렉션에 저장</b>이 컬렉션에 사진과 동영상을 추가하세요.</div>`;
      head();
    };
    el.addEventListener('click', (e) => {
      const t = e.target.closest('[data-open]');
      if (t) {
        if (selecting) { const id = t.dataset.open; sel.has(id) ? sel.delete(id) : sel.add(id); t.classList.toggle('sel', sel.has(id)); head(); return; }
        openFrom(list(), t.dataset.open, 'collection'); return;
      }
      const k = e.target.closest('[data-k]'); if (!k || k.disabled) return;
      if (k.dataset.k === 'more') {
        log('col_menu', { col: name() });
        const s = openSheet(`<div class="menu-list"><button data-m="sel">${ic('select')}선택...</button>${isAll ? '' : `<button data-m="edit">${ic('edit')}컬렉션 수정</button><button data-m="ppl">${ic('people')}컬렉션에 사람 추가</button>`}</div>`);
        s.el.addEventListener('click', (ev) => {
          const m = ev.target.closest('[data-m]'); if (!m) return; s.close(m.dataset.m);
          if (m.dataset.m === 'sel') { selecting = true; sel.clear(); log('col_select', { col: name() }); paint(); }
          else if (m.dataset.m === 'edit') EditCollectionSheet(c, () => { if (!colById(c.id)) { pop(); return; } paint(); });
          else notYet('사람 추가');
        });
      }
      if (k.dataset.k === 'done') { selecting = false; sel.clear(); paint(); }
      if (k.dataset.k === 'unsave') { const n = sel.size; sel.forEach((id) => unsaveItem(id)); log('col_bulk_unsave', { col: name(), n }); selecting = false; sel.clear(); paint(); toast({ text: `${n}개 항목의 저장을 취소했습니다` }); }
      if (k.dataset.k === 'remove') { const n = sel.size; sel.forEach((id) => removeFromCol(c, id)); log('col_bulk_remove', { col: name(), n }); selecting = false; sel.clear(); paint(); toast({ text: `${n}개 항목을 ${esc(name())}에서 삭제했습니다` }); }
      if (k.dataset.k === 'move') {
        const ids = [...sel];
        const s = openSheet(`<div class="sh-head"><span class="t">컬렉션에 추가</span></div><div class="sh-body">${colsSorted().filter((x) => !c || x.id !== c.id).map((x) => { const cv = colCover(x); return `<button class="crow" data-c="${x.id}"><span class="cov">${cv ? media(cv, { small: true }) : ''}</span><span class="nm"><b>${esc(x.name)}</b><span>${x.shared ? `회원 ${x.shared + 1}명` : '비공개'}</span></span></button>`; }).join('')}<div style="height:14px"></div></div>`, { height: '60%' });
        s.el.addEventListener('click', (ev) => {
          const r = ev.target.closest('[data-c]'); if (!r) return;
          const to = colById(r.dataset.c); ids.forEach((id) => addToCol(to, id));
          log('col_bulk_add', { from: name(), to: to.name, n: ids.length });
          s.close('done'); selecting = false; sel.clear(); paint();
          toast({ text: `${ids.length}개 항목을 ${esc(to.name)}에 추가했습니다`, action: '보기', onAction: () => push(CollectionView(to.id, 'toast')) });
        });
      }
    });
    log('col_view', { col: name(), from, n: list().length });
    return { el, show: paint };
  }
  function EditCollectionSheet(c, after) {
    const cv = colCover(c);
    const s = openSheet(`<div class="sh-head3"><button class="l" data-k="cancel">취소</button><span class="t">컬렉션 수정</span><button class="r" data-k="save">완료</button></div>
      <div class="sh-body newcol"><div class="cov">${cv ? media(cv, { small: true }) : ''}</div><button class="link-c" data-k="cover">커버 사진 변경</button>
        <div class="field"><label>컬렉션 이름</label><input maxlength="40" value="${esc(c.name)}" autocomplete="off"><span class="cnt">${c.name.length} / 40</span></div>
        <button class="del-c" data-k="del">컬렉션 삭제</button></div>`, { cls: 'tall' });
    const inp = s.el.querySelector('input');
    inp.addEventListener('input', () => { s.el.querySelector('.cnt').textContent = `${inp.value.length} / 40`; });
    s.el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'cancel') s.close('cancel');
      if (k.dataset.k === 'cover') notYet('커버 사진 변경');
      if (k.dataset.k === 'save') { const v = inp.value.trim(); if (v && v !== c.name) { log('col_rename', { from: c.name, to: v }); c.name = v; persist(); } s.close('done'); after(); }
      if (k.dataset.k === 'del' && confirm(`'${c.name}' 컬렉션을 삭제할까요? 게시물은 저장됨에 남습니다.`)) { log('col_delete', { col: c.name }); S.collections = S.collections.filter((x) => x.id !== c.id); persist(); s.close('done'); after(); }
    });
  }

  /* ---------- 시작 ---------- */
  // 넓은 화면: iPhone 16 Pro 목업 틀 안에 402x874로 보여 준다(창이 작으면 줄인다)
  const setW = () => {
    const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    const framed = window.innerWidth >= 600 && !standalone;
    document.documentElement.classList.toggle('framed', framed && !qs.has('sim'));
    // ?sim : 틀 없이 iPhone 16 Pro 여백(위 62, 아래 34)만 흉내 낸다(캡처와 맞대 보기용)
    document.documentElement.classList.toggle('sim', qs.has('sim'));
    if (framed) document.documentElement.style.setProperty('--fs', Math.min(1, (window.innerHeight - 32) / 916.2, (window.innerWidth - 32) / 449.4));
    // ?dz : 화면 확대('더 큰 텍스트', 375pt) 폰을 흉내 낸다. 기본은 402pt
    document.documentElement.classList.toggle('dz', (framed || qs.has('sim')) && qs.has('dz'));
    app.style.setProperty('--cw', app.clientWidth + 'px');
  };
  setW(); window.addEventListener('resize', setW);
  app.appendChild(statusbar);
  app.appendChild(tabbar);
  tabbar.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) switchTab(b.dataset.tab); });
  const startTab = TABS.includes(qs.get('tab')) ? qs.get('tab') : 'reels';
  switchTab(startTab, 'start');
  document.addEventListener('visibilitychange', () => { const t = top(); if (document.hidden) t && t.hide && t.hide(); else t && t.show && t.show(); });
  // 개발용: 콘솔에서 상태 보기
  window.IPS_PROTO = { get state() { return S; }, flows: Flows, flow: FLOW };
})();
