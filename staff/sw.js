/* CarTech Staff PWA - app shell cache */
var CACHE = 'ctc-staff-v23';
var SHELL = [
  './',
  './index.html',
  './app.html',
  './ordering-panel.js',
  './manifest.webmanifest',
  './icons/icon-192-s4.png',
  './icons/icon-512-s4.png',
  './icons/apple-touch-icon-s4.png'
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
  if (e.request.method === 'GET' && url.searchParams.get('paneljs') === '1') { e.respondWith(caches.open(CACHE).then(function (c) { return c.match(url.searchParams.get('staffQueueGuard') === '1' ? 'paneljs-staff-guard-v1' : 'paneljs').then(function (m) { var net = fetch(e.request).then(function (r) { if (r) c.put(url.searchParams.get('staffQueueGuard') === '1' ? 'paneljs-staff-guard-v1' : 'paneljs', r.clone()); return r; }).catch(function () { return m; }); if (m) { e.waitUntil(net.catch(function () {})); return m; } return net; }); })); return; } if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Cache first for an instant shell; refresh in the background for the next open.
    // Key by pathname so ?page=app&tab=..&ws=.. never misses and never stores the session token.
    var key = url.pathname;
    e.respondWith(
      caches.open(CACHE).then(function (c) {
        return c.match(key).then(function (m) {
          var net = fetch(e.request).then(function (r) {
            if (r && r.ok) c.put(key, r.clone());
            return r;
          }).catch(function () { return m || c.match('./index.html'); });
          if (m) { e.waitUntil(net.catch(function () {})); return m; }
          return net;
        });
      })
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
