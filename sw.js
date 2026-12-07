// Offline support: network first, falling back to what this device has already seen.
// Film, audio and PDFs are never intercepted, so seeking (range requests) works as normal.
// Install bypasses the browser's HTTP cache (GitHub Pages lets it hold files ~10 minutes), or a new cache can be filled with the old files.
const SHELL_CACHE = 'vs-shell-v10';
const BOOK_CACHE = 'vs-offline-v1'; // filled by "Save for offline reading"
const SHELL = [
  'index.html', 'manifest.webmanifest', 'assets/css/fonts.css', 'assets/css/app.css',
  'assets/js/app.js', 'assets/js/core.js', 'assets/js/router.js', 'assets/js/command.js', 'assets/js/production.js',
  'assets/js/studio.js', 'assets/js/nus.js', 'assets/js/corridor-map.js', 'assets/js/library.js', 'assets/js/media.js', 'assets/js/overview.js', 'assets/js/search.js', 'assets/js/platform.js', 'assets/js/calc.js', 'assets/js/model-eval.js',
  'assets/js/gate.js', 'assets/js/gate-unlock.js', 'assets/js/gate-crypto.js', 'assets/js/doc-render.js', 'assets/js/md-html.js',
  'assets/data/platform.js', 'assets/data/media.js', 'assets/data/services.js', 'assets/data/plan.js', 'assets/data/ministries.js', 'assets/data/ideas.js', 'assets/data/sudan-corridors.geojson',
  'assets/img/favicon.svg', 'assets/img/icon-192.png', 'assets/img/cover-ar.webp', 'assets/img/cover-en.webp', 'media/film-poster.webp', 'media/documents/sudan-investor-flythrough.kml',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('vs-') && k !== SHELL_CACHE && k !== BOOK_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range')) return;
  if (/\.(mp4|m4a|pdf|vtt)$/.test(url.pathname) || /\/(verify-session|verify-pass|health)$/.test(url.pathname)) return;
  const page = request.mode === 'navigate';
  const key = page ? 'index.html' : request;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.status === 200) {
          const copy = response.clone();
          event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.put(key, copy)));
        }
        return response;
      })
      .catch(async () => (await caches.match(key)) || Response.error()),
  );
});
