// 로고 모션(logo.html)과 입체 UI 모션(ui.html)이 함께 쓰는 도구: 가속, 용수철, 물결치는 도형, 무대
const K = (() => {
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, p) => a + (b - a) * p;
  const bez = (x1, y1, x2, y2) => x => {
    if (x <= 0) return 0; if (x >= 1) return 1; let u = x;
    for (let i = 0; i < 8; i++) { const v = 1 - u, f = 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u - x, d = 3 * v * v * x1 + 6 * v * u * (x2 - x1) + 3 * u * u * (1 - x2); if (Math.abs(d) < 1e-5) break; u = clamp(u - f / d); }
    const v = 1 - u; return 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u;
  };
  const IO = bez(.65, 0, .25, 1), OUT = bez(.16, 1, .3, 1), IN = bez(.6, 0, .85, .3), SINE = x => (1 - Math.cos(Math.PI * clamp(x))) / 2, LIN = x => clamp(x);
  const seg = (t, a, b, e = IO) => e((t - a) / (b - a));
  // 용수철: 0에서 1로. hz 가 클수록 빠르고 z 가 작을수록 많이 출렁인다
  const spring = (t, hz = 1.6, z = .6) => {
    if (t <= 0) return 0; const w = hz * 2 * Math.PI, d = w * Math.sqrt(Math.max(1e-6, 1 - z * z));
    return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t));
  };
  // 파동 한 개: 볼록하게 지나가고 뒤에 살짝 오목한 자리가 따라온다
  const lobe = u => Math.exp(-u * u) - .42 * Math.exp(-(((u + 1.55) / 1.1) ** 2));

  // 모서리가 둥근 다각형을 촘촘한 점으로 바꾼다. pts = [x, y, 둥글기]
  function poly(pts, step = 3) {
    const out = [], n = pts.length, line = (a, b) => { const k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let i = 0; i < k; i++) out.push([mix(a[0], b[0], i / k), mix(a[1], b[1], i / k)]); };
    const arcs = pts.map((p, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb], th = Math.acos(clamp(ua[0] * ub[0] + ua[1] * ub[1], -1, 1));
      const c = Math.min(p[2] / Math.tan(th / 2), la * .5, lb * .5);
      return { s: [p[0] + ua[0] * c, p[1] + ua[1] * c], p, e: [p[0] + ub[0] * c, p[1] + ub[1] * c], w: Math.sin(th / 2) };
    });
    arcs.forEach((a, i) => {
      const k = 14; for (let j = 0; j < k; j++) { const u = j / k, v = 1 - u, q = v * v + 2 * a.w * u * v + u * u; out.push([(v * v * a.s[0] + 2 * a.w * u * v * a.p[0] + u * u * a.e[0]) / q, (v * v * a.s[1] + 2 * a.w * u * v * a.p[1] + u * u * a.e[1]) / q]); }
      line(a.e, arcs[(i + 1) % n].s);
    });
    return out;
  }
  const d = ps => "M" + ps.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L") + "Z";

  // 저장 아이콘. 가운데가 0, 0. waves = [{c: 파동 자리(0 위 ~ 1 아래), a: 세기}]
  const base = {};
  function mark(w, h, waves = [], sig = .24) {
    const key = w + "," + h, l = w / 2, b = h / 2, ps = base[key] ||= poly([[-l, -b, w * .1], [l, -b, w * .1], [l, b, w * .045], [0, -b + h * .63, w * .03], [-l, b, w * .045]], h / 40);
    if (!waves.some(o => Math.abs(o.a) > .0005)) return d(ps);
    return d(ps.map(([x, y]) => {
      const v = (y + b) / h, s = clamp(x / l, -1, 1); let X = x, Y = y;
      for (const o of waves) { const u = (v - o.c + .07 * s) / sig; X += s * w * o.a * lobe(u); Y += h * o.a * .22 * Math.exp(-u * u); }
      return [X, Y];
    }));
  }
  // 채워지는 부분을 자르는 모양: f 0(비었음) ~ 1(가득). 경계가 물결친다
  function fill(w, h, f, t) {
    const y = mix(-h * .62, h * .75, f), k = h * .05 * Math.sin(Math.PI * clamp(f)); let s = `M${-w * 1.5} ${-h}H${w * 1.5}V${y}`;
    for (let i = 24; i >= 0; i--) { const x = mix(-w * 1.5, w * 1.5, i / 24); s += `L${x.toFixed(1)} ${(y + k * Math.sin(x / w * 5 + t * 7)).toFixed(2)}`; }
    return s + "Z";
  }
  // 알약. wave: x 가 파동 가까이면 바깥으로 부푼다
  function pill(l, r, hh, off = 0, wave = null) {
    const L = l - off, R = r + off, H = hh + off, ps = poly([[L, -H, H], [R, -H, H], [R, H, H], [L, H, H]], 5);
    return d(wave && wave.a ? ps.map(([x, y]) => [x + (Math.abs(x) > 0 ? wave.a * .5 * clamp((x - (L + R) / 2) / ((R - L) / 2), -1, 1) * lobe((x - wave.c) / wave.s) : 0), y + clamp(y / H, -1, 1) * wave.a * lobe((x - wave.c) / wave.s)]) : ps);
  }
  // 여러 값을 시간에 따라 매끄럽게 잇는다(멈췄다 가지 않게 앞뒤 기울기를 이어 준다). keys = [[t, a, b, …], …]
  function path(keys, t) {
    const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
    let i = 0; while (t > keys[i + 1][0]) i++;
    const A = keys[i], B = keys[i + 1], P = keys[i - 1], N = keys[i + 2], dt = B[0] - A[0], u = (t - A[0]) / dt, u2 = u * u, u3 = u2 * u;
    return A.slice(1).map((_, k) => {
      k++; const s = (B[k] - A[k]) / dt, tan = (p, a, b) => { const s0 = (a[k] - p[k]) / (a[0] - p[0]), s1 = (b[k] - a[k]) / (b[0] - a[0]); return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); };
      const m0 = P ? tan(P, A, B) : 0, m1 = N ? tan(A, B, N) : 0;
      return (2 * u3 - 3 * u2 + 1) * A[k] + (u3 - 2 * u2 + u) * dt * m0 + (-2 * u3 + 3 * u2) * B[k] + (u3 - u2) * dt * m1;
    });
  }

  // 무대: 1920 x 1080 을 창에 맞추고 T 초를 되풀이한다. ?t=3.2 멈춰 보기, ?speed=.3 느리게, 스페이스 멈춤, 좌우 화살표 0.1초씩
  function stage(el, T, render, poster) {
    const q = new URLSearchParams(location.search), sp = +q.get("speed") || 1, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let t = q.has("t") ? +q.get("t") : still ? poster : 0, play = !q.has("t") && !still, last = performance.now();
    const fit = () => { const s = Math.min(innerWidth / 1920, innerHeight / 1080); el.style.transform = `translate(-50%,-50%) scale(${s})`; }; fit(); addEventListener("resize", fit);
    const show = () => render(((t % T) + T) % T);
    const tick = now => { if (play) { t += Math.min(.1, (now - last) / 1000) * sp; show(); } last = now; requestAnimationFrame(tick); };
    addEventListener("keydown", e => { if (e.key === " ") { play = !play; e.preventDefault(); } if (e.key === "ArrowRight" || e.key === "ArrowLeft") { play = false; t += e.key === "ArrowRight" ? .1 : -.1; show(); } });
    window.seek = s => { play = false; t = s; show(); }; window.DUR = T;
    show(); requestAnimationFrame(tick);
  }
  return { clamp, mix, bez, IO, OUT, IN, SINE, LIN, seg, spring, lobe, poly, d, mark, fill, pill, path, stage };
})();
