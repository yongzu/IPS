// Saved & Found 모션그래픽 (첫 버전). 검은 바탕, 굵은 흰 선.
// 저장 아이콘이 채워지고 → 사진 카드가 되고 → 카드가 쌓이고 → 돋보기가 훑어 한 장을 찾고 → 다시 저장 아이콘이 되어 이름을 밀어낸다. 끝과 처음이 이어진다.
// 화면은 시간 t 만으로 정해진다: SFMotion.draw(ctx, t). 멈춰 보기 index.html?t=5.2, 느리게 보기 ?speed=.3
(() => {
  const W = 1920, H = 1080, T = 14, CX = W / 2, CY = H / 2;
  const LW = 24, BW = 164, BH = 196, NOTCH = .6;             // 저장 아이콘: 선 굵기, 폭, 높이, 아래 홈의 꼭짓점 높이
  const CW = 108, CH = 192, PX = 155, PY = 238;              // 카드 크기와 간격 (랜딩의 격자 장면과 같은 비율)
  const TI = 3, TJ = -1;                                     // 찾게 될 카드의 칸
  const AC = 12, AW = 200, AH = 356;                         // atlas.webp 한 줄 칸 수, 칸 크기
  const FONT = '700 156px "Pretendard Variable",Pretendard,sans-serif', NAME = "Saved & Found";

  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, p) => a + (b - a) * p;
  // cubic-bezier 와 같은 가속
  const bez = (x1, y1, x2, y2) => x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let u = x; for (let i = 0; i < 7; i++) { const v = 1 - u, f = 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u - x, d = 3 * v * v * x1 + 6 * v * u * (x2 - x1) + 3 * u * u * (1 - x2); if (Math.abs(d) < 1e-5) break; u = clamp(u - f / d); }
    const v = 1 - u; return 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u;
  };
  const IO = bez(.76, 0, .18, 1), OUT = bez(.16, 1, .3, 1), IN = bez(.6, 0, .9, .4), POP = bez(.3, 1.7, .5, 1);
  const seg = (t, a, b, e = IO) => e(clamp((t - a) / (b - a)));
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // 저장 아이콘과 카드는 같은 도형이다: notch 가 1 이면 네모(카드), .6 이면 저장 아이콘
  function mark(g, x, y, w, h, notch, r) {
    const l = x - w / 2, t = y - h / 2, R = x + w / 2, b = y + h / 2, ay = t + h * notch;
    g.beginPath(); g.moveTo(x, t); g.arcTo(R, t, R, b, r); g.arcTo(R, b, x, ay, r * mix(.35, 1, clamp((notch - NOTCH) / (1 - NOTCH))));
    if (notch < .995) g.arcTo(x, ay, l, b, r * .35); g.arcTo(l, b, l, t, r * mix(.35, 1, clamp((notch - NOTCH) / (1 - NOTCH)))); g.arcTo(l, t, x, t, r); g.closePath();
  }
  function icon(g, x, y, s, fill) {
    mark(g, x, y, (BW - LW) * s, (BH - LW) * s, NOTCH, 14 * s); g.lineWidth = LW * s; g.lineJoin = "round"; g.strokeStyle = "#fff"; g.stroke();
    if (fill > 0) { g.save(); g.clip(); g.fillStyle = "#fff"; const h = BH * s; g.fillRect(x - BW * s, y + h / 2 - h * fill, BW * 2 * s, h * fill + 2); g.restore(); }
  }
  let atlas = null;
  function photo(g, k, x, y, w, h) { if (atlas) g.drawImage(atlas, k % AC * AW + 1, (k / AC | 0) * AH + 1, AW - 2, AH - 2, x - w / 2, y - h / 2, w, h); else { g.fillStyle = "#444"; g.fillRect(x - w / 2, y - h / 2, w, h); } }

  const HERO = 103;                                          // 찾게 될 사진 (초록 사과: atlas 9째 줄 8째 칸). atlas 를 다시 만들면 번호를 확인한다
  const picOf = (i, j, t) => {
    if (i === TI && j === TJ) return t < 3.6 ? (HERO + 17 + (t * 2.2 | 0) * 7) % 120 : HERO;
    const beat = Math.floor(Math.min(t, 4.6) * 1.5 + hash(i, j) * 2), k = (hash(i * 3 + beat, j * 7 + beat * 2) * 120) | 0;
    return k === HERO ? k + 1 : k;
  };
  // 카드 격자. 가운데에서 바깥으로 생기고(born), 찾은 카드만 남기고 먼 것부터 사라진다(gone)
  function grid(g, t, dim, skip) {
    for (let j = -3; j <= 3; j++) for (let i = -10; i <= 10; i++) {
      if (skip && i === TI && j === TJ || !i && !j && t < 2.3) continue;
      const d = Math.hypot(i, j * 1.5), a = 2.15 + d * .13 + hash(i, j) * .22, born = seg(t, a, a + .55, OUT);
      const e = Math.hypot(i - TI, (j - TJ) * 1.5), z = 8.15 + Math.max(0, 5 - e * .5) * .06 + hash(j, i) * .12, gone = seg(t, z, z + .4, IN);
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

  function draw(g, t) {
    t = (t % T + T) % T;
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    // 1. 저장: 눌리며 채워진다
    if (t < 1.5) {
      const s = 1.35 * (1 - .16 * seg(t, .35, .6) + .16 * seg(t, .6, 1.05, POP)); icon(g, CX, CY, s, seg(t, .5, .95, OUT)); return;
    }
    // 2. 저장 아이콘이 카드로 바뀌고 사진이 안에서 커진다
    const cam = mix(1.9, 1, seg(t, 2.1, 4.3));
    if (t < 2.3) {
      const p = seg(t, 1.5, 2.05), w = mix(BW * 1.35, CW * 1.9, p), h = mix(BH * 1.35, CH * 1.9, p), q = seg(t, 1.8, 2.2, OUT), c = cam / 1.9;
      mark(g, CX, CY, w * c, h * c, mix(NOTCH, 1, p), mix(33, .01, p)); g.fillStyle = "#fff"; g.fill();
      if (q > 0) { g.save(); g.clip(); photo(g, picOf(0, 0, t), CX, CY, w * q * c, h * q * c); g.restore(); }
      if (t < 2.15) return;
    }
    // 3. 카드가 쌓인다  4. 돋보기가 훑는다
    if (t < 9.6) {
      const [lx, ly] = lensAt(t), show = seg(t, 4.35, 4.9, POP), pan = seg(t, 8.1, 8.9), px = -TI * PX * pan, py = -TJ * PY * pan;
      const dim = mix(1, .32, seg(t, 4.35, 4.9)), found = seg(t, 7.75, 8.1, POP);
      g.save(); g.translate(CX + px, CY + py); g.scale(cam, cam); grid(g, t, dim, found > 0); g.restore();
      const Z = 1.7, ping = seg(t, 7.8, 8.5, OUT), r = 196 * show + 150 * ping, lw = 26 * Math.min(1, show) * (1 - ping);
      const X = CX + lx + px, Y = CY + ly + py;
      if (show > 0 && ping === 0) {
        g.save(); g.beginPath(); g.arc(X, Y, r, 0, 7); g.clip(); g.fillStyle = "#000"; g.fillRect(X - r, Y - r, r * 2, r * 2);
        g.translate(X, Y); g.scale(Z, Z); g.translate(-lx, -ly); grid(g, t, 1, false); g.restore();
      }
      if (lw > .3) {
        g.strokeStyle = "#fff"; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke();
        const a = Math.SQRT1_2, hl = 130 * seg(t, 4.6, 5, OUT) * (1 - seg(t, 7.7, 7.95));
        if (hl > 2) { g.beginPath(); g.moveTo(X + a * r, Y + a * r); g.lineTo(X + a * (r + hl), Y + a * (r + hl)); g.stroke(); }
      }
      // 5. 찾은 카드가 가운데로 와서 다시 저장 아이콘이 된다
      if (found > 0) {
        const m = seg(t, 9, 9.55), s = Z * mix(1, 1.18, found), w = mix(CW * s, BW, m), h = mix(CH * s, BH, m), q = 1 - seg(t, 8.95, 9.3);
        mark(g, X, Y, w, h, mix(1, NOTCH, m), mix(.01, 25, m)); g.fillStyle = "#fff"; g.fill();
        if (q > 0) { g.save(); g.clip(); photo(g, HERO, X, Y, w * q, h * q); g.restore(); }
      }
      return;
    }
    // 6. 아이콘이 이름을 밀어냈다가 다시 삼킨다
    g.font = FONT; g.textBaseline = "alphabetic"; if ("letterSpacing" in g) g.letterSpacing = "-5px";
    const tw = g.measureText(NAME).width, gap = 44, full = tw + gap, vis = full * (seg(t, 9.75, 10.75) - seg(t, 12.5, 13.4));
    const x = CX - vis / 2, back = seg(t, 13.3, 13.9);
    if (vis > 1) {
      // 글자의 오른쪽 끝은 늘 보이는 폭의 끝에 있고, 아이콘 왼쪽은 가린다
      g.save(); g.beginPath(); g.rect(x + BW / 2 + 14, 0, W, H); g.clip(); g.fillStyle = "#fff"; g.fillText(NAME, x + BW / 2 + vis - tw, CY + 54); g.restore();
    }
    icon(g, x, CY, mix(1, 1.35, back), 1 - seg(t, 13.35, 13.85));
  }

  function mount(canvas, opt = {}) {
    const g = canvas.getContext("2d"), still = matchMedia("(prefers-reduced-motion:reduce)");
    let raf = 0, last = 0, t = opt.t ?? 0;
    const fit = () => { const w = Math.min(1920, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1))) || 960; if (canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * 9 / 16); } };
    const paint = at => { fit(); g.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0); draw(g, at); };
    const tick = now => { t += Math.min(.1, (now - last) / 1000) * (opt.speed || 1); last = now; paint(t); raf = requestAnimationFrame(tick); };
    const fixed = () => opt.t != null || still.matches;
    const go = on => { if (fixed()) return paint(opt.t ?? 11.5); if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
    // 바로 그리기 시작하고, 사진과 글꼴은 오는 대로 채운다
    const img = new Image(), again = () => { if (!raf && fixed()) go(false); };
    img.onload = () => { atlas = img; again(); }; img.src = opt.atlas || "atlas.webp";
    if (document.fonts) document.fonts.load(FONT, NAME).then(again, () => {});
    if (fixed()) go(false);
    new IntersectionObserver(e => go(e[e.length - 1].isIntersecting)).observe(canvas);
    addEventListener("resize", () => { if (!raf) paint(fixed() ? opt.t ?? 11.5 : t); });
    return { seek: s => paint(s) };
  }
  window.SFMotion = { draw, mount, T };
  document.querySelectorAll("canvas[data-sfmotion]").forEach(c => mount(c, { atlas: c.dataset.sfmotion }));
})();
