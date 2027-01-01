/* Plan do wysłania podopiecznemu: obrazek albo PDF z ilustracjami ćwiczeń, celem, ostatnimi ciężarami i radą na koniec.
   Bez logowania i bez imion na grafice – wystarczy otworzyć obrazek w komunikatorze. */
'use strict';
const PlanShare = (() => {
  const TIP = 'Weź trochę mniejsze ciężary niż ostatnio, żeby nie przesadzić. Ostatnie powtórzenia mają być spokojne i dokładne. Jeśli coś boli – przerwij i daj mi znać.';
  const NEW = 'Zacznij od lekkiego ciężaru';
  const W = 1240, H = 1754, M = 70;
  const C = { bg: '#f4f7fb', card: '#ffffff', ink: '#111827', muted: '#5b6472', line: '#e3e8f0', accent: '#2563eb', pill: '#eaf1ff', img: '#dbeefa', tip: '#fff6e0', tipInk: '#92400e' };
  const F = (w, s) => `${w} ${s}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

  const tipOf = p => p.tip || (p.solo ? TIP : '');
  const range = a => { const v = a.filter(x => typeof x === 'number'); if (!v.length) return ''; const mn = Math.min(...v), mx = Math.max(...v); return mn === mx ? fmtNum(mn) : `${fmtNum(mn)}–${fmtNum(mx)}`; };
  // „7 kg × 12”; lastHint to opis sprzed aplikacji (np. kolor gumy) – znika, gdy ćwiczenie zostanie zapisane w aplikacji
  function lastText(c, e, member) {
    const l = lastFor(c, e, null, member || null);
    if (e.lastHint && !(l && l.s.date)) return e.lastHint;
    const sets = prevSets(l).filter(x => x.type !== 'w'); if (!sets.length) return '';
    const fields = MODES[exMode(c, e)][1], r = k => fields.includes(k) ? range(sets.map(x => x[k])) : '';
    const kg = r('kg'), reps = r('reps'), sec = r('sec');
    return [kg && kg + ' kg', reps && (kg ? reps : reps + ' powt.'), sec && sec + ' s'].filter(Boolean).join(' × ');
  }

  async function loadImg(url) {
    // dopisek w adresie: osobny wpis w pamięci aplikacji, bo obrazki pobrane przez <img> nie nadają się do rysowania na grafice
    const r = await fetch(url + '?canvas=1'); if (!r.ok) throw new Error(r.status);
    const u = URL.createObjectURL(await r.blob());
    try { const im = new Image(); im.src = u; await im.decode(); return im; } finally { setTimeout(() => URL.revokeObjectURL(u), 5000); }
  }
  async function pictures(p) { // dla każdego ćwiczenia [początek ruchu, koniec ruchu]
    await Promise.allSettled([loadRepdb(), loadExdb()]);
    return Promise.all(p.exercises.map(async e => {
      const f = fold(e.name), r = (REPDB || []).find(x => fold(x.n) === f), d = !r && (EXDB || []).find(x => fold(x.n) === f);
      const urls = r ? [r.img2, r.img] : d ? (d.img || []).slice(0, 2).map(i => EXDB_IMG + i) : [];
      return (await Promise.allSettled(urls.filter(Boolean).map(loadImg))).filter(x => x.status === 'fulfilled').map(x => x.value);
    }));
  }

  function blocks(c, p, pics) {
    const ctx = document.createElement('canvas').getContext('2d'), rr = Report.roundRect, out = [];
    const lines = (t, font, w) => { ctx.font = font; return Report.wrap(ctx, t, w); };
    const title = lines(p.name, F(800, 60), W - 2 * M);
    out.push({ h: 150 + title.length * 68, draw: (g, y) => {
      g.fillStyle = C.accent; g.fillRect(0, y, W, 12);
      g.font = F(700, 28); g.fillText(p.solo ? 'TRENING DO ZROBIENIA SAMODZIELNIE' : 'PLAN TRENINGOWY', M, y + 74);
      g.fillStyle = C.ink; g.font = F(800, 60); title.forEach((t, i) => g.fillText(t, M, y + 142 + i * 68));
    } });
    const L = ssLabelsFor(p.exercises.map(e => e.ss));
    p.exercises.forEach((e, i) => {
      const im = pics[i] || [], S = 230, iw = im.length ? im.length * S + (im.length - 1) * 12 : 0;
      const x = M + 28 + (iw ? iw + 34 : 0), w = W - M - 28 - x;
      const name = lines(`${L[i] || i + 1 + '.'} ${e.name}`, F(800, 36), w), was = lastText(c, e, p.member), last = lines(was ? `Ostatnio: ${was}` : NEW, F(600, 27), w), note = e.note ? lines(e.note, F(400, 25), w) : [];
      const target = targetText(e.target);
      const th = name.length * 44 + (target ? 66 : 0) + last.length * 36 + note.length * 33 + 8, h = Math.max(iw ? S : 0, th) + 56;
      out.push({ h: h + 22, draw: (g, y) => {
        g.fillStyle = C.card; rr(g, M, y, W - 2 * M, h, 26); g.fill(); g.strokeStyle = C.line; g.lineWidth = 2; g.stroke();
        im.forEach((pic, k) => { const ix = M + 28 + k * (S + 12), iy = y + (h - S) / 2, s = Math.min(S / pic.width, S / pic.height), dw = pic.width * s, dh = pic.height * s;
          g.save(); rr(g, ix, iy, S, S, 20); g.clip(); g.fillStyle = C.img; g.fillRect(ix, iy, S, S); g.drawImage(pic, ix + (S - dw) / 2, iy + (S - dh) / 2, dw, dh); g.restore(); });
        let yy = y + (h - th) / 2 + 34;
        g.fillStyle = C.ink; g.font = F(800, 36); for (const t of name) { g.fillText(t, x, yy); yy += 44; }
        if (target) { g.font = F(800, 32); const tw = g.measureText(target).width + 40; g.fillStyle = C.pill; rr(g, x, yy - 26, tw, 50, 14); g.fill(); g.fillStyle = C.accent; g.fillText(target, x + 20, yy + 10); yy += 66; }
        g.fillStyle = C.ink; g.font = F(600, 27); for (const t of last) { g.fillText(t, x, yy); yy += 36; }
        g.fillStyle = C.muted; g.font = F(400, 25); for (const t of note) { g.fillText(t, x, yy); yy += 33; }
      } });
    });
    const tip = tipOf(p);
    if (tip) { const tl = lines(tip, F(500, 30), W - 2 * M - 72), h = 96 + tl.length * 42;
      out.push({ h: h + 22, draw: (g, y) => {
        g.fillStyle = C.tip; rr(g, M, y, W - 2 * M, h, 26); g.fill();
        g.fillStyle = C.tipInk; g.font = F(800, 32); g.fillText('💡 Rada na koniec', M + 36, y + 56);
        g.font = F(500, 30); tl.forEach((t, i) => g.fillText(t, M + 36, y + 104 + i * 42));
      } }); }
    return out;
  }
  const FOOT = 56;
  function foot(g, y) { if (!REPDB) return; g.fillStyle = C.muted; g.font = F(400, 20); g.fillText('Ilustracje: Exercise data by RepDB (repdb.co)', M, y); }
  function sheet(h) { const cv = document.createElement('canvas'); cv.width = W; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = C.bg; g.fillRect(0, 0, W, h); return [cv, g]; }
  function image(bs) { const h = bs.reduce((a, b) => a + b.h, 0), [cv, g] = sheet(h + FOOT); let y = 0; for (const b of bs) { b.draw(g, y); y += b.h; } foot(g, h + 24); return cv; }
  function pages(bs) { // A4
    const out = []; let g = null, y = H;
    for (const b of bs) { if (y + b.h > H - FOOT) { const s = sheet(H); out.push(s[0]); g = s[1]; foot(g, H - 28); y = out.length > 1 ? 50 : 0; } b.draw(g, y); y += b.h; }
    return out;
  }

  async function ui(c, p) {
    if (!p.exercises.length) return toast('Plan jest pusty');
    toast('Przygotowuję plan…');
    const pics = await pictures(p), bs = blocks(c, p, pics), img = image(bs), missing = p.exercises.filter((e, i) => !pics[i].length).length;
    const file = Report.slug(p.name) || 'plan';
    modal(`<h3>📤 Udostępnij: ${esc(p.name)}</h3>
      ${missing ? `<div class="small hl" style="margin-bottom:8px">Bez ilustracji: ${missing} z ${p.exercises.length} ćwiczeń (brak internetu albo nazwy spoza biblioteki).</div>` : ''}
      <img src="${img.toDataURL('image/jpeg', 0.85)}" alt="Podgląd planu" style="width:100%;border-radius:12px;display:block;margin-bottom:10px">
      <button class="btn p w" data-png>🖼️ Wyślij jako obrazek</button><div style="height:8px"></div>
      <button class="btn w" data-pdf>📄 Wyślij jako PDF</button>`, m => {
      // plik gotowy przed kliknięciem – iPhone pozwala na „Udostępnij” tylko od razu po dotknięciu
      const png = new Promise(r => img.toBlob(r, 'image/png'));
      m.querySelector('[data-png]').onclick = async () => Report.deliver(await png, file + '.png', p.name);
      m.querySelector('[data-pdf]').onclick = () => Report.deliver(Report.pdfFromCanvases(pages(bs)), file + '.pdf', p.name);
    });
  }
  return { ui, lastText, tipOf, TIP, NEW, _blocks: blocks, _image: image, _pages: pages, _pictures: pictures };
})();
