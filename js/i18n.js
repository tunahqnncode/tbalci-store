/* Language: English by default, Turkish optional. Loaded in <head> so the right
   language shows before the page paints. Choice is kept in localStorage; ?lang=tr|en also works. */
(function () {
  var KEY = "tb-lang", SUPPORTED = { en: 1, tr: 1 };
  var lang = "en";
  try {
    var q = new URLSearchParams(location.search).get("lang");
    if (q && SUPPORTED[q]) { lang = q; localStorage.setItem(KEY, q); }
    else if (SUPPORTED[localStorage.getItem(KEY)]) lang = localStorage.getItem(KEY);
  } catch (e) {}
  document.documentElement.lang = lang;

  var D = {
    en: {
      skip: "Skip to content", navScripts: "Scripts", navDocs: "Docs", menuOpen: "Open menu", menuClose: "Close menu", langLabel: "Language",
      footHelp: "Problem with a script?", footLegal: "Payments are processed by Tebex.",
      titleCatalog: "FiveM scripts, tbalci.dev store", titleDocs: "Docs, tbalci.dev store", titleNotFound: "Page not found, tbalci.dev store",
      searchPh: "Search by name or dependency", all: "All", paid: "Paid", free: "Free", sample: "Sample", samplePrice: "Sample price",
      count1: "1 script", countN: "{n} scripts",
      onPage: "On this page", crumbs: "Scripts",
      notFoundTitle: "Script not found.", notFoundText: "It may have been renamed or removed.", allScripts: "All scripts",
      loadFailTitle: "Couldn't load the script.", loadFailText: "Check your connection and refresh the page.",
      secOverview: "Overview", secFeatures: "Features", secCompat: "Compatibility", secInstall: "Installation", secConfig: "Configuration", secChangelog: "Changelog",
      standalone: "Standalone: no framework or other resource needed.",
      thResource: "Resource", thStatus: "Status", thNote: "Note",
      required: "Required", requiredNote: "Install and start it first.",
      supported: "Supported", supportedNote: "Used automatically when installed.",
      optional: "Optional", optionalNote: "Can be enabled in config.lua.",
      st1: "Install the requirements", st1a: "Install and start everything marked Required in the compatibility table.", st1b: "No extra resources needed.",
      st2: "Download the files", st2a: "Download the script from your Cfx.re Keymaster account and put the folder in your server's resources directory. Don't rename the folder.",
      st3: "Add it to server.cfg", st3a: "Start it after its dependencies:", st3b: "Add the start line:",
      st4: "Configure and restart", st4a: "Edit config.lua for your server, then restart the server.",
      newToScripts: "New to installing scripts?", readGuide: "Read the installation guide",
      configText: "Prices, locations, permissions and texts live in config.lua. It stays editable even with escrow. An excerpt:",
      copy: "Copy", copied: "Copied",
      samplePriceNote: "Sample price. The real price appears once Tebex is connected.",
      notReadyFree: "Getting scripts opens once the Tebex store is connected.", notReadyPaid: "Purchasing opens once the Tebex store is connected.", sourceGithub: "Source code on GitHub",
      loading: "Loading…", addToCart: "Add to cart", adding: "Adding…", goToCart: "Go to cart", inCart: "In your cart",
      addedToCart: "Added to your cart.", loginCancelled: "Sign-in was cancelled, nothing was added.",
      firstAddNote: "You'll sign in with Cfx.re once, then scripts go straight into your cart.",
      cartError: "Couldn't reach Tebex. Try again in a moment.",
      infoCart: "Checkout happens on Tebex. Afterwards the scripts are granted to your Cfx.re account: you get an email from Tebex and download them from {km}. Your server's license key must belong to the same account.",
      navCart: "Cart", titleCart: "Cart, tbalci.dev store", cartTitle: "Cart", cartEmpty: "Your cart is empty.", cartEmptyText: "Add a script from its page and it shows up here.",
      browse: "Browse scripts", remove: "Remove", removing: "Removing…", total: "Total", signedInAs: "Signed in with Cfx.re as {u}",
      checkoutBtn: "Go to checkout", checkoutFree: "Complete free order", checkingOut: "Opening Tebex…",
      checkoutNote: "You'll finish on Tebex's secure checkout page and come back here afterwards.",
      doneTitle: "Order complete.", doneText: "Tebex is granting the scripts to your Cfx.re account. You'll get an email, and you can download them from Keymaster.",
      openKeymaster: "Open Keymaster", cartLoadError: "Couldn't load your cart. Refresh the page.",
      notConfigured: "The store isn't connected to Tebex yet.",
      metaVersion: "Version", metaUpdated: "Updated", metaCategory: "Category", metaDelivery: "Delivery",
      other: "Other"
    },
    tr: {
      skip: "İçeriğe geç", navScripts: "Scriptler", navDocs: "Dokümantasyon", menuOpen: "Menüyü aç", menuClose: "Menüyü kapat", langLabel: "Dil",
      footHelp: "Bir scriptle ilgili sorun mu var?", footLegal: "Ödemeler Tebex tarafından işlenir.",
      titleCatalog: "FiveM scriptleri, tbalci.dev store", titleDocs: "Dokümantasyon, tbalci.dev store", titleNotFound: "Sayfa bulunamadı, tbalci.dev store",
      searchPh: "Ad ya da bağımlılık ara", all: "Tümü", paid: "Ücretli", free: "Ücretsiz", sample: "Örnek veri", samplePrice: "Örnek fiyat",
      count1: "1 script", countN: "{n} script",
      onPage: "Bu sayfada", crumbs: "Scriptler",
      notFoundTitle: "Bu script bulunamadı.", notFoundText: "Adı değişmiş ya da yayından kaldırılmış olabilir.", allScripts: "Tüm scriptler",
      loadFailTitle: "Script yüklenemedi.", loadFailText: "Bağlantını kontrol edip sayfayı yenile.",
      secOverview: "Genel bakış", secFeatures: "Özellikler", secCompat: "Uyumluluk", secInstall: "Kurulum", secConfig: "Ayarlar", secChangelog: "Sürüm notları",
      standalone: "Standalone: framework ya da başka bir kaynak gerekmez.",
      thResource: "Kaynak", thStatus: "Durum", thNote: "Not",
      required: "Gerekli", requiredNote: "Önce kurulup başlatılmalı.",
      supported: "Destekleniyor", supportedNote: "Kuruluysa otomatik kullanılır.",
      optional: "İsteğe bağlı", optionalNote: "config.lua içinden açılabilir.",
      st1: "Gerekenleri kur", st1a: "Uyumluluk tablosunda Gerekli yazan kaynakları kurup başlat.", st1b: "Ek bir kaynak gerekmez.",
      st2: "Dosyaları indir", st2a: "Scripti Cfx.re Keymaster hesabından indir ve klasörü sunucunun resources dizinine koy. Klasör adını değiştirme.",
      st3: "server.cfg'ye ekle", st3a: "Bağımlılıklarından sonra başlat:", st3b: "Başlatma satırını ekle:",
      st4: "Ayarla ve yeniden başlat", st4a: "config.lua dosyasını sunucuna göre düzenle, sunucuyu yeniden başlat.",
      newToScripts: "Script kurmakta yeni misin?", readGuide: "Kurulum rehberini oku",
      configText: "Fiyatlar, konumlar, yetkiler ve metinler config.lua içinde. Escrow olsa da bu dosya açık kalır. Bir bölüm:",
      copy: "Kopyala", copied: "Kopyalandı",
      samplePriceNote: "Örnek fiyat. Gerçek fiyat Tebex bağlanınca görünür.",
      notReadyFree: "Alma, Tebex mağazası bağlandığında açılacak.", notReadyPaid: "Satın alma, Tebex mağazası bağlandığında açılacak.", sourceGithub: "Kaynak kodu GitHub'da",
      loading: "Yükleniyor…", addToCart: "Sepete ekle", adding: "Ekleniyor…", goToCart: "Sepete git", inCart: "Sepetinde",
      addedToCart: "Sepete eklendi.", loginCancelled: "Giriş iptal edildi, bir şey eklenmedi.",
      firstAddNote: "Bir kere Cfx.re ile giriş yaparsın, sonra scriptler doğrudan sepete eklenir.",
      cartError: "Tebex'e ulaşılamadı. Biraz sonra tekrar dene.",
      infoCart: "Ödeme Tebex'te yapılır. Sonrasında scriptler Cfx.re hesabına tanımlanır: Tebex'ten mail gelir ve {km} üzerinden indirirsin. Sunucunun lisans anahtarı aynı hesaba ait olmalı.",
      navCart: "Sepet", titleCart: "Sepet, tbalci.dev store", cartTitle: "Sepet", cartEmpty: "Sepetin boş.", cartEmptyText: "Bir scriptin sayfasından sepete ekle, burada görünsün.",
      browse: "Scriptlere göz at", remove: "Çıkar", removing: "Çıkarılıyor…", total: "Toplam", signedInAs: "Cfx.re girişi: {u}",
      checkoutBtn: "Ödemeye geç", checkoutFree: "Ücretsiz siparişi tamamla", checkingOut: "Tebex açılıyor…",
      checkoutNote: "İşlemi Tebex'in güvenli ödeme sayfasında bitirip buraya geri dönersin.",
      doneTitle: "Sipariş tamamlandı.", doneText: "Tebex scriptleri Cfx.re hesabına tanımlıyor. Mail gelecek, scriptleri Keymaster'dan indirebilirsin.",
      openKeymaster: "Keymaster'ı aç", cartLoadError: "Sepet yüklenemedi. Sayfayı yenile.",
      notConfigured: "Mağaza henüz Tebex'e bağlı değil.",
      metaVersion: "Sürüm", metaUpdated: "Güncelleme", metaCategory: "Kategori", metaDelivery: "Teslimat",
      other: "Diğer"
    }
  };

  window.I18N = {
    lang: lang,
    locale: lang === "tr" ? "tr-TR" : "en-US",
    t: function (key, vars) {
      var s = (D[lang] && D[lang][key]) || D.en[key] || key;
      if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
      return s;
    },
    // Text from js/scripts.js may be "plain" or { en: "...", tr: "..." }
    // Lowercase for matching in either language (I/ı/İ treated as i)
    fold: function (v) { return String(v == null ? "" : v).toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/\u0307/g, "").normalize("NFC"); },
    pick: function (v) {
      if (v && typeof v === "object" && !Array.isArray(v)) return v[lang] || v.en || v.tr || "";
      return v == null ? "" : v;
    },
    set: function (l) {
      if (!SUPPORTED[l] || l === lang) return;
      var u = new URL(location.href); u.searchParams.set("lang", l);   // ?lang also saves the choice
      location.replace(u.toString());
    }
  };
  window.t = window.I18N.t;

  // After the page is parsed: placeholders and the title
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-ph-" + lang + "]").forEach(function (el) { el.placeholder = el.getAttribute("data-ph-" + lang); });
    var tk = document.body.getAttribute("data-title");
    if (tk) document.title = t(tk);
  });
})();
