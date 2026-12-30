/* Garde la page sur le téléphone : l'appli s'ouvre même sans réseau. Le réseau d'abord, la copie au bout de 3 secondes. */
const CACHE = 'stock-creperie';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'icone.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return; // l'API GitHub ne passe jamais par ici
  const nom = r.mode === 'navigate' ? './' : r, copie = () => caches.match(nom, { ignoreSearch: true });
  e.respondWith((async () => {
    const reseau = fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(CACHE).then(c => c.put(nom, y)); return x; } return copie().then(c => c || x); });
    const attente = new Promise(o => setTimeout(o, 3000)).then(copie).then(c => c || reseau);
    return Promise.race([reseau, attente]).catch(async () => (await copie()) || Response.error());
  })());
});
