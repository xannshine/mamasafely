// Echte Seiten (Startseite und Themenbereiche). Gebaut von live.py, nicht in docs/ ändern.
{
  const $ = i => document.getElementById(i), auf = $('auf'), menue = $('menue'), lupe = $('lupe');
  const stell = an => { menue.classList.toggle('an', an); auf.setAttribute('aria-expanded', an); };
  const suchauf = an => { $('suchf').classList.toggle('an', an); lupe.setAttribute('aria-expanded', an); if (an) { stell(false); $('such').focus(); } else $('fund').hidden = true; };
  lupe.addEventListener('click', () => suchauf(!$('suchf').classList.contains('an')));
  auf.addEventListener('click', () => { suchauf(false); stell(!menue.classList.contains('an')); });
  menue.addEventListener('click', () => stell(false));

  // Am Handy eingeklappt, am Rechner immer offen
  const schmal = matchMedia('(max-width:820px)'), klapp = () => document.querySelectorAll('.klapp').forEach(d => d.open = !schmal.matches);
  schmal.addEventListener('change', klapp); klapp();

  // Link auf einen Tipp (#tipp-1) klappt ihn auf
  const tipp = () => { const d = /^#tipp-\d$/.test(location.hash) && $(location.hash.slice(1)); if (d) { d.open = true; d.scrollIntoView({ behavior: 'instant' }); } };
  addEventListener('hashchange', tipp); tipp();

  // Seiten vergrößern
  const gross = $('gross'), gb = $('gb');
  for (const b of document.querySelectorAll('.seiten button')) b.addEventListener('click', () => {
    const i = b.querySelector('img'); gb.src = i.src; gb.alt = i.alt; gross.showModal(); gross.scrollTop = 0;
  });
  $('zu').addEventListener('click', () => gross.close());
  gross.addEventListener('click', e => { if (e.target === gross) gross.close(); });

  // Warteliste Schlafratgeber: schickt an Brevo, danach kommt die Bestätigungsmail
  const f = $('bescheid');
  if (f) {
    const btn = f.querySelector('button'), fehler = f.querySelector('.fehler');
    f.addEventListener('submit', e => {
      e.preventDefault(); btn.disabled = true; btn.textContent = 'Einen Moment …'; fehler.hidden = true;
      fetch(f.action + '?isAjax=1', { method: 'POST', body: new FormData(f), mode: 'no-cors' }).then(() => {
        f.hidden = true; const d = $('fast'); d.hidden = false; d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center' });
        if (window.fbq) fbq('track', 'Lead', { content_name: 'Schlafratgeber Warteliste' });
        if (window.ttq) ttq.track('SubmitForm', { content_name: 'Schlafratgeber Warteliste' });
        if (window.clarity) clarity('event', 'schlaf_warteliste');
      }).catch(() => {
        btn.disabled = false; btn.textContent = 'Sag mir Bescheid'; fehler.hidden = false;
        fehler.textContent = 'Das hat nicht geklappt. Prüf kurz deine Internetverbindung und versuch es nochmal.';
      });
    });
    if (new URLSearchParams(location.search).has('angemeldet')) { $('geschafft').hidden = false; f.hidden = true; }
  }

  // Suche: läuft nur im Browser, nichts wird verschickt
  const el = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x) e.textContent = x; return e; };
  const fund = $('fund'), feld = $('such'), KRANK = '/ratgeber/';
  const LISTE = { Notfallkarte: 'notfallkarte', 'Checkliste Kliniktasche': 'kliniktasche', 'Checkliste Erstausstattung': 'liste' };
  const TIPP = [[/fieb|temperatur|39|38/, '/krank/#tipp-1', "Mein Baby hat Fieber"],
    [/hust|erk(ä|ae)lt|schnupf|krupp/, '/krank/#tipp-2', "Mein Kind hustet"],
    [/erbr|durchfall|spuck|magen|kotz/, '/krank/#tipp-3', "Mein Kind erbricht oder hat Durchfall"],
    [/wach|st(ü|ue)nd|schl(a|ä|ae)f/, '/schlaf/#tipp-1', "Mein Baby wacht ständig auf"],
    [/\barm\b|ablegen|hinlegen/, '/schlaf/#tipp-2', "Mein Baby schläft nur auf dem Arm ein"],
    [/hellwach|munter/, '/schlaf/#tipp-3', "Mein Kind ist nachts hellwach"],
    [/klinik|geburt|tasche/, '/schwanger/#tipp-1', "Was gehört in die Kliniktasche?"],
    [/ausstatt|schwanger|kaufen|bodys?/, '/schwanger/#tipp-2', "Was braucht mein Baby am Anfang wirklich?"],
    [/notf|notruf/, '/vorsorge/#tipp-1', "Was gehört auf die Notfallkarte?"],
    [/oma|babysitter/, '/vorsorge/#tipp-2', "Was sollen Oma und der Babysitter wissen?"]];
  const mit = (href, titel, klein, bild, frei) => {
    const a = el('a'); a.href = href;
    if (bild) { const b = el('img'); b.src = bild; b.alt = ''; a.append(b); }
    const t = el('span', '', titel); if (klein) t.append(el('small', '', klein)); a.append(t);
    if (frei) a.append(el('span', 'frei', frei)); return a;
  };
  // Kennung der Anzeige (utm) auch an Suchtreffer hängen, wie herkunft.js bei festen Links
  const kennung = h => { const q = [...new URLSearchParams(location.search)].filter(x => /^utm_/.test(x[0])); if (!q.length || /^tel:/.test(h)) return h; const u = new URL(h, location.href); q.forEach(x => u.searchParams.set(x[0], x[1])); return u.href; };
  const zu = (h, ...r) => mit(kennung(h), ...r);
  const such = () => {
    const e = suche(feld.value), q = feld.value.toLowerCase(); fund.hidden = !e; fund.replaceChildren(); if (!e) return;
    const T = e.R.filter(p => p.art === 'k'), G = e.R.filter(p => p.art === 'g'), S = TIPP.filter(t => t[0].test(q)).slice(0, 2);
    if (e.not) { const a = zu('tel:112', 'Ist es ein Notfall? Ruf sofort die 112', 'Bei Atemnot, blauen Lippen, Krampfanfall oder wenn dein Kind kaum wach wird'); a.className = 'rot'; fund.append(a); }
    if (e.selbst) fund.append(zu('tel:08001110111', 'Du kannst nicht mehr? 0800 111 0 111', 'TelefonSeelsorge, rund um die Uhr, anonym und kostenlos'));
    if (S.length) { fund.append(el('h3', '', 'Sofort lesen')); for (const t of S) fund.append(zu(t[1], t[2], 'Die wichtigsten Tipps', '', 'Kostenlos')); }
    if (T.length) { fund.append(el('h3', '', 'Themen im Ratgeber')); for (const p of T.slice(0, 4)) fund.append(zu(KRANK, p.titel, 'Kind krank? Was jetzt hilft')); }
    else if (!G.length && !S.length && !e.selbst) fund.append(el('p', '', 'Zu „' + feld.value.trim() + '“ haben wir noch nichts. Vielleicht hilft dir das:'));
    if (T.length || !(G.length || S.length || e.selbst)) fund.append(el('h3', '', 'Ratgeber'), zu(KRANK, 'Kind krank? Was jetzt hilft', '12 Kinderkrankheiten mit Ampel', '/assets/neu/krank.jpg'));
    if (G.length) { fund.append(el('h3', '', 'Gratis')); for (const p of G) fund.append(zu('/' + LISTE[p.titel] + '/', p.titel, 'PDF zum Ausdrucken')); }
  };
  feld.oninput = such; feld.onfocus = such;
  $('suchf').onsubmit = e => { e.preventDefault(); feld.blur(); };
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#suchf')) fund.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { suchauf(false); stell(false); } });
  fund.addEventListener('click', e => { if (e.target.closest('a')) { suchauf(false); feld.blur(); setTimeout(tipp, 0); } });

  // Kaufknopf bleibt am Handy unten sichtbar, sobald der Kaufkasten vorbei ist
  const fest = $('fest'), k = document.querySelector('.kasten a.btn');
  const kauf = () => {
    fest.hidden = k.getBoundingClientRect().bottom > 100;
    if (!fest.hidden && !fest.firstChild) fest.append(el('b', '', k.closest('.ktxt').querySelector('.preis').firstChild.textContent), k.cloneNode(true));
  };
  if (k) addEventListener('scroll', kauf, { passive: true });
}
