// 저장됨(WK14/app)과 릴스(WK14/reels)를 앱(WK14/proto) 안에 끼워 넣을 때만 움직인다. 따로 열면 아무것도 하지 않는다.
// - <html>에 embed(끼워 넣음), framed(PC 폰 틀 안: 상태 막대를 보임) 클래스를 단다
// - 앱이 주소의 #asis/#tobe 를 바꾸면 같은 화면 고르기 버튼을 누른다
// - data-go 가 붙은 요소를 누르면 앱에 알린다(뒤로, 탭 이동)
(() => {
  if (window.parent === window) return;
  let P;
  try { P = window.parent; void P.document; } catch (_) { return; }
  const h = document.documentElement;
  h.classList.add("embed");
  const sync = () => {
    h.classList.toggle("framed", P.document.documentElement.classList.contains("framed"));
    const sat = P.document.documentElement.style.getPropertyValue("--sat");
    if (sat) h.style.setProperty("--sat", sat);
  };
  sync();
  P.addEventListener("resize", sync);
  addEventListener("hashchange", () => {
    const m = /asis/.test(location.hash) ? "asis" : "tobe";
    const b = document.querySelector(`.mode button[data-mode="${m}"]`);
    if (b && !b.classList.contains("on")) b.click();
  });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-go]");
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    P.postMessage({ ips: "go", to: t.dataset.go }, "*");
  }, true);
})();
