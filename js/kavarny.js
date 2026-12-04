/* ==========================================================================
   ZÁLOŽKA KAVÁRNY – vlastní mapa a seznam nejbližších kaváren
   Data jsou v kavarny-data.js, obnoví je nastroje/kavarny.mjs.
   ========================================================================== */

/* tyden: sedm dní od pondělí oddělených |, např. "08:00-12:00,13:00-17:00||…"
   shortcut: svátky se neřeší a čas se bere ze zařízení, pro návštěvníky v Česku to stačí */
function otevreno(tyden, ted) {
  const dny = tyden.split('|');
  const dnes = (ted.getDay() + 6) % 7;
  const min = t => t.slice(0, 2) * 60 + +t.slice(3);
  const hodina = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
  const useky = den => dny[den] ? dny[den].split(',').map(u => {
    const [a, b] = u.split('-').map(min);
    return [a, b <= a ? b + 1440 : b];
  }) : [];
  const nyni = ted.getHours() * 60 + ted.getMinutes();
  const v = m => `${[2, 3, 4, 12, 13, 14, 20, 21, 22, 23].includes(Math.floor(m / 60) % 24) ? 've' : 'v'} ${hodina(m)}`;

  if (dny.every(d => d === '00:00-24:00')) return { ano: true, text: 'Otevřeno nonstop' };
  for (const [den, posun] of [[dnes, 0], [(dnes + 6) % 7, 1440]]) {
    const u = useky(den).find(([a, b]) => nyni + posun >= a && nyni + posun < b);
    if (u) return { ano: true, text: `Otevřeno do ${hodina(u[1])}` };
  }
  const dalsi = useky(dnes).find(([a]) => a > nyni);
  if (dalsi) return { ano: false, text: `Zavřeno, otevírá ${v(dalsi[0])}` };
  for (let i = 1; i <= 7; i++) {
    const u = useky((dnes + i) % 7)[0];
    const kdy = ['v pondělí', 'v úterý', 've středu', 've čtvrtek', 'v pátek', 'v sobotu', 'v neděli'][(dnes + i) % 7];
    if (u) return { ano: false, text: `Zavřeno, otevírá ${i === 1 ? 'zítra' : kdy} ${v(u[0])}` };
  }
}

