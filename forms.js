/* Formularze konsultacji: ankieta wstępna, ocena aparatu ruchu, pomiary ciała + Tanita */
'use strict';
const YN = ['Tak', 'Nie'];
const FORMS = {
  ankieta: {
    title: 'Ankieta wstępna', icon: '📝',
    sections: [
      { t: 'Dane podstawowe i kontaktowe', f: [
        { k: 'name', l: 'Imię i nazwisko', type: 'text' },
        { k: 'age', l: 'Wiek', type: 'num' },
        { k: 'birth', l: 'Data urodzenia', type: 'date' },
        { k: 'height', l: 'Wzrost (cm)', type: 'num' },
        { k: 'phone', l: 'Telefon', type: 'tel' },
        { k: 'email', l: 'Adres e-mail', type: 'email' }] },
      { t: 'Cele, motywacja i oczekiwania', f: [
        { k: 'goals', l: 'Główny cel współpracy (zaznacz; ⭐ = priorytet)', type: 'multi', prio: true, other: 'Inny cel', opts: [
          'Poprawa ogólnego stanu zdrowia i samopoczucia', 'Redukcja tkanki tłuszczowej / utrata wagi', 'Budowa masy mięśniowej / sylwetki', 'Wzrost siły',
          'Poprawa wydolności i kondycji', 'Lepsza sprawność w życiu codziennym', 'Przygotowanie do konkretnego wydarzenia sportowego',
          'Poprawa wyników w uprawianym sporcie/hobby', 'Redukcja stresu i napięcia'] },
        { k: 'why', l: 'Dlaczego ten cel jest ważny właśnie teraz? Co Cię zmotywowało?', type: 'area' },
        { k: 'pace', l: 'Jakich efektów oczekujesz?', type: 'radio', opts: ['Szybkich i intensywnych', 'Rozłożonych w czasie, ale trwałych i budujących zdrowy nawyk'] },
        { k: 'expect', l: 'Czego dokładnie oczekujesz od mojej pomocy jako trenera?', type: 'area' }] },
      { t: 'Styl życia i codzienne nawyki', f: [
        { k: 'work', l: 'Praca – rodzaj', type: 'radio', opts: ['Siedząca', 'Stojąca', 'Fizyczna', 'Mieszana'] },
        { k: 'hours', l: 'Godziny pracy', type: 'radio', opts: ['Stałe', 'Zmianowe', 'Nieregularne'] },
        { k: 'travel', l: 'Częste podróże / delegacje?', type: 'radio', opts: YN },
        { k: 'sleep', l: 'Średnia liczba godzin snu', type: 'num' },
        { k: 'sleepQ', l: 'Jakość snu (1–10)', type: 'scale', max: 10 },
        { k: 'stress', l: 'Średni poziom stresu (1–10)', type: 'scale', max: 10 },
        { k: 'hobby', l: 'Inne aktywności fizyczne i hobby', type: 'area' }] },
      { t: 'Doświadczenie treningowe', f: [
        { k: 'trained', l: 'Czy trenowałeś/aś kiedyś regularnie?', type: 'yn', det: 'Co i jak długo?' },
        { k: 'technique', l: 'Znajomość techniki ćwiczeń (1–5)', type: 'scale', max: 5 },
        { k: 'coach', l: 'Czy współpracowałeś/aś wcześniej z trenerem?', type: 'radio', opts: YN },
        { k: 'likes', l: 'Ćwiczenia / aktywności, które lubisz', type: 'area' },
        { k: 'dislikes', l: 'Ćwiczenia / aktywności, których nie lubisz', type: 'area' }] },
      { t: 'Stan zdrowia', health: true, f: [
        { k: 'chronic', l: 'Choroby przewlekłe (np. cukrzyca, nadciśnienie, tarczyca, astma)', type: 'yn', det: 'Jakie?', flag: 1 },
        { k: 'msk', l: 'Problemy z aparatem ruchu (bóle kręgosłupa, kolan, wady postawy)', type: 'yn', det: 'Jakie?', flag: 1 },
        { k: 'injuries', l: 'Przebyte kontuzje, urazy, operacje', type: 'yn', det: 'Jakie i kiedy?', flag: 1 },
        { k: 'meds', l: 'Przyjmowane na stałe leki', type: 'yn', det: 'Jakie?', flag: 1 },
        { k: 'supps', l: 'Stosowana suplementacja', type: 'yn', det: 'Jaka?' },
        { k: 'pregnancy', l: '(Dla kobiet) Ciąża, planowana ciąża lub okres połogu', type: 'radio', opts: ['Tak', 'Nie', 'Nie dotyczy'], flagIf: 'Tak' },
        { k: 'healthOther', l: 'Inne informacje o zdrowiu, o których powinienem wiedzieć', type: 'area', flag: 1 }] },
      { t: 'Podstawy żywienia', f: [
        { k: 'meals', l: 'Liczba posiłków w ciągu dnia', type: 'num' },
        { k: 'water', l: 'Średnia ilość wypijanej wody dziennie', type: 'text', ph: 'np. 2 l' },
        { k: 'allergies', l: 'Alergie lub nietolerancje pokarmowe', type: 'area', flag: 1 },
        { k: 'junk', l: 'Jak często jesz słodycze / fast-foody / słone przekąski?', type: 'text' }] },
      { t: 'Logistyka i preferencje', f: [
        { k: 'perWeek', l: 'Ile treningów w tygodniu realnie zrealizujesz?', type: 'num' },
        { k: 'days', l: 'Preferowane dni i godziny treningów', type: 'text' },
        { k: 'questions', l: 'Pytania do trenera', type: 'area' }] },
    ],
  },
  ocena: {
    title: 'Ocena aparatu ruchu', icon: '🧍',
    sections: [
      { t: '1. Wzorzec oddechowy (w leżeniu)', obs: 'Położenie dłoni na klatce piersiowej i brzuchu.', f: [
        { k: 'b1', l: 'Tor oddechowy', type: 'test', opts: ['Dominujący brzuszny (przeponowy)', 'Dominujący piersiowy'] },
        { k: 'b2', l: 'Oddech', type: 'test', opts: ['Spokojny i płynny', 'Krótki / nerwowy'] },
        { k: 'b3', l: 'Szyja / barki', type: 'test', opts: ['Brak widocznego napięcia', 'Widoczne napięcie'] },
        { k: 'bn', l: 'Uwagi', type: 'area', small: 1 }] },
      { t: '2. Przysiad (bez obciążenia)', obs: 'Ruch w pełnym zakresie, najpierw „naturalny”, potem po korekcie.', f: [
        { k: 's1', l: 'Stopy', type: 'test', opts: ['Płasko na podłożu', 'Odrywanie pięt', 'Pronacja (zapadanie)'] },
        { k: 's2', l: 'Kolana', type: 'test', opts: ['W linii ze stopami', 'Uciekają do środka (koślawość)'] },
        { k: 's3', l: 'Miednica', type: 'test', opts: ['Neutralna', 'Podwijanie na dole („butt wink”)'] },
        { k: 's4', l: 'Tułów', type: 'test', opts: ['Klatka piersiowa w górze', 'Nadmierne pochylenie'] },
        { k: 'sf', l: 'Subiektywne odczucia (gdzie czuł/a pracę?)', type: 'text' },
        { k: 'sn', l: 'Uwagi', type: 'area', small: 1 }] },
      { t: '3. Deadbug (martwy robak)', obs: 'Ruch przeciwległej ręki i nogi w leżeniu na plecach.', f: [
        { k: 'd1', l: 'Lędźwie', type: 'test', opts: ['Utrzymany kontakt z podłożem', 'Odrywają się'] },
        { k: 'd2', l: 'Miednica', type: 'test', opts: ['Stabilna', 'Kołysze się na boki'] },
        { k: 'd3', l: 'Brzuch', type: 'test', opts: ['Płaski', '„Stożkowanie” na linii pośrodkowej'] },
        { k: 'd4', l: 'Koordynacja', type: 'test', opts: ['Płynna i kontrolowana', 'Szarpana'] },
        { k: 'dn', l: 'Uwagi', type: 'area', small: 1 }] },
      { t: '4. ASLR (aktywne uniesienie prostej nogi)', obs: 'Unoszenie prostej nogi w leżeniu na plecach.', f: [
        { k: 'a0', l: 'Zakres (°)', type: 'lr', ph: '90', low: 70 },
        { k: 'a1', l: 'Miednica', type: 'test', opts: ['Stabilna', 'Podwija się (kompensacja)'] },
        { k: 'a2', l: 'Noga spoczynkowa', type: 'test', opts: ['Stabilna', 'Ugina się lub rotuje'] },
        { k: 'an', l: 'Uwagi', type: 'area', small: 1 }] },
      { t: '5. Wall angel (anioł na ścianie)', obs: 'Ruch ramion w górę i w dół w kontakcie ze ścianą.', f: [
        { k: 'w1', l: 'Co pierwsze traci kontakt ze ścianą?', type: 'test', opts: ['Nic – pełny kontakt', 'Lędźwie', 'Głowa', 'Ręce'] },
        { k: 'w2', l: 'Kręgosłup piersiowy', type: 'test', opts: ['Płasko', 'Duża przestrzeń (sztywność)'] },
        { k: 'w3', l: 'Łopatki', type: 'test', opts: ['Kontrolowane', 'Unoszą się do uszu'] },
        { k: 'wn', l: 'Uwagi', type: 'area', small: 1 }] },
      { t: '6. Rotacja tułowia (siad, roller i rurka PCV)', obs: 'Skręt tułowia w obie strony z ustabilizowaną miednicą.', f: [
        { k: 'r1', l: 'Symetria', type: 'test', opts: ['Pełna symetria', 'Ograniczenie w lewo', 'Ograniczenie w prawo'] },
        { k: 'r2', l: 'Ruch', type: 'test', opts: ['Czysta rotacja', 'Kompensacja przez pochylenie boczne'] },
        { k: 'r3', l: 'Miednica / nogi', type: 'test', opts: ['Stabilne', 'Ruchy kompensacyjne'] },
        { k: 'rn', l: 'Uwagi', type: 'area', small: 1 }] },
      { t: '7. Test pchania (pompka na podwyższeniu)', obs: 'Ruch odpychania z zachowaniem linii ciała.', f: [
        { k: 'p1', l: 'Łopatki', type: 'test', opts: ['Prawidłowa praca (retrakcja/protrakcja)', '„Odstają” (skrzydlate)'] },
        { k: 'p2', l: 'Tułów', type: 'test', opts: ['Ciało w jednej linii', 'Opadanie bioder'] },
        { k: 'p3', l: 'Barki', type: 'test', opts: ['Daleko od uszu', '„Uciekają” do uszu'] },
        { k: 'pn', l: 'Uwagi', type: 'area', small: 1 }] },
      { t: '8. Test przyciągania (wiosłowanie gumą jednorącz)', obs: 'Ruch przyciągania gumy jednorącz.', f: [
        { k: 'g1', l: 'Inicjacja ruchu', type: 'test', opts: ['Z łopatki', 'Z ramienia (bicepsa)'] },
        { k: 'g2', l: 'Kontrola', type: 'test', opts: ['Pełna kontrola ekscentryczna', 'Bezwładne „puszczanie” gumy'] },
        { k: 'g3', l: 'Postawa', type: 'test', opts: ['Stabilna', 'Kompensacja tułowiem'] },
        { k: 'gn', l: 'Uwagi', type: 'area', small: 1 }] },
      { t: 'Podsumowanie', f: [{ k: 'sum', l: 'Wnioski i priorytety do pracy', type: 'area' }] },
    ],
  },
  obwody: {
    title: 'Obwody ciała', icon: '📏', meas: 1,
    sections: [
      { t: 'Obwody (cm)', f: [
        { k: 'chest', l: 'Klatka piersiowa', type: 'num', u: 'cm' },
        { k: 'biceps', l: 'Biceps', type: 'num', u: 'cm' },
        { k: 'waist', l: 'Talia (przy pępku)', type: 'num', u: 'cm', down: 1 },
        { k: 'thigh', l: 'Udo', type: 'num', u: 'cm' },
        { k: 'hips', l: 'Biodra (najszerszy punkt pośladków)', type: 'num', u: 'cm', down: 1, extra: 1 },
        { k: 'waistMin', l: 'Talia w najwęższym miejscu', type: 'num', u: 'cm', down: 1, extra: 1 },
        { k: 'calf', l: 'Łydka', type: 'num', u: 'cm', extra: 1 }] },
      { t: 'Uwagi', f: [{ k: 'note', l: 'Uwagi do pomiaru', type: 'area', small: 1 }] },
    ],
  },
  tanita: {
    title: 'Tanita – skład ciała', icon: '⚖️', meas: 1,
    sections: [
      { t: 'Skład ciała', f: [
        { k: 'weight', l: 'Masa ciała', type: 'num', u: 'kg' },
        { k: 'fatPct', l: 'Tkanka tłuszczowa', type: 'num', u: '%', down: 1 },
        { k: 'fatKg', l: 'Masa tłuszczu', type: 'num', u: 'kg', down: 1 },
        { k: 'muscle', l: 'Masa mięśniowa', type: 'num', u: 'kg', up: 1 },
        { k: 'ffm', l: 'Masa beztłuszczowa (FFM)', type: 'num', u: 'kg', up: 1 },
        { k: 'water', l: 'Woda w organizmie', type: 'num', u: '%' },
        { k: 'bone', l: 'Masa kostna', type: 'num', u: 'kg' },
        { k: 'visceral', l: 'Tłuszcz trzewny (poziom)', type: 'num', u: '', down: 1 },
        { k: 'bmr', l: 'Przemiana materii (BMR)', type: 'num', u: 'kcal' },
        { k: 'metaAge', l: 'Wiek metaboliczny', type: 'num', u: 'lat', down: 1 },
        { k: 'bmi', l: 'BMI', type: 'num', u: '' },
        { k: 'protein', l: 'Białko (proteiny)', type: 'num', u: 'kg', up: 1, extra: 1 },
        { k: 'tbw', l: 'Woda całkowita (TBW)', type: 'num', u: 'kg', extra: 1 },
        { k: 'ecw', l: 'Woda pozakomórkowa (ECW)', type: 'num', u: 'kg', extra: 1 },
        { k: 'icw', l: 'Woda wewnątrzkomórkowa (ICW)', type: 'num', u: 'kg', up: 1, extra: 1 },
        { k: 'ecwTbw', l: 'ECW/TBW', type: 'num', u: '%', down: 1, extra: 1 },
        { k: 'phase', l: 'Kąt fazowy', type: 'num', u: '°', up: 1, extra: 1 },
        { k: 'physique', l: 'Ocena budowy ciała (1–9)', type: 'num', u: '' }] },
      { t: 'Tanita – analiza segmentalna', onlyIf: 1, f: [
        { k: 'segFatRA', l: 'Tłuszcz – prawa ręka', type: 'num', u: '%', down: 1 }, { k: 'segFatLA', l: 'Tłuszcz – lewa ręka', type: 'num', u: '%', down: 1 },
        { k: 'segFatRL', l: 'Tłuszcz – prawa noga', type: 'num', u: '%', down: 1 }, { k: 'segFatLL', l: 'Tłuszcz – lewa noga', type: 'num', u: '%', down: 1 },
        { k: 'segFatT', l: 'Tłuszcz – tułów', type: 'num', u: '%', down: 1 },
        { k: 'segMusRA', l: 'Mięśnie – prawa ręka', type: 'num', u: 'kg', up: 1 }, { k: 'segMusLA', l: 'Mięśnie – lewa ręka', type: 'num', u: 'kg', up: 1 },
        { k: 'segMusRL', l: 'Mięśnie – prawa noga', type: 'num', u: 'kg', up: 1 }, { k: 'segMusLL', l: 'Mięśnie – lewa noga', type: 'num', u: 'kg', up: 1 },
        { k: 'segMusT', l: 'Mięśnie – tułów', type: 'num', u: 'kg', up: 1 }] },
      { t: 'Uwagi', f: [{ k: 'note', l: 'Warunki pomiaru, samopoczucie, cykl itp.', type: 'area' }] },
    ],
  },
};
const MEAS = ['obwody', 'tanita'];
const measKeys = type => FORMS[type].sections.filter(x => !x.onlyIf).flatMap(x => x.f).filter(fd => fd.type === 'num');
const MEASURE_KEYS = measKeys('obwody').concat(measKeys('tanita'));
const ALL_MEAS_FIELDS = MEAS.flatMap(t => FORMS[t].sections.flatMap(x => x.f));
// ankieta: pola osobiste nigdy nie są wspólne w parze
FORMS.ankieta.share = 1;
FORMS.ankieta.sections[0].f.forEach(fd => fd.personal = 1);
FORMS.ankieta.sections.forEach(sec => sec.f.forEach(fd => { if (fd.k === 'pregnancy') fd.personal = 1; }));

