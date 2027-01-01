/* MamaSafely: Pop-up „Gratis-Notfallkarte“ (E-Mail über Brevo, Double-Opt-in).
   Aus, solange FORM_URL leer ist. Adresse: Brevo > Formular > Teilen > HTML > action="…".
   Erscheint höchstens einmal pro Person: nach 30 Sekunden oder wenn sie weit gescrollt hat. */
(function () {
  var FORM_URL = "https://5d34f946.sibforms.com/serve/MUIFACPM2OyoNl9YJ9b4odYOgNAoEPIPqigYt4pU4NLdQOLEa9kaKfXTOTMMqcfUNahr1dT7j2y7x5_NzaHNx390e5tyviMNvj1l0AyYv0gbwi_jeUyKRjWVgNeahOxy7B3c4KaV7Y_d-0Zm_nfOvWUzfbC1j1wn_ylPIkrUEx-SKUez9sX3ruttyTf4bbIdzwBNSqmwE8uHcWM-mQ==";
  var KEY = "ms-notfallkarte", NACH_SEK = 30, NACH_SCROLL = 0.6, RUHE_MS = 3000;
  if (!/^https:\/\/[a-z0-9-]+\.sibforms\.com\/serve\//.test(FORM_URL)) return;

  function gesehen() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
  function merken() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  function clarity(name) { if (window.clarity) window.clarity("event", name); }

  var css = document.createElement("link");
  css.rel = "stylesheet"; css.href = "/assets/notfallkarte.css?v=1";
  document.head.appendChild(css);

  var box, KNOPF = "Notfallkarte schicken";
  function bauen() {
    box = document.createElement("dialog");
    box.id = "nk"; box.setAttribute("aria-labelledby", "nk-t");
    box.innerHTML =
      '<div class="nk-in">' +
      '<div class="nk-bild"><img src="/assets/notfallkarte.jpg?v=1" alt=""></div>' +
      '<div class="nk-txt"><h2 id="nk-t" tabindex="-1" autofocus>Gratis: die Notfallkarte für den Kühlschrank</h2>' +
      '<p>Warnzeichen bei Fieber, wen du wann anrufst und Platz für deine wichtigen Nummern.</p>' +
      '<form method="post">' +
      '<label class="nk-f" for="nk-name">Vorname (freiwillig)</label><input id="nk-name" type="text" name="VORNAME" autocomplete="given-name">' +
      '<label class="nk-f" for="nk-mail">E-Mail</label><input id="nk-mail" type="email" name="EMAIL" autocomplete="email" required>' +
      '<label class="nk-ok"><input type="checkbox" name="OPT_IN" value="1" required><span>Ja, schickt mir die Notfallkarte und ab und zu Tipps rund um Babyzeit und Kinderkrankheiten sowie Infos zu eurem Ratgeber. Abmelden geht jederzeit. <a href="/datenschutz/" target="_blank">Datenschutz</a></span></label>' +
      '<input type="text" name="email_address_check" value="" hidden tabindex="-1" autocomplete="off"><input type="hidden" name="locale" value="de">' +
      '<p class="nk-fehler" role="alert" hidden></p>' +
      '<button class="btn" type="submit">' + KNOPF + '</button></form></div>' +
      '<div class="nk-txt nk-danke" hidden><h2 tabindex="-1">Fast geschafft</h2>' +
      '<p>Schau in dein Postfach und bestätige kurz deine E-Mail-Adresse. Danach bekommst du die Notfallkarte sofort.</p>' +
      '<p><b>Keine Mail da? Schau im Spam-Ordner.</b> Gerade bei web.de und GMX kann sie dort landen. Markiere sie dann als „Kein Spam“.</p>' +
      '<button type="button" class="btn" data-zu>Alles klar</button></div>' +
      '<button type="button" class="nk-x" aria-label="Schließen" data-zu><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15"/></svg></button>' +
      '</div>';
    document.body.appendChild(box);
    box.addEventListener("click", function (e) { if (e.target === box || e.target.closest("[data-zu]")) box.close(); });

    var f = box.querySelector("form"), knopf = f.querySelector(".btn"), fehler = f.querySelector(".nk-fehler");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      knopf.disabled = true; knopf.textContent = "Einen Moment …"; fehler.hidden = true;
      var d = new FormData(f); if (d.get("VORNAME")) d.append("FIRSTNAME", d.get("VORNAME"));
      fetch(FORM_URL + (FORM_URL.indexOf("?") < 0 ? "?" : "&") + "isAjax=1", { method: "POST", body: d, mode: "no-cors" })
        .then(function () {
          var danke = box.querySelector(".nk-danke");
          f.parentNode.hidden = true; danke.hidden = false; danke.querySelector("h2").focus();
          box.setAttribute("aria-label", "Fast geschafft"); box.removeAttribute("aria-labelledby");
          if (window.fbq) window.fbq("track", "Lead", { content_name: "Notfallkarte" });
          if (window.ttq) window.ttq.track("SubmitForm", { content_name: "Notfallkarte" });
          clarity("notfallkarte_eingetragen");
        })
        .catch(function () {
          knopf.disabled = false; knopf.textContent = KNOPF;
          fehler.textContent = "Das hat nicht geklappt. Prüf kurz deine Internetverbindung und versuch es nochmal."; fehler.hidden = false;
        });
    });
  }
  function auf(quelle) {
    if (!box) bauen();
    if (box.open) return;
    box.showModal(); merken(); stopp();
    clarity("notfallkarte_auf_" + quelle);
  }

  // Fester Kasten unten auf der Seite: öffnet das Fenster jederzeit
  document.querySelectorAll("[data-notfallkarte]").forEach(function (k) {
    k.hidden = false;
    k.querySelector("button").addEventListener("click", function () { auf("kasten"); });
  });

  // Von selbst: nur wenn noch nie gesehen und nicht aus unseren eigenen Mails gekommen
  var uhr, sek = 0, weit = false, letzterTipp = 0;
  function stopp() { clearInterval(uhr); }
  if (new URLSearchParams(location.search).get("utm_source") === "brevo") merken();
  if (gesehen()) return;

  // Wer auf Kaufen tippt, wird nicht mehr gestört. Sprung zum Kaufkasten: Ruhe für diesen Besuch.
  document.addEventListener("click", function (e) {
    letzterTipp = Date.now();
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    if (a.hostname === "www.checkout-ds24.com") { merken(); stopp(); }
    else if (a.getAttribute("href") === "#kaufen") stopp();
  }, true);

  function stoert() {
    var k = document.getElementById("kaufen").getBoundingClientRect();
    return document.hidden || Date.now() - letzterTipp < RUHE_MS || (k.top < innerHeight && k.bottom > 0) ||
      document.querySelector("dialog[open], #ms-wahl:not(.mw-klein)");
  }
  uhr = setInterval(function () {
    if (gesehen()) { stopp(); return; } // z. B. in einem zweiten Tab
    if (!document.hidden) sek++;
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0 && scrollY / h >= NACH_SCROLL) weit = true;
    if ((sek >= NACH_SEK || weit) && !stoert()) auf(sek >= NACH_SEK ? "zeit" : "scroll");
  }, 1000);
})();
