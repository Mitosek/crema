/* ==========================================================================
   ZÁLOŽKA KAVÁRNY – mapa Google podle polohy nebo zadaného místa
   shortcut: vložená mapa bez klíče není oficiálně zaručená. Kdyby přestala
   fungovat, zbydou odkazy do map, nebo je potřeba klíč k Maps Embed API.
   ========================================================================== */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stav = $('cafe-status'), kolem = $('cafe-near');

  function ukazMapu(co, stred) {
    const q = encodeURIComponent(co);
    const [lat, lng] = stred || [];
    const vlozena = `https://www.google.com/maps?q=${q}${stred ? `&ll=${lat},${lng}&z=15` : ''}&hl=cs&output=embed`;
    const google = stred ? `https://www.google.com/maps/search/${q}/@${lat},${lng},15z` : `https://www.google.com/maps/search/?api=1&query=${q}`;
    const mapy = `https://mapy.com/fnc/v1/search?query=${q}${stred ? `&center=${lng},${lat}&zoom=15` : ''}`;
    /* nový iframe pokaždé, změna src by rozbila tlačítko Zpět */
    $('cafe-map').innerHTML = `
      <iframe src="${vlozena}" title="Mapa kaváren"></iframe>
      <p class="cafes__links">
        <a class="btn" href="${google}" target="_blank" rel="noopener">Otevřít v Mapách Google</a>
        <a class="link" href="${mapy}" target="_blank" rel="noopener">Otevřít v Mapy.com</a>
      </p>`;
  }

  $('cafe-form').addEventListener('submit', e => {
    e.preventDefault();
    const misto = $('cafe-place').value.trim();
    if (!misto) return;
    stav.textContent = `Kavárny: ${misto}`;
    ukazMapu(`kavárna ${misto}`);
  });

  kolem.addEventListener('click', () => {
    const chyba = e => {
      kolem.disabled = false;
      stav.textContent = e?.code === 1
        ? 'Poloha není povolená. Napiš město nebo adresu.'
        : 'Polohu se nepodařilo zjistit. Napiš město nebo adresu.';
    };
    if (!navigator.geolocation) return chyba();
    kolem.disabled = true;
    stav.textContent = 'Zjišťuju polohu…';
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      kolem.disabled = false;
      stav.textContent = 'Kavárny ve tvém okolí';
      /* zaokrouhleno asi na 100 m, přesnější polohu mapa nepotřebuje */
      ukazMapu('kavárna', [coords.latitude.toFixed(3), coords.longitude.toFixed(3)]);
    }, chyba, { timeout: 15000, maximumAge: 300000 });
  });
})();