// ---------------------------------------------------------- dane
function migrateForms(c) { // dawne „pomiary” (obwody + Tanita razem) → dwa osobne wpisy
  const ob = new Set(FORMS.obwody.sections.flatMap(x => x.f).map(fd => fd.k));
  const out = [];
  for (const f of c.forms) {
    if (f.type !== 'pomiary') { out.push(f); continue; }
    const A = {}, B = {};
    for (const [k, v] of Object.entries(f.a)) (ob.has(k) && k !== 'note' ? A : B)[k] = v;
    const has = o => Object.entries(o).some(([k, v]) => k !== 'height' && v != null && v !== '');
    if (has(A)) out.push({ ...f, id: f.id, type: 'obwody', a: A, src: undefined });
    if (has(B) || !has(A)) out.push({ ...f, id: has(A) ? nid() : f.id, type: 'tanita', a: B });
  }
  c.forms = out; save();
}
function formsOf(c, type, member) {
  if (c.forms && c.forms.some(f => f.type === 'pomiary')) migrateForms(c);
  const types = type === 'pomiary' ? MEAS : type ? [type] : null;
  return (c.forms || []).filter(f => (!types || types.includes(f.type)) && (!member || !f.member || f.member === member)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}
function groupOf(c, f) {
  if (!f.gid) return [f];
  const g = (c.forms || []).filter(x => x.gid === f.gid), ord = c.members || [];
  return g.sort((x, y) => ord.indexOf(x.member) - ord.indexOf(y.member));
}
function prevOf(c, f) {
  return formsOf(c, f.type, f.member).filter(x => x.id !== f.id && (!f.member || x.member === f.member) && (x.date || '') < (f.date || '')).sort((x, y) => (y.date || '').localeCompare(x.date || ''))[0] || null;
}
function formEmpty(f) {
  return !Object.entries(f.a).some(([k, v]) => !['name', 'height'].includes(k) && v != null && v !== '' && !(Array.isArray(v) && !v.length));
}
function newForm(c, type, member) {
  const today = new Date().toISOString().slice(0, 10);
  const who = (c.members || []).length >= 2 ? c.members : [member || null], gid = who.length > 1 ? nid() : undefined, made = [];
  for (const m of who) {
    const f = { id: nid(), type, date: today, member: m, a: {} };
    if (gid) { f.gid = gid; f.shared = {}; }
    if (type === 'ankieta') { f.a.name = m || c.name; const prev = formsOf(c, 'ankieta', m).find(x => !m || x.member === m); if (prev) for (const k of ['age', 'birth', 'height', 'phone', 'email']) if (prev.a[k]) f.a[k] = prev.a[k]; }
    (c.forms = c.forms || []).push(f); made.push(f);
  }
  save(true);
  go(`#/c/${c.id}/f/${made[0].id}`);
}
const PHYSIQUE = ['', 'Ukryta otyłość', 'Otyły', 'Silnie zbudowany', 'Niewysportowany', 'Normalny', 'Standardowo umięśniony', 'Szczupły', 'Szczupły, umięśniony', 'Bardzo umięśniony'];
function fieldValueText(fd, a) {
  const v = a[fd.k];
  if (fd.k === 'physique' && PHYSIQUE[parseNum(v)]) return `${parseNum(v)} – ${PHYSIQUE[parseNum(v)]}`;
  if (fd.type === 'multi') {
    const arr = (v || []).slice(); if (a[fd.k + '_o']) arr.push(`${fd.other}: ${a[fd.k + '_o']}`);
    return arr.map(x => (a[fd.k + '_p'] === x ? '⭐ ' : '') + x).join('; ');
  }
  if (fd.type === 'yn') return v ? (v === 'Tak' && a[fd.k + '_d'] ? `Tak – ${a[fd.k + '_d']}` : v) : '';
  if (fd.type === 'lr') return (a[fd.k + '_p'] || a[fd.k + '_l']) ? `P: ${a[fd.k + '_p'] || '–'} · L: ${a[fd.k + '_l'] || '–'}` : '';
  if (fd.type === 'scale') return v ? `${v}/${fd.max}` : '';
  if (fd.type === 'num' && v != null && v !== '') return `${parseNum(v) != null ? fmtNum(parseNum(v)) : v}${fd.u ? ' ' + fd.u : ''}`;
  return v == null ? '' : String(v);
}
// uwagi zdrowotne i wnioski z oceny
function healthFlags(f) {
  const out = []; if (!f) return out;
  for (const sec of FORMS.ankieta.sections) for (const fd of sec.f) {
    if (!fd.flag && !fd.flagIf) continue;
    const v = f.a[fd.k];
    if (fd.type === 'yn' && v === 'Tak') out.push(`${fd.l.split('(')[0].trim()}: ${f.a[fd.k + '_d'] || 'tak'}`);
    else if (fd.type === 'area' && v && v.trim()) out.push(`${fd.l.split('(')[0].replace(/, o których.*$/, '').trim()}: ${v.trim()}`);
    else if (fd.flagIf && v === fd.flagIf) out.push(fd.l.replace(/^\(Dla kobiet\)\s*/, ''));
  }
  return out;
}
function assessFindings(f) {
  const out = []; if (!f) return out;
  for (const sec of FORMS.ocena.sections) for (const fd of sec.f) {
    if (fd.type === 'test' && f.a[fd.k] && f.a[fd.k] !== fd.opts[0]) out.push(`${sec.t.replace(/^\d+\.\s*/, '').replace(/\s*\(.*\)/, '')} – ${fd.l.toLowerCase()}: ${f.a[fd.k]}`);
    if (fd.type === 'lr') for (const s of ['p', 'l']) { const v = parseFloat(f.a[fd.k + '_' + s]); if (v && fd.low && v < fd.low) out.push(`ASLR ${s === 'p' ? 'prawa' : 'lewa'}: ${v}° (ograniczony zakres)`); }
  }
  return out;
}

// ---------------------------------------------------------- edycja formularza (jedna osoba lub para na jednej karcie)
function renderForm(c, fid) {
  const f0 = (c.forms || []).find(x => x.id === fid); if (!f0) return go('#/c/' + c.id);
  const G = groupOf(c, f0), multi = G.length > 1, S = FORMS[f0.type];
  const isShared = fd => multi && S.share && !fd.personal && !!(G[0].shared || {})[fd.k];
  const tg = fi => fi === 'all' ? G : [G[fi]];
  const base = fi => G[fi === 'all' ? 0 : fi].a;
  const prevs = G.map(f => S.meas ? prevOf(c, f) : null);
  const control = (fd, fi) => {
    const a = base(fi), v = a[fd.k], d = `data-fi="${fi}"`;
    if (fd.type === 'area') return `<textarea class="inp" ${d} data-f="${fd.k}" style="min-height:${fd.small || multi ? 60 : 90}px">${esc(v || '')}</textarea>`;
    if (fd.type === 'radio' || fd.type === 'test') return `<div class="chips">${fd.opts.map((o, i) => `<button class="opt ${v === o ? 'on' : ''} ${fd.type === 'test' && i > 0 && v === o ? 'bad' : ''}" ${d} data-r="${fd.k}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    if (fd.type === 'yn') return `<div class="chips">${YN.map(o => `<button class="opt ${v === o ? 'on' : ''}" ${d} data-r="${fd.k}" data-v="${o}">${o}</button>`).join('')}</div>${v === 'Tak' ? `<input class="inp" ${d} data-f="${fd.k}_d" placeholder="${esc(fd.det || 'Szczegóły')}" value="${esc(a[fd.k + '_d'] || '')}" style="margin-top:6px">` : ''}`;
    if (fd.type === 'scale') return `<div class="chips">${Array.from({ length: fd.max }, (_, i) => `<button class="opt sq ${String(v) === String(i + 1) ? 'on' : ''}" ${d} data-r="${fd.k}" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`;
    if (fd.type === 'multi') { const arr = v || [];
      return fd.opts.map(o => `<div class="row" style="padding:3px 0"><button class="opt ${arr.includes(o) ? 'on' : ''}" ${d} data-m="${fd.k}" data-v="${esc(o)}" style="flex:1;text-align:left">${esc(o)}</button>${fd.prio ? `<button class="ib" ${d} data-pr="${fd.k}" data-v="${esc(o)}" style="opacity:${a[fd.k + '_p'] === o ? 1 : .3}">⭐</button>` : ''}</div>`).join('')
        + (fd.other ? `<input class="inp" ${d} data-f="${fd.k}_o" placeholder="${esc(fd.other)} (jaki?)" value="${esc(a[fd.k + '_o'] || '')}" style="margin-top:4px">` : ''); }
    if (fd.type === 'lr') return `<div class="row"><input class="inp" inputmode="decimal" ${d} data-f="${fd.k}_p" placeholder="Prawa" value="${esc(a[fd.k + '_p'] || '')}"><input class="inp" inputmode="decimal" ${d} data-f="${fd.k}_l" placeholder="Lewa" value="${esc(a[fd.k + '_l'] || '')}"></div>`;
    const t = fd.type === 'num' ? 'inputmode="decimal"' : fd.type === 'date' ? 'type="date"' : fd.type === 'tel' ? 'type="tel"' : fd.type === 'email' ? 'type="email"' : '';
    const pv = fi !== 'all' && prevs[fi] ? parseNum(prevs[fi].a[fd.k]) : null;
    return `<input class="inp" ${t} ${d} data-f="${fd.k}" value="${esc(typeof v === 'number' ? fmtNum(v) : v ?? '')}" placeholder="${esc(pv != null ? 'poprzednio ' + fmtNum(pv) : fd.ph || '')}">`;
  };
  const fld = fd => {
    const canShare = multi && S.share && !fd.personal, sh = isShared(fd);
    const lab = `<div class="flab"><span>${esc(fd.l)}${fd.u ? ` (${fd.u})` : ''}${fd.extra ? ' <i class="xtra">dodatkowo</i>' : ''}</span>${canShare ? `<button class="shr ${sh ? 'on' : ''}" data-sh="${fd.k}">${sh ? '🔗 wspólne' : '🔗 wspólne?'}</button>` : ''}</div>`;
    if (!multi) return `<div class="field">${lab}${control(fd, 0)}</div>`;
    if (sh) return `<div class="field">${lab}${control(fd, 'all')}</div>`;
    if (fd.type === 'num') return `<div class="field">${lab}<div class="mgrid">${G.map((g, i) => `<div><b style="color:${memberColor(c, g.member)}">${esc(g.member)}</b>${control(fd, i)}</div>`).join('')}</div></div>`;
    const compact = ['text', 'tel', 'email', 'date', 'lr'].includes(fd.type);
    return `<div class="field">${lab}${G.map((g, i) => `<div class="${compact ? 'mrow' : 'mblk'}"><b style="color:${memberColor(c, g.member)}">${esc(g.member)}</b>${compact ? `<div class="grow">${control(fd, i)}</div>` : control(fd, i)}</div>`).join('')}</div>`;
  };
  const anyVal = (sec) => sec.f.some(fd => G.some(g => g.a[fd.k] != null && g.a[fd.k] !== ''));
  const changes = S.meas ? G.map((g, i) => { const cs = changeSummary(prevs[i], g); return cs.length ? `<div class="card"><b>📊 ${multi ? esc(g.member) + ' – z' : 'Z'}miany od ${fmtDate(prevs[i].date)}</b>${cs.map(x => `<div class="small" style="margin-top:4px">• ${esc(x)}</div>`).join('')}</div>` : ''; }).join('') : '';
  const bmi = f0.type === 'tanita' ? G.map(g => { const an = formsOf(c, 'ankieta', g.member).find(x => !g.member || x.member === g.member); const h = parseNum(g.a.height) || (an && parseNum(an.a.height)), w = parseNum(g.a.weight);
    return h && w ? `<div class="small muted">BMI z wagi i wzrostu${multi ? ' – ' + esc(g.member) : ''}: <b>${(w / Math.pow(h / 100, 2)).toFixed(1)}</b></div>` : ''; }).join('') : '';
  $app.innerHTML = `${topBar(S.icon + ' ' + S.title, { back: 1, right: `<button class="ib" id="fm">⋯</button>` })}<main>
  <div class="row" style="margin-bottom:8px"><label class="field grow" style="margin:0"><span>Data</span><input class="inp" type="date" id="fdate" value="${esc(f0.date || '')}"></label>
  ${!multi && (c.members || []).length ? `<label class="field grow" style="margin:0"><span>Osoba</span><select class="inp" id="fmem"><option value="">—</option>${c.members.map(m => `<option ${f0.member === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>` : ''}</div>
  <div class="small muted" style="margin-bottom:8px">${multi ? '👥 ' + G.map(g => esc(g.member)).join(' + ') + (S.share ? ' · „🔗 wspólne” = jedna odpowiedź dla obojga' : '') : esc(c.name)} · zapisuje się automatycznie</div>
  ${f0.type === 'tanita' ? `<div class="row" style="gap:6px;margin-bottom:8px;flex-wrap:wrap">${G.map((g, i) => `<button class="btn sm grow" data-tan="${i}">📥 Plik Tanity${multi ? ' – ' + esc(g.member) : ''}</button>`).join('')}</div>` : ''}
  ${changes}
  ${S.sections.filter(sec => !sec.onlyIf || anyVal(sec)).map(sec => `<div class="sec">${esc(sec.t)}</div>${sec.obs ? `<div class="tiny muted" style="margin:-4px 2px 8px">${esc(sec.obs)}</div>` : ''}<div class="card">${sec.f.map(fld).join('')}</div>`).join('')}
  ${bmi ? `<div style="margin-bottom:10px">${bmi}</div>` : ''}
  <div class="row"><button class="btn grow" id="fpdf">📄 PDF</button><button class="btn p grow" id="fok">✓ Gotowe</button></div></main>`;
  const rerender = () => { const y = scrollY; renderForm(c, fid); scrollTo(0, y); };
  const fiOf = el => el.dataset.fi === 'all' ? 'all' : +el.dataset.fi;
  $app.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { tg(fiOf(i)).forEach(g => g.a[i.dataset.f] = i.value); save(); });
  $app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const k = b.dataset.r, fi = fiOf(b), nv = base(fi)[k] === b.dataset.v ? null : b.dataset.v; tg(fi).forEach(g => g.a[k] = nv); save(); rerender(); });
  $app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const k = b.dataset.m, fi = fiOf(b), arr = (base(fi)[k] || []).slice(), i = arr.indexOf(b.dataset.v); i < 0 ? arr.push(b.dataset.v) : arr.splice(i, 1); tg(fi).forEach(g => g.a[k] = arr.slice()); save(); rerender(); });
  $app.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { const k = b.dataset.pr, fi = fiOf(b), a = base(fi), p = a[k + '_p'] === b.dataset.v ? null : b.dataset.v, arr = (a[k] || []).slice(); if (p && !arr.includes(p)) arr.push(p); tg(fi).forEach(g => { g.a[k + '_p'] = p; g.a[k] = arr.slice(); }); save(); rerender(); });
  $app.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { const k = b.dataset.sh, on = !(G[0].shared || {})[k];
    G.forEach(g => (g.shared = g.shared || {})[k] = on);
    if (on) { const src = G.find(g => Object.keys(g.a).some(x => (x === k || x.startsWith(k + '_')) && g.a[x] != null && g.a[x] !== '' && !(Array.isArray(g.a[x]) && !g.a[x].length))) || G[0];
      for (const x of Object.keys(src.a)) if (x === k || x.startsWith(k + '_')) G.forEach(g => g.a[x] = Array.isArray(src.a[x]) ? src.a[x].slice() : src.a[x]); }
    save(); rerender(); });
  document.getElementById('fdate').onchange = e => { G.forEach(g => g.date = e.target.value); save(); };
  const fm = document.getElementById('fmem'); if (fm) fm.onchange = () => { f0.member = fm.value || null; save(); };
  $app.querySelectorAll('[data-tan]').forEach(b => b.onclick = () => { const g = G[+b.dataset.tan]; tanitaImport(c, g.member, g, () => rerender()); });
  document.getElementById('fok').onclick = () => {
    if (multi) { const empty = G.filter(formEmpty); if (empty.length && empty.length < G.length) c.forms = c.forms.filter(x => !empty.includes(x)); }
    save(true); location.replace('#/c/' + c.id); };
  document.getElementById('fpdf').onclick = () => Report.formPdf(c, f0);
  document.getElementById('fm').onclick = () => menu([
    { label: 'Zapisz / wyślij PDF', icon: '📄', fn: () => Report.formPdf(c, f0) },
    { label: multi ? 'Usuń (obie osoby)' : 'Usuń', icon: '🗑️', danger: 1, fn: () => confirmBox(`Usunąć: ${S.title.toLowerCase()} z ${f0.date}?`, () => { c.forms = c.forms.filter(x => !G.includes(x)); save(true); location.replace('#/c/' + c.id); }) }]);
}

