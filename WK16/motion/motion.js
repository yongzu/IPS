// Saved & Found 모션그래픽. 검은 바탕에 흰색. 스토리보드: 피그마 Phi Design Institute 의 IPS_SemiFinal(3723:8471) Frame 1~11
// 로고 모션과 똑같이 시작해(원 → 채움 → 체크) → 흰 카드가 되고 → 사진 카드가 쌓이고 → 돋보기가 훑어 한 장을 찾고
// → 그 카드가 돋보기와 함께 가운데로 와서 흰색이 되고 → 돋보기가 채워지며 체크가 되고 → 작아져서 로고가 되고 → 검게 옅어져 처음으로.
// 화면은 시간 t 만으로 정해진다: SFMotion.draw(ctx, t). 멈춰 보기 index.html?t=5.2, 느리게 보기 ?speed=.3. kit.js, logo.js 가 먼저 있어야 한다
(() => {
  const W = 1920, H = 1080, T = 15.8, CX = W / 2, CY = H / 2;
  const U = H / 467;                                         // 스토리보드(744 x 467)의 1px. 로고도 이 배율로 그린다
  const FW = 164 * U, FH = 250 * U;                          // 처음의 흰 카드
  const HALF = .5, HW = FW * HALF, HH = FH * HALF;           // 찾은 뒤 가운데로 온 카드와 돋보기는 스토리보드의 절반 크기(사용자 지시 2026-12-22)
  const BIG = 391 / 73 * HALF, RL = 184.8 * U * HALF, LL = 21.42 * U * HALF;   // 그때의 돋보기: 체크 원의 몇 배, 테 가운데의 반지름, 테 굵기
  const LOGO = .5;                                           // 끝 로고의 크기: 처음 체크 원과 같은 배율의 절반(사용자 지시 2026-12-22)
  const LENS = 196, LW = 23, Z = 1.7;                        // 훑을 때의 돋보기: 반지름, 테 굵기, 확대
  const CW = 108, CH = 192, PX = 155, PY = 238;              // 카드 크기와 간격 (랜딩의 격자 장면과 같은 비율)
  const TI = 3, TJ = -1;                                     // 찾게 될 카드의 칸
  const AC = 12, AW = 200, AH = 356;                         // atlas.webp 한 줄 칸 수, 칸 크기
  const T0 = .9, END = 11.12;                                // 카드 장면은 t - T0, 끝 로고는 END 에서 로고 모션의 2.25초부터 이어진다
  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, p) => a + (b - a) * p;
  // cubic-bezier 와 같은 가속
  const bez = (x1, y1, x2, y2) => x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let u = x; for (let i = 0; i < 7; i++) { const v = 1 - u, f = 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u - x, d = 3 * v * v * x1 + 6 * v * u * (x2 - x1) + 3 * u * u * (1 - x2); if (Math.abs(d) < 1e-5) break; u = clamp(u - f / d); }
    const v = 1 - u; return 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u;
  };
  const IO = bez(.76, 0, .18, 1), OUT = bez(.16, 1, .3, 1), SINE = K.SINE, IN = bez(.6, 0, .9, .4), POP = bez(.3, 1.7, .5, 1), SPREAD = bez(.45, 0, .45, 1);
  const seg = (t, a, b, e = IO) => e(clamp((t - a) / (b - a)));
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // 모서리가 둥근 네모. 원에서 카드로 바뀔 때도 이것 하나로 그린다
  function card(g, x, y, w, h, r) {
    const l = x - w / 2, t = y - h / 2, R = x + w / 2, b = y + h / 2; r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x, t); g.arcTo(R, t, R, b, r); g.arcTo(R, b, l, b, r); g.arcTo(l, b, l, t, r); g.arcTo(l, t, R, t, r); g.closePath();
  }
  // 체크의 a ~ b 부분만 그린다 (0 시작, 1 끝)
  const CK = SFLogo.CHECK, CL = Math.hypot(CK[1][0] - CK[0][0], CK[1][1] - CK[0][1]) + Math.hypot(CK[2][0] - CK[1][0], CK[2][1] - CK[1][1]);
  function check(g, a, b) {
    if (b - a < .004) return;
    g.save(); g.beginPath(); CK.forEach((p, i) => g[i ? "lineTo" : "moveTo"](p[0], p[1])); g.strokeStyle = "#000"; g.lineWidth = 5; g.lineCap = g.lineJoin = "round";
    if (b - a < .999) { g.setLineDash([(b - a) * CL, CL * 2]); g.lineDashOffset = -a * CL; } g.stroke(); g.restore();
  }
  // 로고 모션의 lt 초를 검은 바탕의 색으로 그린다. big = 체크 원만 키우는 배율, size = 로고 전체의 배율
  let glyph = null;
  function logo(g, lt, big = 1, full = false, size = 1) {             // full: 원이 이미 흰색으로 다 찬 상태
    const s = SFLogo.at(lt), fill = full ? 1 : s.fill, al = o => g.globalAlpha = o; glyph ||= SFLogo.GLYPHS.map(d => new Path2D(d));
    g.save(); g.translate(CX, CY); g.scale(U * size, U * size); g.fillStyle = g.strokeStyle = "#fff"; g.lineWidth = 4;
    if (s.pill > 0) { al(s.pill); g.stroke(new Path2D(K.pill(s.l, s.r, s.h))); }
    s.txt.forEach((o, i) => { if (o.o > 0) { al(o.o); g.save(); g.translate(o.x, o.y); g.fill(glyph[i]); g.restore(); } });
    g.translate(s.x, s.y); g.scale(big, big);
    if (s.ring > .0005) { al(1); g.lineCap = "round"; g.beginPath(); g.arc(0, 0, 34.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.ring); g.stroke(); }
    if (fill > 0) { al(fill); g.beginPath(); g.arc(0, 0, 36.5, 0, 7); g.fill(); }
    al(1); check(g, 0, s.check); g.restore();
  }
  let atlas = null;
  // 사진을 w x h 에 꽉 차게(넘치면 위아래를 잘라) 그린다
  function photo(g, k, x, y, w, h) {
    if (!atlas) { g.fillStyle = "#444"; g.fillRect(x - w / 2, y - h / 2, w, h); return; }
    const sw = AW - 2, sh = Math.min(AH - 2, sw * h / w);
    g.drawImage(atlas, k % AC * AW + 1, (k / AC | 0) * AH + 1 + (AH - 2 - sh) / 2, sw, sh, x - w / 2, y - h / 2, w, h);
  }

  const HERO = 103;                                          // 찾게 될 사진 (초록 사과: atlas 9째 줄 8째 칸). atlas 를 다시 만들면 번호를 확인한다
  const SAME = [21, 52, 84, 102, 119];                       // 다른 칸과 거의 같은 사진(같은 인물, 같은 앱 아이콘). 쓰지 않는다
  // 화면에 들어오는 칸(찾은 뒤 옆으로 움직일 때 보이는 칸까지). 칸 수 96 이 쓸 수 있는 사진 114 장보다 적어야 겹치지 않는다
  const I0 = -6, I1 = 9, J0 = -3, J1 = 2;
  // 칸마다 언제 어떤 사진인지 미리 정한다. 바뀔 때는 지금 화면에 없는 사진 중 전에 있던 자리가 가장 먼 것을 쓰므로, 같은 사진이 동시에 두 곳에 나오지 않는다
  const PICS = (() => {
    const free = [], cells = {}, ev = [], from = {}, far = (k, i, j) => from[k] ? Math.hypot(from[k][0] - i, (from[k][1] - j) * 1.5) : 99;
    for (let k = 0; k < 120; k++) if (k !== HERO && !SAME.includes(k)) free.push(k);
    free.sort((a, b) => hash(a, 5) - hash(b, 5));
    for (let j = J0; j <= J1; j++) for (let i = I0; i <= I1; i++) {
      cells[i + "," + j] = [[-1, free.shift()]];
      if (i === TI && j === TJ) { for (let t = 2.8; t < 3.6; t += .45) ev.push([t, i, j]); ev.push([3.6, i, j, HERO]); }
      else if (i <= 6 && j >= -2) for (let n = 0; n < 9; n++) { const t = (n + hash(i, j)) / 1.5; if (t > 2.6 && t < 4.6) ev.push([t, i, j]); }
    }
    ev.sort((a, b) => a[0] - b[0]);
    for (const [t, i, j, hero] of ev) {
      const c = cells[i + "," + j], old = c[c.length - 1][1]; let k = hero;
      if (k == null) { let m = 0; free.forEach((f, n) => { if (far(f, i, j) > far(free[m], i, j)) m = n; }); k = free.splice(m, 1)[0]; }
      from[old] = [i, j]; free.push(old); c.push([t, k]);
    }
    return cells;
  })();
  const picOf = (i, j, t) => { const c = PICS[i + "," + j]; let k = c[0][1]; for (const e of c) { if (e[0] > t) break; k = e[1]; } return k; };
  // 카드 격자. 가운데에서 바깥으로 생기고(born), 찾은 카드만 남기고 먼 것부터 사라진다(gone)
  function grid(g, t, dim, skip) {
    for (let j = J0; j <= J1; j++) for (let i = I0; i <= I1; i++) {
      if (skip && i === TI && j === TJ || !i && !j && t < 3.2) continue;
      const d = Math.hypot(i, j * 1.5), a = 2.75 + d * .12 + hash(i, j) * .22, born = seg(t, a, a + .55, OUT);
      const e = Math.hypot(i - TI, (j - TJ) * 1.5), z = 7.8 + Math.max(0, 5 - e * .5) * .05 + hash(j, i) * .12, gone = seg(t, z, z + .4, IN);
      const s = born * (1 - gone); if (s < .004) continue;
      g.globalAlpha = dim; photo(g, picOf(i, j, t), i * PX, j * PY, CW * s, CH * s);
    }
    g.globalAlpha = 1;
  }
  // 돋보기가 지나는 자리 (화면 좌표, 격자 가운데가 0)
  const STOPS = [[4.55, 0, 40], [5.35, -500, -130], [6.15, -120, 215], [6.95, 420, 120], [7.6, TI * PX, TJ * PY]];
  function lensAt(t) {
    let x = STOPS[0][1], y = STOPS[0][2];
    for (let k = 1; k < STOPS.length; k++) { const p = seg(t, STOPS[k][0] - .7, STOPS[k][0]); x = mix(x, STOPS[k][1], p); y = mix(y, STOPS[k][2], p); }
    return [x, y];
  }

  function draw(g, at) {
    at = (at % T + T) % T; const t = at - T0; g.imageSmoothingQuality = "high";
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    // 1. 로고 모션과 똑같이: 원이 그려지고, 채워지며 체크된다
    if (t < 1.5) return logo(g, Math.min(at, 2.2), 1);
    // 2. 체크 원이 흰 카드로 바뀌고, 흰 채로 작아진 다음 사진이 나온다(원본이 작아서 크게 보여 주지 않는다)
    const cam = mix(FH / CH, 1.3, seg(t, 2.1, 2.9)) * mix(1, 1 / 1.3, seg(t, 2.6, 4.4));
    const first = () => {
      const p = seg(t, 1.5, 2.1), d = 73 * U, q = seg(t, 2.72, 3.15, OUT), c = cam * CH / FH, thin = seg(t, 2.1, 2.9);   // thin: 화면이 멀어지며 다른 카드와 같은 비율이 된다
      const w = mix(d, mix(FW, CW * FH / CH, thin), p) * c, h = mix(d, FH, p) * c;
      card(g, CX, CY, w, h, mix(d / 2, .01, p)); g.fillStyle = "#fff"; g.fill();
      if (q > 0) { g.save(); g.clip(); photo(g, picOf(0, 0, t), CX, CY, w * q, h * q); g.restore(); }
      g.save(); g.translate(CX, CY); g.scale(U, U); check(g, seg(t, 1.5, 1.8, OUT), 1); g.restore();   // 그려진 방향 그대로 지워진다
    };
    if (t < 2.75) return first();
    // 3. 카드가 쌓인다  4. 돋보기가 훑는다  5. 찾은 카드가 돋보기와 함께 가운데로 온다
    if (t < 9.3) {
      const [lx, ly] = lensAt(t), show = seg(t, 4.35, 4.9, POP), dim = mix(1, .32, seg(t, 4.35, 4.9));
      const p = seg(t, 8, 9), px = -TI * PX * p, py = -TJ * PY * p, X = CX + lx + px, Y = CY + ly + py;
      g.save(); g.translate(CX + px, CY + py); g.scale(cam, cam); grid(g, t, dim, t > 7.7); g.restore();
      if (t < 3.2) first();
      if (show > 0) {
        const hold = 1 - .07 * (seg(t, 7.6, 7.75, SINE) - seg(t, 7.75, 8.05, SINE));                      // 찾은 순간 살짝 조인다
        const r = mix(LENS, RL, p) * show * hold, lw = mix(LW, LL, p) * Math.min(1, show), w = mix(CW * Z, HW, p), h = mix(CH * Z, HH, p), z = h / CH;
        g.save(); g.beginPath(); g.arc(X, Y, r, 0, 7); g.clip(); g.fillStyle = "#000"; g.fillRect(X - r, Y - r, r * 2, r * 2);
        g.save(); g.translate(X, Y); g.scale(z, z); g.translate(-lx, -ly); grid(g, t, 1, t > 7.7); g.restore();
        if (t > 7.7) { photo(g, HERO, X, Y, w, h); g.globalAlpha = seg(t, 8.75, 9.3, SINE); g.fillStyle = "#fff"; g.fillRect(X - w / 2, Y - h / 2, w, h); }   // 사진이 흰색이 된다
        g.restore();
        g.strokeStyle = "#fff"; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke();
        const a = Math.SQRT1_2, hl = 150 * seg(t, 4.6, 5, OUT) * (1 - seg(t, 7.95, 8.55));                   // 손잡이는 가운데로 오면서 테 안으로 들어간다
        if (hl > 1) { g.beginPath(); g.moveTo(X + a * r, Y + a * r); g.lineTo(X + a * (r + hl), Y + a * (r + hl)); g.stroke(); }
      }
      return;
    }
    // 6. 흰 카드가 네모에서 원으로 퍼지며 돋보기 안을 채우고, 다 차면 체크가 그려진다(로고 모션의 1.6초부터)  7. 작아져서 로고가 되고 옅어진다
    if (t < 10.05) {
      const p = seg(t, 9.3, 10.05, SPREAD), R = 36.5 * BIG * U;
      logo(g, 1.2, BIG);                                       // 테만
      card(g, CX, CY, mix(HW, R * 2, p), mix(HH, R * 2, p), mix(.01, R, p)); g.fillStyle = "#fff"; g.fill();
      return;
    }
    if (t < END) return logo(g, Math.min(1.6 + (t - 10.05), 2.2), mix(BIG, LOGO, seg(t, 10.5, END)), true);
    logo(g, 2.25 + t - END, 1, false, LOGO);
    const out = seg(t, END + 3.1, END + 3.55, SINE); if (out > 0) { g.globalAlpha = out; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }   // 통째로 옅어지게 검정을 덮는다
  }
  const POSTER = T0 + END + 2.5;                              // 동작 줄이기를 켠 기기에서 보여 줄 멈춘 화면(로고)

  function mount(canvas, opt = {}) {
    const g = canvas.getContext("2d"), still = matchMedia("(prefers-reduced-motion:reduce)");
    let raf = 0, last = 0, t = opt.t ?? 0;
    const fit = () => { const w = Math.min(1920, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1))) || 960; if (canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * 9 / 16); } };
    const paint = at => { fit(); g.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0); draw(g, at); };
    const tick = now => { t += Math.min(.1, (now - last) / 1000) * (opt.speed || 1); last = now; paint(t); raf = requestAnimationFrame(tick); };
    const fixed = () => opt.t != null || still.matches;
    const go = on => { if (fixed()) return paint(opt.t ?? POSTER); if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
    // 화면에 충분히(60%) 들어오고 사진도 다 받은 뒤에 처음부터 시작한다. 화면 밖으로 완전히 나가면 멈추고 처음으로 되감아, 중간부터 보이는 일이 없다
    const img = new Image();
    let seen = false, ready = false;
    const start = () => { if (seen && ready) go(true); };
    img.onload = () => { atlas = img; ready = true; if (fixed()) go(false); start(); }; img.onerror = () => { ready = true; start(); }; img.src = opt.atlas || "atlas.webp";
    paint(fixed() ? opt.t ?? POSTER : 0);
    new IntersectionObserver(es => {
      const e = es[es.length - 1], room = Math.min(e.boundingClientRect.height, (e.rootBounds || { height: innerHeight }).height);
      if (!e.isIntersecting) { seen = false; go(false); if (!fixed()) paint(t = 0); }
      else if (!seen && e.intersectionRect.height >= room * .6) { seen = true; start(); }
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(canvas);
    addEventListener("resize", () => { if (!raf) paint(fixed() ? opt.t ?? POSTER : t); });
    return { seek: s => paint(s) };
  }
  window.SFMotion = { draw, mount, T, PICS };
  document.querySelectorAll("canvas[data-sfmotion]").forEach(c => mount(c, { atlas: c.dataset.sfmotion }));
})();
