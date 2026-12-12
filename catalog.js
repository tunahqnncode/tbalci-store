/* Catalog: search, category and licence filters. Categories come from Tebex.
   Filters live in the URL so a filtered list can be shared. */
(function () {
  var D = window.DATA, esc = window.esc;
  var all = [], cats = [];
  var st = { q: "", cat: "all", lic: "all" };

  function readUrl() {
    var p = new URLSearchParams(location.search);
    st.q = p.get("q") || "";
    st.cat = p.get("kategori") || "all";
    st.lic = D.LICENSES[p.get("lisans")] ? p.get("lisans") : "all";
  }
  function writeUrl() {
    var p = new URLSearchParams();
    if (st.q) p.set("q", st.q);
    if (st.cat !== "all") p.set("kategori", st.cat);
    if (st.lic !== "all") p.set("lisans", st.lic);
    try { history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "")); } catch (e) {}
  }

  function chips(s) {
    var keys = Object.keys(s.compat);
    if (!keys.length) return "";
    return '<ul class="chips">' + keys.map(function (k) {
      return '<li class="chip chip--' + esc(s.compat[k]) + '" title="' + esc((D.COMPAT[s.compat[k]] || {}).label || "") + '">' + esc(k) + "</li>";
    }).join("") + "</ul>";
  }

  function card(s) {
    return '<li><a class="item" href="script.html?s=' + encodeURIComponent(s.slug) + '">' +
      (s.image ? '<span class="item__cover"><img src="' + esc(s.image) + '" alt="" loading="lazy"></span>' : '<span class="item__icon">' + icon(s.icon) + "</span>") +
      '<span class="item__main">' +
        '<span class="item__title"><span class="item__name">' + esc(s.name) + "</span>" +
          (s.version ? '<span class="item__ver">v' + esc(s.version) + "</span>" : "") +
          '<span class="badge' + (s.license === "free" ? " badge--active" : "") + '">' + esc(D.LICENSES[s.license]) + "</span>" +
          (s.sample ? '<span class="badge badge--soon">' + t("sample") + "</span>" : "") + "</span>" +
        (s.short ? '<span class="item__text">' + esc(s.short) + "</span>" : "") +
        chips(s) +
      "</span>" +
      '<span class="item__end"><span class="item__price' + (s.license === "free" ? " item__price--free" : "") + '">' + esc(s.price) + "</span>" +
        (s.sample && s.license === "paid" ? '<span class="item__note">' + t("samplePrice") + "</span>" : "") + icon("arrowRight") + "</span>" +
    "</a></li>";
  }

  function render() {
    var q = I18N.fold(st.q.trim());
    var list = all.filter(function (s) {
      if (st.cat !== "all" && s.category !== st.cat) return false;
      if (st.lic !== "all" && s.license !== st.lic) return false;
      if (q) {
        var hay = [s.name, s.short, s.categoryName, Object.keys(s.compat).join(" ")].join(" "); hay = I18N.fold(hay);
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    document.getElementById("count").textContent = list.length === 1 ? t("count1") : t("countN", { n: list.length });
    document.getElementById("list").innerHTML = list.map(card).join("");
    document.getElementById("empty").hidden = list.length > 0;
    document.querySelectorAll("[data-cat]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === st.cat)); });
    document.querySelectorAll("[data-lic]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lic") === st.lic)); });
    writeUrl();
  }

  function filters() {
    var seen = {};
    cats = [];
    all.forEach(function (s) { if (!seen[s.category]) { seen[s.category] = 1; cats.push({ id: s.category, name: s.categoryName, icon: s.icon }); } });
    if (st.cat !== "all" && !seen[st.cat]) st.cat = "all";
    var rows = [{ id: "all", name: t("all"), icon: "box", n: all.length }].concat(cats.map(function (c) {
      return { id: c.id, name: c.name, icon: c.icon, n: all.filter(function (s) { return s.category === c.id; }).length };
    }));
    document.getElementById("cats").innerHTML = rows.map(function (c) {
      return '<li><button type="button" class="filter" data-cat="' + esc(c.id) + '" aria-pressed="false">' + icon(c.icon, "icon--sm") + "<span>" + esc(c.name) + '</span><span class="filter__n">' + c.n + "</span></button></li>";
    }).join("");
    var lics = [["all", t("all")]].concat(Object.keys(D.LICENSES).map(function (k) { return [k, D.LICENSES[k]]; }));
    document.getElementById("lics").innerHTML = lics.map(function (l) {
      return '<li><button type="button" class="filter" data-lic="' + l[0] + '" aria-pressed="false"><span>' + l[1] + "</span></button></li>";
    }).join("");
  }

  readUrl();
  var input = document.getElementById("q");
  input.value = st.q;
  input.addEventListener("input", function () { st.q = input.value; render(); });
  document.getElementById("cats").addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) { st.cat = b.getAttribute("data-cat"); render(); } });
  document.getElementById("lics").addEventListener("click", function (e) { var b = e.target.closest("[data-lic]"); if (b) { st.lic = b.getAttribute("data-lic"); render(); } });
  document.getElementById("clear").addEventListener("click", function () { st = { q: "", cat: "all", lic: "all" }; input.value = ""; render(); });
  document.getElementById("sample-note").hidden = !D.isSample();

  D.list().then(function (list) {
    all = list; filters(); render();
  }).catch(function () {
    document.getElementById("count").textContent = "";
    document.getElementById("load-error").hidden = false;
  });
})();
