/* Mój trening: profil „Ja”, import historii z Hevy (CSV), dane z Garmina, kalendarz z blokami i zawodami */
'use strict';

// ---------------------------------------------------------- profil „Ja”
function selfClient(create) {
  let c = DB.clients.find(x => x.self);
  if (!c && create) { c = { id: nid(), name: 'Ja', self: true, members: [], archived: false, warmup: [], notes: [], docs: [], plans: [], sessions: [], sheets: [], forms: [] }; DB.clients.unshift(c); }
  return c;
}
function pickFile(accept, fn) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept;
  inp.onchange = async () => { const f = inp.files[0]; if (f) fn(f, await f.text()); };
  inp.click();
}

// ---------------------------------------------------------- Hevy CSV
function parseCsv(text) { // pełny parser CSV (cudzysłowy, przecinki i nowe linie w notatkach)
  const rows = []; let row = [], cur = '', q = false;
  text = text.replace(/^﻿/, '');
  const dl = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === dl) { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11, sty: 0, lut: 1, kwi: 3, maj: 4, cze: 5, lip: 6, sie: 7, wrz: 8, paz: 9, 'paź': 9, lis: 10, gru: 11 };
function parseHevyDate(s) {
  s = String(s || '').trim(); let m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})/))) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  if ((m = s.match(/^(\d{1,2})\s+([A-Za-zżźćńółęąśŻŹĆŃÓŁĘĄŚ]{3})[a-ząćęłńóśźż]*\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/))) { const mo = MON[m[2].toLowerCase()]; if (mo != null) return new Date(+m[3], mo, +m[1], +m[4], +m[5]); }
  if ((m = s.match(/^([A-Za-z]{3})[a-z]*\s+(\d{1,2}),?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/))) { const mo = MON[m[1].toLowerCase()]; if (mo != null) return new Date(+m[3], mo, +m[2], +m[4], +m[5]); }
  if ((m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4}),?\s+(\d{1,2}):(\d{2})/))) return new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]);
  const d = new Date(s); return isNaN(d) ? null : d;
}
function hevyWorkouts(text) {
  const rows = parseCsv(text); if (rows.length < 2) return [];
  const h = rows[0].map(x => x.trim().toLowerCase()), col = n => h.indexOf(n);
  const ix = { title: col('title'), start: col('start_time'), end: col('end_time'), ex: col('exercise_title'), ss: col('superset_id'), note: col('exercise_notes'), type: col('set_type'), kg: col('weight_kg'), lb: col('weight_lbs'), reps: col('reps'), km: col('distance_km'), mi: col('distance_miles'), sec: col('duration_seconds'), rpe: col('rpe'), desc: col('description') };
  if (ix.title < 0 || ix.start < 0 || ix.ex < 0) throw new Error('To nie wygląda na eksport treningów z Hevy');
  const num = v => { if (v == null) return null; v = String(v).trim().replace(',', '.'); if (!v) return null; const n = parseFloat(v); return isNaN(n) ? null : n; };
  const map = new Map();
  for (const r of rows.slice(1)) {
    const key = r[ix.title] + '|' + r[ix.start];
    if (!map.has(key)) { const st = parseHevyDate(r[ix.start]), en = parseHevyDate(r[ix.end]); if (!st) continue; map.set(key, { title: r[ix.title].trim(), start: st, end: en, desc: ix.desc >= 0 ? r[ix.desc] : '', ex: [] }); }
    const w = map.get(key); if (!w) continue;
    const name = r[ix.ex].trim(); let e = w.ex[w.ex.length - 1];
    if (!e || e.name !== name) { e = { name, ss: ix.ss >= 0 && r[ix.ss] !== '' ? r[ix.ss] : null, note: ix.note >= 0 ? r[ix.note].trim() : '', sets: [] }; w.ex.push(e); }
    let kg = ix.kg >= 0 ? num(r[ix.kg]) : null; if (kg == null && ix.lb >= 0 && num(r[ix.lb]) != null) kg = Math.round(num(r[ix.lb]) * 0.45359237 * 4) / 4;
    const km = ix.km >= 0 ? num(r[ix.km]) : ix.mi >= 0 && num(r[ix.mi]) != null ? num(r[ix.mi]) * 1.609344 : null;
    const t = (ix.type >= 0 ? r[ix.type] : '').toLowerCase();
    const s = { kg, reps: ix.reps >= 0 ? num(r[ix.reps]) : null, sec: ix.sec >= 0 ? num(r[ix.sec]) : null, done: true };
    if (kg === 0) s.kg = null;
    if (t.startsWith('warm')) s.type = 'w'; else if (t.startsWith('fail')) s.type = 'f'; else if (t.startsWith('drop')) s.type = 'd';
    if (km) s.raw = fmtNum(Math.round(km * 100) / 100) + ' km';
    const rpe = ix.rpe >= 0 ? num(r[ix.rpe]) : null; if (rpe) s.note = 'RPE ' + fmtNum(rpe);
    for (const k of ['reps', 'sec']) if (!s[k]) delete s[k];
    e.sets.push(s);
  }
  return [...map.values()].sort((a, b) => a.start - b.start);
}
function importHevy(text) {
  const ws = hevyWorkouts(text); if (!ws.length) throw new Error('Nie znaleziono treningów w pliku');
  const c = selfClient(true), iso = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 19); };
  const have = new Set(c.sessions.map(s => s.hevy).filter(Boolean));
  const plans = new Map(c.plans.map(p => [norm(p.name), p]));
  const latest = new Map(); for (const w of ws) latest.set(norm(w.title), w);
  // plany = nazwy treningów z Hevy; ćwiczenia w kolejności z ostatniego treningu
  for (const [k, w] of latest) {
    let p = plans.get(k);
    if (!p) { p = { id: nid(), name: w.title, member: null, hevy: true, exercises: [] }; c.plans.push(p); plans.set(k, p); }
    if (p.hevy) {
      const old = new Map(p.exercises.map(e => [norm(e.name), e]));
      p.exercises = w.ex.map(e => old.get(norm(e.name)) || { id: nid(), name: e.name, target: { sets: e.sets.filter(x => x.type !== 'w').length || null }, note: '', mode: modeOf(e) });
      p.archived = (Date.now() - w.start) > 60 * 864e5;
    }
  }
  let added = 0;
  for (const w of ws) {
    const hid = iso(w.start) + '|' + w.title; if (have.has(hid)) continue;
    const p = plans.get(norm(w.title));
    const ssMap = {};
    const entries = w.ex.map(e => {
      let ex = p.exercises.find(x => norm(x.name) === norm(e.name)) || (c.extraEx = c.extraEx || []).find(x => norm(x.name) === norm(e.name));
      if (!ex) { ex = { id: nid(), name: e.name, mode: modeOf(e) }; c.extraEx.push(ex); }
      if (e.ss != null && !ssMap[e.ss]) ssMap[e.ss] = nid().slice(-5);
      return { exId: ex.id, member: null, ss: e.ss != null ? ssMap[e.ss] : undefined, mode: modeOf(e), note: e.note || undefined, sets: e.sets };
    });
    c.sessions.push({ id: nid(), hevy: hid, planId: p.id, date: iso(w.start), dur: w.end ? Math.round((w.end - w.start) / 60000) : null, source: 'hevy', label: w.title, note: w.desc || undefined, entries });
    added++;
  }
  save(true);
  return { added, total: ws.length, c };
}
function modeOf(e) {
  const s = e.sets.filter(x => x.kg != null || x.reps != null || x.sec);
  if (s.length && s.every(x => x.sec && x.reps == null)) return s.some(x => x.kg != null) ? 'kgt' : 't';
  if (s.length && s.every(x => x.kg == null)) return 'r';
  return 'kgr';
}
function hevyImportUi() {
  pickFile('.csv,text/csv,*/*', (f, text) => {
    try { const r = importHevy(text); toast(`Hevy: dodano ${r.added} z ${r.total} treningów`); ui.tab[r.c.id] = 'historia'; saveUi(); go('#/c/' + r.c.id); }
    catch (e) { modal(`<h3>Nie udało się wczytać</h3><p class="small muted">${esc(e.message)}. W Hevy: Profil → ⚙️ Ustawienia → Eksport i import danych → Eksportuj treningi.</p><button class="btn p w" data-x>OK</button>`, (m, close) => m.querySelector('[data-x]').onclick = close); }
  });
}