// ---------------------------------------------------------- profil podopiecznego
function spark(vals, w = 90, h = 26, color = 'var(--accent)') {
  const v = vals.filter(x => x != null && !isNaN(x)); if (v.length < 2) return '';
  const mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1;
  const pts = v.map((x, i) => `${(i / (v.length - 1) * (w - 4) + 2).toFixed(1)},${(h - 3 - (x - mn) / r * (h - 6)).toFixed(1)}`).join(' ');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="flex:none"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
function deltaHtml(fd, d) {
  if (!d || Math.abs(d) < 0.005) return '<span class="tiny muted">±0</span>';
  const good = fd.down ? d < 0 : fd.up ? d > 0 : null;
  const col = good == null ? 'var(--muted)' : good ? 'var(--ok,#2fbf71)' : 'var(--warn,#f0a020)';
  return `<span class="tiny" style="color:${col};font-weight:700">${d > 0 ? '+' : '−'}${fmtNum(Math.abs(d))}</span>`;
}
function measureSeries(c, member, type) { // od najstarszych
  return formsOf(c, type, member).filter(f => !member || !f.member || f.member === member).filter(f => !formEmpty(f)).reverse();
}
function strengthProgress(c, member, limit = 8) {
  const ses = sortedSessions(c).slice().reverse().filter(s => !s.live);
  const map = new Map();
  for (const s of ses) for (const en of s.entries) {
    if (member && en.member && en.member !== member) continue;
    if (member && !en.member && s.member && s.member !== member) continue;
    const best = Math.max(...en.sets.filter(x => cleanSet(x) && x.kg != null && x.type !== 'W').map(x => +x.kg), -Infinity);
    if (!isFinite(best) || best <= 0) continue;
    const nm = exName(c, en.exId), k = norm(nm);
    if (!map.has(k)) map.set(k, { name: nm, vals: [] });
    map.get(k).vals.push(best);
  }
  return [...map.values()].filter(x => x.vals.length >= 2).sort((a, b) => b.vals.length - a.vals.length).slice(0, limit)
    .map(x => ({ ...x, first: x.vals[0], last: x.vals[x.vals.length - 1], max: Math.max(...x.vals) }));
}
function trainFreq(c, member) {
  const now = Date.now(), d = s => s.date ? (now - new Date(s.date)) / 864e5 : Infinity;
  const ss = c.sessions.filter(s => !s.live && (!member || !s.member || s.member === member || (s.members || []).includes(member)));
  return { w4: ss.filter(s => d(s) <= 28).length, w12: ss.filter(s => d(s) <= 84).length, all: ss.length, last: ss.filter(s => s.date).map(s => s.date).sort().pop() };
}
function ageOf(a) {
  if (a.birth) { const b = new Date(a.birth), n = new Date(); let y = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) y--; if (y > 0 && y < 110) return y; }
  return a.age || null;
}
function profileData(c, member) {
  const an = formsOf(c, 'ankieta', member)[0], oc = formsOf(c, 'ocena', member)[0];
  const ob = measureSeries(c, member, 'obwody'), ta = measureSeries(c, member, 'tanita');
  return { an, oc, ob, ta, flags: healthFlags(an), finds: assessFindings(oc), str: strengthProgress(c, member), fr: trainFreq(c, member) };
}
function clientProfile(c) {
  const mem = (c.members || []).length ? (ui.pm && ui.pm[c.id]) || c.members[0] : null;
  const P = profileData(c, mem), a = P.an ? P.an.a : {};
  const goal = P.an ? (a.goals_p || (a.goals || [])[0] || a.goals_o) : null;
  const age = ageOf(a);
  let h = '';
  if (mem) h += `<div class="chips" style="margin-bottom:10px">${c.members.map(m => `<button class="opt ${m === mem ? 'on' : ''}" data-pm="${esc(m)}">${esc(m)}</button>`).join('')}</div>`;
  h += `<div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap">
    <button class="btn sm grow" data-nf="ankieta">📝 Ankieta</button><button class="btn sm grow" data-nf="ocena">🧍 Ocena ruchu</button><button class="btn sm grow" data-nf="obwody">📏 Obwody</button></div>
  <div class="row" style="gap:8px;margin:-4px 0 12px"><button class="btn sm grow" data-nf="tanita">⚖️ Tanita – wpisz</button><button class="btn sm grow" id="ptan">📥 Tanita – z pliku${mem ? ' (' + esc(mem) + ')' : ''}</button></div>`;
  const due = measureDue(c).find(d => (d.member || null) === (mem || null));
  if (due && due.due) h += `<div class="small ${due.days <= 7 ? 'hl' : 'muted'}" style="margin:-4px 2px 10px">📅 Następny pomiar: ${dueText(due)}</div>`;
  // karta osobowa
  h += `<div class="card"><div style="font-weight:800;font-size:17px">${esc(a.name || mem || c.name)}</div>
    <div class="small muted">${[age ? age + ' lat' : '', a.height ? a.height + ' cm' : '', a.work ? 'praca ' + a.work.toLowerCase() : '', a.perWeek ? a.perWeek + '× / tydz.' : ''].filter(Boolean).join(' · ') || 'Brak ankiety – wypełnij, aby uzupełnić profil'}</div>
    ${a.phone || a.email ? `<div class="row" style="margin-top:8px;gap:8px">${a.phone ? `<a class="btn sm" href="tel:${esc(a.phone.replace(/\s/g, ''))}">📞 ${esc(a.phone)}</a>` : ''}${a.email ? `<a class="btn sm ell" href="mailto:${esc(a.email)}">✉️ ${esc(a.email)}</a>` : ''}</div>` : ''}
    ${goal ? `<div style="margin-top:10px"><span class="tiny muted">GŁÓWNY CEL</span><div style="font-weight:700">🎯 ${esc(goal)}</div>${(a.goals || []).filter(g => g !== goal).length ? `<div class="tiny muted">też: ${esc(a.goals.filter(g => g !== goal).join(', '))}</div>` : ''}</div>` : ''}
    ${a.days ? `<div class="tiny muted" style="margin-top:6px">🗓️ ${esc(a.days)}</div>` : ''}</div>`;
  if (P.flags.length) h += `<div class="card flag"><b>⚠️ Zdrowie – uwaga</b>${P.flags.map(f => `<div class="small" style="margin-top:4px">• ${esc(f)}</div>`).join('')}</div>`;
  if (P.oc) h += `<div class="card"><div class="row"><b class="grow">🧍 Do pracy (ocena ${fmtDate(P.oc.date)})</b></div>${P.finds.length ? P.finds.map(f => `<div class="small" style="margin-top:4px">• ${esc(f)}</div>`).join('') : '<div class="small muted">Wszystkie testy prawidłowe 👍</div>'}${P.oc.a.sum ? `<div class="small" style="margin-top:8px;white-space:pre-wrap"><b>Wnioski:</b> ${esc(P.oc.a.sum)}</div>` : ''}</div>`;
  // pomiary: obwody i Tanita osobno
  const mtab = (ms, type, title) => {
    if (!ms.length) return '';
    const first = ms[0], last = ms[ms.length - 1];
    const rows = measKeys(type).filter(fd => ms.some(m => parseNum(m.a[fd.k]) != null)).map(fd => {
      const vals = ms.map(m => parseNum(m.a[fd.k])); const lv = parseNum(last.a[fd.k]), fv = vals.find(v => v != null);
      return `<div class="list-i" style="padding:7px 0"><div class="grow small">${esc(fd.l.replace(/\s*\(.*\)/, ''))}</div>${spark(vals, 70, 22)}<div style="min-width:74px;text-align:right"><b>${lv != null ? fmtNum(lv) : '–'}</b>${fd.k === 'physique' && PHYSIQUE[lv] ? `<br><span class="tiny muted">${PHYSIQUE[lv]}</span>` : ''} <span class="tiny muted">${fd.u || ''}</span><br>${ms.length > 1 && lv != null && fv != null ? deltaHtml(fd, lv - fv) : ''}</div></div>`;
    }).join('');
    return `<div class="sec">${title} ${ms.length > 1 ? `<span style="text-transform:none;font-weight:500">(${fmtDate(first.date)} → ${fmtDate(last.date)})</span>` : `<span style="text-transform:none;font-weight:500">(${fmtDate(last.date)})</span>`}</div><div class="card">${rows || '<div class="small muted">Pusty pomiar</div>'}</div>`;
  };
  h += mtab(P.ob, 'obwody', '📏 Obwody') + mtab(P.ta, 'tanita', '⚖️ Tanita');
  // trening
  const fr = P.fr;
  h += `<div class="sec">🏋️ Trening</div><div class="row" style="margin-bottom:10px"><div class="stat"><b>${fr.w4}</b><span class="tiny muted">4 tyg.</span></div><div class="stat"><b>${fr.w12}</b><span class="tiny muted">12 tyg.</span></div><div class="stat"><b>${fr.all}</b><span class="tiny muted">łącznie</span></div></div>
  ${fr.last ? `<div class="tiny muted" style="margin:-4px 2px 10px">Ostatni trening: ${fmtDate(fr.last)}</div>` : ''}`;
  if (P.str.length) h += `<div class="card"><b>📈 Postęp siłowy</b><div class="tiny muted" style="margin-bottom:4px">najlepszy ciężar w treningu · pierwszy → ostatni</div>${P.str.map(x => `<div class="list-i" style="padding:7px 0"><div class="grow small ell">${esc(x.name)}</div>${spark(x.vals, 70, 22, 'var(--ok,#2fbf71)')}<div style="min-width:86px;text-align:right" class="small">${fmtNum(x.first)} → <b>${fmtNum(x.last)}</b> kg<br>${deltaHtml({ up: 1 }, x.last - x.first)}</div></div>`).join('')}</div>`;
  // dokumenty
  const all = formsOf(c, null, mem);
  h += `<div class="sec">🗂️ Ankiety, oceny i pomiary</div><div class="card">${all.length ? all.map(f => `<div class="list-i" data-of="${f.id}"><span style="font-size:20px">${FORMS[f.type].icon}</span><div class="grow"><div>${FORMS[f.type].title}</div><div class="tiny muted">${fmtDate(f.date)}${f.member ? ' · ' + esc(f.member) : ''}</div></div><button class="ib" data-fp="${f.id}" aria-label="PDF">📄</button></div>`).join('') : '<div class="small muted">Nic jeszcze nie dodano. Zacznij od ankiety 👆</div>'}</div>
  <button class="btn w p" id="profpdf" style="margin-top:4px">📄 Raport profilu (PDF)</button>`;
  return h;
}
function bindProfile(c) {
  const mem = (c.members || []).length ? (ui.pm && ui.pm[c.id]) || c.members[0] : null;
  $app.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { (ui.pm = ui.pm || {})[c.id] = b.dataset.pm; renderClient(c); });
  $app.querySelectorAll('[data-nf]').forEach(b => b.onclick = () => newForm(c, b.dataset.nf, mem));
  $app.querySelectorAll('[data-of]').forEach(b => b.onclick = e => { if (e.target.closest('[data-fp]')) return; go(`#/c/${c.id}/f/${b.dataset.of}`); });
  $app.querySelectorAll('[data-fp]').forEach(b => b.onclick = () => Report.formPdf(c, c.forms.find(f => f.id === b.dataset.fp)));
  document.getElementById('profpdf').onclick = () => Report.profilePdf(c, mem);
  document.getElementById('ptan').onclick = () => tanitaImport(c, mem);
}

