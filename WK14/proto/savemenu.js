// 저장하면 저장 아이콘 왼쪽에 겹쳐 뜨는 컬렉션 메뉴. 릴스(../reels)와 홈·탐색 게시물(proto.js)이 같이 쓴다.
// 피그마 Phi Design Institute 3827:9054 (C안_5). 메뉴 왼쪽 위를 0,0 으로 잰 값:
//   판 239x331 r14 흰색 8% 뒤 흐림 20 / 머리줄 글자 (30, 12) 17 세미볼드 줄 24, 더하기 가운데 y 23, 선 y 50
//   목록 글자 (30, 60) 부터 46 간격, 17 레귤러 줄 22 자간 -5% / 원 18.3 (204, 62) 부터 사이 28 (46.3 간격) / 마지막 글자 아래 19
// 더하기·원·선은 피그마에서 받은 SVG 그대로이고 색만 글자색을 따른다. 고른 모양(채운 원 + 체크)은 피그마에 없어 지금까지 쓰던 것을 이었다.
window.SaveMenu = (() => {
  const css = document.createElement("style");
  css.textContent = `
.pop{--ink:#e9eaea;--on:#fff;--tick:#191c1f;--line:rgba(255,255,255,.2);
  position:absolute;width:239px;height:331px;border-radius:14px;overflow:hidden;color:var(--ink);font-family:"IPS Ko","Apple SD Gothic Neo","SF Pro",-apple-system,sans-serif;   /* 피그마처럼 이 메뉴는 영문도 산돌고딕네오 */
  background:rgba(255,255,255,.08);-webkit-backdrop-filter:blur(20px) brightness(.35);backdrop-filter:blur(20px) brightness(.35);   /* 밝은 영상 위에서도 글자가 읽히게 뒤를 어둡게 한다. 검은 바탕에서는 피그마와 같다 */
  transform-origin:100% 77%;animation:popin .16s ease-out}
.pop.light{--ink:#0c1014;--on:#0c1014;--tick:#fff;--line:rgba(0,0,0,.12);
  background:rgba(255,255,255,.95);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 4px 24px rgba(0,0,0,.16),0 0 0 .5px rgba(0,0,0,.06)}
@keyframes popin{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
.pop .m{position:relative;display:block;width:100%;height:46px;color:inherit;font-size:17px;font-weight:400;line-height:22px;letter-spacing:-.05em;text-align:left;white-space:nowrap}
.pop .m span{position:absolute;left:30px;top:14px}   /* 피그마 글상자는 12. 같은 글꼴이라도 브라우저가 2px 위에 그려서, 그려진 글자끼리 겹치게 맞췄다 */
.pop .new{z-index:1;height:50px;font-weight:600;line-height:24px}
.pop .new svg{position:absolute;left:205.25px;top:15.25px}
.pop .new .ln{left:0;top:49px;color:var(--line)}
.pop .list{height:283px;margin-top:-2px;padding-bottom:7px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
.pop .list::-webkit-scrollbar{display:none}
.pop .ck{position:absolute;left:204px;top:calc(14px + var(--d,0px));width:18.3033px;height:18.3033px;border-radius:50%;color:var(--ink)}
.pop .ck svg{position:absolute;left:0;top:0}
.pop .ck .v{left:3.4px;top:5px;color:var(--tick);opacity:0}
.pop .m[aria-checked=true] .ck{background:var(--on);color:var(--on)}
.pop .m[aria-checked=true] .v{opacity:1}
.pop .m:focus-visible{outline:2px solid var(--ink);outline-offset:-3px;border-radius:10px}
.pop .sb{position:absolute;right:3px;top:53px;width:3px;border-radius:2px;background:var(--ink);opacity:0;transition:opacity .35s;pointer-events:none}   /* 아래에 더 있음을 알리는 막대. 열 때와 밀 때만 잠깐 보인다 */
.pop .sb.on{opacity:.4}
@media (prefers-reduced-motion:reduce){.pop{animation:none}}`;
  document.head.appendChild(css);
  const PLUS = '<svg width="15.4967" height="15.4967" viewBox="0 0 15.4967 15.4967" fill="none"><path d="M7.74833 0.75V14.7467M0.75 7.74833H14.7467" stroke-width="1.5" stroke-linecap="round" stroke="currentColor"/></svg>';
  const LINE = '<svg class="ln" width="239" height="1" viewBox="0 0 239 1" fill="none"><path d="M0 .75H239" stroke-width=".5" stroke="currentColor"/></svg>';
  const RING = '<svg width="18.3033" height="18.3033" viewBox="0 0 18.3033 18.3033" fill="none"><circle cx="9.15167" cy="9.15167" r="8.40167" stroke-width="1.5" stroke="currentColor"/></svg>';
  const TICK = '<svg class="v" width="11.5" height="8.6" viewBox="0 0 12 9" fill="none"><path d="M1.2 4.6 4.5 7.8 10.8 1.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return {
    W: 239, H: 331,
    html: cols => `<button class="m new" type="button"><span>새 컬렉션</span>${PLUS}${LINE}</button><div class="list">` +
      cols.map((n, i) => `<button class="m c" type="button" role="checkbox" aria-checked="false" data-c="${i}"><span>${n}</span><i class="ck" style="--d:${(Math.min(i, 5) * .3033).toFixed(2)}px">${RING}${TICK}</i></button>`).join("") + `</div><i class="sb"></i>`,
    // 메뉴를 열 때마다 부른다: 맨 위로 되돌리고 밀기 막대를 잠깐 보여 준다
    open(pop) {
      const list = pop.querySelector(".list"), sb = pop.querySelector(".sb"); let timer;
      const flash = () => {
        const h = list.clientHeight - 2, k = h / list.scrollHeight; if (k >= 1) return;
        sb.style.height = (h - 6) * k + "px"; sb.style.transform = `translateY(${list.scrollTop * k * (h - 6) / h}px)`;
        sb.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => sb.classList.remove("on"), 1200);
      };
      list.scrollTop = 0; list.onscroll = flash; flash();
    },
  };
})();
