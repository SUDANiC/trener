/* Raport z treningu: czytelne podsumowanie jako PDF lub obrazek do wysłania podopiecznemu */
'use strict';
const Report = (() => {
  const W = 1240, H = 1754, M = 90; // A4 przy ~150 dpi
  const C = { bg: '#ffffff', ink: '#111827', muted: '#6b7280', line: '#e5e7eb', accent: '#2563eb', soft: '#eff6ff', warn: '#d97706', bad: '#dc2626', drop: '#9333ea' };
  const F = (w, s) => `${w} ${s}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

  function wrap(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    return lines;
  }
  function setLine(x, mode) {
    const kg = x.kg != null ? fmtNum(x.kg) + ' kg' : '', reps = x.reps != null ? fmtNum(x.reps) + ' powt.' : '', sec = x.sec ? x.sec + ' s' : '';
    const parts = mode === 't' ? [sec || reps, kg] : mode === 'kgt' ? [kg, sec || reps] : mode === 'r' ? [reps, kg, sec] : [kg, reps, sec];
    const t = parts.filter(Boolean).join(' × ');
    return t || x.raw || '–';
  }

  // układ: lista bloków do narysowania; każdy blok zna swoją wysokość
  function layout(c, s) {
    const ctx = document.createElement('canvas').getContext('2d');
    const blocks = [];
    const p = plan(c, s.planId);
    const title = s.members && s.members.length > 1 ? 'Trening wspólny' : (p ? p.name : 'Trening');
    const when = s.date ? new Date(s.date).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    let nSets = 0, vol = 0, reps = 0;
    for (const en of s.entries) for (const x of en.sets) if (x.type !== 'w') { nSets++; if (typeof x.reps === 'number') reps += x.reps; vol += setVol(c, en, x); }
    blocks.push({ h: 250, draw: (g, y) => {
      g.fillStyle = C.accent; g.fillRect(0, y, W, 10);
      g.fillStyle = C.muted; g.font = F(600, 26); g.fillText('RAPORT Z TRENINGU', M, y + 70);
      g.fillStyle = C.ink; g.font = F(800, 56); g.fillText(c.name, M, y + 140);
      g.font = F(500, 30); g.fillStyle = C.muted;
      g.fillText(`${title}${s.members && s.members.length > 1 ? ' · ' + s.members.join(' + ') : (s.member ? ' · ' + s.member : '')}`, M, y + 190);
      g.fillText(when.charAt(0).toUpperCase() + when.slice(1), M, y + 232);
    } });
    const stats = [[s.dur ? s.dur + ' min' : '–', 'czas'], [String(s.entries.length), 'ćwiczenia'], [String(nSets), 'serie robocze'], [vol ? fmtNum(Math.round(vol)) + ' kg' : String(reps), vol ? 'objętość' : 'powtórzenia']];
    blocks.push({ h: 170, draw: (g, y) => {
      const bw = (W - 2 * M - 3 * 24) / 4;
      stats.forEach(([v, l], i) => {
        const x = M + i * (bw + 24);
        g.fillStyle = C.soft; roundRect(g, x, y + 20, bw, 120, 18); g.fill();
        g.fillStyle = C.accent; g.font = F(800, 40); g.textAlign = 'center'; g.fillText(v, x + bw / 2, y + 82);
        g.fillStyle = C.muted; g.font = F(500, 24); g.fillText(l, x + bw / 2, y + 120); g.textAlign = 'left';
      });
    } });
    const labels = ssLabelsFor(s.entries.map(en => en.ss));
    s.entries.forEach((en, ei) => {
      const ex = exById(c, en.exId) || { name: '?' };
      const mode = exMode(c, ex, en);
      ctx.font = F(700, 36);
      const nameLines = wrap(ctx, (labels[ei] ? labels[ei] + '  ' : '') + ex.name, W - 2 * M - 40);
      ctx.font = F(400, 26);
      const notes = [];
      if (en.swapFor) notes.push('zamiast: ' + exName(c, en.swapFor));
      if (en.note) notes.push('📝 ' + en.note);
      const noteLines = notes.flatMap(n => wrap(ctx, n, W - 2 * M - 40));
      const rows = en.sets.length;
      const h = 40 + nameLines.length * 46 + noteLines.length * 36 + rows * 52 + 34;
      blocks.push({ h, draw: (g, y) => {
        g.strokeStyle = C.line; g.lineWidth = 2; roundRect(g, M, y + 10, W - 2 * M, h - 20, 20); g.stroke();
        let yy = y + 64;
        if (labels[ei]) { g.fillStyle = C.drop; g.fillRect(M, y + 10, 8, h - 20); }
        g.fillStyle = C.ink; g.font = F(700, 36);
        for (const l of nameLines) { g.fillText(l, M + 30, yy); yy += 46; }
        if (en.member && s.members && s.members.length > 1) { g.fillStyle = C.accent; g.font = F(700, 24); g.textAlign = 'right'; g.fillText(en.member, W - M - 30, y + 60); g.textAlign = 'left'; }
        g.font = F(400, 26); g.fillStyle = C.muted;
        for (const l of noteLines) { g.fillText(l, M + 30, yy - 6); yy += 36; }
        en.sets.forEach((x, si) => {
          const lab = setLabel(en.sets, si), t = x.type;
          g.fillStyle = t === 'w' ? '#fef3c7' : t === 'f' ? '#fee2e2' : t === 'd' ? '#f3e8ff' : '#f3f4f6';
          roundRect(g, M + 30, yy - 30, 56, 40, 10); g.fill();
          g.fillStyle = t === 'w' ? C.warn : t === 'f' ? C.bad : t === 'd' ? C.drop : C.ink;
          g.font = F(800, 24); g.textAlign = 'center'; g.fillText(lab, M + 58, yy - 2); g.textAlign = 'left';
          g.fillStyle = C.ink; g.font = F(500, 30); g.fillText(setLine(x, mode), M + 110, yy);
          if (t && STYPES[t]) { g.fillStyle = C.muted; g.font = F(400, 22); g.textAlign = 'right'; g.fillText(STYPES[t][1].toLowerCase(), W - M - 30, yy - 2); g.textAlign = 'left'; }
          yy += 52;
        });
      } });
    });
    return blocks;
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function pages(c, s) {
    const blocks = layout(c, s), out = [];
    let cv = null, g = null, y = 0, n = 0;
    const footer = () => { g.fillStyle = C.muted; g.font = F(400, 20); g.fillText(`Trener · ${c.name}`, M, H - 50); g.textAlign = 'right'; g.fillText(`str. ${n}`, W - M, H - 50); g.textAlign = 'left'; };
    const newPage = () => { if (cv) footer(); cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); g.fillStyle = C.bg; g.fillRect(0, 0, W, H); y = n ? 60 : 0; n++; out.push(cv); };
    newPage();
    for (const b of blocks) { if (y + b.h > H - 100 && y > 200) newPage(); b.draw(g, y); y += b.h; }
    footer();
    return out;
  }

  // ---- minimalny PDF z obrazami JPEG (strony A4)
  function pdfFromCanvases(canvases) {
    const enc = new TextEncoder(), parts = [], offsets = [];
    let len = 0;
    const push = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
    const jpg = cv => { const b64 = cv.toDataURL('image/jpeg', 0.9).split(',')[1], bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
    const nPages = canvases.length, kids = [];
    for (let i = 0; i < nPages; i++) kids.push(`${3 + i * 3} 0 R`);
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const obj = (id, body, stream) => { offsets[id] = len; push(`${id} 0 obj\n${body}\n`); if (stream) { push('stream\n'); push(stream); push('\nendstream\n'); } push('endobj\n'); };
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${nPages} >>`);
    canvases.forEach((cv, i) => {
      const pid = 3 + i * 3, iid = pid + 1, cid = pid + 2, img = jpg(cv);
      const content = enc.encode('q 595.28 0 0 841.89 0 0 cm /Im0 Do Q');
      obj(pid, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${iid} 0 R >> >> /Contents ${cid} 0 R >>`);
      obj(iid, `<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>`, img);
      obj(cid, `<< /Length ${content.length} >>`, content);
    });
    const total = 2 + nPages * 3, xref = len;
    let x = `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= total; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + `trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  function stitch(canvases) { // jeden długi obrazek do komunikatorów
    const out = document.createElement('canvas'); out.width = W;
    const hs = canvases.map((cv, i) => i === canvases.length - 1 ? lastUsed(cv) : cv.height);
    out.height = hs.reduce((a, b) => a + b, 0);
    const g = out.getContext('2d'); let y = 0;
    canvases.forEach((cv, i) => { g.drawImage(cv, 0, 0, W, hs[i], 0, y, W, hs[i]); y += hs[i]; });
    return out;
  }
  function lastUsed(cv) { // przytnij pustą końcówkę ostatniej strony
    const g = cv.getContext('2d'), d = g.getImageData(0, 0, W, H - 120).data;
    for (let y = H - 121; y > 0; y -= 4) { for (let x = 0; x < W; x += 8) { const i = (y * W + x) * 4; if (d[i] < 245 || d[i + 1] < 245) return Math.min(H, y + 60); } }
    return H;
  }
  async function deliver(blob, name, title) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    toast('Raport zapisany w Pobranych');
  }
  function fileBase(c, s) { const d = (s.date || new Date().toISOString()).slice(0, 10); return `trening-${c.name.split(/\s+/)[0].toLowerCase()}-${d}`.replace(/[^a-z0-9ąćęłńóśźż\-]/gi, ''); }
  async function share(c, s, kind) {
    const cvs = pages(c, s);
    if (kind === 'png') { const img = stitch(cvs); const blob = await new Promise(r => img.toBlob(r, 'image/png')); return deliver(blob, fileBase(c, s) + '.png', 'Raport z treningu'); }
    return deliver(pdfFromCanvases(cvs), fileBase(c, s) + '.pdf', 'Raport z treningu');
  }
  function preview(c, s) { const img = stitch(pages(c, s)); return img.toDataURL('image/jpeg', 0.8); }
  function menuFor(c, s) {
    menu([{ label: 'Wyślij jako PDF', icon: '📄', fn: () => share(c, s, 'pdf') },
          { label: 'Wyślij jako obrazek (WhatsApp/Messenger)', icon: '🖼️', fn: () => share(c, s, 'png') },
          { label: 'Podgląd raportu', icon: '👁️', fn: () => modal(`<img src="${preview(c, s)}" style="width:100%;border-radius:12px"><div style="height:10px"></div><button class="btn p w" data-x>Zamknij</button>`, (m, close) => m.querySelector('[data-x]').onclick = close) }]);
  }

  // ---------------------------------------------------------- tekst do Stravy
  // Strava nie przyjmuje gotowego opisu z innej aplikacji, więc tekst się kopiuje. Zapis „3x10 60 kg” czyta też
  // import ćwiczeń z tekstu w aplikacji Strava. Notatki i imiona pomijamy – opis na Stravie widzą inni.
  function stravaText(c, s, member, en) {
    const group = s.members && s.members.length > 1;
    const mine = s.entries.filter(e => !group || (entryMember(s, e) || member) === member);
    const num = n => en ? fmtNum(n).replace(',', '.') : fmtNum(n);
    const ok = x => x.type !== 'w' && (x.reps != null || x.sec); // bez rozgrzewkowych
    let nSets = 0, vol = 0; const lines = [];
    for (const e of mine) {
      const sets = e.sets.filter(ok); if (!sets.length) continue;
      const runs = []; // kolejne takie same serie razem: 3x10 60 kg
      for (const x of sets) {
        nSets++; vol += setVol(c, e, x);
        const what = (x.reps != null ? num(x.reps) : x.sec + ' s') + (x.kg ? ` ${num(x.kg)} kg` : '') + (x.reps != null && x.sec ? ` (${x.sec} s)` : '');
        const last = runs[runs.length - 1];
        if (last && last.what === what) last.n++; else runs.push({ n: 1, what });
      }
      const pl = exName(c, e.exId), li = en && typeof libInfo === 'function' ? libInfo(pl) : null;
      lines.push(`${(li && li.en) || pl}: ${runs.map(r => `${r.n}x${r.what}`).join(', ')}`);
    }
    const sum = [s.dur ? `⏱ ${s.dur} min` : '', nSets ? `${en ? 'sets' : 'serie'}: ${nSets}` : '', vol ? `${en ? 'volume' : 'objętość'}: ${fmtNum(Math.round(vol))} kg` : ''].filter(Boolean).join(' · ');
    const p = plan(c, group && s.planIds ? s.planIds[member] : s.planId);
    return { title: `${p ? p.name : 'Trening siłowy'} 💪`, text: [sum, lines.join('\n')].filter(Boolean).join('\n\n') };
  }
  function stravaFor(c, s) {
    if (s.members && s.members.length > 1) return menu(s.members.map(m => ({ label: m, icon: '👤', fn: () => stravaUi(c, s, m) })));
    stravaUi(c, s, null);
  }
  function stravaUi(c, s, member) {
    const o = stravaText(c, s, member, false);
    modal(`<h3>🏅 Tekst do Stravy${member ? ' · ' + esc(member) : ''}</h3>
      <label class="field"><span>Tytuł</span><div class="row"><input class="inp" data-t value="${esc(o.title)}"><button class="btn" data-ct style="flex:none">Kopiuj</button></div></label>
      <label class="field"><span>Opis (możesz poprawić)</span><textarea class="inp" data-d style="min-height:190px">${esc(o.text)}</textarea></label>
      <label class="row small" style="margin-bottom:10px"><input type="checkbox" data-en style="width:22px;height:22px;flex:none"><span>Angielskie nazwy ćwiczeń (gdy Strava nie rozpozna polskich)</span></label>
      <button class="btn p w" data-cd>📋 Kopiuj opis</button>
      ${navigator.share ? '<div style="height:8px"></div><button class="btn w" data-sh>📤 Wyślij tekst (np. Messengerem)</button>' : ''}
      <p class="tiny muted" style="margin:10px 0 0"><b>Trening z zegarka jest już na Stravie?</b> Otwórz go → edytuj → wklej w opis.<br><b>Nie ma go?</b> Strava → ＋ → aktywność ręczna → trening siłowy → wklej.<br><b>Serie i mapa mięśni:</b> przy dodawaniu ćwiczeń w aplikacji Strava wybierz import z tekstu i wklej to samo.</p>`, m => {
      const T = m.querySelector('[data-t]'), A = m.querySelector('[data-d]');
      const copy = async (el, msg) => {
        try { await navigator.clipboard.writeText(el.value); toast(msg); }
        catch (e) { el.focus(); el.select(); let done = false; try { done = document.execCommand('copy'); } catch (e2) {} toast(done ? msg : 'Zaznaczono – wybierz „Kopiuj”'); }
      };
      m.querySelector('[data-ct]').onclick = e => { e.preventDefault(); copy(T, 'Skopiowano tytuł'); };
      m.querySelector('[data-cd]').onclick = () => copy(A, 'Skopiowano opis – wklej w Stravie');
      m.querySelector('[data-en]').onchange = async e => {
        const box = e.target;
        if (box.checked) { try { await loadExdb(); } catch (x) {} try { await loadRepdb(); } catch (x) {} } // bez internetu zostają polskie nazwy
        A.value = stravaText(c, s, member, box.checked).text;
        if (box.checked && !s.entries.some(en => (libInfo(exName(c, en.exId)) || {}).en)) toast('Nie znalazłem angielskich nazw');
      };
      const sh = m.querySelector('[data-sh]'); if (sh) sh.onclick = async () => { try { await navigator.share({ text: T.value + '\n\n' + A.value }); } catch (e) {} };
    });
  }

  // ---------------------------------------------------------- dokumenty (ankieta, ocena, pomiary, profil)
  function docPages(spec) {
    const cvs = []; let g, y;
    const page = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); g.fillStyle = C.bg; g.fillRect(0, 0, W, H); cvs.push(cv); y = M;
      if (cvs.length > 1) { g.fillStyle = C.muted; g.font = F(500, 22); g.fillText(spec.title + ' · ' + (spec.who || ''), M, y); y += 40; } };
    const need = h => { if (y + h > H - M) page(); };
    page();
    g.fillStyle = C.accent; g.fillRect(M, y, 10, 92);
    g.fillStyle = C.ink; g.font = F(800, 50); g.fillText(spec.title, M + 30, y + 46);
    g.fillStyle = C.muted; g.font = F(500, 26); g.fillText(spec.subtitle || '', M + 30, y + 86); y += 130;
    const LW = 420, VX = M + LW + 20, VW = W - M - VX;
    for (const sec of spec.sections) {
      if (sec.h) { need(150); y += 14; g.fillStyle = C.accent; g.font = F(800, 28); g.fillText(sec.h.toUpperCase(), M, y + 28); y += 44; g.fillStyle = C.line; g.fillRect(M, y, W - 2 * M, 2); y += 14; }
      if (sec.note) { g.font = F(400, 22); const ls = wrap(g, sec.note, W - 2 * M); need(ls.length * 30 + 6); g.fillStyle = C.muted; ls.forEach(l => { g.fillText(l, M, y + 22); y += 30; }); y += 6; }
      for (const [l, v, flag] of (sec.rows || [])) {
        g.font = F(500, 24); const ll = wrap(g, l, LW); g.font = F(700, 25); const vl = String(v || '–').split('\n').flatMap(t => wrap(g, t, VW));
        const hh = Math.max(ll.length, vl.length) * 33 + 14; need(hh);
        if (flag) { g.fillStyle = flag === 'ok' ? '#ecfdf5' : '#fff7ed'; roundRect(g, M - 10, y - 2, W - 2 * M + 20, hh - 4, 10); g.fill(); }
        g.fillStyle = C.muted; g.font = F(500, 24); ll.forEach((t, i) => g.fillText(t, M, y + 26 + i * 33));
        g.fillStyle = flag === 'warn' ? C.warn : v ? C.ink : C.line; g.font = F(700, 25); vl.forEach((t, i) => g.fillText(t, VX, y + 26 + i * 33));
        y += hh; g.fillStyle = C.line; g.fillRect(M, y - 6, W - 2 * M, 1);
      }
      for (const it of (sec.list || [])) { g.font = F(500, 25); const ls = wrap(g, it, W - 2 * M - 30); need(ls.length * 34 + 6); g.fillStyle = sec.listColor || C.ink; g.fillText('•', M, y + 26); ls.forEach((t, i) => g.fillText(t, M + 30, y + 26 + i * 34)); y += ls.length * 34 + 6; }
      if (sec.text) { g.font = F(400, 25); const ls = sec.text.split('\n').flatMap(p => wrap(g, p, W - 2 * M)); for (const t of ls) { need(36); g.fillStyle = C.ink; g.fillText(t, M, y + 26); y += 36; } }
      if (sec.table) { const { head, rows } = sec.table, n = head.length, c0 = 340, cw = (W - 2 * M - c0) / (n - 1);
        need(50); g.fillStyle = C.soft; g.fillRect(M, y, W - 2 * M, 44); g.fillStyle = C.accent; g.font = F(700, 22);
        head.forEach((t, i) => { const x = i ? M + c0 + cw * (i - 1) + cw - 10 : M + 10; g.textAlign = i ? 'right' : 'left'; g.fillText(t, x, y + 30); }); y += 50;
        for (const r of rows) { need(40); r.forEach((t, i) => { g.textAlign = i ? 'right' : 'left'; g.fillStyle = i ? (i === n - 1 ? C.ink : C.muted) : C.ink; g.font = F(i === n - 1 ? 700 : 500, 23); g.fillText(String(t ?? ''), i ? M + c0 + cw * (i - 1) + cw - 10 : M + 10, y + 27); }); g.textAlign = 'left'; y += 40; g.fillStyle = C.line; g.fillRect(M, y - 4, W - 2 * M, 1); } y += 6; }
      y += 10;
    }
    cvs.forEach((cv, i) => { const x = cv.getContext('2d'); x.fillStyle = C.muted; x.font = F(500, 20); x.fillText(`Trener · ${new Date().toLocaleDateString('pl-PL')}`, M, H - 40); x.textAlign = 'right'; x.fillText(`${i + 1} / ${cvs.length}`, W - M, H - 40); x.textAlign = 'left'; });
    cvs[cvs.length - 1].usedH = y;
    return cvs;
  }
  const slug = t => String(t || '').toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9ąćęłńóśźż\-]/gi, '');
  const plainDate = d => d ? new Date(d).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  function cellFor(c, f, fd, prev) { // tekst i oznaczenie jednego pola jednej osoby
    const a = f.a; let v = fieldValueText(fd, a), flag = null;
    if (fd.type === 'test' && a[fd.k]) flag = a[fd.k] === fd.opts[0] ? 'ok' : 'warn';
    if (fd.type === 'yn' && a[fd.k] === 'Tak' && fd.flag) flag = 'warn';
    if (prev && v && parseNum(prev.a[fd.k]) != null && parseNum(a[fd.k]) != null) { const d = parseNum(a[fd.k]) - parseNum(prev.a[fd.k]); v += `   (${d > 0 ? '+' : d < 0 ? '−' : '±'}${fmtNum(Math.abs(+d.toFixed(2)))} vs ${new Date(prev.date).toLocaleDateString('pl-PL')})`; }
    return { v, flag };
  }
  function formSpec(c, f) {
    const G = groupOf(c, f), S = FORMS[f.type], multi = G.length > 1;
    const who = multi ? G.map(g => g.member).join(' + ') : f.member || f.a.name || c.name;
    const prevs = G.map(g => S.meas ? prevOf(c, g) : null);
    const sections = S.sections.map(sec => {
      const rows = [];
      for (const fd of sec.f) {
        const shared = multi && S.share && !fd.personal && (G[0].shared || {})[fd.k];
        const cells = (shared ? [G[0]] : G).map((g, i) => ({ m: g.member, ...cellFor(c, g, fd, prevs[i]) }));
        const filled = cells.filter(x => x.v);
        if (!filled.length && (fd.type === 'area' || S.meas)) continue;
        const v = !multi ? cells[0].v : shared ? (cells[0].v ? cells[0].v + '   (wspólne)' : '') : filled.map(x => `${x.m}: ${x.v}`).join('\n');
        const flag = cells.some(x => x.flag === 'warn') ? 'warn' : cells.some(x => x.flag === 'ok') ? 'ok' : null;
        rows.push([fd.type === 'area' && fd.small ? 'Uwagi' : fd.l, v, flag]);
      }
      return { h: sec.t, note: sec.obs, rows };
    }).filter(s => s.rows.length);
    const pre = (g, t) => multi ? `${g.member}: ${t}` : t;
    if (f.type === 'ocena') { const fi = G.flatMap(g => assessFindings(g).map(t => pre(g, t))); sections.unshift({ h: 'Do pracy', list: fi.length ? fi : ['Wszystkie testy prawidłowe'], listColor: fi.length ? C.warn : C.ink }); }
    if (S.meas) {
      const ch = [], st = [];
      G.forEach((g, i) => { const prev = prevs[i]; if (prev) changeSummary(prev, g).forEach(t => ch.push(pre(g, t)));
        const first = measureSeries(c, g.member, g.type)[0]; if (first && prev && first.id !== prev.id && first.id !== g.id) changeSummary(first, g).forEach(t => st.push(pre(g, t) + ` (od ${new Date(first.date).toLocaleDateString('pl-PL')})`)); });
      if (st.length) sections.unshift({ h: 'Od początku współpracy', list: st });
      if (ch.length) sections.unshift({ h: 'Zmiany od poprzedniego pomiaru', list: ch });
    }
    if (f.type === 'ankieta') { const fl = G.flatMap(g => healthFlags(g).map(t => pre(g, t))); if (fl.length) sections.push({ h: 'Uwagi zdrowotne', list: fl, listColor: C.warn }); }
    return { title: S.title, who, subtitle: `${who} · ${plainDate(f.date)}`, sections, file: `${f.type}-${slug(G.map(g => (g.member || g.a.name || c.name).split(/\s+/)[0]).join('-'))}-${f.date}` };
  }
  function profileSpec(c, mem) {
    const P = profileData(c, mem), a = P.an ? P.an.a : {}, who = a.name || mem || c.name, sections = [];
    const age = ageOf(a);
    sections.push({ h: 'Dane', rows: [['Wiek', age ? age + ' lat' : ''], ['Wzrost', a.height ? a.height + ' cm' : ''], ['Telefon', a.phone], ['E-mail', a.email], ['Główny cel', a.goals_p || (a.goals || [])[0] || a.goals_o], ['Pozostałe cele', (a.goals || []).filter(g => g !== a.goals_p).join(', ')], ['Treningi w tygodniu', a.perWeek], ['Preferowane terminy', a.days]].filter(r => r[1]) });
    if (P.flags.length) sections.push({ h: 'Zdrowie – uwagi', list: P.flags, listColor: C.warn });
    if (P.oc) sections.push({ h: `Ocena aparatu ruchu (${new Date(P.oc.date).toLocaleDateString('pl-PL')})`, list: P.finds.length ? P.finds : ['Wszystkie testy prawidłowe'], listColor: P.finds.length ? C.warn : C.ink, text: P.oc.a.sum || '' });
    const mtable = (all, type, h) => {
      if (!all.length) return;
      const ms = all.length > 5 ? [all[0], ...all.slice(-4)] : all;
      const keys = measKeys(type).filter(fd => ms.some(m => parseNum(m.a[fd.k]) != null));
      const head = ['', ...ms.map(m => new Date(m.date).toLocaleDateString('pl-PL', { day: 'numeric', month: 'numeric', year: '2-digit' })), ...(ms.length > 1 ? ['Zmiana'] : [])];
      const rows = keys.map(fd => { const vs = ms.map(m => parseNum(m.a[fd.k])); const fv = vs.find(v => v != null), lv = vs[vs.length - 1];
        const d = fv != null && lv != null ? lv - fv : null;
        return [fd.l.replace(/\s*\(.*\)/, '') + (fd.u ? ` (${fd.u})` : ''), ...vs.map(v => v == null ? '–' : fmtNum(v)), ...(ms.length > 1 ? [d == null ? '' : (d > 0 ? '+' : d < 0 ? '−' : '±') + fmtNum(Math.abs(+d.toFixed(2)))] : [])]; });
      if (ms.length === 1) head.push(''), rows.forEach(r => r.push(''));
      sections.push({ h, table: { head, rows } });
      if (all.length > 1) sections.push({ list: changeSummary(all[0], all[all.length - 1]) });
    };
    mtable(P.ob, 'obwody', 'Obwody');
    mtable(P.ta, 'tanita', 'Tanita – skład ciała');
    const fr = P.fr;
    sections.push({ h: 'Trening', rows: [['Treningi – ostatnie 4 tygodnie', String(fr.w4)], ['Treningi – ostatnie 12 tygodni', String(fr.w12)], ['Wszystkie zapisane treningi', String(fr.all)], ...(fr.last ? [['Ostatni trening', plainDate(fr.last)]] : [])] });
    if (P.str.length) sections.push({ h: 'Postęp siłowy (najlepszy ciężar)', table: { head: ['Ćwiczenie', 'Start', 'Rekord', 'Ostatnio'], rows: P.str.map(x => [x.name.length > 26 ? x.name.slice(0, 25) + '…' : x.name, fmtNum(x.first) + ' kg', fmtNum(x.max) + ' kg', fmtNum(x.last) + ' kg']) } });
    return { title: 'Profil podopiecznego', who, subtitle: `${who} · stan na ${plainDate(new Date())}`, sections, file: `profil-${slug(who.split(/\s+/)[0])}-${new Date().toISOString().slice(0, 10)}` };
  }
  function docMenu(spec) {
    const cvs = docPages(spec);
    menu([{ label: 'Zapisz / wyślij PDF', icon: '📄', fn: () => deliver(pdfFromCanvases(cvs), spec.file + '.pdf', spec.title) },
          { label: 'Wyślij jako obrazek', icon: '🖼️', fn: async () => { const img = stitch(cvs); const blob = await new Promise(r => img.toBlob(r, 'image/png')); deliver(blob, spec.file + '.png', spec.title); } },
          { label: 'Podgląd', icon: '👁️', fn: () => modal(`<img src="${stitch(cvs).toDataURL('image/jpeg', .8)}" style="width:100%;border-radius:12px"><div style="height:10px"></div><button class="btn p w" data-x>Zamknij</button>`, (m, close) => m.querySelector('[data-x]').onclick = close) }]);
  }
  const formPdf = (c, f) => docMenu(formSpec(c, f));
  const profilePdf = (c, mem) => docMenu(profileSpec(c, mem));
  return { share, deliver, wrap, roundRect, slug, menuFor, stravaFor, stravaText, pages, pdfFromCanvases, formPdf, profilePdf, docPages, formSpec, profileSpec };
})();
