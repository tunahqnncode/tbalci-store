/* Tebex Headless API: prices, cart and checkout.
   Flow (FiveM needs a Cfx.re login so scripts can be granted to the buyer's Keymaster):
     1. First "Add to cart": a Tebex basket is created and the buyer signs in with Cfx.re once.
     2. Back on our page the package is added. Later additions need no sign-in.
     3. Checkout opens Tebex's own checkout page (free or paid). Tebex grants the scripts to the
        buyer's Cfx.re account, emails them, and sends them back to cart.html?tebex=complete.
   The basket id lives in localStorage so the cart survives page changes and new tabs.
   Only the public token is used. Files never pass through this site. */
(function () {
  var C = window.STORE;
  var K_BASKET = "tb-basket", K_IDS = "tb-cart-ids", K_PENDING = "tb-pending";
  var PENDING_TTL = 30 * 60 * 1000;

  function account(path) { return C.tebexApi + "/accounts/" + encodeURIComponent(C.tebexToken) + path; }
  function basketApi(ident, path) { return C.tebexApi + "/baskets/" + encodeURIComponent(ident) + path; }

  function request(url, opts) {
    opts = opts || {};
    return fetch(url, {
      method: opts.method || "GET",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (j) {
        if (!res.ok) { var e = new Error((j && (j.detail || j.message || j.title)) || ("Tebex " + res.status)); e.status = res.status; throw e; }
        return j;
      });
    });
  }

  // ---- local storage helpers (fail quietly in private modes) ----
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function abs(path) { return new URL(path, location.href).toString(); }
  function here() {
    var u = new URL(location.href);
    u.searchParams.delete("tebex"); u.searchParams.delete("lang");
    return u.toString();
  }

  // Package ids in the basket, cached for the header badge and "In cart" buttons
  function setIds(basket) {
    var ids = basket && basket.packages ? basket.packages.map(function (p) { return String(p.id); }) : [];
    set(K_IDS, ids);
    try { document.dispatchEvent(new CustomEvent("tb-cart", { detail: ids })); } catch (e) {}
    return ids;
  }
  function forget() { set(K_BASKET, null); setIds(null); }

  // Current basket, or null if there is none / it was already paid
  function fetchBasket() {
    var ident = get(K_BASKET);
    if (!ident) return Promise.resolve(null);
    return request(account("/baskets/" + encodeURIComponent(ident))).then(function (j) {
      var b = j.data || null;
      if (!b || b.complete) { forget(); return null; }
      setIds(b);
      return b;
    }, function (e) {
      if (e.status && e.status < 500) { forget(); return null; }
      throw e;
    });
  }

  function createBasket() {
    return request(account("/baskets"), {
      method: "POST",
      body: { complete_url: abs("cart.html?tebex=complete"), cancel_url: abs("cart.html"), complete_auto_redirect: true }
    }).then(function (j) { var b = j.data; set(K_BASKET, b.ident); setIds(b); return b; });
  }

  function ensureBasket() {
    return fetchBasket().then(function (b) { return b || createBasket(); });
  }

  function loggedIn(b) { return !!(b && (b.username || b.username_id)); }

  // Send the buyer to the Cfx.re sign-in; they come back to this same page
  function login(basket, pending) {
    set(K_PENDING, Object.assign({ ident: basket.ident, t: Date.now() }, pending));
    return request(account("/baskets/" + encodeURIComponent(basket.ident) + "/auth?returnUrl=" + encodeURIComponent(here())))
      .then(function (links) {
        var list = Array.isArray(links) ? links : (links.data || []);
        if (!list.length || !list[0].url) throw new Error("auth");
        location.href = list[0].url;
        return "redirect";
      });
  }

  function addNow(basket, packageId) {
    return request(basketApi(basket.ident, "/packages"), { method: "POST", body: { package_id: String(packageId), quantity: 1 } })
      .then(function (j) { var b = j.data || basket; setIds(b); return b; });
  }

  function goCheckout(basket) {
    var url = basket && basket.links && basket.links.checkout;
    if (!url) throw new Error("checkout");
    location.href = url;
    return "redirect";
  }

  var packagesPromise = null;

  window.TEBEX = {
    // All packages of the store (cached for the page). Rejects if Tebex can't be reached.
    packages: function () {
      if (!packagesPromise) packagesPromise = request(account("/packages")).then(function (j) { return j.data || []; });
      return packagesPromise;
    },

    ids: function () { return get(K_IDS) || []; },
    inCart: function (id) { return this.ids().indexOf(String(id)) > -1; },
    basket: fetchBasket,

    // Resolves "added" or "redirect" (sign-in needed first)
    add: function (packageId) {
      return ensureBasket().then(function (b) {
        if (!loggedIn(b)) return login(b, { action: "add", packageId: String(packageId) });
        if ((b.packages || []).some(function (p) { return String(p.id) === String(packageId); })) return "added";
        return addNow(b, packageId).then(function () { return "added"; });
      });
    },

    remove: function (packageId) {
      var ident = get(K_BASKET);
      if (!ident) return Promise.resolve(null);
      return request(basketApi(ident, "/packages/remove"), { method: "POST", body: { package_id: String(packageId) } })
        .then(function (j) { var b = j.data || null; setIds(b); return b; });
    },

    // Opens Tebex's checkout page (signs in first if needed)
    checkout: function () {
      return fetchBasket().then(function (b) {
        if (!b || !(b.packages || []).length) throw new Error("empty");
        if (!loggedIn(b)) return login(b, { action: "checkout" });
        return goCheckout(b);
      });
    },

    // Call on page load. Resolves one of:
    //   { complete: true }           back from a finished checkout
    //   { added: "<packageId>" }      signed in, package added
    //   { cancelled: true }           came back without signing in
    //   "redirect"                    sent on to checkout
    //   null                          nothing to do
    resume: function () {
      var q = new URLSearchParams(location.search);
      if (q.get("tebex") === "complete") {
        forget(); set(K_PENDING, null);
        try { history.replaceState(null, "", here()); } catch (e) {}
        return Promise.resolve({ complete: true });
      }
      var p = get(K_PENDING);
      if (!p) return Promise.resolve(null);
      if (Date.now() - (p.t || 0) > PENDING_TTL || p.ident !== get(K_BASKET)) { set(K_PENDING, null); return Promise.resolve(null); }
      set(K_PENDING, null);
      return fetchBasket().then(function (b) {
        if (!b) return null;
        if (!loggedIn(b)) return { cancelled: true };
        if (p.action === "checkout") return goCheckout(b);
        if (p.action === "add") return addNow(b, p.packageId).then(function () { return { added: p.packageId }; });
        return null;
      });
    }
  };
})();
