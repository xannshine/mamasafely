// Schickt das Formular an Brevo und leitet danach auf /danke/ weiter.
document.querySelectorAll('form[data-gruppe]').forEach(function (f) {
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = f.querySelector('.fehler');
    if (!/^https:\/\/[a-z0-9-]+\.sibforms\.com\/serve\//.test(f.action)) {
      msg.textContent = 'Die Anmeldung ist gleich startklar. Bitte versuch es in Kürze nochmal';
      msg.hidden = false; return;
    }
    var btn = f.querySelector('button'), text = btn.textContent; btn.disabled = true; btn.textContent = 'Einen Moment …';
    var d = new FormData(f); if (d.get('VORNAME')) d.append('FIRSTNAME', d.get('VORNAME'));
    fetch(f.action + (f.action.indexOf('?') < 0 ? '?' : '&') + 'isAjax=1', { method: 'POST', body: d, mode: 'no-cors' })
      .then(function () {
        // Wer die Notfallkarte schon bestellt hat, sieht das Pop-up auf der Startseite nicht mehr
        if (f.dataset.gruppe === 'Notfallkarte') { try { localStorage.setItem('ms-notfallkarte', '1'); } catch (e) {} }
        location.href = '/danke/';
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = text;
        msg.textContent = 'Das hat nicht geklappt. Prüf kurz deine Internetverbindung und versuch es nochmal.';
        msg.hidden = false;
      });
  });
});
