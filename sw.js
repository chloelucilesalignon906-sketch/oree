// Garde le jeu dans le téléphone : il s'ouvre même sans connexion, et se met à jour tout seul dès qu'une nouvelle version est en ligne
const VERSION = 'edca7fd4', DEBUT = ["./", "manifest.webmanifest", "icone-192.png", "icone-180.png", "img/accueil.webp"], IMAGES = ["/img/druides.json?v=c144c9", "/img/elfes.json?v=32e30b", "/img/noirs.json?v=c336a1", "/img/nains.json?v=803071", "/img/neutre.json?v=b3249d", "/img/dragons.json?v=ba3679", "/img/fees.json?v=64602a", "/img/ondins.json?v=668a1a", "/img/gobelins.json?v=ccee41", "/img/commun.json?v=8169a0"], C = 'oree-' + VERSION, CI = 'oree-images';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(DEBUT)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('oree-') && k !== C && k !== CI) await caches.delete(k); const c = await caches.open(CI); for (const q of await c.keys()) if (!IMAGES.some(u => q.url.endsWith(u))) await c.delete(q); await self.clients.claim(); })()));
const reseau = (q, ms) => new Promise((ok, non) => { const t = setTimeout(non, ms); fetch(q, { cache: 'no-cache' }).then(r => { clearTimeout(t); r.ok ? ok(r) : non(); }, non); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.mode === 'navigate') return e.respondWith(reseau(q.url.split('#')[0], 4000).then(async r => { (await caches.open(C)).put('./', r.clone()); return r; }).catch(async () => await caches.match('./', { ignoreSearch: true }) || fetch(q)));
  if (/\/img\/.*\.json$/.test(u.pathname)) return e.respondWith(caches.open(CI).then(async c => { const r = await c.match(q); if (r) return r; const n = await fetch(q); if (n.ok) c.put(q, n.clone()); return n; }));
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(r => r || fetch(q)));
});