// ---------------------------------------------------------- Garmin
const SPORT = { // typ w kalendarzu
  sila: ['Siła', '🏋️', '#3d8bfd'], bieg: ['Bieg', '🏃', '#22c55e'], rower: ['Rower', '🚴', '#f59e0b'], basen: ['Pływanie', '🏊', '#06b6d4'],
  mobilnosc: ['Mobilność / joga', '🧘', '#a78bfa'], inne: ['Inne', '⚡', '#94a3b8'], odpoczynek: ['Odpoczynek', '😴', '#64748b'], zawody: ['Zawody', '🏁', '#ef4444'] };
const G2T = { run: 'bieg', bike: 'rower', swim: 'basen', strength: 'sila', mobility: 'mobilnosc', walk: 'inne', other: 'inne' };
function importGarmin(text) {
  const d = JSON.parse(text);
  if (d.format !== 'garmin-trener/1') throw new Error('To nie jest plik z Garmina przygotowany przez Claude');
  const G = DB.garmin = DB.garmin || { acts: {}, days: {} };
  let na = 0; for (const a of d.activities || []) { if (!G.acts[a.id]) na++; G.acts[a.id] = a; }
  for (const x of d.days || []) G.days[x.date] = Object.assign(G.days[x.date] || {}, x);
  G.updated = new Date().toISOString(); G.to = d.to > (G.to || '') ? d.to : G.to;
  save(true);
  return { na, nd: (d.days || []).length, from: d.from, to: d.to };
}
function importPlan(text) { // plan treningów przygotowany przez Claude: {format:'trener-plan/1', events:[…], blocks:[…], races:[…]}
  const d = JSON.parse(text), C = cal(); let n = 0;
  for (const id of d.remove || []) C.events = C.events.filter(x => x.id !== id);
  for (const e of d.events || []) { if (!e.id || !SPORT[e.type] || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) continue;
    const v = { id: e.id, date: e.date, type: e.type, dur: e.dur || null, km: e.km || null, title: e.title || null, note: e.note || null, series: e.series };
    const old = C.events.find(x => x.id === e.id);
    if (old) { if (JSON.stringify({ ...old, done: undefined }) !== JSON.stringify({ ...old, ...v, done: undefined })) { Object.assign(old, v); n++; } } else { C.events.push(v); n++; } }
  for (const b of d.blocks || []) { const o = C.blocks.find(x => x.id === b.id); o ? Object.assign(o, b) : C.blocks.push(b); }
  for (const r of d.races || []) if (!C.races.some(x => x.id === r.id)) C.races.push(r);
  save(true);
  const first = (d.events || []).map(e => e.date).sort()[0];
  return { n, first };
}
function garminImportUi() {
  pickFile('.json,application/json,*/*', (f, text) => {
    try { if (/"format"\s*:\s*"trener-plan\/1"/.test(text)) { const r = importPlan(text); toast(r.n ? `Dodano do kalendarza: ${r.n} treningów` : "Ten plan jest już w kalendarzu"); if (r.first) { ui.calDay = r.first; ui.calMonth = r.first.slice(0, 7); } return go('#/cal'), render(); }
      const r = importGarmin(text); toast(`Garmin: ${r.na} nowych aktywności, ${r.nd} dni`); render(); }
    catch (e) { toast('Garmin: ' + e.message); }
  });
}
let gIdx = null, gIdxKey = '';
function gActs(date) { // indeks po dacie, przebudowywany po wczytaniu nowego pliku
  const G = DB.garmin || {}, key = (G.updated || '') + Object.keys(G.acts || {}).length;
  if (key !== gIdxKey) { gIdx = new Map(); for (const a of Object.values(G.acts || {})) { if (!gIdx.has(a.date)) gIdx.set(a.date, []); gIdx.get(a.date).push(a); } for (const l of gIdx.values()) l.sort((a, b) => (a.time || '').localeCompare(b.time || '')); gIdxKey = key; }
  return gIdx.get(date) || [];
}
const gDay = date => ((DB.garmin || {}).days || {})[date] || null;
function selfSessions(date) { const c = selfClient(); return c ? c.sessions.filter(s => !s.live && s.date && s.date.slice(0, 10) === date) : []; }
const hm = sec => { const m = Math.round((sec || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`; };
const km = m => m ? fmtNum(Math.round(m / 100) / 10) + ' km' : '';
function pace(a) {
  if (!a.dist || !a.dur) return '';
  if (a.sport === 'run') { const s = a.dur / (a.dist / 1000); return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}/km`; }
  if (a.sport === 'swim') { const s = a.dur / (a.dist / 100); return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}/100 m`; }
  if (a.sport === 'bike') return fmtNum(Math.round(a.dist / a.dur * 36) / 10) + ' km/h';
  return '';
}

// ---------------------------------------------------------- kalendarz: dane
function cal() { return DB.cal = DB.cal || { events: [], blocks: [], races: [] }; }
const ymd = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const monday = s => { const d = new Date(s + 'T12:00:00'); const wd = (d.getDay() + 6) % 7; return addDays(s, -wd); };
const todayYmd = () => ymd(new Date());
function weekInfo(date) {
  const m = monday(date);
  for (const b of cal().blocks) {
    const per = b.work + b.deload, total = per * (b.cycles || 1);
    const w = Math.round((new Date(m + 'T12:00:00') - new Date(b.start + 'T12:00:00')) / (7 * 864e5));
    if (w >= 0 && w < total) { const k = w % per; return { b, deload: k >= b.work, no: k + 1, per, cycle: Math.floor(w / per) + 1 }; }
  }
  return null;
}
function nextRace() { const t = todayYmd(); return cal().races.filter(r => r.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0] || null; }
function dayItems(date) { // plan + wykonanie, z dopasowaniem
  const evs = cal().events.filter(e => e.date === date);
  const acts = gActs(date), ses = selfSessions(date);
  const done = acts.map(a => ({ kind: 'g', type: G2T[a.sport] || 'inne', a, used: false }));
  // trening siłowy z aplikacji/Hevy zastępuje „Siłę” z Garmina tego dnia
  if (ses.length) { const gi = done.filter(x => x.type === 'sila'); ses.forEach((s, i) => { if (gi[i]) { gi[i].s = s; } else done.push({ kind: 's', type: 'sila', s, used: false }); }); }
  const plan = evs.map(e => { const m = done.find(x => !x.used && x.type === e.type); if (m) m.used = true; return { e, m, ok: !!m || e.done }; });
  return { plan, extra: done.filter(x => !x.used), races: cal().races.filter(r => r.date === date) };
}
function weekStats(mon) {
  const per = {}; let load = 0, hrv = [], sleep = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i);
    for (const e of cal().events.filter(x => x.date === d)) { const x = per[e.type] = per[e.type] || { plan: 0, done: 0, pkm: 0, dkm: 0 }; x.plan += (e.dur || 0); x.pkm += (e.km || 0); }
    for (const a of gActs(d)) { const t = G2T[a.sport] || 'inne'; const x = per[t] = per[t] || { plan: 0, done: 0, pkm: 0, dkm: 0 }; x.done += Math.round(a.dur / 60); x.dkm += (a.dist || 0) / 1000; load += a.load || 0; }
    if (!gActs(d).some(a => a.sport === 'strength')) for (const s of selfSessions(d)) (per.sila = per.sila || { plan: 0, done: 0, pkm: 0, dkm: 0 }).done += s.dur || 0;
    const g = gDay(d); if (g && g.hrv) hrv.push(g.hrv); if (g && g.sleep) sleep.push(g.sleep);
  }
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  return { per, load: Math.round(load), hrv: avg(hrv), sleep: avg(sleep) };
}

// ---------------------------------------------------------- kalendarz: widok
function renderCal() {
  const C = cal();
  const sel = ui.calDay || todayYmd();
  const mStart = (ui.calMonth || sel.slice(0, 7)) + '-01';
  const first = monday(mStart), d0 = new Date(mStart + 'T12:00:00');
  const mName = d0.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
  const race = nextRace(), t = todayYmd();
  let grid = '';
  for (let w = 0; w < 6; w++) {
    const wm = addDays(first, w * 7); if (w > 3 && wm.slice(0, 7) !== mStart.slice(0, 7)) break;
    const wi = weekInfo(wm);
    grid += `<div class="cw ${wi && wi.deload ? 'dl' : ''}">${wi ? `<span class="cwl">${wi.deload ? 'D' : wi.no}</span>` : '<span class="cwl"></span>'}`;
    for (let i = 0; i < 7; i++) {
      const d = addDays(wm, i), it = dayItems(d);
      const dots = it.plan.map(p => `<i style="${p.ok ? `background:${SPORT[p.e.type][2]}` : `border:2px solid ${SPORT[p.e.type][2]}`}"></i>`).join('')
        + it.extra.map(x => `<i style="background:${SPORT[x.type][2]}"></i>`).join('') + (it.races.length ? '<b>🏁</b>' : '');
      grid += `<button class="cd ${d.slice(0, 7) !== mStart.slice(0, 7) ? 'out' : ''} ${d === t ? 'tod' : ''} ${d === sel ? 'sel' : ''}" data-d="${d}"><span>${+d.slice(8)}</span><div class="dots">${dots}</div></button>`;
    }
    grid += '</div>';
  }
  // dzień
  const it = dayItems(sel), g = gDay(sel), wi = weekInfo(sel);
  const actLine = a => `${a.name || ''} · ${hm(a.dur)}${a.dist ? ' · ' + km(a.dist) : ''}${pace(a) ? ' · ' + pace(a) : ''}${a.hr ? ' · ♥ ' + a.hr : ''}${a.load ? ' · obc. ' + a.load : ''}`;
  const doneHtml = x => x.s ? `<div class="tiny" style="color:var(--ok)" data-ses="${x.s.id}">✓ ${esc(x.s.label || 'Trening')} · ${x.s.dur || '?'} min · ${x.s.entries.length} ćw. ›</div>` : x.a ? `<div class="tiny" style="color:var(--ok)">✓ ${esc(actLine(x.a))}</div>` : '';
  const dayHtml = `
  <div class="sec">${new Date(sel + 'T12:00:00').toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}${wi ? ` · <span style="text-transform:none;color:${wi.deload ? 'var(--warn)' : 'var(--muted)'}">${esc(wi.b.name)} · ${wi.deload ? 'deload' : 'tydz. ' + wi.no + '/' + wi.b.work}</span>` : ''}</div>
  <div class="card">
    ${it.races.map(r => `<div class="list-i"><span style="font-size:22px">🏁</span><div class="grow"><b>${esc(r.name)}</b><div class="tiny muted">zawody</div></div></div>`).join('')}
    ${it.plan.map(p => `<div class="list-i" data-ev="${p.e.id}"><span class="evd" style="border-color:${SPORT[p.e.type][2]};${p.ok ? `background:${SPORT[p.e.type][2]}` : ''}">${p.ok ? '✓' : ''}</span><div class="grow"><div>${SPORT[p.e.type][1]} ${esc(p.e.title || SPORT[p.e.type][0])}${p.e.km && !(p.e.title || '').includes('km') ? ` <span class="tiny muted">${fmtNum(p.e.km)} km</span>` : ''}${p.e.dur ? ` <span class="tiny muted">${hm(p.e.dur * 60)}</span>` : ''}</div>${p.e.note ? `<div class="tiny muted">${esc(p.e.note)}</div>` : ''}${p.m ? doneHtml(p.m) : p.e.done ? '<div class="tiny" style="color:var(--ok)">✓ odhaczone ręcznie</div>' : sel < t ? '<div class="tiny hl">nie wykonano</div>' : ''}</div><span class="muted">⋯</span></div>`).join('')}
    ${it.extra.map(x => `<div class="list-i"><span class="evd" style="border-color:${SPORT[x.type][2]};background:${SPORT[x.type][2]}">✓</span><div class="grow"><div>${SPORT[x.type][1]} ${esc(x.s ? x.s.label || 'Trening siłowy' : x.a.name || SPORT[x.type][0])} <span class="tiny muted">poza planem</span></div>${doneHtml(x)}</div></div>`).join('')}
    ${!it.plan.length && !it.extra.length && !it.races.length ? '<div class="small muted">Nic nie zaplanowano</div>' : ''}
    ${g ? `<div class="tiny muted" style="margin-top:8px">${g.sleep ? `😴 ${fmtNum(Math.round(g.sleep * 10) / 10)} h snu${g.sleepScore ? ' (' + g.sleepScore + ')' : ''}` : ''}${g.hrv ? ` · HRV ${g.hrv}${g.hrvStatus === 'UNBALANCED' ? ' ⚠️' : g.hrvStatus === 'LOW' ? ' 🔻' : ''}` : ''}</div>` : ''}
    <button class="btn w" id="addev" style="margin-top:10px">＋ Zaplanuj trening</button>
  </div>`;
  // tydzień
  const mon = monday(sel), W = weekStats(mon);
  const rows = Object.keys(SPORT).filter(k => W.per[k] && (W.per[k].plan || W.per[k].done || W.per[k].pkm)).map(k => { const p = W.per[k], byKm = p.pkm && !p.plan;
    const pct = byKm ? Math.min(100, Math.round(p.dkm / p.pkm * 100)) : p.plan ? Math.min(100, Math.round(p.done / p.plan * 100)) : 100;
    const val = byKm ? `<b>${fmtNum(Math.round(p.dkm * 10) / 10)} km</b> <span class="muted">/ ${fmtNum(Math.round(p.pkm * 10) / 10)} km</span>` : `<b>${hm(p.done * 60)}</b>${p.plan ? ` <span class="muted">/ ${hm(p.plan * 60)}</span>` : ''}${p.pkm ? ` <span class="tiny muted">· ${fmtNum(Math.round(p.dkm))}/${fmtNum(p.pkm)} km</span>` : ''}`;
    return `<div style="margin:6px 0"><div class="row small"><span class="grow">${SPORT[k][1]} ${SPORT[k][0]}</span><span>${val}</span></div><div class="bar"><i style="width:${pct}%;background:${SPORT[k][2]}"></i></div></div>`; }).join('');
  const weekHtml = `<div class="sec">Tydzień ${new Date(mon + 'T12:00:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' })} – ${new Date(addDays(mon, 6) + 'T12:00:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' })}</div>
  <div class="card">${rows || '<div class="small muted">Brak treningów w tym tygodniu</div>'}
  ${W.load || W.hrv || W.sleep ? `<div class="row" style="margin-top:10px">${W.load ? `<div class="stat"><b>${W.load}</b><span class="tiny muted">obciążenie</span></div>` : ''}${W.hrv ? `<div class="stat"><b>${Math.round(W.hrv)}</b><span class="tiny muted">śr. HRV</span></div>` : ''}${W.sleep ? `<div class="stat"><b>${fmtNum(Math.round(W.sleep * 10) / 10)} h</b><span class="tiny muted">śr. sen</span></div>` : ''}</div>` : ''}</div>`;
  const gUp = DB.garmin && DB.garmin.to;
  $app.innerHTML = `${topBar('📅 Kalendarz', { back: 1, right: `<button class="ib" id="calm">⋯</button>` })}<main>
  ${race ? `<div class="card race"><div class="row"><span style="font-size:26px">🏁</span><div class="grow"><b>${esc(race.name)}</b><div class="tiny muted">${new Date(race.date + 'T12:00:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })}</div></div><div style="text-align:right"><b style="font-size:22px">${Math.round((new Date(race.date + 'T12:00:00') - new Date(t + 'T12:00:00')) / 864e5)}</b><div class="tiny muted">dni · ${Math.ceil((new Date(race.date + 'T12:00:00') - new Date(t + 'T12:00:00')) / (7 * 864e5))} tyg.</div></div></div></div>` : ''}
  <div class="row" style="margin-bottom:8px"><button class="ib" id="pm">‹</button><div class="grow" style="text-align:center;font-weight:700;text-transform:capitalize">${mName}</div><button class="ib" id="nm">›</button></div>
  <div class="cal"><div class="cw hd"><span class="cwl"></span>${['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].map(x => `<span>${x}</span>`).join('')}</div>${grid}</div>
  <div class="tiny muted" style="margin:6px 2px 0">● wykonane · ○ zaplanowane · lewa kolumna: tydzień bloku, D = deload${gUp ? ` · Garmin do ${fmtDate(gUp)}` : ''}</div>
  ${dayHtml}${weekHtml}
  </main>`;
  const go2 = d => { ui.calDay = d; ui.calMonth = d.slice(0, 7); renderCal(); };
  $app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => go2(b.dataset.d));
  document.getElementById('pm').onclick = () => { const d = new Date(mStart + 'T12:00:00'); d.setMonth(d.getMonth() - 1); ui.calMonth = ymd(d).slice(0, 7); renderCal(); };
  document.getElementById('nm').onclick = () => { const d = new Date(mStart + 'T12:00:00'); d.setMonth(d.getMonth() + 1); ui.calMonth = ymd(d).slice(0, 7); renderCal(); };
  document.getElementById('addev').onclick = () => eventEditor(null, sel);
  $app.querySelectorAll('[data-ses]').forEach(b => b.onclick = e => { e.stopPropagation(); const c = selfClient(); go(`#/c/${c.id}/s/${b.dataset.ses}`); });
  $app.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { const ev = C.events.find(x => x.id === b.dataset.ev); if (!ev) return;
    menu([{ label: 'Edytuj', icon: '✏️', fn: () => eventEditor(ev) },
      { label: ev.done ? 'Cofnij odhaczenie' : 'Odhacz jako wykonane', icon: '✅', fn: () => { ev.done = !ev.done; save(); renderCal(); } },
      { label: 'Przenieś na inny dzień', icon: '↔️', fn: () => prompt2('Nowa data', [{ k: 'd', label: 'Data (RRRR-MM-DD)', v: ev.date }], o => { if (/^\d{4}-\d{2}-\d{2}$/.test(o.d)) { ev.date = o.d; save(); go2(o.d); } }) },
      ...(ev.series ? [{ label: 'Usuń całą serię od tego dnia', icon: '🗑️', danger: 1, fn: () => { C.events = C.events.filter(x => !(x.series === ev.series && x.date >= ev.date)); save(); renderCal(); } }] : []),
      { label: 'Usuń', icon: '🗑️', danger: 1, fn: () => { C.events = C.events.filter(x => x !== ev); save(); renderCal(); } }]); });
  document.getElementById('calm').onclick = () => menu([
    { label: 'Forma i podsumowanie tygodnia', icon: '📈', fn: () => { ui.formWeek = monday(sel); go('#/forma'); } },
    { label: 'Dodaj blok treningowy (np. 4+1)', icon: '🧱', fn: blockEditor },
    { label: 'Bloki treningowe', icon: '📋', fn: blockList },
    { label: 'Dodaj zawody', icon: '🏁', fn: () => prompt2('Zawody', [{ k: 'n', label: 'Nazwa', v: 'Ironman' }, { k: 'd', label: 'Data (RRRR-MM-DD)', v: sel }], o => { if (o.n && /^\d{4}-\d{2}-\d{2}$/.test(o.d)) { C.races.push({ id: nid(), name: o.n, date: o.d }); save(); renderCal(); } }) },
    ...(C.races.length ? [{ label: 'Usuń zawody…', icon: '🗑️', fn: () => menu(C.races.map(r => ({ label: `${r.name} · ${r.date}`, icon: '🏁', fn: () => confirmBox(`Usunąć ${r.name}?`, () => { C.races = C.races.filter(x => x !== r); save(); renderCal(); }) }))) }] : []),
    { label: 'Wczytaj plik z Garmina lub plan od Claude', icon: '⌚', fn: garminImportUi },
    { label: 'Wczytaj historię z Hevy (CSV)', icon: '📥', fn: hevyImportUi }]);
}
function eventEditor(ev, date) {
  const e = ev || { type: 'bieg', date, dur: 60 };
  let type = e.type;
  modal(`<h3>${ev ? 'Edytuj trening' : 'Zaplanuj trening'}</h3>
    <div class="chips" style="margin-bottom:10px">${Object.entries(SPORT).filter(([k]) => k !== 'zawody').map(([k, v]) => `<button class="opt ${k === type ? 'on' : ''}" data-ty="${k}">${v[1]} ${v[0]}</button>`).join('')}</div>
    <label class="field"><span>Data</span><input class="inp" type="date" data-k="date" value="${esc(e.date)}"></label>
    <div class="row"><label class="field grow"><span>Czas (min)</span><input class="inp" inputmode="numeric" data-k="dur" value="${esc(e.dur || '')}"></label><label class="field grow"><span>Dystans (km)</span><input class="inp" inputmode="decimal" data-k="km" value="${esc(e.km ? fmtNum(e.km) : '')}"></label></div><div class="row">
    ${ev ? '' : `<label class="field grow"><span>Powtarzaj co tydzień</span><select class="inp" data-k="rep">${[1, 2, 3, 4, 5, 6, 8, 10, 12].map(n => `<option value="${n}">${n === 1 ? 'nie' : n + ' tyg.'}</option>`).join('')}</select></label>`}</div>
    <label class="field"><span>Nazwa (opcjonalnie)</span><input class="inp" data-k="title" value="${esc(e.title || '')}" placeholder="np. Z2 długie, interwały 5×1 km, Trening A"></label>
    <label class="field"><span>Notatka</span><input class="inp" data-k="note" value="${esc(e.note || '')}" placeholder="tętno, tempo, uwagi"></label>
    <div class="row"><button class="btn grow" data-x>Anuluj</button><button class="btn p grow" data-y>Zapisz</button></div>`, (m, close) => {
    m.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { type = b.dataset.ty; m.querySelectorAll('[data-ty]').forEach(x => x.classList.toggle('on', x === b)); });
    m.querySelector('[data-x]').onclick = close;
    m.querySelector('[data-y]').onclick = () => {
      const v = k => { const i = m.querySelector(`[data-k="${k}"]`); return i ? i.value.trim() : ''; };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v('date'))) return toast('Podaj datę');
      const base = { type, dur: parseInt(v('dur'), 10) || null, km: parseNum(v('km')) || null, title: v('title') || null, note: v('note') || null };
      if (ev) Object.assign(ev, base, { date: v('date') });
      else { const n = +v('rep') || 1, series = n > 1 ? nid() : undefined; for (let i = 0; i < n; i++) cal().events.push({ id: nid(), date: addDays(v('date'), i * 7), series, ...base }); }
      save(); close(); ui.calDay = v('date'); renderCal();
    };
  });
}
function blockEditor() {
  prompt2('Blok treningowy', [{ k: 'n', label: 'Nazwa', v: 'Blok 4+1' }, { k: 's', label: 'Start – poniedziałek (RRRR-MM-DD)', v: monday(ui.calDay || todayYmd()) },
    { k: 'w', label: 'Tygodnie pracy', v: '4', type: 'num' }, { k: 'd', label: 'Tygodnie deloadu', v: '1', type: 'num' }, { k: 'c', label: 'Ile razy powtórzyć cykl', v: '1', type: 'num' }], o => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.s)) return toast('Podaj datę startu');
    cal().blocks.push({ id: nid(), name: o.n || 'Blok', start: monday(o.s), work: Math.max(1, parseInt(o.w, 10) || 4), deload: Math.max(0, parseInt(o.d, 10) || 0), cycles: Math.max(1, parseInt(o.c, 10) || 1) });
    save(); renderCal(); toast('Dodano blok');
  });
}
function blockList() {
  const B = cal().blocks;
  if (!B.length) return toast('Brak bloków');
  menu(B.map(b => ({ label: `${b.name} · od ${b.start} · ${b.work}+${b.deload}${b.cycles > 1 ? ' ×' + b.cycles : ''}`, icon: '🧱', fn: () => confirmBox(`Usunąć blok „${b.name}”?`, () => { cal().blocks = B.filter(x => x !== b); save(); renderCal(); }) })));
}
// karta na ekranie głównym
function fsHome() { const f = formStatus(); return f ? `<div class="small" style="margin-top:8px">Forma: <b style="color:${f.st[1]}">${f.st[0]}</b>${f.notes.length ? ` <span class="tiny muted">· ${esc(f.notes[0])}</span>` : ''}</div>` : ''; }
function selfHomeCard() {
  if (!DB) return '';
  const c = selfClient(), t = todayYmd(), it = dayItems(t), race = nextRace(), wi = weekInfo(t);
  const plan = it.plan.map(p => `<span class="chip" style="${p.ok ? `background:${SPORT[p.e.type][2]};color:#fff;border-color:transparent` : `border-color:${SPORT[p.e.type][2]}`}">${SPORT[p.e.type][1]} ${esc(p.e.title || SPORT[p.e.type][0])}${p.e.km && !(p.e.title || '').includes('km') ? ' ' + fmtNum(p.e.km) + ' km' : ''}${p.ok ? ' ✓' : ''}</span>`).join(' ');
  return `<div class="card" style="border-color:var(--accent)" onclick="go('#/cal')"><div class="row"><div class="grow"><b>📅 Mój trening</b><div class="tiny muted">${wi ? `${esc(wi.b.name)} · ${wi.deload ? '<span class="hl">deload</span>' : 'tydz. ' + wi.no + '/' + wi.b.work}` : 'Kalendarz, bloki i zawody'}${race ? ` · 🏁 ${esc(race.name)} za ${Math.round((new Date(race.date + 'T12:00:00') - new Date(t + 'T12:00:00')) / 864e5)} dni` : ''}</div></div><span class="muted">›</span></div>
  ${plan ? `<div style="margin-top:8px">Dziś: ${plan}</div>` : ''}${fsHome()}
  <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" onclick="event.stopPropagation();go('#/forma')">📈 Forma i tydzień</button><button class="btn sm" onclick="event.stopPropagation();garminImportUi()">⌚ Garmin${DB.garmin && DB.garmin.to ? ' <span class="tiny muted">do ' + fmtDate(DB.garmin.to) + '</span>' : ''}</button>${c ? `<button class="btn sm" onclick="event.stopPropagation();go('#/c/${c.id}')">🏋️ Mój profil</button>` : ''}</div></div>`;
}

// ---------------------------------------------------------- forma: obciążenie (CTL/ATL/TSB), HRV, sen, siła
function formSeries(until) {
  const G = DB.garmin; if (!G || !Object.keys(G.acts || {}).length) return null;
  const acts = Object.values(G.acts), first = acts.reduce((m, a) => a.date < m ? a.date : m, '9999');
  const end = until || todayYmd(), load = {};
  for (const a of acts) load[a.date] = (load[a.date] || 0) + (a.load || 0);
  const kC = 1 - Math.exp(-1 / 42), kA = 1 - Math.exp(-1 / 7), out = [];
  let ctl = 0, atl = 0;
  for (let d = first; d <= end; d = addDays(d, 1)) { const L = load[d] || 0; ctl += (L - ctl) * kC; atl += (L - atl) * kA; out.push({ d, L, ctl, atl, tsb: ctl - atl }); }
  return out;
}
const avgOf = a => { a = a.filter(x => x != null && !isNaN(x)); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; };
function dayRange(from, to) { const r = []; for (let d = from; d <= to; d = addDays(d, 1)) r.push(d); return r; }
function formStatus(at) {
  const end = at || todayYmd(), S = formSeries(end); if (!S || S.length < 14) return null;
  const now = S[S.length - 1], wk = S[S.length - 8] || S[0], m3 = S.slice(-90);
  const tsbP = now.ctl ? now.tsb / now.ctl * 100 : 0, ramp = wk.ctl ? (now.ctl - wk.ctl) / wk.ctl * 100 : 0, maxCtl = Math.max(...m3.map(x => x.ctl));
  const days7 = dayRange(addDays(end, -6), end), days28 = dayRange(addDays(end, -34), addDays(end, -7));
  const hrv7 = avgOf(days7.map(d => (gDay(d) || {}).hrv)), hrv28 = avgOf(days28.map(d => (gDay(d) || {}).hrv));
  const unb = days7.filter(d => ['UNBALANCED', 'LOW', 'POOR'].includes((gDay(d) || {}).hrvStatus)).length;
  const sl7 = avgOf(days7.map(d => (gDay(d) || {}).sleep)), sl28 = avgOf(days28.map(d => (gDay(d) || {}).sleep));
  const hrvDrop = hrv7 && hrv28 ? (hrv7 - hrv28) / hrv28 * 100 : null;
  let st;
  if (now.ctl < 15) st = ['Mało treningu', '#94a3b8', 'Obciążenie z ostatnich tygodni jest niskie – buduj regularność.'];
  else if (tsbP < -30) st = ['Duże zmęczenie', '#ef4444', 'Ostatni tydzień był dużo cięższy niż Twoja średnia. Dobry moment na lżejsze dni lub deload.'];
  else if (tsbP < -10) st = ['Produktywny trening', '#22c55e', 'Trenujesz wyraźnie powyżej średniej – organizm się adaptuje. Pilnuj snu i regeneracji.'];
  else if (tsbP <= 15) st = ['Utrzymanie', '#3d8bfd', 'Obciążenie zbliżone do Twojej średniej – stabilnie.'];
  else if (now.ctl >= maxCtl * 0.9) st = ['Świeżość – szczyt formy', '#a78bfa', 'Wysoka forma i odpoczęty organizm – dobry moment na start lub test.'];
  else st = ['Spadek obciążenia', '#f59e0b', 'Trenujesz mniej niż wcześniej – forma powoli spada (roztrenowanie).'];
  const notes = [];
  if (ramp > 12) notes.push(`Obciążenie rośnie szybko (+${Math.round(ramp)}% w tydzień) – uważaj na przeciążenie.`);
  if (hrvDrop != null && hrvDrop < -7) notes.push(`HRV niższe o ${Math.round(-hrvDrop)}% niż w poprzednich 4 tygodniach.`);
  if (unb >= 3) notes.push(`HRV niezbalansowane przez ${unb} z ostatnich 7 dni.`);
  if (sl7 && sl7 < 7) notes.push(`Średnio ${fmtNum(Math.round(sl7 * 10) / 10)} h snu w ostatnim tygodniu.`);
  if (hrvDrop != null && hrvDrop > 5 && tsbP > -10) notes.push('HRV powyżej Twojej normy – organizm dobrze się regeneruje.');
  const race = nextRace(), dr = race ? Math.round((new Date(race.date + 'T12:00:00') - new Date(end + 'T12:00:00')) / 864e5) : null;
  if (race && dr <= 21) notes.push(dr <= 7 ? `Do ${race.name} ${dr} dni – czas na lekkie, krótkie jednostki.` : `Do ${race.name} ${dr} dni – okres zmniejszania obciążenia (taper).`);
  return { st, notes, now, tsbP, ramp, hrv7, hrv28, hrvDrop, unb, sl7, sl28, S };
}
// tydzień: liczby
function weekReport(mon) {
  const days = dayRange(mon, addDays(mon, 6)), prevMon = addDays(mon, -7);
  const sum = ds => { const r = {}; for (const d of ds) for (const a of gActs(d)) { const t = G2T[a.sport] || 'inne'; const x = r[t] = r[t] || { n: 0, sec: 0, m: 0, load: 0 }; x.n++; x.sec += a.dur || 0; x.m += a.dist || 0; x.load += a.load || 0; } return r; };
  const cur = sum(days), prev = sum(dayRange(prevMon, addDays(prevMon, 6)));
  const avg4 = {}; for (let w = 1; w <= 4; w++) { const r = sum(dayRange(addDays(mon, -7 * w), addDays(mon, -7 * w + 6))); for (const [k, v] of Object.entries(r)) (avg4[k] = avg4[k] || { sec: 0 }).sec += v.sec / 4; }
  const acts = days.flatMap(d => gActs(d));
  const longest = sp => acts.filter(a => a.sport === sp).sort((a, b) => (b.dist || b.dur) - (a.dist || a.dur))[0];
  // siła z aplikacji / Hevy
  const c = selfClient(); const ses = c ? c.sessions.filter(s => !s.live && s.date && s.date.slice(0, 10) >= mon && s.date.slice(0, 10) <= days[6]) : [];
  let sets = 0, ton = 0; for (const s of ses) for (const en of s.entries) for (const x of en.sets) if (x.type !== 'w') { sets++; if (x.kg && x.reps) ton += x.kg * x.reps; }
  const prs = [];
  if (c) { const before = {}; for (const s of c.sessions) { if (!s.date || s.date.slice(0, 10) >= mon) continue; for (const en of s.entries) { const k = norm(exName(c, en.exId)); for (const x of en.sets) if (x.type !== 'w' && x.kg) before[k] = Math.max(before[k] || 0, x.kg); } }
    for (const s of ses) for (const en of s.entries) { const k = norm(exName(c, en.exId)); const top = Math.max(0, ...en.sets.filter(x => x.type !== 'w' && x.kg).map(x => x.kg)); if (top && before[k] && top > before[k] && !prs.some(p => p.k === k)) prs.push({ k, name: exName(c, en.exId), kg: top, was: before[k] }); } }
  // plan vs wykonanie
  let planned = 0, ok = 0; for (const d of days) for (const p of dayItems(d).plan) { planned++; if (p.ok) ok++; }
  const g = days.map(d => gDay(d) || {});
  const fs = formStatus(days[6] < todayYmd() ? days[6] : todayYmd());
  return { mon, days, cur, prev, avg4, longest, ses, sets, ton, prs, planned, ok, hrv: avgOf(g.map(x => x.hrv)), unb: g.filter(x => x.hrvStatus === 'UNBALANCED').length, sleep: avgOf(g.map(x => x.sleep)), score: avgOf(g.map(x => x.sleepScore)), load: Object.values(cur).reduce((n, v) => n + v.load, 0), prevLoad: Object.values(prev).reduce((n, v) => n + v.load, 0), fs, wi: weekInfo(mon) };
}
function pctChip(a, b) { if (!b) return ''; const p = Math.round((a - b) / b * 100); if (Math.abs(p) < 3) return '<span class="tiny muted">±0%</span>'; return `<span class="tiny" style="color:${p > 0 ? 'var(--ok)' : 'var(--warn)'}">${p > 0 ? '+' : '−'}${Math.abs(p)}%</span>`; }
function formChart(S, days = 84) {
  const s = S.slice(-days), W = 340, H = 120, P = 4;
  const mx = Math.max(...s.map(x => Math.max(x.ctl, x.atl)), 1), mn = Math.min(0, ...s.map(x => x.tsb));
  const X = i => P + i / (s.length - 1) * (W - 2 * P), Y = v => H - P - (v - mn) / (mx - mn) * (H - 2 * P);
  const line = (k, col, w) => `<polyline points="${s.map((x, i) => X(i).toFixed(1) + ',' + Y(x[k]).toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const bars = s.map((x, i) => x.L ? `<rect x="${(X(i) - 1.2).toFixed(1)}" y="${Y(Math.min(x.L / 4, mx))}" width="2.4" height="${(Y(0) - Y(Math.min(x.L / 4, mx))).toFixed(1)}" fill="var(--line)"/>` : '').join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">${bars}<line x1="${P}" x2="${W - P}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="3 3"/>${line('tsb', '#f59e0b', 1.6)}${line('atl', '#ef4444', 1.4)}${line('ctl', '#3d8bfd', 2.4)}</svg>
  <div class="tiny muted" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:4px"><span><b style="color:#3d8bfd">━</b> kondycja (42 dni)</span><span><b style="color:#ef4444">━</b> zmęczenie (7 dni)</span><span><b style="color:#f59e0b">━</b> świeżość</span><span>▮ obciążenie dnia</span></div>`;
}
function renderForm2() {
  const t = todayYmd(), mon = ui.formWeek || monday(t);
  const R = weekReport(mon), fs = formStatus();
  const head = fs ? `<div class="card" style="border-color:${fs.st[1]};background:linear-gradient(135deg,${fs.st[1]}22,transparent)">
    <div class="tiny muted">STATUS FORMY · dziś</div><div style="font-size:22px;font-weight:800;color:${fs.st[1]};margin:2px 0 4px">${fs.st[0]}</div><div class="small">${fs.st[2]}</div>
    ${fs.notes.map(n => `<div class="small" style="margin-top:6px">• ${esc(n)}</div>`).join('')}
    <div class="row" style="margin-top:10px"><div class="stat"><b>${Math.round(fs.now.ctl)}</b><span class="tiny muted">kondycja</span></div><div class="stat"><b>${Math.round(fs.now.atl)}</b><span class="tiny muted">zmęczenie</span></div><div class="stat"><b style="color:${fs.st[1]}">${fs.now.tsb > 0 ? '+' : ''}${Math.round(fs.now.tsb)}</b><span class="tiny muted">świeżość</span></div></div>
    ${fs.hrv7 ? `<div class="tiny muted" style="margin-top:8px">HRV 7 dni: <b>${Math.round(fs.hrv7)}</b>${fs.hrv28 ? ` (norma ${Math.round(fs.hrv28)})` : ''}${fs.sl7 ? ` · sen: <b>${fmtNum(Math.round(fs.sl7 * 10) / 10)} h</b>` : ''}</div>` : ''}
    <div style="margin-top:10px">${formChart(fs.S)}</div></div>` : `<div class="card"><b>Brak danych z Garmina</b><div class="small muted">Wczytaj plik z Garmina w kalendarzu (⋯ → Wczytaj plik z Garmina).</div></div>`;
  const spRows = Object.keys(SPORT).filter(k => R.cur[k] || R.prev[k]).map(k => { const c = R.cur[k] || { n: 0, sec: 0, m: 0 }, p = R.prev[k] || { sec: 0 }, a = R.avg4[k] || { sec: 0 };
    return `<div class="list-i" style="padding:8px 0"><span style="font-size:20px">${SPORT[k][1]}</span><div class="grow"><div>${SPORT[k][0]} <span class="tiny muted">${c.n}×</span></div><div class="tiny muted">${c.m ? km(c.m) + ' · ' : ''}4 tyg. śr.: ${hm(a.sec)}</div></div><div style="text-align:right"><b>${hm(c.sec)}</b><br>${pctChip(c.sec, p.sec)}</div></div>`; }).join('');
  const L = sp => { const a = R.longest(sp); return a ? `<div class="small">• Najdłuższy ${SPORT[G2T[sp]][0].toLowerCase()}: <b>${a.dist ? km(a.dist) : hm(a.dur)}</b> · ${hm(a.dur)}${pace(a) ? ' · ' + pace(a) : ''}${a.hr ? ' · ♥ ' + a.hr : ''}</div>` : ''; };
  const end = addDays(mon, 6), lbl = d => new Date(d + 'T12:00:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
  $app.innerHTML = `${topBar('📈 Forma', { back: 1 })}<main>${head}
  <div class="row" style="margin:16px 0 8px"><button class="ib" id="pw">‹</button><div class="grow" style="text-align:center"><b>Tydzień ${lbl(mon)} – ${lbl(end)}</b>${R.wi ? `<div class="tiny ${R.wi.deload ? 'hl' : 'muted'}">${esc(R.wi.b.name)} · ${R.wi.deload ? 'deload' : 'tydz. ' + R.wi.no + '/' + R.wi.b.work}</div>` : ''}</div><button class="ib" id="nw" ${mon >= monday(t) ? 'disabled style="opacity:.3"' : ''}>›</button></div>
  <div class="row" style="margin-bottom:10px"><div class="stat"><b>${Math.round(R.load)}</b><span class="tiny muted">obciążenie ${pctChip(R.load, R.prevLoad)}</span></div><div class="stat"><b>${hm(Object.values(R.cur).reduce((n, v) => n + v.sec, 0))}</b><span class="tiny muted">czas</span></div>${R.planned ? `<div class="stat"><b>${Math.round(R.ok / R.planned * 100)}%</b><span class="tiny muted">planu (${R.ok}/${R.planned})</span></div>` : ''}</div>
  <div class="card">${spRows || '<div class="small muted">Brak aktywności w tym tygodniu</div>'}<div class="tiny muted" style="margin-top:6px">% = zmiana czasu względem poprzedniego tygodnia</div></div>
  ${R.ses.length ? `<div class="card"><b>🏋️ Siła</b><div class="small" style="margin-top:4px">${R.ses.length} ${R.ses.length === 1 ? 'trening' : 'treningi'} · ${R.sets} serii roboczych · ${fmtNum(Math.round(R.ton / 100) / 10)} t objętości</div>${R.prs.length ? `<div class="small" style="margin-top:6px"><b>🏆 Rekordy ciężaru:</b>${R.prs.slice(0, 6).map(p => `<div>• ${esc(p.name)}: <b>${fmtNum(p.kg)} kg</b> <span class="tiny muted">(było ${fmtNum(p.was)})</span></div>`).join('')}</div>` : ''}</div>` : ''}
  <div class="card"><b>✨ Najważniejsze</b><div style="margin-top:4px">${L('run')}${L('bike')}${L('swim')}
  ${R.hrv ? `<div class="small">• HRV śr. <b>${Math.round(R.hrv)}</b>${R.unb ? ` · niezbalansowane ${R.unb} dni` : ''}</div>` : ''}${R.sleep ? `<div class="small">• Sen śr. <b>${fmtNum(Math.round(R.sleep * 10) / 10)} h</b>${R.score ? ` · ocena ${Math.round(R.score)}` : ''}</div>` : ''}
  ${R.fs ? `<div class="small">• Status na koniec tygodnia: <b style="color:${R.fs.st[1]}">${R.fs.st[0]}</b></div>` : ''}</div></div>
  <div class="tiny muted" style="margin:4px 2px 0">Kondycja i zmęczenie to średnie kroczące obciążenia z Garmina (42 i 7 dni); świeżość = kondycja − zmęczenie. To wskazówki treningowe, nie ocena zdrowia.</div>
  </main>`;
  document.getElementById('pw').onclick = () => { ui.formWeek = addDays(mon, -7); renderForm2(); };
  document.getElementById('nw').onclick = () => { if (mon < monday(t)) { ui.formWeek = addDays(mon, 7); renderForm2(); } };
}
