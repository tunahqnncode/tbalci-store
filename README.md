# store.tbalci.dev

FiveM script mağazası. Sadece HTML, CSS ve JS. Veritabanı yok, sunucu yok, build adımı yok.

- **Scriptler, açıklama, görsel, kategori, fiyat:** Tebex'ten otomatik gelir.
- **Uyumluluk, kurulum, config, sürüm notları:** `js/scripts.js` dosyasında.
- **Ödeme ve teslimat:** Tebex + Cfx.re Keymaster. Ücretli ve ücretsiz tüm scriptler aynı yoldan gider. Dosyalar bu siteden hiç geçmez.

Tebex token girilmeden site örnek verilerle açılır, `index.html`'e çift tıklayıp bakabilirsin.

## Güvenlik

Kodda tek anahtar var: **Tebex public token**. Herkese açık olması için tasarlanmış, F12'de görünmesi sorun değil. Bu token sadece mağazanı okuyabilir ve sepet açabilir. Para çekemez, paket değiştiremez, sipariş göremez.

**Tebex private key'i hiçbir dosyaya yazma ve kimseye gönderme.** Bu sitede hiç kullanılmıyor.

`_headers` dosyası tarayıcıya şunu söyler: bu sayfa sadece Tebex ile konuşabilir ve başka bir siteden script yükleyemez. Tebex açıklamalarındaki HTML de temizlenerek gösterilir.

---

## 1. Tebex hazırlığı

1. creator.tebex.io'da mağazanı aç, oyun olarak **FiveM** seç ve Cfx.re hesabını bağla.
2. Scriptini Cfx.re portalına (portal.cfx.re) escrow asset olarak yükle.
3. Tebex'te **Categories** altında kategorilerini oluştur (örn. Meslekler, Sistemler, Arayüzler, Sunucu araçları). Mağazadaki filtreler bunlardan oluşur.
4. Her script için **Packages → Create package**:
   - Adı: scriptin adı (örn. `tb_mechanic`)
   - Kategori, fiyat (ücretsizse **0**), açıklama ve görsel
   - Teslimat kısmında Cfx.re asset'ini seç
5. **Integrations → API Keys** altındaki **Public Token**'ı kopyala, `js/config.js` içine yaz:
   ```js
   tebexToken: "buraya-public-token",
   discord: "https://discord.gg/davet-kodun",
   ```

## Dil (İngilizce ve Türkçe)

Site varsayılan İngilizce açılır, sağ üstteki **EN / TR** ile Türkçeye geçilir. Seçim tarayıcıda hatırlanır. `?lang=tr` ya da `?lang=en` ile link de verebilirsin.

- Sayfa metinleri hazır, iki dilde yazılı.
- **Tebex'teki paket açıklamalarını ve kategori adlarını İngilizce yaz** (örn. Jobs, Interfaces).
- Türkçeleri `js/scripts.js` içinde: kategori adları `SCRIPT_CATEGORIES`, açıklama `overview: { tr: "..." }`, diğer metinler `{ en: "...", tr: "..." }` şeklinde. Örnekler dosyanın içinde.

## Sepet ve ödeme

- Script sayfasında **Sepete ekle** butonu var, ücretli ve ücretsiz scriptlerde aynı. İlk eklemede bir kere Cfx.re ile giriş istenir, sonraki eklemeler anında olur.
- Sağ üstteki sepet ikonu `cart.html` sayfasını açar: ürünler, toplam, çıkar butonu ve giriş yapılan Cfx.re hesabı.
- **Ödemeye geç**, Tebex'in kendi ödeme sayfasını açar (ücretsizde "Ücretsiz siparişi tamamla"). Bitince Tebex scriptleri Keymaster'a tanımlar, mail atar ve alıcıyı `cart.html?tebex=complete` sayfasına döndürür.
- Ödemeden sonra mail ya da Keymaster'da script yoksa: Tebex'te pakete gir, teslimat (Deliverables) kısmında **Cfx.re asset** seçili mi bak. Tebex → Payments listesinde siparişin görünmesi lazım.

## Tebex açıklamasını yazma

Site açıklamayı okurken şunları anlar:

```
## About
Craft script for **QBCore** servers.

## Dependency
- qb-core
- ox_lib
- ox_target (optional)

## Features
- Crafting tables
- XP levels
```

