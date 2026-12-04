/* ==========================================================================
   OBSAH WEBU – kávy, suroviny a otázky do kvízu
   Novou kávu přidáš zkopírováním jednoho bloku v poli KAVY.
   Fotka se hledá podle "id": káva s id "latte" => images/latte.webp (.png, .jpg)
   ========================================================================== */

/* Barvy surovin v pruzích poměrů. Všechno jsou odstíny tří barev webu. */
const SUROVINY = {
  espresso:  '#3a2215',
  kava:      '#5c3b26',
  cokolada:  '#7a4a2c',
  alkohol:   '#b37f4c',
  cukr:      '#d3ab7c',
  liker:     '#e5b34c',
  mleko:     '#e6cba9',
  zmrzlina:  '#f1dcb4',
  pena:      '#fdf8f1',
  slehacka:  '#fffdf9',
  voda:      '#a9c0ae',
  tonic:     '#8fae97',
  led:       '#d5e2d7'
};

const KATEGORIE = [
  { id: 'cerne',    nazev: 'Teplé bez mléka', popis: 'Jen káva a voda. Nic, za co by se schovala.' },
  { id: 'mlecne',   nazev: 'Teplé s mlékem',  popis: 'Od kapky pěny až po vysokou sklenici mléka.' },
  { id: 'ledove',   nazev: 'Ledové',          popis: 'S ledem, tonikem nebo louhované přes noc.' },
  { id: 'specialni', nazev: 'Sladké a s alkoholem', popis: 'Dezert a káva v jedné sklenici.' }
];

/* vrstvy: odshora dolů, jak jdou ve sklenici za sebou.
     - jedna vrstva může mít víc surovin (smíchaných dohromady)
     - ml:   objem, ze kterého se počítají poměry
     - text: co se má vypsat místo mililitrů (např. výška pěny)
     - x, y: kam na fotce míří čára, v procentech (0 0 = levý horní roh) */
