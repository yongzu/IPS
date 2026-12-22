// 저장한 콘텐츠가 가득 쌓인 화면. 흰 바탕에 9:16 카드가 가장자리 밖까지 이어지고, 칸은 그대로인 채 사진만 칸마다 다른 박자로 바뀐다.
// 구성과 움직임 참고: koto.com/projects/instagram (영상·사진은 가져오지 않고 저장됨 썸네일 atlas.webp 로 다시 만들었다)
// 쓰는 법: <div class="wall" data-atlas="../motion/atlas.webp"></div>
(() => {
  const C = 12, R = 10, N = C * R, COLS = 14, ROWS = 6;
  const still = matchMedia("(prefers-reduced-motion:reduce)");
  document.querySelectorAll(".wall").forEach(el => {
    const url = el.dataset.atlas, cells = [], used = [];
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const put = (c, k) => { c.k = k; c.el.style.backgroundPosition = `${k % C / (C - 1) * 100}% ${(k / C | 0) / (R - 1) * 100}%`; };
    // 이웃한 칸(3칸 안)에 같은 사진이 오지 않게 고른다
    const pick = i => {
      for (let t = 0; ; t++) {
        const k = rnd() * N | 0;
        if (t > 40 || !cells.some((c, j) => c.k === k && Math.abs(j % COLS - i % COLS) < 4 && Math.abs((j / COLS | 0) - (i / COLS | 0)) < 3)) return k;
      }
    };
    for (let i = 0; i < COLS * ROWS; i++) {
      const c = { el: document.createElement("i"), k: -1, at: 0 }; cells.push(c);
      c.el.style.backgroundImage = `url("${url}")`; put(c, pick(i)); el.appendChild(c.el);
      c.at = 600 + rnd() * 3200;
    }
    let raf = 0, t0 = 0, t = 0;
    const tick = now => {
      t += Math.min(100, now - t0); t0 = now;
      cells.forEach((c, i) => { if (t >= c.at) { put(c, pick(i)); c.at = t + 1400 + rnd() * 2600; } });
      raf = requestAnimationFrame(tick);
    };
    const go = on => { if (on && !raf && !still.matches) { t0 = performance.now(); raf = requestAnimationFrame(tick); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
    new IntersectionObserver(e => go(e[e.length - 1].isIntersecting)).observe(el);
  });
})();
