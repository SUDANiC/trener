/* Trener – automatyczne łączenie danych z telefonu i z Dysku (zamiast pytania „telefon czy Dysk?”).
   Po każdej synchronizacji zapamiętujemy „odciski” (skróty) każdego podopiecznego, planu, treningu itd.
   Gdy dane zmieniły się w dwóch miejscach, porównujemy obie wersje z tym odciskiem:
   - zmienione tylko na Dysku → bierzemy z Dysku,
   - zmienione tylko na tym urządzeniu → zostaje z urządzenia,
   - nowe po którejkolwiek stronie → dodajemy, usunięte po jednej stronie (a po drugiej nietknięte) → usuwamy,
   - ten sam plan/trening zmieniony w obu miejscach → wygrywa wersja z urządzenia, na którym właśnie pracujesz. */
'use strict';
const Merge = (() => {
  const SKIP = new Set(['savedAt', 'lastBackup']); // znaczniki synchronizacji – ustawiane osobno
  const MAX_DEPTH = 2; // baza → podopieczny → plan/trening (głębiej porównujemy całość)
  const hash = v => { const s = JSON.stringify(v === undefined ? null : v); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h.toString(36) + ':' + s.length; };
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const isIdArr = v => Array.isArray(v) && v.length > 0 && v.every(x => isObj(x) && (typeof x.id === 'string' || typeof x.id === 'number')) && new Set(v.map(x => x.id)).size === v.length;

  // odcisk: { h, k: {klucz: odcisk} } dla obiektów, { h, i: {id: odcisk} } dla list z id, { h } dla reszty
  function snap(v, d = 0) {
    const n = { h: hash(v) };
    if (isObj(v) && d < MAX_DEPTH) { n.k = {}; for (const k of Object.keys(v)) if (!(d === 0 && SKIP.has(k))) n.k[k] = snap(v[k], d + 1); }
    else if (isIdArr(v)) { n.i = {}; for (const x of v) n.i[x.id] = snap(x, d); }
    return n;
  }

  function merge(L, R, B, d, st) {
    const hl = hash(L), hr = hash(R);
    if (hl === hr) return L;
    if (B && hl === B.h) return R; // tu bez zmian → z Dysku
    if (B && hr === B.h) return L; // na Dysku bez zmian → stąd
    if (isObj(L) && isObj(R) && d < MAX_DEPTH) {
      const out = {}, kb = (B && B.k) || {};
      for (const k of new Set([...Object.keys(L), ...Object.keys(R)])) {
        if (d === 0 && SKIP.has(k)) { if (k in L) out[k] = L[k]; continue; }
        const inL = k in L, inR = k in R, b = kb[k];
        if (inL && inR) { const v = merge(L[k], R[k], b, d + 1, st); if (v !== undefined) out[k] = v; }
        else if (inL) { if (!(b && hash(L[k]) === b.h)) out[k] = L[k]; } // brak na Dysku: usunięte tam, jeśli tu nietknięte
        else if (!(b && hash(R[k]) === b.h)) out[k] = R[k];
      }
      return out;
    }
    if ((isIdArr(L) || (Array.isArray(L) && !L.length)) && (isIdArr(R) || (Array.isArray(R) && !R.length)) && (L.length || R.length)) {
      const ib = (B && B.i) || {}, RM = new Map(R.map(x => [x.id, x])), LM = new Map(L.map(x => [x.id, x])), out = [];
      for (const x of L) {
        const b = ib[x.id];
        if (RM.has(x.id)) out.push(merge(x, RM.get(x.id), b, d, st));
        else if (!(b && hash(x) === b.h)) out.push(x);
      }
      for (const x of R) if (!LM.has(x.id)) { const b = ib[x.id]; if (!(b && hash(x) === b.h)) out.push(x); }
      return out;
    }
    st.both++; // zmienione w obu miejscach – zostaje wersja z tego urządzenia
    return L;
  }

  // local, remote: pełne bazy (z imionami); base: odcisk z ostatniej synchronizacji
  function run(local, remote, base) {
    const st = { both: 0 };
    const out = merge(local, remote, base, 0, st);
    return { db: out, both: st.both };
  }
  return { snap, run, _hash: hash };
})();
