/* CarTech Mobile PWA - app shell cache */
var CACHE = 'ctc-pwa-v11';
var SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './manifest-staff.webmanifest',
  './staff/',
  './staff/index.html',
  './icons/icon-192-v3.png',
  './icons/icon-512-v3.png',
  './icons/icon-maskable-512-v3.png',
  './icons/apple-touch-icon-v3.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // network first, shell fallback
    e.respondWith(
      fetch(e.request).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return r;
      }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match('./index.html'); }); })
    );
    return;
  }
  // static assets: cache first
  e.respondWith(
    caches.match(e.request).then(function (m) {
      return m || fetch(e.request).then(function (r) {
        if (r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
        return r;
      });
    })
  );
});

/* ---- customer order push (zero-payload: the text is fetched from the server on arrival) ---- */
var EXEC = 'https://script.google.com/macros/s/AKfycbzngfPwYh8eYIOfW1lbEG0a-VyOtuS8XD0cKP3LeAC3GN2A_IK_drXpTjLCiqypJHH2Ww/exec';
function hex_(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
self.addEventListener('push', function (e) {
  e.waitUntil((async function () {
    var title = 'متنقل كارتك', body = 'تحديث جديد على طلبك', tag = 'ctc-order';
    try {
      var sub = await self.registration.pushManager.getSubscription();
      if (sub) {
        var h = hex_(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sub.endpoint)));
        var r = await fetch(EXEC + '?action=push_msg&h=' + h, { cache: 'no-store' });
        var j = await r.json();
        if (j && j.ok && j.title) { title = j.title; body = j.body; tag = 'ctc-' + j.order_id; }
      }
    } catch (x) {}
    await self.registration.showNotification(title, { body: body, icon: 'icons/icon-192-v3.png', badge: 'icons/icon-192-v3.png', tag: tag, renotify: true, dir: 'rtl', lang: 'ar' });
  })());
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
