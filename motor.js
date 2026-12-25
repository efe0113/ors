/* Kaydırdıkça oynayan film. Kareler kare/*.js paketlerinde (çift tıklayınca da açılır), arka planda çözülür.
   Film({ n, harita, duraklar, cerceve, kamera, maske:{n}, isim:{kur, ciz}, son, her })
   p: 0..1 kaydırma, f: film karesi. .kutu içindeki her şey karenin üstüne birebir oturur. */
window.Film = function (o) {
  const $ = s => document.querySelector(s), film = $('.film'), sahne = $('.sahne'), kutu = $('.kutu'), cv = $('#film'), cx = cv.getContext('2d', { alpha: false });
  const W = 1280, H = 720, N = o.n, az = matchMedia('(prefers-reduced-motion: reduce)').matches, kok = document.documentElement, sik = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  cv.width = W; cv.height = H;
  const yazi = [...document.querySelectorAll('[data-g]')].map(e => ({ e, g: +e.dataset.g, c: +(e.dataset.c || 9), r: +(e.dataset.r || .03), v: -1 }));
  const blob = { '': [], s: [] }, bellek = { '': new Map(), s: new Map() }, sirada = new Set();
  let p = 0, hedef = 0, f = 0, cizF = -1, cizS = -1, calis = 0, son = 0, gorunur = true, gor, dik, ilk = $('#ilk'), sonr = $('#sonr'), ic = document.createElement('canvas'), harf = null, ih = $('#isim2'), hazirIsim = null, onMaske = null, onMaske2 = null;
  const kare = q => { const h = o.harita; if (q <= h[0][0]) return h[0][1]; for (let i = 1; i < h.length; i++) if (q <= h[i][0]) { const [a, x] = h[i - 1], [b, y] = h[i]; return x + (y - x) * (q - a) / (b - a || 1); } return h.at(-1)[1]; };
  window.__K = (ad, L) => { for (const [i, b] of L) { const s = atob(b), u = new Uint8Array(s.length); for (let j = 0; j < s.length; j++) u[j] = s.charCodeAt(j); blob[ad][i] = new Blob([u], { type: 'image/webp' }); } cizF = -1; uyan(); };
  const paketler = []; for (let k = 0; k < 6; k++) { paketler.push(k); if (o.maske && k < 4) paketler.push('s' + k); }
  (function al() { const k = paketler.shift(); if (k === undefined) { kok.classList.add('tam'); return; } const s = document.createElement('script'); s.src = `kare/${k}.js`; s.onload = s.onerror = () => { s.remove(); al(); }; document.head.append(s); })();

  function boy() {
    const w = sahne.clientWidth, h = sahne.clientHeight; dik = w / h < .8; kok.classList.toggle('dik', dik);
    const c = o.cerceve(dik, w, h), bh = dik ? c.bh : Math.max(h, w * 9 / 16), bw = bh * 16 / 9, x = w / 2 - bw * (c.fx ?? .5), y = dik ? c.ust : (h - bh) * (c.fy ?? .5);
    gor = { w, h, bw, bh, x, y, x0: -x / bw * W, x1: (w - x) / bw * W, y0: Math.max(0, -y / bh * H), y1: Math.min(H, (h - y) / bh * H) };
    Object.assign(kutu.style, { width: bw + 'px', height: bh + 'px', left: x + 'px', top: y + 'px' }); sahne.style.setProperty('--alt', (y + bh) + 'px'); cizF = cizS = -1; isimKur();
  }
  function isimKur() {
    if (!o.isim || !hazirIsim) return; o.isim.kur(gor, dik); ic.width = W * .7; ic.height = H * .7; harf = null; if (o.isim.sabit) { harf = document.createElement('canvas'); harf.width = ic.width; harf.height = ic.height; const hc = harf.getContext('2d'); hc.scale(.7, .7); o.isim.ciz(hc, 0, 0, gor, dik); }
    const k = Math.min(2.1, Math.max(1, gor.bw / W * Math.min(2, devicePixelRatio || 1))), c = ih.getContext('2d'); ih.width = W * k; ih.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); o.isim.ciz(c, 0, 0, gor, dik);
    if (onMaske) { c.globalCompositeOperation = 'destination-out'; c.drawImage(onMaske, 0, 0, W, H); } son3(k); uyan();
  }
  // film bitince açılan durgun görselin üstünde de isim ürünün arkasında kalsın
  function son3(k) { const t = $('#isim3'); if (!t || !onMaske2) return; const c = t.getContext('2d'); t.width = W * k; t.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); o.isim.ciz(c, 1, N - 1, gor, dik); c.globalCompositeOperation = 'destination-out'; c.drawImage(onMaske2, 0, 0, W, H); }
  // bellekte dur: o anki kareye en yakınlar
  function iste() {
    const m = Math.round(f), yon = hedef >= p ? 1 : -1, ara = [], say = o.maske ? o.maske.n : 0;
    for (let d = 0; d < 15; d++) for (const i of d ? [m + d * yon, m - d * yon] : [m]) for (const ad of i < say ? ['', 's'] : ['']) if (blob[ad][i] && !bellek[ad].has(i) && !sirada.has(ad + i)) ara.push([ad, i]);
    while (sirada.size < 4 && ara.length) { const [ad, i] = ara.shift(), k = ad + i, B = bellek[ad]; sirada.add(k); createImageBitmap(blob[ad][i]).then(b => { sirada.delete(k); B.set(i, b); if (B.size > 34) { let u = -1, z = -1; for (const j of B.keys()) if (Math.abs(j - f) > u) { u = Math.abs(j - f); z = j; } B.get(z).close(); B.delete(z); } uyan(); iste(); }, () => sirada.delete(k)); }
  }
  const yakin = (B, m) => { let e = -1, u = 1e9; for (const i of B.keys()) { const d = Math.abs(i - m); if (d < u) { u = d; e = i; } } return e; };
  function ciz() {
    const e = yakin(bellek[''], Math.round(f)); if (e < 0) return;
    const durgun = f < .5 && p < .012, bitti = f > N - 1.5, adli = o.isim && hazirIsim && !durgun && p <= o.isim.bitis, say = o.maske ? o.maske.n : 0, me = adli && say ? yakin(bellek.s, e) : -1;
    const an = adli ? e + '/' + me + (o.isim.sabit === 1 ? '' : '/' + (o.isim.sabit?.(p) ?? p).toFixed(3)) : e;
    if (an !== cizF) {
      cx.drawImage(bellek[''].get(e), 0, 0); cizF = an;
      if (adli) {   // harfler: yalnız kendi kuşağında çizilir, ürün maskesi kadar silinir, kareye basılır
        const c = ic.getContext('2d'), al = !harf ? null : o.isim.sabit === 1 ? 1 : o.isim.sabit(p), m = me >= 0 && e < say ? bellek.s.get(me) : null, Kq = ic.width / W;
        for (const [x0, y0, w0, h0] of o.isim.kusak ? o.isim.kusak(gor, dik, p, e) : [[0, 0, W, H]]) {
          const x = Math.max(0, x0), y = Math.max(0, y0), w = Math.min(W, x0 + w0) - x, h = Math.min(H, y0 + h0) - y; if (w <= 0 || h <= 0) continue;
          c.setTransform(Kq, 0, 0, Kq, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(x, y, w, h);
          if (al === null) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); o.isim.ciz(c, p, e, gor, dik); c.restore(); } else { c.globalAlpha = al; c.drawImage(harf, x * Kq, y * Kq, w * Kq, h * Kq, x, y, w, h); }
          c.globalAlpha = 1; if (m) { const k = m.height / H; c.globalCompositeOperation = 'destination-out'; c.drawImage(m, x * k, y * k, w * k, h * k, x, y, w, h); }
          cx.drawImage(ic, x * Kq, y * Kq, w * Kq, h * Kq, x, y, w, h);
        }
      }
      if (!window.__ok) { window.__ok = 1; kok.classList.add('hazir'); }
    }
    if (ilk) ilk.classList.toggle('yok', !durgun); if (sonr) sonr.classList.toggle('yok', !bitti); $('#isim3')?.classList.toggle('yok', !bitti); if (o.isim) ih.classList.toggle('yok', !durgun);
  }
  function yaz() {
    for (const y of yazi) { const g = y.g <= 0 ? 1 : sik((p - y.g) / y.r), c = sik((p - y.c) / y.r), v = Math.round(g * (1 - c) * 100) / 100; if (y.v !== v) { y.v = v; y.e.style.setProperty('--o', v); y.e.style.setProperty('--s', ((1 - g) - c).toFixed(3)); y.e.style.visibility = v > .02 ? 'visible' : 'hidden'; y.e.style.pointerEvents = v > .6 ? '' : 'none'; } }
    if (o.kamera) { const k = o.kamera(p, dik), t = `translate3d(${((k.x || 0) * gor.bw).toFixed(1)}px,${((k.y || 0) * gor.bh).toFixed(1)}px,0) scale(${(k.s || 1).toFixed(4)})`; if (kutu._t !== t) kutu.style.transform = kutu._t = t; }
    o.her && o.her(p, dik, gor);
  }
  function tur(z) {
    const dt = Math.min(50, z - son || 16); son = z; const u = hedef - p;
    p = az || Math.abs(u) < .0003 ? hedef : p + u * (1 - Math.exp(-dt / 110)); f = kare(p); iste(); ciz(); yaz();
    if (gorunur && (p !== hedef || !bellek[''].has(Math.round(f)) && sirada.size)) requestAnimationFrame(tur); else calis = 0;
  }
  function uyan() { if (!calis) { calis = 1; son = performance.now(); requestAnimationFrame(tur); } }
  const yol = () => film.offsetHeight - sahne.clientHeight;
  function kaydir() { let q = sik(scrollY / yol()); if (az) q = o.duraklar.reduce((a, b) => Math.abs(b - q) < Math.abs(a - q) ? b : a); hedef = q; uyan(); }
  let gidis = 0;
  function git(x, sure = 1500) { const n = ++gidis, y0 = scrollY, y1 = Math.round(x * yol()); if (az) return scrollTo({ top: y1, behavior: 'instant' }); const b = performance.now(); sure *= Math.min(1.9, .7 + Math.abs(y1 - y0) / yol() * 2.2);
    (function a(z) { if (n !== gidis) return; const u = sik((z - b) / sure), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); scrollTo({ top: y0 + (y1 - y0) * e, behavior: 'instant' }); if (u < 1) requestAnimationFrame(a); })(b); }
  for (const e of ['wheel', 'touchstart', 'pointerdown']) addEventListener(e, () => gidis++, { passive: true, capture: true });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input') || (e.key === ' ' && e.target.matches('button,a'))) return;
    const D = o.duraklar, q = hedef; let x; if (['ArrowDown', 'PageDown', ' '].includes(e.key)) x = D.find(d => d > q + .01) ?? 1; else if (['ArrowUp', 'PageUp'].includes(e.key)) x = D.findLast(d => d < q - .01) ?? 0; else if (e.key === 'Home') x = 0; else if (e.key === 'End') x = 1; else return;
    e.preventDefault(); if (!e.repeat) git(x);
  });
  document.addEventListener('click', e => { const a = e.target.closest('[data-git]'); if (a) { e.preventDefault(); git(+a.dataset.git, 2100); } });
  addEventListener('scroll', kaydir, { passive: true }); addEventListener('resize', () => { boy(); kaydir(); uyan(); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  boy(); kaydir();
  const maskeAl = (u, al) => u ? new Promise(b => { const g = new Image; g.onload = () => { al(g); b(); }; g.onerror = b; g.src = u; }) : 0;
  if (o.isim) Promise.all([maskeAl(o.isim.on2, g => onMaske2 = g), document.fonts.load(o.isim.font, 'ÖÇIŞĞ').catch(() => 0), document.fonts.load(o.isim.font, 'RSTPZ').catch(() => 0), maskeAl(o.isim.on, g => onMaske = g)]).then(() => { hazirIsim = 1; isimKur(); kok.classList.add('yazili'); });
  return { git, uyan, az, get p() { return p; }, get gor() { return gor; }, get dik() { return dik; }, tazele: isimKur };
};
/* Harfleri verilen genişliğe yayar: [{ch, x, g}] ve yazı boyu */
window.Harfler = function (metin, aile, gen, enBoy, ara = 0) {
  const c = document.createElement('canvas').getContext('2d'); c.font = aile.replace('#', 1000); const L = [...metin].map(ch => c.measureText(ch)), top = L.reduce((a, m) => a + m.width, 0) / 1000 + ara * (L.length - 1), b = Math.min(gen / top, enBoy / .72);
  let x = 0; const m = c.measureText('H'); return { b, font: aile.replace('#', b.toFixed(1)), gen: top * b, yuk: m.actualBoundingBoxAscent / 1000 * b, h: [...metin].map((ch, i) => { const r = { ch, x, g: L[i].width / 1000 * b }; x += r.g + ara * b; return r; }) };
};
/* Seçim görselini yumuşakça değiştirir */
window.Degis = function (kap, src, sure = 600) { const g = new Image; g.src = src; g.alt = ''; g.className = 'kat'; return g.decode().catch(() => 0).then(() => { kap._son = g; const a = g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : sure, easing: 'ease' }); kap.append(g); a.onfinish = () => { while (kap.firstElementChild !== g && kap.firstElementChild) kap.firstElementChild.remove(); }; }); };
