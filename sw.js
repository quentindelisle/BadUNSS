// BadUNSS — service worker (fonctionnement hors ligne)
// Changer VERSION à chaque mise à jour de l'appli.
const VERSION = 'badunss-1.2.0';
const FICHIERS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-192.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-48.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(cles => Promise.all(cles.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(rep => {
      if (rep && rep.ok && new URL(e.request.url).origin === location.origin) {
        const copie = rep.clone();
        caches.open(VERSION).then(c => c.put(e.request, copie));
      }
      return rep;
    }).catch(() => caches.match('./index.html')))
  );
});
