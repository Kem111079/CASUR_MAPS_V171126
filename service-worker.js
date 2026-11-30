/* CASUR Maps · retiro de la dirección anterior.
   Los teléfonos que tenían instalada la app en esta dirección reciben este service worker la próxima vez que la abren
   con internet: borra la copia de la app y de los datos de esta dirección, se da de baja y muestra el aviso. */
const RUTA = self.registration.scope; // https://kem111079.github.io/CASUR_MAPS_V171126/
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  // Copia de la app (casur-maps-*) y datos del aforo (casur-data-v1): solo lo de esta dirección.
  // La app en su dirección nueva usa cachés con el mismo nombre en el mismo dominio, y no se toca.
  for (const nombre of await caches.keys()) {
    if (!nombre.startsWith('casur-maps-') && nombre !== 'casur-data-v1') continue;
    const c = await caches.open(nombre);
    for (const req of await c.keys()) if (req.url.startsWith(RUTA)) await c.delete(req);
  }
  await self.clients.claim();
  for (const cl of await self.clients.matchAll({type: 'window'})) cl.navigate(RUTA + 'index.html?retirada=' + Date.now()).catch(() => {});
  await self.registration.unregister();
})()));
// Mientras dure, cualquier pantalla de esta dirección muestra el aviso; nada más se sirve.
self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') e.respondWith(fetch(RUTA + 'index.html', {cache: 'no-store'}).catch(() => new Response('<h1>Acceso retirado</h1>', {headers: {'Content-Type': 'text/html; charset=utf-8'}})));
});
