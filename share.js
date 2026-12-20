/* Udostępnianie planu podopiecznemu przez wspólny plik na Dysku Google trenera.
   Plik leży w folderze Trener/Podopieczni na Dysku trenera i jest udostępniony tylko na Gmail podopiecznego.
   Podopieczny otwiera link, loguje się Google i raz wybiera plik w oknie Google (Picker) – to daje aplikacji dostęp tylko do tego pliku.
   Obie strony scalają zmiany trójstronnie (baza z ostatniej synchronizacji), a trener dostaje powiadomienia o zmianach podopiecznego. */
'use strict';
const Share = (() => {
  const APP_ID = '608016152088'; // numer projektu Google Cloud (początek Client ID)
  const FMT = 'trener-share/1';
  let busy = false, timer = null;

  const isClient = () => !!(DB && DB.mode === 'client');
  const D = () => Drive._;
  const hash = o => { const s = JSON.stringify(o || null); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h.toString(36); };
  const clean = o => JSON.parse(JSON.stringify(o));
  const pickerKey = () => (DB && DB.pickerKey) || '';

  // ---------------------------------------------------------- co trafia do pliku (bez ankiet, pomiarów, notatek trenera, arkuszy)
  function payload(c) {
    return { format: FMT, cid: c.id, name: c.name, members: c.members || [], plans: c.plans.map(clean), sessions: c.sessions.filter(s => !s.live).map(clean),
      extraEx: clean(c.extraEx || []), warmup: clean(c.warmup || []), savedAt: new Date().toISOString(), by: isClient() ? 'client' : 'trainer' };
  }
  // to, co faktycznie leży w pliku na Dysku: zamiast imion kody (privacy.js); tryb podopiecznego nie wymyśla nowych kodów
  function wire(c, p) { const w = Privacy.pseudoFor(c, p, isClient()); if (c.code && w !== p) w.pseudo = 1; return w; }
  function unwire(c, remote) {
    if (!remote || !remote.pseudo) return remote;
    if (isClient()) Privacy.learn(c, remote);
    return Privacy.revealFor(c, remote);
  }
  function snapshot(p) { return { plans: Object.fromEntries(p.plans.map(x => [x.id, clean(x)])), sessions: Object.fromEntries(p.sessions.map(x => [x.id, hash(x)])), warmup: hash(p.warmup), planOrder: p.plans.map(x => x.id) }; }

  // ---------------------------------------------------------- scalanie trójstronne
  function merge(c, remote) {
    const base = (c.share && c.share.base) || { plans: {}, sessions: {}, warmup: null };
    const notes = [], who = isClient() ? 'trainer' : 'client';
    // plany
    const L = new Map(c.plans.map(p => [p.id, p])), R = new Map(remote.plans.map(p => [p.id, p]));
    const out = [];
    const ids = [...new Set([...c.plans.map(p => p.id), ...remote.plans.map(p => p.id)])];
    for (const id of ids) {
      const l = L.get(id), r = R.get(id), b = base.plans[id];
      const lCh = hash(l) !== hash(b), rCh = hash(r) !== hash(b);
      let v;
      if (!rCh) v = l; else if (!lCh) v = r; else v = (remote.savedAt || '') > (c.share.lastLocal || '') ? r : l; // oba zmienione – nowszy wygrywa
      if (rCh && v === r) notes.push(...planDiff(b, r));
      if (v) out.push(clean(v));
    }
    // kolejność planów jak u strony, która ostatnio zmieniała
    c.plans = out;
    // treningi: suma; ten sam trening zmieniony po obu stronach – nowszy
    const LS = new Map(c.sessions.map(s => [s.id, s]));
    for (const rs of remote.sessions) {
      const ls = LS.get(rs.id), bh = base.sessions[rs.id];
      if (!ls) { if (!bh) { c.sessions.push(clean(rs)); notes.push(`🏋️ zapisany trening: ${sessTitle(rs, c)}${rs.date ? ' (' + fmtDate(rs.date) + ')' : ''}`); } continue; } // usunięty u nas, jeśli był w bazie
      if (ls.live) continue;
      const lCh = hash(ls) !== bh, rCh = hash(rs) !== bh;
      if (rCh && !lCh) { Object.assign(ls, clean(rs)); notes.push(`✏️ poprawiony trening: ${sessTitle(rs, c)}${rs.date ? ' (' + fmtDate(rs.date) + ')' : ''}`); }
    }
    // treningi usunięte po drugiej stronie (były w bazie, zniknęły z pliku, u nas bez zmian)
    const rIds = new Set(remote.sessions.map(s => s.id));
    c.sessions = c.sessions.filter(s => s.live || rIds.has(s.id) || !base.sessions[s.id] || hash(s) !== base.sessions[s.id]);
    // ćwiczenia poza planem
    const ex = new Map((c.extraEx || []).map(e => [e.id, e])); for (const e of remote.extraEx || []) if (!ex.has(e.id)) ex.set(e.id, e); c.extraEx = [...ex.values()];
    if (hash(remote.warmup) !== base.warmup && hash(c.warmup) === base.warmup) { c.warmup = clean(remote.warmup); notes.push('🔥 zmieniona rozgrzewka'); }
    if (isClient()) { c.name = remote.name; c.members = remote.members; }
    return { notes: notes.map(t => ({ id: nid(), at: new Date().toISOString(), by: who, text: t })) };
  }
  function planDiff(b, r) {
    if (!r) return b ? [`🗑️ usunięty plan „${b.name}”`] : [];
    if (!b) return [`➕ nowy plan „${r.name}” (${r.exercises.length} ćw.)`];
    const t = [], P = `„${r.name}”`;
    const bi = new Map(b.exercises.map(e => [e.id, e])), ri = new Map(r.exercises.map(e => [e.id, e]));
    const gone = b.exercises.filter(e => !ri.has(e.id)), added = r.exercises.filter(e => !bi.has(e.id));
    // zamiana = usunięte i dodane na tej samej pozycji
    const pairs = [];
    for (const a of added.slice()) { const pos = r.exercises.indexOf(a); const g = gone.find(x => b.exercises.indexOf(x) === pos); if (g) { pairs.push([g, a]); gone.splice(gone.indexOf(g), 1); added.splice(added.indexOf(a), 1); } }
    pairs.forEach(([g, a]) => t.push(`🔄 ${P}: ${g.name} → ${a.name}`));
    gone.forEach(g => t.push(`➖ ${P}: usunięte ${g.name}`));
    added.forEach(a => t.push(`➕ ${P}: dodane ${a.name}`));
    for (const e of r.exercises) { const o = bi.get(e.id); if (!o) continue;
      if (targetText(o.target) !== targetText(e.target)) t.push(`🔢 ${P}: ${e.name} ${targetText(o.target) || '–'} → ${targetText(e.target) || '–'}`);
      if ((o.note || '') !== (e.note || '')) t.push(`📝 ${P}: notatka przy ${e.name}: „${e.note || '(usunięta)'}”`);
      if (o.name !== e.name) t.push(`✏️ ${P}: ${o.name} → ${e.name}`); }
    const same = b.exercises.filter(e => ri.has(e.id)).map(e => e.id).join(), now = r.exercises.filter(e => bi.has(e.id)).map(e => e.id).join();
    if (same !== now) t.push(`↕️ ${P}: zmieniona kolejność ćwiczeń`);
    if (b.name !== r.name) t.push(`✏️ plan „${b.name}” → „${r.name}”`);
    return t;
  }

  // ---------------------------------------------------------- synchronizacja jednego podopiecznego
  async function syncClient(c, interactive) {
    const t = await D().token(interactive, 'share');
    const fid = c.share.fileId;
    if (!isClient()) Privacy.ensureCodes(DB);
    const before = hash(payload(c).plans) + hash(c.sessions);
    let all = [], p = null, convert = false;
    // kilka telefonów (np. para) może zapisać plik prawie w tej samej chwili – wtedy jeden zapis nadpisałby drugi.
    // Po wysłaniu sprawdzamy, czy na Dysku leży nasza wersja; jeśli nie, scalamy jeszcze raz (baza bez zmian, więc nic nie ginie).
    for (let attempt = 0; attempt < 4; attempt++) {
      const raw = await D().download(t, fid);
      if (!raw || raw.format !== FMT) throw new Error('Nieprawidłowy plik udostępnienia');
      const remote = unwire(c, raw);
      convert = convert || (!raw.pseudo && !!c.code); // plik sprzed zmiany (z imionami) – zapisujemy od razu w nowej wersji
      const { notes } = merge(c, remote);
      for (const n of notes) if (!all.some(x => x.text === n.text)) all.push(n);
      p = payload(c);
      if (!(convert || hash(p.plans) + hash(p.sessions) + hash(p.warmup) !== hash(remote.plans) + hash(remote.sessions) + hash(remote.warmup))) break;
      await D().upload(t, null, null, JSON.stringify(wire(c, p)), fid, { kind: 'share', savedAt: p.savedAt });
      c.share.lastLocal = p.savedAt;
      if (convert && !isClient()) { // nazwa pliku bez imienia
        try { await D().api(`${D().API}/${fid}?fields=id`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `podopieczny-${c.code}.json` }) }, t); } catch (e) { if (e.auth) throw e; }
      }
      convert = false;
      await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500));
      const check = await D().download(t, fid);
      if (check && check.savedAt === p.savedAt) break; // na Dysku jest nasza wersja
    }
    if (!isClient() && all.length) { c.share.inbox = (c.share.inbox || []).concat(all).slice(-200); }
    if (isClient() && all.length) c.share.news = (c.share.news || 0) + all.filter(n => !n.text.startsWith('🏋️')).length;
    c.share.base = snapshot(p); c.share.lastSync = new Date().toISOString(); c.share.error = '';
    if (hash(payload(c).plans) + hash(c.sessions) !== before) { DB.savedAt = new Date().toISOString(); }
    try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {}
    return all.length;
  }
  async function syncAll(interactive) {
    if (busy || !DB || !navigator.onLine) return;
    const list = DB.clients.filter(c => c.share && c.share.fileId && !c.share.stopped);
    if (!list.length) return;
    if (!D().tokenOk() && !interactive) { list.forEach(c => c.share.error = 'auth'); refreshUi(); return; }
    busy = true; let n = 0;
    for (const c of list) {
      try { n += await syncClient(c, interactive); }
      catch (e) { c.share.error = e.auth ? 'auth' : (e.message || 'błąd'); if (/404|403/.test(c.share.error)) c.share.error = isClient() ? 'Brak dostępu do pliku – poproś trenera o ponowne udostępnienie' : 'Plik niedostępny (usunięty lub brak dostępu)'; }
    }
    busy = false;
    if (n) { if (!isClient()) Drive.schedule(); render(); toast(isClient() ? 'Zaktualizowano plan od trenera' : `🔔 Nowe zmiany od podopiecznych: ${n}`); }
    else refreshUi();
  }
  function schedule() { if (!DB || !DB.clients.some(c => c.share && c.share.fileId && !c.share.stopped)) return; clearTimeout(timer); timer = setTimeout(() => syncAll(false), isClient() ? 3000 : 6000); }
  function refreshUi() { const el = document.getElementById('share-bar'); if (el) el.outerHTML = bar(); }

  // ---------------------------------------------------------- trener: udostępnienie
  async function subFolder(t) {
    if (DB.shareFolder) return DB.shareFolder;
    const parent = await D().folderId(t);
    const r = await D().api(D().API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Podopieczni', mimeType: 'application/vnd.google-apps.folder', parents: [parent] }) }, t);
    DB.shareFolder = (await r.json()).id; save(); return DB.shareFolder;
  }
  // imiona jadą w samym linku (część po #, nie trafia na żaden serwer) – podopieczny widzi u siebie imiona, a plik na Dysku ma tylko kody
  const b64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => { try { return JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; } };
  function link(c) {
    Privacy.ensureCodes(DB); Privacy.ensureAliases(c);
    return `${location.origin}${location.pathname.replace(/index\.html$/, '')}#/join/${c.share.fileId}/${encodeURIComponent(pickerKey())}/${b64(Privacy.nameAliases(c))}`;
  }
  function shareUi(c) {
    if (!Drive.connected) return modal(`<h3>Najpierw połącz Dysk Google</h3><p class="small muted">Plik podopiecznego będzie leżał na Twoim Dysku, w folderze Trener/Podopieczni. Połącz Dysk w Ustawieniach.</p><button class="btn p w" data-x>OK</button>`, (m, close) => m.querySelector('[data-x]').onclick = () => { close(); go('#/settings'); });
    if (!pickerKey()) return keyUi(() => shareUi(c));
    if (c.share && c.share.fileId && !c.share.stopped) return manageUi(c);
    prompt2(`Udostępnij: ${c.name}`, [{ k: 'em', label: 'Gmail podopiecznego (po przecinku, jeśli para)', v: '', ph: 'np. kasia.nowak@gmail.com' }], async o => {
      const emails = String(o.em || '').split(/[,;\s]+/).map(x => x.trim().toLowerCase()).filter(x => /@/.test(x));
      if (!emails.length) return toast('Podaj adres Gmail');
      try {
        toast('Tworzę plik na Dysku…');
        const t = await D().token(true, 'share');
        const folder = await subFolder(t);
        const p = payload(c);
        Privacy.ensureCodes(DB);
        const f = await D().upload(t, folder, `podopieczny-${c.code}.json`, JSON.stringify(wire(c, p)), null, { kind: 'share', cid: c.id, savedAt: p.savedAt });
        for (const em of emails) await D().api(`${D().API}/${f.id}/permissions?sendNotificationEmail=false`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'writer', type: 'user', emailAddress: em }) }, t);
        c.share = { fileId: f.id, emails, since: new Date().toISOString(), base: snapshot(p), lastLocal: p.savedAt, inbox: [], seen: 0 };
        save(true); manageUi(c, true);
      } catch (e) { if (!e.auth) modal(`<h3>Nie udało się udostępnić</h3><p class="small muted">${esc(e.message)}</p><button class="btn p w" data-x>OK</button>`, (m, close) => m.querySelector('[data-x]').onclick = close); }
    });
  }
  function manageUi(c, fresh) {
    const L = link(c);
    const msg = `Cześć! Tu Twój plan treningowy w aplikacji Trener 💪\n1) Skopiuj link i otwórz go w Chrome (nie w Messengerze – tam Google blokuje logowanie): ${L}\n2) Zaloguj się kontem Google (${c.share.emails.join(' / ')})\n3) W okienku Google wybierz plik „podopieczny-…” – tylko raz.\nPotem dodaj aplikację do ekranu głównego. Twoje treningi będą się same zapisywać u mnie.`;
    modal(`<h3>${fresh ? '✅ Udostępniono' : '🔗 Udostępnianie'}: ${esc(c.name)}</h3>
      <p class="small muted">Plik leży na Twoim Dysku (Trener/Podopieczni) i widzi go tylko: <b>${c.share.emails.map(esc).join(', ')}</b>. Podopieczny trenuje w aplikacji, a zmiany wracają do Ciebie z powiadomieniem.</p>
      <div class="card small" style="background:var(--card2)">⚠️ Dopisz ten Gmail w Google Cloud → Ekran zgody OAuth → <b>Użytkownicy testowi</b>, inaczej Google zablokuje logowanie.</div>
      <button class="btn p w" data-send>📤 Wyślij link podopiecznemu</button><div style="height:8px"></div>
      <button class="btn w" data-sync>🔄 Synchronizuj teraz</button><div style="height:8px"></div>
      <button class="btn w" data-add>➕ Dodaj kolejny Gmail</button><div style="height:8px"></div>
      <button class="btn w danger" data-stop>⛔ Zakończ udostępnianie</button>
      ${c.share.lastSync ? `<div class="tiny muted" style="margin-top:8px">Ostatnia synchronizacja: ${new Date(c.share.lastSync).toLocaleString('pl-PL')}</div>` : ''}`, (m, close) => {
      m.querySelector('[data-send]').onclick = async () => { try { if (navigator.share) return await navigator.share({ text: msg }); } catch (e) { return; } try { await navigator.clipboard.writeText(msg); toast('Skopiowano wiadomość z linkiem'); } catch (e) { prompt2('Wiadomość', [{ k: 'x', label: 'Skopiuj', v: msg, type: 'area' }], () => {}); } };
      m.querySelector('[data-sync]').onclick = () => { close(); syncAll(true); };
      m.querySelector('[data-add]').onclick = () => { close(); prompt2('Dodaj Gmail', [{ k: 'em', label: 'Adres Gmail' }], async o => { const em = String(o.em || '').trim().toLowerCase(); if (!/@/.test(em)) return; try { const t = await D().token(true, 'share'); await D().api(`${D().API}/${c.share.fileId}/permissions?sendNotificationEmail=false`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'writer', type: 'user', emailAddress: em }) }, t); c.share.emails.push(em); save(); toast('Dodano'); } catch (e) { if (!e.auth) toast(e.message); } }); };
      m.querySelector('[data-stop]').onclick = () => { close(); confirmBox(`Zakończyć udostępnianie dla ${c.name}? Podopieczny straci dostęp, plik zostanie usunięty z Twojego Dysku, a cała historia zostaje u Ciebie.`, async () => {
        try { await syncAll(true); const t = await D().token(true, 'share'); await D().api(`${D().API}/${c.share.fileId}`, { method: 'DELETE' }, t); } catch (e) { if (e.auth) return; }
        delete c.share; save(true); toast('Zakończono udostępnianie'); render(); }, 'Zakończ'); };
    });
  }
  function keyUi(after) {
    prompt2('Klucz API Google (jednorazowo)', [{ k: 'k', label: 'Klucz API z Google Cloud (Picker)', v: pickerKey(), ph: 'AIza…' }], o => {
      const k = String(o.k || '').trim(); if (!/^AIza[\w-]{20,}$/.test(k)) return toast('To nie wygląda na klucz API (zaczyna się od AIza)');
      DB.pickerKey = k; save(); after && after();
    });
  }

  // ---------------------------------------------------------- trener: powiadomienia
  function inboxCount() { return DB && !isClient() ? DB.clients.reduce((n, c) => n + (c.share && c.share.inbox ? c.share.inbox.length - (c.share.seen || 0) : 0), 0) : 0; }
  function bar() {
    if (!DB) return '<div id="share-bar"></div>';
    if (isClient()) {
      const c = DB.clients[0], s = c && c.share; if (!s) return '<div id="share-bar"></div>';
      if (inApp()) return `<div class="card" id="share-bar" style="border-color:var(--warn)"><b>⚠️ Otwórz aplikację w Chrome</b><div class="small muted">Jesteś w przeglądarce komunikatora (np. Messengera) – tu Google nie pozwala się zalogować, więc treningi nie dotrą do trenera. Otwórz aplikację Trener w Chrome i wybierz „📋 Wklej link od trenera”, wklejając wiadomość od trenera. Nie zapisuj tu treningów.</div></div>`;
      const pend = s.base && (hash(c.plans.map(x => s.base.plans[x.id] ? hash(x) === hash(s.base.plans[x.id]) : false).join()) !== hash(c.plans.map(() => true).join()) || c.sessions.some(x => !x.live && !s.base.sessions[x.id]));
      if (s.error === 'auth' && !pend) return `<div id="share-bar" class="tiny muted" style="margin:-4px 2px 10px" onclick="Share.syncNow()">☁️ Zaloguj się, aby pobrać zmiany od trenera ›</div>`;
      if (s.error === 'auth') return `<div class="card" id="share-bar" style="border-color:var(--warn)" onclick="Share.syncNow()"><b>🔑 Zaloguj się, aby wysłać treningi trenerowi</b><div class="small muted">Treningi są zapisane na telefonie i wyślą się po zalogowaniu.</div></div>`;
      if (s.error) return `<div class="card" id="share-bar" style="border-color:var(--bad)"><b>⚠️ ${esc(s.error)}</b></div>`;
      return `<div id="share-bar" class="tiny muted" style="margin:-4px 2px 10px">☁️ ${s.lastSync ? 'Zsynchronizowano z trenerem ' + new Date(s.lastSync).toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Czeka na synchronizację'}</div>`;
    }
    const n = inboxCount(), err = DB.clients.filter(c => c.share && c.share.error && c.share.error !== 'auth');
    if (!n && !err.length) return '<div id="share-bar"></div>';
    return `<div class="card" id="share-bar" style="border-color:var(--accent)" onclick="Share.inboxUi()"><b>🔔 ${n ? `Zmiany od podopiecznych: ${n}` : 'Udostępnianie: problem'}</b>${err.length ? `<div class="tiny hl">${err.map(c => esc(c.name) + ': ' + esc(c.share.error)).join('<br>')}</div>` : ''}<div class="tiny muted">Dotknij, aby zobaczyć</div></div>`;
  }
  function inboxUi(onlyC) {
    const cs = DB.clients.filter(c => c.share && c.share.inbox && c.share.inbox.length && (!onlyC || c === onlyC));
    modal(`<h3>🔔 Zmiany od podopiecznych</h3>${cs.map(c => { const s = c.share, nw = s.inbox.length - (s.seen || 0);
      return `<div class="sec" style="margin-top:10px">${esc(c.name)}${nw ? ` <span class="chip blue">${nw} nowe</span>` : ''}</div>${s.inbox.slice().reverse().slice(0, 40).map((x, i) => `<div class="small" style="padding:5px 0;border-bottom:1px solid var(--line);${i < nw ? 'font-weight:600' : 'opacity:.6'}">${esc(x.text)}<div class="tiny muted">${new Date(x.at).toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div></div>`).join('')}`; }).join('') || '<div class="small muted">Brak zmian.</div>'}
      <button class="btn p w" data-x style="margin-top:12px">OK, przeczytane</button>`, (m, close) => m.querySelector('[data-x]').onclick = () => { cs.forEach(c => c.share.seen = c.share.inbox.length); save(); close(); render(); });
  }
  function clientBadge(c) { if (!c.share || !c.share.fileId) return ''; const n = (c.share.inbox || []).length - (c.share.seen || 0); return `<span class="chip ${n ? 'warn' : ''}" title="Udostępniony">🔗${n ? ' ' + n : ''}</span>`; }

  // ---------------------------------------------------------- podopieczny: dołączenie przez link
  // przeglądarki wbudowane w komunikatory: Google blokuje w nich logowanie, a ich pamięć jest osobna od Chrome
  const inApp = () => /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|; wv\)/i.test(navigator.userAgent || '');
  function inAppCard() {
    return `<div class="card" id="inapp" style="border-color:var(--warn)"><b>⚠️ Otwórz ten link w Chrome</b>
      <div class="small" style="margin:6px 0 10px">Link otworzył się w przeglądarce komunikatora (np. Messengera). Google nie pozwala się tu zalogować, a plan zapisany tutaj nie będzie widoczny w Chrome.</div>
      <div class="small muted" style="margin-bottom:10px">Kliknij <b>⋯</b> w prawym górnym rogu → <b>Otwórz w Chrome / w przeglądarce</b>. Albo skopiuj link i w aplikacji Trener w Chrome wybierz „Wklej link od trenera”.</div>
      <button class="btn p w" data-cplink>📋 Kopiuj link</button></div>`;
  }
  function bindInApp() {
    const b = document.querySelector('[data-cplink]'); if (!b) return;
    b.onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('Skopiowano – wklej w Chrome'); } catch (e) { prompt2('Skopiuj link', [{ k: 'x', label: 'Link', v: location.href, type: 'area' }], () => {}); } };
  }
  function renderJoin(fid, key, names) {
    // podopieczny, który już ma plan, dostał nowy link (np. po zmianie formatu) – tylko uzupełniamy imiona
    if (isClient() && names && DB.clients[0] && DB.clients[0].share && DB.clients[0].share.fileId === fid) {
      const c = DB.clients[0], al = unb64(names);
      if (al) { c.aliases = Object.assign({}, c.aliases || {}, al); const r = Privacy.revealFor(c, c); Object.assign(c, r); c.code = Object.keys(al).find(k => /^P\d+$/.test(k)) || c.code; save(true); }
      return location.replace('#/c/' + c.id);
    }
    const has = DB && DB.clients && !isClient() && DB.clients.some(c => !c.self && ((c.plans || []).length || (c.sessions || []).length));
    $app.innerHTML = `${topBar('Twój plan treningowy')}<main>${inApp() ? inAppCard() : ''}
      <div class="card"><div style="font-size:40px">💪</div><h2 style="margin:6px 0">Witaj!</h2><p class="small muted">Trener udostępnił Ci plan treningowy. Zaloguj się kontem Google, na które dostałeś zaproszenie, a potem w okienku Google wybierz plik <b>„podopieczny-…”</b>. Robisz to tylko raz.</p>
      <p class="small muted">Twoje dane trafiają tylko do trenera – na jego Dysk Google. Aplikacja nie ma dostępu do innych Twoich plików.</p>
      ${has ? `<p class="small hl">Na tym telefonie są dane trenera. Dołączenie zastąpi je planem podopiecznego – nie rób tego na telefonie trenera.</p>` : ''}
      <button class="btn p w" id="jg">${D().tokenOk() ? '📂 Wybierz mój plik' : '🔑 Zaloguj się przez Google'}</button>
      <div id="jmsg" class="small" style="margin-top:10px"></div></div></main>`;
    bindInApp();
    DB_join = { fid, key, names: names || '' };
    try { localStorage.setItem('trener-join', JSON.stringify(DB_join)); } catch (e) {}
    document.getElementById('jg').onclick = () => { if (!D().tokenOk()) return D().token(true, 'join'); openPicker(fid, key); };
    if (D().tokenOk() && sessionStorage.getItem('trener-join-auto') !== fid) { sessionStorage.setItem('trener-join-auto', fid); setTimeout(() => openPicker(fid, key), 300); }
  }
  let DB_join = null;
  // podopieczny, który otworzył aplikację bez linku (np. z ikony na ekranie głównym – na iPhonie ma ona osobną pamięć) – może wkleić link
  function joinCard() {
    let pend = null; try { pend = JSON.parse(localStorage.getItem('trener-join') || 'null'); } catch (e) {}
    return `<div class="card" id="joincard" style="border-color:var(--accent)"><b>🔗 Jesteś podopiecznym?</b>
      <div class="small muted" style="margin:4px 0 10px">Trener wysłał Ci link do planu. Wklej go tutaj – nie zakładaj własnej listy podopiecznych.</div>
      ${pend ? `<button class="btn p w" data-jresume>▶ Dokończ dołączanie do planu</button><div style="height:8px"></div>` : ''}
      <button class="btn ${pend ? '' : 'p '}w" data-jpaste>📋 Wklej link od trenera</button></div>`;
  }
  function bindJoinCard() {
    const el = document.getElementById('joincard'); if (!el) return;
    const r = el.querySelector('[data-jresume]');
    if (r) r.onclick = () => { try { const j = JSON.parse(localStorage.getItem('trener-join')); location.hash = `#/join/${j.fid}/${j.key}${j.names ? '/' + j.names : ''}`; } catch (e) { toast('Wklej link jeszcze raz'); } };
    el.querySelector('[data-jpaste]').onclick = async () => {
      let clip = ''; try { clip = await navigator.clipboard.readText(); } catch (e) {}
      prompt2('Link od trenera', [{ k: 'l', label: 'Wklej całą wiadomość albo sam link', v: /join/i.test(clip) ? clip : '', type: 'area' }], o => {
        // Messenger/Facebook potrafią podać link „zakodowany” (l.facebook.com/l.php?u=https%3A…%23%2Fjoin%2F…)
        let t = String(o.l || ''); for (let i = 0; i < 3 && !/#\/join\//.test(t); i++) { try { t = decodeURIComponent(t); } catch (e) { t = t.replace(/%23/gi, '#').replace(/%2F/gi, '/'); } }
        const m = t.match(/#\/join\/[^\s&"'<>]+/);
        if (!m) return modal(`<h3>Nie widzę linku do planu</h3><p class="small muted">${/github\.io|trener/i.test(t) ? 'Wklejony tekst ma tylko adres aplikacji, bez końcówki <b>#/join/…</b>. Messenger czasem ją ucina – poproś trenera, żeby wysłał link jeszcze raz SMS-em albo WhatsAppem i skopiuj całą wiadomość.' : 'Skopiuj całą wiadomość od trenera (przytrzymaj ją → Kopiuj) i wklej tutaj.'}</p><button class="btn p w" data-x>OK</button>`, (mm, close) => mm.querySelector('[data-x]').onclick = close);
        location.hash = m[0];
      });
    };
  }
  function loadScript(src) { return new Promise((ok, no) => { if ([...document.scripts].some(s => s.src === src)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Nie można załadować okna Google')); document.head.appendChild(s); }); }
  async function openPicker(fid, key) {
    const msg = t => { const el = document.getElementById('jmsg'); if (el) el.innerHTML = t; };
    try {
      msg('Otwieram okno Google…');
      await loadScript('https://apis.google.com/js/api.js');
      await new Promise(ok => gapi.load('picker', ok));
      const view = new google.picker.DocsView(google.picker.ViewId.DOCS).setMode(google.picker.DocsViewMode.LIST);
      if (view.setFileIds) view.setFileIds(fid); else view.setQuery('podopieczny');
      const picker = new google.picker.PickerBuilder().addView(view).setOAuthToken(D().token ? (await D().token(false)) : '').setDeveloperKey(decodeURIComponent(key || '')).setAppId(APP_ID).setLocale('pl')
        .setTitle('Wybierz swój plan: podopieczny-…').setCallback(async data => {
          if (data.action === google.picker.Action.PICKED) { const id = data.docs && data.docs[0] && data.docs[0].id; await join(id || fid, DB_join && DB_join.names); }
          else if (data.action === google.picker.Action.CANCEL) msg('Anulowano – kliknij przycisk jeszcze raz.');
        }).build();
      picker.setVisible(true); msg('');
    } catch (e) { msg(`<span class="hl">${esc(e.message || 'Błąd')}</span>`); }
  }
  async function join(fid, names) {
    const msg = t => { const el = document.getElementById('jmsg'); if (el) el.innerHTML = t; };
    try {
      msg('Pobieram plan…');
      const t = await D().token(false);
      let p = await D().download(t, fid);
      if (!p || p.format !== FMT) throw new Error('To nie jest plik planu od trenera');
      let al = null;
      if (p.pseudo) { al = unb64(names || '') || {}; p = Privacy.revealFor({ aliases: al }, p); }
      const c = { id: p.cid, name: p.name, members: p.members || [], plans: clean(p.plans), sessions: clean(p.sessions), extraEx: clean(p.extraEx || []), warmup: clean(p.warmup || []), notes: [], docs: [], sheets: [], forms: [],
        share: { fileId: fid, base: snapshot(p), lastLocal: p.savedAt, lastSync: new Date().toISOString(), emails: [] } };
      if (al) { c.aliases = al; c.code = Object.keys(al).find(k => /^P\d+$/.test(k)) || undefined; }
      DB = { app: 'trener', version: 1, mode: 'client', clients: [c], savedAt: new Date().toISOString() };
      localStorage.setItem(KEY, JSON.stringify(DB));
      localStorage.removeItem('trener-join'); D().fetchEmail(t);
      toast('Gotowe! Twój plan jest w aplikacji'); location.replace('#/c/' + c.id);
    } catch (e) { msg(`<span class="hl">${esc(e.auth ? 'Zaloguj się ponownie' : e.message)}</span>`); }
  }
  // po powrocie z logowania Google na ekran dołączenia
  function resumeJoin() { try { const j = JSON.parse(localStorage.getItem('trener-join') || 'null'); if (j && !/^#\/join\//.test(location.hash) && D().tokenOk() && !isClient()) location.replace(`#/join/${j.fid}/${j.key}${j.names ? '/' + j.names : ''}`); } catch (e) {} }

  // ---------------------------------------------------------- start
  function init() {
    resumeJoin();
    if (!DB) return;
    if (D().tokenOk()) setTimeout(() => syncAll(false), 1200);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && D().tokenOk()) syncAll(false); if (document.visibilityState === 'hidden' && isClient()) { clearTimeout(timer); if (D().tokenOk()) syncAll(false); } });
    window.addEventListener('online', () => schedule());
  }
  return { isClient, joinCard, bindJoinCard, shareUi, keyUi, manageUi, syncAll, syncNow: () => syncAll(true), schedule, bar, inboxUi, inboxCount, clientBadge, renderJoin, init, _join: join, _link: link, _merge: merge, _payload: payload, _snapshot: snapshot, _planDiff: planDiff };
})();