- `## Başlık` → başlık, `**yazı**` → kalın, `- madde` → liste
- **Dependency** bölümü (ya da Dependencies, Requirements) açıklamadan çıkarılıp **Compatibility** tablosuna basılır, `server.cfg` satırları da buna göre yazılır.
  - Sadece adı yazarsan **Required** olur.
  - `(optional)` yazarsan **Optional**, `(supported)` yazarsan **Supported** olur.
  - Tek satır da olur: `Dependency: qb-core, ox_lib`
  - `-[QBCore]` gibi köşeli parantezli ve boşluksuz yazım da olur. QBCore → qb-core, ESX → es_extended, Qbox → qbx_core olarak çevrilir.
- Tebex başlığı uzunsa içindeki `tnh-dispatch` gibi klasör adı bulunur, sayfada ve `ensure` satırında o kullanılır.
- `scripts.js` içinde `compat` yazarsan o, açıklamadakinin yerine geçer.

## 2. Script detaylarını ekleme

`js/scripts.js` dosyasını aç, örnek bloğu kopyala, paket ID'sini ve bilgileri doldur. Paket ID'si: Tebex'te pakete tıklayınca adres çubuğundaki sayı.

Bir scriptin burada kaydı olmasa da mağazada görünür, sadece Tebex açıklamasıyla.

Site yayındayken düzenlemek için: GitHub'da repoyu aç → `js/scripts.js` → kalem simgesi → değiştir → **Commit changes**. Cloudflare 1 dakika içinde siteyi günceller.

---

## 3. Yayına alma

Sıra şöyle: **Name.com (zaten yapıldı) → GitHub → Cloudflare Pages.**

### Name.com

Yapacak bir şey yok. Nameserver'ları Cloudflare'e çevirdiğin için tbalci.dev'in DNS'i artık Cloudflare'de yönetiliyor. Name.com'da DNS kaydı eklersen dikkate alınmaz.

Kontrol et: Cloudflare → tbalci.dev → Overview sayfasında **Active** yazmalı. "Pending" yazıyorsa biraz daha bekle (genelde birkaç saat, en fazla 24 saat).

Name.com'da yapman gereken tek şey yenileme: domain Ekim 2027'de yenilenecek, auto-renew açık, kartın geçerli olsun.

### GitHub

1. github.com → sağ üstte **+** → **New repository**.
2. Repository name: `tbalci-store`. Public ya da Private, ikisi de olur. "Add a README" işaretleme. **Create repository**.
3. Açılan sayfada **uploading an existing file** linkine tıkla.
4. Zip'i bilgisayarında aç. `tbalci-store` klasörünün **içindekileri** (index.html, css, js, assets, _headers…) sürükleyip bırak. Klasörün kendisini değil, içini.
5. Aşağıda **Commit changes**.
6. Kontrol: repo ana sayfasında `index.html` ve `_headers` en üst seviyede görünmeli.

### Cloudflare

Cloudflare Git'ten gelen projeleri artık Worker olarak kuruyor. Repodaki `wrangler.jsonc` ve `.assetsignore` bunun için hazır: site sadece statik dosya olarak yayınlanır, README gibi dosyalar yüklenmez.

1. dash.cloudflare.com → **Workers & Pages** → **Create** → **Import a repository** (ya da Connect to Git) → `tbalci-store` reposunu seç.
2. Project name: **tbalci-store** (`wrangler.jsonc` içindeki `name` ile aynı olmalı). Build command boş, deploy command `npx wrangler deploy` kalsın → **Deploy**.
3. **Deployments** sekmesinde **Ready** görünce projede **Domains** (ya da Settings → Domains & Routes) → **Add** → **Custom domain** → `store.tbalci.dev`. DNS kaydını Cloudflare kendisi ekler.
4. `https://store.tbalci.dev` adresini aç, kontrol et.

Bu sitede gizli anahtar yok, Variables kısmına bir şey eklemen gerekmez. Tebex public token `js/config.js` içinde durur.

### Ana siteyi bağla

tbalci.dev reposunda `js/data.js` içinde `storeOpen: true` yap. Ana sitedeki FiveM butonu mağazaya gider.

### Tebex'te son ayar

Tebex → mağaza ayarlarında izin verilen adresler/webstore URL kısmı varsa `https://store.tbalci.dev` ekle. Sonra 0 fiyatlı bir test paketiyle baştan sona dene: Ücretsiz al → Cfx.re girişi → ödeme ekranı → Keymaster'da script görünüyor mu.

---

## Dosyalar

```
index.html        script listesi
script.html       script sayfası (?s=tb_mechanic ya da ?s=paketID)
docs.html         kurulum, lisans, bağımlılıklar, yardım
404.html
js/config.js      Tebex public token ve Discord linki
js/scripts.js     uyumluluk, kurulum, config, sürüm notları
_headers          güvenlik başlıkları
```
