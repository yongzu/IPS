// 저장 알림. 저장하면 화면 위에 뜨고, '보기'를 누르면 담은 컬렉션으로 바로 간다.
// 홈·게시물·메시지(proto.js)와 릴스(../reels/reels.js)가 같이 쓴다. 자리는 상태 막대(--top) 바로 아래.
window.SaveToast = (() => {
  const css = document.createElement("style");
  css.textContent = `
.stoast{position:absolute;z-index:40;left:12px;right:12px;top:calc(var(--top,0px) + 6px);display:flex;align-items:center;gap:12px;height:60px;padding:0 6px 0 10px;border-radius:20px;
  background:rgba(28,28,30,.94);color:#fff;text-align:left;box-shadow:0 8px 28px rgba(0,0,0,.24);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);
  transition:transform .42s cubic-bezier(.25,1.2,.4,1),opacity .2s}
.stoast.off{transform:translateY(calc(-100% - var(--top,0px) - 12px));opacity:0;pointer-events:none;visibility:hidden;transition:transform .25s ease-in,opacity .2s .05s,visibility 0s .25s}
.stoast i{flex:none;width:40px;height:40px;border-radius:10px;background:#48484a;overflow:hidden}
.stoast img{display:block;width:100%;height:100%;object-fit:cover}
.stoast p{flex:1;min-width:0;margin:0}
.stoast b{display:block;font-size:14px;font-weight:600;line-height:18px}
.stoast small{display:block;margin-top:2px;overflow:hidden;color:#aeaeb2;font-size:12px;line-height:16px;white-space:nowrap;text-overflow:ellipsis}
.stoast button{flex:none;height:44px;padding:0 12px;color:#fff;font-size:14px;font-weight:600}
.stoast button:focus-visible{outline:2px solid #fff;outline-offset:-4px;border-radius:14px}
@media (prefers-reduced-motion:reduce){.stoast,.stoast.off{transition:none}}`;
  document.head.appendChild(css);
  const el = document.createElement("div");
  el.className = "stoast off"; el.setAttribute("role", "status");
  el.innerHTML = `<i></i><p><b>저장되었습니다</b><small></small></p><button type="button">보기</button>`;
  document.getElementById("phone").appendChild(el);
  let timer = 0, view = null;
  const hide = () => { clearTimeout(timer); el.classList.add("off"); };
  const release = () => { clearTimeout(timer); timer = setTimeout(hide, 3500); };   // 메뉴를 닫으면 3.5초 뒤 사라진다
  el.querySelector("button").addEventListener("click", e => { e.stopPropagation(); hide(); if (view) view(); });
  return {
    // img: 사진 주소, names: 담은 컬렉션 이름들, hold: 컬렉션 메뉴가 열려 있는 동안 계속 띄움, view: '보기'를 눌렀을 때
    show({ img, names = [], hold, view: v }) {
      view = v; clearTimeout(timer);
      el.querySelector("i").innerHTML = img ? `<img src="${img}" alt="" onerror="this.remove()">` : "";
      this.names(names); el.classList.remove("off");
      if (!hold) release();
    },
    names(n) { el.querySelector("small").textContent = n.length ? n.join(", ") : "저장됨"; el.querySelector("button").setAttribute("aria-label", n.length ? n.join(", ") + " 컬렉션 보기" : "저장됨 보기"); },
    release, hide,
  };
})();
