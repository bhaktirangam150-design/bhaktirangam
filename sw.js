const CACHE_NAME = 'bhaktirangam-v2';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/data/taxonomy.js',
  './js/data/vedas_vedanga.js',
  './js/data/puranas_bhagavata_gita.js',
  './js/data/itihasa_mantra_devata.js',
  './js/data/bhakti_sanskrit_jyotisha_arts.js',
  './js/data/vedas_vedanga_v2.js',
  './js/data/puranas_gita_itihasa_v2.js',
  './js/data/mantra_bhakti_sanskrit_music_v2.js',
  './js/modules/search.js',
  './js/modules/audio.js',
  './js/modules/i18n.js',
  './js/app.js',
  './assets/favicon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
