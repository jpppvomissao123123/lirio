// Busca na internet primeiro (atualiza sozinho); sem sinal, usa a cópia guardada.
self.addEventListener('install', e => e.waitUntil(caches.open('lirio')
  .then(c => c.addAll(['./', 'app.js', 'catalogo.js', 'manifest.json', 'icon-180.png', 'icon-512.png', 'pet-ok.webp?2', 'pet-feliz.webp?2', 'pet-triste.webp?2']))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open('lirio').then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