/* ---------- Mapa a seznam ---------- */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stav = $('cafe-status'), kolem = $('cafe-near'), seznam = $('cafe-list'), dalsi = $('cafe-more');
  const verze = document.currentScript.src.split('?')[1] || '';
  const KNIHOVNA = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl';
  const DNY = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
  const PO = 10;

  let mapa = null, bublina = null, ja = null, serazene = [], naMape = [], kolik = PO, priprava = null;

  const text = s => s.replace(/[&<>"']/g, z => `&#${z.charCodeAt(0)};`);
  const pridej = (tag, vlastnosti) => new Promise((ok, chyba) => {
    document.head.append(Object.assign(document.createElement(tag), vlastnosti, { onload: ok, onerror: chyba }));
  });

  function vzdalenost([, lng, lat], [x, y]) {
    const r = Math.PI / 180;
    return 6371 * Math.hypot((lng - x) * r * Math.cos((lat + y) / 2 * r), (lat - y) * r);
  }
  const km = d => d < 1 ? `${Math.max(10, Math.round(d * 100) * 10)} m` : `${d.toFixed(1).replace('.', ',')} km`;

  function karta(k, i, vMape) {
    const [nazev, lng, lat, tyden, adresa, web, tel, cislo] = k;
    const o = tyden && otevreno(tyden, new Date());
    const hledej = encodeURIComponent(`${nazev} ${adresa.split(', ').pop()}`.trim());
    return `
      <div class="cafe__head"><h3>${vMape ? text(nazev) : `<button type="button" data-kavarna="${i}">${text(nazev)}</button>`}</h3>${oblibene.tlacitko(`kavarna:${cislo}`, text(nazev))}</div>
      <p class="cafe__where">${[ja && km(vzdalenost(k, ja)), text(adresa)].filter(Boolean).join(' · ')}</p>
      ${o ? `<details><summary class="${o.ano ? 'is-open' : ''}">${o.text}</summary>
        <dl>${tyden.split('|').map((d, j) => `<div><dt>${DNY[j]}</dt><dd>${d.replace(/-/g, '–').replace(/,/g, ', ') || 'zavřeno'}</dd></div>`).join('')}</dl></details>`
        : '<p class="cafe__where">Otevírací dobu neznáme</p>'}
      <p class="cafe__links">
        ${web ? `<a href="${text(web)}" target="_blank" rel="noopener">Web</a>` : ''}
        ${tel ? `<a href="tel:${tel.replace(/ /g, '')}">Zavolat</a>` : ''}
        <a href="https://mapy.com/fnc/v1/search?query=${hledej}&center=${lng},${lat}&zoom=17" target="_blank" rel="noopener">Mapy.com</a>
      </p>`;
  }

  function vypis() {
    seznam.innerHTML = serazene.slice(0, kolik).map(i => `<li>${karta(KAVARNY[i], i)}</li>`).join('');
    dalsi.hidden = kolik >= serazene.length;
  }

  function ukaz(indexy, popis, body) {
    serazene = indexy;
    kolik = PO;
    naMape = body;
    stav.textContent = popis;
    vypis();
    priblizMapu();
  }

  function priblizMapu() {
    if (!mapa) return;
    bublina?.remove();
    if (ja) mapa.getSource('ja').setData({ type: 'Point', coordinates: ja });
    if (!naMape.length) return;
    const meze = new maplibregl.LngLatBounds(naMape[0], naMape[0]);
    naMape.forEach(b => meze.extend(b));
    mapa.fitBounds(meze, { padding: 50, maxZoom: 16 });
  }

  const souradnice = i => KAVARNY[i].slice(1, 3);
  const jeOblibena = k => oblibene.ma(`kavarna:${k[7]}`);

  /* Seřadí kavárny od zadaného místa a přiblíží na ně mapu */
  function ukazOkoli(stred, popis) {
    ja = stred;
    const d = KAVARNY.map(k => vzdalenost(k, stred));
    const blizko = d.map((_, i) => i).filter(i => d[i] < 30).sort((a, b) => d[a] - d[b]).slice(0, 100);
    ukaz(blizko, blizko.length ? popis : 'Do 30 km odsud žádnou kavárnu neznáme. Mapa je jen pro Česko.',
      blizko.length ? [stred, ...blizko.slice(0, 5).map(souradnice)] : []);
  }

  function ukazOblibene() {
    const moje = KAVARNY.map((_, i) => i).filter(i => jeOblibena(KAVARNY[i])).sort((a, b) => ja
      ? vzdalenost(KAVARNY[a], ja) - vzdalenost(KAVARNY[b], ja)
      : KAVARNY[a][0].localeCompare(KAVARNY[b][0], 'cs'));
    if (moje.length) ukaz(moje, 'Tvoje oblíbené kavárny', moje.map(souradnice));
    else stav.textContent = 'Zatím nemáš žádnou oblíbenou kavárnu. Klepni u některé na srdíčko.';
  }

  function vyber(i) {
    if (!mapa) return;
    const k = KAVARNY[i];
    bublina?.remove();
    bublina = new maplibregl.Popup({ offset: 18, maxWidth: '290px' })
      .setLngLat(k.slice(1, 3)).setHTML(`<div class="cafe">${karta(k, i, true)}</div>`).addTo(mapa);
    mapa.flyTo({ center: k.slice(1, 3), zoom: Math.max(mapa.getZoom(), 15.5), offset: [0, 145] }); /* místo pro rozbalenou otevírací dobu */
  }

  /* Volný mapový podklad OpenFreeMap přebarvený do barev webu */
  function obarvi(styl) {
    const barvy = [
      [/^background/, '#f5eadf'], [/^(water|waterway)/, '#c6d5c8'], [/park|wood/, '#dde3d0'], [/residential/, '#f1e3d5'],
      [/building/, '#e8d8c7'], [/casing/, '#dcc6b1'], [/highway_path|rail/, '#dccab8'], [/highway|tunnel|road|aeroway/, '#fffaf5'], [/boundary/, '#b59a84']
    ];
    styl.layers = styl.layers.filter(l => !/shield|airport|ne2/.test(l.id));
    styl.layers.forEach(l => {
      l.paint ??= {};
      if (l.type === 'symbol') {
        Object.assign(l.paint, { 'text-color': /water/.test(l.id) ? '#4f7059' : '#674c3a', 'text-halo-color': '#f8efe8', 'text-halo-width': 1.4 });
        l.layout['text-field'] = ['coalesce', ['get', 'name:cs'], ['get', 'name']];
        return;
      }
      const barva = barvy.find(([re]) => re.test(l.id))?.[1];
      if (barva) l.paint[`${l.type}-color`] = barva;
    });
    return styl;
  }

  async function postavMapu() {
    await Promise.all([
      pridej('link', { rel: 'stylesheet', href: `${KNIHOVNA}.css`, integrity: 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK', crossOrigin: 'anonymous' }),
      pridej('script', { src: `${KNIHOVNA}.js`, integrity: 'sha384-nXMl9YiLoSG5KBPTFgvxVuIqQQcqIvo0bFrvoEaGJC6r7IibIzF1S36Zbf/sKBtL', crossOrigin: 'anonymous' })
    ]);
    const odpoved = await fetch('https://tiles.openfreemap.org/styles/positron');
    if (!odpoved.ok) throw new Error('styl mapy');
    const m = new maplibregl.Map({
      container: 'cafe-map', style: obarvi(await odpoved.json()),
      bounds: [[12.1, 48.55], [18.9, 51.06]], minZoom: 5, dragRotate: false, pitchWithRotate: false,
      cooperativeGestures: matchMedia('(hover: hover)').matches, /* kolečko myši dál posouvá stránku */
      locale: {
        'NavigationControl.ZoomIn': 'Přiblížit', 'NavigationControl.ZoomOut': 'Oddálit', 'Popup.Close': 'Zavřít', 'Map.Title': 'Mapa kaváren',
        'AttributionControl.ToggleAttribution': 'Zdroj mapy',
        'CooperativeGesturesHandler.WindowsHelpText': 'Pro přiblížení drž Ctrl a otáčej kolečkem',
        'CooperativeGesturesHandler.MacHelpText': 'Pro přiblížení drž ⌘ a posouvej'
      }
    });
    m.touchZoomRotate.disableRotation();
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }));
    await new Promise(ok => m.once('load', ok));

    /* špendlíky: zelený s hrníčkem, oblíbený světlý se srdíčkem */
    const spendlik = async (nazev, pozadi, okraj, kresba) => {
      const ikona = new Image(60, 60);
      ikona.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13.5" fill="${pozadi}" stroke="${okraj}" stroke-width="2"/>${kresba}</svg>`)}`;
      await ikona.decode();
      m.addImage(nazev, ikona, { pixelRatio: 2 });
    };
    await spendlik('hrnek', '#17402a', '#f8efe8', '<path d="M9 11.5h10v4.5a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z" fill="#f8efe8"/><path d="M19 12.7h1a1.9 1.9 0 0 1 0 3.8h-1" fill="none" stroke="#f8efe8" stroke-width="1.4"/>');
    await spendlik('srdce', '#f8efe8', '#17402a', '<path transform="translate(6 6) scale(.75)" d="M12 20.5C5 15.6 3 12.3 3 8.900A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.900c0 3.400-2 6.700-9 11.600z" fill="#17402a"/>');

    const body = ktere => ({ type: 'FeatureCollection', features: KAVARNY.flatMap((k, i) => ktere(k)
      ? [{ type: 'Feature', properties: { i, nazev: k[0] }, geometry: { type: 'Point', coordinates: k.slice(1, 3) } }] : []) });
    m.addSource('kavarny', {
      type: 'geojson', cluster: true, clusterRadius: 46, clusterMaxZoom: 14,
      data: body(() => true)
    });
    m.addSource('ja', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    /* oblíbené jsou zvlášť, aby se neschovaly do shluků */
    m.addSource('oblibene', { type: 'geojson', data: body(jeOblibena) });
    document.addEventListener('oblibene', () => m.getSource('oblibene').setData(body(jeOblibena)));
    const pismo = ['Noto Sans Bold'];
    m.addLayer({ id: 'shluky', type: 'circle', source: 'kavarny', filter: ['has', 'point_count'],
      paint: { 'circle-color': '#17402a', 'circle-stroke-color': '#f8efe8', 'circle-stroke-width': 2, 'circle-radius': ['step', ['get', 'point_count'], 15, 10, 19, 100, 25] } });
    m.addLayer({ id: 'pocty', type: 'symbol', source: 'kavarny', filter: ['has', 'point_count'],
      layout: { 'text-field': ['get', 'point_count'], 'text-font': pismo, 'text-size': 13, 'text-allow-overlap': true }, paint: { 'text-color': '#f8efe8' } });
    m.addLayer({ id: 'kavarny', type: 'symbol', source: 'kavarny', filter: ['!', ['has', 'point_count']],
      layout: { 'icon-image': 'hrnek', 'icon-allow-overlap': true, 'text-field': ['step', ['zoom'], '', 14, ['get', 'nazev']], 'text-font': pismo, 'text-size': 12, 'text-anchor': 'top', 'text-offset': [0, 1.3], 'text-max-width': 9, 'text-optional': true },
      paint: { 'text-color': '#17402a', 'text-halo-color': '#f8efe8', 'text-halo-width': 1.6 } });
    m.addLayer({ id: 'oblibene', type: 'symbol', source: 'oblibene',
      layout: { 'icon-image': 'srdce', 'icon-allow-overlap': true, 'text-field': ['step', ['zoom'], '', 10, ['get', 'nazev']], 'text-font': pismo, 'text-size': 12, 'text-anchor': 'top', 'text-offset': [0, 1.3], 'text-max-width': 9, 'text-optional': true },
      paint: { 'text-color': '#17402a', 'text-halo-color': '#f8efe8', 'text-halo-width': 1.6 } });
    m.addLayer({ id: 'ja', type: 'circle', source: 'ja',
      paint: { 'circle-color': '#b37f4c', 'circle-radius': 8, 'circle-stroke-color': '#fffaf5', 'circle-stroke-width': 3 } });

    m.on('click', async e => {
      const f = m.queryRenderedFeatures(e.point, { layers: ['oblibene', 'kavarny', 'shluky'] })[0];
      if (!f) return;
      if (f.layer.id !== 'shluky') return vyber(f.properties.i);
      m.easeTo({ center: f.geometry.coordinates, zoom: await m.getSource('kavarny').getClusterExpansionZoom(f.properties.cluster_id) + .3 });
    });
    ['oblibene', 'kavarny', 'shluky'].forEach(v => {
      m.on('mouseenter', v, () => { m.getCanvas().style.cursor = 'pointer'; });
      m.on('mouseleave', v, () => { m.getCanvas().style.cursor = ''; });
    });
    mapa = m;
  }

  function spustMapu() {
    $('cafe-map').replaceChildren();
    postavMapu().then(priblizMapu).catch(() => {
      $('cafe-map').innerHTML = '<p>Mapu se nepodařilo načíst. Zkontroluj internet, seznam kaváren funguje i bez ní.</p>';
      addEventListener('online', spustMapu, { once: true }); /* aplikace na ploše nemá tlačítko pro obnovení */
    });
  }

  /* Data i mapa se stahují, až když někdo záložku otevře. Když mapa nejde, seznam funguje dál. */
  function pripravit() {
    return priprava ??= pridej('script', { src: `js/kavarny-data.js?${verze}` }).then(() => {
      $('cafe-date').textContent = KAVARNY_DATUM;
      spustMapu();
    }).catch(e => { priprava = null; throw e; });
  }
  const otevriZalozku = () => {
    if (location.hash.startsWith('#/kavarny')) pripravit().catch(() => { stav.textContent = 'Kavárny se nepodařilo načíst. Zkus stránku obnovit.'; });
  };
  addEventListener('hashchange', otevriZalozku);
  otevriZalozku();

  $('cafe-form').addEventListener('submit', async e => {
    e.preventDefault();
    const misto = $('cafe-place').value.trim();
    if (!misto) return;
    stav.textContent = 'Hledám…';
    try {
      await pripravit();
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=cz&accept-language=cs&q=${encodeURIComponent(misto)}`);
      if (!r.ok) throw new Error('hledání');
      const [nalez] = await r.json();
      if (!nalez) { stav.textContent = `Místo „${misto}“ jsme nenašli. Zkus ho napsat jinak.`; return; }
      ukazOkoli([+nalez.lon, +nalez.lat], `Nejblíž místu ${nalez.name || misto}`);
    } catch { stav.textContent = 'Hledání teď nefunguje. Zkontroluj internet a zkus to znovu.'; }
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
      pripravit().then(() => ukazOkoli([coords.longitude, coords.latitude], 'Nejblíž k tobě'))
        .catch(() => { stav.textContent = 'Kavárny se nepodařilo načíst. Zkus stránku obnovit.'; });
    }, chyba, { timeout: 15000, maximumAge: 300000 });
  });

  $('cafe-fav').addEventListener('click', () => pripravit().then(ukazOblibene)
    .catch(() => { stav.textContent = 'Kavárny se nepodařilo načíst. Zkus stránku obnovit.'; }));

  dalsi.addEventListener('click', () => { kolik += PO; vypis(); });
  seznam.addEventListener('click', e => {
    const b = e.target.closest('[data-kavarna]');
    if (!b) return;
    vyber(+b.dataset.kavarna);
    $('cafe-map').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });
})();
