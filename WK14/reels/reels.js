// 릴스에서 저장 — 지금(저장 아이콘만 채워짐)과 새 화면(저장하면 컬렉션 팝오버).
// 영상은 media/ 에 넣고 아래 REELS 에 파일 이름을 적는다. 없으면 검은 화면에 '영상 자리'가 보인다.
const REELS = [
  { src: "media/reel1.mp4" },
];

(() => {
  const $ = id => document.getElementById(id);
  const S = {
    // #asis / #tobe. 아티팩트 주소는 # 만 넘긴다
    mode: location.hash.slice(1) === "asis" ? "asis" : "tobe",
    saved: false,
    pick: -1,       // 새 화면에서 고른 컬렉션
  };

  // 아이콘: 피그마에서 내보낸 SVG 그대로 (icons.js)
  document.querySelectorAll("[data-i]").forEach(el => { el.innerHTML = ICONS[el.dataset.i]; });

  // 영상
  const vid = $("vid"), hint = $("hint"), bar = $("bar"), phone = $("phone");
  const setSrc = src => { vid.src = src; vid.play().catch(() => {}); };
  vid.addEventListener("loadeddata", () => { hint.hidden = true; });
  vid.addEventListener("error", () => { hint.hidden = false; });
  vid.addEventListener("timeupdate", () => { if (vid.duration) bar.style.width = (vid.currentTime / vid.duration * 100) + "%"; });
  if (REELS[0]) setSrc(REELS[0].src);
  const useFile = f => { if (f && f.type.startsWith("video/")) setSrc(URL.createObjectURL(f)); };
  $("pick").addEventListener("change", e => useFile(e.target.files[0]));
  phone.addEventListener("dragover", e => { e.preventDefault(); phone.classList.add("drag"); });
  phone.addEventListener("dragleave", () => phone.classList.remove("drag"));
  phone.addEventListener("drop", e => { e.preventDefault(); phone.classList.remove("drag"); useFile(e.dataTransfer.files[0]); });
  // 화면 빈 곳을 누르면 멈춤/재생
  $("ui").addEventListener("click", e => { if (e.target === e.currentTarget && vid.src) vid.paused ? vid.play() : vid.pause(); });

  // 저장
  const save = $("save"), layer = $("layer"), pop = $("pop");
  const paint = () => {
    save.innerHTML = ICONS[S.saved ? "saveOn" : "save"];
    save.setAttribute("aria-pressed", S.saved);
    pop.querySelectorAll(".c").forEach((c, i) => c.classList.toggle("on", i === S.pick));
    document.querySelectorAll(".mode button").forEach(b => b.classList.toggle("on", b.dataset.mode === S.mode));
  };
  const openPop = () => { pop.classList.remove("open"); layer.hidden = false; pop.style.animation = "none"; pop.offsetWidth; pop.style.animation = ""; };
  const closePop = () => { layer.hidden = true; pop.classList.remove("open"); };

  save.addEventListener("click", () => {
    if (S.mode === "asis") { S.saved = !S.saved; paint(); return; }
    // 새 화면: 누르면 컬렉션 팝오버가 뜬다(피그마처럼 아이콘은 아직 비어 있음).
    // 컬렉션을 고르면 저장되고 아이콘이 채워진다. 바깥을 누르면 저장 없이 닫힌다. 저장된 상태에서 다시 누르면 저장 취소
    if (S.saved) { S.saved = false; S.pick = -1; paint(); return; }
    openPop();
  });
  $("chev").addEventListener("click", () => pop.classList.add("open"));
  pop.querySelectorAll(".c").forEach((c, i) => c.addEventListener("click", () => {
    S.pick = i; S.saved = true; paint();
    setTimeout(closePop, 220);
  }));
  $("shield").addEventListener("click", closePop);

  // 화면 고르기
  document.querySelectorAll(".mode button").forEach(b => b.addEventListener("click", () => {
    S.mode = b.dataset.mode;
    try { history.replaceState(null, "", "#" + S.mode); } catch (_) {}
    S.saved = false; S.pick = -1; closePop(); paint();
  }));
  paint();
})();
