// Busca na internet primeiro (atualiza sozinho); sem sinal, usa a cópia guardada.
// a versão nova assume na hora, sem esperar o app ser fechado
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('install', e => (self.skipWaiting(), e.waitUntil(caches.open('lirio')
  .then(c => c.addAll(['./', 'app.js?v=15', 'agenda.js?v=15', 'pet2-ok.webp?2', 'pet2-feliz.webp?2', 'pet2-triste.webp?2', 'arvore.svg', 'vasilha-agua.png', 'vasilha-comida.png', 'vasilha-vazia.png', 'nuvem1.png', 'nuvem2.png', 'catalogo.js', 'manifest.json', 'icon-180.png', 'icon-512.png', 'pet-ok.webp?7', 'pet-feliz.webp?7', 'pet-triste.webp?7'])))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open('lirio').then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
