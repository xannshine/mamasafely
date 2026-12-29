{
  const $ = id => document.getElementById(id);

  // Preis für den Meta-/TikTok-Pixel (consent.js), muss zum Preis im HTML und bei Digistore passen
  window.MS_PREIS = 24.90;

  // Links von Unterseiten auf „Über uns“ (/#ueber) klappen die Antwort auf
  if (location.hash === '#ueber') $('ueber').open = true;

  // Ampel-Beispiele, Wortlaut aus dem Ratgeber (Seiten 21, 27, 13)
  const AMPEL = [
    ['Dein Kind wird auf dem Arm und an der frischen Luft ruhiger und atmet leichter.',
     'Erster Anfall, der sich gebessert hat. Anfälle kommen wieder. Die Beschwerden belasten dein Kind stark oder werden nicht besser.',
     'Deutliche Atemnot. Die Haut zwischen den Rippen zieht sich beim Einatmen ein. Keine Besserung trotz Beruhigung und frischer Luft. Dein Kind wirkt apathisch, blass oder bläulich.'],
    ['Dein Kind trinkt, ist zwischendurch munter und das Fieber lässt sich senken.',
     'Dein Kind ist unter 1 Jahr. Trinkt zu wenig, wirkt schlapp, trockener Mund. Fieber über 3 Tage (bei Kindern unter 2 Jahren schon über 1 Tag) oder über 40 °C. Schmerzen trotz Schmerzmittel. Nach 10 Tagen nicht besser.',
     'Atemnot. Steifer Nacken. Plötzlich starke Kopfschmerzen. Krampfanfall. Lähmungen. Kaum ansprechbar.'],
    ['Dein Kind trinkt, spielt zwischendurch und wird nach ein paar Tagen langsam fitter.',
     'Fieber über 3 Tage, bei Kindern unter 2 Jahren schon über 1 Tag, bei Babys unter 3 Monaten sofort ab 38 °C. Teilnahmslos. Eitrige Beläge auf den Mandeln. Starke Ohrenschmerzen. Husten länger als 14 Tage. Schmerzen im Gesicht beim Husten.',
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

  // Ratgeber zum Ausprobieren: läuft einmal von selbst, sobald er zu sehen ist. Antippen übernimmt.
  const schirm = $('schirm');
  const blatt = n => schirm.querySelector(`[data-blatt="${n}"]`);
  const finger = document.createElement('span');
  finger.className = 'finger';
  const HINT = { 2: 'Tippe auf Pseudokrupp', 20: 'Tippe auf „Direkt zur Ampel“', 26: 'Tippe auf „Direkt zur Ampel“', 21: 'Zurück mit „Zur Übersicht“', 27: 'Zurück mit „Zur Übersicht“' };
  const zeige = n => {
    schirm.querySelectorAll('.blatt').forEach(b => { b.hidden = b !== blatt(n); });
    schirm.scrollTop = n === 2 ? blatt(2).offsetHeight * .345 : 0;
    $('probier').textContent = HINT[n];
    finger.classList.remove('tipp');
    const ziel = blatt(n).querySelector('[data-zu]');
    finger.style.top = parseFloat(ziel.style.top) + parseFloat(ziel.style.height) / 2 + '%';
    finger.style.left = n === 2 ? '60%' : n % 2 ? '79%' : '84%';
    finger.style.marginTop = n === 2 ? '' : '6px';
    blatt(n).append(finger);
    const schritt = n === 2 ? 0 : n % 2 ? 2 : 1;
    [...$('schritte').children].forEach((li, i) => li.classList.toggle('an', i === schritt));
  };
  let selbst = true, uhr = [];
  const stopp = () => { selbst = false; uhr.forEach(clearTimeout); finger.classList.remove('tipp'); };
  schirm.addEventListener('pointerdown', stopp);
  schirm.addEventListener('click', e => {
    const b = e.target.closest('[data-zu]');
    stopp();
    if (b) zeige(+b.dataset.zu);
    else if (!blatt(2).hidden) $('probier').textContent = 'Hier offen: Pseudokrupp, Hand-Mund-Fuß';
  });
  const tipp = (zu, ms) => uhr.push(setTimeout(() => {
    finger.classList.add('tipp');
    uhr.push(setTimeout(() => zeige(zu), 1000));
  }, ms));
  zeige(2);
  addEventListener('load', () => { if (!blatt(2).hidden) zeige(2); });
  new IntersectionObserver((e, io) => {
    if (!e[0].isIntersecting) return;
    io.disconnect();
    if (!selbst || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    tipp(20, 1200); tipp(21, 5000); tipp(2, 9500);
  }, { threshold: .6 }).observe(schirm);

  // „Ratgeber ansehen“: zum Kaufkasten, dessen Unterkante genau auf der Unterkante des Bildschirms liegt.
  // Nach dem Scrollen einmal nachmessen, weil Safari dabei seine Leiste ein- oder ausblenden kann.
  $('herobtn').addEventListener('click', e => {
    e.preventDefault();
    // Safari ab iOS 26: Die Seite ist auch unter der schwebenden Leiste zu sehen, innerHeight endet aber darüber.
    // 29 = Statusleiste (62) minus 33, ausgemessen an Tinos iPhone (402 x 874). Browser in Instagram/TikTok haben kein „Version/“.
    const safari = /iPhone.*Version\/(\d+).*Safari/.exec(navigator.userAgent);
    const rand = () => safari && +safari[1] >= 26 && innerHeight > innerWidth ? Math.max(innerHeight, screen.height - 29) : innerHeight;
    const rest = () => {
      const k = $('kaufen').getBoundingClientRect();
      if (innerWidth <= 820) return Math.round(k.bottom - rand());
      // Am Computer: Kasten samt Bogenkante mittig. In niedrigen Fenstern zählt, dass Kaufknopf und Zahlarten zu sehen sind.
      const oben = $('kaufen').previousElementSibling.getBoundingClientRect().top;
      const text = $('kaufen').firstElementChild.getBoundingClientRect();
      return Math.round(text.height + 48 <= innerHeight ? (oben + k.bottom - innerHeight) / 2 : text.bottom + 24 - innerHeight);
    };
    const weich = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth';
    let frei = true, alt = null, ruhig = 0;
    const stopp = () => { frei = false; };
    ['touchstart', 'wheel', 'keydown'].forEach(n => addEventListener(n, stopp, { passive: true, once: true }));
    scrollBy({ top: rest(), behavior: weich });
    const uhr = setInterval(() => {
      if (!frei) return clearInterval(uhr);
      ruhig = scrollY === alt ? ruhig + 1 : 0;
      alt = scrollY;
      if (ruhig < 3) return;
      clearInterval(uhr);
      if (Math.abs(rest()) > 1) scrollBy({ top: rest(), behavior: weich });
    }, 100);
  });

  // Kaufleiste am Handy: sichtbar nach dem ersten Button, weg im Kaufbereich
  const upd = () => {
    const k = $('kaufen').getBoundingClientRect();
    $('sticky').classList.toggle('on', $('herobtn').getBoundingClientRect().bottom < 0 && !(k.top < innerHeight && k.bottom > 0));
  };
  addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
}

// Rückmeldungen: ab 2 Kacheln wischbar, ab 4 laufen sie langsam nach links durch
(()=>{const u=document.getElementById("kacheln");if(!u)return;const n=u.children.length;
if(n<2)return;u.closest("section").classList.add("viele");u.tabIndex=0;
if(n<4||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
const kopien=[...u.children].map(k=>{const c=k.cloneNode(true);c.setAttribute("aria-hidden","true");u.append(c);return c});
let x=0,zuletzt=0,aus=false,ruhe=0,maus=false;
const b=document.createElement("button");b.type="button";b.className="halt";b.textContent="Anhalten";
b.onclick=()=>{aus=!aus;b.textContent=aus?"Weiterlaufen":"Anhalten"};u.after(b);
const pause=()=>{ruhe=performance.now()+3000};
["pointerdown","touchstart","touchmove","wheel","keydown"].forEach(e=>u.addEventListener(e,pause,{passive:true}));
u.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")maus=true});u.addEventListener("pointerleave",()=>{maus=false});
const lauf=t=>{const dt=Math.min(t-zuletzt,50);zuletzt=t;const weg=kopien[0].offsetLeft-u.children[0].offsetLeft;
if(aus||maus||t<ruhe||u.contains(document.activeElement)&&document.activeElement.matches(":focus-visible"))x=u.scrollLeft;
else{x+=dt*.028;if(x>=weg)x-=weg;u.scrollLeft=x}
requestAnimationFrame(lauf)};requestAnimationFrame(lauf)})();
