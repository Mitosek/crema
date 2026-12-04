/* ==========================================================================
   ZÁLOŽKA PŘÍPRAVA – obsah a chování
   Načítá se před app.js, který pak do připravených míst doplní fotky.
   ========================================================================== */

/* x, y: kde na fotce leží bod, v procentech. pomer: šířka / výška fotky. */
const NACINI = [
  {
    id: 'paka', nazev: 'Páka', pomer: '1536 / 1024',
    popis: 'Drží kávu a zamyká se do hlavy stroje. Nech ji v něm i při nahřívání, studený kov by espresso ochladil.',
    casti: [
      { n: 'Sítko', t: 'Dvojité pojme obvykle 16 až 20 g kávy. Musí být suché a čisté.', x: 74.9, y: 25.9 },
      { n: 'Zámky', t: 'Dva výstupky, kterými páku otočením utáhneš ve stroji.', x: 94.9, y: 23.4 },
      { n: 'Výlevka', t: 'Rozdělí espresso na dva proudy, tedy třeba do dvou šálků.', x: 67.2, y: 58.6 },
      { n: 'Rukojeť', t: 'Po zamčení míří zhruba kolmo od stroje.', x: 31.2, y: 68.4 }
    ]
  },
  {
    id: 'mlynek', nazev: 'Mlýnek', pomer: '702 / 1458',
    popis: 'Na chuť má větší vliv než samotný kávovar. Mel těsně před přípravou, namletá káva ztrácí vůni během minut.',
    casti: [
      { n: 'Zásobník', t: 'Nasyp jen tolik zrn, kolik spotřebuješ za pár dní.', x: 49.4, y: 21.6 },
      { n: 'Kroužek hrubosti', t: 'Otáčej po malých krocích, i dílek je v šálku poznat.', x: 49.4, y: 35.7 },
      { n: 'Výsypka', t: 'Tudy padá namletá káva přímo do sítka.', x: 35.9, y: 57.3 },
      { n: 'Vidlice', t: 'Opřeš o ni páku a máš volné ruce.', x: 40.9, y: 70.3 }
    ]
  },
  {
    id: 'vaha', nazev: 'Váha', pomer: '1280 / 839',
    popis: 'Nejlevnější způsob, jak mít pokaždé stejně dobrou kávu. Odměrka se snadno splete o dva gramy, a to už poznáš.',
    casti: [
      { n: 'Deska', t: 'Před vážením polož misku nebo šálek a váhu vynuluj.', x: 49.6, y: 31 },
      { n: 'Displej', t: 'Hledej váhu, která ukazuje desetiny gramu.', x: 41.4, y: 74.5 }
    ]
  },
  {
    id: 'pechovadlo', nazev: 'Pěchovadlo', pomer: '692 / 1342',
    popis: 'Stlačí kávu do rovného kotouče, aby voda protékala všude stejně. Říká se mu i tamper.',
    casti: [
      { n: 'Rukojeť', t: 'Má sedět v dlani, zápěstí drž rovně nad pákou.', x: 50.1, y: 18.1 },
      { n: 'Základna', t: 'Musí odpovídat sítku. Nejběžnější je 58 mm, domácí stroje mívají i 51 nebo 54 mm.', x: 50.1, y: 85.2 }
    ]
  },
  {
    id: 'konvicka', nazev: 'Konvička', pomer: '1137 / 1174',
    popis: 'Potřebuješ ji jen na mléčné kávy. Na jednu porci stačí objem 350 ml.',
    casti: [
      { n: 'Hubička', t: 'Čím je špičatější, tím přesněji s ní nakreslíš vzor.', x: 3.6, y: 23.8 },
      { n: 'Mléko', t: 'Studené nalévej nejvýš pod začátek hubičky, při šlehání přibude.', x: 43.2, y: 22.7 },
      { n: 'Ouško', t: 'Teplotu hlídej druhou rukou na stěně konvičky.', x: 96.4, y: 27 }
    ]
  }
];

