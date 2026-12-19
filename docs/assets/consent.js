/* MamaSafely: Einwilligung für Microsoft Clarity. Clarity lädt erst nach "Akzeptieren". */
(function () {
  var CLARITY_ID = "zvmf860rxq"; // Projekt-ID aus Clarity eintragen, z. B. "abcd1234ef"
  if (!CLARITY_ID) return;
  var KEY = "ms-consent";
  function loadClarity() {
    if (window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_ID);
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  }
  function root() {
    var p = location.pathname.replace(/[^/]*$/, "");
    return p === "/" || p.split("/").filter(Boolean).length === 0 ? "" : "../";
  }
  function banner() {
    if (document.getElementById("cc")) return;
    var d = document.createElement("div");
    d.id = "cc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie-Einstellungen");
    d.innerHTML = '<p><b>Dürfen wir messen, wie unsere Seite genutzt wird?</b> Mit deiner Erlaubnis nutzen wir Microsoft Clarity, um zu sehen, wo die Seite hakt. Dabei werden Cookies gesetzt und Daten an Microsoft übertragen. Mehr in der <a href="' + root() + 'datenschutz/">Datenschutzerklärung</a>.</p><div class="cc-b"><button type="button" data-v="no">Ablehnen</button><button type="button" data-v="yes">Akzeptieren</button></div>';
    d.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) return;
      try { localStorage.setItem(KEY, v); } catch (x) {}
      d.remove();
      if (v === "yes") loadClarity(); else if (window.clarity) location.reload();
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
    var v = null; try { v = localStorage.getItem(KEY); } catch (x) {}
    settingsLink();
    if (v === "yes") loadClarity(); else if (v !== "no") banner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
