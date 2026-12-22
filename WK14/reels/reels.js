// 릴스. 저장을 누르면 바로 저장되고 컬렉션 메뉴가 뜬다.
// 주소에 #saved 가 붙으면 저장됨에서 연 화면이다: 이미 저장된 상태이고, 탭 막대 자리에 댓글 칸이 있다.
const REEL = "media/reel1.mp4";   // *.mp4 는 .gitignore 대상이고 이 파일만 예외로 올린다

(() => {
  const $ = id => document.getElementById(id);
  const S = {
    saved: false,
    picks: new Set(),  // 체크한 컬렉션(여러 개 가능)
  };

  // 아이콘: 피그마에서 내보낸 SVG 그대로 (icons.js), 인증 배지만 앱 전체와 같은 것(kit.js)
  document.querySelectorAll("[data-i]").forEach(el => { el.innerHTML = ICONS[el.dataset.i] || (window.KIT && KIT[el.dataset.i]) || ""; });

  // 영상
  const vid = $("vid"), bar = $("bar");
  vid.addEventListener("error", () => $("media").classList.add("none"));
  vid.addEventListener("timeupdate", () => { if (vid.duration) bar.style.width = (vid.currentTime / vid.duration * 100) + "%"; });
  vid.src = REEL; vid.play().catch(() => {});
  // 화면 빈 곳을 누르면 멈춤/재생
  $("ui").addEventListener("click", e => { if (e.target === e.currentTarget) vid.paused ? vid.play().catch(() => {}) : vid.pause(); });

  // 저장
  const save = $("save"), layer = $("layer"), pop = $("pop");
  const COLS = ["UXUI", "타이포그래피", "모션그래픽", "브랜딩", "제품디자인", "튜토리얼", "디자인", "편집디자인"];
  pop.innerHTML = `<div class="list">` + `<button class="m new" type="button"><i class="cpl"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 .75v12.5M.75 7h12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></i><span>새 컬렉션</span></button>` +
    COLS.map((n, i) => `<button class="m c" type="button" role="checkbox" aria-checked="false" data-c="${i}"><i class="cth"></i><span>${n}</span><i class="ck"><svg width="12" height="9" viewBox="0 0 12 9" fill="none"><path d="M1.2 4.6 4.5 7.8 10.8 1.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i></button>`).join("") + `</div>`;
  const list = pop.firstElementChild;
  list.addEventListener("scroll", () => pop.classList.toggle("end", list.scrollTop + list.clientHeight > list.scrollHeight - 8));
  const paint = () => {
    save.innerHTML = ICONS[S.saved ? "saveOn" : "save"];
    save.setAttribute("aria-pressed", S.saved);
    pop.querySelectorAll(".c").forEach((c, i) => c.setAttribute("aria-checked", S.picks.has(i)));
    $("saveN").textContent = S.saved ? 502 : 501;
  };
  const openPop = () => { layer.hidden = false; list.scrollTop = 0; pop.classList.remove("end"); pop.style.animation = "none"; pop.offsetWidth; pop.style.animation = ""; };
  const closePop = () => { if (!layer.hidden) SaveToast.release(); layer.hidden = true; };
  // 알림의 '보기'와 저장 상태를 앱 전체(../proto)에 알린다. 따로 열었으면 저장됨 화면으로 바로 간다
  const names = () => [...S.picks].map(i => COLS[i]);
  const tell = m => { if (window.parent !== window) window.parent.postMessage(m, "*"); };
  const view = () => {
    closePop(); SaveToast.hide();
    if (window.parent !== window) tell({ ips: "go", to: "saved", cols: names() });
    else location.href = "../app/index.html#c=" + encodeURIComponent(names().join(","));
  };

  save.addEventListener("click", () => {
    // 누르면 기본 저장됨에 바로 저장되고(아이콘이 채워짐) 컬렉션 메뉴가 뜬다.
    // 컬렉션은 여러 개 체크할 수 있고, 바깥을 누르면 닫힌다(저장은 그대로). 저장된 상태에서 다시 누르면 저장 취소
    S.picks.clear();
    S.saved = !S.saved; paint();
    tell({ ips: "reelsave", on: S.saved, cols: [] });
    if (S.saved) { openPop(); SaveToast.show({ img: "reel1.jpg", hold: true, view }); } else SaveToast.hide();
  });
  pop.querySelectorAll(".c").forEach((c, i) => c.addEventListener("click", () => {
    S.picks.has(i) ? S.picks.delete(i) : S.picks.add(i); paint();
    SaveToast.names(names()); tell({ ips: "reelsave", on: true, cols: names() });
  }));
  $("shield").addEventListener("click", closePop);

  // 저장됨에서 열었는지
  const sync = () => {
    const from = location.hash === "#saved";
    document.documentElement.classList.toggle("solo", from);
    if (from) S.saved = true;
    S.picks.clear(); closePop(); SaveToast.hide(); paint();
  };
  addEventListener("hashchange", sync); sync();
  if (window.parent === window) document.querySelector(".back").addEventListener("click", () => history.back());
})();