const PORUCHY = [
  { id: 'kysela', n: 'Je kyselá', proc: 'Voda si z kávy vzala málo, espresso je nedotažené.',
    rady: ['Umel o dílek jemněji.', 'Nech protéct o pár gramů víc, třeba 40 místo 36.', 'Zkontroluj, že je stroj i páka opravdu nahřátá.'] },
  { id: 'horka', n: 'Je hořká', proc: 'Voda si z kávy vzala moc, espresso je přetažené.',
    rady: ['Umel o dílek hruběji.', 'Zastav extrakci dřív, třeba na 32 g.', 'Zkus světlejší pražení, tmavé je hořké samo o sobě.'] },
  { id: 'rychle', n: 'Teče moc rychle', proc: 'Káva klade vodě malý odpor.',
    rady: ['Umel jemněji, to pomůže skoro vždycky.', 'Zvaž dávku, možná je v sítku méně než 18 g.', 'Podívej se na datum pražení. Několik měsíců stará káva teče rychle i při jemném mletí.'] },
  { id: 'pomalu', n: 'Teče moc pomalu', proc: 'Voda se přes kávu nemůže protlačit.',
    rady: ['Umel hruběji.', 'Uber půl gramu až gram kávy.', 'Vyčisti sítko, dírky se časem zanesou.'] },
  { id: 'strika', n: 'Stříká do stran', proc: 'V kávě vznikla prasklina a voda teče jen tudy. Říká se tomu channeling.',
    rady: ['Před pěchováním rozbij hrudky a kávu urovnej.', 'Pěchuj rovně, ne našikmo.', 'Po upěchování už do páky neklepej.'] },
  { id: 'crema', n: 'Nemá cremu', proc: 'V zrnech už není dost oxidu uhličitého.',
    rady: ['Kup kávu s datem pražení a spotřebuj ji zhruba do dvou měsíců.', 'Mel až těsně před přípravou.', 'Zkus směs s robustou, ta dělá cremu nejhustší.'] }
];

