{
  const $ = id => document.getElementById(id);

  // Preis: bis einschließlich 26.12.2026 Weihnachtspreis, danach automatisch 24,90 € (deutsche Zeit)
  const heute = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());
  window.MS_PREIS = heute <= '2026-12-26' ? 19.90 : 24.90;
  if (window.MS_PREIS > 20) {
    document.querySelectorAll('[data-preis]').forEach(e => { e.textContent = '24,90 €'; });
    document.querySelectorAll('[data-aktion]').forEach(e => e.remove());
  }

  // Links von Unterseiten auf „Über uns“ (/#ueber) klappen die Antwort auf
  if (location.hash === '#ueber') $('ueber').open = true;

  // Ampel-Beispiele, Wortlaut aus dem Ratgeber (Seiten 21, 27, 13)
  const AMPEL = [
    ['Dein Kind wird auf dem Arm und an der frischen Luft ruhiger und atmet leichter.',
     'Erster Anfall, der sich gebessert hat. Anfälle kommen wieder. Die Beschwerden belasten dein Kind stark oder werden nicht besser.',
     'Deutliche Atemnot. Die Haut zwischen den Rippen zieht sich beim Einatmen ein. Keine Besserung trotz Beruhigung und frischer Luft. Dein Kind wirkt apathisch, blass oder bläulich.'],
    ['Dein Kind trinkt, ist zwischendurch munter und das Fieber lässt sich senken.',
     'Dein Kind ist unter 1 Jahr. Trinkt zu wenig, wirkt schlapp, trockener Mund. Fieber über 3 Tage oder über 40 °C. Schmerzen trotz Schmerzmittel. Nach 10 Tagen nicht besser.',
     'Atemnot. Steifer Nacken. Plötzlich starke Kopfschmerzen. Krampfanfall. Lähmungen. Kaum ansprechbar.'],
    ['Dein Kind trinkt, spielt zwischendurch und wird nach ein paar Tagen langsam fitter.',
     'Fieber über 3 Tage (Babys früher). Teilnahmslos. Eitrige Beläge auf den Mandeln. Starke Ohrenschmerzen. Husten länger als 14 Tage. Schmerzen im Gesicht beim Husten.',
     'Atemnot. Steifer Nacken. Plötzliche Sehstörungen. Kann Arme oder Beine nicht mehr bewegen. Kaum ansprechbar.']
  ];
  const tabs = [0, 1, 2].map(i => $('t' + i));
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-pressed', t === tab));
    AMPEL[i].forEach((text, k) => { $('a' + k).textContent = text; });
  }));

  // Laufband anhalten
  $('stop').addEventListener('click', () => {
    const halt = document.querySelector('.band').classList.toggle('halt');
    $('stop').setAttribute('aria-pressed', halt);
  });

  // Seite vergrößern
  const lb = $('lb');
  document.querySelectorAll('#pages button').forEach(b => b.addEventListener('click', () => {
    const img = b.querySelector('img');
    $('lbi').src = img.src;
    $('lbi').alt = img.alt;
    lb.showModal();
  }));
  $('lbx').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

  // Kaufleiste am Handy: sichtbar nach dem ersten Button, weg im Kaufbereich
  const upd = () => {
    const k = $('kaufen').getBoundingClientRect();
    $('sticky').classList.toggle('on', $('herobtn').getBoundingClientRect().bottom < 0 && !(k.top < innerHeight && k.bottom > 0));
  };
  addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
}
