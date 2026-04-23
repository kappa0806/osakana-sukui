// Service Worker
// 2回目以降はオフラインで動くようにする(cache-first)
// 配信時は src/ と public/ の中身をルートに統合する前提

const CACHE = "osakana-sukui-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./review.html",
  "./manifest.webmanifest",
  "./styles/main.css",
  "./scripts/main.js",
  "./scripts/state.js",
  "./scripts/audio.js",
  "./scripts/critter.js",
  "./scripts/decor.js",
  "./scripts/feedback.js",
  "./scripts/scene.js",
  "./scripts/book.js",
  "./scripts/bubbles.js",
  "./data/creatures.js",
  "./assets/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      // 一部失敗しても止めないよう、個別に入れる
      Promise.allSettled(ASSETS.map((a) => cache.add(a)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          // 同一オリジンのGETのみ保存
          if (res && res.status === 200 && new URL(req.url).origin === self.location.origin) {
            const clone = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
    })
  );
});
