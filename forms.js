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
  pomiary: {
    title: 'Pomiary ciała', icon: '📏',
    sections: [
      { t: 'Obwody (cm)', f: [
        { k: 'chest', l: 'Klatka piersiowa', type: 'num', u: 'cm' },
        { k: 'biceps', l: 'Biceps', type: 'num', u: 'cm' },
        { k: 'waist', l: 'Talia (przy pępku)', type: 'num', u: 'cm', down: 1 },
        { k: 'thigh', l: 'Udo', type: 'num', u: 'cm' },
        { k: 'hips', l: 'Biodra (najszerszy punkt pośladków)', type: 'num', u: 'cm', down: 1, extra: 1 },
        { k: 'waistMin', l: 'Talia w najwęższym miejscu', type: 'num', u: 'cm', down: 1, extra: 1 },
        { k: 'calf', l: 'Łydka', type: 'num', u: 'cm', extra: 1 }] },
      { t: 'Tanita – skład ciała', f: [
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
        { k: 'physique', l: 'Ocena budowy ciała (1–9)', type: 'num', u: '' }] },
      { t: 'Uwagi', f: [{ k: 'note', l: 'Warunki pomiaru, samopoczucie, cykl itp.', type: 'area' }] },
    ],
  },
};
const MEASURE_KEYS = FORMS.pomiary.sections.slice(0, 2).flatMap(s => s.f);

