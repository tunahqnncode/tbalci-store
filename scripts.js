/* =========================================================
   Script detayları
   Ad, açıklama, görsel, kategori ve fiyat Tebex'ten otomatik gelir.
   Tebex'te alanı olmayan bilgileri buraya yazarsın. Her script, Tebex paket ID'siyle eşleşir.
   Paket ID'si: creator.tebex.io → Packages → pakete tıkla, adres çubuğundaki sayı.

   DİL: Site varsayılan İngilizce, sağ üstten Türkçeye geçilir.
   - Tebex'teki açıklamayı İngilizce yaz. Türkçesini aşağıda "overview: { tr: ... }" olarak ekle.
   - Metin alanlarını iki dilde yazabilirsin:  short: { en: "...", tr: "..." }
     Tek dil yazarsan ( short: "..." ) iki dilde de o görünür.

   Bir scriptin burada kaydı yoksa yine mağazada görünür, sadece Tebex açıklamasıyla.
   GitHub'da bu dosyayı düzenleyip "Commit changes" dediğinde site 1 dakika içinde güncellenir.

   Uyumluluk değerleri: "required" (Gerekli), "supported" (Destekleniyor), "optional" (İsteğe bağlı)
   ========================================================= */

// Tebex kategori adlarının Türkçesi (Tebex'te İngilizce adlandır, örn. Jobs)
window.SCRIPT_CATEGORIES = {
  // "Jobs": "Meslekler",
  // "Systems": "Sistemler",
  // "Interfaces": "Arayüzler",
  // "Server tools": "Sunucu araçları",
};

window.SCRIPTS = {

  // ÖRNEK: başındaki // işaretlerini silip kendi paket ID'n ile doldur.
  // "1234567": {
  //   name: "tb_mechanic",                 // mağazada görünen kısa ad (Tebex'teki uzun başlık yerine)
  //   slug: "tb_mechanic",                 // sunucudaki klasör adı, sayfa adresi de bu olur
  //   version: "1.0.0",
  //   updated: "2026-12-09",               // yıl-ay-gün
  //   short: {
  //     en: "Mechanic job with a repair flow and a business menu.",
  //     tr: "Tamir akışı ve işletme menüsüyle mekanik mesleği."
  //   },
  //   overview: {                           // Türkçe genel bakış (İngilizcesi Tebex açıklamasından gelir)
  //     tr: "Oyuncular araçları parçalarla tamir eder..."
  //   },
  //   features: {
  //     en: ["Repair steps for engine, body and tyres", "ox_target interactions"],
  //     tr: ["Motor, kaporta ve lastik için tamir adımları", "ox_target etkileşimleri"]
  //   },
  //   compat: { "qb-core": "required", "ox_lib": "required", "ox_target": "supported" },
  //   install_notes: { en: "Import install.sql into your database.", tr: "install.sql dosyasını veritabanına aktar." },
  //   config: "Config = {}\nConfig.Job = 'mechanic'",
  //   changelog: [
  //     { version: "1.0.0", date: "2026-12-09", note: { en: "First release.", tr: "İlk sürüm." } }
  //   ],
  //   images: [],                          // ek ekran görüntüleri (https:// ile başlayan linkler)
  //   github: "",                          // açık kaynaksa GitHub linki
  //   order: 1                             // listede sıra, küçük olan önce
  // },

};
