// Only a public address card is stored. Never cache a request, visitor contact, price or API result.
const prefix = 'pm-code-visit:' + self.registration.scope + ':';
const version = prefix + '3';
const card = new URL('offline.html', self.registration.scope).href;
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version);
  await cache.add(new Request(card, {cache:'reload',credentials:'omit'}));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if(key.startsWith(prefix) && key!==version) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const r=event.request;
  if(r.method!=='GET' || r.mode!=='navigate' || !r.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(r).catch(async () => (await caches.open(version)).match(card)));
});
