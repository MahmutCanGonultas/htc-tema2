# HTC Concept — "Doğal" web sitesi

Sıcak, doğal, dergi tadında; ama önce **netlik**. Saf HTML + CSS + JavaScript (derleme adımı yok,
dış JavaScript kütüphanesi yok). Klasör **kendi kendine yeterlidir**: tüm sayfalar, görseller ve veriler
bu klasörün içindedir. Sayfalar hem doğrudan diskten (`file://`) hem de herhangi bir statik sunucudan çalışır.

## Bu sürümde neler yeni (3. sürüm)

- **İlham galerisi** (`ilham.html`): 44 ortam fotoğrafından oluşan dergi tarzı sütunlu yerleşim, numaralı altyazılar
  ("Görsel 07 — Ürün adı"), dergi dizini gibi kategori süzgeci (sayılarla), fotoğrafın üzerinde ürün adı ve
  "Ürünü incele →". Fotoğrafa tıklayınca tam ekran ışık kutusu: büyük görsel, yanda kâğıt tonlu ürün kartı
  (küçük görsel, ad, renk, kod), "Ürünü incele" ve "Bu ürün için bilgi al"; oklar, kaydırma, Esc, sayaç.
  Kombinler de bu sayfada. Ana menüde tek bir **İlham** öğesi.
- **Ana sayfa ritmi:** kâğıt / koyu / tam genişlik görsel / kum tonlu bantlar sırayla; koyu bantta asimetrik bir
  ilham yayılımı (bir büyük + yedi görsel, altyazılı) ve "Galeriyi aç (44)"; kısa bir sözle tam genişlik ortam fotoğrafı;
  kombinler kart düzeninde.
- **Popüler seriler:** öne çıkan seri kartı artık serinin ortam fotoğrafı ve serinin ürünlerinden üç küçük görselle;
  diğer kartlarda ürünler tonlu bir zeminde gölgeli "kaide" üzerinde.
- **Ürün sayfası:** **Mekânda** bandı — seçili rengin ortam fotoğrafları (karolarda döşeme önizlemesi hariç) ve
  galerideki fotoğraflar büyük, altyazılı; tam ekran ışık kutusuyla. Teknik bilgiler **basılı teknik föy** görünümünde
  (kod, renk, seri başlıkta; numaralı noktalı satırlar; renk/kod listesi; "Şekil 1" teknik çizim).
- **Katalog:** kart başlıklarında seri adı serif, ürün türü sans; uzun adlardaki niteleyiciler (ör. "Üç delikli")
  ayrı, küçük bir etiket olarak gösterilir ve taşmaz.
- **Alt bilgi:** büyük serif kapanış cümlesi, numaralı sütunlar, ince yazı.
- **Yayına hazır:** `404.html`, her sayfada `noindex` ve Open Graph etiketleri, göreli yollar.

