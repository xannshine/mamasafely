/* MamaSafely: Einwilligung. Statistik = Microsoft Clarity, Marketing = Meta-Pixel + TikTok-Pixel.
   Beides lädt erst nach Zustimmung. IDs unten eintragen. */
(function () {
  var CLARITY_ID = "zvmf860rxq";
  var META_PIXEL_ID = "1206742491800597"; // Pixel-ID aus dem Meta Events Manager (nur Ziffern)
  var TIKTOK_PIXEL_ID = "DCJFEDBC77U45FO0M0TG";
  var KEY = "ms-consent2";
  var V = 2; // Version 2 = TikTok dazu, fragt bestehende Besucher einmal neu
  var PRICE = window.MS_PREIS || 24.90; // Startseite und /ratgeber/ setzen den Preis selbst (ratgeber/assets/clean.js)

  function get() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v) return v;
      if (localStorage.getItem("ms-consent") === "yes") return { s: true, m: null }; // alte Zustimmung nur Statistik
      if (localStorage.getItem("ms-consent") === "no") return { s: false, m: null };
    } catch (x) {}
    return null;
  }
  function merke(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (x) { return false; } }
  function set(s, m) { var o = { s: s, m: m, v: V }; if ((get() || {}).e) o.e = 1; merke(o); }

  // Eigene Geräte vom Besucherzähler ausnehmen: ?eigenes-geraet=ja (wieder zählen: =nein). Steht mit in der Cookie-Auswahl,
  // die ohnehin gelesen wird, damit der Zähler bei Besuchern nichts zusätzlich im Browser liest.
  var eigen = (/[?&]eigenes-geraet=(ja|nein)/.exec(location.search) || [])[1];
  if (eigen) {
    var o = get() || {};
    if (eigen === "ja") o.e = 1; else delete o.e;
    eigen = !merke(o) ? "Das hat hier nicht geklappt. Bist du im privaten Modus?" : eigen === "ja" ? "✓ Dieser Browser wird nicht mehr mitgezählt." : "Dieser Browser wird wieder mitgezählt.";
  }
  window.MS_EIGEN = !!(get() || {}).e;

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
    if (isStart()) window.fbq("track", "ViewContent", { content_name: "Kind krank? Was jetzt hilft", value: PRICE, currency: "EUR" });
  }
  function isStart() { return /^\/ratgeber\/(index\.html)?$/.test(location.pathname); } // Verkaufsseite, nicht mehr die Startseite
  var ITEM = { content_id: "795295", content_type: "product", content_name: "Kind krank? Was jetzt hilft" };
  function loadTikTok() {
    if (!TIKTOK_PIXEL_ID || window.ttq) return;
    !function (w, d, t) {
      w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
      ttq.load(TIKTOK_PIXEL_ID);
      ttq.page();
    }(window, document, "ttq");
    if (isStart()) window.ttq.track("ViewContent", { contents: [ITEM], value: PRICE, currency: "EUR" });
  }
  // Klick auf den Kauf-Button -> InitiateCheckout
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="checkout-ds24.com"]');
    if (!a) return;
    if (window.fbq) window.fbq("track", "InitiateCheckout", { value: PRICE, currency: "EUR", content_name: "Kind krank? Was jetzt hilft" });
    if (window.ttq) window.ttq.track("InitiateCheckout", { contents: [ITEM], value: PRICE, currency: "EUR" });
  }, true);

  function apply(c) { if (c && c.s) loadClarity(); if (c && c.m) { loadMeta(); loadTikTok(); } }

  function root() { return location.pathname.split("/").filter(Boolean).length === 0 ? "" : "../"; }
  function banner(full) {
    var alt = document.getElementById("ms-wahl"); if (alt) { if (!full) return; alt.remove(); }
    var c = get() || {};
    var d = document.createElement("div");
    d.id = "ms-wahl"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Datenschutz-Auswahl");
    if (!full) {
      d.className = "mw-klein";
      d.innerHTML = '<p>🍪 Statistik- &amp; Werbe-Cookies? <a href="#" data-v="mehr">Details</a></p>' +
        '<div class="mw-b"><button type="button" data-v="no">Ablehnen</button><button type="button" data-v="all">Okay</button></div>';
    } else {
      d.innerHTML = '<p><b>Cookies? Du entscheidest 🍪</b> Notwendiges läuft immer. Mit deiner Erlaubnis nutzen wir zusätzlich:</p>' +
        '<label class="mw-o"><input type="checkbox" id="mw-st"' + (c.s ? " checked" : "") + '> <span><b>Statistik</b>: Microsoft Clarity zeigt uns, wo die Seite hakt.</span></label>' +
        '<label class="mw-o"><input type="checkbox" id="mw-mk"' + (c.m ? " checked" : "") + '> <span><b>Marketing</b>: Meta- und TikTok-Pixel messen, ob unsere Werbung auf Instagram und TikTok ankommt.</span></label>' +
        '<p class="mw-s">Dabei werden Cookies gesetzt und Daten an Microsoft, Meta bzw. TikTok übertragen, auch in Länder außerhalb der EU. Widerruf jederzeit über „Cookie-Einstellungen“ unten. Mehr in der <a href="' + root() + 'datenschutz/">Datenschutzerklärung</a>.</p>' +
        '<div class="mw-b"><button type="button" data-v="no">Ablehnen</button><button type="button" data-v="sel">Auswahl speichern</button><button type="button" data-v="all">Alle akzeptieren</button></div>';
    }
    d.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) return;
      if (v === "mehr") { e.preventDefault(); banner(true); return; }
      var old = get() || {};
      var s = v === "all" ? true : v === "no" ? false : d.querySelector("#mw-st").checked;
      var m = v === "all" ? true : v === "no" ? false : d.querySelector("#mw-mk").checked;
      set(s, m); d.remove();
      if ((old.s && !s && window.clarity) || (old.m && !m && (window.fbq || window.ttq))) { location.reload(); return; }
      apply({ s: s, m: m });
    });
    if (full) document.body.appendChild(d); else document.body.insertBefore(d, document.body.firstChild);
  }
  function settingsLink() {
    var l = document.querySelectorAll("[data-cookies]");
    if (l.length) { l.forEach(function (x) { x.addEventListener("click", function (e) { e.preventDefault(); banner(true); }); }); return; }
    var f = document.querySelector("footer"); if (!f) return;
    var a = document.createElement("a"); a.href = "#"; a.textContent = "Cookie-Einstellungen";
    a.addEventListener("click", function (e) { e.preventDefault(); banner(true); });
    f.appendChild(document.createTextNode("·")); f.appendChild(a);
  }
  function init() {
    var c = get();
    if (eigen) {
      var h = document.createElement("p"); h.setAttribute("role", "status"); h.textContent = eigen;
      h.style.cssText = "position:fixed;inset:auto 16px 90px;z-index:70;margin:0 auto;max-width:420px;padding:18px;border-radius:12px;background:#f7f0a9;color:#1b3f30;font-weight:700;text-align:center;box-shadow:0 8px 30px #0007";
      document.body.appendChild(h);
    }
    settingsLink();
    apply(c);
    var needM = !c || c.m === null || c.m === undefined || (c.v || 1) < V;
    if (!c || needM || /[?&#]cookies/.test(location.href)) banner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
