/* MamaSafely: Pop-up "Gratis-Notfallkarte" (E-Mail über Brevo, Double-Opt-in).
   Startet erst, wenn FORM_URL eingetragen ist (Brevo → Formular → Teilen → HTML-Code → action="…"). */
(function () {
  var FORM_URL = ""; // z. B. "https://5d34f946.sibforms.com/serve/…"
  var KEY = "ms-nk", PAUSE_TAGE = 7, NACH_SEK = 25, NACH_SCROLL = 0.5;
  if (!/^https:\/\/[a-z0-9-]+\.sibforms\.com\/serve\//.test(FORM_URL)) return;

  function gesehen() { try { var t = +localStorage.getItem(KEY); return t && (Date.now() - t < PAUSE_TAGE * 864e5); } catch (e) { return false; } }
  function merken(v) { try { localStorage.setItem(KEY, v || String(Date.now())); } catch (e) {} }
  function eingetragen() { try { return localStorage.getItem(KEY) === "fertig"; } catch (e) { return false; } }

  var box;
  function bauen() {
    box = document.createElement("div");
    box.id = "nk"; box.hidden = true;
    box.innerHTML =
      '<div class="nk-bg" data-zu></div>' +
      '<div class="nk-karte" role="dialog" aria-modal="true" aria-labelledby="nk-t">' +
      '<button type="button" class="nk-x" aria-label="Schließen" data-zu>✕</button>' +
      '<span class="nk-k">Gratis · zum Ausdrucken</span>' +
      '<h2 id="nk-t">Die <span class="mark">Notfallkarte</span> für den Kühlschrank</h2>' +
      '<p class="nk-l">Fieber-Warnzeichen, wen du wann anrufst und alle wichtigen Nummern auf einem Blatt. Wir schicken sie dir per Mail.</p>' +
      '<form method="post" action="' + FORM_URL + '">' +
      '<input type="text" name="VORNAME" autocomplete="given-name" placeholder="Vorname">' +
      '<input type="email" name="EMAIL" autocomplete="email" required placeholder="E-Mail-Adresse">' +
      '<label class="nk-ok"><input type="checkbox" name="OPT_IN" value="1" required> <span>Ja, schickt mir die Notfallkarte und ab und zu Tipps rund um Babyzeit und Kinderkrankheiten. Abmelden geht jederzeit. <a href="/datenschutz/">Datenschutz</a></span></label>' +
      '<input type="text" name="email_address_check" value="" hidden tabindex="-1" autocomplete="off"><input type="hidden" name="locale" value="de">' +
      '<button class="btn" type="submit">Notfallkarte schicken 💌</button><p class="nk-f" hidden></p></form>' +
      '<div class="nk-danke" hidden><h2>Fast geschafft 💕</h2><p>Schau in dein Postfach und tipp in der Mail auf <b>„Bestätigen“</b>. Danach kommt die Notfallkarte sofort. Keine Mail da? Schau im Spam-Ordner.</p><button type="button" class="btn" data-zu>Alles klar</button></div>' +
      '</div>';
    document.body.appendChild(box);
    box.addEventListener("click", function (e) { if (e.target.hasAttribute("data-zu")) zu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) zu(); });
    var f = box.querySelector("form");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var b = f.querySelector("button"), m = f.querySelector(".nk-f");
      b.disabled = true; b.textContent = "Einen Moment …";
      var d = new FormData(f); if (d.get("VORNAME")) d.append("FIRSTNAME", d.get("VORNAME"));
      fetch(FORM_URL + (FORM_URL.indexOf("?") < 0 ? "?" : "&") + "isAjax=1", { method: "POST", body: d, mode: "no-cors" })
        .then(function () {
          merken("fertig"); f.hidden = true; box.querySelector(".nk-l").hidden = true; box.querySelector("#nk-t").hidden = true; box.querySelector(".nk-k").hidden = true;
          box.querySelector(".nk-danke").hidden = false;
          if (window.fbq) window.fbq("track", "Lead", { content_name: "Notfallkarte" });
          if (window.ttq) window.ttq.track("SubmitForm", { content_name: "Notfallkarte" });
          if (window.clarity) window.clarity("event", "notfallkarte_eingetragen");
        })
        .catch(function () { b.disabled = false; b.textContent = "Notfallkarte schicken 💌"; m.textContent = "Das hat nicht geklappt. Prüf kurz deine Verbindung und versuch es nochmal."; m.hidden = false; });
    });
  }
  function auf(quelle) {
    if (!box) bauen();
    if (!box.hidden) return;
    box.hidden = false; document.documentElement.classList.add("nk-offen");
    if (quelle !== "klick") merken();
    if (window.clarity) window.clarity("event", "notfallkarte_popup_" + (quelle || "auto"));
  }
  function zu() { box.hidden = true; document.documentElement.classList.remove("nk-offen"); merken(eingetragen() ? "fertig" : ""); }

  // Feste Links/Buttons auf der Seite öffnen das Fenster immer
  document.querySelectorAll("[data-notfallkarte]").forEach(function (a) {
    a.hidden = false;
    a.addEventListener("click", function (e) { e.preventDefault(); auf("klick"); });
  });

  if (gesehen() || eingetragen()) return;
  var t = setTimeout(function () { auf("zeit"); }, NACH_SEK * 1000);
  function scroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0 && scrollY / h >= NACH_SCROLL) { clearTimeout(t); removeEventListener("scroll", scroll); auf("scroll"); }
  }
  addEventListener("scroll", scroll, { passive: true });
  // Nicht stören, solange jemand gerade auf "Kaufen" geht
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href*="checkout-ds24.com"]')) { clearTimeout(t); removeEventListener("scroll", scroll); } }, true);
})();