(() => {
  'use strict';
  const view = document.querySelector('[data-view="priprava"]');
  const $ = s => view.querySelector(s);
  const $$ = s => [...view.querySelectorAll(s)];

  /* Přepínač: tlačítka v jednom prvku, panely v druhém, vidět je vždy jeden */
  function prepinac(tlacitka, panely) {
    const vyber = id => {
      [...tlacitka.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
      [...panely.children].forEach(p => { p.hidden = p.dataset.id !== id; });
    };
    tlacitka.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) vyber(b.dataset.id);
    });
    vyber(tlacitka.firstElementChild.dataset.id);
    return vyber;
  }
  const tlacitko = p => `<button type="button" data-id="${p.id}">${p.nazev || p.n}</button>`;

  /* ---------- Součástky ---------- */
  $('#tools-tabs').innerHTML = NACINI.map(tlacitko).join('');
  $('#tools').innerHTML = NACINI.map(v => `
    <div class="tool" data-id="${v.id}">
      <div class="tool__stage">
        <div class="tool__fig" style="--pomer:${v.pomer}">
          <div class="photo" data-photo="${v.id}" data-alt="${v.nazev}"></div>
          ${v.casti.map((c, i) => `<button type="button" class="dot" style="--x:${c.x}%;--y:${c.y}%" data-i="${i}" aria-label="${c.n}"></button>`).join('')}
        </div>
      </div>
      <div class="tool__text">
        <h3>${v.nazev}</h3>
        <p>${v.popis}</p>
        <ul>${v.casti.map((c, i) => `<li data-i="${i}"><b>${c.n}</b>${c.t}</li>`).join('')}</ul>
      </div>
    </div>`).join('');
  prepinac($('#tools-tabs'), $('#tools'));

  $$('.tool').forEach(tool => {
    const prvky = [...tool.querySelectorAll('[data-i]')];
    const zvyrazni = e => prvky.forEach(p => p.classList.toggle('is-on', p.dataset.i === e.currentTarget.dataset.i));
    prvky.forEach(p => ['pointerenter', 'focus', 'click'].forEach(u => p.addEventListener(u, zvyrazni)));
  });

  /* ---------- Kroky: obraz vlevo se mění podle toho, co právě čteš ---------- */
  const scena = $('.stage');
  const kroky = $$('.guide__step');
  function krok(el) {
    if (el.classList.contains('is-on')) return;
    kroky.forEach(k => k.classList.toggle('is-on', k === el));
    scena.dataset.step = el.dataset.step;
    $('.stage__num').textContent = el.dataset.cislo;
    scena.querySelectorAll('.photo').forEach(f =>
      f.classList.toggle('is-on', f.dataset.on.split(' ').includes(el.dataset.step)));
  }
  krok(kroky[0]);
  const ctenar = new IntersectionObserver(zaznamy => zaznamy.forEach(z => {
    if (z.isIntersecting) krok(z.target);
  }), { rootMargin: '-45% 0px -50% 0px' });
  kroky.forEach(k => ctenar.observe(k));

  /* ---------- Když se to nepovede ---------- */
  $('#faults-tabs').innerHTML = PORUCHY.map(tlacitko).join('');
  $('#faults').innerHTML = PORUCHY.map(p => `
    <div data-id="${p.id}"><h3>${p.proc}</h3><ol>${p.rady.map(r => `<li>${r}</li>`).join('')}</ol></div>`).join('');
  const vyberPoruchu = prepinac($('#faults-tabs'), $('#faults'));

  /* ---------- Stopky ---------- */
  const MAX = 45;
  const cas = $('#shot-time'), lista = $('#shot-bar'), tl = $('#shot-btn'), vysledek = $('#shot-res');
  let start = 0, bezi = 0;

  const ukazCas = s => {
    cas.textContent = s.toFixed(1).replace('.', ',');
    lista.style.setProperty('--t', Math.min(s / MAX, 1));
  };
  const hodnoceni = s =>
    s < 20 ? ['Teklo to moc rychle.', 'Espresso bude nejspíš kyselé a vodové.', 'rychle'] :
    s < 25 ? ['Skoro.', 'Stačí umlít o chlup jemněji.', 'rychle'] :
    s <= 30 ? ['Přesně tak.', 'Takhle má espresso téct. Nastavení mlýnku si zapamatuj.'] :
    s <= 35 ? ['Skoro.', 'Stačí umlít o chlup hruběji.', 'pomalu'] :
              ['Teklo to moc pomalu.', 'Espresso bude nejspíš hořké.', 'pomalu'];

  function stop(ukazVysledek) {
    clearInterval(bezi);
    bezi = 0;
    tl.textContent = 'Spustit znovu';
    if (!ukazVysledek) return;
    const s = Math.round((performance.now() - start) / 100) / 10;
    ukazCas(s);
    const [nadpis, text, porucha] = hodnoceni(s);
    vysledek.innerHTML = `<b>${nadpis}</b> ${text}${porucha ? ` <button type="button" class="link" data-porucha="${porucha}">Co s tím</button>` : ''}`;
  }

  tl.addEventListener('click', () => {
    if (bezi) return stop(true);
    start = performance.now();
    vysledek.textContent = 'Až bude v šálku 36 g, zastav.';
    tl.textContent = 'Zastavit';
    ukazCas(0);
    bezi = setInterval(() => {
      const s = (performance.now() - start) / 1000;
      ukazCas(s);
      if (s >= 60) stop(true);
    }, 100);
  });
  vysledek.addEventListener('click', e => {
    const b = e.target.closest('[data-porucha]');
    if (!b) return;
    vyberPoruchu(b.dataset.porucha);
    const klid = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('.faults').scrollIntoView({ behavior: klid ? 'auto' : 'smooth', block: 'center' });
    $(`#faults-tabs [data-id="${b.dataset.porucha}"]`).focus({ preventScroll: true });
  });
  addEventListener('hashchange', () => {
    if (!bezi) return;
    stop(false);
    ukazCas(0);
    tl.textContent = 'Spustit';
    vysledek.textContent = '';
  });
})();
