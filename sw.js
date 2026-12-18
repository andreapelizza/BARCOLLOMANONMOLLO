/* Barcollo: la pagina si prende sempre dalla rete; la copia salvata serve solo se la rete manca o è lentissima */
const COPIA = 'barcollo-1';
const BASE = ['./', 'manifest.webmanifest', 'icone/icona-192.png', 'icone/icona-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(COPIA).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('barcollo-') && x !== COPIA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;   // i dati del foglio non passano da qui
  const chiave = e.request.mode === 'navigate' ? './' : e.request;
  const rete = fetch(e.request.mode === 'navigate' ? new Request(u.href, { cache: 'no-cache' }) : e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(COPIA).then(x => x.put(chiave, c))); }
    return r;
  });
  const copia = () => caches.match(chiave);
  e.respondWith(Promise.race([rete, new Promise((_, no) => setTimeout(no, 4000))]).catch(async () => (await copia()) || rete));
});
