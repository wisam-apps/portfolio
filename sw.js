// Page: the network gets one second, then the saved copy answers. Everything else: saved copy first, refreshed behind.
const NAME = 'wisam-240db982';
const save = (req, res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(NAME).then(x => x.put(req, c)); } return res; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== NAME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.pathname.endsWith('.pdf') || !(u.origin === location.origin || /^fonts\.g/.test(u.hostname))) return;
  const net = fetch(r).then(x => save(r, x));
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then(hit => !hit ? net
    : r.mode === 'navigate' ? Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(ok, 1000, hit))])
    : hit));
});
