/* Store header and footer. <body data-page="catalog|script|docs|admin"> */
(function () {
  var C = window.STORE, esc = window.esc;
  var page = document.body.getAttribute("data-page");
  var NAV = [
    { id: "catalog", label: t("navScripts"), href: "index.html" },
    { id: "docs", label: t("navDocs"), href: "docs.html" }
  ];
  // Cart button with the number of scripts in the Tebex basket
  function cartCount() { try { return (JSON.parse(localStorage.getItem("tb-cart-ids")) || []).length; } catch (e) { return 0; } }
  function cartLink() {
    var n = cartCount();
    return '<a class="cart-link" href="cart.html" aria-label="' + t("navCart") + (n ? " (" + n + ")" : "") + '"' + (page === "cart" ? ' aria-current="page"' : "") + ">" +
      icon("cart") + '<span class="cart-link__n" data-cart-n' + (n ? "" : " hidden") + ">" + n + "</span></a>";
  }
  document.addEventListener("tb-cart", function (e) {
    var n = (e.detail || []).length;
    document.querySelectorAll("[data-cart-n]").forEach(function (el) { el.textContent = n; el.hidden = !n; });
    document.querySelectorAll(".cart-link").forEach(function (a) { a.setAttribute("aria-label", t("navCart") + (n ? " (" + n + ")" : "")); });
  });
  function langSwitch(extra) {
    return '<div class="lang' + (extra || "") + '" role="group" aria-label="' + t("langLabel") + '">' +
      [["en", "EN", "English"], ["tr", "TR", "Türkçe"]].map(function (l) {
        return '<button type="button" class="lang__btn" data-set-lang="' + l[0] + '" lang="' + l[0] + '" aria-label="' + l[2] + '" aria-pressed="' + (I18N.lang === l[0]) + '">' + l[1] + "</button>";
      }).join("") + "</div>";
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-set-lang]"); if (b) I18N.set(b.getAttribute("data-set-lang")); });
  var current = page === "script" ? "catalog" : page;

  function mark() {
    return '<a class="mark" href="index.html" aria-label="tbalci.dev store">' +
      '<svg class="mark__logo" aria-hidden="true"><use href="#logo"/></svg>' +
      '<span class="mark__word">tbalci<span class="mark__dot">.dev</span></span>' +
      '<span class="mark__store">store</span></a>';
  }

  var header = document.querySelector("[data-header]");
  if (header) {
    header.className = "header";
    header.innerHTML =
      '<div class="wrap header__in">' + mark() +
        '<nav class="nav" aria-label="Store">' +
          NAV.map(function (n) { return '<a class="nav__link" href="' + n.href + '"' + (n.id === current ? ' aria-current="page"' : "") + ">" + n.label + "</a>"; }).join("") +
          '<a class="nav__link" href="' + esc(C.mainSite) + '">tbalci.dev' + icon("external", "icon--sm") + "</a>" +
        "</nav>" + cartLink() + langSwitch() +
        '<button type="button" class="menu-btn" aria-expanded="false" aria-controls="sheet" aria-label="' + t("menuOpen") + '">' + icon("menu") + "</button>" +
      "</div>" +
      '<div class="sheet" id="sheet" hidden><nav class="sheet__links" aria-label="Store">' +
        NAV.map(function (n) { return '<a href="' + n.href + '"' + (n.id === current ? ' aria-current="page"' : "") + "><span>" + n.label + "</span>" + icon("arrowRight") + "</a>"; }).join("") +
        '<a href="' + esc(C.mainSite) + '"><span>tbalci.dev</span>' + icon("external") + "</a>" +
      "</nav>" + langSwitch(" lang--sheet") + "</div>";

    var btn = header.querySelector(".menu-btn"), sheet = header.querySelector(".sheet");
    var setOpen = function (open) {
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? t("menuClose") : t("menuOpen"));
      btn.innerHTML = icon(open ? "close" : "menu");
      sheet.hidden = !open;
      document.body.classList.toggle("no-scroll", open);
    };
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) setOpen(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 900 && !sheet.hidden) setOpen(false); });
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 4); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var footer = document.querySelector("[data-footer]");
  if (footer) {
    footer.className = "footer footer--slim";
    footer.innerHTML =
      '<div class="wrap footer__row">' + mark() +
        '<p class="footer__help">' + t("footHelp") + ' <a class="link" href="' + esc(C.discord) + '" target="_blank" rel="noopener">Discord</a> <a class="link" href="mailto:' + esc(C.email) + '">' + esc(C.email) + "</a></p>" +
        '<p class="footer__legal">' + t("footLegal") + ' © ' + new Date().getFullYear() + " Tunahan Balcı</p>" +
      "</div>";
  }
})();
