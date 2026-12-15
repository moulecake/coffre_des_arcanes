// ============================================================
// CARTE D'OBJET EN MODALE (chantier Objets MCC) — UN seul gabarit, rempli depuis data/objets.js.
//   CarteObjet.init({ objets: OBJETS, meta: OBJETS_META, base: 'data/svg/', onOuvrir: id => {} })  puis  CarteObjet.ouvrir('obj-0459')
// Le SVG de l'objet est chargé à la demande (fetch) et gardé en mémoire. Le contour est généré selon la rareté par cadreRune()
// (DA « Trait Runique » : traits fins translucides, runes en texte, ornements de plus en plus riches de C à A ; halo en CSS).
// Fenêtre : position:fixed directement sous <body>, role="dialog", focus piégé, Échap / clic hors carte / retour natif (Nav) pour fermer.
// Aucune dépendance à script.js : utilisable dans le jeu et dans le banc d'essai (maquettes/objets.html).
// CHROMATIQUES : CarteObjet.ouvrir('obj-0459c') = même objet, version chromatique (voile irisé qui glisse avec l'inclinaison, filigrane,
// cadre irisé, scintillements). INCLINAISON 3D de TOUTES les cartes : souris (PC) ou gyroscope (téléphone, autorisation iPhone au 1er toucher).
// PERF (règles v2.a3.39) : seulement transform/opacity, mises à jour groupées par image (rAF), écouteurs retirés à la fermeture ;
// coupé en Mode optimisé (html.perf-lite) et si l'appareil demande moins d'animations.
// ============================================================
const CarteObjet = (() => {
  const RGB = { C: '148,163,184', PC: '74,222,128', R: '34,211,238', TR: '168,85,247', L: '249,115,22', A: '225,29,72' };
  const RAR = { C: 'Commun', PC: 'Peu commun', R: 'Rare', TR: 'Très rare', L: 'Légendaire', A: 'Artefact' };
  const TYPE = { arme: 'Arme', armure: 'Armure', anneau: 'Anneau', potion: 'Potion', parchemin: 'Parchemin', baguette: 'Baguette', baton: 'Bâton', sceptre: 'Sceptre', merveilleux: 'Objet merveilleux' };
  const FORME = { epee: 'Épée', baton: 'Bâton', fiole: 'Fiole', carte: 'Cartes', armure: 'Armure', ecu: 'Écu', de: 'Dé', fer: 'Fers', eventail: 'Éventail', fleche: 'Flèche' };
  const ELEM = { necrotique: 'nécrotique', radiant: 'radiant', psychique: 'psychique' };
  const REC = { semaine: 'par semaine', decade: 'tous les 10 jours', aube:'à l\'aube', crepuscule: 'au crépuscule', lune: 'à la pleine lune', jamais: 'sans recharge' };
  const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let byId = {}, meta = null, base = 'data/svg/', onOuvrir = null, ov = null, opener = null;
  const svgCache = {};

  // ---------- Contour par rareté (viewBox 250×350, la carte garde un format fixe 5:7) ----------
  function cadreRune(r) {
    const c = RGB[r] || RGB.C, C = a => 'rgba(' + c + ',' + a + ')', W = 250, H = 350;
    const rn = (s, n) => Array.from({ length: n }, (_, i) => RUNES[(s * 7 + i * 5) % RUNES.length]).join(' ');
    const lvl = ['C', 'PC', 'R', 'TR', 'L', 'A'].indexOf(r);
    let s = '<rect x="6" y="6" width="238" height="338" rx="13" fill="none" stroke="' + C(lvl >= 4 ? .75 : .5) + '" stroke-width="' + (lvl >= 4 ? 1.5 : 1.2) + '"/>';
    if (lvl >= 2) s += '<rect x="11" y="11" width="228" height="328" rx="9" fill="none" stroke="' + C(.25) + '" stroke-width="1"' + (lvl >= 4 ? ' stroke-dasharray="2 4"' : '') + '/>';
    if (lvl >= 1) {   // équerres d'angle
      const L = lvl >= 3 ? 26 : 18;
      [[6, 6, 1, 1], [244, 6, -1, 1], [6, 344, 1, -1], [244, 344, -1, -1]].forEach(([x, y, sx, sy]) => {
        s += '<path d="M' + (x + sx * 2) + ' ' + (y + sy * L) + ' V' + (y + sy * 2) + ' H' + (x + sx * L) + '" fill="none" stroke="' + C(.85) + '" stroke-width="1.6" stroke-linecap="round"/>';
        if (lvl >= 3) s += '<path d="M' + (x + sx * 9) + ' ' + (y + sy * 16) + ' L' + (x + sx * 16) + ' ' + (y + sy * 9) + '" stroke="' + C(.5) + '" stroke-width="1"/><circle cx="' + (x + sx * 9) + '" cy="' + (y + sy * 9) + '" r="2.4" fill="' + C(.2) + '" stroke="' + C(.75) + '" stroke-width="1"/>';
        if (lvl >= 4) s += '<path d="M' + (x + sx * 30) + ' ' + (y + sy * 5) + ' q' + (sx * 8) + ' ' + (sy * 8) + ' ' + (sx * 16) + ' 0 M' + (x + sx * 5) + ' ' + (y + sy * 30) + ' q' + (sx * 8) + ' ' + (sy * 8) + ' 0 ' + (sy * 16) + '" fill="none" stroke="' + C(.55) + '" stroke-width="1"/>';
      });
    }
    if (lvl >= 2) {   // runes au milieu des bords (sur une pastille sombre qui coupe le filet)
      const mids = [[125, 9, 0], [125, 345, 0], [8.5, 175, -90], [241.5, 175, 90]];
      const n = lvl >= 3 ? 3 : 1;
      mids.forEach(([x, y, rot], i) => {
        const w = n === 1 ? 14 : 34;
        s += '<g transform="rotate(' + rot + ' ' + x + ' ' + y + ')"><rect x="' + (x - w / 2) + '" y="' + (y - 5) + '" width="' + w + '" height="10" fill="#090c16"/>'
          + '<text class="co-rn" x="' + x + '" y="' + (y + 3) + '" text-anchor="middle" font-size="8" font-family="serif" fill="' + C(.8) + '" style="animation-delay:' + (i * .7) + 's">' + rn(i + lvl, n) + '</text></g>';
      });
    }
    if (lvl >= 4) {   // légendaire et artefact : runes sur tout le pourtour (bande intérieure) + médaillon en tête
      s += '<path id="co-pp-' + r + '" d="M30 18 H220 A10 10 0 0 1 230 28 V322 A10 10 0 0 1 220 332 H30 A10 10 0 0 1 20 322 V28 A10 10 0 0 1 30 18 Z" fill="none"/>'
        + '<text font-size="6" font-family="serif" fill="' + C(.32) + '" letter-spacing="5"><textPath href="#co-pp-' + r + '">' + rn(lvl, 60) + '</textPath></text>';
    }
    if (lvl === 4) s += '<circle cx="125" cy="6" r="7" fill="#090c16" stroke="' + C(.85) + '" stroke-width="1.3"/><path d="M125 1.5 L129.5 6 L125 10.5 L120.5 6 Z" fill="' + C(.35) + '" stroke="' + C(.9) + '" stroke-width=".8"/>';
    if (lvl === 5) {  // ARTEFACT : cadre unique — sceaux tournants en tête et en pied, rouages au trait dans les angles, filet qui court
      const gear = (x, y, rr, cls) => { let t = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; t += 'M' + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1) + 'L' + (x + Math.cos(a) * (rr + 3)).toFixed(1) + ' ' + (y + Math.sin(a) * (rr + 3)).toFixed(1); }
        return '<g class="' + cls + '" style="transform-origin:' + x + 'px ' + y + 'px"><circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="#090c16" stroke="' + C(.7) + '" stroke-width="1"/><path d="' + t + '" stroke="' + C(.7) + '" stroke-width="1.5" stroke-linecap="round"/><circle cx="' + x + '" cy="' + y + '" r="' + (rr * .4) + '" fill="none" stroke="' + C(.5) + '" stroke-width="1"/></g>'; };
      const sceau = (y, cls) => '<g class="' + cls + '" style="transform-origin:125px ' + y + 'px"><circle cx="125" cy="' + y + '" r="13" fill="#090c16" stroke="' + C(.9) + '" stroke-width="1.3"/><circle cx="125" cy="' + y + '" r="9.5" fill="none" stroke="' + C(.4) + '" stroke-width="1" stroke-dasharray="1.5 2.5"/>'
        + Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return '<text x="' + (125 + Math.cos(a) * 9.5).toFixed(1) + '" y="' + (y + 2 + Math.sin(a) * 9.5).toFixed(1) + '" text-anchor="middle" font-size="5" font-family="serif" fill="' + C(.85) + '">' + RUNES[(i * 4 + 3) % RUNES.length] + '</text>'; }).join('') + '</g>'
        + '<path d="M125 ' + (y - 4) + ' L129 ' + y + ' L125 ' + (y + 4) + ' L121 ' + y + ' Z" fill="' + C(.5) + '"/>';
      s += '<rect class="co-run" x="3" y="3" width="244" height="344" rx="15" fill="none" stroke="' + C(.6) + '" stroke-width="1" stroke-dasharray="14 10 2 10"/>'
        + gear(17, 17, 6, 'co-g1') + gear(233, 17, 6, 'co-g2') + gear(17, 333, 6, 'co-g2') + gear(233, 333, 6, 'co-g1') + sceau(8, 'co-s1') + sceau(342, 'co-s2');
    }
    return '<svg class="co-frame" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' + s + '</svg>';
  }

  // ---------- Pictos au trait des pastilles ----------
  const ICO = {
    harmo: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6" cy="8" r="3.5"/><circle cx="10" cy="8" r="3.5"/></svg>',
    charges: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 1.5 4 9h4l-1 5.5L12 7H8z"/></svg>',
    conso: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8C6 5 4 7.2 4 9.6a4 4 0 0 0 8 0C12 7.2 10 5 8 1.8z"/></svg>',
    perm: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 5.2C2.2 5.2 2.2 10.8 5 10.8 7.4 10.8 8.6 5.2 11 5.2 13.8 5.2 13.8 10.8 11 10.8 8.6 10.8 7.4 5.2 5 5.2z"/></svg>',
    elem: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2 13 8 8 14 3 8z"/></svg>'
  };

  // filigrane : rosace de runes et volutes au trait, très pâle (statique)
  function filigrane() {
    let s = '<svg class="co-fili" viewBox="0 0 250 350" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.07)" stroke-width=".8">';
    for (let i = 0; i < 12; i++) s += '<path d="M125 175 C' + (125 + 70 * Math.cos(i / 12 * 6.283)) + ' ' + (175 + 70 * Math.sin(i / 12 * 6.283)) + ' ' + (125 + 120 * Math.cos((i + .5) / 12 * 6.283)) + ' ' + (175 + 120 * Math.sin((i + .5) / 12 * 6.283)) + ' ' + (125 + 150 * Math.cos((i + 1) / 12 * 6.283)) + ' ' + (175 + 150 * Math.sin((i + 1) / 12 * 6.283)) + '"/>';
    s += '<circle cx="125" cy="175" r="58"/><circle cx="125" cy="175" r="96" stroke-dasharray="1 5"/></g>';
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; s += '<text x="' + (125 + 77 * Math.cos(a)).toFixed(1) + '" y="' + (178 + 77 * Math.sin(a)).toFixed(1) + '" text-anchor="middle" font-size="7" font-family="serif" fill="rgba(255,255,255,.08)">' + RUNES[(i * 7) % RUNES.length] + '</text>'; }
    return s + '</svg>';
  }
  // cadre irisé (en plus du cadre de rareté) : un seul dégradé arc-en-ciel sur un filet, statique
  const CADRE_CHROMA = '<svg class="co-frame co-frame-chroma" viewBox="0 0 250 350" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="co-irg" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0" stop-color="#ff7ab8"/><stop offset=".25" stop-color="#ffd36e"/><stop offset=".5" stop-color="#7cffc4"/><stop offset=".75" stop-color="#6ec8ff"/><stop offset="1" stop-color="#c79bff"/></linearGradient></defs>'
    + '<rect x="2.5" y="2.5" width="245" height="345" rx="16" fill="none" stroke="url(#co-irg)" stroke-width="1.6" stroke-opacity=".85"/>'
    + '<path d="M125 2.5 l5 5 -5 5 -5 -5z M125 337.5 l5 5 -5 5 -5 -5z" fill="url(#co-irg)"/></svg>';
  const ETINCELLES = [[18, 22], [80, 14], [86, 52], [12, 70], [64, 86], [30, 40]].map(([x, y], i) => '<i class="co-pt" style="left:' + x + '%;top:' + y + '%;animation-delay:' + (i * .55).toFixed(2) + 's"></i>').join('');
  function carteHtml(o, chroma) {
    const forme = FORME[o.forme] || (o.forme ? o.forme.charAt(0).toUpperCase() + o.forme.slice(1) : '');
    const chips = [];
    if (o.harmonisation) chips.push('<span class="co-chip">' + ICO.harmo + 'Harmonisation' + (typeof o.harmonisation === 'string' ? ' · ' + esc(o.harmonisation) : '') + '</span>');
    if (o.usage === 'charges' && o.charges) chips.push('<span class="co-chip">' + ICO.charges + o.charges.max + ' charge' + (o.charges.max > 1 ? 's' : '') + ' ' + esc(REC[o.charges.recharge] || '') + '</span>');
    else if (o.usage === 'consommable') chips.push('<span class="co-chip">' + ICO.conso + 'Consommable</span>');
    else chips.push('<span class="co-chip">' + ICO.perm + 'Permanent</span>');
    (o.elements || []).forEach(e => chips.push('<span class="co-chip co-el">' + ICO.elem + esc(ELEM[e] || e) + '</span>'));
    const droits = (meta && meta.droits && meta.droits[o.droits]) || 'Ashnard - © MCC';
    if (chroma) chips.unshift('<span class="co-chip co-chip-chroma">✦ Chromatique</span>');
    return '<div class="co-card r-' + o.rarete + (chroma ? ' co-chroma' : '') + '" style="--rc:' + RGB[o.rarete] + '">' + (chroma ? filigrane() : '') + cadreRune(o.rarete)
      + (chroma ? CADRE_CHROMA + '<div class="co-irisw" aria-hidden="true"><div class="co-iris"></div></div><div class="co-pts" aria-hidden="true">' + ETINCELLES + '</div>' : '')
      + '<div class="co-body">'
      + '<div class="co-art" data-id="' + o.id + '"><div class="co-art-wait" aria-hidden="true"></div></div>'
      + '<h2 class="co-nom" id="co-titre">' + esc(o.nom) + '</h2>'
      + '<div class="co-sous"><span class="co-rar">' + RAR[o.rarete] + '</span> · ' + esc(TYPE[o.type] || o.type) + (forme && forme !== TYPE[o.type] ? ' · ' + esc(forme) : '') + '</div>'
      + '<div class="co-chips">' + chips.join('') + '</div>'
      + '<p class="co-resume">' + esc(o.resume) + '</p>'
      + '<div class="co-desc" tabindex="0" aria-label="Description">' + esc(o.description) + '</div>'
      + '<div class="co-foot"><span>' + esc(droits) + '</span><span>' + o.id + (chroma ? ' ✦' : '') + '</span></div>'
      + '</div></div>';
  }

  function chargerSvg(id, box) {
    const put = t => { if (box.isConnected && box.dataset.id === id) box.innerHTML = t; };
    if (svgCache[id]) return put(svgCache[id]);
    fetch(base + id + '.svg').then(r => { if (!r.ok) throw 0; return r.text(); })
      .then(t => { if (t.indexOf('<svg') < 0) throw 0; svgCache[id] = t; put(t); })
      .catch(() => put('<div class="co-art-ko">✦</div>'));
  }

  function build() {
    ov = document.createElement('div');
    ov.className = 'co-ov'; ov.hidden = true;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'co-titre');
    ov.innerHTML = '<div class="co-wrap"><button type="button" class="co-x" aria-label="Fermer la carte"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button><div class="co-slot"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.co-x')) fermer(); });
    ov.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); fermer(); return; }
      if (e.key !== 'Tab') return;
      const f = [...ov.querySelectorAll('button,[tabindex="0"]')]; if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
    if (typeof Nav !== 'undefined') Nav.add('carte-objet', { open: () => ov && !ov.hidden, close: fermer });
  }

  // ---------- Inclinaison 3D (toutes les cartes) ----------
  const calme = () => document.documentElement.classList.contains('perf-lite') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let tl = { card: null, iris: null, rx: 0, ry: 0, raf: 0, g0: null, m0: null, gyro: false };
  function poser() { tl.raf = 0; if (!tl.card) return;
    tl.card.style.transform = 'perspective(900px) rotateX(' + tl.rx.toFixed(2) + 'deg) rotateY(' + tl.ry.toFixed(2) + 'deg)';
    if (tl.iris) tl.iris.style.transform = 'translate3d(' + (tl.ry * 3.2).toFixed(1) + '%,' + (-tl.rx * 2.4).toFixed(1) + '%,0)'; }
  const viser = (rx, ry) => { const M = 9; tl.rx = Math.max(-M, Math.min(M, rx)); tl.ry = Math.max(-M, Math.min(M, ry)); if (!tl.raf) tl.raf = requestAnimationFrame(poser); };
  function souris(e) { if (e.pointerType !== 'mouse' || !tl.card) return; const r = tl.card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; viser(-y * 14, x * 16); }
  function sortie() { viser(0, 0); }
  function gyro(e) { if (e.beta == null || e.gamma == null) return; if (!tl.g0) tl.g0 = { b: e.beta, g: e.gamma }; viser(-(e.beta - tl.g0.b) * .45, (e.gamma - tl.g0.g) * .55); }
  // v2.a3.66 : inclinaison par la GRAVITÉ (accéléromètre) : marche téléphone à plat, debout (portrait) ou couché (paysage).
  // Les angles bêta/gamma de l'orientation deviennent instables quand le téléphone est tenu debout (blocage de cardan).
  // Repère de départ = la position de la main, qui se recentre doucement : seules les inclinaisons comptent.
  // Vrai iPhone/iPad seulement : Chrome Android récent expose aussi requestPermission (sans iPhone : pas de toucher requis, axes non inversés).
  const IOS_M = (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) && !!(window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function');
  function motion(e) {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null || a.y == null || a.z == null) return;
    let x = a.x, y = a.y, z = a.z; if (IOS_M) { x = -x; y = -y; z = -z; }                     // iPhone : axes inversés par rapport à Android
    const ang = ((screen.orientation && screen.orientation.angle) != null ? screen.orientation.angle : (window.orientation || 0)) % 360;
    if (ang === 90) { const t = x; x = -y; y = t; } else if (ang === 270 || ang === -90) { const t = x; x = y; y = -t; } else if (ang === 180) { x = -x; y = -y; }
    const n = Math.hypot(x, y, z); if (!(n > 1)) return; x /= n; y /= n; z /= n;
    if (!tl.m0) tl.m0 = { x, y, z }; const m = tl.m0; m.x += (x - m.x) * .02; m.y += (y - m.y) * .02; m.z += (z - m.z) * .02;
    let pitch = (Math.atan2(y, z) - Math.atan2(m.y, m.z)) * 57.3; if (pitch > 180) pitch -= 360; if (pitch < -180) pitch += 360;
    const roll = (Math.asin(Math.max(-1, Math.min(1, x))) - Math.asin(Math.max(-1, Math.min(1, m.x)))) * 57.3;
    viser(-pitch * .5, -roll * .6);
  }
  function demanderGyro() {   // iPhone : l'accès au capteur se demande pendant un toucher
    if (tl.gyro) return;
    if (window.DeviceMotionEvent) { tl.gyro = 'm'; const go = () => addEventListener('devicemotion', motion);
      if (IOS_M) DeviceMotionEvent.requestPermission().then(r => { if (r === 'granted') go(); }).catch(() => {}); else go(); return; }
    if (!window.DeviceOrientationEvent) return; tl.gyro = 'o';
    const go = () => addEventListener('deviceorientation', gyro);
    if (typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') go(); }).catch(() => {}); else go();
  }
  function brancherInclinaison() {
    tl.card = ov.querySelector('.co-card'); tl.iris = ov.querySelector('.co-irisw'); tl.rx = tl.ry = 0; tl.g0 = null;
    if (!tl.card || calme()) { tl.card = null; return; }
    tl.card.classList.add('co-tilt');
    ov.addEventListener('pointermove', souris); ov.addEventListener('pointerleave', sortie);
    if (matchMedia('(pointer: coarse)').matches) { if (IOS_M) ov.addEventListener('pointerdown', demanderGyro, { once: true }); else demanderGyro(); }
  }
  function debrancherInclinaison() {
    ov.removeEventListener('pointermove', souris); ov.removeEventListener('pointerleave', sortie); ov.removeEventListener('pointerdown', demanderGyro);
    if (tl.gyro) { removeEventListener('deviceorientation', gyro); removeEventListener('devicemotion', motion); } tl.gyro = false; if (tl.raf) cancelAnimationFrame(tl.raf); tl = { card: null, iris: null, rx: 0, ry: 0, raf: 0, g0: null, m0: null, gyro: false };
  }

  let quandFerme = null;
  const COUL_LOOT = { C: '#94a3b8', PC: '#4ade80', R: '#60a5fa', TR: '#c084fc', L: '#fbbf24', A: '#f43f5e' };
  // opt (v2.a3.70) : { loot: 'C'…'A' → la carte jaillit du coffre (fond qui sort de l'écran blanc, rayons, étincelles), onFermer: fn }
  function ouvrir(id, opt) {
    opt = opt || {};
    const chroma = /^obj-\d{4}c$/.test(id), bid = chroma ? id.slice(0, -1) : id;
    const o = byId[bid]; if (!o) return false;
    if (!ov) build();
    quandFerme = typeof opt.onFermer === 'function' ? opt.onFermer : null;
    ov.classList.remove('co-loot', 'co-hi'); const ob = ov.querySelector('.co-burst'); if (ob) ob.remove();
    if (opt.loot) { ov.style.setProperty('--lc', COUL_LOOT[opt.loot] || COUL_LOOT.C); ov.classList.add('co-loot'); if (opt.loot === 'L' || opt.loot === 'A' || chroma) ov.classList.add('co-hi');
      const b = document.createElement('div'); b.className = 'co-burst'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<div class="co-rays"><div></div></div>' + Array.from({ length: 14 }, (_, i) => '<i style="--a:' + (i * 360 / 14 + Math.random() * 12).toFixed(0) + 'deg;--d:' + (Math.random() * .5).toFixed(2) + 's;--r:' + (30 + Math.random() * 18).toFixed(0) + 'vmin"></i>').join(''); ov.insertBefore(b, ov.firstChild); }
    debrancherInclinaison();
    opener = document.activeElement;
    const slot = ov.querySelector('.co-slot'); slot.innerHTML = carteHtml(o, chroma);
    ov.hidden = false; ov.classList.remove('co-in'); void ov.offsetWidth; ov.classList.add('co-in');
    chargerSvg(bid, slot.querySelector('.co-art'));
    brancherInclinaison();
    ov.querySelector('.co-x').focus({ preventScroll: true });
    try { if (onOuvrir) onOuvrir(id); } catch (e) {}
    return true;
  }
  function fermer() {
    if (!ov || ov.hidden) return;
    ov.hidden = true; ov.classList.remove('co-in', 'co-loot', 'co-hi'); debrancherInclinaison(); const ob = ov.querySelector('.co-burst'); if (ob) ob.remove();
    const f = quandFerme; quandFerme = null; if (f) try { f(); } catch (e) {}
    if (opener && opener.focus) try { opener.focus({ preventScroll: true }); } catch (e) {}
  }
  function init(opt) {
    opt = opt || {}; byId = {};
    (opt.objets || []).forEach(o => { byId[o.id] = o; });
    meta = opt.meta || null; if (opt.base) base = opt.base; onOuvrir = opt.onOuvrir || null;
  }
  return { init, ouvrir, fermer, cadreRune, carteHtml };
})();
