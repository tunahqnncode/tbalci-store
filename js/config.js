/* =========================================================
   store.tbalci.dev ayarları
   Bu dosyadaki her şey HERKESE AÇIK (F12 ile görünür) ve bu sorun değil:
   Tebex public token sadece mağazayı okuyabilir ve sepet açabilir, başka bir şey yapamaz.
   Tebex PRIVATE key'i ASLA buraya ya da başka bir dosyaya koyma.
   ========================================================= */
window.STORE = {
  tebexToken: "yjt2-c979e29d8f6d20e3225c7a05bea0697c9ea3b5f7",   // Tebex public token (creator.tebex.io → Integrations → API Keys)
  discord: "https://discord.gg/",      // ← Discord davet linki

  tebexApi: "https://headless.tebex.io/api",
  tebexCheckoutScript: "https://js.tebex.io/v/1.0.0.js",
  mainSite: "https://tbalci.dev",
  email: "hello@tbalci.dev",
  keymaster: "https://keymaster.fivem.net/asset-grants"
};

window.STORE.hasTebex = function () { return !!window.STORE.tebexToken; };
