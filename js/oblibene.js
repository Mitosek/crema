/* ==========================================================================
   OBLÍBENÉ – srdíčka u káv a kaváren
   Klíče vypadají jako "kava:latte" nebo "kavarna:node/123".
   shortcut: ukládá se jen v prohlížeči návštěvníka, mezi zařízeními by to chtělo účty a server
   ========================================================================== */
const oblibene = (() => {
  'use strict';
  const MISTO = 'crema-oblibene';
  const nacti = () => {
    const v = JSON.parse(localStorage.getItem(MISTO));
    return new Set(Array.isArray(v) ? v : []);
  };
  let klice = new Set();
  try { klice = nacti(); } catch { /* zakázané úložiště: srdíčka vydrží do zavření stránky */ }

  function obnov() {
    document.querySelectorAll('[data-srdce]').forEach(b => b.setAttribute('aria-pressed', klice.has(b.dataset.srdce)));
    document.dispatchEvent(new Event('oblibene'));
  }

  document.addEventListener('click', e => {
    const klic = e.target.closest('[data-srdce]')?.dataset.srdce;
    if (!klic) return;
    if (!klice.delete(klic)) klice.add(klic);
    try { localStorage.setItem(MISTO, JSON.stringify([...klice])); } catch { /* viz výše */ }
    obnov();
  });
  /* změna v jiném okně, jinak by si okna oblíbené přepisovala */
  addEventListener('storage', e => {
    if (e.key !== MISTO && e.key !== null) return;
    try { klice = nacti(); obnov(); } catch { /* poškozený zápis se ignoruje */ }
  });

  return {
    ma: klic => klice.has(klic),
    /* nazev musí být bezpečný pro HTML; popisek je viditelný text vedle srdíčka */
    tlacitko: (klic, nazev, popisek = '') => `<button type="button" class="heart" data-srdce="${klic}" aria-pressed="${klice.has(klic)}"${popisek ? '' : ` aria-label="Oblíbená: ${nazev}"`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.6 3 12.300 3 8.900A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.900c0 3.400-2 6.700-9 11.600z"/></svg>${popisek}</button>`
  };
})();
