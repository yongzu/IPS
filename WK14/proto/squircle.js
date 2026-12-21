// iOS처럼 부드러운 모서리(corner smoothing). 피그마의 Corner smoothing과 같은 계산식으로 외곽선을 만들어 clip-path 로 자른다.
// CSS corner-shape 는 사파리(아이폰)가 아직 지원하지 않아 쓰지 않는다. 이 방식은 모든 브라우저에서 모양이 같다.
// 쓰는 법: <button data-smooth="10"> → 둥글기 10, 스무딩 60%(iOS). 나중에 끼워 넣은 요소는 SMOOTH(부모)를 한 번 부른다.
// 그림자가 있는 요소에는 쓰지 않는다(그림자도 잘린다). 스무딩 60%가 다 들어가려면 높이가 둥글기 x 3.2 이상이어야 한다.
(() => {
  const S = 0.6, rad = d => d * Math.PI / 180, f = n => +n.toFixed(3);
  function path(w, h, r, s = S) {
    const max = Math.min(w, h) / 2;
    r = Math.min(r, max);
    s = Math.min(s, max / r - 1);
    const p = Math.min((1 + s) * r, max);
    const arc = 90 * (1 - s), k = Math.sin(rad(arc / 2)) * r * Math.SQRT2;
    const c = r * Math.tan(rad((90 - arc) / 4)) * Math.cos(rad(45 * s)), d = c * Math.tan(rad(45 * s));
    const b = (p - k - c - d) / 3, a = 2 * b;
    // 모서리 하나 = 곡선, 원호, 곡선. (ux,uy)=들어오는 방향, (vx,vy)=나가는 방향
    const corner = (ux, uy, vx, vy) => {
      const P = (u, v) => `${f(ux * u + vx * v)} ${f(uy * u + vy * v)}`;
      return `c${P(a, 0)} ${P(a + b, 0)} ${P(a + b + c, d)}a${f(r)} ${f(r)} 0 0 1 ${P(k, k)}c${P(d, c)} ${P(d, b + c)} ${P(d, a + b + c)}`;
    };
    return `M${f(w - p)} 0${corner(1, 0, 0, 1)}L${f(w)} ${f(h - p)}${corner(0, 1, -1, 0)}L${f(p)} ${f(h)}${corner(-1, 0, 0, -1)}L0 ${f(p)}${corner(0, -1, 1, 0)}Z`;
  }
  const cut = t => {
    const w = t.offsetWidth, h = t.offsetHeight; if (!w || !h) return;   // 안 보이는 화면은 열릴 때 ro 가 부른다
    t.style.clipPath = `path("${path(w, h, +t.dataset.smooth)}")`;
    t.style.borderRadius = 0;
  };
  const ro = new ResizeObserver(es => es.forEach(e => cut(e.target)));
  window.SMOOTH = (el = document) => el.querySelectorAll("[data-smooth]").forEach(t => { cut(t); ro.observe(t); });
  SMOOTH();
})();
