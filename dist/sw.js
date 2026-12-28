// Service worker mínimo: deixa instalar o site como app e garante a versão nova.
// O GitHub Pages manda o navegador guardar cada arquivo por 10 minutos, então logo depois de publicar
// a tela podia misturar arquivos velhos e novos. Aqui cada arquivo é conferido com o servidor antes de
// ser usado ('no-cache': se não mudou, a cópia guardada serve e quase nada é baixado).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  // sem internet, vale a cópia que o navegador ainda tiver
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).catch(() => fetch(e.request)));
});
