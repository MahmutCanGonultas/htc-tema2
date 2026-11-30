/* HTC Concept — ürün detay sayfası (urun.html?id=<ürün>&renk=<sıra>) */
(function () {
  'use strict';
  var H = window.HTC, D = H.data, I = H.icons, esc = H.esc, S = H.site, fmt = H.fmt;
  var root = document.getElementById('pd-root');
  var sp = new URLSearchParams(location.search);
  var p = H.product(sp.get('id') || '');

  if (!p) {
    document.title = 'Ürün bulunamadı — HTC Concept';
    root.innerHTML = '<div class="notfound"><p class="kicker">Katalog</p><h1>Ürün bulunamadı</h1>' +
      '<p>Aradığınız ürün katalogda yer almıyor ya da bağlantı hatalı olabilir.</p>' +
      '<div class="notfound__actions"><a class="btn btn--primary" href="urunler.html">Tüm ürünlere dön' + I.arrow + '</a>' +
      '<button class="btn btn--ghost" type="button" data-open-search>' + I.search + 'Katalogda ara</button></div></div>';
    return;
  }

  var ci = parseInt(sp.get('renk'), 10);
  if (!(ci >= 0 && ci < p.colors.length)) ci = 0;
  var gi = 0;
  var k = H.cat(p.cat), s = H.sub(p.cat, p.sub), sr = H.series(p.seriesSlug);
  var nm = p.name, multi = p.colors.length > 1, np = H.nameParts(p);
  var titleHTML = esc(np.main + (np.rest ? ' ' + np.rest : '')) + (np.q ? ' <span class="pd__q">' + esc(np.q) + '</span>' : '');

  function specRows(rows) { return rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join(''); }
  function pageUrl() { return location.href.split('#')[0]; }

  /* ---------- İskelet ---------- */
  var crumbs = '<nav class="crumbs" aria-label="Konum"><ol>' +
    '<li><a href="index.html">Ana Sayfa</a></li><li><a href="urunler.html">Ürünler</a></li>' +
    (k ? '<li><a href="' + H.catUrl(k.id) + '">' + esc(k.name) + '</a></li>' : '') +
    (s ? '<li><a href="' + H.catUrl(k.id, s.id) + '">' + esc(s.name) + '</a></li>' : '') +
    '<li aria-current="page">' + esc(nm) + '</li></ol></nav>';

  var chips = p.colors.map(function (c, i) {
    var sw = '<span class="chip__sw" style="--c:' + esc(c.hex || '#ccc') + '"></span>' + esc(c.name);
    return multi ? '<button class="chip" type="button" data-ci="' + i + '" aria-pressed="' + (i === ci) + '">' + sw + '</button>' : '<span class="chip chip--static">' + sw + '</span>';
  }).join('');

  var seriesLink = sr && sr.count > 1
    ? '<a href="' + H.seriesUrl(sr.slug) + '" title="' + esc(sr.name) + ' serisindeki tüm ürünler">' + esc(p.series) + ' <small>(' + sr.count + ')</small></a>'
    : esc(p.series);

  var html =
    '<div class="pd">' +
      '<div class="gal" id="gal"></div>' +
      '<div class="pd__info">' +
        '<div class="pd__head">' + crumbs +
          '<a class="pd__cat" href="' + (s ? H.catUrl(k.id, s.id) : H.catUrl(p.cat)) + '">' + esc(k ? k.name : '') + (s ? ' · ' + esc(s.name) : '') + '</a>' +
          '<h1 class="pd__title">' + titleHTML + '</h1>' +
          '<dl class="pd__meta">' +
            (p.series ? '<div><dt>Seri</dt><dd>' + seriesLink + '</dd></div>' : '') +
            (p.type ? '<div><dt>Tür</dt><dd>' + esc(p.type) + '</dd></div>' : '') +
            (p.size ? '<div><dt>Ölçü</dt><dd>' + esc(p.size) + '</dd></div>' : '') +
            '<div class="pd__codebox"><dt>Ürün kodu</dt><dd><code id="pd-code"></code><button class="copybtn" type="button" id="pd-copy" aria-label="Ürün kodunu kopyala">' + I.copy + '<span>Kopyala</span></button></dd></div>' +
          '</dl>' +
        '</div>' +
        '<div class="pd__body">' +
          '<div class="pd__block">' +
            '<p class="pd__label"><span>' + (multi ? 'Renk / kaplama seçin' : 'Renk / kaplama') + ': <b id="pd-cname"></b></span><span>' + p.colors.length + ' seçenek</span></p>' +
            '<div class="chips" role="group" aria-label="Renk seçenekleri">' + chips + '</div>' +
          '</div>' +
          (p.sizes && p.sizes.length ? '<div class="pd__block"><p class="pd__label"><span>Ölçü seçenekleri</span><span>' + p.sizes.length + ' seçenek</span></p><ul class="sizes">' +
            p.sizes.map(function (z) { return '<li>' + esc(z) + '</li>'; }).join('') + '</ul></div>' : '') +
          '<div class="pd__actions" id="pd-actions">' +
            '<a class="btn btn--primary" id="pd-ask" href="#">Bu ürün için bilgi al' + I.arrow + '</a>' +
            '<a class="btn btn--ghost" href="' + S.tel + '">' + I.phone + 'Ara</a>' +
          '</div>' +
          '<div class="pd__tools">' +
            '<button type="button" class="tool" id="pd-share">' + I.share + 'Paylaş</button>' +
            '<a class="tool" id="pd-wa" href="#" target="_blank" rel="noopener">' + I.wa + 'WhatsApp</a>' +
            '<button type="button" class="tool" id="pd-print">' + I.print + 'Yazdır / Teknik föy</button>' +
          '</div>' +
          '<p class="note pd__note">' + I.info + '<span>Bu site dijital bir katalogdur; online satış yapılmaz. Fiyat ve stok bilgisi için bizi arayın ya da showroom’a uğrayın.</span></p>' +
          (p.desc || p.features.length ? '<div class="pd__block">' +
            (p.desc ? '<p class="pd__desc">' + esc(p.desc) + '</p>' : '') +
            (p.features.length ? '<ul class="feats">' + p.features.map(function (f) { return '<li>' + I.check + '<span>' + esc(f) + '</span></li>'; }).join('') + '</ul>' : '') +
          '</div>' : '') +
        '</div>' +
      '</div>' +
    '</div>';

  /* Mekânda (renge göre doldurulur) */
  html += '<section class="inspace" id="inspace" aria-labelledby="inspace-title" hidden></section>';

  /* Teknik föy */
  var hasSpecs = p.specs.length;
  var tileFace = p.tile && p.colors.some(function (x) { return x.img[1] && !/-ortam/.test(x.img[1]); });
  var secN = 1;
  if (hasSpecs || p.drawing || tileFace) {
    var fig = p.drawing
      ? '<figure class="sheet__fig"><a class="sheet__figlink" href="' + esc(p.drawing) + '" target="_blank" rel="noopener" aria-label="Teknik çizimi büyük görüntüle"><img src="' + esc(p.drawing) + '" alt="' + esc(nm) + ' teknik çizimi" loading="lazy" decoding="async" width="760" height="760"></a>' +
          '<figcaption><span>Şekil 1</span>Teknik çizim<a href="' + esc(p.drawing) + '" target="_blank" rel="noopener">Büyük görüntüle</a></figcaption></figure>'
      : (tileFace ? '<figure class="sheet__fig sheet__fig--tile" id="tileface"></figure>' : '');
    html += '<section class="pd-sec" aria-labelledby="tech-title"><header class="shead"><p class="shead__num"><b>' + H.pad(secN++) + '</b>Teknik bilgiler</p><h2 class="shead__title" id="tech-title">Ölçüler ve <em>detaylar</em></h2></header>' +
      '<article class="sheet' + (fig ? '' : ' sheet--single') + '">' +
        '<header class="sheet__head">' +
          '<div class="sheet__name"><p class="sheet__kicker">Teknik föy · ' + esc((k ? k.name : '') + (s ? ' › ' + s.name : '')) + '</p><p class="sheet__title">' + esc(nm) + '</p></div>' +
          '<dl class="sheet__ids">' +
            '<div><dt>Ürün kodu</dt><dd id="sheet-code"></dd></div>' +
            '<div><dt>Renk / kaplama</dt><dd id="sheet-color"></dd></div>' +
            (p.series ? '<div><dt>Seri</dt><dd>' + esc(p.series) + '</dd></div>' : '') +
          '</dl>' +
        '</header>' +
        '<div class="sheet__body">' +
          '<div class="sheet__main">' +
            (hasSpecs ? '<dl class="sheet__specs">' + p.specs.map(function (r, i) {
              return '<div><dt><span>' + H.pad(i + 1) + '</span>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
            }).join('') + '</dl>' : '') +
            '<div class="sheet__extra">' +
              '<p class="sheet__sub">Renk / kaplama ve ürün kodları <span>' + p.colors.length + '</span></p>' +
              '<ul class="sheet__colors">' + p.colors.map(function (c, i) {
                return '<li data-sheet-ci="' + i + '"><span class="sheet__sw" style="--c:' + esc(c.hex || '#ccc') + '"></span><span class="sheet__cn">' + esc(c.name) + '</span><code>' + esc(c.code || '—') + '</code></li>';
              }).join('') + '</ul>' +
              (p.sizes && p.sizes.length ? '<p class="sheet__sub">Ölçü seçenekleri <span>' + p.sizes.length + '</span></p><p class="sheet__sizes">' + p.sizes.map(esc).join(' · ') + '</p>' : '') +
            '</div>' +
          '</div>' +
          fig +
        '</div>' +
        '<footer class="sheet__foot"><span>HTC Concept · Mersin · ' + S.phone + '</span><span>Bilgilendirme amaçlıdır; güncel bilgi için bizimle görüşün.</span>' +
          '<button type="button" class="tool" data-print>' + I.print + 'Yazdır / PDF</button></footer>' +
      '</article></section>';
  }

  /* Kombinler */
  var moods = D.moods.map(function (m, i) { return { m: m, i: i }; }).filter(function (x) { return x.m.items.some(function (it) { return it[0] === p.id; }); });
  if (moods.length) {
    html += '<section class="pd-sec" aria-labelledby="mood-title"><header class="shead"><p class="shead__num"><b>' + H.pad(secN++) + '</b>Kombinler</p><h2 class="shead__title" id="mood-title">Bu ürünün yer aldığı <em>kombinler</em></h2></header><div class="inmood">' +
      moods.map(function (x) {
        var m = x.m;
        var others = m.items.filter(function (it) { return it[0] !== p.id && H.product(it[0]); }).slice(0, 4);
        return '<a class="mcard" href="ilham.html#kombin-' + (x.i + 1) + '"><span class="mcard__img"><img src="' + esc(m.image) + '" alt="" loading="lazy" decoding="async" width="1200" height="600"></span>' +
          '<span class="mcard__body"><h3>' + esc(m.name) + '</h3><p>' + esc(m.desc) + '</p>' +
          '<span class="palette" aria-hidden="true">' + (m.palette || []).map(function (h) { return '<span style="--c:' + esc(h) + '"></span>'; }).join('') + '</span>' +
          '<span class="mcard__with">' + others.map(function (it) { var q = H.product(it[0]), c = H.color(q, it[1]); return H.thumbHTML({ src: c.img[0], cover: H.isCover(c, 0) }, 'thumb'); }).join('') + '</span>' +
          '<span class="mcard__cta">Kombini incele' + I.arrow + '</span></span></a>';
      }).join('') + '</div></section>';
  }

  /* Aynı seriden */
  var same = sr ? sr.items.filter(function (x) { return x.id !== p.id; }) : [];
  if (same.length) {
    same = same.slice().sort(function (a, b) { return ((b.cat !== p.cat) - (a.cat !== p.cat)) || ((b.featured ? 1 : 0) - (a.featured ? 1 : 0)); });
    html += '<section class="pd-sec" aria-labelledby="same-title"><header class="shead"><p class="shead__num"><b>' + H.pad(secN++) + '</b>Aynı seriden</p><h2 class="shead__title" id="same-title"><em>' + esc(sr.name) + '</em> serisinin diğer ürünleri</h2>' +
      '<div class="shead__aside"><a class="link-arrow" href="' + H.seriesUrl(sr.slug) + '">Seriyi incele (' + sr.count + ')' + I.arrow + '</a></div></header>' +
      (same.length >= 4
        ? '<div class="carousel carousel--compact" tabindex="0" role="region" aria-label="Aynı seriden ürünler">' +
          same.slice(0, 12).map(function (x) { return '<div class="carousel__item">' + H.card(x, { cls: 'pcard--compact' }) + '</div>'; }).join('') + '</div>'
        : '<div class="minirow">' + same.map(function (x) { return H.miniCard(x, 0); }).join('') + '</div>') + '</section>';
  }

  /* Benzer ürünler */
  var otherSeries = function (x) { return !p.seriesSlug || x.seriesSlug !== p.seriesSlug; };
  var rel = D.products.filter(function (x) { return x.id !== p.id && x.cat === p.cat && x.sub === p.sub && otherSeries(x); });
  rel.sort(function (a, b) { return ((b.type === p.type) - (a.type === p.type)) || ((b.featured ? 1 : 0) - (a.featured ? 1 : 0)); });
  if (rel.length < 4) rel = rel.concat(D.products.filter(function (x) { return x.id !== p.id && x.cat === p.cat && x.sub !== p.sub && otherSeries(x); }).slice(0, 4 - rel.length));
  rel = rel.slice(0, 4);
  if (rel.length) {
    var moreHref = s ? H.catUrl(k.id, s.id) : H.catUrl(p.cat);
    html += '<section class="pd-sec" aria-labelledby="rel-title"><header class="shead"><p class="shead__num"><b>' + H.pad(secN++) + '</b>Benzer ürünler</p><h2 class="shead__title" id="rel-title">' + esc(s ? s.name : (k ? k.name : '')) + ' <em>içinden</em></h2>' +
      '<div class="shead__aside"><a class="link-arrow" href="' + moreHref + '">Tümünü gör (' + fmt(s ? s.count : H.catCount(p.cat)) + ')' + I.arrow + '</a></div></header>' +
      '<div class="grid grid--cat rel">' + rel.map(function (x) { return H.card(x, { cls: 'pcard--compact' }); }).join('') + '</div></section>';
  }

  /* Son baktığınız ürünler */
  var rec = H.recent.list(p.id);
  if (rec.length) {
    html += '<section class="pd-sec pd-sec--recent" aria-labelledby="rec-title"><div class="recent__head"><h2 class="recent__title" id="rec-title">Son baktığınız ürünler</h2></div>' +
      '<div class="recent__row">' + rec.map(function (x) { return H.miniCard(x.p, x.ci); }).join('') + '</div></section>';
  }

  /* Yazdırma föyü + mobil işlem çubuğu */
  html += '<section class="psheet" id="psheet" aria-hidden="true"></section>' +
    '<div class="mbar" id="mbar" aria-hidden="true"><a class="btn btn--primary" id="mbar-ask" href="#" tabindex="-1">Bilgi al' + I.arrow + '</a><a class="btn btn--ghost" href="' + S.tel + '" tabindex="-1">' + I.phone + 'Ara</a></div>';

  root.innerHTML = html;
  H.recent.add(p.id, ci);

  /* ---------- Galeri ---------- */
  var gal = document.getElementById('gal');
  function imgs() { return H.color(p, ci).img; }
  function renderGallery() {
    var c = H.color(p, ci), list = imgs();
    if (gi >= list.length) gi = 0;
    var cov = H.isCover(c, gi);
    var main = list[gi]
      ? '<img class="' + (cov ? 'is-cover' : '') + '" src="' + esc(list[gi]) + '" alt="' + esc(nm + ' — ' + c.name + (list.length > 1 ? ' (görsel ' + (gi + 1) + '/' + list.length + ')' : '')) + '" width="900" height="900">'
      : '';
    var nav = list.length > 1
      ? '<span class="gal__count">' + (gi + 1) + ' / ' + list.length + '</span><div class="gal__nav"><button type="button" data-step="-1" aria-label="Önceki görsel">' + I.left + '</button><button type="button" data-step="1" aria-label="Sonraki görsel">' + I.right + '</button></div>'
      : '';
    var thumbs = list.length > 1
      ? '<div class="gal__thumbs" role="group" aria-label="Görseller">' + list.map(function (src, i) {
          return '<button class="gal__thumb" type="button" data-gi="' + i + '" aria-label="Görsel ' + (i + 1) + '"' + (i === gi ? ' aria-current="true"' : '') + '><img class="' + (H.isCover(c, i) ? 'is-cover' : '') + '" src="' + esc(src) + '" alt="" loading="lazy" decoding="async" width="120" height="120"></button>';
        }).join('') + '</div>'
      : '';
    gal.innerHTML = '<div class="gal__main">' +
      (p.badge ? '<span class="gal__badge">' + esc(p.badge) + '</span>' : '') +
      '<button class="gal__zoom" type="button" data-lb aria-label="Görseli büyüt (tam ekran galeri)">' + main + '<span class="gal__zoomhint">' + I.expand + 'Büyüt</span></button>' + nav + '</div>' + thumbs +
      '<p class="gal__cap"><span>' + esc(c.name) + '</span>' + (list.length > 1 ? 'Görsele tıklayarak büyütebilir, ok tuşlarıyla gezinebilirsiniz.' : 'Görsele tıklayarak büyütebilirsiniz.') + '</p>';
  }
  function step(d) {
    var n = imgs().length;
    if (n < 2) return;
    gi = (gi + d + n) % n;
    renderGallery();
  }

  /* ---------- Renk değişimi ---------- */
  function renderColor(push) {
    var c = H.color(p, ci);
    document.getElementById('pd-code').textContent = c.code || '—';
    document.getElementById('pd-cname').textContent = c.name;
    document.getElementById('pd-ask').setAttribute('href', H.contactUrl(p, ci));
    document.getElementById('mbar-ask').setAttribute('href', H.contactUrl(p, ci));
    root.querySelectorAll('button.chip').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-ci') === ci)); });
    var sc = document.getElementById('sheet-code'), sk = document.getElementById('sheet-color');
    if (sc) sc.textContent = c.code || '—';
    if (sk) sk.textContent = c.name;
    root.querySelectorAll('[data-sheet-ci]').forEach(function (li) { li.classList.toggle('is-cur', +li.getAttribute('data-sheet-ci') === ci); });
    var tf = document.getElementById('tileface');
    if (tf) {
      var isFace = function (src) { return src && !/-ortam/.test(src); };
      var face = isFace(c.img[1]) ? c.img[1] : (p.colors.filter(function (x) { return isFace(x.img[1]); })[0] || { img: [] }).img[1];
      tf.innerHTML = face ? '<img src="' + esc(face) + '" alt="' + esc(nm + ' — ' + c.name + ' karo yüzeyi') + '" loading="lazy" decoding="async" width="760" height="760">' +
        '<figcaption><span>Şekil 1</span>Karo yüzeyi · ' + esc(c.name) + (p.size ? '<em>' + esc(p.size) + '</em>' : '') + '</figcaption>' : '';
    }
    renderInspace();
    document.title = nm + (multi ? ' — ' + c.name : '') + ' | HTC Concept';
    var wa = document.getElementById('pd-wa');
    var u = pageUrl().replace(/([?&])renk=\d+/, '$1').replace(/[?&]$/, '');
    u = 'urun.html?id=' + encodeURIComponent(p.id) + (ci ? '&renk=' + ci : '');
    var abs = location.href.split('?')[0].replace(/urun\.html$/, '') + u;
    wa.setAttribute('href', 'https://wa.me/?text=' + encodeURIComponent(nm + (c.name ? ' (' + c.name + ')' : '') + ' — HTC Concept\n' + abs));
    renderSheet();
    if (push) {
      try { history.replaceState(null, '', u); } catch (e) { /* yoksay */ }
      H.recent.add(p.id, ci);
    }
  }

  /* ---------- Mekânda: seçili rengin ortam fotoğrafları + galerideki fotoğraflar ---------- */
  var mk = [], mkMain = 0;
  function renderInspace() {
    var box = document.getElementById('inspace');
    if (!box) return;
    var c = H.color(p, ci), seen = {}, n = 0;
    var gal = H.galleryFor(p.id).map(function (g) { return { src: g.src, w: g.w, h: g.h, p: p, ci: g.ci, n: g.n, label: 'Görsel' }; });
    var amb = H.ambientOf(p, ci).map(function (src) { return { src: src, p: p, ci: ci, label: 'Mekânda' }; });
    mk = [];
    gal.filter(function (g) { return g.ci === ci; }).concat(amb, gal.filter(function (g) { return g.ci !== ci; })).forEach(function (x) {
      if (seen[x.src]) return;
      seen[x.src] = 1;
      if (!x.n) x.n = ++n;
      mk.push(x);
    });
    if (!mk.length) { box.hidden = true; box.innerHTML = ''; return; }
    mkMain = 0;
    box.hidden = false;
    box.innerHTML = '<div class="wrap inspace__grid">' +
      '<figure class="inspace__fig"><button class="inspace__main" type="button" data-mk-open aria-label="Mekân fotoğrafını büyüt"></button><figcaption class="inspace__cap"></figcaption></figure>' +
      '<div class="inspace__txt">' +
        '<p class="inspace__kicker">Mekânda <span>· ' + mk.length + ' fotoğraf</span></p>' +
        '<h2 class="inspace__title" id="inspace-title">' + esc(p.series || np.main) + ' <em>bir banyo düzeninde</em></h2>' +
        '<p class="inspace__lead">Ürünün mekândaki görünümüne örnek fotoğraflar. Renk ve dokuları en doğru haliyle showroom’da görebilirsiniz.</p>' +
        (mk.length > 1 ? '<ul class="inspace__thumbs" role="group" aria-label="Mekân fotoğrafları">' + mk.map(function (x, i) {
          return '<li><button type="button" data-mk="' + i + '" aria-label="' + esc(x.label) + ' ' + H.pad(x.n) + '"><img src="' + esc(x.src) + '" alt="" loading="lazy" decoding="async" width="160" height="120"></button></li>';
        }).join('') + '</ul>' : '') +
        '<div class="inspace__actions"><button class="btn btn--light" type="button" data-mk-open>' + I.expand + 'Tam ekran görüntüle</button>' +
          (H.galleryItems().length ? '<a class="link-arrow link-arrow--light" href="ilham.html">İlham galerisi' + I.arrow + '</a>' : '') + '</div>' +
      '</div></div>';
    showInspace(0);
  }
  function showInspace(i) {
    var box = document.getElementById('inspace'), x = mk[i];
    if (!x) return;
    mkMain = i;
    var ar = x.w && x.h ? Math.max(1.2, Math.min(1.7, x.w / x.h)) : 1.5;
    var c = H.color(p, x.ci);
    var main = box.querySelector('.inspace__main');
    main.style.setProperty('--ar', ar.toFixed(3));
    main.innerHTML = '<img src="' + esc(x.src) + '" alt="' + esc(nm + (c ? ' (' + c.name + ')' : '') + ' — mekânda') + '" decoding="async"' + (x.w ? ' width="' + x.w + '" height="' + x.h + '"' : '') + '>' +
      '<span class="inspace__zoom">' + I.expand + 'Büyüt</span>';
    box.querySelector('.inspace__cap').innerHTML = '<span>' + esc(x.label) + ' ' + H.pad(x.n) + '</span>' + esc(nm) + (c ? ' — <em>' + esc(c.name) + '</em>' : '');
    box.querySelectorAll('[data-mk]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-mk') === i)); });
  }

  /* ---------- Yazdırma föyü ---------- */
  function renderSheet() {
    var c = H.color(p, ci), main = c.img[0], long = p.specs.length > 8;
    document.getElementById('psheet').innerHTML =
      '<header class="ps__head"><div class="ps__logo"><svg viewBox="0 0 40 44" aria-hidden="true"><path class="lm-line" d="M7 41V20.5a13 13 0 0 1 26 0V41"/><path class="lm-line" d="M3 41h34"/><circle class="lm-sun" cx="20" cy="21" r="5"/><path class="lm-wave" d="M12.5 32.5c2.5-1.7 5-1.7 7.5 0s5 1.7 7.5 0"/></svg><span><b>HTC Concept</b><small>Banyo &amp; Seramik · Mersin</small></span></div>' +
        '<div class="ps__contact">' + S.phone + '<br>' + S.web + '</div></header>' +
      '<p class="ps__kicker">Ürün teknik föyü · ' + esc((k ? k.name : '') + (s ? ' › ' + s.name : '')) + '</p>' +
      '<h1 class="ps__title">' + esc(nm) + '</h1>' +
      '<p class="ps__meta"><span><b>Ürün kodu:</b> ' + esc(c.code || '—') + '</span><span><b>Renk / kaplama:</b> ' + esc(c.name) + '</span>' + (p.series ? '<span><b>Seri:</b> ' + esc(p.series) + '</span>' : '') + (p.size ? '<span><b>Ölçü:</b> ' + esc(p.size) + '</span>' : '') + '</p>' +
      '<div class="ps__grid"><div class="ps__left"><div class="ps__img">' + (main ? '<img src="' + esc(main) + '" alt="">' : '') + '</div>' +
        (p.drawing && long ? '<div class="ps__drawing"><img src="' + esc(p.drawing) + '" alt=""></div>' : '') + '</div>' +
        '<div>' + (p.specs.length ? '<table class="ps__specs"><tbody>' + specRows(p.specs) + '</tbody></table>' : '') +
        (p.sizes && p.sizes.length ? '<p class="ps__sizes"><b>Ölçü seçenekleri:</b> ' + esc(p.sizes.join(', ')) + '</p>' : '') +
        (multi ? '<p class="ps__sizes"><b>Renk seçenekleri:</b> ' + esc(p.colors.map(function (x) { return x.name; }).join(', ')) + '</p>' : '') + '</div></div>' +
      (p.drawing && !long ? '<div class="ps__drawing ps__drawing--wide"><img src="' + esc(p.drawing) + '" alt=""></div>' : '') +
      '<footer class="ps__foot">HTC Concept · ' + S.addrText + ' · ' + S.phone + ' · ' + S.web + '<br>Bu föy bilgilendirme amaçlıdır; güncel ürün bilgisi ve uygunluk için lütfen bizimle görüşün. Online satış yapılmaz.</footer>';
  }

  /* ---------- Lightbox ---------- */
  var lb = null, lbLast = null;
  function buildLB() {
    lb = document.createElement('div');
    lb.className = 'lb'; lb.id = 'lb'; lb.hidden = true;
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Görsel galerisi');
    lb.innerHTML = '<div class="lb__top"><p class="lb__title"></p><span class="lb__count"></span><button class="iconbtn lb__close" type="button" aria-label="Galeriyi kapat">' + I.close + '</button></div>' +
      '<div class="lb__stage"><button class="lb__arrow lb__prev" type="button" aria-label="Önceki görsel">' + I.left + '</button>' +
      '<figure class="lb__fig"><img alt=""></figure>' +
      '<button class="lb__arrow lb__next" type="button" aria-label="Sonraki görsel">' + I.right + '</button></div>' +
      '<div class="lb__thumbs"></div>';
    document.body.appendChild(lb);
    lb.addEventListener('click', function (e) {
      if (e.target.closest('.lb__close')) closeLB();
      else if (e.target.closest('.lb__prev')) lbStep(-1);
      else if (e.target.closest('.lb__next')) lbStep(1);
      else if (e.target.closest('[data-lbi]')) { gi = +e.target.closest('[data-lbi]').getAttribute('data-lbi'); renderLB(); }
      else if (e.target.classList.contains('lb__stage')) closeLB();
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeLB(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); lbStep(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); lbStep(-1); }
      else if (e.key === 'Tab') {
        var f = Array.prototype.filter.call(lb.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    var x0 = null;
    var stage = lb.querySelector('.lb__stage');
    stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (x0 == null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) lbStep(dx < 0 ? 1 : -1);
    });
  }
  function renderLB() {
    var c = H.color(p, ci), list = imgs();
    var img = lb.querySelector('.lb__fig img');
    img.src = list[gi]; img.alt = nm + ' — ' + c.name;
    img.className = H.isCover(c, gi) ? 'is-cover' : '';
    lb.querySelector('.lb__title').innerHTML = '<strong>' + esc(nm) + '</strong> · ' + esc(c.name);
    lb.querySelector('.lb__count').textContent = (gi + 1) + ' / ' + list.length;
    lb.querySelectorAll('.lb__arrow').forEach(function (b) { b.hidden = list.length < 2; });
    lb.querySelector('.lb__thumbs').innerHTML = list.length > 1 ? list.map(function (src, i) {
      return '<button type="button" data-lbi="' + i + '" aria-label="Görsel ' + (i + 1) + '"' + (i === gi ? ' aria-current="true"' : '') + '><img src="' + esc(src) + '" alt="" class="' + (H.isCover(c, i) ? 'is-cover' : '') + '"></button>';
    }).join('') : '';
  }
  function lbStep(d) { var n = imgs().length; if (n < 2) return; gi = (gi + d + n) % n; renderLB(); }
  function openLB() {
    if (!lb) buildLB();
    lbLast = document.activeElement;
    renderLB();
    lb.hidden = false;
    document.body.classList.add('is-locked');
    lb.querySelector('.lb__close').focus();
  }
  function closeLB() {
    lb.hidden = true;
    document.body.classList.remove('is-locked');
    renderGallery();
    var z = gal.querySelector('.gal__zoom');
    if (z) z.focus(); else if (lbLast) lbLast.focus();
  }

  /* ---------- Olaylar ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ci],[data-gi],[data-step],[data-lb]');
    if (!b) return;
    if (b.hasAttribute('data-ci')) { ci = +b.getAttribute('data-ci'); gi = 0; renderGallery(); renderColor(true); }
    else if (b.hasAttribute('data-gi')) { gi = +b.getAttribute('data-gi'); renderGallery(); var t = gal.querySelector('[data-gi="' + gi + '"]'); if (t) t.focus(); }
    else if (b.hasAttribute('data-step')) { step(+b.getAttribute('data-step')); var sb = gal.querySelector('[data-step="' + b.getAttribute('data-step') + '"]'); if (sb) sb.focus(); }
    else if (b.hasAttribute('data-lb')) openLB();
  });
  gal.addEventListener('keydown', function (e) {
    if (!e.target.closest('.gal__main')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); var z = gal.querySelector('.gal__zoom'); if (z) z.focus(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); var z2 = gal.querySelector('.gal__zoom'); if (z2) z2.focus(); }
  });

  document.getElementById('pd-copy').addEventListener('click', function () {
    var b = this, code = document.getElementById('pd-code').textContent;
    H.copyText(code).then(function () {
      b.classList.add('is-done'); b.querySelector('span').textContent = 'Kopyalandı';
      H.toast('Ürün kodu kopyalandı: ' + code);
      setTimeout(function () { b.classList.remove('is-done'); b.querySelector('span').textContent = 'Kopyala'; }, 1800);
    }, function () {
      // Panoya erişilemezse kodu seçili hâle getir
      var el = document.getElementById('pd-code'), r = document.createRange();
      r.selectNodeContents(el); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      H.toast('Kod seçildi — Ctrl+C ile kopyalayabilirsiniz.');
    });
  });
  document.getElementById('pd-share').addEventListener('click', function () {
    var c = H.color(p, ci), data = { title: nm + ' — HTC Concept', text: nm + (c.name ? ' (' + c.name + ')' : ''), url: location.href };
    if (navigator.share) { navigator.share(data).catch(function () { /* vazgeçildi */ }); return; }
    H.copyText(location.href).then(function () { H.toast('Bağlantı kopyalandı'); }, function () { H.toast('Bağlantı kopyalanamadı'); });
  });
  document.getElementById('pd-print').addEventListener('click', function () { window.print(); });
  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-print]')) { window.print(); return; }
    var t = e.target.closest('[data-mk]');
    if (t) { showInspace(+t.getAttribute('data-mk')); return; }
    if (e.target.closest('[data-mk-open]')) {
      H.lightbox(mk, mkMain, { hideProduct: true, onChange: function (x, i) { showInspace(i); } });
    }
  });

  // Mobil işlem çubuğu: ana düğmeler ekrandan çıkınca görünür
  var mbar = document.getElementById('mbar'), acts = document.getElementById('pd-actions');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var past = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      mbar.classList.toggle('is-on', past);
      document.body.classList.toggle('has-mbar', past);
      mbar.setAttribute('aria-hidden', past ? 'false' : 'true');
      mbar.querySelectorAll('a').forEach(function (a) { a.tabIndex = past ? 0 : -1; });
    }).observe(acts);
  }

  renderGallery();
  renderColor(false);
})();
