// Schickt das Formular an Brevo und leitet danach auf /danke/ weiter.
document.querySelectorAll('form[data-gruppe]').forEach(function (f) {
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = f.querySelector('.fehler');
    if (!/^https:\/\/[a-z0-9-]+\.sibforms\.com\/serve\//.test(f.action)) {
      msg.textContent = 'Die Anmeldung ist gleich startklar. Bitte versuch es in Kürze nochmal 💕';
      msg.hidden = false; return;
    }
    var btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Einen Moment …';
    var d = new FormData(f); if (d.get('VORNAME')) d.append('FIRSTNAME', d.get('VORNAME'));
    fetch(f.action + (f.action.indexOf('?') < 0 ? '?' : '&') + 'isAjax=1', { method: 'POST', body: d, mode: 'no-cors' })
      .then(function () { location.href = '/danke/'; })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Gratis-PDF schicken ✨';
        msg.textContent = 'Das hat nicht geklappt. Prüf kurz deine Internetverbindung und versuch es nochmal.';
        msg.hidden = false;
      });
  });
});