// ---------------------------------------------------------- dane
function formsOf(c, type, member) {
  return (c.forms || []).filter(f => (!type || f.type === type) && (!member || !f.member || f.member === member)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}
function newForm(c, type, member) {
  const f = { id: nid(), type, date: new Date().toISOString().slice(0, 10), member: member || null, a: {} };
  if (type === 'ankieta') { f.a.name = member || c.name; const prev = formsOf(c, 'ankieta', member)[0]; if (prev) for (const k of ['age', 'birth', 'height', 'phone', 'email']) if (prev.a[k]) f.a[k] = prev.a[k]; }
  if (type === 'pomiary') { const an = formsOf(c, 'ankieta', member)[0]; if (an && an.a.height) f.a.height = an.a.height; }
  (c.forms = c.forms || []).push(f); save(true);
  go(`#/c/${c.id}/f/${f.id}`);
}
function fieldValueText(fd, a) {
  const v = a[fd.k];
  if (fd.type === 'multi') {
    const arr = (v || []).slice(); if (a[fd.k + '_o']) arr.push(`${fd.other}: ${a[fd.k + '_o']}`);
    return arr.map(x => (a[fd.k + '_p'] === x ? '⭐ ' : '') + x).join('; ');
  }
  if (fd.type === 'yn') return v ? (v === 'Tak' && a[fd.k + '_d'] ? `Tak – ${a[fd.k + '_d']}` : v) : '';
  if (fd.type === 'lr') return (a[fd.k + '_p'] || a[fd.k + '_l']) ? `P: ${a[fd.k + '_p'] || '–'} · L: ${a[fd.k + '_l'] || '–'}` : '';
  if (fd.type === 'scale') return v ? `${v}/${fd.max}` : '';
  if (fd.type === 'num' && v != null && v !== '') return `${fmtNum(v)}${fd.u ? ' ' + fd.u : ''}`;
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

// ---------------------------------------------------------- edycja formularza
function renderForm(c, fid) {
  const f = (c.forms || []).find(x => x.id === fid); if (!f) return go('#/c/' + c.id);
  const S = FORMS[f.type], a = f.a;
  const prevM = f.type === 'pomiary' ? formsOf(c, 'pomiary', f.member).filter(x => x.id !== f.id && (x.date || '') <= (f.date || '')).sort((x, y) => (y.date || '').localeCompare(x.date || ''))[0] : null;
  const fld = fd => {
    const v = a[fd.k], id = 'f_' + fd.k;
    const lab = `<span>${esc(fd.l)}${fd.extra ? ' <span class="chip" style="height:18px;font-size:10px">dodatkowo</span>' : ''}</span>`;
    if (fd.type === 'area') return `<label class="field">${lab}<textarea class="inp" data-f="${fd.k}" style="min-height:${fd.small ? 60 : 90}px">${esc(v || '')}</textarea></label>`;
    if (fd.type === 'radio' || fd.type === 'test') return `<div class="field">${lab}<div class="chips">${fd.opts.map((o, i) => `<button class="opt ${v === o ? 'on' : ''} ${fd.type === 'test' && i > 0 && v === o ? 'bad' : ''}" data-r="${fd.k}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
    if (fd.type === 'yn') return `<div class="field">${lab}<div class="chips">${YN.map(o => `<button class="opt ${v === o ? 'on' : ''}" data-r="${fd.k}" data-v="${o}">${o}</button>`).join('')}</div>${v === 'Tak' ? `<input class="inp" data-f="${fd.k}_d" placeholder="${esc(fd.det || 'Szczegóły')}" value="${esc(a[fd.k + '_d'] || '')}" style="margin-top:6px">` : ''}</div>`;
    if (fd.type === 'scale') return `<div class="field">${lab}<div class="chips">${Array.from({ length: fd.max }, (_, i) => `<button class="opt sq ${String(v) === String(i + 1) ? 'on' : ''}" data-r="${fd.k}" data-v="${i + 1}">${i + 1}</button>`).join('')}</div></div>`;
    if (fd.type === 'multi') { const arr = v || [];
      return `<div class="field">${lab}${fd.opts.map(o => `<div class="row" style="padding:4px 0"><button class="opt ${arr.includes(o) ? 'on' : ''}" data-m="${fd.k}" data-v="${esc(o)}" style="flex:1;text-align:left">${esc(o)}</button>${fd.prio ? `<button class="ib" data-pr="${fd.k}" data-v="${esc(o)}" style="opacity:${a[fd.k + '_p'] === o ? 1 : .3}">⭐</button>` : ''}</div>`).join('')}
      ${fd.other ? `<input class="inp" data-f="${fd.k}_o" placeholder="${esc(fd.other)} (jaki?)" value="${esc(a[fd.k + '_o'] || '')}" style="margin-top:4px">` : ''}</div>`; }
    if (fd.type === 'lr') return `<div class="field">${lab}<div class="row"><input class="inp" inputmode="decimal" data-f="${fd.k}_p" placeholder="Prawa" value="${esc(a[fd.k + '_p'] || '')}"><input class="inp" inputmode="decimal" data-f="${fd.k}_l" placeholder="Lewa" value="${esc(a[fd.k + '_l'] || '')}"></div></div>`;
    const t = fd.type === 'num' ? 'inputmode="decimal"' : fd.type === 'date' ? 'type="date"' : fd.type === 'tel' ? 'type="tel"' : fd.type === 'email' ? 'type="email"' : '';
    const pv = prevM && prevM.a[fd.k] != null && prevM.a[fd.k] !== '' ? `<em class="tiny muted"> · poprzednio ${fmtNum(prevM.a[fd.k])}${fd.u ? ' ' + fd.u : ''}</em>` : '';
    return `<label class="field"><span>${esc(fd.l)}${fd.u ? ` (${fd.u})` : ''}${fd.extra ? ' <span class="chip" style="height:18px;font-size:10px">dodatkowo</span>' : ''}${pv}</span><input class="inp" ${t} data-f="${fd.k}" value="${esc(v ?? '')}" placeholder="${esc(fd.ph || '')}"></label>`;
  };
  $app.innerHTML = `${topBar(S.icon + ' ' + S.title, { back: 1, right: `<button class="ib" id="fm">⋯</button>` })}<main>
  <div class="row" style="margin-bottom:12px"><label class="field grow" style="margin:0"><span>Data</span><input class="inp" type="date" id="fdate" value="${esc(f.date || '')}"></label>
  ${(c.members || []).length ? `<label class="field grow" style="margin:0"><span>Osoba</span><select class="inp" id="fmem"><option value="">—</option>${c.members.map(m => `<option ${f.member === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>` : ''}</div>
  <div class="small muted" style="margin-bottom:6px">${esc(c.name)} · zapisuje się automatycznie</div>
  ${S.sections.map(sec => `<div class="sec">${esc(sec.t)}</div>${sec.obs ? `<div class="tiny muted" style="margin:-4px 2px 8px">${esc(sec.obs)}</div>` : ''}<div class="card">${sec.f.map(fld).join('')}</div>`).join('')}
  ${f.type === 'pomiary' && a.weight && (a.height || formsOf(c, 'ankieta', f.member)[0]) ? (() => { const h = parseFloat(a.height || (formsOf(c, 'ankieta', f.member)[0] || { a: {} }).a.height); return h ? `<div class="small muted" style="margin-bottom:10px">BMI z wagi i wzrostu: <b>${(parseFloat(a.weight) / Math.pow(h / 100, 2)).toFixed(1)}</b></div>` : ''; })() : ''}
  <div class="row"><button class="btn grow" id="fpdf">📄 PDF</button><button class="btn p grow" id="fok">✓ Gotowe</button></div></main>`;
  const rerender = () => { const y = scrollY; renderForm(c, fid); scrollTo(0, y); };
  $app.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { a[i.dataset.f] = i.value; save(); });
  $app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const k = b.dataset.r; a[k] = a[k] === b.dataset.v ? null : b.dataset.v; save(); rerender(); });
  $app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const k = b.dataset.m, arr = a[k] = a[k] || [], i = arr.indexOf(b.dataset.v); i < 0 ? arr.push(b.dataset.v) : arr.splice(i, 1); save(); rerender(); });
  $app.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { const k = b.dataset.pr; a[k + '_p'] = a[k + '_p'] === b.dataset.v ? null : b.dataset.v; const arr = a[k] = a[k] || []; if (a[k + '_p'] && !arr.includes(b.dataset.v)) arr.push(b.dataset.v); save(); rerender(); });
  document.getElementById('fdate').onchange = e => { f.date = e.target.value; save(); };
  const fm = document.getElementById('fmem'); if (fm) fm.onchange = () => { f.member = fm.value || null; save(); };
  document.getElementById('fok').onclick = () => { save(true); location.replace('#/c/' + c.id); };
  document.getElementById('fpdf').onclick = () => Report.formPdf(c, f);
  document.getElementById('fm').onclick = () => menu([
    { label: 'Zapisz / wyślij PDF', icon: '📄', fn: () => Report.formPdf(c, f) },
    { label: 'Usuń', icon: '🗑️', danger: 1, fn: () => confirmBox(`Usunąć: ${S.title.toLowerCase()} z ${f.date}?`, () => { c.forms = c.forms.filter(x => x !== f); save(true); location.replace('#/c/' + c.id); }) }]);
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
function measureSeries(c, member) { // od najstarszych
  return formsOf(c, 'pomiary', member).slice().reverse();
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
  const ms = measureSeries(c, member);
  return { an, oc, ms, flags: healthFlags(an), finds: assessFindings(oc), str: strengthProgress(c, member), fr: trainFreq(c, member) };
}
function clientProfile(c) {
  const mem = (c.members || []).length ? (ui.pm && ui.pm[c.id]) || c.members[0] : null;
  const P = profileData(c, mem), a = P.an ? P.an.a : {};
  const goal = P.an ? (a.goals_p || (a.goals || [])[0] || a.goals_o) : null;
  const age = ageOf(a);
  let h = '';
  if (mem) h += `<div class="chips" style="margin-bottom:10px">${c.members.map(m => `<button class="opt ${m === mem ? 'on' : ''}" data-pm="${esc(m)}">${esc(m)}</button>`).join('')}</div>`;
  h += `<div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap">
    <button class="btn sm grow" data-nf="ankieta">📝 Ankieta</button><button class="btn sm grow" data-nf="ocena">🧍 Ocena ruchu</button><button class="btn sm grow" data-nf="pomiary">📏 Pomiary</button></div>`;
  // karta osobowa
  h += `<div class="card"><div style="font-weight:800;font-size:17px">${esc(a.name || mem || c.name)}</div>
    <div class="small muted">${[age ? age + ' lat' : '', a.height ? a.height + ' cm' : '', a.work ? 'praca ' + a.work.toLowerCase() : '', a.perWeek ? a.perWeek + '× / tydz.' : ''].filter(Boolean).join(' · ') || 'Brak ankiety – wypełnij, aby uzupełnić profil'}</div>
    ${a.phone || a.email ? `<div class="row" style="margin-top:8px;gap:8px">${a.phone ? `<a class="btn sm" href="tel:${esc(a.phone.replace(/\s/g, ''))}">📞 ${esc(a.phone)}</a>` : ''}${a.email ? `<a class="btn sm ell" href="mailto:${esc(a.email)}">✉️ ${esc(a.email)}</a>` : ''}</div>` : ''}
    ${goal ? `<div style="margin-top:10px"><span class="tiny muted">GŁÓWNY CEL</span><div style="font-weight:700">🎯 ${esc(goal)}</div>${(a.goals || []).filter(g => g !== goal).length ? `<div class="tiny muted">też: ${esc(a.goals.filter(g => g !== goal).join(', '))}</div>` : ''}</div>` : ''}
    ${a.days ? `<div class="tiny muted" style="margin-top:6px">🗓️ ${esc(a.days)}</div>` : ''}</div>`;
  if (P.flags.length) h += `<div class="card flag"><b>⚠️ Zdrowie – uwaga</b>${P.flags.map(f => `<div class="small" style="margin-top:4px">• ${esc(f)}</div>`).join('')}</div>`;
  if (P.oc) h += `<div class="card"><div class="row"><b class="grow">🧍 Do pracy (ocena ${fmtDate(P.oc.date)})</b></div>${P.finds.length ? P.finds.map(f => `<div class="small" style="margin-top:4px">• ${esc(f)}</div>`).join('') : '<div class="small muted">Wszystkie testy prawidłowe 👍</div>'}${P.oc.a.sum ? `<div class="small" style="margin-top:8px;white-space:pre-wrap"><b>Wnioski:</b> ${esc(P.oc.a.sum)}</div>` : ''}</div>`;
  // pomiary
  if (P.ms.length) {
    const first = P.ms[0], last = P.ms[P.ms.length - 1];
    const rows = MEASURE_KEYS.filter(fd => P.ms.some(m => m.a[fd.k] != null && m.a[fd.k] !== '')).map(fd => {
      const vals = P.ms.map(m => parseNum(m.a[fd.k])); const lv = parseNum(last.a[fd.k]), fv = vals.find(v => v != null);
      return `<div class="list-i" style="padding:7px 0"><div class="grow small">${esc(fd.l.replace(/\s*\(.*\)/, ''))}</div>${spark(vals, 70, 22)}<div style="min-width:74px;text-align:right"><b>${lv != null ? fmtNum(lv) : '–'}</b> <span class="tiny muted">${fd.u || ''}</span><br>${P.ms.length > 1 && lv != null && fv != null ? deltaHtml(fd, lv - fv) : ''}</div></div>`;
    }).join('');
    h += `<div class="sec">📏 Pomiary ${P.ms.length > 1 ? `<span style="text-transform:none;font-weight:500">(${fmtDate(first.date)} → ${fmtDate(last.date)})</span>` : ''}</div><div class="card">${rows || '<div class="small muted">Pusty pomiar</div>'}</div>`;
  }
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
}
