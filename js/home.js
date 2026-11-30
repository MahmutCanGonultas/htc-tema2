/* HTC Concept — ana sayfa */
(function () {
  'use strict';
  var H = window.HTC, D = H.data, I = H.icons, esc = H.esc, fmt = H.fmt;
  var $ = function (id) { return document.getElementById(id); };
  var GI = H.galleryItems();

  /* Sayılar (veriden) */
  document.querySelectorAll('[data-stat="cats"]').forEach(function (el) { el.textContent = D.categories.length; });
  document.querySelectorAll('[data-stat="products"]').forEach(function (el) { el.textContent = fmt(D.products.length); });
  document.querySelectorAll('a[data-all]').forEach(function (a) { a.firstChild.textContent = 'Tüm ürünler (' + fmt(D.products.length) + ') '; });
  document.querySelectorAll('a[data-gal]').forEach(function (a) {
    if (GI.length) a.firstChild.textContent = 'Galeriyi aç (' + GI.length + ') ';
  });

  /* Giriş araması + hızlı erişim */
  var hq = $('hq');
  if (hq) {
    H.SearchBox(hq, $('hq-out'), { max: 6, root: $('hsearch'), onToggle: function (on) { $('hsearch').classList.toggle('is-open', on); } });
    $('hsearch').querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = hq.value.trim();
      location.href = q ? 'urunler.html?q=' + encodeURIComponent(q) : 'urunler.html';
    });
    $('quick').innerHTML = H.quickLinks().slice(0, 6).map(function (l) {
      return '<li><a href="' + l.href + '">' + esc(l.label) + ' <small>' + fmt(l.n) + '</small></a></li>';
    }).join('') + '<li><a class="quick__all" href="urunler.html">Tüm ürünler' + I.arrow + '</a></li>';
  }

  /* Öne çıkanlar: kategoriler arasında dönüşümlü sıralama */
  var featured = D.products.filter(function (p) { return p.featured; });
  var byCat = {};
  featured.forEach(function (p) { (byCat[p.cat] = byCat[p.cat] || []).push(p); });
  var mixed = [], more = true, round = 0;
  while (more) {
    more = false;
    D.categories.forEach(function (c) {
      var l = byCat[c.id];
      if (l && l[round]) { mixed.push(l[round]); more = true; }
    });
    round++;
  }

  /* Kolajdaki küçük ürün kartı */
  (function heroCard() {
    var slot = $('hero-card');
    if (!slot) return;
    var p = null, ci = 0;
    featured.some(function (x) {
      if (x.cat !== 'armatur') return false;
      for (var i = 0; i < x.colors.length; i++) {
        if (/bakır/i.test(x.colors[i].name) && !H.isCover(x.colors[i], 0)) { p = x; ci = i; return true; }
      }
      return false;
    });
    if (!p) featured.some(function (x) { if (!H.isCover(x.colors[0], 0)) { p = x; return true; } return false; });
    if (!p) return;
    var c = H.color(p, ci);
    slot.outerHTML = '<a class="hero__card" href="' + H.url(p, ci) + '">' +
      '<span class="hero__card-img"><span class="hero__card-tag">Katalogdan</span><img src="' + esc(c.img[0]) + '" alt="' + esc(p.name + ' — ' + c.name) + '" width="600" height="600"></span>' +
      '<span class="hero__card-txt"><span><strong>' + esc(p.name) + '</strong><small>' + esc(c.name) + ' · ' + p.colors.length + ' renk</small></span>' + I.arrow + '</span></a>';
  })();

  /* 01 · Koleksiyonlar — kategori kartları + 3 alt kategori bağlantısı */
  var cats = $('cats');
  if (cats) {
    cats.innerHTML = D.categories.map(function (c, i) {
      var subs = H.subsOf(c.id).slice().sort(function (a, b) { return b.count - a.count; }).slice(0, 3);
      return '<article class="cat reveal" style="--d:' + (i % 4) * 70 + 'ms">' +
        '<a class="cat__media" href="' + H.catUrl(c.id) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(c.cover) + '" alt="" loading="lazy" decoding="async" width="1000" height="560"></a>' +
        '<div class="cat__cap">' +
          '<h3 class="cat__title"><a href="' + H.catUrl(c.id) + '"><span class="cat__num">' + H.pad(i + 1) + '</span><span class="cat__name">' + esc(c.name) + '</span></a></h3>' +
          '<p class="cat__meta"><b>' + fmt(H.catCount(c.id)) + ' ürün</b> · ' + H.subsOf(c.id).length + ' alt kategori</p>' +
          (subs.length ? '<ul class="cat__subs">' + subs.map(function (s) {
            return '<li><a href="' + H.catUrl(c.id, s.id) + '"><span>' + esc(s.name) + '</span><small>' + fmt(s.count) + '</small></a></li>';
          }).join('') + '</ul>' : '') +
        '</div></article>';
    }).join('');
    cats.setAttribute('data-n', D.categories.length);
  }

  /* 02 · Öne çıkanlar karuseli */
  var track = $('featured'), prev = $('feat-prev'), next = $('feat-next');
  if (track) {
    track.innerHTML = mixed.slice(0, 16).map(function (p) { return '<div class="carousel__item">' + H.card(p) + '</div>'; }).join('');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stepW = function () {
      var it = track.querySelector('.carousel__item');
      if (!it) return track.clientWidth;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var w = it.getBoundingClientRect().width + gap;
      return Math.max(w, Math.floor((track.clientWidth + gap) / w) * w);
    };
    var update = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    };
    prev.addEventListener('click', function () { track.scrollBy({ left: -stepW(), behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: stepW(), behavior: reduce ? 'auto' : 'smooth' }); });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Son baktığınız ürünler (yalnızca varsa) */
  (function () {
    var box = $('recent');
    if (!box) return;
    var list = H.recent.list();
    if (!list.length) return;
    box.innerHTML = '<div class="recent__head"><h3 class="recent__title">Son baktığınız ürünler</h3><button class="recent__clear" type="button">Listeyi temizle</button></div>' +
      '<div class="recent__row">' + list.map(function (x) { return H.miniCard(x.p, x.ci); }).join('') + '</div>';
    box.hidden = false;
    box.querySelector('.recent__clear').addEventListener('click', function () {
      try { localStorage.removeItem('htc-son-bakilanlar'); } catch (e) { /* yoksay */ }
      box.hidden = true;
    });
  })();

  /* 03 · İlham galerisi — asimetrik dergi yayılımı */
  (function spread() {
    var box = $('spread');
    if (!box) return;
    if (!GI.length) { box.closest('section').hidden = true; return; }
    // Sanat yönetimi: tercih edilen görseller (bulunamazsa en <uygun> oranlı görsel seçilir)
    var SLOTS = [
      ['a', 'ilham-06', function () { return true; }],
      ['b', 'ilham-14', function (g) { return g.h > g.w; }],
      ['c', 'ilham-25', function (g) { return g.h > g.w; }],
      ['d', 'ilham-22', function (g) { return g.w / g.h > 1.3; }],
      ['e', 'ilham-04', function () { return true; }],
      ['f', 'ilham-17', function (g) { return g.w >= g.h; }],
      ['g', 'ilham-09', function (g) { return g.w >= g.h; }],
      ['h', 'ilham-23', function () { return true; }]
    ];
    var used = {}, picks = [];
    SLOTS.forEach(function (sl) {
      var free = GI.filter(function (g) { return !used[g.n]; });
      var g = free.filter(function (x) { return x.src.indexOf('/' + sl[1] + '.') > -1; })[0] || free.filter(sl[2])[0] || free[0];
      if (!g) return;
      used[g.n] = 1;
      picks.push({ slot: sl[0], g: g });
    });
    box.innerHTML = picks.map(function (x) {
      var g = x.g, p = g.p, k = H.cat(g.cat), c = H.color(p, g.ci);
      return '<figure class="sp sp--' + x.slot + ' reveal">' +
        '<button class="sp__img" type="button" data-n="' + g.n + '" aria-label="Görsel ' + H.pad(g.n) + ': ' + esc(p.name) + ' — büyüt">' +
          '<img src="' + esc(g.src) + '" alt="' + esc(p.name + (c ? ' (' + c.name + ')' : '') + ' bir banyo düzeninde') + '" loading="lazy" decoding="async" width="' + g.w + '" height="' + g.h + '">' +
          '<span class="sp__zoom" aria-hidden="true">' + I.expand + '</span>' +
        '</button>' +
        '<figcaption class="sp__cap"><span class="sp__n">Görsel ' + H.pad(g.n) + '</span>' +
          '<a class="sp__name" href="' + H.url(p, g.ci) + '">' + esc(p.name) + '</a>' +
          '<small>' + esc(k ? k.name : '') + '</small></figcaption>' +
      '</figure>';
    }).join('');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-n]');
      if (!b) return;
      var n = +b.getAttribute('data-n'), idx = 0;
      GI.forEach(function (g, i) { if (g.n === n) idx = i; });
      H.lightbox(GI, idx);
    });
  })();

  /* 04 · Popüler seriler */
  var ser = $('series');
  if (ser) {
    var top = H.seriesList.filter(function (s) { return s.count >= 3; }).slice(0, 9);
    var catNamesOf = function (s) {
      var names = [];
      s.items.forEach(function (x) { var k = H.cat(x.cat); if (k && names.indexOf(k.name) < 0) names.push(k.name); });
      return names.slice(0, 2).join(', ') + (names.length > 2 ? ' +' + (names.length - 2) : '');
    };
    // Serinin ağırlıklı kategorisindeki ürüne ait galeri fotoğrafı
    var seriesPhoto = function (s) {
      var inS = GI.filter(function (g) { return g.p.seriesSlug === s.slug; });
      if (!inS.length) return null;
      var cnt = {};
      s.items.forEach(function (x) { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
      var dom = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
      return inS.filter(function (g) { return g.p.cat === dom; })[0] || inS[0];
    };
    // Farklı alt kategorilerden stüdyo çekimleri (öne çıkanlar önce)
    var family = function (s, max) {
      var out = [], seen = {};
      s.items.slice().sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); }).forEach(function (x) {
        if (out.length >= max || seen[x.sub]) return;
        var t = H.studioThumb(x, 0);
        if (t.src && !t.cover) { seen[x.sub] = 1; out.push({ p: x, t: t }); }
      });
      return out;
    };
    ser.innerHTML = top.map(function (s, i) {
      var href = H.seriesUrl(s.slug);
      if (i === 0) {
        var ph = seriesPhoto(s), fam = family(s, 3);
        var media = ph
          ? '<span class="ser__photo"><img src="' + esc(ph.src) + '" alt="' + esc(s.name) + ' serisinden ' + esc(ph.p.name) + ', bir banyo düzeninde" loading="lazy" decoding="async" width="' + ph.w + '" height="' + ph.h + '"></span>'
          : '<span class="ser__photo ser__photo--fam">' + fam.map(function (f) { return '<span class="ser__fam"><img src="' + esc(f.t.src) + '" alt="' + esc(f.p.name) + '" loading="lazy" decoding="async" width="400" height="400"></span>'; }).join('') + '</span>';
        return '<a class="ser ser--lead reveal" href="' + href + '">' + media +
          '<span class="ser__panel">' +
            '<span class="ser__head"><span class="ser__num">' + H.pad(i + 1) + '</span><strong class="ser__name">' + esc(s.name) + '</strong></span>' +
            '<span class="ser__meta"><b>' + fmt(s.count) + ' ürün</b> · ' + esc(catNamesOf(s)) + '</span>' +
            (ph && fam.length ? '<span class="ser__plinths" aria-hidden="true">' + fam.map(function (f) {
              return '<span class="ser__plinth"><img src="' + esc(f.t.src) + '" alt="" loading="lazy" decoding="async" width="200" height="200"></span>';
            }).join('') + '</span>' : '') +
            '<span class="ser__cta">Seriyi incele' + I.arrow + '</span>' +
          '</span></a>';
      }
      var pick = H.pickStudio(s.items), p = pick.p, c = H.color(p, pick.ci);
      return '<a class="ser reveal" style="--d:' + (i % 4) * 60 + 'ms" href="' + href + '">' +
        '<span class="ser__img' + (H.isCover(c, 0) ? ' is-cover' : '') + '"><img src="' + esc(c.img[0]) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" width="600" height="600"></span>' +
        '<span class="ser__txt"><span class="ser__num">' + H.pad(i + 1) + '</span>' +
          '<strong class="ser__name">' + esc(s.name) + '</strong>' +
          '<span class="ser__meta"><b>' + fmt(s.count) + ' ürün</b> · ' + esc(catNamesOf(s)) + '</span></span></a>';
    }).join('');
  }

  /* 05 · Kombinler (sıkı kartlar; tam düzen ilham sayfasında) */
  var kg = $('kgrid');
  if (kg) kg.innerHTML = H.moodCardsHTML();

  H.reveal();
})();
