/* ==========================================================================
   CHOVÁNÍ WEBU – přepínání stránek, fotky, filtr, detail kávy, kvíz
   ========================================================================== */
(() => {
  'use strict';

  const verze = new URL(document.currentScript.src).search;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const klid = matchMedia('(prefers-reduced-motion: reduce)');
  const cislo = n => String(Math.round(n * 10) / 10).replace('.', ',');

  /* Česká typografie: předložky a jednotky se neoddělí na konci řádku */
  function pevneMezery(root) {
    const texty = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (texty.nextNode()) {
      const t = texty.currentNode;
      if (t.parentElement.closest('script')) continue;
      const novy = t.data
        .replace(/(^|[\s(„])([ksvzouia]) (?=\S)/gi, '$1$2\u00a0')
        .replace(/( [ksvzouia]) (?=\S)/gi, '$1 ') /* dvě za sebou: „svěží a s bublinkami“ */
        .replace(/(\d) (?=(ml|mg|g|mm|cm|m|%|°C|s|barů)(?!\p{L}))/gu, '$1\u00a0');
      if (novy !== t.data) t.data = novy;
    }
  }

  /* ---------- Fotky -------------------------------------------------------
     Místo s data-photo="nazev" hned ukáže malou fotku images/male/nazev.webp.
     Ve větším místě ji potom vymění za plnou images/nazev.webp.
     Když malá chybí, zkusí plnou fotku jako .webp, .png a .jpg.
     Po výměně fotky v images je potřeba vyměnit i tu v images/male. */
  const mala = nazev => `images/male/${nazev}.webp`;

  function naplnFotku(misto) {
    const nazev = misto.dataset.photo;
    const zdroje = [mala(nazev), ...['webp', 'png', 'jpg'].map(p => `images/${nazev}.${p}`)];
    const img = new Image();
    let i = 0;
    img.alt = misto.dataset.alt || '';
    img.onerror = () => {
      if (++i < zdroje.length) { img.src = zdroje[i]; return; }
      misto.classList.remove('has-photo');
      misto.innerHTML = `<span class="photo__empty">Sem přijde fotka<b>${nazev}.webp</b></span>`;
    };
    img.onload = () => {
      misto.classList.add('has-photo', 'is-loaded');
      misto.dispatchEvent(new Event('fotka', { bubbles: true }));
      if (i || misto.clientWidth <= 480) return;
      i = 1;
      const plna = new Image();
      plna.src = zdroje[1];
      plna.decode().then(() => { img.src = plna.src; }, () => {});
    };
    img.src = zdroje[0];
    misto.replaceChildren(img);
  }

  /* Fotky se stahují, až když se k nim návštěvník blíží */
  const hlidac = new IntersectionObserver(zaznamy => zaznamy.forEach(z => {
    if (!z.isIntersecting) return;
    hlidac.unobserve(z.target);
    naplnFotku(z.target);
  }), { rootMargin: '1000px' });
  const naplnFotky = root => $$('[data-photo]', root).forEach(m =>
    'eager' in m.dataset ? naplnFotku(m) : hlidac.observe(m));

  /* ---------- Poměry ---------- */
  function procenta(casti) {
    const celkem = casti.reduce((s, c) => s + c.ml, 0);
    const presne = casti.map(c => c.ml / celkem * 100);
    const cele = presne.map(Math.floor);
    let zbyva = 100 - cele.reduce((a, b) => a + b, 0);
    presne.map((p, i) => [p - cele[i], i]).sort((a, b) => b[0] - a[0])
      .forEach(([, i]) => { if (zbyva-- > 0) cele[i]++; });
    return cele;
  }

  function pruh(kava) {
    return `<span class="ratio" aria-hidden="true">${kava.vrstvy.flat().map(c =>
      `<i style="flex-grow:${c.ml};background:${SUROVINY[c.s]}"></i>`).join('')}</span>`;
  }

  /* ---------- Úvod: kategorie a míchání mléka ---------- */
  $('#home-cats').innerHTML = KATEGORIE.map(k => `
    <li><a href="#/kavy?typ=${k.id}"><b>${k.nazev}</b><span>${k.popis}</span></a></li>`).join('');

  const STUPNE = [
    { od: 0,   id: 'espresso',   text: 'Zatím čistá káva, bez kapky mléka.' },
    { od: 5,   id: 'macchiato',  text: 'Jen skvrna pěny, která zjemní první doušek.' },
    { od: 25,  id: 'cortado',    text: 'Stejně kávy jako mléka. Kyselost se zaoblí.' },
    { od: 45,  id: 'flat-white', text: 'Dva díly mléka, káva má pořád hlavní slovo.' },
    { od: 80,  id: 'cappuccino', text: 'Vyvážené, s centimetrem husté pěny navrch.' },
    { od: 150, id: 'latte',      text: 'Mléko vede a káva zůstává v pozadí.' }
  ];
  const mix = $('#mix');

  function michej() {
    const ml = +mix.value;
    const st = STUPNE.filter(s => ml >= s.od).pop();
    const jmeno = $('#mix-name');
    if (jmeno.dataset.id !== st.id) {
      jmeno.dataset.id = st.id;
      jmeno.href = `#/kavy/${st.id}`;
      jmeno.textContent = KAVY.find(k => k.id === st.id).nazev;
      if (!klid.matches) jmeno.animate(
        [{ opacity: 0, transform: 'translateY(.25em)' }, { opacity: 1, transform: 'none' }],
        { duration: 350, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    $('#mix-note').textContent = st.text;
    $('#mix-out').textContent = `${ml} ml`;
    const bar = $('#mix-bar');
    bar.style.setProperty('--plno', (30 + ml) / 230);
    bar.style.setProperty('--mleko', `${Math.round(Math.sqrt(ml / 230) * 100)}%`);
    mix.style.setProperty('--p', `${ml / 2}%`);
  }
  mix.addEventListener('input', michej);
  michej();

  /* Body na kávovaru zvýrazní popis pod ním a naopak */
  const hero = $('.hero');
  const zvyrazni = cast => $$('[data-part]', hero).forEach(el =>
    el.classList.toggle('is-on', el.dataset.part === cast));
  $$('[data-part]', hero).forEach(el => {
    el.addEventListener('pointerenter', () => zvyrazni(el.dataset.part));
    el.addEventListener('focus', () => zvyrazni(el.dataset.part));
    el.addEventListener('click', () => zvyrazni(el.dataset.part));
  });

  /* ---------- Přehled káv ---------- */
  const grid = $('#grid');
  const hledani = $('#search');
  let typ = '';

  $('#chips').innerHTML = [{ id: '', nazev: 'Všechny' }, ...KATEGORIE, { id: 'oblibene', nazev: 'Oblíbené' }]
    .map(k => `<button type="button" data-typ="${k.id}">${k.nazev}</button>`).join('');

  const bezHacku = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const hledatelne = new Map(KAVY.map(k => [k.id,
    bezHacku([k.nazev, k.kratce, ...k.vrstvy.flat().map(c => c.n)].join(' '))]));

  const karta = k => `
    <li class="cup" data-id="${k.id}">
      ${oblibene.tlacitko(`kava:${k.id}`, k.nazev)}
      <a href="#/kavy/${k.id}">
        <div class="photo" data-photo="${k.id}"></div>
        ${pruh(k)}
        <h3>${k.nazev}</h3>
        <p>${k.kratce}</p>
      </a>
    </li>`;

  /* Karty se vytvoří jednou, filtr je potom jen schovává */
  grid.innerHTML = KATEGORIE.map(kat => `
    <section class="shelf" data-kat="${kat.id}">
      <h2>${kat.nazev}</h2>
      <ul>${KAVY.filter(k => k.kat === kat.id).map(karta).join('')}</ul>
    </section>`).join('') + `
    <div class="empty" hidden>
      <p></p>
      <button type="button" class="btn">Zobrazit všechny kávy</button>
    </div>`;

  function filtruj() {
    const dotaz = bezHacku(hledani.value.trim());
    let pocet = 0;
    $$('.shelf', grid).forEach(police => {
      let vPolici = 0;
      $$('.cup', police).forEach(el => {
        const ano = (!typ || typ === police.dataset.kat || (typ === 'oblibene' && oblibene.ma(`kava:${el.dataset.id}`))) && hledatelne.get(el.dataset.id).includes(dotaz);
        el.hidden = !ano;
        vPolici += ano;
      });
      police.hidden = !vPolici;
      pocet += vPolici;
    });
    $('.empty', grid).hidden = pocet > 0;
    $('.empty p', grid).textContent = typ === 'oblibene' && !dotaz
      ? 'Zatím tu nic není. Klepni u kávy na srdíčko a najdeš ji tady.' : 'Tomuhle hledání žádná káva neodpovídá.';
    $('#count').textContent = `Počet zobrazených káv: ${pocet}`;
    $$('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.typ === typ));
  }

  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.dataset.typ === typ) return;
    typ = b.dataset.typ;
    history.replaceState(null, '', typ ? `#/kavy?typ=${typ}` : '#/kavy');
    prolni(filtruj);
  });
  hledani.addEventListener('input', filtruj);
  $('.empty button', grid).addEventListener('click', () => {
    hledani.value = '';
    typ = '';
    history.replaceState(null, '', '#/kavy');
    filtruj();
    hledani.focus();
  });

  /* ---------- Detail kávy ---------- */
  const detail = $('[data-view="detail"]');
  let kava = null;
  let porce = 1;

  const mnozstvi = c => c.text || `${cislo(c.ml * porce)} ${c.jednotka || 'ml'}`;

  function vykresliDetail(k) {
    kava = k;
    porce = 1;
    const i = KAVY.indexOf(k);
    const pred = KAVY[(i - 1 + KAVY.length) % KAVY.length];
    const dalsi = KAVY[(i + 1) % KAVY.length];
    const proc = procenta(k.vrstvy.flat());
    let n = 0;

    detail.innerHTML = `
      <div class="wrap">
        <a class="back" href="#/kavy${typ ? `?typ=${typ}` : ''}" data-back>Zpět na kávy</a>
        <div class="anatomy">
          <div class="photo" data-photo="${k.id}" data-alt="${k.nazev}, jak má vypadat"></div>
          <svg class="leads" aria-hidden="true"></svg>
          <div class="anatomy__text">
            <h1>${k.nazev}</h1>
            <div class="portion">
              <span id="porce-text" aria-live="polite"></span>
              <span class="stepper">
                <button type="button" data-krok="-1" aria-label="Ubrat porci">−</button>
                <button type="button" data-krok="1" aria-label="Přidat porci">+</button>
              </span>
              ${oblibene.tlacitko(`kava:${k.id}`, k.nazev, 'Oblíbená')}
            </div>
            <div class="layers">${k.vrstvy.map(v => `
              <ul class="layer">${v.map(c => `
                <li><i style="background:${SUROVINY[c.s]}"></i><span>${c.n}</span><b data-cast="${n++}"></b></li>`).join('')}
              </ul>`).join('')}
            </div>
          </div>
        </div>

        <div class="proportion">
          <div class="proportion__num"><strong>${k.pomer}</strong><p>${k.pomerPopis}</p></div>
          <div class="proportion__bar">${k.vrstvy.flat().map((c, j) => `
            <div style="flex-grow:${c.ml}"><i style="background:${SUROVINY[c.s]}"></i></div>`).join('')}
          </div>
          <ul class="proportion__key">${k.vrstvy.flat().map((c, j) => `
            <li><i style="background:${SUROVINY[c.s]}"></i>${c.n} <b>${proc[j]} %</b></li>`).join('')}
          </ul>
        </div>

        <div class="about">
          <div class="prose"><h2>Jaká je</h2><p>${k.popis}</p>
            <dl>
              <div><dt>Podává se</dt><dd>${k.nadoba}</dd></div>
              <div><dt>Teplota</dt><dd>${k.teplota}</dd></div>
              <div><dt>Kofein</dt><dd>asi ${k.kofein} mg na porci</dd></div>
            </dl>
          </div>
          <div class="steps"><h2>Jak se připraví</h2><ol>${k.postup.map(p => `<li>${p}</li>`).join('')}</ol>
            ${k.vrstvy.flat().some(c => /espresso|ristretto/i.test(c.n)) ? '<a class="link" href="#/priprava">Jak udělat espresso krok za krokem</a>' : ''}</div>
        </div>

        <nav class="pager" aria-label="Další kávy">
          <a href="#/kavy/${pred.id}"><span>Předchozí</span>${pred.nazev}</a>
          <a href="#/kavy/${dalsi.id}"><span>Další</span>${dalsi.nazev}</a>
        </nav>
      </div>`;
    pevneMezery(detail);
    naplnFotku($('.photo', detail));
    prepocti();
    sledujCary.disconnect();
    sledujCary.observe($('.anatomy', detail));
  }

  function prepocti() {
    const casti = kava.vrstvy.flat();
    $$('[data-cast]', detail).forEach(el => { el.textContent = mnozstvi(casti[el.dataset.cast]); });
    $('#porce-text').textContent = porce === 1 ? 'Na jednu porci' : `Na ${porce} porce`;
    $('[data-krok="-1"]', detail).disabled = porce === 1;
    $('[data-krok="1"]', detail).disabled = porce === 4;
  }

  detail.addEventListener('click', e => {
    const b = e.target.closest('[data-krok]');
    if (!b) return;
    porce = Math.min(4, Math.max(1, porce + Number(b.dataset.krok)));
    prepocti();
  });

  /* Čáry od surovin k místu na fotce. Kreslí se jen na širokém displeji
     a až ve chvíli, kdy fotka opravdu existuje. */
  function kresliCary() {
    const box = $('.anatomy', detail);
    const svg = box && $('.leads', box);
    if (!svg) return;
    const img = $('.photo img', box);
    if (!img || !img.naturalWidth || getComputedStyle(svg).display === 'none') { svg.innerHTML = ''; return; }

    const o = box.getBoundingClientRect();
    const f = img.getBoundingClientRect();
    /* skutečný obdélník fotky uvnitř object-fit: contain */
    const m = Math.min(f.width / img.naturalWidth, f.height / img.naturalHeight);
    const sirka = img.naturalWidth * m, vyska = img.naturalHeight * m;
    const fx = f.left - o.left + (f.width - sirka) / 2;
    const fy = f.bottom - o.top - vyska;

    const celkem = kava.vrstvy.flat().reduce((s, c) => s + c.ml, 0);
    let nad = 0;
    svg.classList.toggle('is-drawn', svg.childElementCount > 0); /* animace jen poprvé */
    svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
    svg.innerHTML = $$('.layer', box).map((el, i) => {
      const vrstva = kava.vrstvy[i];
      const objem = vrstva.reduce((s, c) => s + c.ml, 0);
      const stred = (nad + objem / 2) / celkem;
      nad += objem;
      const y = vrstva[0].y ?? 27 + stred * 57;
      const px = fx + sirka * (vrstva[0].x ?? 60) / 100, py = fy + vyska * y / 100;

      const r = $$('li', el).map(li => li.offsetTop + li.offsetHeight / 2);
      const x = el.offsetLeft - 14;
      const stredRadku = (r[0] + r[r.length - 1]) / 2;
      const svorka = r.length > 1 ? `M${x} ${r[0]}h-14V${r[r.length - 1]}h14` : '';
      const start = r.length > 1 ? x - 14 : x;
      return `<path pathLength="1" d="${svorka}M${start} ${stredRadku}H${start - 36}L${px} ${py}"/><circle cx="${px}" cy="${py}" r="5"/>`;
    }).join('');
  }
  const sledujCary = new ResizeObserver(kresliCary);
  detail.addEventListener('fotka', kresliCary);
  document.fonts?.ready.then(kresliCary);

  /* ---------- Kvíz ---------- */
  const kviz = $('#quiz');
  let otazka = 0, body = 0;

  function vykresliKviz(fokus) {
    if (otazka >= KVIZ.length) {
      const slovo = body >= 7 ? 'Tebe by v kavárně zaměstnali.' : body >= 4 ? 'Solidní základ, zbytek doženeš u šálku.' : 'Nevadí, teď už to víš.';
      kviz.innerHTML = `<p class="quiz__n">Hotovo</p>
        <h2 tabindex="-1">${body} z ${KVIZ.length} správně</h2><p class="quiz__why">${slovo}</p>
        <div class="quiz__btns"><button type="button" class="btn" data-znovu>Zkusit znovu</button></div>`;
    } else {
      kviz.innerHTML = `<p class="quiz__n">Otázka ${otazka + 1} z ${KVIZ.length}</p>
        <h2 tabindex="-1">${KVIZ[otazka].v}</h2>
        <div class="quiz__btns">
          <button type="button" class="btn" data-odpoved="1">Pravda</button>
          <button type="button" class="btn" data-odpoved="0">Mýtus</button>
        </div><div class="quiz__res" aria-live="polite"></div>`;
    }
    pevneMezery(kviz);
    if (fokus) $('h2', kviz).focus({ preventScroll: true });
  }

  kviz.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('znovu' in b.dataset) { otazka = body = 0; return vykresliKviz(true); }
    if ('dalsi' in b.dataset) { otazka++; return vykresliKviz(true); }
    const q = KVIZ[otazka];
    const spravne = (b.dataset.odpoved === '1') === q.pravda;
    body += spravne;
    $$('[data-odpoved]', kviz).forEach(x => {
      x.disabled = true;
      x.classList.toggle('is-right', (x.dataset.odpoved === '1') === q.pravda);
    });
    $('.quiz__res', kviz).innerHTML = `<p class="quiz__why"><b>${spravne ? 'Správně.' : `Vedle, je to ${q.pravda ? 'pravda' : 'mýtus'}.`}</b> ${q.proc}</p>
      <button type="button" class="link" data-dalsi>${otazka + 1 < KVIZ.length ? 'Další otázka' : 'Zobrazit výsledek'}</button>`;
    pevneMezery(kviz);
    $('[data-dalsi]', kviz).focus({ preventScroll: true });
  });
  vykresliKviz();

  /* ---------- Kolik kofeinu ---------- */
  const vyber = $('#caf-sel');
  vyber.innerHTML = KAVY.map(k => `<option value="${k.id}"${k.id === 'cappuccino' ? ' selected' : ''}>${k.nazev}</option>`).join('');
  const spocti = () => {
    const k = KAVY.find(x => x.id === vyber.value);
    const n = Math.floor(400 / k.kofein);
    $('#caf-n').textContent = n;
    $('#caf-t').textContent = `${n < 5 ? 'porce' : 'porcí'} za den, každá má asi ${k.kofein} mg`;
  };
  vyber.addEventListener('change', spocti);
  spocti();

  /* ---------- Přepínání stránek ---------- */
  const TITULKY = {
    uvod: 'Crema – co je ve tvém šálku', 'o-kave': 'O kávě – Crema',
    kavy: 'Kávy – Crema', priprava: 'Příprava espressa – Crema', kavarny: 'Kavárny poblízku – Crema', zajimavosti: 'Zajímavosti – Crema'
  };
  const pozice = new Map();
  let aktualni = null;
  let pozadovanNahoru = false;

  function prolni(zmena) {
    if (!document.startViewTransition || klid.matches) { zmena(); return Promise.resolve(); }
    const t = document.startViewTransition(zmena);
    t.ready.catch(() => {});
    return t.finished.catch(() => {});
  }

  function cesta() {
    const [cast, dotaz = ''] = location.hash.replace(/^#\/?/, '').split('?');
    const [stranka, id] = cast.split('/');
    if (stranka === 'kavy' && id) {
      const k = KAVY.find(x => x.id === id);
      return k ? { view: 'detail', klic: id, kava: k } : { view: 'kavy', klic: 'kavy', typ: '' };
    }
    if (stranka === 'kavy') {
      const t = new URLSearchParams(dotaz).get('typ') || '';
      return { view: 'kavy', klic: 'kavy', typ: t === 'oblibene' || KATEGORIE.some(k => k.id === t) ? t : '' };
    }
    const view = stranka in TITULKY ? stranka : 'uvod';
    return { view, klic: view };
  }

  function ukaz() {
    const c = cesta();
    const prvni = !aktualni;
    const z = aktualni;
    const nahoru = pozadovanNahoru;
    pozadovanNahoru = false;

    /* Sklenice „přeletí“ z přehledu do detailu a zpátky */
    const kartaFotka = id => $(`.cup[data-id="${id}"] .photo`, grid);
    let letici = null;
    if (z?.view === 'kavy' && c.view === 'detail') letici = kartaFotka(c.klic);
    if (letici) letici.style.viewTransitionName = 'salek';

    const zmena = () => {
      if (letici) letici.style.viewTransitionName = '';
      if (c.view === 'kavy') { typ = c.typ; filtruj(); }
      if (c.view === 'detail') vykresliDetail(c.kava);
      $$('.view').forEach(v => { v.hidden = v.dataset.view !== c.view; });
      $$('[data-nav]').forEach(a => {
        const tady = a.dataset.nav === (c.view === 'detail' ? 'kavy' : c.view);
        tady ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
      });
      document.title = c.kava ? `${c.kava.nazev} – Crema` : TITULKY[c.view];
      scrollTo({ top: nahoru ? 0 : pozice.get(c.klic) || 0, behavior: 'instant' });
      if (z?.view === 'detail' && c.view === 'kavy') {
        letici = kartaFotka(z.klic);
        if (letici) letici.style.viewTransitionName = 'salek';
      }
      if (!prvni) $('#obsah').focus({ preventScroll: true });
      aktualni = c;
    };

    if (prvni) return zmena();
    prolni(zmena).then(() => { if (letici) letici.style.viewTransitionName = ''; });
  }

  history.scrollRestoration = 'manual';
  addEventListener('scroll', () => { if (aktualni) pozice.set(aktualni.klic, scrollY); }, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    if (a.classList.contains('skip')) { e.preventDefault(); $('#obsah').focus(); return; }
    if (a.getAttribute('href') === location.hash) scrollTo({ top: 0, behavior: klid.matches ? 'auto' : 'smooth' });
    else if (!e.ctrlKey && !e.metaKey && !e.shiftKey) pozadovanNahoru = !('back' in a.dataset);
  });
  addEventListener('hashchange', ukaz);

  pevneMezery(document.body);
  naplnFotky(document);
  ukaz();

  /* Až je úvod hotový, potichu se připraví malé fotky pro ostatní záložky */
  const predem = [];
  addEventListener('load', () => setTimeout(() => {
    if (navigator.connection?.saveData) return;
    new Set($$('[data-photo]').map(m => m.dataset.photo)).forEach(nazev => {
      const img = new Image();
      img.fetchPriority = 'low';
      img.src = mala(nazev);
      predem.push(img);
    });
    if ('serviceWorker' in navigator) ulozWeb().catch(() => {}); /* bez uložení web funguje dál, jen ne offline */
  }, 300));

  /* Uloží web do zařízení, aby šel otevřít i bez internetu. Zbytek řeší sw.js. */
  async function ulozWeb() {
    await navigator.serviceWorker.register('sw.js');
    const pisma = $('link[rel="stylesheet"][href*="googleapis"]').href;
    const sklad = await caches.open('crema');
    const soubory = [
      ...$$('script[src^="js/"]').map(s => s.src), $('link[href*="style.css"]').href, pisma,
      `js/kavarny-data.js${verze}`, 'images/ikona-48.png',
      ...$$('[data-photo]').map(m => mala(m.dataset.photo)),
      ...(await (await fetch(pisma)).text()).match(/https:\/\/fonts\.gstatic\.com\/[^)"']+/g)
    ];
    await Promise.all([...new Set(soubory)].map(async u => {
      if (!await sklad.match(u, { ignoreVary: true })) await sklad.add(u);
    }));
    /* stránka se uloží až po souborech a jen ve stejné verzi, jinak by se offline rozbila */
    const stranka = await fetch('./');
    if (!stranka.ok || !(await stranka.clone().text()).includes(`app.js${verze}"`)) return;
    await sklad.put('./', stranka);
    for (const p of await sklad.keys()) {
      const v = new URL(p.url).search;
      if (v.startsWith('?v=') && v !== verze) await sklad.delete(p);
    }
  }
})();
