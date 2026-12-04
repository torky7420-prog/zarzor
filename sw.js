/* الكاشير — Service Worker (النسخة 1.2.1) */
const VER = '1.2.1';
const CACHE = 'cashier-' + VER;
const CDN = 'https://www.gstatic.com/firebasejs/10.12.2/';
const PRE = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'firebase-config.js',
  CDN + 'firebase-app-compat.js', CDN + 'firebase-auth-compat.js', CDN + 'firebase-firestore-compat.js'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(PRE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('cashier-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.href.startsWith(CDN)) { /* مكتبات Firebase: من الكاش الأول */
    e.respondWith(caches.match(req).then(h => h || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  /* ملفات التطبيق: الشبكة الأول (علشان التحديث يوصل) وبعدين الكاش */
  e.respondWith(fetch(req, { cache: 'no-store' }).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  }).catch(() => caches.match(req).then(h => h || caches.match('index.html'))));
});
