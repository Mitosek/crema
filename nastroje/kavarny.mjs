/* Stáhne české kavárny z OpenStreetMap (přes QLever) a uloží js/kavarny-data.js.
   Spuštění ze složky webu:  node nastroje/kavarny.mjs
   Potom zvýšit ?v= u skriptů v index.html. */
import fs from 'node:fs';
import assert from 'node:assert/strict';

const DNY = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const DEN = '(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)';
const PRAVIDLO = new RegExp(`^(?:(${DEN}(?:[-,]${DEN})*):? )?(off|closed|\\d\\d:\\d\\d-\\d\\d:\\d\\d(?:,\\d\\d:\\d\\d-\\d\\d:\\d\\d)*)$`);

/* "Mo-Fr 08:00-18:00; Sa off" => sedm dní od pondělí oddělených |, prázdný den = zavřeno.
   Sezónní a slovní zápisy vrací null, raději nic než špatně. */
export function tyden(text) {
  if (text.trim() === '24/7') return Array(7).fill('00:00-24:00').join('|');
  const s = text.trim().replace(/\s*([-–,])\s*/g, (_, z) => (z === '–' ? '-' : z)).replace(/(^|[^\d:])(\d:\d\d)/g, '$10$2');
  const pravidla = s.split(new RegExp(`;\\s*|(?<=\\d\\d:\\d\\d|off|closed),(?=${DEN})`)).filter(Boolean);
  const dny = Array(7).fill('');
  for (const p of pravidla) {
    const m = p.trim().match(PRAVIDLO);
    if (!m) return null;
    const cas = /off|closed/.test(m[2]) ? '' : m[2];
    const kdy = m[1] ? m[1].split(',') : ['Mo-Su'];
    for (const usek of kdy) {
      const [a, b = a] = usek.split('-').map(d => DNY.indexOf(d));
      if (a < 0 || b < 0) { if (usek === 'PH') continue; return null; }
      for (let i = a; ; i = (i + 1) % 7) { dny[i] = cas; if (i === b) break; }
    }
  }
  return dny.some(Boolean) ? dny.join('|') : null;
}

/* ---------- Kontrola ---------- */
const tydny = [
  ['Mo-Fr 8:00-18:00; Sa off', '08:00-18:00|08:00-18:00|08:00-18:00|08:00-18:00|08:00-18:00||'],
  ['Mo-Fr 09:00-19:00, Sa-Su 10:00 - 18:00', '09:00-19:00|09:00-19:00|09:00-19:00|09:00-19:00|09:00-19:00|10:00-18:00|10:00-18:00'],
  ['Su-Tu 14:00-22:00; PH off', '14:00-22:00|14:00-22:00|||||14:00-22:00'],
  ['Mo 08:00-12:00,13:00-17:00', '08:00-12:00,13:00-17:00||||||'],
  ['Jun-Sep Mo-Fr 10:00-17:00', null], ['"dle sezóny"', null]
];
for (const [vstup, ma] of tydny) assert.equal(tyden(vstup), ma, vstup);

const otevreno = new Function(fs.readFileSync('js/kavarny.js', 'utf8').split('/* ---------- Mapa')[0] + 'return otevreno;')();
const po = (h, m = 0) => new Date(2026, 11, 7, h, m); /* pondělí */
const bar = '08:00-12:00,13:00-17:00|08:00-18:00|||||20:00-02:00';
assert.equal(otevreno(bar, po(9)).text, 'Otevřeno do 12:00');
assert.equal(otevreno(bar, po(12, 30)).text, 'Zavřeno, otevírá ve 13:00');
assert.equal(otevreno(bar, po(18)).text, 'Zavřeno, otevírá zítra v 8:00');
assert.equal(otevreno(bar, po(1)).text, 'Otevřeno do 2:00'); /* ještě z neděle */
assert.equal(otevreno(Array(7).fill('00:00-24:00').join('|'), po(3)).text, 'Otevřeno nonstop');

/* ---------- Stažení ---------- */
const dotaz = `PREFIX k: <https://www.openstreetmap.org/wiki/Key:>
PREFIX geo: <http://www.opengis.net/ont/geosparql#>
PREFIX ogc: <http://www.opengis.net/rdf#>
SELECT * WHERE {
  <https://www.openstreetmap.org/relation/51684> ogc:sfContains ?o . ?o k:amenity "cafe" . ?o k:name ?name .
  ?o geo:hasGeometry/geo:asWKT ?wkt .
  OPTIONAL { ?o k:opening_hours ?hours } OPTIONAL { ?o k:website ?web } OPTIONAL { ?o k:contact:website ?web2 }
  OPTIONAL { ?o k:phone ?phone } OPTIONAL { ?o k:contact:phone ?phone2 }
  OPTIONAL { ?o k:cuisine ?cuisine } OPTIONAL { ?o k:addr:street ?street } OPTIONAL { ?o k:addr:housenumber ?num } OPTIONAL { ?o k:addr:city ?city }
}`;
const r = await fetch('https://qlever.cs.uni-freiburg.de/api/osm-planet', {
  method: 'POST', body: dotaz,
  headers: { 'User-Agent': 'coffee-site-dev/1.0', 'Content-Type': 'application/sparql-query', Accept: 'application/sparql-results+json' }
});
if (!r.ok) throw new Error(`QLever ${r.status}`);

const kavarny = new Map();
for (const b of (await r.json()).results.bindings) {
  const t = n => b[n]?.value.trim() || '';
  /* čajovny a bubble tea mají v OpenStreetMap stejnou značku jako kavárny */
  if (/čajov|cajov|bubble|\btea|teahouse/i.test(t('name')) && !/káv|kav|coffee|caf/i.test(t('name'))) continue;
  if (/tea/.test(t('cuisine')) && !/coffee/.test(t('cuisine'))) continue;
  const c = t('wkt').match(/-?\d+(\.\d+)?/g).map(Number);
  const prumer = od => +(c.filter((_, i) => i % 2 === od).reduce((a, x) => a + x, 0) / (c.length / 2)).toFixed(5);
  let web = (t('web') || t('web2')).split(';')[0].trim();
  if (web && !/^https?:\/\//i.test(web)) web = `https://${web}`;
  if (!URL.canParse(web)) web = '';
  const tel = (t('phone') || t('phone2')).split(/[;,/]/)[0].replace(/[^\d+ ]/g, '').trim();
  const ulice = [t('street'), t('street') && t('num')].filter(Boolean).join(' ');
  kavarny.set(t('o'), [t('name'), prumer(0), prumer(1), t('hours') && tyden(t('hours')) || '', [ulice, t('city')].filter(Boolean).join(', '), web, tel, t('o').split('.org/')[1]]);
}
if (kavarny.size < 3000) throw new Error(`Podezřele málo kaváren: ${kavarny.size}, data nechávám stará`);

const seznam = [...kavarny.values()];
fs.writeFileSync('js/kavarny-data.js', `/* Data © přispěvatelé OpenStreetMap, licence ODbL. Vytváří nastroje/kavarny.mjs
   [název, délka, šířka, týden od pondělí, adresa, web, telefon, číslo v OpenStreetMap] */
const KAVARNY_DATUM = '${new Date().toLocaleDateString('cs-CZ')}';
const KAVARNY = [\n${seznam.map(k => JSON.stringify(k)).join(',\n')}\n];\n`);
console.log(`Kaváren ${seznam.length}, s otevírací dobou ${seznam.filter(k => k[3]).length}`);
