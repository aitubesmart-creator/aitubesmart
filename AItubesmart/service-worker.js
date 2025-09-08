const CACHE_NAME = 'aitube-cache-v1';
const FILES_TO_CACHE = [
  '/',
  'index.html',
  'offline.html'
];

// Pasang Service Worker dan simpan fail ke dalam cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[ServiceWorker] Pre-caching offline page');
        return cache.addAll(FILES_TO_CACHE);
      })
  );
});

// Aktifkan Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) {
          return caches.delete(key);
        }
      }));
    })
  );
});

// Ambil permintaan (fetch)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Jika ada dalam cache, pulangkan dari cache. Jika tidak, cuba dapatkan dari rangkaian.
        return response || fetch(event.request);
      })
      .catch(() => {
        // Jika kedua-duanya gagal (cth: luar talian), pulangkan halaman offline.html
        return caches.match('offline.html');
      })
  );
});