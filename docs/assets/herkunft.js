/* MamaSafely: Gibt die Anzeigen-Kennung aus dem Link (z. B. ?utm_campaign=schlicht2) an Digistore24 weiter.
   ds24tr = "Tracking key" in Digistore24 (Berichte > Transaktionen). Es wird nichts im Browser gespeichert. */
(function () {
  var q = new URLSearchParams(location.search), tags = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (n) {
    var v = (q.get(n) || "").replace(/[^A-Za-z0-9_-]+/g, "-").slice(0, 100);
    if (v && v !== "-") tags[n] = v;
  });
  if (!Object.keys(tags).length) return;
  document.querySelectorAll("a[href]").forEach(function (a) {
    var shop = a.hostname === "www.checkout-ds24.com";
    // Eigene Unterseiten: Kennung mitnehmen, damit sie auf dem Rückweg nicht verloren geht
    var intern = a.origin === location.origin && a.getAttribute("href").charAt(0) !== "#" && /(\/|\.html)$/.test(a.pathname);
    if (!shop && !intern) return;
    var u = new URL(a.href);
    Object.keys(tags).forEach(function (n) { u.searchParams.set(n, tags[n]); });
    if (shop) u.searchParams.set("ds24tr", tags.utm_campaign || tags.utm_source || tags.utm_content || tags.utm_medium || tags.utm_term);
    a.href = u.href;
  });
})();