// ---------------------------------------------------------- Tanita: wczytywanie pliku CSV (karta SD / eksport z programu)
const TANITA_CODES = { Wk: 'weight', FW: 'fatPct', fW: 'fatKg', mW: 'muscle', MW: 'ffm', ww: 'water', bW: 'bone', IF: 'visceral', rB: 'bmr', rA: 'metaAge', MI: 'bmi', Hm: 'height',
  FR: 'segFatRL', FL: 'segFatLL', Fr: 'segFatRA', Fl: 'segFatLA', FT: 'segFatT', mR: 'segMusRL', mL: 'segMusLL', mr: 'segMusRA', ml: 'segMusLA', mT: 'segMusT' };
const TANITA_SKIP = /ideal|target|docel|po[żz][ąa]dan|standard|norm|zakres|range|kj\b|score|ocena mi|ocena t|lb|\bft\b|kąt.*(rl|ll|ra|la)/i;
const TANITA_NAMES = [ // eksporty z nagłówkami słownymi (Tanita Pro / GMON / Excel, PL i EN) – kolejność ma znaczenie
  [/ecw ?\/ ?tbw/i, 'ecwTbw'], [/\becw\b|pozakom/i, 'ecw'], [/\bicw\b|wewn[ąa]trzkom/i, 'icw'],
  [/tbw ?%|water ?%|woda.*%|%.*wod|nawodni/i, 'water'], [/\btbw\b|total body water|woda/i, 'tbw'],
  [/visceral|trzewn/i, 'visceral'], [/metabolic age|wiek metab/i, 'metaAge'], [/bmr|metabolic rate|przemian|podstawow/i, 'bmr'],
  [/physique|budow/i, 'physique'], [/^bmi\b|\bbmi\b/i, 'bmi'], [/protein|bia[łl]k/i, 'protein'], [/bone|ko[śs]c|kost/i, 'bone'],
  [/phase|fazow/i, 'phase'], [/ffm|fat free|beztłuszcz|beztluszcz/i, 'ffm'],
  [/fat mass|masa t[łl]uszcz|t[łl]uszcz.*kg/i, 'fatKg'], [/fat ?%|body fat|fat percent|tkank\w* t[łl]uszcz|t[łl]uszcz/i, 'fatPct'],
  [/muscle|mi[ęe][śs]/i, 'muscle'], [/height|wzrost/i, 'height'], [/weight|masa cia[łl]a|^waga|^masa$/i, 'weight']];
