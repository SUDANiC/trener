/* Automatyczne dane z Garmina: arkusz „Trener – Garmin” (lub plik .json) na Dysku trenera, który codziennie aktualizuje Claude.
   Trener raz wskazuje plik w oknie Google (Picker) – to daje aplikacji dostęp tylko do tego pliku.
   Potem aplikacja sama sprawdza, czy plik się zmienił (przy starcie i po powrocie do aplikacji), i dokłada nowe dane
   tak samo jak przy ręcznym wczytaniu pliku z Garmina (format garmin-trener/1). */
'use strict';
const GSync = (() => {
  const APP_ID = '608016152088'; // numer projektu Google Cloud (jak w share.js)
  const MIN_GAP = 10 * 60000;    // nie częściej niż co 10 min bez kliknięcia
  let busy = false;
  const D = () => Drive._;
  const cfg = () => (DB && DB.garminFile) || null;

  function loadScript(src) { return new Promise((ok, no) => { if ([...document.scripts].some(s => s.src === src)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Nie można załadować okna Google')); document.head.appendChild(s); }); }

  // ---------------------------------------------------------- jednorazowe wskazanie pliku
  async function connectUi() {
    if (!Drive.connected) return modal(`<h3>Najpierw połącz Dysk Google</h3><p class="small muted">Plik z Garmina leży na Twoim Dysku. Połącz Dysk w Ustawieniach.</p><button class="btn p w" data-x>OK</button>`, (m, close) => m.querySelector('[data-x]').onclick = () => { close(); go('#/settings'); });
    if (!DB.pickerKey) return Share.keyUi(() => connectUi());
    if (!D().tokenOk()) { toast('Zaloguj się do Google, potem kliknij jeszcze raz'); return D().token(true, 'sync'); }
    try {
      await loadScript('https://apis.google.com/js/api.js');
      await new Promise(ok => gapi.load('picker', ok));
      const view = new google.picker.DocsView(google.picker.ViewId.DOCS).setMode(google.picker.DocsViewMode.LIST).setQuery('garmin');
      const picker = new google.picker.PickerBuilder().addView(view).setOAuthToken(await D().token(false)).setDeveloperKey(DB.pickerKey).setAppId(APP_ID).setLocale('pl')
        .setTitle('Wybierz arkusz Trener – Garmin').setCallback(async data => {
          if (data.action !== google.picker.Action.PICKED) return;
          const doc = data.docs && data.docs[0]; if (!doc) return;
          DB.garminFile = { id: doc.id, name: doc.name || 'Trener – Garmin', since: new Date().toISOString() };
          save(true);
          const n = await sync(true);
          if (cfg() && !cfg().error) toast(n ? `Połączono. Garmin: ${n}` : 'Połączono z plikiem Garmina');
          render();
        }).build();
      picker.setVisible(true);
    } catch (e) { toast(e.message || 'Błąd okna Google'); }
  }
  function disconnect() {
    confirmBox('Odłączyć automatyczne dane z Garmina? Wczytane dane zostają, plik na Dysku też.', () => { delete DB.garminFile; save(true); render(); }, 'Odłącz');
  }

  // ---------------------------------------------------------- sprawdzenie i wczytanie zmian
  async function sync(interactive) {
    const f = cfg();
    if (!f || busy || !navigator.onLine || Share.isClient()) return 0;
    if (!interactive && f.checked && Date.now() - new Date(f.checked) < MIN_GAP) return 0;
    if (!D().tokenOk()) { if (interactive) D().token(true, 'sync'); return 0; }
    busy = true;
    try {
      const t = await D().token(false);
      const meta = await (await D().api(`${D().API}/${f.id}?fields=modifiedTime,mimeType`, {}, t)).json();
      f.checked = new Date().toISOString();
      if (meta.modifiedTime === f.modified && !interactive) { f.error = null; return 0; }
      const sheet = meta.mimeType === 'application/vnd.google-apps.spreadsheet';
      const r = await D().api(`${D().API}/${f.id}${sheet ? '/export?mimeType=text/csv' : '?alt=media'}`, {}, t);
      const txt = await r.text();
      const res = importGarmin(sheet ? fromSheet(txt) : txt); // ta sama ścieżka co ręczny import (zapis + synchronizacja z Dyskiem)
      f.modified = meta.modifiedTime; f.lastSync = new Date().toISOString(); f.error = null; f.lastNew = res.na;
      save(true);
      if (res.na && !interactive) { toast(`⌚ Garmin: ${res.na} nowych aktywności`); render(); }
      return res.na;
    } catch (e) {
      f.error = e.auth ? 'auth' : /404|403/.test(e.message || '') ? 'Plik niedostępny – wskaż go ponownie' : (e.message || 'błąd');
      save(); if (interactive && !e.auth) toast('Garmin: ' + f.error);
      return 0;
    } finally { busy = false; }
  }

  // arkusz Google: wiersze [a|d, klucz, JSON] – a = aktywność, d = dzień (sen, HRV); dopisywane codziennie przez Claude
  function fromSheet(csv) {
    const acts = new Map(), days = new Map();
    for (const [k, , j] of parseCsv(csv)) {
      let o; try { o = JSON.parse(j); } catch (e) { continue; }
      if (k === 'a' && o && o.id != null) acts.set(String(o.id), o);
      else if (k === 'd' && o && o.date) days.set(o.date, Object.assign(days.get(o.date) || {}, o));
    }
    const dates = [...acts.values()].map(a => a.date).concat([...days.keys()]).filter(Boolean).sort();
    return JSON.stringify({ format: 'garmin-trener/1', from: dates[0], to: dates[dates.length - 1], activities: [...acts.values()], days: [...days.values()] });
  }

  // ---------------------------------------------------------- wygląd (karta w ustawieniach)
  function status() {
    const f = cfg(); if (!f) return '';
    if (f.error === 'auth') return '🔑 Zaloguj się ponownie do Google';
    if (f.error) return '⚠️ ' + esc(f.error);
    return f.lastSync ? `✅ Ostatnia aktualizacja: ${new Date(f.lastSync).toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : '⏳ Czeka na pierwsze pobranie';
  }
  function card() {
    const f = cfg();
    if (!f) return `<div class="card"><b>⌚ Garmin automatycznie</b><p class="small muted">Claude codziennie dopisuje Twoje dane z Garmin Connect do arkusza <b>Trener – Garmin</b> na Dysku (folder Trener). Wskaż go raz, a aplikacja sama dociągnie nowe aktywności, HRV i sen.</p><button class="btn p w" onclick="GSync.connectUi()">Wskaż arkusz Trener – Garmin</button></div>`;
    return `<div class="card"><b>⌚ Garmin automatycznie</b><div class="tiny muted">Plik: ${esc(f.name || 'Trener – Garmin')}</div><p class="small" style="margin:8px 0">${status()}</p>
      <div class="row"><button class="btn sm p grow" onclick="GSync.syncNow()">Sprawdź teraz</button><button class="btn sm grow" onclick="GSync.disconnect()">Odłącz</button></div></div>`;
  }

  // ---------------------------------------------------------- start
  function init() {
    if (DB && cfg()) setTimeout(() => sync(false), 2500);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(false); });
    window.addEventListener('online', () => sync(false));
  }
  async function syncNow() { const n = await sync(true); const f = cfg(); if (f && !f.error) toast(n ? `⌚ Garmin: ${n} nowych aktywności` : 'Garmin: brak nowych danych'); render(); }
  return { connectUi, disconnect, sync, syncNow, card, init };
})();