### Önceki sürümlerden
- Tek satırlık sabit üst bölüm + hep görünür kategori şeridi (8 kategori, alt kategori panelleri).
- Ana sayfa araması (anında sonuç, klavye desteği) ve popüler alt kategorilere hızlı erişim; üst bölüm araması (`/`).
- Katalogda sabit filtre çubuğu: alt kategori · tür · renk/kaplama ailesi · seri · sıralama; etkin filtre çipleri;
  tüm seçimler adreste (paylaşılabilir, geri tuşu çalışır); "Daha fazla göster" (24'erli).
- Ürün sayfasında tam ekran galeri, kodu kopyala, Paylaş / WhatsApp, **Yazdır / Teknik föy** (tek sayfa A4),
  "Aynı seriden", "Son baktığınız ürünler", mobilde altta sabit "Bilgi al · Ara" çubuğu.

## Sayfalar

| Dosya | İçerik |
|---|---|
| `index.html` | Ana sayfa: giriş + arama, koleksiyonlar, öne çıkanlar, ilham yayılımı, popüler seriler, kombinler, nasıl çalışıyoruz, showroom |
| `urunler.html` | Katalog: kategori → alt kategori → tür, renk ailesi ve seri filtreleri, arama, sıralama |
| `urun.html` | Ürün detayı: galeri, renk/kaplama, ölçüler, Mekânda bandı, teknik föy, kombinler, aynı seriden, benzer ürünler |
| `ilham.html` | İlham galerisi (kategori süzgeçli) ve kombinler |
| `hakkimizda.html` | Hakkımızda, sunulanlar, ürün grupları |
| `iletisim.html` | İletişim bilgileri, harita, bilgi talep formu, sık sorulan sorular |
| `404.html` | "Sayfa bulunamadı" (statik sunucular otomatik kullanır) |

Ortak dosyalar: `css/style.css`, `js/site.js` (üst bölüm, menüler, arama, ışık kutusu, alt bilgi),
`js/home.js`, `js/catalog.js`, `js/product.js`, `js/ilham.js`, `js/contact.js`, `js/data.js` (veri), `img/`.

### Bağlantı biçimleri
- Kategori: `urunler.html#vitrifiye` · Alt kategori: `urunler.html#vitrifiye/lavabolar` · Tür: `urunler.html#vitrifiye/lavabolar/canak-lavabolar`
- Arama: `urunler.html?q=mat+siyah` (Türkçe karakterlere duyarsız: ı/i, ş/s, ç/c, ğ/g, ö/o, ü/u)
- Renk ailesi / seri: `urunler.html?renk=siyah,altin&seri=origin#armatur`
- Ürün: `urun.html?id=<ürün-id>&renk=<renk-sırası>`
- Ürün için bilgi talebi: `iletisim.html?urun=<ürün-id>&renk=<renk-sırası>` (form otomatik doldurulur)
- İlham galerisi, kategoriye göre: `ilham.html?kat=karo` · Kombin: `ilham.html#kombin-2`

## Ürün eklemek / düzenlemek

Tüm içerik `js/data.js` dosyasındaki `window.HTC_DATA` nesnesinden okunur; menüler, sayılar ve
listeler otomatik oluşur (elle sayı yazılmaz).

1. Fotoğrafları proje içine koyun: `img/urunler/<ürün-id>/...`
2. `products` dizisine bir kayıt ekleyin:
   ```js
   {
     "id": "ornek-lavabo",            // benzersiz, URL'de kullanılır
     "cat": "vitrifiye",              // ana kategori id
     "sub": "lavabolar",              // alt kategori id (categories[].subs[].id)
     "type": "Çanak Lavabolar",       // isteğe bağlı ince tür (subs[].types içinde olmalı)
     "series": "Örnek",               // boş bırakılabilir
     "name": "Örnek Çanak Lavabo",    // genelde seri adıyla başlar; niteleyici parantez içinde: "(Oval)"
     "size": "50 × 40 cm",
     "desc": "Kısa açıklama…",
     "features": ["…"],               // boş olabilir
     "specs": [["Ölçüler", "50 × 40 × 15 cm"]],
     "drawing": "img/urunler/ornek-lavabo/teknik-cizim.jpg",   // isteğe bağlı
     "featured": true,                // ana sayfadaki "Öne çıkanlar"da görünsün mü
     "sizes": ["50 cm", "60 cm"],     // isteğe bağlı ölçü seçenekleri
     "colors": [
       { "name": "Beyaz", "hex": "#f7f7f7", "code": "ÜRÜN-KODU",
         "img": ["img/urunler/ornek-lavabo/beyaz-1.jpg"],
         "cover": [] }                // ortam (tam kadraj) fotoğraflarının sıra numaraları → "Mekânda" bandında da görünür
     ]
   }
   ```
3. Kategori/alt kategori için `categories` dizisini düzenleyin (`subs` içinde `id`, `name`, `img`, `types`).
4. Kombinler `moods` dizisinden gelir (`items: [[ürünId, renkSırası], …]`).
5. İlham galerisi `gallery` dizisinden gelir: `{ img: "img/ilham/....jpg", w, h, id: "<ürün-id>", renk: <renk-sırası>, cat: "<kategori-id>" }`.
   `w`/`h` görselin piksel ölçüsüdür (yerleşim kaymasını önler). Fotoğraflar ürünle altyazılanır;
   "showroom'umuz" ya da "projemiz" olarak etiketlenmemelidir.

## Yayına alma (demo)

Klasör kendi kendine yeterlidir; **klasörün tamamını** (içindeki `img/` dahil) olduğu gibi yükleyin:

- **Netlify Drop:** `htc-2-dogal` klasörünü https://app.netlify.com/drop sayfasına sürükleyin.
- **GitHub Pages:** klasörün içeriğini bir depoya koyun, Settings → Pages → "Deploy from a branch".
- **cPanel / FTP:** klasörün içeriğini `public_html` (veya bir alt klasör) içine yükleyin.

Tüm yollar göreli olduğundan site kök dizinde de bir alt klasörde de çalışır; `404.html` alt klasörde de
doğru bağlantıları kendisi bulur.

**Demo süresince:** her sayfada `<meta name="robots" content="noindex, nofollow">` vardır (arama motorları
listelemez). **Gerçek yayında bu satırı tüm `.html` dosyalarından kaldırın** ve alan adı belli olunca
`og:image` / `og:url` etiketlerini ekleyin.

## Yayın öncesi kontrol listesi

- [ ] **noindex** etiketini gerçek yayında kaldırın (yukarıya bakın).
- [ ] **Çalışma saatleri** geçici: "Pazartesi – Cumartesi 09:00 – 19:00, Pazar kapalı". Firma onayından sonra
      `js/site.js` (`SITE.hours`) ve `iletisim.html` içinde güncelleyin.
- [ ] **Facebook** adresi bilinmiyor; şimdilik `#`. `js/site.js` (`SITE.facebook`) ve `iletisim.html` içinde düzeltin.
- [ ] **Bilgi talep formu** demo: hiçbir yere gönderim yapmaz (`js/contact.js` içinde `// DEMO:` notu).
      Bir form servisi / sunucu bağlanmalı; KVKK aydınlatma metni eklenmeli.
- [ ] **Fotoğraf kullanım hakları** teyit edilmeli. Bazı ürün fotoğraflarında üreticinin küçük logosu ürünün
      üzerinde basılı olarak görünebilir; kullanım izni kontrol edilmeli.
- [ ] Ortam ve ilham fotoğrafları (`img/ortam/`, `img/ilham/`) "showroom'umuz" ya da "projemiz" olarak etiketlenmemelidir.
- [ ] Ürün verisi (açıklama, teknik özellik, kod) yayından önce firma tarafından gözden geçirilmeli.
- [ ] Alan adı, Google Haritalar konumu ve telefon numarası son kez doğrulanmalı.

Bu site dijital bir katalogdur; online satış yapılmaz.
