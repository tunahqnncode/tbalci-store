/* Store data: Tebex packages merged with the extra details in js/scripts.js.
   While no Tebex token is set, clearly marked sample data is shown. */
(function () {
  var C = window.STORE;

  window.esc = function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var pick = I18N.pick;
  var LICENSES = { paid: t("paid"), free: t("free") };
  var COMPAT = {
    required: { label: t("required"), note: t("requiredNote") },
    supported: { label: t("supported"), note: t("supportedNote") },
    optional: { label: t("optional"), note: t("optionalNote") }
  };

  // Icon for a Tebex category, guessed from its name
  function catIcon(name) {
    var n = I18N.fold(name);
    if (/meslek|job|iş/.test(n)) return "wrench";
    if (/arayüz|interface|hud|ui|menü|menu|ekran|screen/.test(n)) return "monitor";
    if (/araç|tool|utilit|yönetim|admin|güvenlik|security/.test(n)) return "shield";
    if (/sistem|system/.test(n)) return "gear";
    return "box";
  }

  // ---- Tebex description: keep only safe, simple HTML ----
  var ALLOWED = { P: 1, BR: 1, STRONG: 1, B: 1, EM: 1, I: 1, U: 1, UL: 1, OL: 1, LI: 1, H2: 1, H3: 1, H4: 1, A: 1, CODE: 1, PRE: 1, BLOCKQUOTE: 1, IMG: 1 };
  var DROP = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, NOSCRIPT: 1, TEMPLATE: 1, SVG: 1, MATH: 1, FORM: 1, svg: 1, math: 1 };
  // <template> parses HTML without running scripts or loading images
  function parse(html) {
    var t = document.createElement("template");
    t.innerHTML = String(html || "").replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");   // drop on* handlers before parsing
    return t.content;
  }
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : ""; }
  function clean(node, out) {
    Array.prototype.forEach.call(node.childNodes, function (ch) {
      if (ch.nodeType === 3) { out.appendChild(document.createTextNode(ch.nodeValue)); return; }
      if (ch.nodeType !== 1 || DROP[ch.tagName]) return;
      var tag = ch.tagName === "H1" || ch.tagName === "H2" ? "H3" : ch.tagName;
      if (!ALLOWED[tag]) { clean(ch, out); return; }   // unknown tag: keep its text only
      if (tag === "IMG") {
        var src = safeUrl(ch.getAttribute("src"));
        if (src) { var img = document.createElement("img"); img.src = src; var alt = ch.getAttribute("alt") || ""; img.alt = /\.(png|jpe?g|gif|webp|svg)$/i.test(alt) ? "" : alt; img.loading = "lazy"; out.appendChild(img); }
        return;
      }
      var el = document.createElement(tag);
      if (tag === "A") {
        var href = safeUrl(ch.getAttribute("href"));
        if (!href) { clean(ch, out); return; }
        el.href = href; el.target = "_blank"; el.rel = "noopener nofollow";
      }
      clean(ch, el);
      out.appendChild(el);
    });
  }
  function sanitize(html) {
    var box = document.createElement("div");
    clean(parse(html), box);
    return box.innerHTML;
  }


  // ---- Read the Tebex description: light markdown + the Dependency list ----
  // Supports what people type in the Tebex editor:
  //   ## Heading            → heading
  //   **bold**              → bold
  //   - item / * item / • item → list
  //   "Dependency" (or Dependencies, Requirements, Gereksinimler, Bağımlılıklar) heading,
  //   followed by items like "qb-core", "ox_lib (optional)", or one line "Dependency: qb-core, ox_lib"
  var DEP_HEAD = /^\s*#*\s*(?:dependenc(?:y|ies)|requirements?|required resources|gereksinim(?:ler)?|bağımlılık(?:lar)?)\s*:?\s*(.*)$/i;
  var DEP_COLON = /^\s*#*\s*(?:dependenc(?:y|ies)|requirements?|required resources|gereksinim(?:ler)?|bağımlılık(?:lar)?)\s*:/i;
  // A bare line that is just a resource name, e.g. "qb-core" or "ox_lib (optional)"
  var BARE = /^[A-Za-z0-9\[][\w.\-\[\]]*\s*(?:\(.*\)|[-–:]\s*\w[\w\s]*)?$/;
  // "- item", "-item", "-[QBCore]", "• item", "1. item"  (not "---" or "**bold**")
  var BULLET = /^\s*(?:(?:-(?![-])|\*(?!\*)|•|–(?!–))\s*|\d+[.)]\s+)(?=\S)/;
  // Common ways people write resource names → the real folder name
  var ALIAS = {
    qbcore: "qb-core", qbox: "qbx_core", qbx: "qbx_core", qbxcore: "qbx_core", esx: "es_extended", esextended: "es_extended",
    oxlib: "ox_lib", oxtarget: "ox_target", oxinventory: "ox_inventory", oxmysql: "oxmysql",
    qbtarget: "qb-target", qbinventory: "qb-inventory", qbmenu: "qb-menu", pmavoice: "pma-voice"
  };
  function canonical(n) {
    var raw = String(n).replace(/[\[\]]/g, "").trim();
    var key = I18N.fold(raw).replace(/[\s\-_.]/g, "");
    return ALIAS[key] || raw;
  }

  function depStatus(t) {
    var s = I18N.fold(t);
    if (/optional|isteğe|istege|opsiyonel/.test(s)) return "optional";
    if (/support|compatible|destek|uyumlu/.test(s)) return "supported";
    return "required";
  }
  function depName(t) {
    var m = String(t).replace(BULLET, "").match(/[A-Za-z0-9\[][\w.\-\[\]]*/);
    var n = m ? canonical(m[0]) : "";
    return n && n.length <= 40 ? n : "";
  }
  // Folder name hidden in a long Tebex title, e.g. "qbcore and ox_lib compatible tnh-dispatch script" → "tnh-dispatch"
  function folderFromTitle(title) {
    var words = String(title || "").replace(/[\[\]()]/g, " ").split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      var w = words[i].replace(/^[^\w]+|[^\w]+$/g, "");
      if (/[-_]/.test(w) && /^[A-Za-z0-9][\w-]{2,40}$/.test(w) && canonical(w) === w && !ALIAS[I18N.fold(w).replace(/[\s\-_.]/g, "")] && !KNOWN[w]) return w;
    }
    return "";
  }
  var KNOWN = { "qb-core": 1, qbx_core: 1, es_extended: 1, ox_lib: 1, ox_target: 1, ox_inventory: 1, oxmysql: 1, "qb-target": 1, "qb-inventory": 1, "qb-menu": 1, "pma-voice": 1 };
  function isHeading(el) { return /^H[1-6]$/.test(el.tagName) || (el.tagName === "P" && /^\s*#/.test(el.textContent)); }

  function enhance(html) {
    var box = document.createElement("div");
    box.innerHTML = html;   // already sanitized

    // 1. One line per paragraph: split <p> at <br>
    Array.prototype.slice.call(box.querySelectorAll("p")).forEach(function (p) {
      if (!p.querySelector("br")) return;
      var parts = [[]];
      Array.prototype.slice.call(p.childNodes).forEach(function (n) { n.nodeName === "BR" ? parts.push([]) : parts[parts.length - 1].push(n); });
      parts.forEach(function (nodes) {
        if (!nodes.length) return;
        var np = document.createElement("p"); nodes.forEach(function (n) { np.appendChild(n); });
        if (np.textContent.trim()) p.parentNode.insertBefore(np, p);
      });
      p.parentNode.removeChild(p);
    });

    // 2. Dependency section → compat
    var compat = {};
    var kids = Array.prototype.slice.call(box.children);
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (!el.parentNode) continue;
      var m = el.textContent.match(DEP_HEAD);
      if (!m || el.textContent.length > 120) continue;
      var head = /^H[1-6]$/.test(el.tagName) || /^\s*#/.test(el.textContent) || el.querySelector("strong,b") || !m[1] || DEP_COLON.test(el.textContent);
      if (!head) continue;
      var add = function (txt) {
        String(txt).split(/[,;]/).forEach(function (part) {
          var n = depName(part);
          if (n && !/^(none|yok|standalone)$/i.test(n)) compat[n] = depStatus(part);
        });
      };
      if (m[1]) add(m[1]);                      // "Dependency: qb-core, ox_lib"
      var sawList = !!m[1];
      el.parentNode.removeChild(el);
      for (var j = i + 1; j < kids.length; j++) {
        var nx = kids[j];
        if (isHeading(nx)) break;
        if (nx.tagName === "UL" || nx.tagName === "OL") {
          if (sawList) break;
          Array.prototype.forEach.call(nx.querySelectorAll("li"), function (li) { add(li.textContent); });
          nx.parentNode.removeChild(nx); sawList = true; continue;
        }
        var tx = nx.textContent.trim();
        if (!tx) { nx.parentNode.removeChild(nx); continue; }
        if (BULLET.test(tx) || (!sawList && tx.length <= 60 && BARE.test(tx))) { add(tx); nx.parentNode.removeChild(nx); if (BULLET.test(tx)) sawList = true; continue; }
        break;
      }
      break;
    }

    // 3. "## Heading" → heading, "- item" runs → list, **bold** → bold
    Array.prototype.slice.call(box.children).forEach(function (el) {
      if (el.tagName !== "P") return;
      if (/^\s*([-–—*_])\1{2,}\s*$/.test(el.textContent)) { el.parentNode.replaceChild(document.createElement("hr"), el); return; }
      var hm = el.textContent.match(/^\s*#{1,6}\s*(.+)$/);
      if (hm) { var h = document.createElement("h3"); h.textContent = hm[1].replace(/\*\*/g, "").trim(); el.parentNode.replaceChild(h, el); }
    });
    var list = null;
    Array.prototype.slice.call(box.children).forEach(function (el) {
      if (el.tagName === "P" && BULLET.test(el.textContent)) {
        if (!list) { list = document.createElement("ul"); el.parentNode.insertBefore(list, el); }
        var li = document.createElement("li");
        while (el.firstChild) li.appendChild(el.firstChild);
        if (li.firstChild && li.firstChild.nodeType === 3) li.firstChild.nodeValue = li.firstChild.nodeValue.replace(BULLET, "");
        list.appendChild(li); el.parentNode.removeChild(el);
      } else list = null;
    });
    var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), tn, texts = [];
    while ((tn = walker.nextNode())) if (tn.nodeValue.indexOf("**") > -1) texts.push(tn);
    texts.forEach(function (node) {
      var bits = node.nodeValue.split(/\*\*/);
      if (bits.length < 3) { node.nodeValue = node.nodeValue.replace(/\*\*/g, ""); return; }
      var frag = document.createDocumentFragment();
      bits.forEach(function (b, k) {
        if (!b) return;
        if (k % 2) { var st = document.createElement("strong"); st.textContent = b; frag.appendChild(st); }
        else frag.appendChild(document.createTextNode(b));
      });
      node.parentNode.replaceChild(frag, node);
    });

    // Short text: the first real paragraph, else everything joined with spaces
    var first = Array.prototype.filter.call(box.querySelectorAll("p"), function (p) { return p.textContent.trim(); })[0];
    var all = Array.prototype.map.call(box.children, function (c) { return c.textContent; }).join(" ");
    // Bare https:// links in the text → clickable (never inside an existing link)
    var w2 = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), t2, urls = [];
    while ((t2 = w2.nextNode())) if (/https?:\/\//.test(t2.nodeValue) && !(t2.parentNode.closest && t2.parentNode.closest("a"))) urls.push(t2);
    urls.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]])/).forEach(function (part, k) {
        if (k % 2 && safeUrl(part)) { var a = document.createElement("a"); a.href = part; a.textContent = part; a.target = "_blank"; a.rel = "noopener nofollow"; frag.appendChild(a); }
        else if (part) frag.appendChild(document.createTextNode(part));
      });
      node.parentNode.replaceChild(frag, node);
    });

    return { html: box.innerHTML, compat: compat, text: ((first ? first.textContent : all) || "").replace(/\s+/g, " ").trim() };
  }

  function money(amount, currency) {
    if (!amount) return t("free");
    try { return new Intl.NumberFormat(I18N.locale, { style: "currency", currency: currency || "EUR" }).format(amount); }
    catch (e) { return amount + " " + (currency || ""); }
  }

  // ---- Merge one Tebex package with its details ----
  function build(p, details, sample) {
    var d = details[String(p.id)] || {};
    var amount = p.total_price != null ? p.total_price : (p.base_price || 0);
    var desc = enhance(sanitize(p.description));
    var guess = folderFromTitle(p.name);
    var text = desc.text;
    var cat = (p.category && p.category.name) || t("other");
    var catNames = window.SCRIPT_CATEGORIES || {};
    // Turkish text for the overview (Tebex holds the English description)
    var overview = d.overview && typeof d.overview === "object" ? (d.overview[I18N.lang] || "") : "";
    var trCat = I18N.lang === "tr" ? catNames[cat] : "";
    return {
      id: String(p.id),
      slug: /^[a-z0-9_-]{2,60}$/i.test(d.slug || "") ? d.slug : (guess || String(p.id)),
      // Short display name: scripts.js name, else the folder name found in a long Tebex title
      name: pick(d.name) || (String(p.name).length > 30 && guess ? guess : p.name),
      title: p.name,
      folder: d.slug || pick(d.name) || guess || (/\s/.test(p.name) ? "your_script" : p.name),
      category: String((p.category && p.category.id) || "other"),
      categoryName: (typeof trCat === "string" && trCat) || cat,
      icon: catIcon(cat),
      license: amount > 0 ? "paid" : "free",
      price: money(amount, p.currency),
      image: safeUrl(p.image),
      descriptionHtml: overview ? "" : desc.html,
      overview: overview,
      short: pick(d.short) || (text.length > 150 ? text.slice(0, 147).replace(/\s+\S*$/, "") + "…" : text),
      version: d.version || "",
      updated: d.updated || "",
      features: (Array.isArray(pick(d.features)) ? pick(d.features) : []).map(pick),
      // scripts.js wins; otherwise the Dependency list from the Tebex description
      compat: d.compat && typeof d.compat === "object" && Object.keys(d.compat).length ? d.compat : desc.compat,
      install_notes: pick(d.install_notes),
      config: d.config || "",
      changelog: (Array.isArray(d.changelog) ? d.changelog : []).map(function (c) { return { version: c.version, date: c.date, note: pick(c.note) }; }),
      images: (d.images || []).map(safeUrl).filter(Boolean),
      github: safeUrl(d.github),
      order: typeof d.order === "number" ? d.order : 999,
      sample: !!sample
    };
  }

  // ---- Sample data, only while no Tebex token is set ----
  var SAMPLE_PACKAGES = [
    { id: 9000001, name: "tb_mechanic", category: { id: 1, name: "Jobs" }, total_price: 24.99, currency: "EUR", image: null,
      description: "<p>Players repair vehicles with parts that are ordered and delivered. The owner manages staff, stock and prices from an ox_lib menu. Every value lives in config.lua.</p>" },
    { id: 9000002, name: "tb_hud", category: { id: 2, name: "Interfaces" }, total_price: 14.99, currency: "EUR", image: null,
      description: "<p>Health, armour, hunger, thirst and voice range in a compact layout. Players can move elements in game.</p>" },
    { id: 9000003, name: "tb_loadingscreen", category: { id: 2, name: "Interfaces" }, total_price: 0, currency: "EUR", image: null,
      description: "<p>A standalone loading screen you can adapt to your server in minutes. Free, added to your Keymaster account through Tebex.</p>" }
  ];
  var SAMPLE_DETAILS = {
    "9000001": { slug: "tb_mechanic", version: "1.0.0", updated: "2026-12-01", order: 1,
      short: { en: "Mechanic job with a repair flow, part orders and a business menu.", tr: "Tamir akışı, parça siparişi ve işletme menüsüyle mekanik mesleği." },
      overview: { tr: "Oyuncular araçları sipariş edilip teslim edilen parçalarla tamir eder. İşletme sahibi çalışanları, stoğu ve fiyatları ox_lib tabanlı bir menüden yönetir. Tüm değerler config.lua içinde." },
      features: { en: ["Repair steps for engine, body and tyres", "Part orders with delivery", "Business menu: staff, stock, invoices", "ox_target interactions"], tr: ["Motor, kaporta ve lastik için tamir adımları", "Teslimatlı parça siparişi", "İşletme menüsü: çalışanlar, stok, faturalar", "ox_target etkileşimleri"] },
      compat: { "qb-core": "required", "ox_lib": "required", "ox_target": "supported", "ox_inventory": "supported" },
      config: "Config = {}\n\nConfig.Job = 'mechanic'\nConfig.UseTarget = true\n\nConfig.Prices = {\n    engine = 450,\n    tyre   = 120,\n}",
      changelog: [{ version: "1.0.0", date: "2026-12-01", note: { en: "First release.", tr: "İlk sürüm." } }] },
    "9000002": { slug: "tb_hud", version: "1.2.0", updated: "2026-11-20", order: 2,
      short: { en: "Clean status HUD with a vehicle panel and layout editor.", tr: "Araç paneli ve düzen editörüyle sade durum HUD'u." },
      overview: { tr: "Can, zırh, açlık, susuzluk ve ses mesafesi kompakt bir düzende. Oyuncular yerleşimi oyun içinde değiştirebilir." },
      features: { en: ["Drag and drop layout editor", "Speed, fuel, gear and seatbelt display", "Hides automatically in menus"], tr: ["Sürükle bırak düzen editörü", "Hız, yakıt, vites ve kemer göstergesi", "Menülerde otomatik gizlenir"] },
      compat: { "qb-core": "required", "ox_lib": "supported" },
      config: "Config = {}\n\nConfig.Unit = 'kmh'\nConfig.ShowStreet = true",
      changelog: [{ version: "1.2.0", date: "2026-11-20", note: { en: "Layout editor now saves per character.", tr: "Düzen editörü karakter bazında kaydediyor." } }, { version: "1.0.0", date: "2026-10-12", note: { en: "First release.", tr: "İlk sürüm." } }] },
    "9000003": { slug: "tb_loadingscreen", version: "1.0.0", updated: "2026-10-05", order: 3,
      short: { en: "Free loading screen with rules, links and a music player.", tr: "Kurallar, linkler ve müzik çalarlı ücretsiz yükleme ekranı." },
      overview: { tr: "Dakikalar içinde kendi sunucuna uyarlayabileceğin standalone bir yükleme ekranı. Ücretsiz, Tebex üzerinden Keymaster hesabına eklenir." },
      features: { en: ["No framework needed", "Rules and links section", "Music playlist"], tr: ["Framework gerektirmez", "Kurallar ve linkler bölümü", "Müzik listesi"] },
      config: "Config = {}\n\nConfig.ServerName = 'Sunucum'",
      changelog: [{ version: "1.0.0", date: "2026-10-05", note: { en: "First release.", tr: "İlk sürüm." } }] }
  };

  var SAMPLE_CATEGORIES = { Jobs: "Meslekler", Interfaces: "Arayüzler" };
  var listPromise = null;

  window.DATA = {
    LICENSES: LICENSES, COMPAT: COMPAT, money: money,
    isSample: function () { return !C.hasTebex(); },

    list: function () {
      if (listPromise) return listPromise;
      if (!C.hasTebex()) {
        window.SCRIPT_CATEGORIES = SAMPLE_CATEGORIES;
        listPromise = Promise.resolve(SAMPLE_PACKAGES.map(function (p) { return build(p, SAMPLE_DETAILS, true); }));
      } else {
        listPromise = TEBEX.packages().then(function (pkgs) {
          var details = window.SCRIPTS || {};
          return pkgs.map(function (p) { return build(p, details, false); })
            .sort(function (a, b) { return a.order - b.order; });
        });
      }
      return listPromise;
    },
    get: function (key) {
      return this.list().then(function (all) {
        return all.filter(function (s) { return s.slug === key || s.id === key; })[0] || null;
      });
    },

    // server.cfg order: dependencies first, then the script
    ensure: function (s) {
      var order = ["oxmysql", "ox_lib", "qb-core", "qbx_core", "es_extended", "ox_target", "qb-target", "ox_inventory", "qb-inventory"];
      var deps = Object.keys(s.compat || {}).sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
      return deps.map(function (d) { return "ensure " + d; }).concat("ensure " + s.folder).join("\n");
    },

    date: function (iso) {
      if (!iso) return "";
      var d = new Date(String(iso).length <= 10 ? iso + "T12:00:00" : iso);
      return isNaN(d) ? "" : new Intl.DateTimeFormat(I18N.locale, { year: "numeric", month: "long", day: "numeric" }).format(d);
    }
  };
})();
