/* Hitung Cepat RUBEFA: supaya aplikasi bisa dipasang dan cepat terbuka.
   Halaman selalu diambil dari internet dulu, jadi versi baru langsung terpakai.
   Data siswa, nilai, dan jawaban tidak pernah disimpan di sini. */
var SIMPAN = 'hitung-cepat-1';
var ISI = ['./', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SIMPAN).then(function (c) { return c.addAll(ISI.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('hitung-cepat-') === 0 && n !== SIMPAN; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});

function halaman(e) {
  var ambil = fetch(e.request).then(function (r) {
    if (r.ok && !r.redirected) { var s = r.clone(); e.waitUntil(caches.open(SIMPAN).then(function (c) { return c.put('./', s); })); }
    return r;
  });
  /* internet mati atau lebih dari 5 detik: pakai halaman terakhir yang tersimpan */
  var cadangan = function () { return caches.match('./', { cacheName: SIMPAN }).then(function (r) { return r || ambil; }); };
  var lambat = new Promise(function (ok) { setTimeout(function () { ok(cadangan()); }, 5000); });
  return Promise.race([ambil.catch(cadangan), lambat]);
}
function berkas(e) {
  return caches.open(SIMPAN).then(function (c) {
    return c.match(e.request).then(function (ada) {
      var baru = fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; });
      if (ada) { e.waitUntil(baru.catch(function () {})); return ada; }
      return baru;
    });
  });
}
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), sini = u.origin === self.location.origin;
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') { if (sini) e.respondWith(halaman(e)); return; }
  if (sini || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(berkas(e));
});
