/* HTC Concept — iletişim: ürün ön doldurma, doğrulama, demo gönderim */
(function () {
  'use strict';
  var H = window.HTC, esc = H.esc;
  var $ = function (id) { return document.getElementById(id); };
  var form = $('infoform'), prefill = $('prefill');
  var fProduct = $('f-product'), fMessage = $('f-message');

  /* ---------- Ürün ön doldurma: iletisim.html?urun=<id>&renk=<i> ---------- */
  var sp = new URLSearchParams(location.search);
  var p = H.product(sp.get('urun') || '');
  if (p) {
    var ci = parseInt(sp.get('renk'), 10);
    if (!(ci >= 0 && ci < p.colors.length)) ci = 0;
    var c = H.color(p, ci), k = H.cat(p.cat), s = H.sub(p.cat, p.sub);
    var label = p.name + (c && c.name ? ' — ' + c.name : '') + (c && c.code ? ' (' + c.code + ')' : '');
    fProduct.value = label;
    fMessage.value = 'Merhaba, ' + p.name + ' (' + [c && c.name, c && c.code].filter(Boolean).join(', ') + ') hakkında bilgi almak istiyorum.';
    prefill.innerHTML = H.thumbHTML({ src: c.img[0], cover: H.isCover(c, 0) }, 'thumb') +
      '<div><small>Bilgi istenen ürün</small><strong>' + esc(p.name) + '</strong><span>' + esc([s ? s.name : (k ? k.name : ''), c.name, c.code].filter(Boolean).join(' · ')) + '</span>' +
      '<a class="prefill__link" href="' + H.url(p, ci) + '">Ürün sayfasına dön</a></div>' +
      '<button type="button" id="prefill-clear">Ürünü kaldır</button>';
    prefill.hidden = false;
    $('prefill-clear').addEventListener('click', function () {
      prefill.hidden = true;
      fProduct.value = '';
      if (/hakkında bilgi almak istiyorum\.$/.test(fMessage.value)) fMessage.value = '';
      fProduct.focus();
    });
  }

  /* ---------- Doğrulama ---------- */
  var rules = {
    name: function (v) { return v.trim().length >= 3; },
    phone: function (v) { return v.replace(/\D/g, '').length >= 10; },
    email: function (v) { return !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
    message: function (v) { return v.trim().length >= 5; },
    kvkk: function (v, el) { return el.checked; }
  };
  var labels = { name: 'Ad Soyad', phone: 'Telefon', email: 'E-posta', message: 'Mesaj', kvkk: 'KVKK onayı' };

  function check(name) {
    var el = form.elements[name];
    var ok = rules[name](el.value, el);
    var f = form.querySelector('[data-f="' + name + '"]');
    f.classList.toggle('is-invalid', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  Object.keys(rules).forEach(function (n) {
    var el = form.elements[n];
    el.addEventListener(n === 'kvkk' ? 'change' : 'blur', function () {
      if (el.value || n === 'kvkk' || form.classList.contains('was-submitted')) check(n);
    });
    el.addEventListener('input', function () {
      if (form.querySelector('[data-f="' + n + '"]').classList.contains('is-invalid')) check(n);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.classList.add('was-submitted');
    var bad = Object.keys(rules).filter(function (n) { return !check(n); });
    var sum = $('err-summary');
    if (bad.length) {
      sum.textContent = 'Lütfen şu alanları kontrol edin: ' + bad.map(function (n) { return labels[n]; }).join(', ') + '.';
      sum.hidden = false;
      form.elements[bad[0]].focus();
      return;
    }
    sum.hidden = true;
    // DEMO: Gerçek gönderim için burada bir sunucuya / form servisine istek atılmalı
    // (ör. fetch('/api/bilgi-talebi', { method: 'POST', body: new FormData(form) })).
    var name = form.elements.name.value.trim().split(/\s+/)[0];
    $('success-title').textContent = 'Teşekkürler ' + name + ', talebiniz alındı.';
    $('success-txt').textContent = 'Bilgi talebinizi aldık; ' + form.elements.phone.value.trim() + ' numarasından en kısa sürede size dönüş yapacağız.' +
      (fProduct.value ? ' İlgilendiğiniz ürün: ' + fProduct.value + '.' : '');
    $('formcard').hidden = true;
    var ok = $('success');
    ok.hidden = false;
    ok.focus();
  });

  $('again').addEventListener('click', function () {
    form.reset();
    form.classList.remove('was-submitted');
    form.querySelectorAll('.is-invalid').forEach(function (f) { f.classList.remove('is-invalid'); });
    prefill.hidden = true;
    $('success').hidden = true;
    $('formcard').hidden = false;
    form.elements.name.focus();
  });
})();
