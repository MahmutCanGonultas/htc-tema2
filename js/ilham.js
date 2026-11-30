/* HTC Concept — İlham sayfası: dergi tarzı galeri (sütunlu yerleşim) + kombinler */
(function () {
  'use strict';
  var H = window.HTC, D = H.data, esc = H.esc, pad = H.pad;
  var $ = function (id) { return document.getElementById(id); };
  var GI = H.galleryItems();
  var state = { cat: '' }, current = [], cols = 0;

  $('toc-gal').textContent = GI.length + ' fotoğraf';
  $('toc-kom').textContent = D.moods.length + ' görünüm';

  /* Adres: ilham.html?kat=<kategori> */
  function readURL() {
    var k = new URLSearchParams(location.search).get('kat') || '';
    state.cat = H.cat(k) && GI.some(function (g) { return g.cat === k; }) ? k : '';
  }
  function writeURL() {
    var u = location.pathname + (state.cat ? '?kat=' + state.cat : '') + location.hash;
    try { history.replaceState(null, '', u); } catch (e) { /* yoksay */ }
  }

  /* Dizin (kategori süzgeci) */
  function renderIndex() {
    var cnt = {};
    GI.forEach(function (g) { cnt[g.cat] = (cnt[g.cat] || 0) + 1; });
    var html = '<li><button type="button" class="gix" data-cat="" aria-pressed="' + !state.cat + '"><span>Tümü</span><sup>' + GI.length + '</sup></button></li>';
    D.categories.forEach(function (c) {
      if (!cnt[c.id]) return;
      html += '<li><button type="button" class="gix" data-cat="' + c.id + '" aria-pressed="' + (state.cat === c.id) + '"><span>' + esc(c.name) + '</span><sup>' + cnt[c.id] + '</sup></button></li>';
    });
    $('gindex').innerHTML = html;
  }

  /* Sütunlu yerleşim: her görsel en kısa sütuna (okuma sırası korunur) */
  function colCount() { return window.innerWidth >= 1080 ? 3 : 2; }
  function itemHTML(g, i) {
    var p = g.p, k = H.cat(g.cat), s = H.sub(p.cat, p.sub), c = H.color(p, g.ci), href = H.url(p, g.ci);
    return '<figure class="gitem reveal" id="gorsel-' + pad(g.n) + '">' +
      '<div class="gitem__media">' +
        '<button class="gitem__zoom" type="button" data-i="' + i + '" aria-label="Görsel ' + pad(g.n) + ': ' + esc(p.name) + ' — büyüt">' +
          '<img src="' + esc(g.src) + '" alt="' + esc(p.name + (c ? ' (' + c.name + ')' : '') + ' bir banyo düzeninde') + '" loading="lazy" decoding="async" width="' + g.w + '" height="' + g.h + '">' +
          '<span class="gitem__ov" aria-hidden="true"><span class="gitem__ovpath">' + esc((k ? k.name : '') + (s ? ' › ' + s.name : '')) + '</span><strong>' + esc(p.name) + '</strong></span>' +
        '</button>' +
        '<a class="gitem__go" href="' + href + '" tabindex="-1" aria-hidden="true">Ürünü incele' + H.icons.arrow + '</a>' +
      '</div>' +
      '<figcaption class="gitem__cap"><span class="gitem__n">Görsel ' + pad(g.n) + '</span>' +
        '<a class="gitem__name" href="' + href + '">' + esc(p.name) + '</a>' +
        '<small>' + esc(k ? k.name : '') + (c ? ' · ' + esc(c.name) : '') + '</small></figcaption>' +
    '</figure>';
  }
  function layout() {
    current = state.cat ? GI.filter(function (g) { return g.cat === state.cat; }) : GI.slice();
    cols = colCount();
    var buckets = [], hts = [];
    for (var j = 0; j < cols; j++) { buckets.push([]); hts.push(0); }
    current.forEach(function (g, i) {
      var k = 0;
      for (var j2 = 1; j2 < cols; j2++) if (hts[j2] < hts[k] - 0.02) k = j2;
      buckets[k].push(itemHTML(g, i));
      hts[k] += g.h / g.w + 0.2; // altyazı payı
    });
    var m = $('masonry');
    m.style.setProperty('--cols', cols);
    m.innerHTML = buckets.map(function (b) { return '<div class="mcol">' + b.join('') + '</div>'; }).join('');
    var c = H.cat(state.cat);
    $('gcount').innerHTML = '<strong>' + current.length + '</strong> fotoğraf' + (c ? ' · ' + esc(c.name) + ' <button type="button" class="gcount__clear" data-cat="">Tümünü göster</button>' : '');
    H.reveal(m);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (b && b.closest('#gindex, #gcount')) {
      state.cat = b.getAttribute('data-cat');
      writeURL();
      renderIndex();
      layout();
      var top = $('galeri').getBoundingClientRect().top;
      if (top < -40) $('galeri').scrollIntoView({ block: 'start' });
      var nb = document.querySelector('#gindex [data-cat="' + state.cat + '"]');
      if (nb) nb.focus({ preventScroll: true });
      return;
    }
    var z = e.target.closest('.gitem__zoom');
    if (z) H.lightbox(current, +z.getAttribute('data-i'));
  });

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (colCount() !== cols) layout(); }, 120);
  });

  readURL();
  renderIndex();
  layout();
  $('looks').innerHTML = H.looksHTML();
  H.reveal();
})();
