/* HTC Concept — ürün kataloğu
   Kategori → alt kategori → tür (#hash), arama (?q=), renk ailesi (?renk=), seri (?seri=), sıralama (?sirala=),
   etkin filtre çipleri ve "Daha fazla göster" (24'erli). Tüm durum adreste tutulur; geri tuşu çalışır. */
(function () {
  'use strict';
  var H = window.HTC, D = H.data, I = H.icons, esc = H.esc, fmt = H.fmt;
  var $ = function (id) { return document.getElementById(id); };
  var PAGE = 24;

  var lastKey = '';
  var state = { cat: '', sub: '', type: '', q: '', sort: '', renk: [], seri: [], limit: PAGE };
  var els = {
    tabs: $('tabs'), subnav: $('subnav'), results: $('results'), count: $('count'), achips: $('achips'), facets: $('facets'),
    q: $('q'), qClear: $('q-clear'), sort: $('sort'), more: $('more'), moreTxt: $('more-txt'),
    moreBar: $('more-bar'), moreBtn: $('more-btn'), empty: $('empty'), emptyTxt: $('empty-txt'), reset: $('reset'),
    title: $('cat-title'), lead: $('cat-lead'), img: $('cat-img'), crumbs: $('crumbs'), fbar: $('fbar')
  };
  var DEFAULT_LEAD = els.lead.textContent;
  var DEFAULT_IMG = els.img.getAttribute('src');
  var FAMS = H.families.map(function (f) { return f.id; });

  /* ---------- Adres (URL) ---------- */
  function list(v) { return (v || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function readURL() {
    var parts = decodeURIComponent((location.hash || '').slice(1)).split('/');
    state.cat = H.cat(parts[0]) ? parts[0] : '';
    state.sub = state.cat && H.sub(state.cat, parts[1]) ? parts[1] : '';
    state.type = '';
    if (state.sub && parts[2]) H.typesOf(state.cat, state.sub).forEach(function (t) { if (t.slug === parts[2]) state.type = t.slug; });
    var sp = new URLSearchParams(location.search);
    state.q = sp.get('q') || '';
    state.sort = sp.get('sirala') || '';
    if (['', 'az', 'za', 'renk'].indexOf(state.sort) < 0) state.sort = '';
    state.renk = list(sp.get('renk')).filter(function (f) { return FAMS.indexOf(f) > -1; });
    state.seri = list(sp.get('seri')).filter(function (s) { return H.series(s); });
  }
  function buildURL() {
    var sp = new URLSearchParams();
    if (state.q) sp.set('q', state.q);
    if (state.renk.length) sp.set('renk', state.renk.join(','));
    if (state.seri.length) sp.set('seri', state.seri.join(','));
    if (state.sort) sp.set('sirala', state.sort);
    var qs = sp.toString().replace(/%2C/g, ',');
    var hash = state.cat ? '#' + state.cat + (state.sub ? '/' + state.sub + (state.type ? '/' + state.type : '') : '') : '';
    return { path: location.pathname + (qs ? '?' + qs : '') + hash, key: (qs ? '?' + qs : '') + hash };
  }
  function writeURL(push) {
    var u = buildURL();
    lastKey = u.key;
    try { history[push ? 'pushState' : 'replaceState'](null, '', u.path); }
    catch (e) { var h = u.key.indexOf('#') > -1 ? u.key.slice(u.key.indexOf('#')) : ''; if (h && location.hash !== h) location.hash = h; }
  }

  /* ---------- Filtreleme ---------- */
  var orderIdx = {}, mixIdx = {};
  D.products.forEach(function (p, i) { orderIdx[p.id] = i; });
  (function () { // "Tümü" önerilen sıra: öne çıkanlar, sonra diğerleri — kategoriler arasında dönüşümlü
    var n = 0;
    [true, false].forEach(function (feat) {
      var groups = D.categories.map(function (c) { return D.products.filter(function (p) { return p.cat === c.id && !!p.featured === feat; }); });
      for (var r = 0, more = true; more; r++) {
        more = false;
        groups.forEach(function (g) { if (g[r]) { mixIdx[g[r].id] = n++; more = true; } });
      }
    });
    D.products.forEach(function (p) { if (mixIdx[p.id] == null) mixIdx[p.id] = n++; });
  })();

  function typeName() {
    if (!state.type) return '';
    var t = H.typesOf(state.cat, state.sub).filter(function (x) { return x.slug === state.type; })[0];
    return t ? t.name : '';
  }
  var qCache = { q: null, set: null };
  function qSet() {
    if (qCache.q === state.q) return qCache.set;
    var set = null;
    if (state.q) { set = {}; H.searchAll(state.q).forEach(function (p, i) { set[p.id] = i + 1; }); }
    qCache = { q: state.q, set: set };
    return set;
  }
  // except: hariç tutulacak filtreler (faset sayıları için)
  function filtered(except) {
    except = except || {};
    var qs = qSet(), tn = except.type ? '' : typeName();
    return D.products.filter(function (p) {
      if (!except.cat && state.cat && p.cat !== state.cat) return false;
      if (!except.sub && state.sub && p.sub !== state.sub) return false;
      if (tn && p.type !== tn) return false;
      if (qs && !qs[p.id]) return false;
      if (!except.renk && state.renk.length && !state.renk.some(function (f) { return p.fams.indexOf(f) > -1; })) return false;
      if (!except.seri && state.seri.length && state.seri.indexOf(p.seriesSlug) < 0) return false;
      return true;
    });
  }
  function sorted(arr) {
    var coll = function (a, b) { return a.name.localeCompare(b.name, 'tr', { sensitivity: 'base', numeric: true }); };
    var qs = qSet();
    if (state.sort === 'az') arr.sort(coll);
    else if (state.sort === 'za') arr.sort(function (a, b) { return coll(b, a); });
    else if (state.sort === 'renk') arr.sort(function (a, b) { return (b.colors.length - a.colors.length) || (orderIdx[a.id] - orderIdx[b.id]); });
    else if (qs) arr.sort(function (a, b) { return qs[a.id] - qs[b.id]; });
    else if (!state.cat && !state.seri.length) arr.sort(function (a, b) { return mixIdx[a.id] - mixIdx[b.id]; });
    return arr;
  }
  function countBy(arr, fn) {
    var m = {};
    arr.forEach(function (p) { var k = fn(p); if (Array.isArray(k)) k.forEach(function (x) { m[x] = (m[x] || 0) + 1; }); else if (k) m[k] = (m[k] || 0) + 1; });
    return m;
  }

  /* ---------- Başlık alanı ---------- */
  function renderHead(total) {
    var c = H.cat(state.cat), s = c && H.sub(state.cat, state.sub), tn = typeName();
    var sr = state.seri.length === 1 ? H.series(state.seri[0]) : null;
    var crumbs = ['<li><a href="index.html">Ana Sayfa</a></li>'];
    if (!c) crumbs.push(sr ? '<li><a href="urunler.html" data-nav="">Ürünler</a></li><li aria-current="page">' + esc(sr.name) + ' serisi</li>' : '<li aria-current="page">Ürünler</li>');
    else {
      crumbs.push('<li><a href="urunler.html" data-nav="">Ürünler</a></li>');
      if (!s) crumbs.push('<li aria-current="page">' + esc(c.name) + '</li>');
      else {
        crumbs.push('<li><a href="' + H.catUrl(c.id) + '" data-nav="' + c.id + '">' + esc(c.name) + '</a></li>');
        if (!tn) crumbs.push('<li aria-current="page">' + esc(s.name) + '</li>');
        else {
          crumbs.push('<li><a href="' + H.catUrl(c.id, s.id) + '" data-nav="' + c.id + '/' + s.id + '">' + esc(s.name) + '</a></li>');
          crumbs.push('<li aria-current="page">' + esc(tn) + '</li>');
        }
      }
    }
    els.crumbs.innerHTML = crumbs.join('');

    var title = 'Ürünler', lead = DEFAULT_LEAD, img = DEFAULT_IMG;
    if (c) {
      img = c.cover || DEFAULT_IMG;
      var subs = H.subsOf(c.id);
      if (!s) {
        title = c.name;
        lead = (c.desc ? c.desc + ' ' : '') + 'Bu kategoride ' + fmt(H.catCount(c.id)) + ' ürün' + (subs.length > 1 ? ', ' + subs.length + ' alt kategori' : '') + ' var.';
      } else {
        title = tn || s.name;
        lead = c.name + ' kategorisinde, ' + (tn ? s.name + ' altında ' : '') + fmt(tn ? total : s.count) + ' ürün.';
        var ts = H.typesOf(c.id, s.id);
        if (!tn && ts.length > 1) lead += ' Türlere göre daraltabilirsiniz: ' + ts.map(function (t) { return t.name; }).join(', ') + '.';
      }
    } else if (sr) {
      title = sr.name + ' serisi';
      var cn = [];
      sr.items.forEach(function (x) { var k = H.cat(x.cat); if (k && cn.indexOf(k.name) < 0) cn.push(k.name); });
      lead = sr.name + ' serisinde ' + fmt(sr.count) + ' ürün var' + (cn.length ? ' (' + cn.join(', ') + ')' : '') + '. Aynı tasarım dilini paylaşan ürünleri bir arada inceleyin.';
    }
    els.title.textContent = title;
    els.lead.textContent = lead;
    if (els.img.getAttribute('src') !== img) els.img.setAttribute('src', img);
    document.title = (title !== 'Ürünler' ? title + ' — ' : '') + 'Ürünler | HTC Concept';
  }

  /* ---------- Sekmeler & alt gezinme ---------- */
  function keepVisible(ul, el) {
    if (!ul || !el || ul.scrollWidth <= ul.clientWidth + 2) return;
    ul.scrollLeft += el.getBoundingClientRect().left - ul.getBoundingClientRect().left - 16;
  }
  function renderTabs() {
    var base = filtered({ cat: 1, sub: 1, type: 1 });
    var by = countBy(base, function (p) { return p.cat; });
    var html = '<li><a class="tab' + (!state.cat ? '" aria-current="true' : '') + '" href="urunler.html" data-nav="">Tümü <span class="tab__n">' + fmt(base.length) + '</span></a></li>';
    D.categories.forEach(function (c) {
      var n = by[c.id] || 0;
      html += '<li><a class="tab' + (n ? '' : ' is-zero') + (state.cat === c.id ? '" aria-current="true' : '') + '" href="' + H.catUrl(c.id) + '" data-nav="' + c.id + '">' + esc(c.name) + ' <span class="tab__n">' + fmt(n) + '</span></a></li>';
    });
    els.tabs.innerHTML = html;
    keepVisible(els.tabs, els.tabs.querySelector('[aria-current]'));
  }

  function renderSubnav() {
    var html = '';
    if (!state.cat) {
      if (state.q || state.seri.length || state.renk.length) { els.subnav.innerHTML = ''; return; }
      html = '<div class="cnav-block"><p class="cnav-label">Kategoriye göre göz atın</p><ul class="ctiles">' +
        D.categories.map(function (c, i) {
          var subs = H.subsOf(c.id);
          return '<li><a class="ctile" href="' + H.catUrl(c.id) + '" data-nav="' + c.id + '">' +
            '<span class="ctile__img"><img src="' + esc(c.cover) + '" alt="" loading="lazy" decoding="async" width="184" height="144"></span>' +
            '<span class="ctile__txt"><span class="ctile__num">' + H.pad(i + 1) + '</span><strong>' + esc(c.name) + '</strong>' +
            '<small>' + fmt(H.catCount(c.id)) + ' ürün' + (subs.length > 1 ? ' · ' + subs.length + ' alt kategori' : '') + '</small></span>' + I.arrow + '</a></li>';
        }).join('') + '</ul></div>';
      els.subnav.innerHTML = html;
      return;
    }
    var c = H.cat(state.cat), subs = H.subsOf(c.id);
    if (subs.length > 1) {
      var inCat = filtered({ sub: 1, type: 1 });
      var by = countBy(inCat, function (p) { return p.sub; });
      html += '<div class="cnav-block"><p class="cnav-label">' + esc(c.name) + ' · alt kategoriler</p><ul class="subcards">' +
        '<li><a class="subcard subcard--all' + (!state.sub ? '" aria-current="true' : '') + '" href="' + H.catUrl(c.id) + '" data-nav="' + c.id + '">' +
          '<span class="subcard__img">' + I.grid + '</span><span class="subcard__txt"><strong>Tümü</strong><small>' + fmt(inCat.length) + ' ürün</small></span></a></li>' +
        subs.map(function (s) {
          var n = by[s.id] || 0;
          return '<li><a class="subcard' + (n ? '' : ' is-zero') + (state.sub === s.id ? '" aria-current="true' : '') + '" href="' + H.catUrl(c.id, s.id) + '" data-nav="' + c.id + '/' + s.id + '">' +
            H.thumbHTML(H.subThumb(c.id, s.id), 'subcard__img') +
            '<span class="subcard__txt"><strong>' + esc(s.name) + '</strong><small>' + fmt(n) + ' ürün</small></span></a></li>';
        }).join('') + '</ul></div>';
    }
    els.subnav.innerHTML = html;
    var cur = els.subnav.querySelector('.subcards [aria-current]');
    if (cur) keepVisible(cur.closest('ul'), cur);
  }

  /* ---------- Fasetler (sabit filtre çubuğu) ---------- */
  var openFacet = '', seriFilter = '';
  function facetDefs() {
    var defs = [];
    if (!state.cat) {
      var bc = countBy(filtered({ cat: 1, sub: 1, type: 1 }), function (p) { return p.cat; });
      defs.push({ key: 'kat', label: 'Kategori', single: true, value: '', opts: D.categories.map(function (c) { return { v: c.id, l: c.name, n: bc[c.id] || 0 }; }) });
    } else {
      var subs = H.subsOf(state.cat);
      if (subs.length > 1) {
        var bs = countBy(filtered({ sub: 1, type: 1 }), function (p) { return p.sub; });
        defs.push({ key: 'alt', label: 'Alt kategori', single: true, value: state.sub, opts: subs.map(function (s) { return { v: s.id, l: s.name, n: bs[s.id] || 0 }; }) });
      }
      if (state.sub) {
        var ts = H.typesOf(state.cat, state.sub);
        if (ts.length > 1) {
          var bt = countBy(filtered({ type: 1 }), function (p) { return p.type; });
          defs.push({ key: 'tur', label: 'Tür', single: true, value: state.type, opts: ts.map(function (t) { return { v: t.slug, l: t.name, n: bt[t.name] || 0 }; }) });
        }
      }
    }
    var bf = countBy(filtered({ renk: 1 }), function (p) { return p.fams; });
    defs.push({ key: 'renk', label: 'Renk / kaplama', values: state.renk, opts: H.families.map(function (f) { return { v: f.id, l: f.name, n: bf[f.id] || 0, sw: f.sw }; }).filter(function (o) { return o.n || state.renk.indexOf(o.v) > -1; }) });
    var bsr = countBy(filtered({ seri: 1 }), function (p) { return p.seriesSlug; });
    var sopts = Object.keys(bsr).map(function (k) { var s = H.series(k); return { v: k, l: s ? s.name : k, n: bsr[k] }; });
    state.seri.forEach(function (k) { if (!bsr[k]) { var s = H.series(k); sopts.push({ v: k, l: s ? s.name : k, n: 0 }); } });
    sopts.sort(function (a, b) { return b.n - a.n || a.l.localeCompare(b.l, 'tr'); });
    defs.push({ key: 'seri', label: 'Seri', values: state.seri, opts: sopts, searchable: true });
    return defs;
  }
  function facetSummary(d) {
    if (d.single) {
      var o = d.opts.filter(function (x) { return x.v === d.value; })[0];
      return o ? o.l : '';
    }
    if (!d.values.length) return '';
    if (d.values.length === 1) { var x = d.opts.filter(function (y) { return y.v === d.values[0]; })[0]; return x ? x.l : '1'; }
    return d.values.length + ' seçili';
  }
  function optHTML(d, o) {
    var on = d.single ? d.value === o.v : d.values.indexOf(o.v) > -1;
    return '<li><button type="button" class="fopt' + (on ? ' is-on' : '') + (o.n ? '' : ' is-zero') + '" data-f="' + d.key + '" data-v="' + esc(o.v) + '" aria-pressed="' + on + '">' +
      (d.single ? '' : '<span class="fopt__box" aria-hidden="true">' + I.check + '</span>') +
      (o.sw ? '<span class="fopt__sw" style="background:' + o.sw + '"></span>' : '') +
      '<span class="fopt__l">' + esc(o.l) + '</span><span class="fopt__n">' + fmt(o.n) + '</span></button></li>';
  }
  function renderFacets() {
    var defs = facetDefs(), focusV = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-v');
    var hadSearchFocus = document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('fpop__search');
    els.facets.innerHTML = defs.map(function (d) {
      var sum = facetSummary(d), act = !!sum;
      return '<div class="facet' + (act ? ' is-active' : '') + '" data-facet="' + d.key + '">' +
        '<button type="button" class="facet__btn" aria-expanded="false" aria-controls="fpop-' + d.key + '">' +
          '<span class="facet__l">' + (d.label === 'Renk / kaplama' ? 'Renk<span class="facet__lx"> / kaplama</span>' : d.label) + '</span>' + (act ? '<span class="facet__v">' + esc(sum) + '</span>' : '') + I.down + '</button>' +
        '<div class="fpop' + (d.key === 'renk' ? ' fpop--sw' : '') + '" id="fpop-' + d.key + '" hidden>' +
          '<div class="fpop__head"><strong>' + d.label + '</strong><button type="button" class="iconbtn fpop__close" aria-label="Kapat">' + I.close + '</button></div>' +
          (d.searchable ? '<div class="fpop__find"><label class="vh" for="fpop-find-' + d.key + '">' + d.label + ' içinde ara</label><input class="fpop__search" id="fpop-find-' + d.key + '" type="search" placeholder="Seri adı yazın…" autocomplete="off" value="' + esc(seriFilter) + '"></div>' : '') +
          '<ul class="fpop__list">' + (d.single ? '<li><button type="button" class="fopt' + (!d.value ? ' is-on' : '') + '" data-f="' + d.key + '" data-v="" aria-pressed="' + !d.value + '"><span class="fopt__l">Tümü</span></button></li>' : '') +
            d.opts.map(function (o) { return optHTML(d, o); }).join('') + '</ul>' +
          (!d.single ? '<div class="fpop__foot"><button type="button" class="fpop__clear" data-clear="' + d.key + '"' + (d.values.length ? '' : ' disabled') + '>Temizle</button><button type="button" class="btn btn--primary fpop__done">Tamam</button></div>' : '') +
        '</div></div>';
    }).join('') + '<div class="fpop-scrim" hidden></div>';
    if (openFacet) {
      var f = els.facets.querySelector('[data-facet="' + openFacet + '"]');
      if (f) {
        showPop(f, true);
        if (openFacet === 'seri') filterSeri(seriFilter);
        if (hadSearchFocus) { var si = f.querySelector('.fpop__search'); si.focus(); si.setSelectionRange(si.value.length, si.value.length); }
        else if (focusV != null) { var b = f.querySelector('.fopt[data-v="' + (window.CSS && CSS.escape ? CSS.escape(focusV) : focusV) + '"]'); if (b) b.focus(); }
      } else openFacet = '';
    }
  }
  function showPop(f, on) {
    var pop = f.querySelector('.fpop'), btn = f.querySelector('.facet__btn'), scrim = els.facets.querySelector('.fpop-scrim');
    pop.hidden = !on;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    f.classList.toggle('is-open', on);
    if (scrim) scrim.hidden = !on;
    if (on) {
      // Ekran dışına taşmasın
      pop.style.left = ''; pop.style.right = '';
      var r = pop.getBoundingClientRect();
      if (r.right > window.innerWidth - 12 && window.innerWidth > 720) { pop.style.left = 'auto'; pop.style.right = '0'; }
    }
  }
  function closeFacets(focusBtn) {
    if (!openFacet) return;
    var f = els.facets.querySelector('[data-facet="' + openFacet + '"]');
    openFacet = ''; seriFilter = '';
    if (f) { showPop(f, false); if (focusBtn) f.querySelector('.facet__btn').focus(); }
  }
  function filterSeri(v) {
    seriFilter = v;
    var nv = H.norm(v);
    els.facets.querySelectorAll('[data-facet="seri"] .fpop__list li').forEach(function (li) {
      var l = li.querySelector('.fopt__l');
      li.hidden = !!nv && H.norm(l.textContent).indexOf(nv) < 0;
    });
  }

  els.facets.addEventListener('click', function (e) {
    var btn = e.target.closest('.facet__btn');
    if (btn) {
      var f = btn.closest('.facet'), key = f.getAttribute('data-facet');
      if (openFacet === key) { closeFacets(); return; }
      closeFacets();
      openFacet = key;
      showPop(f, true);
      var first = f.querySelector('.fpop__search') || f.querySelector('.fopt.is-on') || f.querySelector('.fopt');
      if (first) first.focus();
      return;
    }
    if (e.target.closest('.fpop__close, .fpop__done, .fpop-scrim')) { closeFacets(true); return; }
    var clr = e.target.closest('[data-clear]');
    if (clr) { state[clr.getAttribute('data-clear')] = []; apply(true); return; }
    var o = e.target.closest('.fopt');
    if (!o) return;
    var fk = o.getAttribute('data-f'), v = o.getAttribute('data-v');
    if (fk === 'kat') { closeFacets(); navTo(v); return; }
    if (fk === 'alt') { closeFacets(); navTo(state.cat + (v ? '/' + v : '')); return; }
    if (fk === 'tur') { closeFacets(); navTo(state.cat + '/' + state.sub + (v ? '/' + v : '')); return; }
    var arr = state[fk], i = arr.indexOf(v);
    if (i > -1) arr.splice(i, 1); else arr.push(v);
    apply(true);
  });
  els.facets.addEventListener('input', function (e) { if (e.target.classList.contains('fpop__search')) filterSeri(e.target.value); });
  document.addEventListener('click', function (e) { if (openFacet && !e.target.closest('.facet')) closeFacets(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openFacet) { e.stopPropagation(); closeFacets(true); }
  });

  /* ---------- Etkin filtre çipleri ---------- */
  function renderChips(total) {
    var chips = [];
    var c = H.cat(state.cat), s = c && H.sub(state.cat, state.sub), tn = typeName();
    if (state.q) chips.push(['q', '', 'Arama: “' + state.q + '”']);
    if (c) chips.push(['cat', '', c.name]);
    if (s) chips.push(['sub', '', s.name]);
    if (tn) chips.push(['type', '', tn]);
    state.renk.forEach(function (f) { var fam = H.family(f); chips.push(['renk', f, fam ? fam.name : f, fam && fam.sw]); });
    state.seri.forEach(function (k) { var sr = H.series(k); chips.push(['seri', k, (sr ? sr.name : k) + ' serisi']); });
    els.count.innerHTML = '<strong>' + fmt(total) + '</strong> ürün' + (chips.length ? ' bulundu' : '');
    els.achips.innerHTML = chips.map(function (ch) {
      return '<li><button type="button" class="achip" data-rm="' + ch[0] + '" data-v="' + esc(ch[1]) + '" aria-label="' + esc(ch[2]) + ' filtresini kaldır">' +
        (ch[3] ? '<span class="fopt__sw" style="background:' + ch[3] + '"></span>' : '') + '<span>' + esc(ch[2]) + '</span>' + I.close + '</button></li>';
    }).join('') + (chips.length > 1 ? '<li><button type="button" class="achip achip--all" data-rm="all">Tümünü temizle</button></li>' : '');
  }
  els.achips.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]');
    if (!b) return;
    var k = b.getAttribute('data-rm'), v = b.getAttribute('data-v');
    if (k === 'all') { clearAll(); return; }
    if (k === 'q') { state.q = ''; els.q.value = ''; }
    else if (k === 'cat') { state.cat = ''; state.sub = ''; state.type = ''; }
    else if (k === 'sub') { state.sub = ''; state.type = ''; }
    else if (k === 'type') { state.type = ''; }
    else { var a = state[k], i = a.indexOf(v); if (i > -1) a.splice(i, 1); }
    apply(true);
  });

  /* ---------- Sonuçlar ---------- */
  var current = [];
  function cardFor(p) { return H.card(p, { ci: H.firstColorIn(p, state.renk), showColor: state.renk.length > 0, cls: 'pcard--compact' }); }
  function renderResults() {
    current = sorted(filtered());
    var n = current.length;
    if (!n) {
      els.results.innerHTML = '';
      els.more.hidden = true;
      var hasFilters = state.renk.length || state.seri.length || state.cat;
      var elsewhere = state.q && hasFilters ? H.searchAll(state.q).length : 0;
      els.emptyTxt.innerHTML = (state.q ? '“' + esc(state.q) + '” ile eşleşen ürün bu seçimde bulunamadı. ' : 'Bu filtre birleşiminde ürün bulunmuyor. ') +
        (elsewhere ? 'Filtreler olmadan <a href="urunler.html?q=' + encodeURIComponent(state.q) + '">' + fmt(elsewhere) + ' sonuç var</a>. ' : 'Bir filtreyi kaldırmayı ya da farklı bir kelime denemeyi deneyin. ') +
        'Aradığınızı bulamazsanız bizi arayın; showroom’da daha geniş bir yelpaze bulunur.';
      els.empty.hidden = false;
      return 0;
    }
    els.empty.hidden = true;
    els.results.innerHTML = '<div class="grid grid--cat" id="grid">' + current.slice(0, state.limit).map(cardFor).join('') + '</div>';
    updateMore();
    return n;
  }
  function updateMore() {
    var n = current.length, shown = Math.min(state.limit, n);
    els.more.hidden = n <= PAGE && shown >= n;
    if (els.more.hidden) return;
    els.moreTxt.innerHTML = '<strong>' + fmt(shown) + '</strong> / ' + fmt(n) + ' ürün gösteriliyor';
    els.moreBar.style.width = (shown / n * 100).toFixed(1) + '%';
    els.moreBtn.hidden = shown >= n;
    els.moreBtn.innerHTML = 'Daha fazla göster <small>(+' + Math.min(PAGE, n - shown) + ')</small>';
  }
  function loadMore() {
    var grid = $('grid');
    if (!grid) return;
    var from = state.limit;
    state.limit += PAGE;
    grid.insertAdjacentHTML('beforeend', current.slice(from, state.limit).map(cardFor).join(''));
    updateMore();
    var first = grid.children[from];
    if (first) first.focus({ preventScroll: true });
  }

  function render() {
    var total = renderResults();
    renderHead(total);
    renderTabs();
    renderSubnav();
    renderFacets();
    renderChips(total);
    H.markCatLinks();
    if (els.q.value !== state.q && document.activeElement !== els.q) els.q.value = state.q;
    els.qClear.hidden = !els.q.value;
    els.sort.value = state.sort;
  }

  function scrollToResults() {
    // Filtre çubuğu sabitse sonuçların başına dön
    var top = els.fbar.getBoundingClientRect().top + window.scrollY - (document.getElementById('hdr').offsetHeight || 0);
    if (window.scrollY > top + 4) window.scrollTo({ top: top, behavior: 'auto' });
  }
  function apply(push, scroll) {
    state.limit = PAGE;
    writeURL(push);
    render();
    if (scroll !== false) scrollToResults();
  }
  function navTo(path) {
    var parts = (path || '').split('/');
    state.cat = H.cat(parts[0]) ? parts[0] : '';
    state.sub = state.cat && parts[1] && H.sub(state.cat, parts[1]) ? parts[1] : '';
    state.type = state.sub && parts[2] ? parts[2] : '';
    apply(true);
  }
  function clearAll() {
    state.q = ''; state.sort = ''; state.renk = []; state.seri = []; els.q.value = '';
    state.cat = ''; state.sub = ''; state.type = '';
    apply(true);
  }

  /* ---------- Olaylar ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('#main [data-nav]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    navTo(a.getAttribute('data-nav'));
  });

  var deb;
  els.q.addEventListener('input', function () {
    clearTimeout(deb);
    els.qClear.hidden = !els.q.value;
    deb = setTimeout(function () { state.q = els.q.value.trim(); state.limit = PAGE; writeURL(false); render(); }, 200);
  });
  els.q.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); clearTimeout(deb); state.q = els.q.value.trim(); apply(false); }
  });
  els.qClear.addEventListener('click', function () { els.q.value = ''; state.q = ''; apply(false, false); els.q.focus(); });
  els.sort.addEventListener('change', function () { state.sort = els.sort.value; apply(false); });
  els.moreBtn.addEventListener('click', loadMore);
  els.reset.addEventListener('click', clearAll);

  // Filtre çubuğu sabitlendiğinde gölge
  if ('IntersectionObserver' in window) {
    var sentinel = document.createElement('div');
    sentinel.className = 'fbar-sentinel';
    els.fbar.parentNode.insertBefore(sentinel, els.fbar);
    new IntersectionObserver(function (en) { els.fbar.classList.toggle('is-stuck', !en[0].isIntersecting); }, { rootMargin: '-70px 0px 0px 0px' }).observe(sentinel);
  }

  function fromLocation(scroll) {
    var key = location.search + location.hash;
    if (key === lastKey) return;
    lastKey = key;
    readURL();
    state.limit = PAGE;
    closeFacets();
    render();
    if (scroll) { H.closeMegas(); scrollToResults(); }
  }
  window.addEventListener('hashchange', function () { fromLocation(true); });
  window.addEventListener('popstate', function () { fromLocation(false); });

  readURL();
  lastKey = location.search + location.hash;
  render();
})();