function tanitaHeader(hd) { hd = String(hd || '').trim(); if (TANITA_CODES[hd]) return TANITA_CODES[hd];
  const own = ALL_MEAS_FIELDS.find(fd => fold(fd.l) === fold(hd.replace(/\s*\((kg|cm|%|kcal|lat|°)\)\s*$/, ''))); if (own) return own.k;
  let seg = hd.match(/(mi[ęe][śs]|muscle|t[łl]uszcz|fat).*?(prawa|prawe|lewa|lewe|right|left|korpus|tu[łl][óo]w|trunk)\s*(r[ęe]k|rami|arm|nog|leg)?/i);
  const seg2 = !seg && hd.match(/(prawa|prawe|lewa|lewe|right|left|korpus|tu[łl][óo]w|trunk)\s*(r[ęe]k|rami|arm|nog|leg)?.*?(mi[ęe][śs]|muscle|t[łl]uszcz|fat)/i);
  if (seg2) seg = [0, seg2[3], seg2[1], seg2[2]];
  if (seg && /t[łl]|fat/i.test(seg[1]) && /kg|mass|masa/i.test(hd)) return null;
  if (seg) { const mus = /mi|mus/i.test(seg[1]), side = /^(p|r)/i.test(seg[2]) ? 'R' : /^(l)/i.test(seg[2]) ? 'L' : 'T', limb = !seg[3] ? '' : /r[ęe]k|rami|arm/i.test(seg[3]) ? 'A' : 'L';
    return 'seg' + (mus ? 'Mus' : 'Fat') + (side === 'T' ? 'T' : side + limb); } if (!hd || TANITA_SKIP.test(hd)) return null; if (/^(prawe|lewe|prawa|lewa|right|left|trunk|korpus|tu[łl][óo]w)/i.test(hd)) return null; return (TANITA_NAMES.find(([re]) => re.test(hd)) || [])[1] || null; }
