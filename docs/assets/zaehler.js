/* MamaSafely: zählt Seitenaufrufe als reine Tagessummen. Setzt keine Cookies, speichert nichts im Browser
   und liest keine Geräte- oder Browserdaten aus. Gesendet werden nur: Seite, Ereignis, Kennung der Anzeige (utm_campaign). */
(function () {
  var ADRESSE = "https://zahl.mamasafely.workers.dev/z";
  if (!/^(www\.)?mamasafely\.de$/.test(location.hostname)) return;
  if (window.MS_EIGEN) return; // eigenes Gerät, siehe consent.js
  var kampagne = (new URLSearchParams(location.search).get("utm_campaign") || "").replace(/[^A-Za-z0-9_-]+/g, "-").slice(0, 40);
  var seite = location.pathname.replace(/index\.html$/, ""), schon = {};
  function zaehle(was) {
    if (schon[was]) return;
    schon[was] = true;
    try { navigator.sendBeacon(ADRESSE, seite + "|" + was + "|" + kampagne); } catch (x) {}
  }
  zaehle("aufruf");
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest('a[href*="checkout-ds24.com"]')) zaehle("kaufknopf");
  }, true);
  var knopf = document.querySelector("#kaufen .btn");
  if (knopf && window.IntersectionObserver) new IntersectionObserver(function (e, io) {
    if (e[0].isIntersecting) { io.disconnect(); zaehle("kaufkasten"); }
  }).observe(knopf);
})();
