/* Tebex Headless API: prices and purchases.
   Flow for FiveM (Tebex needs a Cfx.re login so the script can be granted to the buyer's Keymaster):
     buy(id) → basket → Cfx.re login → back here with ?tebex=return → add package → checkout (Tebex.js)
   After payment the buyer downloads the script from keymaster.fivem.net. Files never pass through this site. */
(function () {
  var C = window.STORE;
  var PENDING = "tb-tebex-pending";

  function account(path) { return C.tebexApi + "/accounts/" + encodeURIComponent(C.tebexToken) + path; }
  function request(url, opts) {
    opts = opts || {};
    return fetch(url, {
      method: opts.method || "GET",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (j) {
        if (!res.ok) throw new Error((j && (j.detail || j.message || j.title)) || ("Tebex " + res.status));
        return j;
      });
    });
  }
  function pageUrl(extra) {
    var u = new URL(location.href);
    u.searchParams.delete("tebex");
    if (extra) Object.keys(extra).forEach(function (k) { u.searchParams.set(k, extra[k]); });
    return u.toString();
  }
  function cleanUrl() { try { history.replaceState(null, "", pageUrl()); } catch (e) {} }
  function save(v) { try { v ? sessionStorage.setItem(PENDING, JSON.stringify(v)) : sessionStorage.removeItem(PENDING); } catch (e) {} }
  function read() { try { return JSON.parse(sessionStorage.getItem(PENDING)); } catch (e) { return null; } }

  var loader = null;
  function loadCheckout() {
    if (window.Tebex) return Promise.resolve(window.Tebex);
    if (!loader) loader = new Promise(function (ok, fail) {
      var s = document.createElement("script");
      s.src = C.tebexCheckoutScript;
      s.onload = function () { window.Tebex ? ok(window.Tebex) : fail(new Error("Tebex.js")); };
      s.onerror = function () { fail(new Error("Tebex.js")); };
      document.head.appendChild(s);
    });
    return loader;
  }
  function checkout(basket) {
    return loadCheckout().then(function (T) {
      T.checkout.init({ ident: basket.ident, locale: I18N.lang, theme: "dark" });
      T.checkout.launch();
    }).catch(function () {
      if (basket.links && basket.links.checkout) location.href = basket.links.checkout;
      else throw new Error("checkout");
    });
  }

  var packagesPromise = null;

  window.TEBEX = {
    // All packages of the store (cached for the page). Rejects if Tebex can't be reached.
    packages: function () {
      if (!packagesPromise) packagesPromise = request(account("/packages")).then(function (j) { return j.data || []; });
      return packagesPromise;
    },

    buy: function (packageId) {
      return request(account("/baskets"), { method: "POST", body: { complete_url: pageUrl({ tebex: "complete" }), cancel_url: pageUrl(), complete_auto_redirect: true } })
        .then(function (j) {
          var basket = j.data;
          save({ ident: basket.ident, packageId: String(packageId) });
          return request(account("/baskets/" + basket.ident + "/auth?returnUrl=" + encodeURIComponent(pageUrl({ tebex: "return" }))));
        })
        .then(function (links) {
          var list = Array.isArray(links) ? links : (links.data || []);
          if (!list.length) throw new Error("auth");
          location.href = list[0].url;
        });
    },

    // Call on page load. Resolves "complete" | "checkout" | null
    resume: function () {
      var state = new URLSearchParams(location.search).get("tebex");
      if (state === "complete") { save(null); cleanUrl(); return Promise.resolve("complete"); }
      var p = read();
      if (state !== "return" || !p) return Promise.resolve(null);
      cleanUrl();
      return request(C.tebexApi + "/baskets/" + p.ident + "/packages", { method: "POST", body: { package_id: p.packageId, quantity: 1 } })
        .then(function (j) { save(null); return checkout(j.data || { ident: p.ident }); })
        .then(function () { return "checkout"; });
    }
  };
})();
