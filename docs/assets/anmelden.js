// Schickt das Formular an MailerLite und leitet danach auf /danke/ weiter.
document.querySelectorAll('form[data-gruppe]').forEach(function (f) {
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = f.querySelector('.fehler');
    if (!/^https:\/\/assets\.mailerlite\.com\//.test(f.action)) {
      msg.textContent = 'Die Anmeldung ist gleich startklar. Bitte versuch es in Kürze nochmal 💕';
      msg.hidden = false; return;
    }
    var btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Einen Moment …';
    var d = new FormData(f); d.append('ml-submit', '1'); d.append('anticsrf', 'true');
    fetch(f.action, { method: 'POST', body: d, mode: 'no-cors' })
      .then(function () { location.href = '/danke/'; })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Gratis-PDF schicken ✨';
        msg.textContent = 'Das hat nicht geklappt. Prüf kurz deine Internetverbindung und versuch es nochmal.';
        msg.hidden = false;
      });
  });
});
