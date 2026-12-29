/* Jednorazowe poprawki w danych (grudzień 2026).
   Każda uruchamia się raz po wczytaniu danych (także po pobraniu z Dysku). Każda poprawka sprawdza,
   czy dane nadal wyglądają tak jak przed poprawką – jeśli ktoś coś już zmienił ręcznie, pomija ją. */
'use strict';
const Migrate = (() => {
  const ID = '2026-12-porzadki';
  const cl = id => (DB.clients || []).find(c => c.id === id);
  const pl = (c, id) => c && c.plans.find(p => p.id === id);
  const ses = (c, id) => c && c.sessions.find(s => s.id === id);
  const exIn = (p, id) => p && p.exercises.find(e => e.id === id);

  // błędnie odczytany cel z Excela: „120x10” (kg × powt.) wzięte jako 120 serii
  const TARGETS = [
    ['10b4217bdf', '3767fe4862', '7fdd91dd81', 120, '10'], // para – Hip thrust 120x10
    ['10b4217bdf', 'e9811f35e7', '8c5b8825e9', 100, '8'],  // Starszy plan 6 – Hip thrust 100x8
    ['10b4217bdf', 'a53bfd83c8', '9aeaa741fc', 50, '10'],  // Starszy plan 5 – wyciskanie 50x10
    ['10b4217bdf', 'a5b0a38750', '9f81e18796', 10, '12'],  // Starszy plan 4 – rozpiętki 10x12
    ['32e8322770', 'b704984060', 'ff0bf536df', 30, '12'],  // Trening A – Hip thrust 30x12
    ['0443400709', 'b3045e0256', '4beeb72fde', 12, '12'],  // Trening D – RDL 12x32
    ['d304807b3f', 'eb6c6b47c2', '221a45d779', 10, '10'], // Starszy plan 1 – ściąganie 10x17
  ];
  // [klient, trening, ćwiczenie, zapis z Excela, nowe serie] – serie odczytane źle (kg jako powtórzenia, sekundy jako powtórzenia itd.)
  const T = { text: true }; // tylko notatka, bez liczb
  const SETS = [
    ['10b4217bdf', '6b3d2967ed', '7fdd91dd81', '100 120 120', [{ kg: 100 }, { kg: 120 }, { kg: 120 }]],
    ['10b4217bdf', 'eb381d3713', '16e7822772', '10x100 105x8', [{ kg: 100, reps: 10 }, { kg: 105, reps: 8 }]],
    ['10b4217bdf', 'c751507428', '4ebf4fe782', '48x130 1s puq', [T]],
    ['cea546cebf', '55d923707f', 'b4bfbbce96', '36', [{ sec: 36 }]],
    ['cea546cebf', '1e2a9e3534', '8d0cfac101', '36lg', [{ kg: 36 }, { kg: 36, dup: true }, { kg: 36, dup: true }]],
    ['0443400709', '6dfd3bacb0', 'afbeb25b1c', '60', [{ sec: 60 }, { sec: 60, dup: true }, { sec: 60, dup: true }]],
    ['32e8322770', 'c440590663', '138e15dfdd', '60sx5kg', [{ kg: 5, sec: 60 }, { kg: 5, sec: 60 }, { kg: 5, sec: 60 }]],
    ['32e8322770', 'bc45f1ea7a', '138e15dfdd', '60sx5kg', [{ kg: 5, sec: 60 }, { kg: 5, sec: 60 }]],
    ['32e8322770', 'bc45f1ea7a', '138e15dfdd', '70sx5kg', [{ kg: 5, sec: 70 }]],
    ['32e8322770', 'a76c66c074', '1e92d10c27', '25,35.35', [{ kg: 25 }, { kg: 35 }, { kg: 35 }]],
    ['32e8322770', 'f25e6450e0', '1e92d10c27', '25,35,35', [{ kg: 25 }, { kg: 35 }, { kg: 35 }]],
    ['32e8322770', '6de7d5bdf5', '1e92d10c27', '25,35,37', [{ kg: 25 }, { kg: 35 }, { kg: 37 }]],
    ['32e8322770', '40310aae51', '1e92d10c27', '303538', [{ kg: 30 }, { kg: 35 }, { kg: 38 }]],
    ['32e8322770', '3f62745c51', '1e92d10c27', '30.40.', [{ kg: 30 }, { kg: 40 }]],
    ['32e8322770', '3f62745c51', 'e3e8bbff39', '2008,9,', [T]],
    ['32e8322770', '7ef00c24bb', '1e92d10c27', 'ostania 35', [T]],
    ['32e8322770', '7f808aa761', '659cd4cf3d', 'hip 12x 3012x40 12x40', [T]],
    ['32e8322770', '898ef98ad6', '61ddbc23ef', 'hit thrust 40 .50 50 x12', [T]],
    ['32e8322770', '97d91b4028', '8b019c4402', '22,22,25x1p', [{ kg: 22 }, { kg: 22 }, { kg: 25 }]],
    ['d304807b3f', '375bf14dad', 'fc8cbec410', 'krzeselko 60sx3', [T]],
    ['d304807b3f', '*', 'bb84c9e3d1', 'krzeselko kettle 4kg 60sx3', [T]],
    ['d304807b3f', '*', 'ae4905d55b', 'brzuch na bok kettle x1012kg', [{ kg: 10 }, { kg: 12 }]], // seria 1: 10 kg, seria 2: 12 kg
    ['c2353099d9', '7a169fe107', 'a3203cd9af', '60splus 5kg 40s I 10kg', [T]],
    ['c2353099d9', '362ba64f83', 'a3203cd9af', '15kgx40s, 40,60', [{ kg: 15, sec: 40 }, { kg: 15, sec: 40 }, { kg: 15, sec: 60 }]],
    ['31d649c669', 'd6e980de5b', 'efb02a07ed', 'wys 1612', [{ reps: 16, note: true }, { reps: 12, note: true }]],
  ];
  // ćwiczenia, których nazwy zniknęły z planu (w historii widać „?”) – przywracamy nazwy z arkusza
  const LOST = { '32e8322770': [['965805c198', 'Rozpiętki z hantlami'], ['4450de167c', 'Wejście na skrzynię (step up)'], ['8b019c4402', 'Ściąganie drążka do klatki'],
    ['0eb45208c2', 'Hip thrust ze sztangą'], ['4cf55fb6ed', 'Rozpiętki z hantlami'], ['cd29a32de9', 'Spacer farmera z hantlami'], ['be719b9553', 'Zakroki'],
    ['5ec8cdc116', 'Wiosłowanie hantlem jednorącz'], ['92d6d48d19', 'Prostowanie nogi na boksie']] };
  // puste treningi (przypadkowo uruchomione i od razu zamknięte)
  const EMPTY = [['10b4217bdf', 'mxdjbwbfty8gr'], ['6aa51f0716', 'mx4y5y713paju'], ['6aa51f0716', 'mx4y8a5msua7f'], ['0443400709', 'mx5qdvpfbhsz3']];

  function fixTargets(log) {
    for (const [cid, pid, eid, bad, reps] of TARGETS) {
      const c = cl(cid); if (!c) continue;
      const p = pl(c, pid), e = exIn(p, eid);
      if (e && e.target && e.target.sets === bad) { e.target = { sets: null, reps, raw: '' }; log.push(`${c.name}: ${p.name} – ${e.name}: ${bad} serii → domyślnie`); }
    }
  }
  function fixSets(log) {
    for (const [cid, sid, eid, raw, repl] of SETS) {
      const c = cl(cid); if (!c) continue;
      for (const s of c.sessions) {
        if (sid !== '*' && s.id !== sid) continue;
        for (const en of s.entries) {
          if (en.exId !== eid) continue;
          const idx = en.sets.map((x, i) => x.raw === raw ? i : -1).filter(i => i >= 0);
          if (!idx.length) continue;
          const note = !!en.sets[idx[0]].note;
          const fresh = repl.map(r => r.text ? { raw, note: true, text: true } : Object.assign({ raw }, note ? { note: true } : {}, r));
          en.sets = en.sets.slice(0, idx[0]).concat(fresh, en.sets.slice(idx[0]).filter(x => x.raw !== raw));
          log.push(`${c.name}: „${raw}” poprawione`);
        }
      }
    }
    // krzesełko: aplikacja podpowiadała „powtórzenia” 15/40/60 ze źle odczytanego Excela; to ćwiczenie na czas
    const m = cl('c2353099d9');
    if (m) for (const sid of ['mx4aldqoxbykq', 'mxeamgwhe1en6']) { const s = ses(m, sid); if (!s) continue;
      for (const en of s.entries) if (en.exId === 'a3203cd9af') for (const x of en.sets) if (x.sec && x.reps != null && x.kg === 20) { x.reps = null; log.push(`${m.name}: krzesełko – usunięte błędne powtórzenia`); } }
  }
  function fixLost(log) {
    for (const [cid, list] of Object.entries(LOST)) {
      const c = cl(cid); if (!c) continue; c.extraEx = c.extraEx || [];
      for (const [id, name] of list) if (!exById(c, id)) { c.extraEx.push({ id, name, target: null }); log.push(`${c.name}: przywrócona nazwa „${name}”`); }
    }
  }
  function fixEmpty(log) {
    for (const [cid, sid] of EMPTY) {
      const c = cl(cid); const s = ses(c, sid);
      if (s && !s.live && !s.entries.length) { c.sessions = c.sessions.filter(x => x !== s); log.push(`${c.name}: usunięty pusty trening`); }
    }
  }
  function fixPairOldA(log) {
    // „Trening A” bez przypisanej osoby to stary blok z Excela (hip 100/120/120) – to on startował ze 120 seriami
    const c = cl('10b4217bdf'), p = pl(c, '3767fe4862');
    if (p && !p.archived && !p.member) {
      const n = c.plans.filter(x => /^Starszy plan \d+$/.test(x.name)).length;
      p.name = `Starszy plan ${n + 1}`; p.archived = true; log.push(`${c.name}: stary „Trening A” → archiwum (${p.name})`);
    }
  }
  function dropIncompleteB(log) {
    // niepełny „Trening B” jednej osoby z pary (3 ćwiczenia) – do skasowania (decyzja Petera)
    const c = cl('6aa51f0716'), p = pl(c, 'f58b121bc0');
    if (!p || !p.member) return;
    const who = p.member;
    const used = c.sessions.some(s => s.entries.some(en => p.exercises.some(e => e.id === en.exId)));
    if (used) return; // gdyby jednak była historia – nie kasujemy
    c.plans = c.plans.filter(x => x !== p);
    for (const s of c.sessions) if (s.planIds && s.planIds[who] === p.id && !s.entries.some(en => en.member === who)) {
      delete s.planIds[who]; s.members = (s.members || []).filter(m => m !== who);
      if (s.members.length === 1) s.member = s.members[0];
    }
    log.push(`${c.name}: usunięty niepełny „Trening B” (${who})`);
  }
  function moveToPair(log) { // osobna karta osoby → jej para (osoba ma już miejsce w parze)
    const k = cl('8a9e58d40e'), w = cl('85c510a35b');
    if (!k || !w || k.archived) return;
    const first = norm(String(k.name || '').split(/\s+/)[0]);
    const who = (w.members || []).find(m => norm(m) === first), other = (w.members || []).find(m => m !== who);
    if (!who) return;
    const A = pl(k, 'f68e96472f'), B = pl(k, '069b171b02');
    if (!A || !B || w.plans.some(p => p.id === A.id || p.id === B.id)) return;
    const copy = o => JSON.parse(JSON.stringify(o));
    // w aplikacji plany były przesunięte (nagłówek „Trening A” wczytał się jako osobny plan): B → A, C → B
    const a = Object.assign(copy(A), { name: 'Trening A', member: who, imp: undefined });
    const b = Object.assign(copy(B), { name: 'Trening B', member: who, imp: undefined });
    // 4. ćwiczenie planu B wczytało się z kolumny rozgrzewki (scapular) – w arkuszu jest wyciskanie hantli nad głową siedząc
    const e4 = exIn(b, '692879d452');
    if (e4 && /scapular/i.test(e4.name)) { e4.name = 'Wyciskanie hantli nad głowę siedząc'; e4.target = { sets: 3, reps: '8-12', raw: '3x8-12' }; }
    w.plans.push(a, b);
    // rozgrzewka z arkusza tej osoby
    const warm = [['Cardio 5 min (3. strefa tętna)', '', ''], ['Otwarcie klatki', 'x12', 'https://youtube.com/shorts/CpU-j-NT3ek'], ['Rotacja w odcinku lędźwiowym (bez ręki, jak na filmiku)', 'x12', 'https://youtube.com/shorts/vMbXJdV2WE8'],
      ['Scapular shrugs', 'x12', 'https://youtube.com/shorts/HVv6LMhEOEc'], ['Banded scapular retractions', 'x12', 'https://youtube.com/shorts/1MaZsExnre4'], ['Hamstring mobility', 'x12', 'https://youtube.com/shorts/70X6nujeHiM']];
    w.warmup = w.warmup || [];
    for (const [name, dose, link] of warm) if (!w.warmup.some(x => norm(x.name) === norm(name))) w.warmup.push({ name, dose, link });
    w.notes = w.notes || [];
    for (const n of k.notes || []) { const t = who + ': ' + n; if (!w.notes.includes(t)) w.notes.push(t); }
    // na starej karcie nie było prawdziwych treningów (wczytana kolumna rozgrzewki + jeden pusty, otwarty dziś trening) – zostają w archiwum
    k.sessions = k.sessions.filter(s => !(s.live && s.entries.every(en => en.sets.every(x => x.kg == null && x.reps == null && x.sec == null))));
    k.archived = true;
    // plan drugiej osoby bez przypisania → ta osoba
    if (other) for (const p of w.plans) if (!p.member && norm(p.name).includes(norm(other).slice(0, 4))) p.member = other;
    log.push(`${k.name} → ${w.name} (plany A i B, rozgrzewka, notatki); stara karta w archiwum`);
  }

  // ---- 29.12.2026: nowy układ własnych treningów trenera (A wtorek, B czwartek, C piątek)
  // Wzór nowego A to trening z 29.12 zapisany w planie C. Zamieniamy zawartość planów, a nie ich nazwy:
  // historia zostaje pod swoimi nazwami, a „dziś kolej na” liczy się dalej poprawnie (A → B → C).
  const ABC = '2026-12-29-abc';
  function newAbc(log) { // zwraca false, gdy na tym urządzeniu nie ma jeszcze treningu z 29.12 albo plany wyglądają inaczej
    const c = (DB.clients || []).find(x => x.self); if (!c) return false;
    const A = pl(c, 'mx0sqoylezadz'), B = pl(c, 'mx0sqoyl6pr9t'), C = pl(c, 'mx0sqoylr2w0n'), today = ses(c, 'my8pepjdwpo96');
    if (!A || !B || !C || !today || today.live || today.planId !== C.id) return false;
    const DEADLIFT = 'mx0sqoylnkbos', ROW = 'mx0sqoylfo2ax', PALLOF = 'Core Palloff Press with Bund';
    const find = id => exById(c, id);
    const warm = p => p.exercises.slice(0, 3);
    const pallof = (c.extraEx || []).find(e => norm(e.name) === norm(PALLOF)) || { id: 'abc-pallof', name: PALLOF, mode: 'r' };
    const take = (id, ss) => { const e = id === pallof.id ? pallof : find(id); return e && Object.assign({}, e, { target: e.target || { sets: 2 }, ss }); };
    const same = (p, ids) => ids.every((id, i) => p.exercises[i] && p.exercises[i].id === id);
    if (!same(A, ['mx0sqoylksqnb', 'mx0sqoylnsewa', 'mx0sqoylekypu']) || !same(B, ['mx0sqoylx3mn7', 'mx0sqoylua3xt', 'mx0sqoylvfgcc']) || !same(C, ['mx0sqoylo7h3k', 'mx0sqoylcpacq', 'mx0sqoyl5l2on', DEADLIFT])) return false;

    const all = [A, B, C].flatMap(p => p.exercises).concat(c.extraEx || []);
    const nA = warm(A).concat(C.exercises.slice(3));
    const nB = warm(B).concat([take('mx0sqoyl388fd'), take('mx0sqoylsel3g', 'abc-b1'), take('mx0sqoylau7ur', 'abc-b1'), take('mx0sqoylb92oa', 'abc-b2'), take('mx0sqoylsbqkr', 'abc-b2')]);
    const nC = warm(C).concat([take('mx0sqoylzkjvs', 'abc-c1'), take(ROW, 'abc-c1'), take('mx0sqoyluxakl', 'abc-c2'), take('mx0sqoylth0vt', 'abc-c2'), take('mx0sqoyl01xae', 'abc-c3'), take(pallof.id, 'abc-c3'), take('mx0sqoyliu6j9')]);
    if (nB.concat(nC).some(e => !e)) return false;
    A.exercises = nA; B.exercises = nB; C.exercises = nC;
    // ćwiczenia, które wypadły z planów, zostają w „extraEx”, żeby historia miała ich nazwy
    const used = new Set(c.plans.flatMap(p => p.exercises.map(e => e.id))), seen = new Set();
    c.extraEx = all.filter(e => !used.has(e.id) && !seen.has(e.id) && seen.add(e.id));
    today.planId = A.id;
    log.push('Nowe plany A, B i C; trening z 29.12 przypisany do planu A');
    return true;
  }

  // ---- terminarz 30.12–17.01 (ostatni tydzień to deload): rower w środy i niedziele, siłownia we wtorek (A), czwartek (B) i piątek (C)
  const WEEKS = '2026-12-29-terminarz';
  function schedule(log) {
    if (!DB.clients.some(x => x.self)) return false;
    const ev = cal().events;
    for (const [id, from, date, dur, note] of [
      ['cl-2026-12-29-rower', '2026-12-29', '2026-12-30', 90, null], ['cl-2026-12-31-rower', '2026-12-31', '2027-01-03', 105, 'spokojnie, tętno do 140'],
      ['cl-2027-01-05-rower', '2027-01-05', '2027-01-06', 90, null], ['cl-2027-01-07-rower', '2027-01-07', '2027-01-10', 120, 'spokojnie, tętno do 140'],
      ['cl-2027-01-12-rower', '2027-01-12', '2027-01-13', 45, 'deload'], ['cl-2027-01-14-rower', '2027-01-14', '2027-01-17', 60, 'deload, spokojnie']]) {
      const e = ev.find(x => x.id === id);
      if (e && e.date === from && !e.done) { Object.assign(e, { date, dur, note: e.note || note }); log.push(`Rower ${from} → ${date}, ${dur} min`); } // przeniesione ręcznie – nie ruszamy
    }
    for (const [date, title, note] of [['2026-12-31', 'Trening B', 'po bieganiu'], ['2027-01-01', 'Trening C', null], ['2027-01-05', 'Trening A', 'po bieganiu'], ['2027-01-07', 'Trening B', 'po bieganiu'], ['2027-01-08', 'Trening C', null],
      ['2027-01-12', 'Trening A', 'deload, po bieganiu'], ['2027-01-14', 'Trening B', 'deload, po bieganiu'], ['2027-01-15', 'Trening C', 'deload']])
      if (!ev.some(e => e.date === date && e.type === 'sila')) { ev.push({ id: `abc-${date}`, date, type: 'sila', dur: null, km: null, title, note }); log.push(`Siłownia ${date}: ${title}`); }
    return true;
  }

  // ---- pierwsza lekcja pływania 8.01 o 11:00, przed siłownią
  const SWIM = '2027-01-08-basen';
  function swim(log) {
    if (!DB.clients.some(x => x.self)) return false;
    const ev = cal().events, date = '2027-01-08';
    if (ev.some(e => e.date === date && e.type === 'basen')) return true; // wpisana już ręcznie
    const gym = ev.findIndex(e => e.date === date && e.type === 'sila');
    const e = { id: 'basen-2027-01-08', date, type: 'basen', dur: null, km: null, title: 'Basen 11:00', note: 'pierwsza lekcja' };
    if (gym < 0) ev.push(e); // kalendarz pokazuje wpisy w kolejności na liście
    else { ev.splice(gym, 0, e); if (!ev[gym + 1].note) ev[gym + 1].note = 'po basenie'; }
    log.push('Basen 8 stycznia o 11:00, potem siłownia');
    return true;
  }

  // ---- ćwiczenia usunięte w edycji planu traciły nazwę w historii („?”) – przywracamy
  const NAMES = '2026-12-29-nazwy';
  function lostNames(log) {
    const c = DB.clients.find(x => x.self); if (!c) return false;
    c.extraEx = c.extraEx || [];
    for (const e of [{ id: 'mx0sqoyl01xae', name: 'Hollow rock', mode: 't' }, { id: 'mx0sqoyoscbyx', name: 'Core Palloff Press with Bund', mode: 'r' }])
      if (!exById(c, e.id) && c.sessions.some(s => s.entries.some(en => en.exId === e.id))) { c.extraEx.push(e); log.push(`Przywrócona nazwa „${e.name}”`); }
    return true;
  }

  function once(id, fn) { // true, gdy poprawka się wykonała
    if (DB.migrations.includes(id)) return false;
    const log = [];
    try { if (fn(log) === false) return false; } catch (e) { console.error('Migracja', id, e); return false; }
    DB.migrations.push(id);
    DB.migrationLog = (DB.migrationLog || []).concat([{ id, at: new Date().toISOString(), changes: log }]);
    console.info('Porządki w danych:', log);
    return true;
  }
  function run() {
    if (!DB || !DB.clients || DB.mode === 'client') return false;
    DB.migrations = DB.migrations || [];
    const a = once(ID, log => { fixTargets(log); fixSets(log); fixLost(log); fixEmpty(log); fixPairOldA(log); dropIncompleteB(log); moveToPair(log); });
    const b = once(ABC, newAbc);
    const w = once(WEEKS, schedule);
    const p = once(SWIM, swim);
    const n = once(NAMES, lostNames);
    return a || b || w || p || n;
  }
  return { run };
})();
