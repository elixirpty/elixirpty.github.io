// ELIXIR Control: guarda la app para abrir rápido; los datos los maneja Firebase.
const C = 'elx-panel-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'firebase-config.js?v=1', 'manifest.webmanifest']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}   // el aviso llega sin contenido
  e.waitUntil(self.registration.showNotification(d.title || 'Pedido nuevo en ELIXIR', { body: d.body || 'Toca para abrir el panel.', icon: '/img/app/icon-192.png', badge: '/img/app/icon-192.png', tag: 'pedido', renotify: true, data: { url: '/panel/' } }));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => { for (const c of l) if (c.url.includes('/panel/')) return c.focus(); return clients.openWindow('/panel/'); })); });
