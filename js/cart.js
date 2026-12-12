/* Cart page: items in the Tebex basket, remove, and checkout on Tebex.
   Back from checkout (cart.html?tebex=complete) it shows the "order complete" message. */
(function () {
  var C = window.STORE, D = window.DATA, esc = window.esc;
  var root = document.getElementById("cart");
  var state = { basket: null, byId: {}, busy: "", error: false, loading: true, done: false };

  var keymasterLink = '<a class="btn btn--line" href="' + esc(C.keymaster) + '" target="_blank" rel="noopener">' + icon("external", "icon--sm") + t("openKeymaster") + "</a>";

  function row(p) {
    var s = state.byId[String(p.id)];
    var name = s ? s.name : p.name;
    var price = p.in_basket && p.in_basket.price != null ? p.in_basket.price : (p.base_price || 0);
    var busy = state.busy === "rm-" + p.id;
    return '<li class="cart-row">' +
      '<span class="item__icon">' + icon(s ? s.icon : "box") + "</span>" +
      '<span class="cart-row__main">' +
        (s ? '<a class="cart-row__name mono" href="script.html?s=' + encodeURIComponent(s.slug) + '">' + esc(name) + "</a>" : '<span class="cart-row__name mono">' + esc(name) + "</span>") +
        (s && s.categoryName ? '<span class="cart-row__meta">' + esc(s.categoryName) + "</span>" : "") +
      "</span>" +
      '<span class="cart-row__price' + (price ? "" : " item__price--free") + '">' + esc(D.money(price, state.basket.currency)) + "</span>" +
      '<button type="button" class="link cart-row__rm" data-rm="' + esc(p.id) + '"' + (state.busy ? " disabled" : "") + ">" + t(busy ? "removing" : "remove") + "</button>" +
    "</li>";
  }

  function render() {
    var h = '<header class="store-head"><h1 class="h1">' + t("cartTitle") + "</h1></header>";

    if (state.done) {
      h += '<div class="cart-done"><span class="cart-done__icon">' + icon("check") + "</span>" +
        '<h2 class="h2">' + t("doneTitle") + '</h2><p class="lead">' + t("doneText") + "</p>" +
        '<div class="cart-done__actions">' + keymasterLink + '<a class="btn btn--ink" href="index.html">' + t("browse") + "</a></div></div>";
      root.innerHTML = h; return;
    }
    if (!C.hasTebex()) { root.innerHTML = h + '<div class="notice">' + icon("info") + "<span>" + t("notConfigured") + "</span></div>"; return; }
    if (state.loading) { root.innerHTML = h + '<p class="text">' + t("loading") + "</p>"; return; }
    if (state.error && !state.basket) { root.innerHTML = h + '<div class="notice notice--error" role="alert">' + icon("alert") + "<span>" + t("cartLoadError") + "</span></div>"; return; }

    var items = (state.basket && state.basket.packages) || [];
    if (!items.length) {
      h += '<div class="empty"><h2 class="h3">' + t("cartEmpty") + '</h2><p class="text">' + t("cartEmptyText") + '</p><a class="btn btn--ink" href="index.html">' + t("browse") + "</a></div>";
      root.innerHTML = h; return;
    }

    var b = state.basket, total = b.total_price != null ? b.total_price : b.base_price;
    var who = b.username ? '<p class="cart-sum__who">' + icon("check", "icon--sm") + "<span>" + t("signedInAs", { u: "<strong>" + esc(b.username) + "</strong>" }) + "</span></p>" : "";
    h += '<div class="cart">' +
      '<ul class="cart-list">' + items.map(row).join("") + "</ul>" +
      '<aside class="cart-sum">' +
        '<div class="cart-sum__total"><span>' + t("total") + '</span><strong class="' + (total ? "" : "item__price--free") + '">' + esc(D.money(total, b.currency)) + "</strong></div>" +
        who +
        '<button type="button" class="btn btn--ink buy__btn" id="checkout"' + (state.busy ? " disabled" : "") + ">" + icon("lock", "icon--sm") +
          t(state.busy === "checkout" ? "checkingOut" : total ? "checkoutBtn" : "checkoutFree") + "</button>" +
        (state.error ? '<div class="notice notice--error" role="alert">' + icon("alert") + "<span>" + t("cartError") + "</span></div>" : "") +
        '<p class="buy__note">' + t("checkoutNote") + "</p>" +
        '<div class="buy__info">' + icon("info", "icon--sm") + "<p>" + t("infoCart", { km: '<a class="link" href="' + esc(C.keymaster) + '" target="_blank" rel="noopener">Keymaster</a>' }) + "</p></div>" +
      "</aside>" +
    "</div>";
    root.innerHTML = h;
  }

  root.addEventListener("click", function (e) {
    var rm = e.target.closest("[data-rm]");
    if (rm && !state.busy) {
      var id = rm.getAttribute("data-rm");
      state.busy = "rm-" + id; state.error = false; render();
      TEBEX.remove(id).then(function (b) { state.basket = b; state.busy = ""; render(); },
        function () { state.busy = ""; state.error = true; render(); });
      return;
    }
    if (e.target.closest("#checkout") && !state.busy) {
      state.busy = "checkout"; state.error = false; render();
      TEBEX.checkout().then(function (r) { if (r !== "redirect") { state.busy = ""; render(); } },
        function () { state.busy = ""; state.error = true; render(); });
    }
  });

  render();
  if (!C.hasTebex()) return;

  // Script names and icons from the catalog (falls back to Tebex names)
  D.list().then(function (list) { list.forEach(function (s) { state.byId[s.id] = s; }); render(); }, function () {});

  TEBEX.resume().then(function (r) {
    if (r === "redirect") return "stop";
    if (r && r.complete) { state.done = true; state.loading = false; render(); return "stop"; }
    return TEBEX.basket();
  }).then(function (b) {
    if (b === "stop") return;
    state.basket = b; state.loading = false; render();
  }, function () { state.loading = false; state.error = true; render(); });
})();
