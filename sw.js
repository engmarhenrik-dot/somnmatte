// Sparar appen och rösten på telefonen så att allt fungerar utan internet
const CACHE = 'somnmatte-1';
const VOICE = ['tal/t.json', ...['a', 'b'].flatMap(k => Array.from({length: 40}, (_, i) => `tal/${k}${i}.json`))];
const SHELL = ['./', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png'];

addEventListener('install', e => {
  skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([...SHELL, ...VOICE])));
});
addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('somnmatte-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => clients.claim()));
});
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, {ignoreSearch: !font});
    const net = () => fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    // Själva sidan hämtas i ny version i bakgrunden till nästa gång, resten ligger fast
    if (hit) { if (e.request.mode === 'navigate') e.waitUntil(net().catch(() => {})); return hit; }
    return net();
  })());
});