function splitCsvLine(line, dl) {
  dl = dl || (line.includes(';') ? ';' : line.includes('\t') ? '\t' : ',');
  const out = []; let cur = '', q = false;
  for (const ch of line) { if (ch === '"') q = !q; else if (ch === dl && !q) { out.push(cur.trim()); cur = ''; } else cur += ch; }
  out.push(cur.trim()); return out;
}
function tanitaDate(s) {
  s = String(s || '').replace(/"/g, '').trim(); let m;
  if (/^\d{5}(\.\d+)?$/.test(s) && +s > 30000 && +s < 80000) return new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5).toISOString().slice(0, 10);
  if ((m = s.match(/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})/))) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  if ((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/))) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}
function parseTanita(text, fileName) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).map(l => l.trim()).filter(Boolean), recs = [];
  const fileDate = (String(fileName || '').match(/(20\d{2})(\d{2})(\d{2})/) || []).slice(1).join('-') || null;
  const num = v => { const n = parseFloat(String(v).replace(/"/g, '').replace(',', '.')); return isNaN(n) ? null : n; };
  // 1) format „kod, wartość, kod, wartość…” (karta SD / RS-232)
  for (const l of lines) {
    const t = splitCsvLine(l.replace(/^\{/, '').replace(/\}$/, ''), ',');
    const iWk = t.indexOf('Wk'); if (iWk < 0 || t.indexOf('FW') < 0) continue;
    const r = { a: {}, raw: {} };
    for (let i = 0; i < t.length - 1;) { const k = t[i]; if (/^[A-Za-z~][A-Za-z0-9]?$/.test(k)) { r.raw[k] = t[i + 1]; if (TANITA_CODES[k]) { const v = num(t[i + 1]); if (v != null) r.a[TANITA_CODES[k]] = v; } i += 2; } else i++; }
    r.date = tanitaDate(r.raw.Da || r.raw.DT) || fileDate; r.time = (r.raw.TI || r.raw.Ti || '').replace(/"/g, '');
    r.id = (r.raw.ID || r.raw.SN || '').replace(/"/g, '').replace(/^0+/, ''); r.model = (r.raw.MO || '').replace(/"/g, '');
    if (r.raw.GE) r.sex = r.raw.GE === '2' ? 'K' : 'M'; if (r.raw.AG) r.age = num(r.raw.AG);
    recs.push(r);
  }
  if (recs.length) return recs;
  // 2) tabela z nagłówkiem (kody lub nazwy kolumn)
  for (let h = 0; h < Math.min(lines.length, 5); h++) {
    const dl = lines[h].includes(';') ? ';' : lines[h].includes('\t') ? '\t' : ',';
    const head = splitCsvLine(lines[h], dl); const map = head.map(tanitaHeader);
    if (!map.includes('weight') || map.filter(Boolean).length < 3) continue;
    const di = head.findIndex(hd => /^(da|date|data|dt|measure.*date|data pomiaru)\b/i.test(hd)), ti = head.findIndex(hd => /^(ti|time|godz)/i.test(hd)), ii = head.findIndex(hd => /^(id|name|imi)/i.test(hd));
    for (const l of lines.slice(h + 1)) {
      const t = splitCsvLine(l, dl), r = { a: {} };
      map.forEach((k, i) => { if (k && !(k in r.a)) { const v = num(t[i]); if (v != null) r.a[k] = v; } });
      if (r.a.weight == null) continue;
      r.date = (di >= 0 && tanitaDate(t[di])) || fileDate; r.time = ti >= 0 ? t[ti] : ''; r.id = ii >= 0 ? t[ii] : '';
      recs.push(r);
    }
    if (recs.length) return recs;
  }
  // 3) pojedynczy wynik w pionie: „Masa ciała; 113,4; kg”
  const r = { a: {} };
  for (const l of lines) {
    const t = splitCsvLine(l); const k = tanitaHeader(t[0]);
    if (/^(data|date|datum)\b/i.test(t[0] || '')) r.date = tanitaDate(t.slice(1).find(x => tanitaDate(x)));
    if (!k || k in r.a) continue;
    const v = t.slice(1).map(num).find(x => x != null); if (v != null) r.a[k] = v;
  }
  if (r.a.weight != null && Object.keys(r.a).length >= 3) { r.date = r.date || fileDate; r.time = ''; r.id = ''; recs.push(r); }
  return recs;
}
// minimalny czytnik .xlsx (zip + XML) – bez bibliotek, przez DecompressionStream
async function readXlsx(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf), files = {};
  let e = u8.length - 22; while (e > 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e <= 0) throw new Error('to nie jest plik xlsx');
  let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
  for (let i = 0; i < n; i++) {
    const meth = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    const lo = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    files[name] = { meth, data: u8.subarray(lo, lo + csize) };
    p += 46 + nl + xl + cl;
  }
  const get = async name => { const f = files[name]; if (!f) return null; if (f.meth === 0) return new TextDecoder().decode(f.data);
    const ds = new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return await new Response(ds).text(); };
  const dom = x => new DOMParser().parseFromString(x, 'application/xml');
  const ssx = await get('xl/sharedStrings.xml'); const ss = ssx ? [...dom(ssx).getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].map(t => t.textContent).join('')) : [];
  const sheets = Object.keys(files).filter(f => /^xl\/worksheets\/sheet\d+\.xml$/.test(f)).sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));
  const col = ref => { let c = 0; for (const ch of ref.replace(/\d+/g, '')) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
  const out = [];
  for (const sh of sheets) {
    for (const row of dom(await get(sh)).getElementsByTagName('row')) {
      const arr = [];
      for (const c of row.getElementsByTagName('c')) { const v = c.getElementsByTagName('v')[0], is = c.getElementsByTagName('is')[0]; let val = v ? v.textContent : is ? is.textContent : '';
        if (c.getAttribute('t') === 's') val = ss[+val] || ''; arr[col(c.getAttribute('r') || 'A')] = val; }
      out.push(Array.from(arr, x => (x ?? '').replace(/;/g, ',')).join(';'));
    }
    out.push('');
  }
  return out.join('\n');
}
function tanitaImport(c, member, target, after) { // target: istniejący formularz pomiarów do uzupełnienia (opcjonalnie)
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.csv,.txt,.tsv,.xlsx,text/*,*/*';
  inp.onchange = async () => {
    const files = [...inp.files]; let recs = [];
    for (const f of files) { const buf = await f.arrayBuffer(); let txt;
      if (/\.xlsx$/i.test(f.name) || new Uint8Array(buf.slice(0, 2)).join() === '80,75') { try { txt = await readXlsx(buf); } catch (e) { txt = ''; } }
      else if (/\.(pdf|png|jpe?g|heic|webp)$/i.test(f.name)) txt = '';
      else { txt = new TextDecoder('utf-8').decode(buf); if (txt.includes('\uFFFD')) txt = new TextDecoder('windows-1250').decode(buf); }
      recs = recs.concat(parseTanita(txt, f.name)); }
    if (!recs.length) return modal(`<h3>Nie rozpoznano wyników</h3><p class="small muted">Aplikacja czyta eksport z programu Tanita Pro (Excel .xlsx lub CSV) i pliki CSV z karty SD wagi. Raportu PDF/PNG nie odczyta – w Tanita Pro użyj „Eksportuj” przy kliencie albo wpisz wyniki ręcznie.</p><button class="btn p w" data-x>OK</button>`, (m, close) => m.querySelector('[data-x]').onclick = close);
    recs.sort((x, y) => ((y.date || '') + y.time).localeCompare((x.date || '') + x.time));
    const ids = [...new Set(recs.map(r => r.id).filter(Boolean))];
    const line = r => [r.a.weight != null ? fmtNum(r.a.weight) + ' kg' : '', r.a.fatPct != null ? fmtNum(r.a.fatPct) + '% tł.' : '', r.a.muscle != null ? fmtNum(r.a.muscle) + ' kg mięśni' : ''].filter(Boolean).join(' · ');
    const pick = new Set(target ? [0] : recs.length === 1 ? [0] : []);
    modal(`<h3>📥 Wyniki z Tanity (${recs.length})</h3><div class="tiny muted" style="margin-bottom:8px">${target ? 'Wybierz jeden pomiar do wpisania.' : 'Zaznacz pomiary należące do: <b>' + esc(member || c.name) + '</b>. Każdy zapisze się jako osobny pomiar.'}${ids.length > 1 ? ' W pliku jest kilka osób – sprawdź numer ID.' : ''}</div>
      <div style="max-height:52vh;overflow:auto">${recs.map((r, i) => `<button class="opt w ${pick.has(i) ? 'on' : ''}" data-ti="${i}" style="width:100%;margin-bottom:6px"><b>${r.date ? fmtDate(r.date) : 'brak daty'}${r.time ? ' ' + esc(r.time) : ''}</b>${r.id ? ` <span class="tiny muted">ID ${esc(r.id)}</span>` : ''}${r.age ? ` <span class="tiny muted">${r.sex || ''} ${r.age} l.</span>` : ''}<br><span class="small">${line(r)}</span></button>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="btn grow" data-x>Anuluj</button><button class="btn p grow" data-y>Wczytaj</button></div>`, (m, close) => {
      m.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => { const i = +b.dataset.ti; if (target) { pick.clear(); m.querySelectorAll('[data-ti]').forEach(x => x.classList.remove('on')); } pick.has(i) ? pick.delete(i) : pick.add(i); b.classList.toggle('on', pick.has(i)); });
      m.querySelector('[data-x]').onclick = close;
      m.querySelector('[data-y]').onclick = () => {
        if (!pick.size) return toast('Zaznacz pomiar');
        close(); const chosen = [...pick].map(i => recs[i]);
        if (target) { Object.assign(target.a, chosen[0].a); target.src = 'tanita'; save(true); toast('Wpisano wyniki z Tanity'); return after ? after() : renderForm(c, target.id); }
        let n = 0;
        for (const r of chosen) {
          const same = (c.forms || []).find(f => f.type === 'tanita' && f.date === r.date && (f.member || null) === (member || null) && (f.src === 'tanita' ? f.a.weight === r.a.weight : formEmpty(f)));
          if (same) { Object.assign(same.a, r.a); same.src = 'tanita'; }
          else (c.forms = c.forms || []).push({ id: nid(), type: 'tanita', date: r.date || new Date().toISOString().slice(0, 10), member: member || null, src: 'tanita', a: { ...r.a } });
          n++;
        }
        save(true); toast(`Wczytano ${n} ${n === 1 ? 'pomiar' : 'pomiary'} z Tanity`); renderClient(c);
      };
    });
  };
  inp.click();
}

// ---------------------------------------------------------- przypomnienia o pomiarach
function measureEvery() { return (DB && DB.measureEvery) || 60; }
function measureDue(c) { // [{member, last, due, days}] – days < 0 = po terminie
  const who = (c.members || []).length ? c.members : [null], out = [];
  for (const m of who) {
    const last = formsOf(c, 'pomiary', m).filter(f => (!m || f.member === m) && !formEmpty(f))[0];
    const hasAn = formsOf(c, 'ankieta', m).length || formsOf(c, 'ocena', m).length;
    if (!last && !hasAn) continue;
    const base = last ? last.date : null;
    const due = base ? new Date(new Date(base).getTime() + measureEvery() * 864e5).toISOString().slice(0, 10) : null;
    const days = due ? Math.round((new Date(due) - new Date(new Date().toISOString().slice(0, 10))) / 864e5) : -1;
    out.push({ member: m, last: base, due, days });
  }
  return out;
}
function dueText(d) { if (!d.due) return 'brak pierwszego pomiaru'; if (d.days < 0) return `po terminie ${-d.days} dni`; if (d.days === 0) return 'dzisiaj'; return `za ${d.days} dni (${fmtDate(d.due)})`; }
function measureReminderCard() {
  if (!DB) return '';
  const rows = [];
  for (const c of DB.clients.filter(c => !c.archived)) for (const d of measureDue(c)) if (d.days <= 7) rows.push({ c, d });
  if (!rows.length) return '';
  rows.sort((a, b) => a.d.days - b.d.days);
  return `<div class="card flag"><b>📏 Czas na pomiary</b><div class="tiny muted" style="margin-bottom:4px">co ${Math.round(measureEvery() / 30)} mies. od ostatniego pomiaru</div>${rows.map(({ c, d }) => `<div class="list-i" onclick="ui.tab['${c.id}']='profil';${d.member ? `(ui.pm=ui.pm||{})['${c.id}']='${esc(d.member)}';` : ''}go('#/c/${c.id}')"><div class="grow"><div>${esc(d.member || c.name)}${d.member ? ` <span class="tiny muted">(${esc(c.name)})</span>` : ''}</div><div class="tiny ${d.days < 0 ? 'hl' : 'muted'}">${dueText(d)}</div></div><span class="muted">›</span></div>`).join('')}</div>`;
}

// ---------------------------------------------------------- opis zmian między pomiarami
function changeSummary(from, to) {
  if (!from || !to) return [];
  const g = (f, k) => parseNum(f.a[k]), d = k => { const x = g(from, k), y = g(to, k); return x != null && y != null ? y - x : null; };
  const sg = v => (Math.abs(v) < 0.05 ? '±' : v > 0 ? '+' : '−') + fmtNum(Math.abs(+v.toFixed(1)));
  const out = [], days = Math.round((new Date(to.date) - new Date(from.date)) / 864e5);
  const w = d('weight'), fk = d('fatKg') ?? (g(to, 'weight') != null && g(to, 'fatPct') != null && g(from, 'weight') != null && g(from, 'fatPct') != null ? g(to, 'weight') * g(to, 'fatPct') / 100 - g(from, 'weight') * g(from, 'fatPct') / 100 : null);
  const mu = d('muscle'), fp = d('fatPct');
  if (w != null) out.push(`Masa ciała ${sg(w)} kg w ${days} dni${Math.abs(w) >= 0.1 && days >= 7 ? ` (${sg(w / days * 7)} kg/tydz.)` : ''}`);
  if (fk != null || fp != null) out.push(`Tkanka tłuszczowa ${fp != null ? sg(fp) + ' pp' : ''}${fk != null ? `${fp != null ? ' (' : ''}${sg(fk)} kg tłuszczu${fp != null ? ')' : ''}` : ''}`);
  if (mu != null) out.push(`Masa mięśniowa ${sg(mu)} kg`);
  if (w != null && w < -0.3 && fk != null && fk <= w) out.push('Tłuszczu ubyło więcej niż wagi – masa beztłuszczowa wzrosła (rekompozycja)');
  else if (w != null && w < -0.3 && fk != null) { const share = Math.max(0, Math.min(100, Math.round(fk / w * 100))); out.push(`Z utraconej masy ok. ${share}% to tłuszcz${share >= 75 ? ' – bardzo dobra jakość redukcji' : share < 50 ? ' – sporo poza tłuszczem, sprawdź białko i trening siłowy' : ''}`); }
  if (w != null && w > 0.3 && mu != null && fk != null) out.push(mu >= fk ? 'Przyrost głównie w mięśniach' : 'Przyrost głównie w tłuszczu');
  const v = d('visceral'); if (v) out.push(`Tłuszcz trzewny ${sg(v)} poz.`);
  const circ = MEASURE_KEYS.filter(fd => fd.u === 'cm').map(fd => [fd, d(fd.k)]).filter(([, x]) => x != null && Math.abs(x) >= 0.5);
  if (circ.length) out.push('Obwody: ' + circ.map(([fd, x]) => `${fd.l.replace(/\s*\(.*\)/, '').toLowerCase()} ${sg(x)} cm`).join(', '));
  return out;
}
