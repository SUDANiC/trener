/* Trener – rozdzielenie danych osobowych od treningowych (pseudonimizacja, RODO).
   Na telefonie dane są pełne (imiona, telefony). Przy zapisie na Dysk dzielimy je na dwa pliki:
   - Trener/trener-dane.json – treningi, plany, pomiary; zamiast imion kody (P07, P07a…), bez telefonów, maili i dat urodzenia,
   - Trener/Prywatne/trener-osoby.json – słownik „kod → prawdziwa wartość” (tylko dla trenera, Claude go nie czyta).
   Przy pobraniu z Dysku aplikacja składa oba pliki z powrotem – tylko na telefonie.
   Słownik każdego podopiecznego (c.aliases) tylko rośnie, więc kod raz nadany zawsze znaczy to samo. */
'use strict';
const Privacy = (() => {
  const FMT = 'trener-osoby/1';
  const LN = '[\\p{L}\\p{N}]';
  const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
  const PERSONAL = ['phone', 'email', 'birth']; // pola ankiety, które w całości trafiają do słownika
  const SKIP = new Set(['id', 'cid', 'fileId', 'planId', 'exId', 'gid', 'code', 'aliases', 'savedAt', 'img', 'img2', 'link', 'url']);
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const isCode = s => /^P\d{2,}[a-z]*\d*$/.test(String(s || ''));
  const subject = c => c && !c.self; // „Ja” (profil trenera) zostaje bez zmian
  const active = db => db && db.clients && db.mode !== 'client';
  const clone = o => JSON.parse(JSON.stringify(o));
  const cp = v => v === undefined ? undefined : clone(v);
  const letters = n => { let s = ''; n++; while (n > 0) { n--; s = String.fromCharCode(97 + n % 26) + s; n = Math.floor(n / 26); } return s; };
  const words = s => String(s || '').split(/[\s+&/,()]+/).filter(w => w.length >= 3 && /\p{L}/u.test(w));

  // ---------------------------------------------------------- kody i słowniki
  function ensureCodes(db) {
    if (!active(db)) return false;
    let max = 0, ch = false;
    for (const c of db.clients) { const m = /^P(\d+)$/.exec(c.code || ''); if (m) max = Math.max(max, +m[1]); }
    for (const c of db.clients) if (subject(c) && !c.code) { c.code = 'P' + String(++max).padStart(2, '0'); ch = true; }
    return ch;
  }
  function walkStrings(o, fn) {
    if (typeof o === 'string') return fn(o);
    if (Array.isArray(o)) return o.forEach(x => walkStrings(x, fn));
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (!SKIP.has(k)) walkStrings(v, fn); }
  }
  // noNew: tylko istniejące wpisy (tryb podopiecznego – nie wymyśla kodów, których trener nie zna)
  function ensureAliases(c, noNew) {
    const a = c.aliases = c.aliases || {};
    if (noNew || !c.code) return a;
    const byVal = new Map(Object.entries(a).map(([k, v]) => [v, k]));
    const add = (v, pfx) => {
      v = String(v || '').trim();
      if (!v || byVal.has(v) || isCode(v)) return;
      let i = 0, k; do { k = c.code + (pfx ? pfx + (i + 1) : letters(i)); i++; } while (a[k] !== undefined);
      a[k] = v; byVal.set(v, k);
    };
    if (c.name && !isCode(c.name) && a[c.code] !== c.name) { // pełna nazwa = sam kod; stara nazwa (po zmianie) dostaje literę
      const old = a[c.code]; delete a[c.code]; if (old) { byVal.delete(old); add(old, ''); }
      byVal.delete(c.name); for (const [k, v] of Object.entries(a)) if (v === c.name) delete a[k];
      a[c.code] = c.name; byVal.set(c.name, c.code);
    }
    for (const m of c.members || []) add(m, '');
    for (const w of words(c.name)) add(w, '');
    for (const f of c.forms || []) {
      const x = f.a || {};
      if (x.name) { add(x.name, ''); words(x.name).forEach(w => add(w, '')); }
      if (x.phone) add(x.phone, 't');
      if (x.email) add(x.email, 'm');
      if (x.birth) add(x.birth, 'u');
    }
    for (const e of (c.share && c.share.emails) || []) add(e, 'm');
    walkStrings(c, s => { for (const e of s.match(EMAIL) || []) add(e, 'm'); });
    return a;
  }

  // ---------------------------------------------------------- zamiana tekstu (całe słowa, także w kluczach obiektów)
  function replacer(pairs) {
    pairs = pairs.filter(([f]) => f).sort((x, y) => y[0].length - x[0].length);
    if (!pairs.length) return s => s;
    const map = new Map(pairs);
    const re = new RegExp(`(?<!${LN})(?:${pairs.map(([f]) => reEsc(f)).join('|')})(?!${LN})`, 'gu');
    return s => s.replace(re, m => map.has(m) ? map.get(m) : m);
  }
  function walk(o, fn) {
    if (typeof o === 'string') return fn(o);
    if (Array.isArray(o)) return o.map(x => walk(x, fn));
    if (o && typeof o === 'object') {
      const r = {};
      for (const [k, v] of Object.entries(o)) r[SKIP.has(k) ? k : fn(k)] = SKIP.has(k) ? cp(v) : walk(v, fn);
      return r;
    }
    return o;
  }
  const toCodes = a => Object.entries(a || {}).map(([k, v]) => [v, k]);
  const toText = a => Object.entries(a || {});
  function pseudoFn(c, all) { // najpierw słownik tej osoby, potem pozostałych (np. imię innej osoby w notatce)
    const seen = new Set(), pairs = [];
    for (const [v, k] of toCodes(c && c.aliases).concat(all || [])) if (!seen.has(v)) { seen.add(v); pairs.push([v, k]); }
    return replacer(pairs);
  }

  // ---------------------------------------------------------- podział i złożenie bazy
  function split(db) {
    if (!active(db)) return { pub: db, priv: null };
    ensureCodes(db);
    const subs = db.clients.filter(subject);
    subs.forEach(c => ensureAliases(c));
    const all = subs.flatMap(c => toCodes(c.aliases));
    const pub = {};
    for (const [k, v] of Object.entries(db)) {
      if (k === 'clients') pub.clients = v.map(c => {
        if (!subject(c)) return clone(c);
        const { aliases, ...rest } = c, pc = walk(rest, pseudoFn(c, all));
        for (const f of pc.forms || []) for (const p of PERSONAL) if (f.a && f.a[p] && !isCode(f.a[p])) f.a[p] = ''; // gdyby coś umknęło
        if (pc.share && pc.share.emails) pc.share.emails = pc.share.emails.map(e => isCode(e) ? e : '');
        pc.name = c.code;
        return pc;
      });
      else pub[k] = SKIP.has(k) ? cp(v) : walk(v, pseudoFn(null, all));
    }
    pub.pseudo = 1;
    const priv = { format: FMT, savedAt: db.savedAt || '', people: Object.fromEntries(subs.map(c => [c.id, { code: c.code, aliases: c.aliases }])) };
    return { pub, priv };
  }
  function reveal(pub, priv) {
    if (!pub || !pub.pseudo) return pub;
    const people = (priv && priv.people) || {};
    const all = Object.values(people).flatMap(p => toText(p.aliases));
    const fn = replacer(all), out = {};
    for (const [k, v] of Object.entries(pub)) {
      if (k === 'pseudo') continue;
      if (k === 'clients') out.clients = v.map(c => {
        if (!subject(c)) return clone(c);
        const p = people[c.id], rc = walk(c, fn);
        if (p) { rc.code = p.code; rc.aliases = clone(p.aliases); }
        return rc;
      });
      else out[k] = SKIP.has(k) ? cp(v) : walk(v, fn);
    }
    if (!priv) out.privMissing = true;
    return out;
  }
  // kontrola: podział + złożenie musi dać dokładnie to samo
  function check(db, pub, priv) {
    const strip = d => JSON.stringify(d, (k, v) => k === 'aliases' || k === 'privMissing' ? undefined : v);
    return strip(reveal(clone(pub), priv)) === strip(db);
  }

  // ---------------------------------------------------------- udostępnianie podopiecznemu i tekst dla Claude
  function pseudoFor(c, obj, noNew) { // obiekt dotyczący jednej osoby → wersja z kodami
    if (!c || !subject(c) || !c.code) return obj;
    ensureAliases(c, noNew);
    return walk(obj, pseudoFn(c, null));
  }
  function revealFor(c, obj) { return c && c.aliases ? walk(obj, replacer(toText(c.aliases))) : obj; }
  // imiona do linku dla podopiecznego (bez telefonów i maili)
  function nameAliases(c) { return Object.fromEntries(Object.entries(c.aliases || {}).filter(([k]) => k === c.code || /^P\d+[a-z]+$/.test(k))); }
  // tryb podopiecznego, telefon sprzed zmiany: słownik z własnych (jeszcze prawdziwych) danych
  function learn(c, remote) {
    if (!remote || !remote.pseudo || !isCode(remote.name)) return;
    if (c.aliases && c.aliases[remote.name]) return;
    if (isCode(c.name)) return; // nie mamy już imion – potrzebny nowy link od trenera
    c.code = remote.name; c.aliases = {};
    ensureAliases(c);
    (remote.members || []).forEach((m, i) => { if (isCode(m) && c.members && c.members[i]) c.aliases[m] = c.members[i]; });
  }
  // plik wczytany ręcznie (np. przygotowany przez Claude): kody znanych osób → imiona
  function revealImport(d) {
    if (!DB || !DB.clients) return d;
    const all = DB.clients.filter(subject).flatMap(c => toText(c.aliases));
    if (!all.length) return d;
    const r = walk(d, replacer(all));
    for (const c of r.clients || []) { const o = DB.clients.find(x => x.id === c.id); if (o && o.code) { c.code = o.code; if (o.aliases) c.aliases = clone(o.aliases); } }
    delete r.pseudo; return r;
  }

  return { FMT, split, reveal, check, ensureCodes, ensureAliases, pseudoFor, revealFor, nameAliases, learn, revealImport, isCode };
})();
