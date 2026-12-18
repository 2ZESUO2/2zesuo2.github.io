// Service Worker für die AP2-Lern-App: damit die App vom Home-Bildschirm auch OFFLINE startet.
// Strategie: zuerst Netz (dann kommt eine neue index.html sofort an), sonst aus dem Zwischenspeicher.
// Der Lernfortschritt liegt in localStorage und wird hiervon nicht berührt.
const CACHE = 'ap2lern-v2';
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(antwort => {
        if (antwort && antwort.ok) {
          const kopie = antwort.clone();
          caches.open(CACHE).then(c => c.put(e.request, kopie));
        }
        return antwort;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
