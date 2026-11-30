/* ==========================================================================
   HTC Concept — ortak betik
   Üst bölüm, kategori şeridi, arama (ortak bileşen), mobil menü, alt bilgi,
   son bakılan ürünler, yukarı çık düğmesi ve yardımcılar.
   Tüm listeler ve sayılar js/data.js içindeki veriden üretilir.
   ========================================================================== */
(function () {
  'use strict';

  var D = window.HTC_DATA || {};
  D.categories = D.categories || [];
  D.products = D.products || [];
  D.moods = D.moods || [];
  var doc = document;

  /* ---------- Firma bilgileri ---------- */
  var SITE = {
    name: 'HTC Concept',
    phone: '(0324) 341 00 19',
    tel: 'tel:+903243410019',
    addr1: 'Eğriçam Mah. Okan Merzeci Bulvarı',
    addr2: 'Vefa Sitesi A Blok <span class="nw">No:33-34</span>, Mersin',
    addrText: 'Eğriçam Mah. Okan Merzeci Bulvarı, Vefa Sitesi A Blok No:33-34, Mersin',
    hours: [['Pazartesi – Cumartesi', '09:00 – 19:00'], ['Pazar', 'Kapalı']],
    maps: 'https://www.google.com/maps/search/?api=1&query=E%C4%9Fri%C3%A7am+Mah.+Okan+Merzeci+Bulvar%C4%B1+Vefa+Sitesi+A+Blok+No%3A33-34+Mersin',
    facebook: '#', // TODO: Facebook sayfa adresi
    web: 'htcconcept.com'
  };

  /* ---------- İkonlar ---------- */
  function svg(body, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + body + '</svg>'; }
  var I = {
    arrow: svg('<path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/>', 'i-arrow'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
    phone: svg('<path d="M6.7 3.5h2.5l1.5 4.1-2 1.4a11.6 11.6 0 0 0 5.8 5.8l1.4-2 4.1 1.5v2.5a2 2 0 0 1-2.1 2A16.9 16.9 0 0 1 4.7 5.6a2 2 0 0 1 2-2.1Z"/>'),
    menu: svg('<path d="M3.5 7h17M3.5 12h17M3.5 17h17"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    pin: svg('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    left: svg('<path d="M14.5 6 8.5 12l6 6"/>'),
    right: svg('<path d="m9.5 6 6 6-6 6"/>'),
    up: svg('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    down: svg('<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>', 'i-down'),
    check: svg('<path d="m5 12.5 4.2 4.2L19 7"/>'),
    info: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>'),
    mail: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4 7 8 6 8-6"/>'),
    globe: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5Z"/>'),
    fb: svg('<path d="M14.5 8H16V5h-2a4 4 0 0 0-4 4v2H8v3h2v6h3v-6h2.2l.6-3H13V9.2c0-.7.5-1.2 1.5-1.2Z"/>'),
    route: svg('<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>'),
    grid: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>'),
    copy: svg('<rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5v-2a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6.5V14A1.5 1.5 0 0 0 6 15.5h2.5"/>'),
    share: svg('<circle cx="17.5" cy="6" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18" r="2.5"/><path d="m8.7 10.8 6.6-3.6M8.7 13.2l6.6 3.6"/>'),
    print: svg('<path d="M7 9V4h10v5"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
    expand: svg('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'),
    wa: svg('<path d="M4 20l1.3-4A8 8 0 1 1 8.3 19Z"/><path d="M9 8.8c.2 2.9 2.9 5.7 6 6.1l1-1.6-2-1-1 .8a5 5 0 0 1-2.3-2.3l.8-1-1-2Z"/>'),
    filter: svg('<path d="M4 6h16M7 12h10M10 18h4"/>')
  };

  /* ---------- Yardımcılar ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  // Tek karakterin karşılaştırma biçimi (uzunluk korunur → vurgulama için)
  function normChar(c) {
    var x = c.toLocaleLowerCase('tr');
    if (x === 'ı') return 'i';
    x = x.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return x.charAt(0) || c;
  }
  // Türkçe karakterlere duyarsız karşılaştırma: ı/i, ş/s, ç/c, ğ/g, ö/o, ü/u
  function norm(s) {
    return String(s == null ? '' : s)
      .toLocaleLowerCase('tr')
      .replace(/ı/g, 'i')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[’'`´]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function slug(s) { return norm(s).replace(/&/g, ' ve ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function dec(s) { return typeof s === 'string' ? s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"') : s; }

  // Metinde arama sözcüklerini <mark> ile vurgula (Türkçe karakterlere duyarsız)
  function highlight(text, toks) {
    text = String(text || '');
    if (!toks || !toks.length) return esc(text);
    var n = '';
    for (var i = 0; i < text.length; i++) n += normChar(text[i]);
    var marks = new Array(text.length);
    toks.forEach(function (t) {
      if (!t) return;
      var from = 0, at;
      while ((at = n.indexOf(t, from)) > -1) { for (var k = at; k < at + t.length; k++) marks[k] = 1; from = at + t.length; }
    });
    var out = '', open = false;
    for (var j = 0; j < text.length; j++) {
      if (marks[j] && !open) { out += '<mark>'; open = true; }
      if (!marks[j] && open) { out += '</mark>'; open = false; }
      out += esc(text[j]);
    }
    return out + (open ? '</mark>' : '');
  }

  /* ---------- Renk aileleri ---------- */
  var FAMILIES = [
    { id: 'beyaz', name: 'Beyaz', sw: '#f6f4ef' },
    { id: 'bej', name: 'Krem & Bej', sw: '#dbc8a8' },
    { id: 'gri', name: 'Gri & Antrasit', sw: '#86888a' },
    { id: 'siyah', name: 'Siyah', sw: '#1f1d1c' },
    { id: 'krom', name: 'Krom', sw: 'linear-gradient(135deg,#eef0f2,#a9afb5 55%,#e4e7ea)' },
    { id: 'nikel', name: 'Nikel & Çelik', sw: 'linear-gradient(135deg,#d8cfc2,#a49886)' },
    { id: 'altin', name: 'Altın', sw: 'linear-gradient(135deg,#f0dc9a,#c49a3c)' },
    { id: 'bakir', name: 'Bakır', sw: 'linear-gradient(135deg,#e3b39c,#a8664b)' },
    { id: 'ahsap', name: 'Ahşap & Kahve', sw: 'linear-gradient(135deg,#c79a6a,#7a5234)' },
    { id: 'renkli', name: 'Renkli', sw: 'conic-gradient(#c9563a,#e1b85f,#4f8a6a,#2f4f8f,#c9563a)' }
  ];
  var famMap = {};
  FAMILIES.forEach(function (f) { famMap[f.id] = f; });
  function familyOf(name) {
    var n = norm(String(name || '').split(' - ')[0]);
    if (/mese|ceviz|wenge|oak|ahsap|kahve/.test(n)) return 'ahsap';
    if (/mavi|yesil|kirmizi|turuncu|lacivert|terra|sari|cotto|safir|zumrut|kizil|yosun|pembe|bordo/.test(n)) return 'renkli';
    if (/altin|gold|dore/.test(n)) return 'altin';
    if (/bakir|rose|copper/.test(n)) return 'bakir';
    if (/nikel|celik|fircalanmis krom|inox/.test(n)) return 'nikel';
    if (/gumus gri/.test(n)) return 'gri';
    if (/krom|chrome|^gumus/.test(n)) return 'krom';
    if (/siyah|black/.test(n)) return 'siyah';
    if (/beyaz|white/.test(n)) return 'beyaz';
    if (/fildisi|bej|beige|krem|vizon|kil|kum|taupe|grej|sahra/.test(n)) return 'bej';
    if (/gri|grey|gray|antrasit|grafit|bazalt|fume|neolith|kul|inci|stone|kaya|tas/.test(n)) return 'gri';
    return null;
  }

  /* ---------- Veri dizinleri ---------- */
  var catMap = {}, prodMap = {}, catCounts = {}, subCounts = {}, seriesMap = {}, seriesList = [];
  D.categories.forEach(function (c) {
    c.name = dec(c.name); c.desc = dec(c.desc);
    (c.subs || []).forEach(function (s) { s.name = dec(s.name); s.types = (s.types || []).map(dec); });
    catMap[c.id] = c;
  });
  D.products.forEach(function (p) {
    ['name', 'series', 'desc', 'size', 'type', 'subName'].forEach(function (k) { if (p[k]) p[k] = dec(p[k]); });
    p.features = (p.features || []).map(dec);
    p.specs = (p.specs || []).map(function (r) { return [dec(r[0]), dec(r[1])]; });
    if (!p.colors) p.colors = [];
    p.fams = [];
    p.colors.forEach(function (c) {
      if (!c.img) c.img = [];
      c.name = String(dec(c.name) || '').replace(/(^|[\s\-\/(])([a-zçğıöşü])/g, function (m, a, b) { return a + b.toLocaleUpperCase('tr'); });
      c.fam = familyOf(c.name);
      if (c.fam && p.fams.indexOf(c.fam) < 0) p.fams.push(c.fam);
    });
    prodMap[p.id] = p;
    catCounts[p.cat] = (catCounts[p.cat] || 0) + 1;
    if (p.sub) { var k = p.cat + '/' + p.sub; subCounts[k] = (subCounts[k] || 0) + 1; }
    // Seriler (ör. "Istanbul" ve "İstanbul" aynı seri sayılır)
    p.seriesSlug = slug(p.series || '');
    if (p.seriesSlug) {
      var s = seriesMap[p.seriesSlug];
      if (!s) { s = seriesMap[p.seriesSlug] = { slug: p.seriesSlug, names: {}, items: [] }; seriesList.push(s); }
      s.names[p.series] = (s.names[p.series] || 0) + 1;
      s.items.push(p);
    }
  });
  seriesList.forEach(function (s) {
    s.name = Object.keys(s.names).sort(function (a, b) { return s.names[b] - s.names[a]; })[0];
    s.count = s.items.length;
  });
  seriesList.sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name, 'tr'); });

  function cat(id) { return catMap[id] || null; }
  function product(id) { return prodMap[id] || null; }
  function catCount(id) { return catCounts[id] || 0; }
  function subCount(c, s) { return subCounts[c + '/' + s] || 0; }
  function series(sl) { return seriesMap[sl] || null; }

  var subsCache = {};
  function subsOf(catId) {
    if (subsCache[catId]) return subsCache[catId];
    var c = cat(catId), out = [], seen = {};
    if (c && Array.isArray(c.subs)) {
      c.subs.forEach(function (s) {
        var n = subCount(catId, s.id);
        if (n && !seen[s.id]) { seen[s.id] = 1; out.push({ id: s.id, name: s.name, count: n, img: s.img, types: s.types || [] }); }
      });
    }
    D.products.forEach(function (p) {
      if (p.cat === catId && p.sub && !seen[p.sub]) {
        seen[p.sub] = 1;
        out.push({ id: p.sub, name: p.subName || (p.sub.charAt(0).toLocaleUpperCase('tr') + p.sub.slice(1).replace(/-/g, ' ')), count: subCount(catId, p.sub), types: [] });
      }
    });
    subsCache[catId] = out;
    return out;
  }
  function sub(catId, subId) {
    if (!subId) return null;
    var list = subsOf(catId);
    for (var i = 0; i < list.length; i++) if (list[i].id === subId) return list[i];
    return null;
  }
  function typesOf(catId, subId) {
    var counts = {}, order = [], s = sub(catId, subId);
    D.products.forEach(function (p) {
      if (p.cat === catId && p.sub === subId && p.type) {
        if (!counts[p.type]) { counts[p.type] = 0; order.push(p.type); }
        counts[p.type]++;
      }
    });
    var names = (s && s.types && s.types.length) ? s.types.filter(function (t) { return counts[t]; }) : order;
    order.forEach(function (t) { if (names.indexOf(t) === -1) names.push(t); });
    return names.map(function (t) { return { name: t, slug: slug(t), count: counts[t] }; });
  }

  function color(p, ci) { return (p.colors && (p.colors[ci] || p.colors[0])) || null; }
  function isCover(c, idx) { return !!(c && c.cover && c.cover.indexOf(idx) > -1); }
  function splitName(p) {
    var s = p.series || '', n = p.name || '';
    if (s && n.indexOf(s + ' ') === 0) return [s, n.slice(s.length + 1)];
    return [n, ''];
  }
  // Ad parçaları: seri + tür + (niteleyici)
  function nameParts(p) {
    var nm = splitName(p), main = nm[0], rest = nm[1], q = '';
    var re = /\s*\(([^()]+)\)\s*$/;
    var m = (rest || main).match(re);
    if (m) {
      q = m[1];
      if (rest) rest = rest.replace(re, ''); else main = main.replace(re, '');
    }
    return { main: main, rest: rest, q: q };
  }
  function url(p, ci) { return 'urun.html?id=' + encodeURIComponent(p.id) + (ci ? '&renk=' + ci : ''); }
  function contactUrl(p, ci) { return 'iletisim.html?urun=' + encodeURIComponent(p.id) + '&renk=' + (ci || 0) + '#form'; }
  function catUrl(c, s, t) { return 'urunler.html' + (c ? '#' + c + (s ? '/' + s + (t ? '/' + t : '') : '') : ''); }
  function seriesUrl(sl) { return 'urunler.html?seri=' + encodeURIComponent(sl); }
  function firstColorIn(p, fams) {
    if (!fams || !fams.length) return 0;
    for (var i = 0; i < p.colors.length; i++) if (fams.indexOf(p.colors[i].fam) > -1) return i;
    return 0;
  }

  /* İlham galerisi (veri: HTC_DATA.gallery) — numaralar galerideki sıraya göre */
  var galleryCache = null;
  function galleryItems() {
    if (galleryCache) return galleryCache;
    var n = 0;
    galleryCache = (D.gallery || []).map(function (g) {
      var p = g && product(g.id);
      if (!p || !g.img) return null;
      var ci = g.renk >= 0 && g.renk < p.colors.length ? g.renk : 0;
      return { n: ++n, src: g.img, w: g.w || 4, h: g.h || 3, p: p, ci: ci, cat: cat(g.cat) ? g.cat : p.cat };
    }).filter(Boolean);
    return galleryCache;
  }
  function galleryFor(pid) { return galleryItems().filter(function (g) { return g.p.id === pid; }); }
  // Bir rengin ortam fotoğrafları (karolarda döşeme önizlemesi ve karo yüzeyi hariç)
  function ambientOf(p, ci) {
    var c = color(p, ci), out = [];
    if (!c) return out;
    (c.cover || []).forEach(function (i) {
      var src = c.img[i];
      if (!src || out.indexOf(src) > -1) return;
      if (p.tile && (i === 0 || /-(doseme|karo)\.jpg$/i.test(src))) return;
      out.push(src);
    });
    return out;
  }
  // Ürünün beyaz zeminli (stüdyo) görseli — önce seçili renk
  function studioThumb(p, ci) {
    var order = [ci || 0];
    for (var k = 0; k < p.colors.length; k++) if (k !== ci) order.push(k);
    for (var o = 0; o < order.length; o++) {
      var c = p.colors[order[o]];
      if (!c) continue;
      for (var i = 0; i < c.img.length; i++) if (!isCover(c, i)) return { src: c.img[i], cover: false };
    }
    var c0 = color(p, ci);
    return { src: c0 && c0.img[0], cover: true };
  }

  /* Temsilî küçük görseller */
  var thumbCache = {};
  function pickThumb(list) {
    var first = null, fallback = null;
    for (var i = 0; i < list.length; i++) {
      var p = list[i], c = p.colors[0];
      if (!c || !c.img[0]) continue;
      if (p.featured) return { src: c.img[0], cover: isCover(c, 0) };
      if (!isCover(c, 0)) { if (!first) first = { src: c.img[0], cover: false }; }
      else if (!fallback) fallback = { src: c.img[0], cover: true };
    }
    return first || fallback;
  }
  function pickStudio(list) {
    // Stüdyo çekimi (beyaz zemin) olan, mümkünse öne çıkan ürün
    var best = null;
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      for (var ci = 0; ci < p.colors.length; ci++) {
        var c = p.colors[ci];
        if (c.img[0] && !isCover(c, 0)) {
          if (p.featured) return { p: p, ci: ci };
          if (!best) best = { p: p, ci: ci };
          break;
        }
      }
    }
    return best || (list[0] ? { p: list[0], ci: 0 } : null);
  }
  function catThumb(catId) {
    if (thumbCache[catId]) return thumbCache[catId];
    var t = pickThumb(D.products.filter(function (p) { return p.cat === catId; }));
    if (!t) { var c = cat(catId); t = { src: c && c.cover, cover: true }; }
    return (thumbCache[catId] = t);
  }
  var coverImg = null;
  function isCoverSrc(src) {
    if (!coverImg) {
      coverImg = {};
      D.products.forEach(function (p) { p.colors.forEach(function (c) { (c.cover || []).forEach(function (i) { if (c.img[i]) coverImg[c.img[i]] = 1; }); }); });
    }
    return !!coverImg[src];
  }
  function subThumb(catId, subId) {
    var k = catId + '/' + subId;
    if (thumbCache[k]) return thumbCache[k];
    var s = sub(catId, subId), t;
    if (s && s.img) t = { src: s.img, cover: isCoverSrc(s.img) };
    else t = pickThumb(D.products.filter(function (p) { return p.cat === catId && p.sub === subId; })) || catThumb(catId);
    return (thumbCache[k] = t);
  }
  function thumbHTML(t, cls, deferred) {
    if (!t || !t.src) return '<span class="' + cls + '"></span>';
    return '<span class="' + cls + (t.cover ? ' is-cover' : '') + '"><img ' + (deferred ? 'data-src' : 'src') + '="' + esc(t.src) + '" alt="" loading="lazy" decoding="async" width="120" height="120"></span>';
  }
  function hydrate(root) {
    if (!root) return;
    var imgs = root.querySelectorAll('img[data-src]');
    for (var i = 0; i < imgs.length; i++) { imgs[i].src = imgs[i].getAttribute('data-src'); imgs[i].removeAttribute('data-src'); }
  }

  /* ---------- Arama ---------- */
  function hay(p) {
    if (p.__h) return p.__h;
    var c = cat(p.cat), s = sub(p.cat, p.sub);
    var parts = [p.name, p.series, p.type, p.size, c && c.name, s && s.name];
    p.colors.forEach(function (col) { parts.push(col.name, col.code); });
    p.__h = norm(parts.join(' '));
    p.__hc = p.__h.replace(/[\s\-.\/]/g, '');
    return p.__h;
  }
  function tokens(q) { return norm(q).split(' ').filter(Boolean); }
  function matches(p, q) {
    var t = Array.isArray(q) ? q : tokens(q);
    if (!t.length) return true;
    var h = hay(p);
    for (var i = 0; i < t.length; i++) {
      if (h.indexOf(t[i]) === -1 && p.__hc.indexOf(t[i].replace(/[\-.\/]/g, '')) === -1) return false;
    }
    return true;
  }
  // Sonuçları alaka sırasına koy: adın başında / adında geçenler önce
  function searchAll(q) {
    var t = tokens(q);
    if (!t.length) return D.products.slice();
    var res = D.products.filter(function (p) { return matches(p, t); });
    var nq = t.join(' ');
    var score = function (p) {
      var n = norm(p.name), s = 0;
      if (n.indexOf(nq) === 0) s += 6; else if (n.indexOf(nq) > -1) s += 4;
      if (norm(p.series) === nq) s += 3;
      t.forEach(function (x) { if (n.indexOf(x) > -1) s += 1; });
      if (p.featured) s += 1;
      return s;
    };
    res.forEach(function (p, i) { p.__s = score(p); p.__i = i; });
    res.sort(function (a, b) { return b.__s - a.__s || a.__i - b.__i; });
    return res;
  }
  // Kategori / alt kategori / tür / seri eşleşmeleri
  function searchGroups(q) {
    var nq = tokens(q).join(' '), out = [];
    if (!nq) return out;
    D.categories.forEach(function (c) {
      if (norm(c.name).indexOf(nq) > -1) out.push({ href: catUrl(c.id), label: c.name, path: 'Kategori', n: catCount(c.id) });
      subsOf(c.id).forEach(function (s) {
        if (norm(s.name).indexOf(nq) > -1) out.push({ href: catUrl(c.id, s.id), label: s.name, path: c.name, n: s.count });
        typesOf(c.id, s.id).forEach(function (t) {
          if (norm(t.name).indexOf(nq) > -1 && norm(t.name) !== norm(s.name)) out.push({ href: catUrl(c.id, s.id, t.slug), label: t.name, path: c.name + ' › ' + s.name, n: t.count });
        });
      });
    });
    seriesList.forEach(function (s) {
      if (s.count > 1 && norm(s.name).indexOf(nq) === 0) out.push({ href: seriesUrl(s.slug), label: s.name + ' serisi', path: 'Seri', n: s.count });
    });
    return out;
  }

  /* Ortak arama kutusu (ana sayfa girişi ve üst bölüm aynı bileşeni kullanır) */
  var sbId = 0;
  function SearchBox(input, list, opts) {
    opts = opts || {};
    var id = 'sb' + (++sbId), active = -1, items = [], deb;
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', id + '-list');
    list.id = id + '-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Arama sonuçları');

    function setActive(i) {
      items.forEach(function (el, k) { el.classList.toggle('is-active', k === i); el.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      active = i;
      if (i > -1 && items[i]) {
        input.setAttribute('aria-activedescendant', items[i].id);
        var r = items[i].getBoundingClientRect(), lr = list.getBoundingClientRect();
        if (r.bottom > lr.bottom) list.scrollTop += r.bottom - lr.bottom + 8;
        if (r.top < lr.top) list.scrollTop -= lr.top - r.top + 8;
      } else input.removeAttribute('aria-activedescendant');
    }
    function open(on) {
      list.hidden = !on;
      input.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (opts.onToggle) opts.onToggle(on);
    }
    function render() {
      var q = input.value.trim();
      if (!q) {
        if (opts.emptyHTML) { list.innerHTML = opts.emptyHTML(); items = []; active = -1; open(true); }
        else { list.innerHTML = ''; items = []; open(false); }
        return;
      }
      var t = tokens(q), groups = searchGroups(q).slice(0, 4), res = searchAll(q), html = '', n = 0;
      var opt = function (inner, href, cls) { return '<a class="sopt ' + (cls || '') + '" role="option" id="' + id + '-o' + (n++) + '" href="' + href + '" aria-selected="false" tabindex="-1">' + inner + '</a>'; };
      if (groups.length) {
        html += '<p class="sgroup">Kategoriler ve seriler</p>' + groups.map(function (g) {
          return opt('<span class="sopt__ico">' + I.grid + '</span><span class="sopt__txt"><strong>' + highlight(g.label, t) + '</strong><small>' + esc(g.path) + '</small></span><span class="sopt__n">' + fmt(g.n) + '</span>', g.href, 'sopt--cat');
        }).join('');
      }
      if (res.length) {
        html += '<p class="sgroup">Ürünler <span>' + fmt(res.length) + '</span></p>' + res.slice(0, opts.max || 6).map(function (p) {
          var c = p.colors[0] || { img: [] }, k = cat(p.cat), s = sub(p.cat, p.sub);
          return opt(thumbHTML({ src: c.img[0], cover: isCover(c, 0) }, 'sopt__img') +
            '<span class="sopt__txt"><strong>' + highlight(p.name, t) + '</strong><small>' + esc((k ? k.name : '') + (s ? ' › ' + s.name : '')) + ' · ' + p.colors.length + ' renk</small></span>' + I.arrow, url(p, 0));
        }).join('');
        html += opt('<span class="sopt__all">Tüm sonuçları gör <b>(' + fmt(res.length) + ')</b>' + I.arrow + '</span>', 'urunler.html?q=' + encodeURIComponent(q), 'sopt--all');
      }
      if (!html) html = '<p class="sempty">“' + esc(q) + '” ile eşleşen ürün bulunamadı. Farklı bir kelime deneyin ya da <a href="urunler.html">tüm ürünlere</a> göz atın.</p>';
      list.innerHTML = html;
      items = Array.prototype.slice.call(list.querySelectorAll('[role="option"]'));
      active = -1;
      list.scrollTop = 0;
      open(true);
    }
    input.addEventListener('input', function () { clearTimeout(deb); deb = setTimeout(render, 90); });
    input.addEventListener('focus', function () { if (input.value.trim() || opts.emptyHTML) render(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) render(); setActive(Math.min(items.length - 1, active + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(-1, active - 1)); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (active > -1 && items[active]) { location.href = items[active].getAttribute('href'); return; }
        var q = input.value.trim();
        location.href = q ? 'urunler.html?q=' + encodeURIComponent(q) : 'urunler.html';
      } else if (e.key === 'Escape') {
        if (!list.hidden && !opts.keepOpen) { e.stopPropagation(); open(false); setActive(-1); }
      }
    });
    list.addEventListener('mousemove', function (e) {
      var o = e.target.closest('[role="option"]');
      if (o) { var i = items.indexOf(o); if (i !== active) setActive(i); }
    });
    if (!opts.keepOpen) {
      doc.addEventListener('click', function (e) { if (!list.hidden && !list.contains(e.target) && e.target !== input && !(opts.root && opts.root.contains(e.target))) open(false); });
    }
    return { render: render, open: open, input: input };
  }

  /* ---------- Son bakılan ürünler (tarayıcıda saklanır) ---------- */
  var RKEY = 'htc-son-bakilanlar';
  var recent = {
    get: function () {
      try { var a = JSON.parse(localStorage.getItem(RKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
    },
    add: function (id, ci) {
      try {
        var a = recent.get().filter(function (x) { return x && x.id !== id; });
        a.unshift({ id: id, ci: ci || 0 });
        localStorage.setItem(RKEY, JSON.stringify(a.slice(0, 9)));
      } catch (e) { /* depolama kapalı olabilir */ }
    },
    list: function (exceptId) {
      return recent.get().filter(function (x) { return x && x.id !== exceptId && product(x.id); })
        .map(function (x) { var p = product(x.id); return { p: p, ci: x.ci < p.colors.length ? x.ci : 0 }; }).slice(0, 8);
    }
  };

  /* ---------- Kart bileşenleri ---------- */
  function dotsHTML(p, max) {
    max = max || 5;
    var cs = p.colors, out = '<span class="dots" aria-hidden="true">';
    for (var i = 0; i < Math.min(cs.length, max); i++) out += '<span class="dot" style="--c:' + esc(cs[i].hex || '#ccc') + '" title="' + esc(cs[i].name) + '"></span>';
    if (cs.length > max) out += '<span class="dots__more">+' + (cs.length - max) + '</span>';
    return out + '</span>';
  }

  function card(p, o) {
    o = o || {};
    var ci = o.ci || 0, c = color(p, ci) || { img: [] };
    var src = c.img[0], cov = isCover(c, 0);
    var hov = c.hover && c.hover !== src ? c.hover : '';
    var k = cat(p.cat), s = sub(p.cat, p.sub);
    var nm = nameParts(p), h = o.h || 'h3';
    var n = p.colors.length;
    return '<a class="pcard' + (o.cls ? ' ' + o.cls : '') + '" href="' + url(p, ci) + '">' +
      '<span class="pcard__media">' +
        (p.badge ? '<span class="pcard__badge">' + esc(p.badge) + '</span>' : '') +
        (src ? '<img class="pcard__main' + (cov ? ' is-cover' : '') + '" src="' + esc(src) + '" alt="' + esc(p.name + (c.name ? ' — ' + c.name : '')) + '" loading="lazy" decoding="async" width="600" height="600">' : '') +
        (hov ? '<img class="pcard__hover" data-hover="' + esc(hov) + '" alt="" decoding="async" width="600" height="600">' : '') +
      '</span>' +
      '<span class="pcard__body">' +
        '<span class="pcard__cat" title="' + esc((k ? k.name : '') + (s ? ' › ' + s.name : '')) + '">' + (s ? '<span class="pcard__catname">' + esc(k ? k.name : '') + ' › </span>' + esc(s.name) : esc(k ? k.name : '')) + '</span>' +
        '<' + h + ' class="pcard__title"><span class="pcard__series">' + esc(nm.main) + '</span>' +
          (nm.rest ? '<span class="pcard__type">' + esc(nm.rest) + '</span>' : '') +
          (nm.q ? '<span class="pcard__q">' + esc(nm.q) + '</span>' : '') + '</' + h + '>' +
        (p.size ? '<span class="pcard__size">' + esc(p.size) + (p.sizes && p.sizes.length > 1 ? ' · ' + p.sizes.length + ' ölçü' : '') + '</span>' : '') +
        '<span class="pcard__foot">' + (n ? (o.showColor && c.name
            ? '<span class="dots" aria-hidden="true"><span class="dot" style="--c:' + esc(c.hex || '#ccc') + '"></span></span><span class="pcard__ncol">' + esc(c.name) + (n > 1 ? ' <small>+' + (n - 1) + '</small>' : '') + '</span>'
            : dotsHTML(p) + '<span class="pcard__ncol">' + n + ' renk</span>') : '') +
          '<span class="pcard__cta"><span>İncele</span>' + I.arrow + '</span></span>' +
      '</span></a>';
  }

  // Küçük yatay kart (son bakılanlar, kombinler vb.)
  function miniCard(p, ci) {
    var c = color(p, ci) || { img: [] }, k = cat(p.cat), s = sub(p.cat, p.sub);
    return '<a class="mini" href="' + url(p, ci) + '">' + thumbHTML({ src: c.img[0], cover: isCover(c, 0) }, 'mini__img') +
      '<span class="mini__txt"><strong>' + esc(p.name) + '</strong><small>' + esc(s ? s.name : (k ? k.name : '')) + (c.name ? ' · ' + esc(c.name) : '') + '</small></span></a>';
  }

  /* ---------- Logo ---------- */
  function logoSVG() {
    return '<svg class="logo__mark" viewBox="0 0 40 44" aria-hidden="true" focusable="false">' +
      '<path class="lm-line" d="M7 41V20.5a13 13 0 0 1 26 0V41"/><path class="lm-line" d="M3 41h34"/>' +
      '<circle class="lm-sun" cx="20" cy="21" r="5"/><path class="lm-wave" d="M12.5 32.5c2.5-1.7 5-1.7 7.5 0s5 1.7 7.5 0"/></svg>';
  }
  function logoHTML(cls) {
    return '<a class="logo' + (cls ? ' ' + cls : '') + '" href="index.html" aria-label="HTC Concept — ana sayfa">' + logoSVG() +
      '<span class="logo__text"><span class="logo__name">HTC <em>Concept</em></span><span class="logo__tag">Banyo &amp; Seramik · Mersin</span></span></a>';
  }

  /* ---------- Üst bölüm ---------- */
  var page = doc.body.getAttribute('data-page') || '';
  var NAV = [
    ['index.html', 'Ana Sayfa', 'home'],
    ['urunler.html', 'Ürünler', 'urunler'],
    ['ilham.html', 'İlham', 'ilham'],
    ['hakkimizda.html', 'Hakkımızda', 'hakkimizda'],
    ['iletisim.html', 'İletişim', 'iletisim']
  ];
  function isCur(key) { return key === page || (key === 'urunler' && page === 'urun'); }
  function cur(key) { return isCur(key) ? ' aria-current="page"' : ''; }

  function megaCatHTML(c, subs) {
    return '<div class="mega"><div class="wrap mega__in">' +
      '<a class="mega__feat" href="' + catUrl(c.id) + '">' +
        '<span class="mega__img"><img data-src="' + esc(c.cover) + '" alt="" decoding="async" width="600" height="375"></span>' +
        '<span class="mega__ftxt"><strong>' + esc(c.name) + '</strong>' +
        (c.desc ? '<span class="mega__desc">' + esc(c.desc) + '</span>' : '') +
        '<span class="mega__all">Tümünü gör <b>' + fmt(catCount(c.id)) + ' ürün</b>' + I.arrow + '</span></span></a>' +
      '<div class="mega__subs"><p class="mega__label">' + esc(c.name) + ' · alt kategoriler</p><ul>' +
        subs.map(function (s) {
          return '<li><a href="' + catUrl(c.id, s.id) + '">' + thumbHTML(subThumb(c.id, s.id), 'cthumb', true) +
            '<span class="mega__sname">' + esc(s.name) + '</span><small>' + fmt(s.count) + '</small></a></li>';
        }).join('') +
      '</ul></div></div></div>';
  }

  function megaAllHTML() {
    return '<div class="mega mega--all"><div class="wrap"><div class="mega__cols">' +
      D.categories.map(function (c) {
        var subs = subsOf(c.id);
        return '<div class="mega__col"><a class="mega__cat" href="' + catUrl(c.id) + '">' + esc(c.name) + ' <small>' + fmt(catCount(c.id)) + '</small></a>' +
          (subs.length ? '<ul>' + subs.map(function (s) { return '<li><a href="' + catUrl(c.id, s.id) + '">' + esc(s.name) + '</a></li>'; }).join('') + '</ul>' : '') +
          '</div>';
      }).join('') +
      '</div><a class="mega__allbar" href="urunler.html">Tüm ürünleri gör (' + fmt(D.products.length) + ')' + I.arrow + '</a></div></div>';
  }

  function stripHTML() {
    var items = D.categories.map(function (c) {
      var subs = subsOf(c.id);
      return '<li class="catstrip__item' + (subs.length ? ' has-mega' : '') + '">' +
        '<a class="catstrip__link" href="' + catUrl(c.id) + '" data-cat-link="' + esc(c.id) + '">' + esc(c.name) + '</a>' +
        (subs.length ? '<button class="catstrip__tog" type="button" aria-expanded="false" aria-label="' + esc(c.name) + ' alt kategorileri">' + I.down + '</button>' + megaCatHTML(c, subs) : '') +
        '</li>';
    }).join('');
    return '<nav class="catstrip" id="catstrip" aria-label="Ürün kategorileri"><ul class="wrap catstrip__list">' + items + '</ul></nav>';
  }

  function headerHTML() {
    var navLis = NAV.map(function (n) {
      if (n[2] === 'urunler') {
        return '<li class="has-mega"><a href="' + n[0] + '"' + cur(n[2]) + '>' + n[1] + '</a>' +
          '<button class="catstrip__tog" type="button" aria-expanded="false" aria-label="Tüm ürün kategorileri">' + I.down + '</button>' + megaAllHTML() + '</li>';
      }
      return '<li><a href="' + n[0] + '"' + cur(n[2]) + '>' + n[1] + '</a></li>';
    }).join('');
    return '<a class="skip" href="#main">İçeriğe geç</a>' +
      '<header class="hdr" id="hdr"><div class="wrap hdr__row">' +
        logoHTML('hdr__logo') +
        '<nav class="hdr__nav" aria-label="Ana menü"><ul>' + navLis + '</ul></nav>' +
        '<div class="hdr__tools">' +
          '<button class="hdr__search" type="button" data-open-search aria-label="Ürün ara">' + I.search + '<span>Ürün, seri veya kod ara</span><kbd>/</kbd></button>' +
          '<a class="hdr__phone" href="' + SITE.tel + '" aria-label="Ara: ' + SITE.phone + '">' + I.phone + '<span>' + SITE.phone + '</span></a>' +
          '<button class="iconbtn hdr__burger" type="button" data-open-menu aria-label="Menüyü aç" aria-controls="mmenu" aria-expanded="false">' + I.menu + '</button>' +
        '</div>' +
      '</div></header>' +
      stripHTML() + mmenuHTML() + spanelHTML();
  }

  function mmenuHTML() {
    var nav = NAV.map(function (n, i) {
      return '<li><a href="' + n[0] + '"' + cur(n[2]) + '><small>' + pad(i + 1) + '</small>' + n[1] + '</a></li>';
    }).join('');
    var cats = D.categories.map(function (c) {
      var subs = subsOf(c.id), th = thumbHTML(catThumb(c.id), 'cthumb', true);
      var txt = '<span class="mcat__txt">' + esc(c.name) + '<small>' + fmt(catCount(c.id)) + ' ürün' + (subs.length ? ' · ' + subs.length + ' alt kategori' : '') + '</small></span>';
      if (!subs.length) return '<li><a class="mcat" href="' + catUrl(c.id) + '">' + th + txt + I.arrow + '</a></li>';
      return '<li><details class="mcat-d"><summary class="mcat">' + th + txt + '<span class="mcat__plus" aria-hidden="true"></span></summary>' +
        '<ul class="mcat__subs"><li><a href="' + catUrl(c.id) + '"><b>Tüm ' + esc(c.name) + '</b><small>' + fmt(catCount(c.id)) + '</small></a></li>' +
        subs.map(function (s) { return '<li><a href="' + catUrl(c.id, s.id) + '">' + esc(s.name) + '<small>' + fmt(s.count) + '</small></a></li>'; }).join('') +
        '</ul></details></li>';
    }).join('');
    return '<div class="mmenu" id="mmenu" role="dialog" aria-modal="true" aria-label="Site menüsü" hidden>' +
      '<div class="wrap mmenu__bar">' + logoHTML() + '<button class="iconbtn" type="button" data-close-menu aria-label="Menüyü kapat">' + I.close + '</button></div>' +
      '<div class="mmenu__scroll"><div class="wrap">' +
        '<button class="mmenu__search" type="button" data-open-search>' + I.search + '<span>Ürün, seri, renk veya kod ara</span></button>' +
        '<p class="mmenu__label">Ürün kategorileri</p>' +
        '<ul class="mmenu__cats">' + cats + '</ul>' +
        '<a class="btn btn--ghost btn--block mmenu__all" href="urunler.html">' + I.grid + 'Tüm ürünler (' + fmt(D.products.length) + ')</a>' +
        '<nav aria-label="Mobil menü"><ul class="mmenu__nav">' + nav + '</ul></nav>' +
        '<div class="mmenu__contact">' +
          '<a class="btn btn--primary btn--block" href="' + SITE.tel + '">' + I.phone + 'Ara: ' + SITE.phone + '</a>' +
          '<p>' + I.pin + '<span>' + SITE.addr1 + ', ' + SITE.addr2 + '</span></p>' +
          '<p>' + I.clock + '<span>' + SITE.hours.map(function (h) { return h[0] + ' <span class="nw">' + h[1] + '</span>'; }).join(' · ') + '</span></p>' +
        '</div>' +
      '</div></div></div>';
  }

  function quickLinks() {
    // Popüler alt kategoriler / türler (veride varsa ve ürünü varsa)
    var want = [['vitrifiye', 'lavabolar', 'Çanak Lavabolar'], ['vitrifiye', 'klozetler', 'Asma Klozetler'], ['armatur', 'lavabo-bataryalari'],
      ['dus', 'bataryali-dus-sistemleri'], ['mobilya', 'lavabo-dolaplari'], ['karo', 'porselen-karolar'], ['yikanma', 'dus-tekneleri'], ['aksesuar', 'havluluklar']];
    var out = [];
    want.forEach(function (w) {
      var s = sub(w[0], w[1]);
      if (!s) return;
      if (w[2]) {
        var t = typesOf(w[0], w[1]).filter(function (x) { return x.name === w[2]; })[0];
        if (t) out.push({ href: catUrl(w[0], w[1], t.slug), label: t.name, n: t.count });
      } else out.push({ href: catUrl(w[0], w[1]), label: s.name, n: s.count });
    });
    return out;
  }

  function spanelHTML() {
    return '<div class="spanel" id="spanel" role="dialog" aria-modal="true" aria-label="Ürün arama" hidden>' +
      '<div class="spanel__scrim" data-close-search></div>' +
      '<div class="spanel__box"><div class="wrap">' +
        '<form class="spanel__form" action="urunler.html" method="get" role="search">' +
          '<label class="vh" for="spanel-q">Katalogda ara</label>' + I.search +
          '<input id="spanel-q" name="q" type="search" placeholder="Ürün, seri veya ürün kodu ara…" autocomplete="off" enterkeyhint="search">' +
          '<button class="iconbtn" type="button" data-close-search aria-label="Aramayı kapat">' + I.close + '</button>' +
        '</form>' +
        '<div class="sresults sresults--panel" id="spanel-out"></div>' +
      '</div></div></div>';
  }

  function searchEmptyHTML() {
    return '<p class="sgroup">Popüler aramalar</p><div class="schips">' +
      quickLinks().map(function (l) { return '<a href="' + l.href + '">' + esc(l.label) + ' <small>' + fmt(l.n) + '</small></a>'; }).join('') +
      '</div><p class="sgroup">Kategoriler</p><div class="schips">' +
      D.categories.map(function (c) { return '<a href="' + catUrl(c.id) + '">' + thumbHTML(catThumb(c.id), 'cthumb') + esc(c.name) + ' <small>' + fmt(catCount(c.id)) + '</small></a>'; }).join('') + '</div>';
  }

  function footerHTML() {
    var pages = NAV.map(function (n) { return '<li><a href="' + n[0] + '">' + n[1] + '</a></li>'; }).join('');
    var cats = D.categories.map(function (c) { return '<li><a href="' + catUrl(c.id) + '">' + esc(c.name) + '</a></li>'; }).join('');
    return '<footer class="ftr">' +
      '<div class="wrap ftr__sign">' +
        '<p class="ftr__kicker">HTC Concept <span>·</span> Mersin <span>·</span> 2005’ten beri</p>' +
        '<p class="ftr__line">Banyonuz için doğru parçaları <em>birlikte seçelim.</em></p>' +
        '<div class="ftr__cta">' +
          '<a class="btn btn--light" href="' + SITE.tel + '">' + I.phone + SITE.phone + '</a>' +
          '<a class="btn btn--outline-light" href="iletisim.html">Bilgi talep formu' + I.arrow + '</a>' +
        '</div>' +
      '</div>' +
      '<div class="wrap ftr__grid">' +
        '<div class="ftr__brand">' + logoHTML() +
          '<p class="ftr__about">2005’ten beri Mersin’de seramik karo, vitrifiye, armatür, duş &amp; küvet, banyo mobilyası ve aksesuar. Yetkili bayi; showroom’da ürünleri yakından görme, numune ve teknik bilgi.</p>' +
          '<a class="ftr__social" href="' + SITE.facebook + '">' + I.fb + 'Facebook</a>' +
        '</div>' +
        '<div><h2 class="ftr__h"><span>01</span>Sayfalar</h2><ul>' + pages + '</ul></div>' +
        '<div><h2 class="ftr__h"><span>02</span>Kategoriler</h2><ul>' + cats + '</ul></div>' +
        '<div><h2 class="ftr__h"><span>03</span>İletişim</h2><ul class="ftr__contact">' +
          '<li>' + I.pin + '<span>' + SITE.addr1 + '<br>' + SITE.addr2 + '</span></li>' +
          '<li>' + I.phone + '<a href="' + SITE.tel + '">' + SITE.phone + '</a></li>' +
          '<li>' + I.clock + '<span>' + SITE.hours.map(function (h) { return h[0] + ': <span class="nw">' + h[1] + '</span>'; }).join('<br>') + '</span></li>' +
          '<li>' + I.route + '<a href="' + SITE.maps + '" target="_blank" rel="noopener">Yol tarifi al</a></li>' +
        '</ul></div>' +
      '</div>' +
      '<div class="wrap"><div class="ftr__bottom">' +
        '<p><strong>Bu site dijital bir katalogdur; online satış yapılmaz.</strong> Görseller bilgilendirme amaçlıdır; renk ve dokular ekranda farklı görünebilir.</p>' +
        '<p>© ' + new Date().getFullYear() + ' HTC Concept · ' + SITE.web + '</p>' +
      '</div></div>' +
    '</footer>' +
    '<button class="totop" id="totop" type="button" aria-label="Sayfanın başına dön" hidden>' + I.up + '</button>';
  }

  function visitHTML(num) {
    return '<section class="visit" id="ziyaret" aria-labelledby="visit-title"><div class="wrap visit__grid">' +
      '<div>' +
        '<p class="shead__num">' + (num ? '<b>' + esc(num) + '</b>' : '') + 'Showroom</p>' +
        '<h2 class="visit__title" id="visit-title">Ürünleri <em>yerinde</em> görün.</h2>' +
        '<p class="visit__lead">Yüzeyleri, renkleri ve ölçüleri showroom’da birlikte inceleyelim. Belirli bir ürünü görmek istiyorsanız gelmeden önce aramanızı öneririz.</p>' +
      '</div>' +
      '<div>' +
        '<dl class="visit__info">' +
          '<div><dt>' + I.pin + 'Adres</dt><dd>' + SITE.addr1 + '<br>' + SITE.addr2 + '</dd></div>' +
          '<div><dt>' + I.clock + 'Çalışma saatleri</dt><dd>' + SITE.hours.map(function (h) { return h[0] + '<br><b>' + h[1] + '</b>'; }).join('<br>') + '</dd></div>' +
          '<div><dt>' + I.phone + 'Telefon</dt><dd><a class="visit__phone" href="' + SITE.tel + '">' + SITE.phone + '</a></dd></div>' +
        '</dl>' +
        '<div class="visit__actions">' +
          '<a class="btn btn--light" href="' + SITE.maps + '" target="_blank" rel="noopener">' + I.route + 'Yol tarifi al</a>' +
          '<a class="btn btn--outline-light" href="' + SITE.tel + '">' + I.phone + 'Hemen ara</a>' +
          '<a class="btn btn--outline-light" href="iletisim.html">Bilgi talep formu</a>' +
        '</div>' +
      '</div>' +
    '</div></section>';
  }

  /* ---------- Davranışlar ---------- */
  var lastFocus = null;
  function lock(on) { doc.body.classList.toggle('is-locked', !!on); }

  function openMenu() {
    var m = doc.getElementById('mmenu');
    lastFocus = doc.activeElement;
    hydrate(m);
    m.hidden = false; lock(true);
    doc.querySelectorAll('[data-open-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    var f = m.querySelector('[data-close-menu]'); if (f) f.focus();
  }
  function closeMenu(keepFocus) {
    var m = doc.getElementById('mmenu');
    if (!m || m.hidden) return;
    m.hidden = true; lock(false);
    doc.querySelectorAll('[data-open-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var sp, spIn, spBox;
  function openSearch(prefill) {
    closeMenu(true);
    sp = doc.getElementById('spanel'); spIn = doc.getElementById('spanel-q');
    if (!lastFocus || doc.getElementById('mmenu').contains(lastFocus)) lastFocus = doc.activeElement;
    sp.hidden = false; lock(true);
    if (typeof prefill === 'string') spIn.value = prefill;
    spBox.render();
    setTimeout(function () { spIn.focus(); if (!prefill) spIn.select(); }, 30);
  }
  function closeSearch() {
    if (!sp || sp.hidden) return;
    sp.hidden = true; lock(false);
    if (lastFocus && lastFocus.focus && doc.body.contains(lastFocus)) lastFocus.focus();
    lastFocus = null;
  }

  // Görünme animasyonu (IntersectionObserver yoksa içerik zaten görünür kalır)
  var io = null;
  function reveal(root) {
    var els = (root || doc).querySelectorAll('.reveal:not(.is-in)');
    if (!els.length) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -4% 0px' });
    }
    doc.documentElement.classList.add('rv');
    els.forEach(function (e) {
      // Zaten ekranda olanlar beklemeden görünür
      var r = e.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0 && !doc.documentElement.classList.contains('rv-ready')) e.classList.add('is-in');
      else io.observe(e);
    });
    doc.documentElement.classList.add('rv-ready');
  }

  function markCatLinks() {
    var h = decodeURIComponent((location.hash || '').slice(1)).split('/')[0];
    var onCatalog = page === 'urunler';
    doc.querySelectorAll('[data-cat-link]').forEach(function (a) {
      var id = a.getAttribute('data-cat-link');
      var on = onCatalog && id && id === h;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  function closeMegas(except) {
    doc.querySelectorAll('.has-mega.is-open').forEach(function (li) {
      if (li === except) return;
      li.classList.remove('is-open');
      var b = li.querySelector('.catstrip__tog'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = doc.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); }
      doc.body.removeChild(ta);
    });
  }

  var toastT;
  function toast(msg) {
    var t = doc.getElementById('toast');
    if (!t) { t = doc.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); doc.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2200);
  }

  function initHeader() {
    var hdr = doc.getElementById('hdr');

    // Kaydırınca üst bölümü inceltir, yukarı çık düğmesini gösterir
    var ticking = false, totop = doc.getElementById('totop');
    function onScroll() {
      ticking = false;
      var y = window.scrollY;
      hdr.classList.toggle('is-scrolled', y > 8);
      if (totop) totop.hidden = y < window.innerHeight * 1.4;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    if (totop) totop.addEventListener('click', function () {
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var skip = doc.querySelector('.hdr__logo'); if (skip) skip.focus({ preventScroll: true });
    });

    // Mega paneller
    doc.querySelectorAll('.has-mega').forEach(function (li) {
      li.addEventListener('mouseenter', function () { hydrate(li); li.classList.remove('is-closed'); });
      li.addEventListener('mouseleave', function () { li.classList.remove('is-closed'); if (li.classList.contains('is-open')) closeMegas(); });
      var b = li.querySelector('.catstrip__tog');
      if (b) b.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = !li.classList.contains('is-open');
        closeMegas(li);
        hydrate(li);
        li.classList.toggle('is-open', open);
        li.classList.remove('is-closed');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      var mega = li.querySelector('.mega');
      if (mega) mega.addEventListener('click', function (e) {
        if (e.target.closest('a')) { li.classList.add('is-closed'); closeMegas(); }
      });
    });
    doc.addEventListener('click', function (e) { if (!e.target.closest('.has-mega')) closeMegas(); });

    // Kart üzerine gelince ortam görseli (yalnızca gerektiğinde yüklenir)
    doc.addEventListener('mouseover', function (e) {
      var t = e.target.closest && e.target.closest('.pcard');
      if (!t) return;
      var h = t.querySelector('img[data-hover]');
      if (h) { h.src = h.getAttribute('data-hover'); h.removeAttribute('data-hover'); }
    });

    // Arama paneli: ortak arama bileşeni
    spBox = SearchBox(doc.getElementById('spanel-q'), doc.getElementById('spanel-out'), { max: 8, keepOpen: true, emptyHTML: searchEmptyHTML });

    doc.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open-menu],[data-close-menu],[data-open-search],[data-close-search]');
      if (!t) {
        var a = e.target.closest('#mmenu a');
        if (a) closeMenu(true);
        var s = e.target.closest('#spanel a');
        if (s) closeSearch();
        return;
      }
      if (t.hasAttribute('data-open-menu')) { e.preventDefault(); openMenu(); }
      else if (t.hasAttribute('data-close-menu')) { e.preventDefault(); closeMenu(); }
      else if (t.hasAttribute('data-open-search')) { e.preventDefault(); openSearch(); }
      else if (t.hasAttribute('data-close-search')) { e.preventDefault(); closeSearch(); }
    });
    doc.querySelector('.spanel__form').addEventListener('submit', function (e) { e.preventDefault(); });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeSearch(); closeMenu(); closeMegas(); }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((doc.activeElement || {}).tagName || '') && !doc.activeElement.isContentEditable) {
        e.preventDefault(); openSearch();
      }
      if (e.key === 'Tab') {
        var box = !doc.getElementById('spanel').hidden ? doc.getElementById('spanel') : (!doc.getElementById('mmenu').hidden ? doc.getElementById('mmenu') : null);
        if (!box) return;
        var f = Array.prototype.filter.call(box.querySelectorAll('a[href],button,input,summary,[tabindex]:not([tabindex="-1"])'), function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) closeMenu(true); });
    window.addEventListener('hashchange', markCatLinks);
    markCatLinks();
  }

  /* ---------- Kombinler ---------- */
  function moodProducts(m) {
    return (m.items || []).map(function (it) {
      var p = product(it[0]);
      return p ? { p: p, ci: it[1] >= 0 && it[1] < p.colors.length ? it[1] : 0 } : null;
    }).filter(Boolean);
  }
  // Tam dergi sayfası düzeni (ilham.html)
  function looksHTML() {
    return D.moods.map(function (m, i) {
      var items = moodProducts(m).map(function (x) {
        var c = color(x.p, x.ci), k = cat(x.p.cat), s = sub(x.p.cat, x.p.sub);
        return '<li><a href="' + url(x.p, x.ci) + '">' + thumbHTML({ src: c.img[0], cover: isCover(c, 0) }, 'thumb') +
          '<span><strong>' + esc(x.p.name) + '</strong><small>' + esc(s ? s.name : (k ? k.name : '')) + ' · ' + esc(c.name) + '</small></span>' + I.arrow + '</a></li>';
      }).join('');
      return '<article class="look' + (i % 2 ? ' look--rev' : '') + '" id="kombin-' + (i + 1) + '">' +
        '<figure class="look__media reveal"><img src="' + esc(m.image) + '" alt="' + esc(m.name) + ' görünümüne örnek bir banyo" loading="lazy" decoding="async" width="1200" height="600">' +
          '<figcaption><span>Kombin ' + pad(i + 1) + '</span>' + esc(m.name) + '</figcaption></figure>' +
        '<div class="look__body">' +
          '<p class="look__num"><b>' + pad(i + 1) + '</b>Kombin <span>/ ' + pad(D.moods.length) + '</span></p>' +
          '<h3 class="look__title">' + esc(m.name) + '</h3>' +
          '<p class="look__desc">' + esc(m.desc) + '</p>' +
          '<div class="palette" role="img" aria-label="Renk paleti">' + (m.palette || []).map(function (h) { return '<span style="--c:' + esc(h) + '"></span>'; }).join('') + '</div>' +
          '<h4 class="look__sub">Bu görünümdeki ürünler</h4>' +
          '<ul class="look__items">' + items + '</ul>' +
        '</div></article>';
    }).join('');
  }
  // Sıkı kart düzeni (ana sayfa)
  function moodCardsHTML() {
    return D.moods.map(function (m, i) {
      var items = moodProducts(m);
      return '<a class="kcard reveal" style="--d:' + i * 80 + 'ms" href="ilham.html#kombin-' + (i + 1) + '">' +
        '<span class="kcard__img"><img src="' + esc(m.image) + '" alt="" loading="lazy" decoding="async" width="1200" height="600"><span class="kcard__tag">Kombin ' + pad(i + 1) + '</span></span>' +
        '<span class="kcard__body">' +
          '<strong class="kcard__title">' + esc(m.name) + '</strong>' +
          '<span class="kcard__desc">' + esc(m.desc) + '</span>' +
          '<span class="palette" aria-hidden="true">' + (m.palette || []).map(function (h) { return '<span style="--c:' + esc(h) + '"></span>'; }).join('') + '</span>' +
          '<span class="kcard__items" aria-label="' + items.length + ' ürün">' + items.map(function (x) {
            var c = color(x.p, x.ci);
            return thumbHTML({ src: c.img[0], cover: isCover(c, 0) }, 'thumb');
          }).join('') + '</span>' +
          '<span class="kcard__cta">' + items.length + ' ürünlük kombini incele' + I.arrow + '</span>' +
        '</span></a>';
    }).join('');
  }

  /* ---------- Galeri ışık kutusu (ilham, ana sayfa, ürün sayfası "Mekânda") ----------
     items: [{ src, w?, h?, n, p (ürün), ci (renk), label? }] */
  var glb = null, glbItems = [], glbIdx = 0, glbLast = null, glbOpts = {}, glbSwiped = false;
  function glbBuild() {
    glb = doc.createElement('div');
    glb.className = 'glb';
    glb.hidden = true;
    glb.setAttribute('role', 'dialog');
    glb.setAttribute('aria-modal', 'true');
    glb.setAttribute('aria-label', 'Görsel galerisi');
    glb.innerHTML =
      '<div class="glb__stage">' +
        '<button class="glb__arrow glb__prev" type="button" aria-label="Önceki görsel">' + I.left + '</button>' +
        '<figure class="glb__fig"><img alt="" decoding="async"></figure>' +
        '<button class="glb__arrow glb__next" type="button" aria-label="Sonraki görsel">' + I.right + '</button>' +
      '</div>' +
      '<aside class="glb__card"></aside>' +
      '<button class="glb__close" type="button" aria-label="Galeriyi kapat">' + I.close + '<span>Kapat</span></button>';
    doc.body.appendChild(glb);
    glb.addEventListener('click', function (e) {
      if (glbSwiped) { glbSwiped = false; return; }
      if (e.target.closest('.glb__close')) glbClose();
      else if (e.target.closest('.glb__prev')) glbStep(-1);
      else if (e.target.closest('.glb__next')) glbStep(1);
      else if (e.target.classList.contains('glb__stage') || e.target.classList.contains('glb__fig')) glbClose();
    });
    glb.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); glbClose(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); glbStep(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); glbStep(-1); }
      else if (e.key === 'Tab') {
        var f = Array.prototype.filter.call(glb.querySelectorAll('a[href],button'), function (b) { return b.offsetParent !== null && !b.hidden; });
        if (!f.length) return;
        if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    var x0 = null, y0 = 0, stage = glb.querySelector('.glb__stage');
    stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    stage.addEventListener('pointerup', function (e) {
      if (x0 == null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { glbSwiped = true; glbStep(dx < 0 ? 1 : -1); setTimeout(function () { glbSwiped = false; }, 350); }
    });
  }
  function glbRender() {
    var it = glbItems[glbIdx], p = it.p, c = color(p, it.ci), k = cat(p.cat), s = sub(p.cat, p.sub);
    var img = glb.querySelector('.glb__fig img');
    img.classList.remove('is-in');
    img.onload = function () { img.classList.add('is-in'); };
    if (it.w && it.h) { img.setAttribute('width', it.w); img.setAttribute('height', it.h); }
    else { img.removeAttribute('width'); img.removeAttribute('height'); }
    img.src = it.src;
    if (img.complete) img.classList.add('is-in');
    img.alt = p.name + (c && c.name ? ' (' + c.name + ')' : '') + ' — ortam fotoğrafı';
    var many = glbItems.length > 1;
    glb.querySelectorAll('.glb__arrow').forEach(function (b) { b.hidden = !many; });
    var nm = nameParts(p);
    glb.querySelector('.glb__card').innerHTML =
      '<p class="glb__count"><span>' + esc(it.label || 'Görsel') + ' ' + pad(it.n) + '</span>' + (many ? '<b>' + (glbIdx + 1) + ' / ' + glbItems.length + '</b>' : '') + '</p>' +
      '<div class="glb__prod">' + thumbHTML(studioThumb(p, it.ci), 'glb__thumb') +
        '<div class="glb__ptxt"><p class="glb__path">' + esc((k ? k.name : '') + (s ? ' › ' + s.name : '')) + '</p>' +
          '<h2 class="glb__name">' + esc(nm.main) + (nm.rest ? ' <span>' + esc(nm.rest) + '</span>' : '') + '</h2>' +
          (nm.q ? '<p class="glb__q">' + esc(nm.q) + '</p>' : '') +
          (c ? '<p class="glb__color"><span class="glb__sw" style="--c:' + esc(c.hex || '#ccc') + '"></span>' + esc(c.name) + (c.code ? ' <small>' + esc(c.code) + '</small>' : '') + '</p>' : '') +
        '</div></div>' +
      '<dl class="glb__facts">' +
        (p.series ? '<div><dt>Seri</dt><dd>' + esc(p.series) + '</dd></div>' : '') +
        (p.size ? '<div><dt>Ölçü</dt><dd>' + esc(p.size) + '</dd></div>' : '') +
        '<div><dt>Renk / kaplama</dt><dd>' + p.colors.length + ' seçenek</dd></div>' +
      '</dl>' +
      '<p class="glb__note">Fotoğraf, ürünün bir banyo düzenindeki görünümüne örnektir.</p>' +
      '<div class="glb__actions">' +
        (glbOpts.hideProduct ? '' : '<a class="btn btn--primary" href="' + url(p, it.ci) + '">Ürünü incele' + I.arrow + '</a>') +
        '<a class="btn btn--ghost" href="' + contactUrl(p, it.ci) + '">Bu ürün için bilgi al</a>' +
      '</div>';
    // Komşu görselleri önceden yükle
    [1, -1].forEach(function (d) {
      var nx = glbItems[(glbIdx + d + glbItems.length) % glbItems.length];
      if (nx && nx !== it) { var pre = new Image(); pre.src = nx.src; }
    });
  }
  function glbStep(d) {
    if (glbItems.length < 2) return;
    glbIdx = (glbIdx + d + glbItems.length) % glbItems.length;
    glbRender();
    if (glbOpts.onChange) glbOpts.onChange(glbItems[glbIdx], glbIdx);
  }
  function glbOpen(items, idx, opts) {
    if (!items || !items.length) return;
    if (!glb) glbBuild();
    glbItems = items; glbIdx = Math.max(0, Math.min(items.length - 1, idx || 0)); glbOpts = opts || {};
    glbLast = doc.activeElement;
    glbRender();
    glb.hidden = false;
    lock(true);
    glb.querySelector('.glb__close').focus();
  }
  function glbClose() {
    if (!glb || glb.hidden) return;
    glb.hidden = true;
    lock(false);
    if (glbOpts.onClose) glbOpts.onClose(glbItems[glbIdx], glbIdx);
    else if (glbLast && glbLast.focus && doc.body.contains(glbLast)) glbLast.focus();
  }

  /* ---------- Dışa açılan API ---------- */
  window.HTC = {
    data: D, site: SITE, icons: I,
    esc: esc, norm: norm, slug: slug, pad: pad, fmt: fmt, highlight: highlight,
    cat: cat, sub: sub, subsOf: subsOf, typesOf: typesOf, catCount: catCount, subCount: subCount, product: product,
    series: series, seriesList: seriesList, families: FAMILIES, family: function (id) { return famMap[id] || null; }, firstColorIn: firstColorIn,
    color: color, isCover: isCover, splitName: splitName, url: url, contactUrl: contactUrl, catUrl: catUrl, seriesUrl: seriesUrl,
    card: card, miniCard: miniCard, dotsHTML: dotsHTML, thumbHTML: thumbHTML, catThumb: catThumb, subThumb: subThumb, pickStudio: pickStudio, hydrate: hydrate,
    tokens: tokens, matches: matches, searchAll: searchAll, SearchBox: SearchBox, quickLinks: quickLinks, searchEmptyHTML: searchEmptyHTML,
    recent: recent, reveal: reveal, visitHTML: visitHTML, closeMegas: closeMegas, markCatLinks: markCatLinks,
    copyText: copyText, toast: toast, openSearch: openSearch,
    nameParts: nameParts, galleryItems: galleryItems, galleryFor: galleryFor, ambientOf: ambientOf, studioThumb: studioThumb,
    looksHTML: looksHTML, moodCardsHTML: moodCardsHTML, lightbox: glbOpen, logoSVG: logoSVG
  };

  /* ---------- Yerleştirme ---------- */
  var hSlot = doc.getElementById('site-header');
  if (hSlot) hSlot.outerHTML = headerHTML();

  function onReady() {
    var fSlot = doc.getElementById('site-footer');
    if (fSlot) fSlot.outerHTML = footerHTML();
    doc.querySelectorAll('[data-render="visit"]').forEach(function (el) { el.outerHTML = visitHTML(el.getAttribute('data-num')); });
    initHeader();
    reveal();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', onReady); else onReady();
})();
