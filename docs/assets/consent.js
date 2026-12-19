/* MamaSafely: Einwilligung. Statistik = Microsoft Clarity, Marketing = Meta-Pixel.
   Beides lädt erst nach Zustimmung. IDs unten eintragen. */
(function () {
  var CLARITY_ID = "zvmf860rxq";
  var META_PIXEL_ID = "1206742491800597"; // Pixel-ID aus dem Meta Events Manager (nur Ziffern)
  var KEY = "ms-consent2";
  var PRICE = 19.90;

  function get() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v) return v;
      if (localStorage.getItem("ms-consent") === "yes") return { s: true, m: null }; // alte Zustimmung nur Statistik
      if (localStorage.getItem("ms-consent") === "no") return { s: false, m: null };
    } catch (x) {}
    return null;
  }
  function set(s, m) { try { localStorage.setItem(KEY, JSON.stringify({ s: s, m: m })); } catch (x) {} }

  function loadClarity() {
    if (!CLARITY_ID || window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_ID);
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  }
  function loadMeta() {
    if (!META_PIXEL_ID || window.fbq) return;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
    if (/^\/?$|index\.html$/.test(location.pathname)) window.fbq("track", "ViewContent", { content_name: "Kind krank? Was jetzt hilft", value: PRICE, currency: "EUR" });
  }
  // Klick auf den Kauf-Button -> InitiateCheckout
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="checkout-ds24.com"]');
    if (a && window.fbq) window.fbq("track", "InitiateCheckout", { value: PRICE, currency: "EUR", content_name: "Kind krank? Was jetzt hilft" });
  }, true);

  function apply(c) { if (c && c.s) loadClarity(); if (c && c.m) loadMeta(); }

  function root() { return location.pathname.split("/").filter(Boolean).length === 0 ? "" : "../"; }
  function banner() {
    if (document.getElementById("cc")) return;
    var c = get() || {};
    var d = document.createElement("div");
    d.id = "cc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie-Einstellungen");
    d.innerHTML = '<p><b>Cookies? Du entscheidest 🍪</b> Notwendiges läuft immer. Mit deiner Erlaubnis nutzen wir zusätzlich:</p>' +
      '<label class="cc-o"><input type="checkbox" id="cc-s"' + (c.s ? " checked" : "") + '> <span><b>Statistik</b>: Microsoft Clarity zeigt uns, wo die Seite hakt.</span></label>' +
      '<label class="cc-o"><input type="checkbox" id="cc-m"' + (c.m ? " checked" : "") + '> <span><b>Marketing</b>: Meta-Pixel misst, ob unsere Instagram-Werbung ankommt.</span></label>' +
      '<p class="cc-s">Dabei werden Cookies gesetzt und Daten an Microsoft bzw. Meta übertragen, auch in die USA. Widerruf jederzeit über „Cookie-Einstellungen“ unten. Mehr in der <a href="' + root() + 'datenschutz/">Datenschutzerklärung</a>.</p>' +
      '<div class="cc-b"><button type="button" data-v="no">Ablehnen</button><button type="button" data-v="sel">Auswahl speichern</button><button type="button" data-v="all">Alle akzeptieren</button></div>';
    d.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) return;
      var old = get() || {};
      var s = v === "all" ? true : v === "no" ? false : d.querySelector("#cc-s").checked;
      var m = v === "all" ? true : v === "no" ? false : d.querySelector("#cc-m").checked;
      set(s, m); d.remove();
      if ((old.s && !s && window.clarity) || (old.m && !m && window.fbq)) { location.reload(); return; }
      apply({ s: s, m: m });
    });
    document.body.appendChild(d);
  }
  function settingsLink() {
    var f = document.querySelector("footer"); if (!f) return;
    var a = document.createElement("a"); a.href = "#"; a.textContent = "Cookie-Einstellungen";
    a.addEventListener("click", function (e) { e.preventDefault(); banner(); });
    f.appendChild(document.createTextNode("·")); f.appendChild(a);
  }
  function init() {
    var c = get();
    settingsLink();
    apply(c);
    var needM = META_PIXEL_ID && (!c || c.m === null || c.m === undefined);
    if (!c || needM) banner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
