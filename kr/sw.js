// 離線快取：頁面先走網路（有新版就更新），失敗時用快取；音檔、圖示、字型用快取優先
const CACHE = 'hangul-kr-v1';
const CORE = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', '../hangul-sounds.json'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request; if (req.method !== 'GET') return;
  const put = function (res) { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } return res; };
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(put).catch(function () { return caches.match(req).then(function (r) { return r || caches.match('./'); }); })); return; }
  e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req).then(put); }));
});