const KAVY = [
  {
    id: 'ristretto', nazev: 'Ristretto', kat: 'cerne',
    kratce: 'Espresso zkrácené na to nejsladší.',
    popis: 'Stejná dávka kávy jako na espresso, ale zhruba o třetinu méně vody. Do šálku se dostane hlavně začátek extrakce, takže je ristretto hutné, sladké a skoro bez hořkosti.',
    pomer: '1 : 1', pomerPopis: 'Z 1 g mleté kávy vznikne jen 1 až 1,5 g ristretta.',
    vrstvy: [[{ s: 'espresso', n: 'Ristretto', ml: 20, x: 57.3, y: 82.7 }]],
    nadoba: 'Malý šálek, 60 ml', teplota: '65–70 °C', kofein: 55,
    postup: ['Umel kávu o chlup jemněji než na espresso.', 'Extrakci zastav po 15–20 sekundách.', 'Vypij hned, chladne opravdu rychle.']
  },
  {
    id: 'espresso', nazev: 'Espresso', kat: 'cerne',
    kratce: 'Základ, na kterém stojí skoro všechno ostatní.',
    popis: 'Horká voda projde pod tlakem devíti barů jemně mletou kávou. Výsledkem je malý, hustý nápoj s oříškovou vrstvou cremy na povrchu.',
    pomer: '1 : 2', pomerPopis: 'Z 1 g mleté kávy vzniknou asi 2 g espressa.',
    vrstvy: [[{ s: 'espresso', n: 'Espresso s cremou', ml: 30, x: 58, y: 79 }]],
    nadoba: 'Předehřátý šálek, 70 ml', teplota: '65–70 °C', kofein: 60,
    postup: ['Umel kávu jemně, o něco víc než kuchyňskou sůl.', 'Rovnoměrně ji upěchuj v páce.', 'Nech protékat 25–30 sekund.', 'Před prvním douškem zamíchej.']
  },
  {
    id: 'americano', nazev: 'Americano', kat: 'cerne',
    kratce: 'Espresso natažené horkou vodou.',
    popis: 'Dvojité espresso zalité do horké vody. Chutí se blíží překapávané kávě, ale drží si plnost espressa. Když naleješ espresso až na vodu, zůstane crema nahoře.',
    pomer: '1 : 2', pomerPopis: 'Jeden díl espressa na dva díly vody.',
    vrstvy: [[{ s: 'espresso', n: 'Dvojité espresso', ml: 60, x: 59.1, y: 60.6 }, { s: 'voda', n: 'Horká voda', ml: 120 }]],
    nadoba: 'Hrnek, 220 ml', teplota: '70–75 °C', kofein: 120,
    postup: ['Do hrnku nalij horkou vodu, ne vroucí.', 'Připrav dvojité espresso.', 'Pomalu ho vlij na hladinu vody.']
  },
  {
    id: 'filtr', nazev: 'Filtrovaná káva', kat: 'cerne',
    kratce: 'Čistá, lehká a skoro jako čaj.',
    popis: 'Voda protéká kávou jen vlastní vahou a papírový filtr zachytí oleje i jemný prach. Proto je v šálku nejlépe poznat, odkud káva pochází: květiny, citrusy, bobule.',
    pomer: '1 : 16', pomerPopis: 'Na 15 g kávy 240 ml vody.',
    vrstvy: [[{ s: 'kava', n: 'Překapaná káva', ml: 240, x: 59.8, y: 59.7 }]],
    nadoba: 'Skleněná konvička a hrnek', teplota: '60–65 °C', kofein: 130,
    postup: ['Propláchni papírový filtr horkou vodou.', 'Nasyp 15 g středně mleté kávy a zalij 40 ml vody.', 'Počkej 30 sekund, než káva „rozkvete“.', 'Dolij zbytek krouživým pohybem, celkem asi 3 minuty.']
  },
  {
    id: 'turecka', nazev: 'Turecká káva', kat: 'cerne',
    kratce: 'Vařená v džezvě, i s usazeninou.',
    popis: 'Káva namletá na prach se zahřívá s vodou v malé nádobě s dlouhou rukojetí. Nefiltruje se, sedlina zůstane na dně. S českým „turkem“ zalitým v hrnku má společné jen jméno.',
    pomer: '1 : 10', pomerPopis: 'Na 7 g kávy 70 ml vody.',
    vrstvy: [[{ s: 'kava', n: 'Vařená káva', ml: 65, x: 57.1, y: 66.6 }], [{ s: 'espresso', n: 'Usazenina', ml: 8, text: 'nepije se', x: 56.4, y: 88.6 }]],
    nadoba: 'Malý šálek, 80 ml', teplota: '70 °C', kofein: 65,
    postup: ['V džezvě zamíchej studenou vodu, kávu a případně cukr.', 'Zahřívej pomalu a už nemíchej.', 'Jakmile pěna začne stoupat, sundej ji z plotny.', 'Nalij a počkej dvě minuty, až se usadí.']
  },
  {
    id: 'macchiato', nazev: 'Espresso macchiato', kat: 'mlecne',
    kratce: 'Espresso se skvrnou od mléka.',
    popis: '„Macchiato“ znamená italsky skvrnité. Na espresso přijde jen lžička mléčné pěny, která zjemní první doušek, ale chuť kávy nepřekryje.',
    pomer: '3 : 1', pomerPopis: 'Tři díly espressa na jeden díl pěny.',
    vrstvy: [[{ s: 'pena', n: 'Mléčná pěna', ml: 10, x: 54.5, y: 60.4 }], [{ s: 'espresso', n: 'Espresso', ml: 30, x: 56.8, y: 81.4 }]],
    nadoba: 'Šálek na espresso, 70 ml', teplota: '65 °C', kofein: 60,
    postup: ['Připrav espresso.', 'Našlehej malé množství mléka.', 'Lžičkou polož pěnu doprostřed.']
  },
  {
    id: 'cortado', nazev: 'Cortado', kat: 'mlecne',
    kratce: 'Půl na půl, žádná vysoká pěna.',
    popis: 'Španělská klasika. Stejné množství espressa a teplého mléka, které „přestřihne“ kyselost. Podává se ve skle a pěny je na něm jen tenký film.',
    pomer: '1 : 1', pomerPopis: 'Jeden díl espressa na jeden díl mléka.',
    vrstvy: [[{ s: 'pena', n: 'Mikropěna', ml: 6, text: '2–3 mm', x: 58, y: 54.2 }], [{ s: 'espresso', n: 'Dvojité espresso', ml: 60, x: 59.4, y: 74 }, { s: 'mleko', n: 'Plnotučné mléko', ml: 60 }]],
    nadoba: 'Nízká sklenička, 130–150 ml', teplota: '55–60 °C', kofein: 120,
    postup: ['Připrav dvojité espresso rovnou do skleničky.', 'Mléko ohřej skoro bez pěny.', 'Dolij ho ve stejném množství.']
  },
  {
    id: 'flat-white', nazev: 'Flat white', kat: 'mlecne',
    kratce: 'Sametové mléko, ale káva vede.',
    popis: 'Dvojité espresso s tenkou vrstvou lesklé mikropěny. Je menší a výraznější než latte. O to, kdo ho vymyslel, se dodnes přou Austrálie a Nový Zéland.',
    pomer: '1 : 2', pomerPopis: 'Jeden díl espressa na necelé dva díly mléka.',
    vrstvy: [[{ s: 'pena', n: 'Mikropěna', ml: 12, text: '3–5 mm', x: 59, y: 41.3 }], [{ s: 'espresso', n: 'Dvojité espresso', ml: 60, x: 59, y: 66.3 }, { s: 'mleko', n: 'Plnotučné mléko', ml: 110 }]],
    nadoba: 'Šálek nebo sklenice, 180–200 ml', teplota: '55–60 °C', kofein: 120,
    postup: ['Připrav dvojité espresso.', 'Mléko provzdušni jen dvě vteřiny, pak už jen toč.', 'Vlévej zblízka, ať vznikne tenká lesklá vrstva.']
  },
  {
    id: 'cappuccino', nazev: 'Cappuccino', kat: 'mlecne',
    kratce: 'Vyvážené, s pořádnou vrstvou pěny.',
    popis: 'Jedno espresso, teplé mléko a aspoň centimetr husté pěny. Jméno dostalo podle barvy hábitů kapucínských mnichů. V Itálii se pije hlavně dopoledne.',
    pomer: '1 : 4', pomerPopis: 'Jeden díl espressa na čtyři díly mléka s pěnou.',
    vrstvy: [[{ s: 'pena', n: 'Mléčná pěna', ml: 40, text: '1–1,5 cm', x: 60.2, y: 61.2 }], [{ s: 'espresso', n: 'Espresso', ml: 30, x: 60.2, y: 80.2 }, { s: 'mleko', n: 'Plnotučné mléko', ml: 80 }]],
    nadoba: 'Kulatý šálek, 150–180 ml', teplota: '60–65 °C', kofein: 60,
    postup: ['Připrav espresso.', 'Mléko našlehej, až zvětší objem zhruba o třetinu.', 'Nalij ho plynule do středu šálku.']
  },
  {
    id: 'latte', nazev: 'Caffè latte', kat: 'mlecne',
    kratce: 'Nejjemnější z mléčných káv.',
    popis: 'Hodně teplého mléka, jedno espresso a tenká vrstva mikropěny. Káva je v pozadí, zato je latte přirozeně sladké. V Itálii si vždycky řekni o „caffè latte“, na samotné „latte“ dostaneš sklenici mléka.',
    pomer: '1 : 6', pomerPopis: 'Jeden díl espressa na šest dílů mléka.',
    vrstvy: [[{ s: 'pena', n: 'Mikropěna', ml: 25, text: '5–8 mm', x: 62, y: 31.4 }], [{ s: 'espresso', n: 'Espresso', ml: 30, x: 62, y: 63.3 }, { s: 'mleko', n: 'Plnotučné mléko', ml: 180 }]],
    nadoba: 'Sklenice, 250–280 ml', teplota: '60–65 °C', kofein: 60,
    postup: ['Espresso připrav rovnou do sklenice.', 'Mléko našlehej dohladka, bez velkých bublin.', 'Vlévej nejdřív z výšky, ke konci zblízka.', 'Poslední trochou mléka nakresli vzor.']
  },
  {
    id: 'latte-macchiato', nazev: 'Latte macchiato', kat: 'mlecne',
    kratce: 'Tři vrstvy, které se nemíchají.',
    popis: 'Opačné pořadí než u latte: nejdřív mléko, pak pěna a nakonec espresso. Protože je lehčí než teplé mléko, zůstane viset uprostřed a ve skle vzniknou tři pruhy.',
    pomer: '1 : 6 : 2', pomerPopis: 'Espresso, mléko a pěna.',
    vrstvy: [[{ s: 'pena', n: 'Mléčná pěna', ml: 60, x: 57.4, y: 24.1 }], [{ s: 'espresso', n: 'Espresso', ml: 30, x: 57.4, y: 36.7 }], [{ s: 'mleko', n: 'Plnotučné mléko', ml: 180, x: 57.4, y: 65.3 }]],
    nadoba: 'Vysoká sklenice, 300 ml', teplota: '60 °C', kofein: 60,
    postup: ['Do vysoké sklenice nalij našlehané mléko.', 'Počkej půl minuty, až se oddělí pěna.', 'Espresso lij pomalu tenkým proudem skrz pěnu.']
  },
  {
    id: 'mocha', nazev: 'Caffè mocha', kat: 'mlecne',
    kratce: 'Latte, které potkalo horkou čokoládu.',
    popis: 'Espresso rozmíchané s hořkou čokoládou a dolité mlékem. Jméno má po jemenském přístavu Mokka, přes který se káva kdysi vyvážela do celého světa.',
    pomer: '2 : 1 : 8', pomerPopis: 'Espresso, čokoláda a mléko, navrch šlehačka.',
    vrstvy: [[{ s: 'slehacka', n: 'Šlehačka', ml: 30, x: 55.7, y: 20.3 }], [{ s: 'espresso', n: 'Espresso', ml: 40, x: 59.1, y: 64.1 }, { s: 'cokolada', n: 'Hořká čokoláda', ml: 20 }, { s: 'mleko', n: 'Plnotučné mléko', ml: 160 }]],
    nadoba: 'Sklenice, 280 ml', teplota: '60–65 °C', kofein: 75,
    postup: ['Čokoládu rozpusť v horkém espressu.', 'Dolij teplým mlékem a zamíchej.', 'Ozdob šlehačkou a špetkou kakaa.']
  },
  {
    id: 'videnska', nazev: 'Vídeňská káva', kat: 'mlecne',
    kratce: 'Černá káva pod peřinou ze šlehačky.',
    popis: 'Silná černá káva s vrstvou lehce ušlehané smetany. Šlehačka drží teplo, takže kávu popíjíš skrz studenou vrstvu. Ve Vídni si ji objednáš jako „Einspänner“.',
    pomer: '1 : 1 : 1', pomerPopis: 'Espresso, voda a necelý díl šlehačky.',
    vrstvy: [[{ s: 'slehacka', n: 'Šlehačka', ml: 50, x: 53.2, y: 42.5 }], [{ s: 'espresso', n: 'Dvojité espresso', ml: 60, x: 53.2, y: 69.6 }, { s: 'voda', n: 'Horká voda', ml: 60 }]],
    nadoba: 'Sklenice s uchem, 200 ml', teplota: '70 °C', kofein: 120,
    postup: ['Espresso prodluž horkou vodou.', 'Smetanu ušlehej jen napůl, musí téct.', 'Nalij ji přes lžičku na hladinu a nemíchej.']
  },
  {
    id: 'ledove-latte', nazev: 'Ledové latte', kat: 'ledove',
    kratce: 'Studené mléko, led a espresso navrch.',
    popis: 'Espresso se nalije na led a studené mléko, kterým se pomalu propadá. Na rozdíl od teplého latte potřebuje dvojitou dávku, jinak ho led rozředí.',
    pomer: '1 : 2,5', pomerPopis: 'Jeden díl espressa na dva a půl dílu mléka.',
    vrstvy: [[{ s: 'espresso', n: 'Dvojité espresso', ml: 60, x: 57.8, y: 25 }], [{ s: 'mleko', n: 'Studené mléko', ml: 150, x: 57.8, y: 78 }, { s: 'led', n: 'Led', ml: 100, jednotka: 'g' }]],
    nadoba: 'Vysoká sklenice, 350 ml', teplota: '4–6 °C', kofein: 120,
    postup: ['Naplň sklenici do půlky velkými kostkami ledu.', 'Dolij studené mléko.', 'Espresso pomalu nalij na led.']
  },
  {
    id: 'espresso-tonic', nazev: 'Espresso tonic', kat: 'ledove',
    kratce: 'Hořké, svěží a s bublinkami.',
    popis: 'Nápad ze Skandinávie, který vypadá divně jen do prvního doušku. Hořkost toniku a kyselost světle praženého espressa se potkají v něčem, co připomíná citrusovou limonádu.',
    pomer: '1 : 2,5', pomerPopis: 'Jeden díl espressa na dva a půl dílu toniku.',
    vrstvy: [[{ s: 'espresso', n: 'Dvojité espresso', ml: 60, x: 55.3, y: 30.8 }], [{ s: 'tonic', n: 'Tonic', ml: 150, x: 55.3, y: 65.7 }, { s: 'led', n: 'Led', ml: 100, jednotka: 'g' }]],
    nadoba: 'Vysoká sklenice, 350 ml', teplota: '4–6 °C', kofein: 120,
    postup: ['Do sklenice dej led a tonic.', 'Espresso nech minutu vychladnout.', 'Lij ho pomalu po lžičce, jinak přeteče.', 'Přidej plátek citronu nebo grepu.']
  },
  {
    id: 'cold-brew', nazev: 'Cold brew', kat: 'ledove',
    kratce: 'Dvanáct hodin trpělivosti.',
    popis: 'Hrubě mletá káva se louhuje ve studené vodě přes noc. Bez horké vody se uvolní méně kyselin i hořkosti, výsledek je kulatý a čokoládový.',
    pomer: '1 : 12', pomerPopis: 'Na 60 g kávy 720 ml studené vody, vystačí na tři až čtyři sklenice.',
    vrstvy: [[{ s: 'kava', n: 'Za studena louhovaná káva', ml: 200, x: 67.7, y: 75.4 }, { s: 'led', n: 'Led', ml: 100, jednotka: 'g' }]],
    nadoba: 'Nízká široká sklenice, 330 ml', teplota: '4–6 °C', kofein: 150,
    postup: ['Hrubě namletou kávu zalij studenou vodou.', 'Nech 12–16 hodin v lednici.', 'Přefiltruj přes papír.', 'Podávej na ledu, v lednici vydrží několik dní.']
  },
  {
    id: 'frappe', nazev: 'Řecké frappé', kat: 'ledove',
    kratce: 'Vyšlehaná pěna a brčko.',
    popis: 'Vzniklo v roce 1957 na veletrhu v Soluni, když zástupce Nestlé nenašel horkou vodu a instantní kávu protřepal se studenou. Dnes je to řecké léto ve sklenici.',
    pomer: '1 : 3', pomerPopis: 'Jeden díl mléka na tři díly vody, k tomu dvě lžičky instantní kávy.',
    vrstvy: [[{ s: 'pena', n: 'Kávová pěna', ml: 60, text: '3–4 cm', x: 58.2, y: 40.1 }], [{ s: 'kava', n: 'Instantní káva s vodou', ml: 120, x: 56.8, y: 82 }, { s: 'mleko', n: 'Studené mléko', ml: 40 }, { s: 'led', n: 'Led', ml: 80, jednotka: 'g' }]],
    nadoba: 'Vysoká sklenice, 330 ml', teplota: '4–6 °C', kofein: 110,
    postup: ['Dvě lžičky instantní kávy, cukr a trochu vody vyšlehej do husté pěny.', 'Přidej led.', 'Dolij studenou vodou a mlékem.']
  },
  {
    id: 'affogato', nazev: 'Affogato', kat: 'specialni',
    kratce: 'Zmrzlina utopená v espressu.',
    popis: 'Nejjednodušší italský dezert: kopeček vanilkové zmrzliny přelitý horkým espressem. „Affogato“ znamená utopený. Jí se lžičkou a zbytek se dopije.',
    pomer: '2 : 1', pomerPopis: 'Dva díly zmrzliny na jeden díl espressa.',
    vrstvy: [[{ s: 'zmrzlina', n: 'Vanilková zmrzlina', ml: 60, jednotka: 'g', x: 56.4, y: 60.7 }], [{ s: 'espresso', n: 'Espresso', ml: 30, x: 66.1, y: 85.2 }]],
    nadoba: 'Vychlazená sklenička nebo miska', teplota: 'horké na ledovém', kofein: 60,
    postup: ['Skleničku dej na chvíli do mrazáku.', 'Vlož kopeček zmrzliny.', 'Přelij čerstvým espressem až u stolu.']
  },
  {
    id: 'irska', nazev: 'Irská káva', kat: 'specialni',
    kratce: 'Káva, whiskey a studená smetana.',
    popis: 'Ve 40. letech ji na letišti ve Foynes namíchal kuchař Joe Sheridan promrzlým cestujícím. Cukr tu není jen kvůli chuti: pomáhá smetaně udržet se na hladině.',
    pomer: '5 : 12 : 5', pomerPopis: 'Whiskey, káva a smetana.',
    vrstvy: [[{ s: 'slehacka', n: 'Lehce ušlehaná smetana', ml: 50, x: 52.9, y: 23.3 }], [{ s: 'kava', n: 'Horká káva', ml: 120, x: 51.3, y: 47.7 }, { s: 'alkohol', n: 'Irská whiskey', ml: 50 }, { s: 'cukr', n: 'Třtinový cukr', ml: 10, jednotka: 'g' }]],
    nadoba: 'Sklenice na nožce s uchem, 240 ml', teplota: '70 °C', kofein: 80,
    postup: ['Sklenici předehřej horkou vodou.', 'V kávě rozpusť cukr a přilij whiskey.', 'Smetanu lij přes obrácenou lžičku.', 'Nemíchej, pije se skrz smetanu.']
  },
  {
    id: 'alzirska', nazev: 'Alžírská káva', kat: 'specialni',
    kratce: 'Vaječný likér a šlehačka z českých kaváren.',
    popis: 'V Česku stálice nápojových lístků. Vaječný likér zůstane na dně, nad ním je silná káva a navrchu šlehačka. Sladká, hutná a spíš místo dezertu než k němu.',
    pomer: '2 : 3 : 2', pomerPopis: 'Likér, káva a šlehačka.',
    vrstvy: [[{ s: 'slehacka', n: 'Šlehačka', ml: 40, x: 51.5, y: 36.9 }], [{ s: 'espresso', n: 'Dvojité espresso', ml: 60, x: 51.5, y: 66.4 }], [{ s: 'liker', n: 'Vaječný likér', ml: 40, x: 51.5, y: 87.4 }]],
    nadoba: 'Sklenice s uchem, 200 ml', teplota: '60 °C', kofein: 120,
    postup: ['Na dno nalij vaječný likér.', 'Espresso lij pomalu přes lžičku.', 'Přidej šlehačku a strouhanou čokoládu.']
  }
];

