/* Therm-De app shell. Saves only what is already public on this site: the sign-in page and the open-source libraries.
   The application code comes from the code server after the approval check and is never stored here, so revoking a user still works.
   Raise V when anything in vendor/ changes. */
const V = 'thermde-shell-1', SHELL = ['./', 'auth.js', 'pwa.js', 'css/app.css', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('thermde-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
const keep = (req, r) => { if (r.ok && r.status === 200 && !r.redirected) { const c = r.clone(); caches.open(V).then((x) => x.put(req, c)).catch(() => {}); } return r; };
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname) || e.request.headers.has('range')) return;
  const path = u.pathname.slice(scope.pathname.length);
  if (path.startsWith('guide/')) return;
  if (path.startsWith('vendor/')) { e.respondWith(caches.match(e.request, { ignoreVary: true }).then((m) => m || fetch(e.request).then((r) => keep(e.request, r)))); return; }
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then((r) => (path === '' ? keep('./', r) : r)).catch(() => caches.match('./'))); return; }
  e.respondWith(fetch(e.request).then((r) => keep(e.request, r)).catch(() => caches.match(e.request).then((m) => m || Response.error())));
});
