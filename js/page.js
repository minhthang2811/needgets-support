// Shared by every page but the privacy policy. It stores nothing and asks no other site for anything.
(function () {
  "use strict";

  // App Store Connect › Analytics › Acquisition › Campaigns › ＋ shows this developer account's provider token (`pt=`).
  // Apple counts downloads for the `ct=` names in the links only when a link carries it, so paste it here once.
  var PROVIDER_TOKEN = "";

  // App Store Connect and older posts link to "/#vi", "/#vi-contact" and "/#en-help"; those halves are pages now.
  function forward() {
    var old = location.hash.slice(1), to = null;
    if (old === "vi-help") to = "vi/ho-tro/";
    else if (/^vi\b/.test(old)) to = old === "vi-contact" ? "vi/#contact" : "vi/";
    else if (old === "en-help") to = "support/";
    else if (old === "en-contact") to = "#contact";
    if (to) location.replace(to);
  }
  if (document.documentElement.hasAttribute("data-old-anchors")) {
    forward();
    window.addEventListener("hashchange", forward);
  }

  if (PROVIDER_TOKEN) {
    document.querySelectorAll('a[href^="https://apps.apple.com/"]').forEach(function (link) {
      link.href += "&pt=" + encodeURIComponent(PROVIDER_TOKEN);
    });
  }

  // Offer the other language to someone whose browser asks for it. Google asks sites not to redirect by language.
  var hint = document.querySelector(".lang-hint");
  if (hint) {
    var languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    var readsVietnamese = languages.some(function (l) { return /^vi\b/i.test(l); });
    hint.hidden = document.documentElement.lang === "vi" ? readsVietnamese : !readsVietnamese;
  }

  document.querySelectorAll("[data-share]").forEach(function (button) {
    button.addEventListener("click", function () {
      var url = document.querySelector('link[rel="canonical"]').href, label = button.querySelector("[data-label]");
      if (navigator.share) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(url).then(function () {
        var before = label.textContent;
        label.textContent = button.getAttribute("data-copied");
        setTimeout(function () { label.textContent = before; }, 2400);
      }).catch(function () {});
    });
  });

  // The days left until Tết, wherever a page says them.
  if (window.Needgets) {
    var today = Needgets.today(), tet = Needgets.nextTet(today), vi = document.documentElement.lang === "vi";
    document.querySelectorAll("[data-tet-days]").forEach(function (node) { node.textContent = Needgets.between(today, tet.day); });
    document.querySelectorAll("[data-tet-date]").forEach(function (node) { node.textContent = Needgets.longDate(tet.day, vi ? "vi" : "en"); });
    document.querySelectorAll("[data-tet-name]").forEach(function (node) { node.textContent = Needgets.yearName(tet.lunarYear, vi ? "vi" : "en"); });
  }
})();