const KVIZ = [
  { v: 'Tmavě pražená káva má mnohem víc kofeinu než světlá.', pravda: false, proc: 'Kofein pražení přežije skoro beze změny. Tmavá káva chutná silněji, protože je hořčí, ne protože víc povzbudí.' },
  { v: 'Kávové zrno je ve skutečnosti semínko ovoce.', pravda: true, proc: 'Roste uvnitř kávové třešně, obvykle dvě zrna proti sobě. Proto mají jednu stranu plochou.' },
  { v: 'Jedno espresso má víc kofeinu než hrnek filtrované kávy.', pravda: false, proc: 'Na mililitr ano, na porci ne. V espressu je zhruba 60 mg, ve velkém hrnku filtru klidně dvojnásobek.' },
  { v: 'Robusta má zhruba dvakrát víc kofeinu než arabika.', pravda: true, proc: 'Kofein rostlinu chrání před hmyzem. Robusta roste níž, kde je škůdců víc, a má ho kolem dvou procent.' },
  { v: 'Kávu je nejlepší skladovat v lednici.', pravda: false, proc: 'V lednici chytá vlhkost a pachy. Líp jí bude v uzavřeném obalu ve skříňce, v temnu a suchu.' },
  { v: 'Bezkofeinová káva neobsahuje vůbec žádný kofein.', pravda: false, proc: 'Malý zbytek v ní zůstane vždycky. V šálku to bývá jen pár miligramů.' },
  { v: 'Mléko na kávu se nemá zahřát o moc víc než na 65 °C.', pravda: true, proc: 'Kolem 60 °C je nejsladší. Když ho přehřeješ, pěna se rozpadá a mléko začne chutnat převařeně.' },
  { v: 'Káva tě odvodní, proto se k ní musí pít voda.', pravda: false, proc: 'Při běžném množství se káva do příjmu tekutin počítá. Sklenice vody vedle ní slouží hlavně k opláchnutí chuti.' }
];
