// Bewertungsseite: schickt das Formular an Form.taxi. Keine Cookies, keine Statistik, kein Pixel.
{
  const $ = id => document.getElementById(id);
  const f = $('f');
  const WORT = ['', 'Gar nicht hilfreich', 'Wenig hilfreich', 'Teils hilfreich', 'Hilfreich', 'Sehr hilfreich'];
  // Nur bei Änderungen am Einwilligungstext hochzählen, damit nachweisbar bleibt, wem zugestimmt wurde
  const EINWILLIGUNG = '2026-12-27';
  const zeichen = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), n => zeichen[n % zeichen.length]).join('');
  document.documentElement.classList.add('js');

  const stand = () => {
    const n = Number((f.querySelector('[name=Sterne]:checked') || {}).value || 0);
    document.querySelectorAll('#reihe label').forEach((l, i) => l.classList.toggle('an', i < n));
    if (n) {
      f.classList.add('offen');
      $('wort').textContent = WORT[n];
      $('wort').classList.add('da');
    }
    f.classList.toggle('ja', $('e').checked);
  };
  f.addEventListener('change', stand);
  stand(); // Browser stellen Eingaben nach „Zurück“ wieder her

  const fehler = (text, feld) => {
    $('fehler').textContent = text;
    $('m').setAttribute('aria-invalid', feld === $('m'));
    if (feld) feld.focus();
  };

  f.addEventListener('submit', async e => {
    e.preventDefault();
    fehler('');
    if (f.elements.website.value) return; // Falle für Spam-Programme
    if ($('e').checked && $('m').value && !$('m').checkValidity()) {
      return fehler('Bitte prüf die E-Mail-Adresse oder lass das Feld leer.', $('m'));
    }
    const d = new FormData(f);
    d.delete('website');
    if ($('e').checked) d.set('Einwilligungstext', EINWILLIGUNG);
    else { d.set('Veroeffentlichen', 'nein'); d.delete('Kauf-E-Mail'); }
    d.set('Code', code);

    $('los').disabled = true;
    $('los').textContent = 'Einen Moment …';
    try {
      if (!window.MS_ENTWURF) {
        const r = await fetch(f.getAttribute('action'), { method: 'POST', body: d, headers: { Accept: 'application/json' } });
        const a = await r.json();
        if (!r.ok || !a.success) throw new Error(a.error || r.status);
      }
      f.hidden = true;
      $('danke').hidden = false;
      $('code').textContent = code;
      $('unter').hidden = true;
      $('titel').textContent = 'Danke, deine Bewertung ist da.';
      scrollTo(0, 0);
      $('titel').focus({ preventScroll: true });
    } catch (x) {
      fehler('Das hat nicht geklappt. Prüf kurz deine Internetverbindung und versuch es nochmal. Deine Angaben sind noch da.');
    }
    $('los').disabled = false;
    $('los').textContent = 'Bewertung abschicken';
  });
}
