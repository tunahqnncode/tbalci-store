/* Script page: script.html?s=tb_mechanic (or the Tebex package id) */
(function () {
  var C = window.STORE, D = window.DATA, esc = window.esc;
  var view = document.getElementById("view");
  var s = null, buy = { busy: false, error: false, added: false, cancelled: false };
  var SECTIONS = [];

  function code(id, text) {
    return '<div class="code"><pre><code id="' + id + '">' + esc(text) + '</code></pre><button type="button" class="code__copy" data-copy="' + id + '">' + icon("copy", "icon--sm") + "<span>" + t("copy") + "</span></button></div>";
  }

  function compatTable() {
    var keys = Object.keys(s.compat || {});
    if (!keys.length) return '<p class="text">' + t("standalone") + "</p>";
    var ic = { required: "lock", supported: "check", optional: "info" };
    return '<div class="table table--compat"><table><thead><tr><th scope="col">' + t("thResource") + '</th><th scope="col">' + t("thStatus") + '</th><th scope="col">' + t("thNote") + '</th></tr></thead><tbody>' +
      keys.map(function (k) {
        var v = D.COMPAT[s.compat[k]] || { label: s.compat[k], note: "" };
        return "<tr><td><code>" + esc(k) + '</code></td><td><span class="status status--' + esc(s.compat[k]) + '">' + icon(ic[s.compat[k]] || "info", "icon--sm") + esc(v.label) + "</span></td><td>" + esc(v.note) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  function actions() {
    var free = s.license === "free";
    var h = '<p class="buy__price' + (free ? " item__price--free" : "") + '">' + esc(s.price) + "</p>";
    if (s.sample && !free) h += '<p class="buy__note">' + t("samplePriceNote") + "</p>";
    var can = C.hasTebex() && !s.sample, inCart = can && TEBEX.inCart(s.id);
    if (buy.added) h += '<div class="notice notice--ok" role="status">' + icon("check") + "<span>" + t("addedToCart") + "</span></div>";
    if (buy.cancelled) h += '<div class="notice" role="status">' + icon("info") + "<span>" + t("loginCancelled") + "</span></div>";
    if (inCart) {
      h += '<a class="btn btn--ink buy__btn" href="cart.html">' + icon("cart", "icon--sm") + t("goToCart") + "</a>";
      h += '<p class="buy__note buy__note--ok">' + icon("check", "icon--sm") + t("inCart") + "</p>";
    } else {
      h += '<button type="button" class="btn btn--ink buy__btn" id="buy"' + (can && !buy.busy ? "" : " disabled") + ">" + icon("cart", "icon--sm") +
        t(buy.busy ? "adding" : "addToCart") + "</button>";
      if (can && !buy.busy && !TEBEX.ids().length) h += '<p class="buy__note">' + t("firstAddNote") + "</p>";
    }
    if (!can) h += '<p class="buy__note">' + t(free ? "notReadyFree" : "notReadyPaid") + "</p>";
    if (buy.error) h += '<div class="notice notice--error" role="alert">' + icon("alert") + "<span>" + t("cartError") + "</span></div>";
    if (s.github) h += '<a class="btn btn--line buy__btn" href="' + esc(s.github) + '" target="_blank" rel="noopener">' + icon("github", "icon--sm") + t("sourceGithub") + "</a>";
    h += '<div class="buy__info">' + icon("lock", "icon--sm") + "<p>" + t("infoCart", { km: '<a class="link" href="' + esc(C.keymaster) + '" target="_blank" rel="noopener">Keymaster</a>' }) + "</p></div>";
    var meta = [];
    if (s.version) meta.push([t("metaVersion"), "<code>" + esc(s.version) + "</code>"]);
    if (s.updated) meta.push([t("metaUpdated"), esc(D.date(s.updated))]);
    meta.push([t("metaCategory"), esc(s.categoryName)]);
    meta.push([t("metaDelivery"), "Cfx.re Keymaster"]);
    h += '<dl class="meta">' + meta.map(function (m) { return "<div><dt>" + m[0] + "</dt><dd>" + m[1] + "</dd></div>"; }).join("") + "</dl>";
    return h;
  }

  function render() {
    if (!s) {
      document.title = t("notFoundTitle") + " tbalci.dev store";
      view.innerHTML = '<div class="empty"><h1 class="h2">' + t("notFoundTitle") + '</h1><p class="text">' + t("notFoundText") + '</p><a class="btn btn--line" href="index.html">' + icon("arrowLeft", "icon--sm") + t("allScripts") + "</a></div>";
      return;
    }
    document.title = s.name + ", tbalci.dev store";
    var hasDeps = Object.keys(s.compat).length > 0;
    var shots = [s.image].concat(s.images).filter(Boolean);
    var steps = [
      [t("st1"), t(hasDeps ? "st1a" : "st1b"), null],
      [t("st2"), t("st2a"), null],
      [t("st3"), t(hasDeps ? "st3a" : "st3b"), D.ensure(s)],
      [t("st4"), t("st4a"), null]
    ];
    var parts = [];
    parts.push(["genel", t("secOverview"), s.overview ? s.overview.split(/\n\s*\n/).map(function (para) { return '<p class="text">' + esc(para) + "</p>"; }).join("") :
      s.descriptionHtml ? '<div class="tebex-desc">' + s.descriptionHtml + "</div>" : '<p class="text">' + esc(s.short) + "</p>"]);
    if (s.features.length) parts.push(["ozellikler", t("secFeatures"), '<ul class="checks">' + s.features.map(function (f) { return "<li>" + icon("check", "icon--sm") + "<span>" + esc(f) + "</span></li>"; }).join("") + "</ul>"]);
    parts.push(["uyumluluk", t("secCompat"), compatTable()]);
    parts.push(["kurulum", t("secInstall"), '<ol class="steps-list">' +
      steps.map(function (st, i) { return "<li><h3>" + esc(st[0]) + '</h3><p class="text">' + esc(st[1]) + "</p>" + (st[2] ? code("ensure-" + i, st[2]) : "") + "</li>"; }).join("") + "</ol>" +
      (s.install_notes ? '<div class="notice">' + icon("info") + "<span>" + esc(s.install_notes) + "</span></div>" : "") +
      '<p class="small muted">' + t("newToScripts") + ' <a class="link" href="docs.html#kurulum">' + t("readGuide") + "</a></p>"]);
    if (s.config) parts.push(["ayarlar", t("secConfig"), '<p class="text">' + t("configText") + "</p>" + code("config", s.config)]);
    if (s.changelog.length) parts.push(["surumler", t("secChangelog"), '<ol class="log">' + s.changelog.map(function (c) {
      return '<li><p class="log__head"><code>v' + esc(c.version) + "</code><span>" + esc(D.date(c.date)) + '</span></p><p class="text">' + esc(c.note) + "</p></li>"; }).join("") + "</ol>"]);
    SECTIONS = parts.map(function (p) { return [p[0], p[1]]; });

    view.innerHTML =
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">' + t("crumbs") + "</a>" + icon("chevron", "icon--sm") + '<span aria-current="page">' + esc(s.name) + "</span></nav>" +
      '<header class="shead"><span class="item__icon item__icon--lg">' + icon(s.icon) + "</span>" +
        '<div><div class="shead__title"><h1 class="h2 mono">' + esc(s.name) + "</h1>" + (s.version ? '<span class="item__ver">v' + esc(s.version) + "</span>" : "") +
        '<span class="badge' + (s.license === "free" ? " badge--active" : "") + '">' + esc(D.LICENSES[s.license]) + "</span>" +
        (s.sample ? '<span class="badge badge--soon">' + t("sample") + "</span>" : "") + "</div>" +
        (s.short ? '<p class="lead">' + esc(s.short) + "</p>" : "") + "</div></header>" +
      '<div class="doc">' +
        '<nav class="toc" aria-label="' + t("onPage") + '"><p class="toc__h">' + t("onPage") + "</p><ul>" + SECTIONS.map(function (x) { return '<li><a href="#' + x[0] + '" data-toc="' + x[0] + '">' + x[1] + "</a></li>"; }).join("") + "</ul></nav>" +
        '<div class="doc__body">' +
          (shots.length ? '<div class="gallery">' + shots.map(function (u, i) { return '<figure class="gallery__item"><img src="' + esc(u) + '" alt="' + esc(s.name) + " " + (i + 1) + '" loading="lazy"></figure>'; }).join("") + "</div>" : "") +
          parts.map(function (p) { return '<section id="' + p[0] + '" class="dsec"><h2 class="h3">' + p[1] + "</h2>" + p[2] + "</section>"; }).join("") +
        "</div>" +
        '<aside class="buy" id="buy-box">' + actions() + "</aside>" +
      "</div>";
    bind();
    spy();
  }

  function renderActions() { var box = document.getElementById("buy-box"); if (box) { box.innerHTML = actions(); bind(); } }

  function bind() {
    var b = document.getElementById("buy");
    if (b) b.addEventListener("click", function () {
      buy = { busy: true, error: false, added: false, cancelled: false }; renderActions();
      TEBEX.add(s.id).then(function (r) {
        if (r === "redirect") return;                       // off to the Cfx.re sign-in
        buy = { busy: false, error: false, added: true, cancelled: false }; renderActions();
      }).catch(function () { buy = { busy: false, error: true, added: false, cancelled: false }; renderActions(); });
    });
  }

  var obs = null;
  function spy() {
    if (!("IntersectionObserver" in window)) return;
    if (obs) obs.disconnect();
    obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) document.querySelectorAll("[data-toc]").forEach(function (a) { a.toggleAttribute("aria-current", a.getAttribute("data-toc") === en.target.id); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    SECTIONS.forEach(function (x) { var el = document.getElementById(x[0]); if (el) obs.observe(el); });
  }

  // Copy buttons
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b || !navigator.clipboard) return;
    var src = document.getElementById(b.getAttribute("data-copy"));
    navigator.clipboard.writeText(src.textContent).then(function () {
      var l = b.querySelector("span"); l.textContent = t("copied");
      setTimeout(function () { l.textContent = t("copy"); }, 1600);
    }, function () {});
  });

  var q = new URLSearchParams(location.search);
  D.get(q.get("s") || q.get("slug") || "").then(function (found) {
    s = found;
    render();
    if (!s || !C.hasTebex() || s.sample) return;
    // Back from the Cfx.re sign-in? Finish adding. Otherwise refresh the "In cart" state.
    TEBEX.resume().then(function (r) {
      if (r && r.added) buy.added = true;
      if (r && r.cancelled) buy.cancelled = true;
      if (!r) return TEBEX.basket();
    }).then(function () { renderActions(); }, function () { buy.error = true; renderActions(); });
  }).catch(function () {
    view.innerHTML = '<div class="empty"><h1 class="h2">' + t("loadFailTitle") + '</h1><p class="text">' + t("loadFailText") + "</p></div>";
  });
})();
