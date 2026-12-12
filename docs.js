/* Docs page: Discord link from config and copy buttons. */
(function () {
  document.querySelectorAll(".code__copy span").forEach(function (l) { l.textContent = t("copy"); });
  document.querySelectorAll("[data-discord]").forEach(function (a) { a.href = window.STORE.discord; });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b || !navigator.clipboard) return;
    var src = document.getElementById(b.getAttribute("data-copy"));
    navigator.clipboard.writeText(src.textContent).then(function () {
      var l = b.querySelector("span"); l.textContent = t("copied");
      setTimeout(function () { l.textContent = t("copy"); }, 1600);
    }, function () {});
  });
})();
