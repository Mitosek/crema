/* Aplikace na ploše a web bez internetu. Sklad "crema" plní ulozWeb() v js/app.js.
   Mapový podklad a hledání míst se neukládají, ty potřebují internet. */
const hledej = co => caches.match(co, { ignoreVary: true });
const stahni = async pozadavek => {
  const r = await fetch(pozadavek);
  if (r.status === 200 || r.type === 'opaque') {
    const kopie = r.clone();
    caches.open('crema').then(s => s.put(pozadavek, kopie)).catch(() => {}); /* plná paměť nevadí */
  }
  return r;
};

/* Stránka vždy nejdřív z internetu, aby se nové verze ukázaly samy. Uložená, když to nejde nebo trvá. */
async function stranka(pozadavek) {
  const sit = fetch(pozadavek);
  const pomalu = new Promise(ok => setTimeout(ok, 4000)).then(() => hledej('./')).then(r => r || sit);
  try { return await Promise.race([sit, pomalu]); } catch { return await hledej('./') || Response.error(); }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') return e.respondWith(stranka(request));
  const url = new URL(request.url);
  const nase = url.origin === location.origin;
  if ((nase && url.search.startsWith('?v=')) || url.host === 'fonts.gstatic.com') {
    e.respondWith(hledej(request).then(r => r || stahni(request)));
  } else if ((nase && url.pathname.includes('/images/')) || url.host === 'fonts.googleapis.com') {
    /* hned uložené a na pozadí nové pro příště */
    const nove = stahni(request);
    e.waitUntil(nove.catch(() => {}));
    e.respondWith(hledej(request).then(r => r || nove));
  }
});
