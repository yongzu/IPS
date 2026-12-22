// 앱(PWA)으로 설치한 프로토타입이 인터넷 없이도 열리게 한다. 저장됨(app)·릴스(reels)도 함께 담아야 해서 WK14 바로 아래에 둔다.
// - ?v= 가 붙은 파일(proto/bump.py 가 붙임)은 내용이 바뀌면 주소도 바뀌므로 담아 둔 것을 바로 쓴다
// - 나머지(index.html, 아이콘 등)는 늘 인터넷에서 먼저 받고, 안 되거나 4초를 넘기면 담아 둔 것을 쓴다. 그래서 배포하면 다음에 열 때 바로 바뀐다
const CACHE = "ips-wk14-proto-1";
const PAGES = ["proto/", "app/index.html", "reels/index.html"];
const MINE = /\/WK14\/(proto|app|reels|ut\/capture\/tiles)\/|\/WK15\/ig-icons\//;
const SKIP = /\.(mp4|mov|webm|ttf)$|\/reels\/media\//;      // 영상은 나눠 받기 때문에, 글꼴은 저장소에 없어서 건드리지 않는다

const get = req => fetch(req, { cache: "no-cache" });
async function put(cache, url, res) {
  await cache.put(url, res);
  const u = new URL(url);
  if (!u.searchParams.has("v")) return;
  for (const k of await cache.keys()) {                      // 같은 파일의 예전 버전은 지운다
    const o = new URL(k.url);
    if (o.pathname === u.pathname && o.href !== u.href) await cache.delete(k);
  }
}

// 설치할 때: 세 화면의 HTML을 읽고, 거기서 부르는 파일을 모두 담는다
self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), urls = new Set();
  for (const p of PAGES) {
    const page = new URL(p, self.registration.scope).href, res = await get(page);
    if (!res.ok) throw new Error(page + " " + res.status);
    const html = await res.clone().text();
    await put(cache, page, res);
    for (const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)) urls.add(new URL(m[1], page).href);
  }
  await Promise.all([...urls].filter(u => u.startsWith(self.location.origin)).map(async u => {
    const res = await get(u); if (res.ok) await put(cache, u, res);
  }));
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("ips-wk14-proto-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url); u.hash = "";
  if (req.method !== "GET" || u.origin !== location.origin || !MINE.test(u.pathname) || SKIP.test(u.pathname) || req.headers.has("range")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const nav = req.mode === "navigate";
    const saved = await cache.match(u.href, { ignoreSearch: nav });
    if (saved && u.searchParams.has("v") && !nav) return saved;
    const net = get(req).then(async res => { if (res.ok) await put(cache, nav ? u.origin + u.pathname + (u.searchParams.has("v") ? u.search : "") : u.href, res.clone()); return res; });
    if (!saved) return net;
    const late = new Promise(r => setTimeout(r, 4000, saved));
    return Promise.race([net.catch(() => saved), late]);
  })());
});
