/* 저장됨 탐색 UT
 * 화면 두 개: asis(지금 인스타그램 저장됨: 3열, 최근 저장순, 날짜 없음) / tobe(일자별, 크게·작게, 정렬, 하트, 관련 저장물)
 * 참가자 번호로 순서와 과제 세트를 정하고, 과제마다 시간, 성공, 쓴 기능을 기록한다. 기록은 이 브라우저(localStorage)에만 남는다.
 * 주소: ?free=asis | ?free=tobe 과제 없이 보기, ?results 모아 보기
 */
(function () {
  'use strict';
  const D = window.UT_DATA, T = window.UT_TASKS;
  const ITEMS = D.items, BY = new Map(ITEMS.map(i => [i.id, i]));
  const KW = Object.fromEntries(D.keywords.map(k => [k.id, k.name]));
  const HUE = Object.fromEntries(D.keywords.map((k, i) => [k.id, Math.round(i * 360 / D.keywords.length)]));
  const LIMIT = (T.limitSec || 90) * 1000;
  const ZOOMS = [3, 5, 7];
  // 참가자 번호 % 4 → [화면, 세트] 순서. 화면 순서와 세트를 서로 엇갈리게 돌린다
  const COMBOS = [[['asis', 0], ['tobe', 1]], [['tobe', 1], ['asis', 0]], [['asis', 1], ['tobe', 0]], [['tobe', 0], ['asis', 1]]];
  const NAME = { asis: '지금 화면', tobe: '새 화면' };
  const KEY = 'ut-sessions';
  const Q = new URLSearchParams(location.search);

  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
  const ui = { app: $('#app'), tools: $('#tools'), grid: $('#grid'), cue: $('#cue'), detail: $('#detail'), sheet: $('#sheet'), ov: $('#overlay'), toast: $('#toast') };

  /* ---------- 보기 상태 ---------- */
  const V = { mode: 'asis', zi: 0, sort: 'new', heartOnly: false, hearts: new Set() };
  let lastY = 0;
  const setScroll = y => { ui.grid.scrollTop = y; lastY = ui.grid.scrollTop; };
  const resetHearts = () => { V.hearts = new Set(ITEMS.filter(i => i.heart).map(i => i.id)); };

  function resetView() {
    V.zi = 0; V.sort = 'new'; V.heartOnly = false;
    closeDetail(); closeSheet(); renderTools(); renderGrid(); setScroll(0);
  }
  const fmtMonth = ym => { const [y, m] = ym.split('-'); return `${y}년 ${+m}월`; };
  const fmtDay = t => { const [y, m, d] = t.split('-'); return `${y}년 ${+m}월 ${+d}일`; };

  function shown() {
    let a = ITEMS.slice(); // 이미 최근 저장순
    if (V.mode === 'tobe' && V.heartOnly) a = a.filter(i => V.hearts.has(i.id));
    if (V.mode === 'tobe' && V.sort === 'old') a.reverse();
    return a;
  }
  function face(i, big) {
    if (i.src) return `<img src="${esc(i.src)}" alt="" ${big ? '' : 'loading="lazy"'} decoding="async">`;
    return `<span class="ph" style="--h:${HUE[i.k]}"><b>${esc(KW[i.k])}</b><i>#${i.n}</i></span>`;
  }
  function tile(i) {
    const heart = V.mode === 'tobe' && V.hearts.has(i.id) ? '<span class="hb">♥</span>' : '';
    return `<button class="tile" data-id="${i.id}">${face(i)}${heart}</button>`;
  }
  function renderGrid() {
    const cols = V.mode === 'tobe' ? ZOOMS[V.zi] : 3;
    ui.grid.style.setProperty('--cols', cols);
    ui.grid.dataset.cols = cols;
    const a = shown();
    let html = '';
    if (!a.length) html = '<p class="empty">하트 표시한 저장물이 없어요</p>';
    else if (V.mode === 'tobe') {
      const count = {};
      a.forEach(i => { const ym = i.t.slice(0, 7); count[ym] = (count[ym] || 0) + 1; });
      let last = '';
      for (const i of a) {
        const ym = i.t.slice(0, 7);
        if (ym !== last) { html += `<div class="mh" data-ym="${ym}">${fmtMonth(ym)}<small>${count[ym]}</small></div>`; last = ym; }
        html += tile(i);
      }
    } else html = a.map(tile).join('');
    ui.grid.innerHTML = html;
  }
  function renderTools() {
    ui.app.dataset.mode = V.mode;
    if (V.mode !== 'tobe') { ui.tools.innerHTML = ''; return; }
    ui.tools.innerHTML =
      `<button class="chip" data-act="sort">${V.sort === 'new' ? '최근 저장순' : '오래된 순'} ▾</button>` +
      `<button class="chip${V.heartOnly ? ' on' : ''}" data-act="heart">♥ 하트</button>` +
      `<button class="chip" data-act="date">날짜로 이동</button><span class="sp"></span>` +
      `<button class="zb" data-act="zout" aria-label="작게 보기" ${V.zi === ZOOMS.length - 1 ? 'disabled' : ''}>−</button>` +
      `<button class="zb" data-act="zin" aria-label="크게 보기" ${V.zi === 0 ? 'disabled' : ''}>+</button>`;
  }
  function zoom(d) {
    const n = Math.max(0, Math.min(ZOOMS.length - 1, V.zi + d));
    if (n === V.zi) return;
    const g = ui.grid, r = g.scrollTop / Math.max(1, g.scrollHeight - g.clientHeight);
    V.zi = n; renderTools(); renderGrid();
    setScroll(r * (g.scrollHeight - g.clientHeight));
    if (cur) cur.zoom++;
  }

  /* ---------- 날짜로 이동 ---------- */
  function openSheet() {
    const months = [];
    for (const i of shown()) { const ym = i.t.slice(0, 7); const m = months[months.length - 1]; if (m && m.ym === ym) m.n++; else months.push({ ym, n: 1 }); }
    let html = '<div class="in"><div class="grab"></div>', year = '';
    for (const m of months) {
      const y = m.ym.slice(0, 4);
      if (y !== year) { html += (year ? '</div>' : '') + `<h4>${y}년</h4><div class="ms">`; year = y; }
      html += `<button data-act="jump" data-ym="${m.ym}">${+m.ym.slice(5)}월<small>${m.n}개</small></button>`;
    }
    ui.sheet.innerHTML = html + (year ? '</div>' : '') + '</div>';
    ui.sheet.hidden = false;
    if (cur) cur.dateOpen++;
  }
  function closeSheet() { ui.sheet.hidden = true; ui.sheet.innerHTML = ''; }
  function jump(ym) {
    closeSheet();
    const hd = ui.grid.querySelector(`.mh[data-ym="${ym}"]`);
    if (hd) setScroll(hd.offsetTop);
    if (cur) cur.dateJump++;
  }

  /* ---------- 게시물 열기 ---------- */
  const stack = [];
  function openDetail(id, fromRel) {
    stack.push(id); renderDetail();
    if (cur) { cur.opens++; if (fromRel) cur.related++; }
  }
  function backDetail() { stack.pop(); if (stack.length) renderDetail(); else closeDetail(); }
  function closeDetail() { stack.length = 0; ui.detail.hidden = true; ui.detail.innerHTML = ''; }
  function relRow(title, list) {
    if (!list.length) return '';
    return `<section class="rel"><h3>${title}</h3><div class="row">${list.map(tile).join('')}</div></section>`;
  }
  function renderDetail() {
    const i = BY.get(stack[stack.length - 1]), tobe = V.mode === 'tobe';
    let html = `<header class="bar"><button class="back" data-act="back" aria-label="뒤로">‹</button><h1>게시물</h1><span></span></header>` +
      `<div class="dscroll"><div class="acc"><span class="av" style="--h:${HUE[i.k]}"></span><b>${esc(i.acc)}</b></div>` +
      `<div class="dimg">${face(i, true)}</div>`;
    if (tobe) html += `<div class="meta"><button class="hbtn${V.hearts.has(i.id) ? ' on' : ''}" data-act="htoggle" aria-label="하트">♥</button><span>${fmtDay(i.t)} 저장</span></div>`;
    if (cur) html += `<button class="pick" data-act="pick">이거예요</button>`;
    if (tobe) {
      const same = ITEMS.filter(x => x.acc === i.acc && x.id !== i.id).slice(0, 12);
      const ti = Date.parse(i.t);
      const near = ITEMS.filter(x => x.k === i.k && x.id !== i.id && x.acc !== i.acc)
        .sort((a, b) => Math.abs(Date.parse(a.t) - ti) - Math.abs(Date.parse(b.t) - ti)).slice(0, 12);
      html += relRow(`@${esc(i.acc)}에서 저장한 것`, same) + relRow('비슷한 때 저장한 비슷한 것', near);
    }
    ui.detail.innerHTML = html + '</div>';
    ui.detail.hidden = false;
  }
  function toggleHeart() {
    const id = stack[stack.length - 1];
    if (V.hearts.has(id)) V.hearts.delete(id); else V.hearts.add(id);
    const y = ui.grid.scrollTop; renderGrid(); setScroll(y); renderDetail();
    if (cur) cur.heartMark++;
  }

  /* ---------- 과제 진행 ---------- */
  let S = null, cur = null, timer = null;
  const overlay = html => { ui.ov.innerHTML = `<div class="card">${html}</div>`; ui.ov.hidden = false; ui.ov.scrollTop = 0; };
  const hideOverlay = () => { ui.ov.hidden = true; ui.ov.innerHTML = ''; };
  const cond = () => S.conds[S.ci];
  const tasks = () => T.sets[cond()[1]];
  const realCount = ts => ts.filter(t => !t.practice).length;
  const comboText = c => COMBOS[c].map(([m, s], k) => `${k + 1}. ${NAME[m]} (세트 ${s + 1})`).join(' → ');

  function showStart() {
    V.mode = 'asis'; resetHearts(); resetView();
    overlay(`<p class="k">진행자용</p><h2>저장됨 탐색 UT</h2><p>참가자 번호를 넣으면 화면 순서와 과제 세트가 정해져요.</p>` +
      `<input id="pid" type="number" inputmode="numeric" min="1" placeholder="참가자 번호 (1, 2, 3 …)">` +
      `<p class="s" id="combo">&nbsp;</p><button class="btn" data-act="begin">시작</button>` +
      `<a class="link" href="?results">결과 모아 보기</a><a class="link" href="?free=tobe">과제 없이 새 화면 보기</a>`);
    const inp = $('#pid');
    inp.addEventListener('input', () => { const p = parseInt(inp.value, 10); $('#combo').textContent = p >= 1 ? comboText(p % 4) : ' '; });
  }
  function begin() {
    const p = parseInt(($('#pid') || {}).value, 10);
    if (!(p >= 1)) { toast('참가자 번호를 넣어 주세요'); return; }
    S = { pid: p, combo: p % 4, conds: COMBOS[p % 4], ci: 0, ti: 0, rows: [], started: new Date().toISOString() };
    showIntro();
  }
  function showIntro() {
    const [mode] = cond();
    V.mode = mode; resetHearts(); resetView(); S.ti = 0;
    let html = `<p class="k">화면 ${S.ci + 1} / ${S.conds.length}</p><h2>${S.ci === 0 ? '첫' : '두'} 번째 저장됨</h2>` +
      `<p>카드에 적힌 저장물을 찾아 주세요. 찾으면 눌러서 열고 <b>이거예요</b>를 누르면 돼요. 과제마다 ${LIMIT / 1000}초, 못 찾겠으면 그만둬도 괜찮아요.</p>`;
    if (mode === 'tobe') html += '<ul class="feat">' +
      '<li><b>날짜</b>저장한 달마다 나뉘어 있고, ‘날짜로 이동’으로 건너뛸 수 있어요</li>' +
      '<li><b>크게·작게</b>두 손가락으로 오므리거나 −, +로 한 화면에 더 많이 봐요</li>' +
      '<li><b>정렬</b>최근 저장순, 오래된 순</li>' +
      '<li><b>하트</b>마음에 들었던 것에 표시돼 있고, 하트만 모아 볼 수 있어요</li>' +
      '<li><b>관련 저장물</b>게시물을 열면 아래에 같은 계정, 비슷한 저장물이 나와요</li></ul>';
    html += `<p class="s">연습 1개, 과제 ${realCount(tasks())}개</p><button class="btn" data-act="intro-go">시작</button>`;
    overlay(html);
  }
  function showTaskCard() {
    const ts = tasks();
    if (S.ti >= ts.length) { S.ci++; if (S.ci < S.conds.length) showIntro(); else showPref(); return; }
    const t = ts[S.ti];
    const num = t.practice ? '연습' : `과제 ${realCount(ts.slice(0, S.ti + 1))} / ${realCount(ts)}`;
    resetView();
    overlay(`<p class="k">${num}</p><p class="cueText">${esc(t.cue)}</p><button class="btn" data-act="task-go">찾기 시작</button>`);
  }
  function taskGo() {
    hideOverlay();
    const t = tasks()[S.ti];
    cur = { task: t, t0: performance.now(), taps: 0, opens: 0, wrong: 0, scroll: 0, zoom: 0, sort: 0, heart: 0, dateOpen: 0, dateJump: 0, related: 0, heartMark: 0 };
    ui.cue.innerHTML = `<p>${esc(t.cue)}</p><button data-act="giveup">못 찾겠어요</button>`;
    ui.cue.hidden = false;
    timer = setTimeout(() => finish(false, 'timeout'), LIMIT);
  }
  function pick() {
    const id = stack[stack.length - 1];
    if (id === cur.task.target) { finish(true, ''); return; }
    cur.wrong++; closeDetail(); toast('이건 아니에요. 계속 찾아보세요');
  }
  function finish(ok, reason) {
    if (!cur) return;
    clearTimeout(timer);
    const c = cur; c.ms = Math.round(performance.now() - c.t0); c.ok = ok; c.reason = reason;
    cur = null; S.pending = c;
    ui.cue.hidden = true; closeDetail(); closeSheet();
    const msg = ok ? '찾았어요' : reason === 'timeout' ? '시간이 다 됐어요' : '괜찮아요';
    overlay(`<p class="k">${msg}</p><h2>얼마나 쉬웠나요?</h2><div class="seq">` +
      [1, 2, 3, 4, 5, 6, 7].map(v => `<button data-act="rate" data-v="${v}">${v}</button>`).join('') +
      '</div><div class="seqL"><span>매우 어려움</span><span>매우 쉬움</span></div>');
  }
  function rate(v) {
    const c = S.pending, [mode, set] = cond();
    S.rows.push({
      pid: S.pid, combo: S.combo, order: S.ci + 1, mode, set: set + 1, task: c.task.id, kind: c.task.kind,
      practice: c.task.practice ? 1 : 0, target: c.task.target, ok: c.ok ? 1 : 0, reason: c.reason, ms: c.ms,
      wrong: c.wrong, opens: c.opens, taps: c.taps, scroll: Math.round(c.scroll), zoom: c.zoom, sort: c.sort,
      heart: c.heart, dateOpen: c.dateOpen, dateJump: c.dateJump, related: c.related, heartMark: c.heartMark, seq: v
    });
    S.pending = null; S.ti++; save(); showTaskCard();
  }
  function showPref() {
    V.mode = 'asis'; resetView();
    overlay(`<p class="k">마지막</p><h2>어느 저장됨이 더 찾기 쉬웠나요?</h2><div class="pref">` +
      `<button data-act="pref" data-v="1">첫 번째</button><button data-act="pref" data-v="2">두 번째</button><button data-act="pref" data-v="0">비슷했어요</button></div>` +
      `<textarea id="note" placeholder="이유 (진행자가 받아 적기)"></textarea><button class="btn" data-act="done">끝내기</button>`);
  }
  function done() {
    if (S.pref == null) { toast('하나를 골라 주세요'); return; }
    S.note = $('#note').value.trim();
    S.prefMode = S.pref === 0 ? 'same' : S.conds[S.pref - 1][0];
    S.done = new Date().toISOString();
    save(); showResults([pack(S)], false);
  }

  /* ---------- 기록 ---------- */
  const pack = s => ({ pid: s.pid, combo: s.combo, started: s.started, done: s.done || '', prefMode: s.prefMode || '', note: s.note || '', rows: s.rows });
  function loadAll() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save() {
    try { const all = loadAll().filter(x => x.started !== S.started); all.push(pack(S)); localStorage.setItem(KEY, JSON.stringify(all)); }
    catch (e) { toast('기록을 저장하지 못했어요. 결과 화면에서 복사해 두세요'); }
  }
  const CSV = ['pid', 'combo', 'order', 'mode', 'set', 'task', 'kind', 'practice', 'target', 'ok', 'reason', 'ms', 'wrong', 'opens', 'taps', 'scroll',
    'zoom', 'sort', 'heart', 'dateOpen', 'dateJump', 'related', 'heartMark', 'seq'];
  function toCSV(ss) {
    const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v;
    const out = [CSV.concat(['prefMode', 'note']).join(',')];
    for (const s of ss) for (const r of s.rows) out.push(CSV.map(k => r[k]).concat([s.prefMode, q(s.note)]).join(','));
    return out.join('\n');
  }
  function showResults(ss, all) {
    const rows = ss.flatMap(s => s.rows).filter(r => !r.practice);
    const f = (m, fn) => { const rs = rows.filter(r => r.mode === m); return rs.length ? fn(rs) : '-'; };
    const n1 = v => isNaN(v) ? '-' : v.toFixed(1);
    const lines = [
      ['과제 수', rs => rs.length],
      ['찾은 비율', rs => `${Math.round(100 * rs.filter(r => r.ok).length / rs.length)}%`],
      ['찾은 시간 (초, 평균)', rs => n1(avg(rs.filter(r => r.ok).map(r => r.ms / 1000)))],
      ['쉬움 점수 (1~7)', rs => n1(avg(rs.map(r => r.seq)))],
      ['스크롤 (화면 수)', rs => n1(avg(rs.map(r => r.scroll / 700)))],
      ['잘못 고름', rs => n1(avg(rs.map(r => r.wrong)))]
    ];
    const prefs = ss.map(s => s.prefMode).filter(Boolean);
    const pc = m => prefs.filter(p => p === m).length;
    overlay(`<p class="k">${all ? `참가자 ${ss.length}명` : `참가자 ${ss[0].pid}`}</p><h2>결과</h2>` +
      `<table class="sum"><thead><tr><th></th><th>${NAME.asis}</th><th>${NAME.tobe}</th></tr></thead><tbody>` +
      lines.map(([label, fn]) => `<tr><td>${label}</td><td>${f('asis', fn) ?? '-'}</td><td>${f('tobe', fn) ?? '-'}</td></tr>`).join('') +
      `<tr><td>더 쉬웠다고 고름</td><td>${pc('asis')}</td><td>${pc('tobe')}</td></tr></tbody></table>` +
      `<p class="s">연습 과제는 빼고 셈. 비슷했다 ${pc('same')}명.</p>` +
      `<button class="btn" data-act="copy">CSV 복사</button>` +
      (all ? `<button class="btn sub" data-act="clear">이 기기의 기록 모두 지우기</button><a class="link" href="./">처음으로</a>`
        : `<button class="btn sub" data-act="next">다음 참가자</button>`));
    ui.ov._csv = toCSV(ss);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    toast('복사했어요');
  }

  /* ---------- 공통 ---------- */
  let toastT = null;
  function toast(msg) { ui.toast.textContent = msg; ui.toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { ui.toast.hidden = true; }, 1800); }

  ui.app.addEventListener('click', e => {
    if (cur) cur.taps++;
    const b = e.target.closest('[data-act],[data-id]');
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (!act) { openDetail(b.dataset.id, !!b.closest('.rel')); return; }
    switch (act) {
      case 'sort': V.sort = V.sort === 'new' ? 'old' : 'new'; renderTools(); renderGrid(); setScroll(0); if (cur) cur.sort++; break;
      case 'heart': V.heartOnly = !V.heartOnly; renderTools(); renderGrid(); setScroll(0); if (cur) cur.heart++; break;
      case 'date': openSheet(); break;
      case 'jump': jump(b.dataset.ym); break;
      case 'zout': zoom(1); break;
      case 'zin': zoom(-1); break;
      case 'back': backDetail(); break;
      case 'htoggle': toggleHeart(); break;
      case 'pick': if (cur) pick(); else toast('과제 중일 때만 써요'); break;
      case 'giveup': finish(false, 'giveup'); break;
      case 'begin': begin(); break;
      case 'intro-go': showTaskCard(); break;
      case 'task-go': taskGo(); break;
      case 'rate': rate(+b.dataset.v); break;
      case 'pref': S.pref = +b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); break;
      case 'done': done(); break;
      case 'copy': copy(ui.ov._csv || ''); break;
      case 'next': location.href = './'; break;
      case 'clear': if (confirm('이 기기에 남은 UT 기록을 모두 지울까요? 되돌릴 수 없어요.')) { localStorage.removeItem(KEY); showResults([], true); } break;
    }
  });
  ui.sheet.addEventListener('click', e => { if (e.target === ui.sheet) closeSheet(); });

  // 스크롤 거리
  ui.grid.addEventListener('scroll', () => { const y = ui.grid.scrollTop; if (cur) cur.scroll += Math.abs(y - lastY); lastY = y; }, { passive: true });

  // 두 손가락 오므리기 (새 화면만). 오므리면 작게(열 늘림), 벌리면 크게
  let pinch = null, lastWheel = 0;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  ui.grid.addEventListener('touchstart', e => { if (V.mode === 'tobe' && e.touches.length === 2) pinch = dist(e.touches); }, { passive: true });
  ui.grid.addEventListener('touchmove', e => {
    if (!pinch || e.touches.length !== 2) return;
    e.preventDefault();
    const d = dist(e.touches);
    if (d / pinch < 0.75) { zoom(1); pinch = d; } else if (d / pinch > 1.33) { zoom(-1); pinch = d; }
  }, { passive: false });
  ui.grid.addEventListener('touchend', e => { if (e.touches.length < 2) pinch = null; });
  // PC 트랙패드 오므리기 (ctrl + 휠)
  ui.grid.addEventListener('wheel', e => {
    if (V.mode !== 'tobe' || !e.ctrlKey) return;
    e.preventDefault();
    const now = Date.now(); if (now - lastWheel < 300) return; lastWheel = now;
    zoom(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());

  /* ---------- 시작 ---------- */
  resetHearts();
  const free = Q.get('free');
  if (Q.has('results')) { renderGrid(); showResults(loadAll(), true); }
  else if (free === 'asis' || free === 'tobe') { V.mode = free; resetView(); }
  else showStart();
})();
