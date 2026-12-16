// DONJONS (page réelle, D2 2026-12-01, porté de maquettes/quetes-design.js) — contrôleur (DA nuit étoilée + Trait Runique). Moteur partagé avec la maquette brute.
// v3 (retours du 2026-11-30) : fenêtres MODALES centrées partout (plus de feuille du bas ni de boîtes natives), lexique « ? » (+ revoir le tutoriel),
// ressources cliquables (bulle d'info) et qui suivent au Comptoir, tutoriel avec Précédent (Maîtresse Évelyne), « Altération du temps »,
// dé neutre (ou couleur de son école), 2 dés si avantage/désavantage, animations de critique et d'échec critique, porte Entraînement (illusion),
// historique de l'expédition, équipement surchargé hors Île Maudite, sets nommés avec icône, verrou PAR EMPLACEMENT (appui long),
// Livre des Monstres : couverture texturée, glossaire des saisons (chapitres), navigation fixe au-dessus du livre, carte d'identité en modale.
(function () {
  'use strict';
  const M = QuetesMoteur, D = QuetesDonjon, BE = QuetesBestiaire, G = QuetesGlyphes;
  const $ = id => document.getElementById(id), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const OR = '#e8b04a', REDUIT = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RC = { C: '#94a3b8', PC: '#4ade80', R: '#22d3ee', TR: '#a855f7', L: '#f97316', A: '#e11d48' };
  const PRIX = DjData.PRIX, REPAR = DjData.REPAR;
  const ECOLES = { evo: 'Évocation', enc: 'Enchantement', ill: 'Illusion', nec: 'Nécromancie', abj: 'Abjuration', div: 'Divination', tra: 'Transmutation', con: 'Conjuration' };
  const nomEcoles = x => ECOLES[x && x.ecole] ? ECOLES[x.ecole] + (ECOLES[x.ecole2] && x.ecole2 !== x.ecole ? ' & ' + ECOLES[x.ecole2] : '') : 'sans école';   // v2.a3.69 : spécialité & seconde école
  const ECOLE_H = { evo: 25, enc: 320, ill: 190, nec: 350, abj: 215, div: 270, tra: 45, con: 150 };   // mêmes teintes que les écoles du Clicker
  const SL = ['main', 'main_g', 'armure', 'anneau1', 'anneau2', 'amulette', 'cape', 'ceinture'];
  const POUPEE = [['amulette', 's-amu', 'Amulette', 'amulette'], ['main', 's-md', 'Main droite', 'main'], ['main_g', 's-mg', 'Main gauche', 'main_g'], ['anneau1', 's-a1', 'Anneau', 'anneau'], ['anneau2', 's-a2', 'Anneau', 'anneau'], ['cape', 's-cap', 'Cape', 'cape'], ['armure', 's-arm', 'Armure', 'armure'], ['ceinture', 's-cei', 'Ceinture', 'ceinture']];
  const NOM_SLOT = k => k[0] === 'b' && k.length === 2 ? 'Besace' : POUPEE.find(x => x[0] === k)[2];
  const DECOR_SEM = { 1: 'pontons', 2: 'marche', 3: 'phare', 4: 'docks' };
  const byId = {}; OBJETS.forEach(o => { byId[o.id] = o; });
  const RORD = { A: 0, L: 1, TR: 2, R: 3, PC: 4, C: 5 };
  const id4 = n => 'obj-' + n;
  const PROF = 'Maîtresse Évelyne, Tour des Cartes';
  const BRANNOC = 'Maître Brannoc Sang-de-Fer, Maître d’armes des Joutes';
  // Équipement PRÊTÉ pendant l'essai guidé (le joueur n'a pas besoin de posséder ces objets)
  const PRET = { eq: { main: id4('0466'), main_g: id4('0126'), armure: id4('0471'), anneau1: id4('0017'), amulette: id4('0006'), cape: id4('0157'), ceinture: id4('0172') }, besace: [id4('0222'), id4('0342')], rang: 2, ecole: 'div' };
  const NOMS_SET = ['Équipement du flambeur', 'Tenue d’illusionniste', 'Attirail du chasseur de vase', 'Panoplie du veilleur de phare', 'Harnais du docker', 'Mise du contrebandier', 'Atours du diplomate', 'Barda de l’explorateur', 'Tenue de la dernière chance', 'Équipement du pilleur de ziggourat', 'Garde-robe du bretteur', 'Fourbi du curieux'];
  // SAISONS du Livre des Monstres : 1 couleur par saison, une variation par chapitre (règle à garder pour les saisons suivantes).
  // TEST : les saisons 2 et 3 sont FACTICES (scellées) pour essayer la navigation ; à effacer à la fin du test.
  const SAISONS = [{ n: 1, nom: 'Porto-Libré et l’Île Maudite', h: 190, ouverte: true }, { n: 2, nom: '???', h: 285, ouverte: false }, { n: 3, nom: '???', h: 135, ouverte: false }];
  const coulChap = (h, c) => 'hsl(' + (h + [0, 16, -16, 30][(c - 1) % 4]) + ' 72% ' + [64, 58, 70, 54][(c - 1) % 4] + '%)';
  const coulSaison = h => 'hsl(' + h + ' 70% 62%)';

  // ---------------- État (v D2 : vraies données du joueur) ----------------
  // S = ADAPTATEUR : le contrôleur de la maquette garde ses noms de champs, mais tout est lu/écrit dans l'état Donjons du joueur
  // (DjCloud.etat(), enregistré dans players/{uid}.donjons) ; chapitre/jour = calendrier réel de la saison ; rang/école = Clicker (lecture seule) ;
  // collection = inventaire du Coffre (lecture seule). Aucun outil de testeur dans la vraie page (règle anti-triche : il reste dans maquettes/).
  const DJ = DjData;
  DjCloud.demarrer();
  const etat = () => DjCloud.etat();
  const ext = { ecole: null, ecole2: null, rang: 1, coll: null, nb: {}, frCoffre: 0, claimed: 0 };   // nb[id] = exemplaires possédés (normaux + chromatiques)   // lu au chargement (Clicker, Coffre)
  const cal = () => DJ.calendrier(Date.now());
  const illimite = () => !!(window.CHANNEL && CHANNEL.illimite && window.auth && auth.currentUser && CHANNEL.illimite(auth.currentUser.uid));   // PTU : testeurs sans limite d'entrées
  const CALCULES = {
    sem: () => mjVal('chap') || cal().chapitre, jour: () => mjVal('jour') || cal().jour, heure: () => Date.now() / 3600e3,
    essais: () => DJ.journee(etat(), Date.now()).essais, quotidienFait: () => DJ.journee(etat(), Date.now()).quotidien,
    rang: () => ext.rang, ecole: () => ext.ecole, ecole2: () => ext.ecole2, coll: () => ext.coll,
    fr: () => ext.frCoffre + Math.max(0, etat().fr.earned - ext.claimed),     // fragments du Coffre + ceux gagnés ici, pas encore récupérés
    chances: () => mjVal('chances') || 'rang', pvInf: () => !!mjVal('pvInf'), sansLimite: () => !!mjVal('sansLimite'), albinosForce: () => !!mjVal('albinos'), titreExp: () => 'portes',
    mode: () => etat().mode || 'entrainement', son: () => etat().son !== false
  };
  // ---------------- OUTILS MJ (2026-12-02, demande de l'utilisateur) ----------------
  // PTU SEULEMENT et comptes testeurs seulement (CHANNEL.estTesteur : toujours faux sur le Live). Réglages gardés sur l'appareil.
  const mjOk = () => !!(window.CHANNEL && CHANNEL.estTesteur && window.auth && auth.currentUser && CHANNEL.estTesteur(auth.currentUser.uid));
  let MJ = (() => { try { return JSON.parse(localStorage.getItem(CHANNEL.lsk('donjons-mj')) || '{}') || {}; } catch (e) { return {}; } })();
  const mjSave = () => { try { localStorage.setItem(CHANNEL.lsk('donjons-mj'), JSON.stringify(MJ)); } catch (e) {} };
  const mjVal = k => mjOk() ? MJ[k] : null;
  const S = new Proxy({}, {
    get: (_, k) => CALCULES[k] ? CALCULES[k]() : etat()[k],
    set: (_, k, v) => { const E = etat();
      if (k === 'essais') DJ.journee(E, Date.now()).essais = v; else if (k === 'quotidienFait') DJ.journee(E, Date.now()).quotidien = v;
      else if (!CALCULES[k] || k === 'mode' || k === 'son') E[k] = v;   // les champs calculés (rang, école, calendrier…) ne s'écrivent pas
      return true; }
  });
  const sauver = () => { DjCloud.modifie(); try { majTete(); } catch (e) {} };   // l'en-tête (fragments, PO) suit chaque gain ou dépense
  let partie = null, ecran = 'expedition', ui = {}, enTuto = null;

  // ---------------- Nuit étoilée (allégée) ----------------
  // ---------------- Nuit étoilée : ciel.js partagé (v2.a3.39) ----------------
  if (window.Ciel) Ciel.init();

  // ---------------- Sons (Web Audio, déclenchés seulement par une action) ----------------
  const Son = (function () {
    let ac = null, bruit = null;
    const ctx = () => { if (!S.son) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; } return ac; };
    const buf = a => { if (bruit) return bruit; const b = a.createBuffer(1, a.sampleRate * .05, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); return (bruit = b); };
    function clic(t, v, f) { const a = ctx(); if (!a) return; const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf(a); fl.type = 'bandpass'; fl.frequency.value = f || 2600; fl.Q.value = 1.2; g.gain.value = v || .35; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(a.currentTime + t); }
    function ton(t, f0, f1, d, v, type) { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t; o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + d); g.gain.setValueAtTime(v || .12, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + .02); }
    return {
      lancer(deux) { let t = 0; for (let i = 0; i < (deux ? 20 : 14); i++) { clic(t, .22 + Math.random() * .12, 2200 + Math.random() * 1400); t += .025 + i * .005; } ton(.7, 140, 60, .12, .22, 'triangle'); clic(.7, .5, 900); ton(.86, 120, 55, .1, .15, 'triangle'); clic(.86, .35, 900); clic(1.02, .2, 1200); if (deux) { clic(.78, .4, 1000); clic(.95, .25, 1100); } },
      reussite() { ton(0, 660, 660, .14, .09); ton(.1, 880, 880, .22, .09); },
      echec() { ton(0, 220, 150, .35, .1, 'triangle'); },
      critique() { [523, 659, 784, 1046, 1318].forEach((f, i) => ton(i * .08, f, f, .35, .08)); ton(.42, 1568, 1568, .6, .05); },
      fumble() { ton(0, 300, 90, .6, .14, 'sawtooth'); clic(.52, .7, 500); clic(.6, .5, 380); clic(.7, .3, 300); ton(.55, 110, 50, .5, .12, 'triangle'); },   // craquement calé sur la fissure (+0,5 s)
      albinos() { [784, 988, 1175, 1568, 1976].forEach((f, i) => ton(i * .09, f, f * 1.01, .5, .06)); },
      page() { clic(0, .18, 3800); clic(.05, .12, 3000); },
      coup() { clic(0, .5, 700); ton(0, 160, 70, .12, .18, 'triangle'); },
      temps() { [880, 740, 622, 523, 440, 370].forEach((f, i) => ton(i * .12, f, f * .97, .3, .06)); }
    };
  })();

  // ---------------- Fiche ----------------
  const equipDe = (eq, besace, nb) => { const e = { besace: (besace || []).map(id => byId[id]).filter(Boolean), exemplaires: nb || null }; SL.forEach(k => { e[k] = eq[k] ? byId[eq[k]] : null; }); return e; };
  const equip = () => enTuto ? equipDe(PRET.eq, PRET.besace) : equipDe(S.eq, S.besace);
  const fiche = () => enTuto ? M.fiche(equip(), PRET.rang, PRET.ecole) : M.fiche(equip(), S.rang, S.ecole || null, S.ecole2 || null);
  // FICHES PUBLIÉES (défense d'Arène, Registre) : jamais plus que la règle. eqLegal retire les objets dormants ; vraie() corrige la fiche d'un autre
  // joueur publiée par une ancienne version (plus de 3 objets harmonisés) : équipement et Puissance ramenés à ce qui compte vraiment.
  const eqLegal = (eq, dort) => { const o = Object.assign({}, eq); (dort || []).forEach(s => { delete o[s]; }); return o; };
  // 3 OBJETS HARMONISÉS AU MAXIMUM : refusé dès l'équipement (choisirObjet) ; un ancien équipement enregistré hors règle est allégé en étant porté
  const estH = id => !!byId[id] && byId[id].harmonisation !== false, nbH = eq => SL.filter(k => eq[k] && estH(eq[k])).length;
  function alleger(E) {
    const d = M.dormants ? M.dormants(equipDe(E.eq || {}, [])) : []; if (!d.length) return 0; E.eq = eqLegal(E.eq, d);
    setTimeout(() => toastCmd(d.length + ' objet' + (d.length > 1 ? 's' : '') + ' en trop retiré' + (d.length > 1 ? 's' : '') + ' du Mage : 3 objets harmonisés au maximum, les plus forts sont gardés.'), 600); return d.length;
  }
  function vraie(x) {
    if (!x || !x.eq) return x; const f = M.fiche(equipDe(x.eq, x.besace || []), x.rang || 1, x.ecole || null, x.ecole2 || null); if (!f.dormants || !f.dormants.length) return x;
    const p = window.DjFosse.puissance(f), g = x.grav && window.DjArene ? window.DjArene.puissanceArene(p, x.grav) : p;
    return Object.assign({}, x, { eq: eqLegal(x.eq, f.dormants), p: Math.min(x.p || 0, g) });
  }
  const objetsEquipes = () => { const e = equip(); return SL.map(k => e[k]).filter(Boolean).concat(e.besace); };
  // EXEMPLAIRES : un objet ne se PORTE qu'une fois, mais s'il est possédé en N copies, une copie épuisée (Île Maudite, 20 h) est remplacée par une
  // copie encore chargée : l'objet reste utilisable tant qu'il reste au moins une copie chargée. L'inventaire du Coffre fait foi (copies recyclées).
  const nbPossede = id => ext.nb[id] || 0, nbPorte = id => SL.filter(k => S.eq[k] === id).length + S.besace.filter(x => x === id).length;
  const libres = id => nbPossede(id) - DJ.enRecharge(etat(), id, Date.now());
  // heures avant qu'un exemplaire manquant revienne (0 = assez de copies chargées pour tout ce qui est porté) ; heure RÉELLE
  const recharge = id => libres(id) >= 1 ? 0 : Math.max(1, Math.ceil(DJ.prochaineMs(etat(), id, Date.now()) / 3600e3));
  // temps restant lisible (heure réelle, fin enregistrée dans Firebase) : « 23 h 41 min » / « 12 min »
  const duree = ms => { const m = Math.max(1, Math.ceil(ms / 60e3)), h = Math.floor(m / 60); return h ? h + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m + ' min'; };
  const etatRecharge = id => { const n = nbPossede(id), e = DJ.enRecharge(etat(), id, Date.now()); if (!e) return '';
    return libres(id) >= 1 ? (n - e) + '/' + n + ' chargé' + (n - e > 1 ? 's' : '') + ' · prochain dans ' + duree(DJ.prochaineMs(etat(), id, Date.now())) : '⏳ ' + duree(DJ.prochaineMs(etat(), id, Date.now())); };
  const hEpuise = id => Math.ceil(DJ.prochaineMs(etat(), id, Date.now()) / 3600e3);   // 1re copie qui revient (Comptoir)
  const collection = () => (S.coll || []).map(id => byId[id]).filter(Boolean);   // seulement les objets possédés (inventaire du Coffre)
  const img = o => '<img loading="lazy" decoding="async" src="../data/svg/' + o.id + '.svg#fige" alt="">';
  const bonusDe = (o, k) => { const a = M.apport(o, k), b = []; ['pv', 'atq', 'def', 'jds'].forEach(s => { if (a[s]) b.push((a[s] > 0 ? '+' : '') + a[s] + ' ' + s.toUpperCase()); }); if (a.de) b.push('dé ' + a.de); const so = soinLbl(o, k); if (so) b.push(so); return b; };
  // ----- SOINS PAR OBJET (règles : QuetesMoteur.SOINS) -----
  function soinLbl(o, k) {
    const s = M.soinDe(o, k === 'besace' || /^b\d$/.test(k || '') ? 'besace' : k); if (!s) return '';
    const t = M.soinTxt(s), x = s.n > 1 ? ' ×' + s.n : '';
    return { frappe: 'frappe + soin ' + t + x, chant: 'chante : ' + t + ' par tour' + x, releve: 'relève à 0 PV : +' + t, crit: 'critique : +' + t }[s.type] || 'soin ' + t + x;
  }
  const ICO_LORIOT = '<svg class="loriot" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15.5c2.6 0 3.4-1.6 4.4-4C8.500 8.300 10.800 6.200 14 6.200c2.300 0 3.800 1.300 4.100 3.100l3 1.200-2.900 1.200c-.5 3.900-3.600 6.500-7.600 6.500-3.100 0-5.300-.8-7.600-2.700z" fill="rgba(251,191,36,.28)" stroke="#fbbf24" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.500 13.500c2.600.9 5 .4 6.800-1.700M11 18v3M13.500 17.600V21" fill="none" stroke="#fde68a" stroke-width="1.4" stroke-linecap="round"/><circle cx="15.300" cy="9.200" r="1" fill="#fff7d6"/></svg>';
  // menu « Soin » : src = partie ou combat de Fosse ; chaque ligne = un soin possible, avec ce qu'il rend et ce qu'il en reste
  function choisirSoin(src, plein, suite) {
    const L = M.menuSoins(src), AUTO = { frappe: ['bouton « Frappe de Rage »', 'blesse et soigne d’autant'], chant: ['tout seul', 'un chant par tour de combat'], releve: ['tout seul', 'vous relève à 0 PV'], crit: ['tout seul', 'sur un coup critique'] };
    const ligne = (ic, nom, det, reste, max, at) => '<' + (at ? 'button' : 'div') + ' class="soin-l' + (reste ? '' : ' vide') + '"' + (at || '') + '><span class="s-ic">' + ic + '</span><span class="s-n"><b>' + esc(nom) + '</b><small>' + det + '</small></span><span class="s-q"><b>' + reste + '</b>' + (max > 1 ? '<small>/ ' + max + '</small>' : '') + '</span></' + (at ? 'button' : 'div') + '>';
    const h = L.map(x => { const o = byId[x.cle], bloque = !x.reste || plein;
      return ligne(o ? '<i style="--rc:' + RC[o.rarete] + '">' + img(o) + '</i>' : G.ICO.fiole(x.cle === 'trouvee' ? '#fbbf24' : '#f87171'), x.nom, '<em>+' + x.txt + '</em> · ' + (o ? (x.reste ? 'objet magique' : 'épuisé jusqu’à la prochaine sortie') : x.cle === 'trouvee' ? 'perdue à la fin de la sortie' : src.offerte ? 'prêtée pour l’entraînement' : x.reste ? 'à la ceinture · gardées si non bues' : 'toutes bues'), x.reste, x.max, ' data-soin="' + x.cle + '"' + (bloque ? ' disabled' : '')); }).join('');
    const P = src.f.soins.filter(x => x.type).map(x => ligne('<i style="--rc:' + RC[byId[x.id].rarete] + '">' + img(byId[x.id]) + '</i>', x.nom, '<em>+' + M.soinTxt(x) + '</em> · ' + AUTO[x.type][1] + ' · ' + AUTO[x.type][0], src.charges[x.id] || 0, x.n)).join('');
    ouvrir('Se soigner', (plein ? '<p class="dim sm" style="text-align:center">Vos PV sont au maximum.</p>' : '') + '<div class="soins-m">' + (h || '<p class="dim sm">Aucun soin à utiliser.</p>') + '</div>' + (P ? '<span class="lbl-m">Autres soins portés</span><div class="soins-m">' + P + '</div>' : ''),
      { click: ev => { const b = ev.target.closest('[data-soin]'); if (!b || b.disabled) return; const cle = b.dataset.soin; fermer(); suite(cle); } });
  }
  // 3 fioles achetées à la ceinture par sortie ou par combat ; celles d'une partie en attente (Fosse ou expédition) ne sont pas comptées deux fois.
  // SECRET (utilisateur, 2026-12-16) : un sac sans fond porté en besace emporte TOUTES les fioles. Ne l'écrire nulle part dans le jeu.
  const CEINTURE_FIOLES = 3, SACS_SANS_FOND = ['obj-0412', 'obj-0287'];   // Besace de la Cave Profonde, Besace à Trois Bouches
  function fioleEmportee(autre) {
    let prise = 0; try { const x = autre && JSON.parse(autre); prise = x && !x.offerte && x.fioles > 0 ? x.fioles : 0; } catch (e) {}
    const sac = equip().besace.some(o => o && SACS_SANS_FOND.includes(o.id));
    return Math.max(0, Math.min(sac ? Infinity : CEINTURE_FIOLES, S.fioles - prise));
  }
  // ----- animations des soins : chiffres flottants, trait de sang de la Frappe de Rage, lumière de la Source -----
  function flotter(hote, txt, cls, delai) { if (!hote) return; setTimeout(() => { if (!hote.isConnected) return; const x = document.createElement('span'); x.className = 'flottant fl-soin ' + cls; x.innerHTML = txt; hote.appendChild(x); setTimeout(() => x.remove(), 2000); }, delai || 0); }
  function traitSang(de, vers) {
    if (REDUIT || !de || !vers) return; const a = de.getBoundingClientRect(), b = vers.getBoundingClientRect(), x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height / 2, cx = (x1 + x2) / 2 + (y2 > y1 ? 60 : -60), cy = (y1 + y2) / 2, d = 'M' + [x1, y1].map(Math.round) + ' Q' + [cx, cy].map(Math.round) + ' ' + [x2, y2].map(Math.round);
    const el = document.createElement('div'); el.className = 'trait-sang'; el.innerHTML = '<svg width="100%" height="100%" aria-hidden="true"><path class="ts1" pathLength="100" d="' + d + '"/><path class="ts2" pathLength="100" d="' + d + '"/><circle class="ts3" cx="' + Math.round(x2) + '" cy="' + Math.round(y2) + '" r="16"/></svg>';
    document.body.appendChild(el); setTimeout(() => el.remove(), 1300);
  }
  function banReleve(scene, id, v) {
    if (!scene) return; const el = document.createElement('div'), o = byId[id]; el.className = 'releve-ban';
    el.innerHTML = '<i class="onde"></i><i class="onde o2"></i>' + (o ? img(o) : '') + '<b>Relevé !</b><small>+' + v + ' PV · ' + esc(o ? o.nom : '') + '</small>'; scene.appendChild(el); Son.critique(); setTimeout(() => el.remove(), 2600);
  }
  function animerSoins(L) {   // expédition : L = partie.anim
    const sc = document.querySelector('#partie .scene-vn'), pv = sc && sc.querySelector('.hud .pv'); if (!pv || !L) return;
    L.forEach((x, i) => { const t = i * 450;
      if (x.k === 'rage') { traitSang($('creature') || sc.querySelector('.scene-fond'), pv); flotter($('creature'), '−' + x.v, '', t); if (x.g) flotter(pv, '+' + x.g, 'vert', t + 450); }
      else if (x.k === 'releve') { setTimeout(() => banReleve(sc.querySelector('.scene-fond'), x.id, x.v), t); flotter(pv, '+' + x.v, 'vert', t); }
      else flotter(pv, x.k === 'chant' ? ICO_LORIOT + (x.v ? '+' + x.v : '♪') : '+' + x.v, 'vert', t); });
  }
  // APPARENCES (apparences.js) : dé, bannière, titre — l'école donne sa teinte ; publiées sur la fiche du Registre (Livret, combats)
  const AP = window.DjApparence, ctxApp = () => ({ ecole: S.ecole || null, ecole2: S.ecole2 || null });
  const couleurDe = () => AP ? AP.couleur(AP.porte('de', etat(), ctxApp()), ctxApp()) : (S.deCouleur === 'ecole' && S.ecole ? 'hsl(' + ECOLE_H[S.ecole] + ' 80% 68%)' : '#cbd5e1');
  const apPub = () => AP ? AP.publique(etat(), ctxApp()) : null;
  // ruban de titre (parchemin au trait, une touche de dégradé)
  let nRb = 0;
  const RUBAN = c => { const id = 'rbg' + (nRb++); return '<svg viewBox="0 0 48 32" aria-hidden="true" class="ruban-svg"><defs><linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + c + '" stop-opacity="0"/><stop offset=".5" stop-color="' + c + '" stop-opacity=".55"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient></defs>'
    + '<path d="M2 10 H9 V24 H2 L5 17 Z M46 10 H39 V24 H46 L43 17 Z" fill="rgba(10,14,26,.92)" stroke="' + c + '" stroke-opacity=".6" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<path d="M8 6 H40 V22 H8 Z" fill="rgba(10,14,26,.95)" stroke="' + c + '" stroke-opacity=".85" stroke-width="1.3" stroke-linejoin="round"/><path d="M11 9 H37 V19 H11 Z" fill="none" stroke="' + c + '" stroke-opacity=".3" stroke-width="1" stroke-dasharray="1.5 2"/>'
    + '<path d="M13 14 H35" stroke="url(#' + id + ')" stroke-width="3" stroke-linecap="round"/><path d="M8 22 L9 24 M40 22 L39 24" stroke="' + c + '" stroke-opacity=".6"/></svg>'; };
  const banHtml = (pub, cl) => pub && pub.b ? '<span class="' + (cl || 'ban-mini') + '">' + G.BANNIERE({ bc: pub.bc, br: pub.br, bf: pub.bf }) + '</span>' : '';

  // ---------------- Chances ----------------
  function hash01(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return (h % 1000) / 1000; }
  function chance(pr, rang, cle, moi) {
    if (S.chances === 'aucune') return null; pr = Math.round(pr);
    if (S.chances === 'exact') return { t: pr + ' %', v: pr };
    let w = Math.max(0, 30 - 4 * rang); if (moi) w = Math.floor(w / 2); if (!w) return { t: pr + ' %', v: pr };
    const lo = Math.max(0, Math.round(pr - w * hash01(cle))); return { t: lo + '–' + Math.min(100, lo + w) + ' %', v: pr };
  }
  const T = t => String(t).replace(/_/g, ' ');   // « anti_magie » → « anti magie » à l'affichage
  const classe = v => v >= 70 ? 'h' : v >= 45 ? 'm' : 'b';

  // =====================================================================
  // FENÊTRES MODALES (centrées) + bulle d'info + confirmation
  // =====================================================================
  let ctxM = null;
  // PILE des fenêtres : ouvrir une fenêtre depuis une autre garde la précédente ; « ‹ » y revient, la croix ferme tout
  let pileM = [];
  function ouvrir(titre, html, o) {
    o = o || {}; const deja = $('modale').classList.contains('on');
    if (!deja) pileM = []; else if (ctxM && !o.remplace && !ctxM.ephemere) pileM.push({ titre: $('f-titre').textContent, html: $('f-corps').innerHTML, o: ctxM });
    $('f-retour').hidden = !pileM.length; $('f-titre').textContent = titre; $('f-corps').innerHTML = html; $('mbox').className = 'mbox' + (o.cls ? ' ' + o.cls : '');
    $('mbox').querySelector('.mtete').hidden = !!o.sansTete; ctxM = o; $('modale').classList.add('on'); $('f-corps').scrollTop = 0;
  }
  function retourM() { const p = pileM.pop(); if (!p) return; ouvrir(p.titre, p.html, Object.assign({}, p.o, { remplace: true })); }
  function fermer() { pileM = []; if (!$('modale').classList.contains('on')) return; $('modale').classList.remove('on'); const f = ctxM && ctxM.onFerme; ctxM = null; f && f(); }
  $('f-fermer').addEventListener('click', fermer); $('f-retour').addEventListener('click', retourM);
  $('modale').addEventListener('click', e => { if (e.target === $('modale') || e.target.closest('[data-fermer]')) { fermer(); return; } ctxM && ctxM.click && ctxM.click(e); });
  $('f-corps').addEventListener('change', e => { ctxM && ctxM.change && ctxM.change(e); });
  $('f-corps').addEventListener('input', e => { ctxM && ctxM.input && ctxM.input(e); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
  function confirmer(titre, texte, ok, fn, danger) {
    ouvrir(titre, '<p style="line-height:1.6">' + texte + '</p><div class="mpied"><button class="btn" data-fermer>Annuler</button><button class="btn ' + (danger ? 'dng' : 'pri') + '" data-oui>' + ok + '</button></div>',
      { click: e => { if (e.target.closest('[data-oui]')) { ctxM = null; $('modale').classList.remove('on'); fn(); } } });
  }
  // bulle d'info (remplace le survol, impossible sur mobile)
  let popCible = null;
  function info(el, html) {
    const p = $('info-pop'); if (popCible === el && p.classList.contains('on')) { cacherInfo(); return; }
    popCible = el; p.innerHTML = html; p.classList.add('on');
    const r = el.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    let top = r.bottom + 8; if (top + h > innerHeight - 8) top = r.top - h - 8;
    p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; p.style.top = Math.max(8, top) + 'px';
  }
  function cacherInfo() { $('info-pop').classList.remove('on'); popCible = null; }
  document.addEventListener('click', e => { if (!e.target.closest('[data-info]') && !e.target.closest('#info-pop')) cacherInfo(); }, true);
  addEventListener('scroll', cacherInfo, { passive: true });
  const INFO = {
    fr: '<b>Fragments de clé</b><br>5 fragments = 1 clé du Coffre. Gagnés en donjon (Entraînement et Quotidien) ou achetés au Comptoir.',
    po: '<b>Pièces d’or (PO)</b><br>Rapportées de l’Île Maudite. Elles s’échangent au Comptoir de l’Intendance.',
    tp: '<b>Parchemins de Téléportation</b><br>Sur l’Île Maudite : quitter l’île tout de suite, avec tout son butin.',
    fiole: '<b>Fioles de soin</b><br>+2d6+2 PV. Vous en accrochez 3 à votre ceinture : Île Maudite, Quotidien ou Fosse. Gardées si vous ne les buvez pas.',
    appeau: '<b>Appeaux runiques</b><br>Attirent une famille de créatures lors de la prochaine sortie.'
  };
  document.addEventListener('click', e => { const c = e.target.closest('[data-info]'); if (c) info(c, INFO[c.dataset.info] || c.dataset.info); });

  // ---------------- En-tête et navigation (pastilles) ----------------
  const chipRes = (k, ic, col, v) => '<span class="chip" data-info="' + k + '" role="button" tabindex="0"><i>' + G.ICO[ic](col) + '</i>' + v + '</span>';
  function majTete() {
    $('contexte').textContent = enTuto ? 'Essai guidé' : 'S01 · ch. ' + S.sem + ' · jour ' + S.jour;
    $('bourse').innerHTML = chipRes('fr', 'fragment', '#22d3ee', S.fr) + chipRes('po', 'po', OR, S.po);
    $('b-son').textContent = S.son ? '♪' : '✕'; $('b-son').style.color = S.son ? 'var(--or)' : 'var(--dim)';
    majStk(); majNav();
  }
  $('b-son').addEventListener('click', () => { S.son = !S.son; sauver(); majTete(); if (S.son) { Son.reussite(); if (fosse && !fosse.c.fin) Musique.jouer(); } else Musique.arreter(); MusiqueExp.suivre(); });
  const NAV = [['expedition', 'Expédition', () => G.D20(OR)], ['mage', 'Mage', () => G.SLOT.armure(OR)], ['comptoir', 'Comptoir', () => G.ICO.po(OR)], ['bestiaire', 'Bestiaire', () => G.FAM['bête'](OR)]].concat(window.DjDefis && $('e-defis') ? [['defis', 'Défis', () => G.ICO.defi(OR)]] : []);
  $('nav').innerHTML = NAV.map(([k, l, ic]) => '<button class="pastille" data-nav="' + k + '"><i>' + ic() + '</i>' + l + '</button>').join('');
  $('nav').addEventListener('click', e => { const b = e.target.closest('[data-nav]'); if (!b) return; const s = sortie();
    if (s && !permis(s, b.dataset.nav)) { info(b, '<b>' + s.titre + '</b><br>' + (s.ecran === 'defis' && b.dataset.nav === 'expedition' ? 'On ne quitte pas un combat pour partir à l’aventure. Finissez-le d’abord.' : LOIN[b.dataset.nav])); return; } aller(b.dataset.nav); });
  // ----- EN SORTIE (expédition, Fosse ou Arène, entraînement compris) : seuls l'écran de la sortie, le Mage en consultation et le Bestiaire restent ouverts -----
  // Fini dès que le bilan est versé. Les visites guidées ne sont pas concernées. Compte aussi une sortie gardée sur l'appareil (rechargement, autre fenêtre).
  const LOIN = { comptoir: 'Le Comptoir est resté à l’Académie : aucun marchand à portée de voix. Vous pourrez acheter à votre retour.', defis: 'Les portes des Défis sont à l’Académie. Finissez d’abord votre sortie.', expedition: 'Finissez d’abord ce que vous avez commencé.' };
  function sortie() {
    if (enTuto || tutoA || !charge) return null;
    const duel = a => ({ ecran: 'defis', cat: a ? null : 'fosse', titre: a ? 'Vous êtes en plein duel' : 'Vous êtes en plein combat', ou: a ? 'l’Arène' : 'la Fosse', retour: a ? 'Retour au duel' : 'Retour au combat' }), exp = { ecran: 'expedition', cat: 'donjon', titre: 'Vous êtes en pleine expédition', ou: 'votre expédition', retour: 'Retour à l’expédition' };
    if (fosse) { if (!fosse.verse) return duel(fosse.arene); } else { const x = lireCombat(); if (x && x.f && !x.f.verse) return duel(x.f.arene); }
    if (partie) return partie._verse ? null : exp;
    return lirePartie() ? exp : null;
  }
  const permis = (s, k) => k === s.ecran || k === 'mage' || k === 'bestiaire';   // le Livre des Monstres voyage avec le mage
  function majNav() {
    const s = sortie();
    document.querySelectorAll('#nav .pastille').forEach(b => { const k = b.dataset.nav, f = !!s && !permis(s, k); b.classList.toggle('ferme', f); b.setAttribute('aria-disabled', f); b.classList.toggle('retour', !!s && k === s.ecran && ecran !== k); });
  }
  function aller(k) {
    const s = sortie(); if (s && !permis(s, k)) k = s.ecran;
    ecran = k; document.querySelectorAll('.ecran').forEach(x => x.classList.toggle('on', x.id === 'e-' + k));
    document.querySelectorAll('.pastille').forEach(x => x.classList.toggle('on', x.dataset.nav === k)); rendre(); majStk(); majTitreSaison();
  }
  // PERF (v2.a3.65) : un décor SVG animé hors de l'écran est mis en pause (.d-hors) ; les portes non choisies des Défis aussi (CSS)
  const ioDecor = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('d-hors', !e.isIntersecting)), { rootMargin: '80px' }) : null;
  function observerDecors() { if (!ioDecor) return; ioDecor.disconnect(); document.querySelectorAll('.ecran.on .porte, .ecran.on .antre-hero, .ecran.on .scene-comptoir, .ecran.on .scene-fond, .ecran.on .scene-vn').forEach(el => ioDecor.observe(el)); }
  function rendre() { majTete(); ({ expedition: rExpedition, mage: rMage, comptoir: rComptoir, bestiaire: rBestiaire, defis: rDefis })[ecran](); majNav(); observerDecors(); }

  // ---------------- Ressources qui suivent (Comptoir, comme l'Éther/la Sagesse du Clicker) ----------------
  let stkPrec = {};
  function majStk() {
    const el = $('stk'), vals = { fr: S.fr, po: S.po, tp: S.tp, fiole: S.fioles, appeau: S.appeaux }, ic = { fr: ['fragment', '#22d3ee'], po: ['po', OR], tp: ['tp', '#a78bfa'], fiole: ['fiole', '#f87171'], appeau: ['appeau', '#4ade80'] };
    el.innerHTML = Object.keys(vals).map(k => '<span class="' + (stkPrec[k] != null && stkPrec[k] !== vals[k] ? 'pulse' : '') + '"><i>' + G.ICO[ic[k][0]](ic[k][1]) + '</i>' + vals[k] + '</span>').join('');
    stkPrec = vals; voirStk();
  }
  function voirStk() { const h = document.querySelector('header.top').getBoundingClientRect().bottom; $('stk').classList.toggle('on', ecran === 'comptoir' && h < 0); }
  let stkRaf = 0; addEventListener('scroll', () => { if (!stkRaf) stkRaf = requestAnimationFrame(() => { stkRaf = 0; voirStk(); }); }, { passive: true });

  // ---------------- Lexique « ? » (comme le Clicker) ----------------
  const LEXIQUE = [
    ['Attaque', 'combat', 'd20 + ATQ pour toucher, contre la DEF adverse (un 20 naturel touche toujours et double les dégâts, un 1 rate toujours). L’ATQ et le dé de dégâts viennent de l’arme en main droite, selon sa rareté : 1d6 (commune, peu commune), 1d8 (rare), 1d10 (très rare), 1d12 (légendaire), 2d8 (artefact) ; une arme à deux mains donne un dé de plus. Une arme en main gauche ajoute la moitié de son ATQ ; une ceinture très rare ou mieux, +1. Le rang du mage n’y joue pas (il donne du JdS). À l’Arène s’ajoutent le +1 d’Observer réussi et les gravures.'],
    ['Attaque spéciale', 'combat', 'Avantage (deux d20, le meilleur compte) et un dé de dégâts de plus (1d10 devient 2d10), avec la même ATQ. Une fois lancée, elle se recharge sur un 6 au d6, à chacun de vos tours.'],
    ['d20', 'dé à 20 faces', 'Le dé de tous les jets : un résultat de 1 à 20.'],
    ['JdS', 'Jet de Sauvegarde', 'Pour les épreuves de ruse, de savoir ou de réflexes : on lance un d20, on ajoute son bonus de JdS, et il faut atteindre un seuil (le DD) pour réussir l’action demandée.'],
    ['DD', 'Degré de Difficulté', 'Le seuil à atteindre (ou dépasser) avec d20 + bonus. DD 10 : facile · DD 13 : sérieux · DD 16 : très dur.'],
    ['ATQ', 'bonus d’attaque', 'Ajouté au d20 quand vous frappez. Il faut atteindre la DEF de la créature pour la toucher.'],
    ['DEF', 'Défense', 'Le seuil que l’ennemi doit atteindre pour vous toucher (et inversement).'],
    ['PV', 'Points de Vie', 'À 0, l’expédition s’arrête. Vos objets ne sont jamais perdus.'],
    ['Avantage', '2 dés, le meilleur compte', 'Quand ? Épreuve : un objet équipé a le trait utile, ou l’épreuve est de votre école ★. Combat : vous exploitez un point faible de la créature, ou vous frappez le premier (embuscade préparée). Parfois aussi une faveur (esprits, tambours…). Le choix l’indique par « ▲ avantage ».'],
    ['Désavantage', '2 dés, le pire compte', 'Quand ? Vous ratez un JdS contre un souffle ou un hurlement, ou un évènement vous gêne (pluie de cendres…). Le choix l’indique par « ▼ désavantage ». Avec les deux à la fois, ils s’annulent : un seul dé.'],
    ['Critique', '20 naturel', 'Réussite automatique ; en attaque, les dégâts sont doublés.'],
    ['Échec critique', '1 naturel', 'Échec automatique, quel que soit le bonus.'],
    ['Dé de dégâts', '1d6, 1d8…', '« 1d8 » = un dé à 8 faces. Il vient de votre arme.'],
    ['H', 'Harmonisation', 'Certains objets doivent être liés au Mage : 3 objets harmonisés au maximum (la besace ne compte pas).'],
    ['Trait', 'feu, lumière, nage…', 'Donné par les objets ; il apporte l’avantage quand la situation s’y prête.'],
    ['★ École', 'votre école de magie', 'Les épreuves de votre école se font avec l’avantage, et vos chances sont estimées plus précisément.'],
    ['Rang', 'votre rang de mage', 'Augmente le JdS ; plus il est haut, plus l’estimation des chances est précise.'],
    ['Besace', '3 places', 'Potions, parchemins et outils : pas de stats, mais des traits et des soins.'],
    ['Soins', 'bouton Soin', 'Chaque objet soigne selon sa fiche (nombre de fois et PV). S’y ajoutent les fioles achetées (2d6+2 PV, 3 à la ceinture, gardées si non bues ; une seule, offerte, à l’entraînement) et les fioles trouvées en route (perdues à la fin). Tout se recharge à chaque sortie ou combat de Fosse. Dans l’Arène, rien de tout cela ne fonctionne : seul l’élixir soigne.'],
    ['Soins automatiques', 'objets', 'Le Loriot d’Or rend 1d8 PV à chaque tour de combat (12 chants, même PV pleins). Certains objets vous relèvent quand vous tombez à 0 PV, un seul par chute. La Marque de la Rage Rouge ajoute une frappe qui blesse et soigne d’autant.'],
    ['Gardien / Boss', 'fin de donjon', 'Le gardien du Quotidien peut fuir ; un boss de l’Île Maudite ne fuit jamais.'],
    ['Albinos', 'variante rarissime', 'Une créature sur vingt environ. Elle a sa propre case dans le Livre des Monstres.'],
    ['Maîtrise', '10 victoires', 'Une créature vaincue 10 fois est « maîtrisée » ★ : sa fiche dévoile PV, DEF, ATQ, dé et capacité, et vos chances de la toucher s’affichent exactement.'],
    ['États', 'saignement, brûlure…', 'Une arme qui touche a une petite chance (10 à 25 % selon sa rareté) d’infliger un état, selon son élément (feu, poison, foudre…) ou sa forme (lame, masse). Une créature qui résiste à l’élément y échappe. Les pastilles indiquent les tours restants.'],
    ['Saignement', 'lames, pointes', 'Perd 1 à 3 PV au début de chacun de ses tours, pendant 3 tours.'],
    ['Brûlure', 'feu, acide, radiant', 'Perd 1 à 4 PV au début de chacun de ses tours, pendant 2 tours.'],
    ['Poison', 'poison', 'Perd 1 à 2 PV par tour pendant 3 tours, et ne reçoit que la moitié des soins.'],
    ['Étourdissement', 'foudre, tonnerre, force, masses', 'Son prochain coup se joue avec désavantage.'],
    ['Affaiblissement', 'nécrotique, ombre, froid…', 'Ses coups font 2 dégâts de moins pendant 2 tours (minimum 1).'],
    ['Arène', 'Joutes, Défis', 'Duel contre le mage d’un autre joueur, piloté par l’Académie selon le style qu’il a choisi. Trois manches, deux gagnantes ; 5 duels par jour. On ne perd jamais rien en défense.'],
    ['Observer l’adversaire', 'Arène, 1 tour sur 2', 'Son prochain coup apparaît dans un anneau qui se resserre : Épée → Bouclier, Rune → Dissipation, Égide → Brise-garde, Fiole → Entaille. Dans la zone dorée, son coup est contré ; un peu tôt ou tard, +1 à votre prochaine attaque. Après une 1re erreur, chaque raté ajoute 15 % de risque de perdre son tour (60 % au plus).'],
    ['Insignes', 'monnaie de l’Arène', 'Gagnés à chaque duel et à chaque défense tenue, avec un plafond par semaine selon votre tranche. Ils paient l’entrée de l’Arène et l’espionnage d’un adversaire.'],
    ['Cote', 'Arène, ligues', 'Monte quand vous gagnez, baisse quand vous perdez (32 points au plus par duel). Bronze, Argent (1 100), Or (1 250), Arcane (1 400). Une seule victoire classée par jour contre le même adversaire.'],
    ['Gravure', 'Arène, Comptoir', 'Travail définitif d’une case de l’Arsenal (rangs I à V), payé en Insignes. Elle compte aussi quand on vous défie. Chaque case a son effet : saignement, riposte, cuirasse, vivacité…'],
    ['Huile', 'Arène, Comptoir', 'Consommable ointe sur une case : elle ajoute son rang à la gravure pendant 3 duels, en attaque seulement.'],
    ['Fin de saison', 'Arène', 'À chaque nouvelle saison : trophée et sceau de votre ligue au palmarès, récompenses si vous avez joué 5 duels (titres, dé, bannière, Insignes), puis la cote repart à mi-chemin de 1 000.'],
    ['Résilience (RÉS)', 'Arène, gravures', 'Réduit les dégâts reçus en duel. Chaque rang de gravure en donne (l’armure, deux fois plus). Réduction = RÉS adverse − votre PÉN, de 0 à 20 % des dégâts.'],
    ['Pénétration (PÉN)', 'Arène, gravures', 'Annule la Résilience de l’adversaire, point pour point. Les anneaux gravés en donnent.'],
    ['Garde', 'Arène', 'Vous renoncez à frapper ce tour : +3 DEF jusqu’à votre prochain tour.'],
    ['Élixir de joute', 'Arène, Comptoir', 'Une seule potion par duel, des deux côtés. L’élixir de base soigne 2d6+3 PV ; l’élixir de joute du Comptoir, 3d6+4. La ceinture gravée ajoute 1 PV par rang. Les fioles et les objets de soin ne fonctionnent pas dans l’Arène.'],
    ['Tranche', 'Puissance d’Arène', 'Écuyers (0-19), Bretteurs (20-29), Duellistes (30-39), Champions (40-49), Maîtres d’armes (50+). Vos adversaires viennent de votre tranche ; l’entrée et les gains en dépendent.'],
['Recharge', '20 h, Île Maudite', 'Au retour de l’Île Maudite, l’équipement porté doit se recharger 20 h avant d’y retourner. Cela ne bloque que l’Île : un objet en recharge sert normalement à l’Entraînement, au Quotidien, à la Fosse et à l’Arène, qui n’épuisent jamais rien.'],
    ['Égide', 'protection, Fosse', 'Le bouclier magique payé avec l’entrée de la Fosse : il protège votre équipement, qui ne part pas en recharge, même en cas de défaite. Dans l’Arène, le signe de l’Égide annonce autre chose : l’adversaire va se mettre en garde.']
  ];
  function ouvrirAide(onglet, remplace) {
    const sansAcc = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const lex = '<input class="recherche" id="lex-q" type="search" placeholder="Rechercher un mot (attaque, gravure, JdS…)" autocomplete="off"><div class="lex" id="lex-l">' + LEXIQUE.slice().sort((a, b) => a[0].localeCompare(b[0], 'fr')).map(([m, s, d]) => '<div data-lx="' + esc(sansAcc(m + ' ' + s + ' ' + d.replace(/<[^>]+>/g, ''))) + '"><b>' + m + '</b> <em>' + s + '</em><br>' + d + '</div>').join('') + '<p class="dim sm" id="lex-vide" hidden>Aucun mot ne correspond.</p></div>';
    const aide = '<div class="lex"><div><b>Visite de l’Académie</b> <em>Maîtresse Évelyne</em><br>Les onglets, votre mage, le Livre des Monstres et l’essai guidé avec l’équipement prêté par l’Académie.<div style="margin-top:8px"><button class="btn pri" data-tuto>Revoir la visite</button></div></div>'
      + '<div><b>Visite de l’Arène</b> <em>Maître Brannoc</em><br>Les Joutes : tranche, cote, Insignes, style de défense, déroulé d’un duel, Observer, Arsenal du Comptoir.<div style="margin-top:8px"><button class="btn pri" data-tuto-arene>Revoir la visite</button></div></div></div>';
    ouvrir('Lexique et tutoriel', '<div class="onglets"><button data-o="lex" class="' + (onglet !== 'aide' ? 'on' : '') + '">Lexique du JdR</button><button data-o="aide" class="' + (onglet === 'aide' ? 'on' : '') + '">Tutoriel</button></div>' + (onglet === 'aide' ? aide : lex),
      { remplace, input: e => { if (e.target.id !== 'lex-q') return; const q = sansAcc(e.target.value.trim()); let n = 0; document.querySelectorAll('#lex-l [data-lx]').forEach(x => { const ok = !q || x.dataset.lx.includes(q); x.hidden = !ok; if (ok) n++; }); $('lex-vide').hidden = n > 0; },
        click: e => { const o = e.target.closest('[data-o]'); if (o) { ouvrirAide(o.dataset.o, true); return; } if (e.target.closest('[data-tuto-arene]')) { fermer(); if (fosse) { toastCmd('Terminez d’abord votre combat.'); return; } lancerTutoArene(); return; } if (e.target.closest('[data-tuto]')) { fermer(); partie = null; lancerTuto(); } } });
  }
  $('b-aide').addEventListener('click', () => ouvrirAide('lex'));
  function majPerf() { const b = $('b-perf'); if (!b || !window.Ciel) return; const on = Ciel.lite(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.title = on ? 'Mode optimisé : activé (toucher pour le couper)' : 'Mode optimisé : ciel figé, sans animations décoratives'; }
  if ($('b-perf') && window.Ciel) { majPerf(); Ciel.onLite(majPerf);
    $('b-perf').addEventListener('click', () => { const on = !Ciel.lite(); Ciel.setLite(on); majPerf(); toastCmd(on ? 'Mode optimisé activé : animations décoratives coupées (aussi dans le Coffre et le Grimoire)' : 'Mode optimisé coupé'); }); }

  // =====================================================================
  // EXPÉDITION (avant de partir)
  // =====================================================================
  const MODES = { entrainement: ['Entraînement', () => (3 - S.essais) + ' / 3 essais'], quotidien: ['Quotidien', () => S.quotidienFait ? 'fait aujourd’hui' : '1 sortie par jour'], infini: ['Île Maudite', () => 'record ' + S.record + ' étage(s)'] };
  function donjonDuMode() { return S.mode === 'entrainement' ? D.entrainement(S.sem) : S.mode === 'quotidien' ? D.quotidien(S.jour, S.sem) : D.infini(Date.now(), null, S.sem); }
  function blocage() {
    const f = fiche(); if (f.erreurs.length) return 'Fiche invalide : ' + f.erreurs[0];
    if (!objetsEquipes().length) return 'Votre Mage n’a rien d’équipé (onglet Mage).';
    if (!S.sansLimite) { if (S.mode === 'entrainement' && S.essais >= 3) return 'Plus d’essai d’entraînement aujourd’hui.'; if (S.mode === 'quotidien' && S.quotidienFait) return 'Quotidien déjà fait aujourd’hui.'; }
    if (S.mode === 'infini') { const b = objetsEquipes().filter(o => recharge(o.id)); if (b.length) return b.length + ' objet(s) sans copie chargée (' + Math.max(...b.map(o => recharge(o.id))) + ' h) : changez d’équipement ou rechargez-les au comptoir.'; }
    return '';
  }
  function bandeauSaison(cls) {
    const sa = SAISONS[0], c = S.sem, sl = BE.SOUS_LIEUX[c];
    return '<div class="bandeau-saison ' + cls + '" style="--cs:' + coulSaison(sa.h) + ';--cc:' + coulChap(sa.h, c) + '"><span class="bs-s">Saison ' + sa.n + ' · ' + esc(sa.nom) + '</span><b>Chapitre ' + c + ' · ' + esc(sl.nom) + '</b></div>';
  }
  function majTitreSaison() { const t = $('titre-saison'), on = ecran === 'expedition' && !partie && !enTuto && S.titreExp === 'tete'; t.innerHTML = on ? bandeauSaison('tete') : ''; t.hidden = !on; }
  function rExpedition() {
    if (!charge) return;   // avant le chargement des vraies données : message « Chargement… »
    if (!partie && !enTuto && !tutoA) reprendrePartie();
    majTitreSaison();
    if (partie) { $('avant').hidden = true; $('partie').hidden = false; rPartie(); return; }
    if (!enTuto && etat().cat && etat().cat !== 'donjon') changerCat('donjon');
    $('avant').hidden = false; $('partie').hidden = true;
    const d = donjonDuMode(), sl = BE.SOUS_LIEUX[S.sem], err = blocage(), f = fiche();
    const portes = Object.entries(MODES).map(([k, [l, s]]) => { const dec = k === 'infini' ? 'ile' : k === 'entrainement' ? 'classe' : DECOR_SEM[S.sem];
      return '<button class="porte ciel-' + dec + (S.mode === k ? ' on' : '') + '" data-mode="' + k + '">' + G.decor(dec) + (k === 'entrainement' ? '<span class="vtag">illusion</span>' : '') + '<b>' + l + '</b><span>' + s() + '</span></button>'; }).join('');
    const lieu = S.mode === 'infini' ? 'L’Île Maudite' : sl.nom, sous = S.mode === 'infini' ? 'Ziggourat · ' + sl.ile : S.mode === 'entrainement' ? 'Salle des illusions · ' + sl.nom + ' recréés' : 'Porto-Libré · scénario du jour';
    const rec = S.mode === 'entrainement' ? '1 fragment par victoire' : S.mode === 'quotidien' ? '4 fragments · 2 si partielle · 1 si gardien atteint' : 'butin en PO';
    const vign = objetsEquipes().map(o => '<img loading="lazy" src="../data/svg/' + o.id + '.svg#fige" alt="" title="' + esc(o.nom) + '" style="--rc:' + RC[o.rarete] + '">').join('');
    const C = commandesDuJour();
    $('avant').innerHTML = (S.titreExp === 'portes' ? bandeauSaison('portes') : '') + '<div class="portes">' + portes + '</div>'
      + '<article class="pane quete">' + (S.titreExp === 'carte' ? bandeauSaison('carte') : '') + '<div class="dim sm">' + sous + '</div><div class="lieu">' + lieu + '</div><p class="resume">' + esc(d.resume.replace(' (Même scénario toute la semaine.)', '')) + '</p>'
      + '<div class="infos"><span class="tag or">' + rec + '</span>' + (S.mode === 'infini' ? '<span class="tag ko">équipement en recharge 20 h au retour</span>' : '<span class="tag vio">équipement surchargé : rien ne s’épuise</span>') + '</div>'
      + '<div class="pane" style="background:rgba(0,0,0,.2);margin-bottom:12px;padding:10px"><div class="mini-mage"><div class="vignettes">' + (vign || '<span class="dim sm">Aucun objet équipé.</span>') + '</div><div class="mini-stats"><span>' + f.pvMax + '<small>PV</small></span><span>+' + f.atq + '<small>ATQ</small></span><span>' + f.def + '<small>DEF</small></span><span>+' + f.jds + '<small>JdS</small></span></div></div>'
      + '<div style="margin-top:8px;text-align:right"><button class="btn mini" data-nav-to="mage">Préparer mon Mage ›</button></div></div>'
      + '<button class="cta" id="b-partir"' + (err ? ' disabled' : '') + '>Entrer</button><p class="erreur">' + esc(err) + '</p></article>'
      + tableauCommandes(C);
  }
  // ---------------- COMMANDES DE L'ACADÉMIE (tableau des Tours) ----------------
  // Ce ne sont PAS des « quêtes » (mot réservé à une future catégorie) : les maîtres des Tours affichent leurs commandes du jour au tableau.
  const ctxCmd = () => ({ uid: (window.auth && auth.currentUser && auth.currentUser.uid) || '', ecole: ext.ecole, cast: ext.sorts ? (ext.sorts.j === DJ.jourCle(Date.now()) ? ext.sorts.n : 0) : null, familles: BE.FAMILLES });
  function commandesDuJour() {
    if (enTuto) return etat().cmd; const ctx = ctxCmd(), C = etat().cmd;
    if (!ctx.uid || !DjCloud.pret()) return C && C.j === DJ.jourCle(Date.now()) ? C : null;   // avant la synchro : jamais de tirage (la graine dépend du compte)
    if (DJ.commandes(etat(), Date.now(), ctx)) DjCloud.modifie(); return etat().cmd;
  }
  const ICO_TOUR = { betes: () => G.FAM['bête']('#fbbf24'), cartes: () => G.D20('#22d3ee'), ruines: () => G.ICO.po(OR), ecole: () => G.ICO.tp('#a78bfa'), intendance: () => G.ICO.fiole('#f87171') };
  function ligneCmd(c, i, C) {
    const T = DJ.CMD[c.type] || DJ.HEBDO[c.type], fini = c.prog >= c.n, hebdo = i === 'hebdo';
    const nomE = ext.ecole ? ECOLES[ext.ecole] : '', tour = c.type === 'sorts' || c.type === 'ecole' ? (nomE ? 'Tour de ' + (/^[AÉEIOU]/.test(nomE) ? 'l’' : 'la ') + nomE : 'Tour de ton école') : DJ.TOURS[T.tour];
    const gain = hebdo ? '+' + c.fr + ' fragment' + (c.fr > 1 ? 's' : '') : '+' + c.po + ' PO';
    const action = c.rendu ? '<span class="cmd-ok">' + 'reçu' + '</span>'
      : fini ? '<button class="btn mini pri" data-cmd-rendre="' + i + '">' + gain + '</button>'
      : '<span class="cmd-gain">' + gain + '</span>' + (!hebdo && !C.relance ? '<button class="cmd-relance" data-cmd-relance="' + i + '" title="Relancer (gratuit, 1 par jour)" aria-label="Relancer cette commande">↻</button>' : '');
    return '<div class="commande' + (c.rendu ? ' rendue' : '') + (hebdo ? ' hebdo' : '') + '"><div class="ico">' + (ICO_TOUR[T.tour] || ICO_TOUR.cartes)() + '</div><div class="txt"><b>' + esc(tour) + '</b> · ' + esc(DJ.texteCmd(c))
      + '<div class="barre"><i style="transform:scaleX(' + Math.min(1, c.prog / c.n).toFixed(3) + ')"></i></div></div><span class="sm dim cmd-n">' + Math.min(c.prog, c.n) + '/' + c.n + '</span>' + action + '</div>';
  }
  function tableauCommandes(C) {
    if (!C || !C.liste) return '';
    return '<article class="pane" id="commandes"><h2>Commandes de l’Académie</h2><p class="dim sm" style="margin:-4px 0 6px">Les maîtres des Tours affichent leurs commandes au tableau de l’Académie. Renouvelées chaque jour à minuit.</p>'
      + C.liste.map((c, i) => ligneCmd(c, i, C)).join('')
      + (C.hebdo ? '<div class="lbl-m" style="margin-top:10px">Commande de la semaine</div>' + ligneCmd(C.hebdo, 'hebdo', C) : '')
      + '<p class="dim sm" style="margin-top:6px">' + (C.relance ? 'Relance du jour utilisée.' : '1 relance gratuite par jour (↻).') + (!ext.sorts ? '' : ' Les sorts lancés au Grimoire comptent à la prochaine ouverture des Donjons.') + '</p></article>';
  }
  // évènement de jeu → commandes (hors tutoriel) ; une commande remplie l'annonce discrètement
  function cmdEv(type, v, meta) {
    if (enTuto || !partieReelle()) return;
    const f = DJ.cmdEvent(etat(), type, v, meta); if (f.length) { Son.reussite(); f.forEach(c => toastCmd('Commande remplie : ' + DJ.texteCmd(c))); }
  }
  const partieReelle = () => !partie || partie.d.mode !== 'tuto';
  function toastCmd(t) { const el = document.createElement('div'); el.className = 'toast-cmd'; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.classList.add('on'), 20); setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 400); }, 3200); }
  $('avant').addEventListener('click', e => {
    const cr = e.target.closest('[data-cmd-rendre]'); if (cr) { const i = cr.dataset.cmdRendre, c = DJ.cmdRendre(etat(), i === 'hebdo' ? 'hebdo' : +i); if (c) { Son.critique(); sauver(); rExpedition(); } return; }
    const cl = e.target.closest('[data-cmd-relance]'); if (cl) { confirmer('Relancer cette commande', 'Remplacer cette commande par une autre ? Une seule relance gratuite par jour.', 'Relancer', () => { if (DJ.cmdRelancer(etat(), +cl.dataset.cmdRelance, ctxCmd(), Date.now())) { sauver(); rExpedition(); } }); return; }
    const m = e.target.closest('[data-mode]'); if (m) { S.mode = m.dataset.mode; sauver(); rExpedition(); return; }
    if (e.target.closest('[data-nav-to]')) { aller(e.target.closest('[data-nav-to]').dataset.navTo); return; }
    if (e.target.id === 'b-partir') partir();
  });

  // =====================================================================
  // PARTIE — scène « visual novel »
  // =====================================================================
  // rythme du récit (expédition, Fosse, Arène) : réglage gardé sur l'appareil
  const VITESSES = ['manuel', 'x1', 'x2', 'x5'], FACT = { manuel: 1, x1: 1, x2: 2, x5: 5 }, LIB_V = { manuel: '⏸ Manuel', x1: '<i>▶ </i>Auto ×1', x2: '<i>▶▶ </i>Auto ×2', x5: '<i>▶▶▶ </i>Auto ×5' };
  const lireVit = cle => { try { const v = localStorage.getItem(CHANNEL.lsk(cle)); return VITESSES.includes(v) ? v : 'manuel'; } catch (e) { return 'manuel'; } };
  const vitSuivante = (v, cle) => { const n = VITESSES[(VITESSES.indexOf(v) + 1) % VITESSES.length]; try { localStorage.setItem(CHANNEL.lsk(cle), n); } catch (e) {} return n; };
  const albinosEnAttente = [];
  function crochets() {
    const b = cid => S.best[cid] = S.best[cid] || { r: 0, v: 0, a: 0 };
    return { onRencontre: (c, a) => { const x = b(c), nouveau = a && !x.a; x.r++; if (a) { x.a = 1; albinosEnAttente.push({ cid: c, nouveau }); } }, onVictoire: c => { b(c).v++; cmdEv('vaincre', 1); const bc = BE.parId[c]; if (bc) cmdEv('famille', 1, { famille: bc.famille }); } };
  }
  function nouvellePartie(donjon, opts) { partie = new D.Partie(fiche(), opts.rng || Math.random, donjon, opts); partie.immortel = S.pvInf; partie._lu = 0; partie._journal = []; ui = { texteFini: false }; }
  // ----- EXPÉDITION EN COURS gardée sur l'appareil : un rechargement (geste, mise à jour, application fermée) ramène exactement au même endroit -----
  // { uid, id, n, p (photo), ui, alb } ; écrite dans le même souffle que l'état du joueur après chaque action, effacée quand le bilan est versé.
  // id + n : si le jeu est ouvert deux fois, seule la version la plus récente continue (jamais de butin versé deux fois, ni de jet rejoué).
  const CLE_PARTIE = () => CHANNEL.lsk('coffre-donjons-partie');
  const lirePartie = () => { try { const x = JSON.parse(localStorage.getItem(CLE_PARTIE()) || 'null'); return x && x.uid && x.uid === DjCloud.uid() ? x : null; } catch (e) { return null; } };
  function garderPartie(uiApres) {
    const p = partie; if (!p || !p._id || p._verse) return;
    try { localStorage.setItem(CLE_PARTIE(), JSON.stringify({ uid: p._uid, id: p._id, n: (p._n || 0) + 1, p: p.photo(), ui: uiApres || ui, alb: albinosEnAttente })); p._n = (p._n || 0) + 1; p._garde = true; }
    catch (e) { p._garde = false; oublierPartie(); }   // stockage plein ou refusé : on joue comme avant, sans filet (et sans vieille photo)
  }
  const oublierPartie = () => { try { localStorage.removeItem(CLE_PARTIE()); } catch (e) {} majNav(); };
  function reprendrePartie() {
    const x = lirePartie(); if (!x) return false;
    try { const p = D.Partie.reprendre(x.p, crochets()); p._id = x.id; p._uid = x.uid; p._n = x.n; p._garde = true; partie = p; ui = x.ui || { texteFini: false };
      albinosEnAttente.length = 0; (x.alb || []).forEach(a => albinosEnAttente.push(a)); dialogue(p.salle() || p.d.salles[p.d.salles.length - 1]);   // essai d'affichage : une photo illisible ne doit jamais bloquer la page
      toastCmd('Expédition reprise là où vous en étiez'); if (!ui.resultat) setTimeout(montrerAlbinos, 400); return true; }
    catch (e) { console.warn('[donjons] reprise', e); if (partie && partie._verse) return true; partie = null; ui = {}; oublierPartie(); toastCmd('L’expédition en cours n’a pas pu être reprise'); return false; }
  }
  // avant chaque action : cette page a-t-elle bien la dernière version de l'expédition ?
  function partieAJour() {
    const p = partie; if (!p || !p._garde || p._verse) return true;
    const x = lirePartie(); if (x && x.id === p._id && x.n === p._n) return true;
    partie = null; ui = {}; if (!x) toastCmd('Cette expédition a été terminée dans une autre fenêtre'); rExpedition(); majNav(); return false;
  }
  function partir() {
    if (lirePartie()) { rExpedition(); return; }   // une expédition attend déjà : on la reprend
    if (blocage()) return;
    if (S.mode === 'entrainement') S.essais = S.essais + 1; if (S.mode === 'quotidien') { S.quotidienFait = true; if (window.DjDefis) DjDefis.noterJour(etat().defis, Date.now(), 'quotidien'); } DJ.stat(etat(), 'sortie.' + S.mode);
    const inf = S.mode === 'infini', ent = S.mode === 'entrainement', cb = lireCombat();   // 1 fiole achetée par sortie ; offerte à l'entraînement
    const opts = Object.assign(inf ? { tp: S.tp } : {}, ent ? { fioles: 1, offerte: true } : { fioles: fioleEmportee(cb && !cb.arene && !(cb.f || {}).arene ? cb.c : null) }, crochets(), { appeau: S.appeauArme, albinosForce: S.albinosForce });
    if (S.appeauArme) { S.appeauArme = null; S.appeaux = Math.max(0, S.appeaux - 1); } if (MJ.albinos) { MJ.albinos = false; mjSave(); }
    nouvellePartie(donjonDuMode(), opts); partie._uid = DjCloud.uid(); partie._id = partie._uid ? Date.now().toString(36) + Math.random().toString(36).slice(2, 7) : ''; partie._equip = objetsEquipes().map(o => o.id);
    sauver(); prendreLignes(); garderPartie(); rExpedition(); window.scrollTo(0, 0); montrerAlbinos();
  }
  const prendreLignes = () => { const n = partie.log.slice(partie._lu); partie._lu = partie.log.length; partie._journal = partie._journal.concat(n).slice(-600); return n; };
  const illusion = () => partie && (partie.d.mode === 'entrainement' || partie.d.mode === 'tuto');
  function decorCourant(s) { const p = partie; if (p.d.mode === 'tuto') return 'pontons'; if (!p.d.infini) return DECOR_SEM[p.d.sem || S.sem]; return s.gardien ? 'boss' : s.halte ? 'halte' : 'ile'; }
  function rPartie() {
    const p = partie; prendreLignes();
    const s = ui.salleAffichee || p.salle() || p.d.salles[p.d.salles.length - 1], dec = decorCourant(s);
    const pv = Math.max(0, p.pv / p.f.pvMax);
    let points = ''; if (p.d.infini) { const pl = p.place(); points = Array.from({ length: pl.taille }, (_, i) => '<i class="' + (i < pl.pos ? 'fait' : i === pl.pos ? 'ici' : '') + '"></i>').join(''); }
    else points = p.d.salles.map((_, i) => '<i class="' + (i < p.i ? 'fait' : i === p.i ? 'ici' : '') + '"></i>').join('');
    const combat = !p.fin && !ui.resultat && !p.attenteFouille && s.type === 'combat' && p.combat;
    let h = '<div class="scene-vn"><div class="scene-fond ciel-' + dec + (illusion() ? ' illusion' : '') + '">' + G.decor(dec) + '<div class="brume"></div>'
      + '<div class="hud"><div class="pv"><div class="barre"><i style="transform:scaleX(' + pv.toFixed(3) + ')"></i></div><small>PV ' + p.pv + ' / ' + p.f.pvMax + chantHtml(p) + '</small></div>'
      + '<div class="droite">' + (p.d.infini ? 'Étage ' + p.etage() + ' · ' + p.po + ' PO' : (p.d.mode === 'tuto' ? 'Essai guidé' : (p.d.mode === 'entrainement' ? 'Illusion · ' : '') + 'Salle ' + Math.min(p.i + 1, p.d.salles.length) + ' / ' + p.d.salles.length)) + '<div class="points">' + points + '</div></div></div>';
    if (combat) h += creatureHtml(p.combat.ens[0], s);
    h += '<div class="btns-scene"><button class="carnet mus' + (Musique.voulue() && S.son ? '' : ' off') + '" data-act="musique" aria-label="Couper ou remettre la musique">♫</button><button class="carnet" data-act="carnet">Carnet</button></div></div>';
    h += '<div class="dialogue" id="dialogue">' + (p.d.mode === 'tuto' || (p.fin && !ui.resultat) ? '' : BTN_VIT(vitE())) + dialogue(s) + '</div></div>';
    $('partie').innerHTML = h; majNav();
    ecrireTexte(); MusiqueExp.suivre(); programmerSuite();
  }
  // ----- VITESSE DU RÉCIT (Manuel, Auto ×1 / ×2 / ×5), comme dans la Fosse mais avec son propre réglage -----
  // Le joueur fait toujours ses choix lui-même : Auto accélère l'écriture et passe seul les écrans de résultat ; ×5 coupe aussi l'animation du dé.
  let vitesseE = lireVit('expedition-vitesse'), suiteAuto = 0;
  const vitE = () => partie && partie.d.mode === 'tuto' ? 'manuel' : vitesseE;
  function programmerSuite() {
    clearTimeout(suiteAuto); const b = document.querySelector('#dialogue [data-act="suite"]'), v = vitE(); if (!b) return;
    b.classList.remove('auto'); if (v === 'manuel' || !ui.resultat) return;
    const p = partie, u = ui, ms = (1400 + 26 * document.querySelector('#dialogue .texte').textContent.length + 26 * document.querySelector('#dialogue .resultat').textContent.length) / FACT[v];
    b.style.setProperty('--auto', Math.round(ms) + 'ms'); void b.offsetWidth; b.classList.add('auto');
    const pause = () => document.hidden || ecran !== 'expedition' || $('modale').classList.contains('on') || $('albinos').classList.contains('on');   // Carnet, Mage, Bestiaire… : le récit attend
    const suivre = () => { if (partie !== p || ui !== u) return; if (pause()) { suiteAuto = setTimeout(suivre, 500); return; } jouer({ dataset: { act: 'suite' } }); };
    suiteAuto = setTimeout(suivre, ms);
  }
  // Loriot d'Or : chants restants
  const chantHtml = p => { const s = p.f.soins.find(x => x.type === 'chant'), n = s ? p.charges[s.id] || 0 : 0; return n ? '<span class="chant" title="Loriot d’Or : encore ' + n + ' chants">' + ICO_LORIOT + n + '</span>' : ''; };
  // pastilles des états actifs d'un porteur (etats.js) : icône + tours restants
  function etatsHtml(p) {
    const ET = window.QuetesEtats; if (!ET || !p || !p.etats) return '';
    const L = ET.actifs(p); if (!L.length) return '';
    return '<span class="etl">' + L.map(x => '<i class="etat" style="--c:' + ET.ETATS[x.k].coul + '" title="' + esc(ET.ETATS[x.k].nom + ' : ' + ET.ETATS[x.k].aide) + '">' + G.ETAT[x.k](ET.ETATS[x.k].coul) + '<b>' + x.n + '</b></i>').join('') + '</span>';
  }
  function creatureHtml(e, s) {
    const col = s.gardien ? '#f97316' : '#e2e8f0';
    return '<div class="creature' + (e.albinos ? ' albinos' : '') + '" id="creature"><div class="halo"></div>' + (G.FAM[e.famille] || G.INCONNU)(e.albinos ? '#ffffff' : col) + '</div>'
      + '<div class="ennemi-barre"><div class="barre"><i style="transform:scaleX(' + (e.pv / e.pvMax).toFixed(3) + ')"></i></div>' + e.pv + ' / ' + e.pvMax + ' PV' + etatsHtml(e) + '</div>';
  }
  const BTN_HISTO = '<button class="btn" data-act="historique">Historique</button>';
  function dialogue(s) {
    const p = partie;
    if (p.fin && !ui.resultat) return bilan();
    if (ui.resultat) { const r = ui.resultat; return '<span class="plaque' + (r.ko ? ' ko' : '') + '">' + esc(r.plaque) + '</span><div class="texte" data-plein="1">' + esc(r.texte) + '</div>' + resultatHtml(r) + '<div class="suite">' + (r.boss ? BTN_HISTO : '') + '<button class="btn" data-act="suite">Continuer ›</button></div>'; }
    if (p.attenteFouille) return '<span class="plaque">' + esc(s.titre) + '</span><div class="texte" data-t="Le boss est vaincu. La salle est silencieuse… une dernière récompense vous attend peut-être."></div><div class="choix" id="choix"><button data-act="fouiller"><span class="lib">Fouiller la salle du boss</span><span class="jet">JdS · investigation</span></button><button data-act="passer"><span class="lib">Monter sans fouiller</span></button></div><div class="suite">' + BTN_HISTO + '</div>';
    if (s.type === 'combat') return combatHtml(s);
    return sceneHtml(s);
  }
  function sceneHtml(s) {
    const p = partie, f = p.f;
    const plaque = p.d.infini ? (s.halte ? 'Halte' : s.evenement ? 'Évènement' : 'Île Maudite') : (p.d.mode === 'tuto' ? 'Les Pontons Noyés' : BE.SOUS_LIEUX[p.d.sem || S.sem].nom);
    let h = '<span class="plaque">' + esc(plaque) + '</span><div class="texte" data-t="' + esc(s.texte) + '"></div><div class="choix" id="choix"' + (ui.texteFini ? '' : ' hidden') + '>';
    s.choix.forEach((c, k) => {
      let droite = '';
      if (c.utiliser) droite = f.traits.has(c.utiliser) ? '<span class="jet">objet<span class="pct h">sûr</span></span>' : '<span class="jet">il faut « ' + T(c.utiliser) + ' »</span>';
      else if (c.jet) { const moi = !!c.ecole && c.ecole === f.ecole, moi2 = !moi && !!c.ecole && c.ecole === f.ecole2, o = p.optScene(c), ch = chance(100 * M.proba(f, o), f.rang, s.id + '|' + k, moi);
        const tr = (c.av || []).filter(t => f.traits.has(t)), av = o.avantageForce || tr.length || moi, ds = o.desav;
        const avt = av && ds ? '<span class="avd">avantage et désavantage s’annulent</span>' : av ? '<span class="avd av">▲ avantage · ' + (tr.length ? T(tr[0]) : moi ? 'votre école' : 'faveur') + '</span>' : ds ? '<span class="avd ds">▼ désavantage</span>' : '';
        droite = '<span class="jet">' + avt + (c.jet === 'jds' ? 'JdS' : c.jet.toUpperCase()) + ' · DD ' + c.dd + (c.ecole ? ' · <span class="ecole">' + (moi ? '★ ' : moi2 ? '☆ +2 · ' : '') + ECOLES[c.ecole] + '</span>' : '') + (ch ? '<span class="pct ' + classe(ch.v) + '">' + ch.t + '</span>' : '') + '</span>'; }
      h += '<button data-choix="' + k + '"' + (c.utiliser && !f.traits.has(c.utiliser) ? ' disabled' : '') + '><span class="lib">' + esc(c.t) + '</span>' + droite + '</button>';
    });
    if (p.peutSortir()) h += '<div class="sortie"><button class="btn" data-act="tp"' + (p.tp ? '' : ' disabled') + '>Parchemin de Téléportation<small>sortie sûre (' + p.tp + ')</small></button><button class="btn" data-act="pied">Remonter à pied<small>risque ' + Math.round(p.chanceRencontre() * 100) + ' %</small></button></div>';
    return h + '</div>';
  }
  function combatHtml(s) {
    const p = partie, c = p.combat, e = c.ens.find(x => x.pv > 0) || c.ens[0];
    const bc = e.cid ? BE.parId[e.cid] : null, eb = bc ? (S.best[bc.id] || {}) : {}, maitrise = (eb.v || 0) >= BE.MAITRISE;
    const faible = (e.faiblesse || []).some(t => p.f.traits.has(t)), av = faible || c.premier || !!p.flags.avProchain, ds = !!(c.desavSuivant || p.flags.desavProchain);
    let p1 = 0; for (let d = 1; d <= 20; d++) if (d === 20 || (d !== 1 && d + p.f.atq >= e.def)) p1++; p1 /= 20;
    const pr = 100 * (av && !ds ? 1 - (1 - p1) * (1 - p1) : ds && !av ? p1 * p1 : p1), ch = maitrise ? { t: Math.round(pr) + ' %', v: pr } : chance(pr, p.f.rang, (e.cid || e.nom) + '|atq', false);
    const texte = ui.tour ? ui.tour : s.texte;
    return '<span class="plaque ko">' + esc(e.nom) + (e.albinos ? ' ✶' : '') + '</span><div class="texte"' + (ui.tour ? ' data-plein="1">' + esc(texte) : ' data-t="' + esc(texte) + '">') + '</div>'
      + '<div class="effets" style="margin-top:8px"><span class="tag">' + (s.gardien ? (p.d.infini ? 'boss · ne fuit jamais' : 'gardien') : s.mimic ? 'mimic' : 'combat') + ' · tour ' + c.tour + (p.d.infini && s.gardien ? '' : ' / 3') + '</span><span class="tag">DEF ' + e.def + '</span>'
      + (ch ? '<span class="tag" style="color:var(--' + (ch.v >= 70 ? 'ok' : ch.v >= 45 ? 'or' : 'ko') + ')">toucher ' + ch.t + (maitrise ? ' ★' : '') + '</span>' : '') + (av && ds ? '<span class="tag">avantage et désavantage s’annulent</span>' : av ? '<span class="tag or">▲ avantage · ' + (faible ? 'point faible' : c.premier ? 'premier coup' : 'faveur') + '</span>' : ds ? '<span class="tag ko">▼ désavantage</span>' : '') + (eb.v && bc ? '<span class="tag vio">faible : ' + (bc.faiblesses.map(T).join(', ') || '—') + '</span>' : '') + '</div>'
      + '<div class="actions"><button class="btn att" data-act="attaquer">Attaquer · ' + p.f.de + '</button><button class="btn" data-act="soin"' + (p.soinDispo() ? '' : ' disabled') + '>Soin' + (M.nbSoins(p) ? ' · ' + M.nbSoins(p) : '') + '</button><button class="btn" data-act="fuir"' + (s.gardien ? ' disabled' : '') + '>Fuir</button>' + rageBtn(p) + '</div>';
  }
  function rageBtn(p) { const s = p.f.soins.find(x => x.type === 'frappe'); if (!s) return ''; const n = p.charges[s.id] || 0; return '<button class="btn rage" data-act="rage"' + (n ? '' : ' disabled') + '><b>Frappe de Rage · ' + n + '</b><small>' + (n ? 'si elle touche : +' + s.de + ' dégâts, et autant de PV pour vous' : 'épuisée pour cette sortie') + '</small></button>'; }
  function resultatHtml(r) {
    return '<div class="resultat">' + (r.jet ? '<div class="jet-ligne">' + esc(r.jet) + '</div>' : '') + (r.verdict ? '<div class="verdict ' + r.cl + '">' + r.verdict + '</div>' : '')
      + r.msgs.map(m => '<div>' + esc(m) + '</div>').join('') + (r.effets.length ? '<div class="effets">' + r.effets.map(x => '<span class="tag ' + x[1] + '">' + esc(x[0]) + '</span>').join('') + '</div>' : '') + '</div>';
  }
  function motProf() {
    const p = partie;
    if (p.d.mode === 'entrainement') return '<div class="mot-prof"><b>' + PROF + '</b>' + (p.fin === 'reussite' ? 'D’un claquement de doigts, Maîtresse Évelyne dissipe l’illusion : « Joli travail. Le vrai donjon sera moins indulgent. »'
      : p.fin === 'partielle' ? 'L’illusion se dissipe. « Vous vous en êtes sorti, mais le gardien vous a filé entre les doigts. Recommencez. »'
      : 'Maîtresse Évelyne vous relève : heureusement, ce n’était qu’une illusion d’entraînement. Il n’y a aucune conséquence ; recommencez quand vous voulez.') + '</div>';
    if (p.d.mode === 'quotidien') return '<div class="mot-prof"><b>Intendance de l’Académie</b>Votre équipement était surchargé par l’Académie : il ne s’est pas épuisé, il reste disponible tout de suite.</div>';
    return '';
  }
  function bilan() {
    const p = partie; if (!p._verse) { p._verse = verser(); if (p.d.mode !== 'tuto') DJ.stat(etat(), 'fin.' + p.d.mode + '.' + p.fin); noterDefis(p); sauver(); if (p._id) oublierPartie(); envoyerAntre(); }
    const v = p._verse, cl = p.fin === 'echec' ? 'ko' : p.fin === 'reussite' ? 'ok' : 'or';
    return '<span class="plaque' + (cl === 'ko' ? ' ko' : '') + '">Fin de l’expédition</span><div class="bilan"><div class="res ' + cl + '">' + { reussite: 'Réussite', partielle: 'Réussite partielle', echec: 'Échec', retour: 'Retour' }[p.fin] + '</div><p>' + v.txt + '</p>'
      + (p.butins.length ? '<ul class="butins">' + p.butins.map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>' : '') + motProf()
      + (p.d.infini ? '<p class="note">Vos objets ne sont jamais perdus : ils seront de nouveau utilisables dans 20 h (ou plus tôt au Comptoir).</p>' : '')
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">' + BTN_HISTO + '<button class="btn" data-act="livre">Livre des Monstres</button><button class="btn pri" data-act="retour" style="grid-column:1/-1">Retour à l’expédition</button></div></div>';
  }
  function verser() {
    const p = partie, g = p.recompense();
    if (p.d.mode === 'tuto') return { txt: 'Essai guidé terminé.' };
    if (!p.offerte) S.fioles = Math.max(0, S.fioles - Math.max(0, p.fiolesDepart - p.fioles));   // seule la fiole bue est perdue
    if (p.d.infini) {
      const e = p.etagesFinis(), rap = p.poRapportes(); DJ.gagnerPO(etat(), rap); if (rap) cmdEv('butin', rap); cmdEv('etage', e);
      S.tp = Math.max(0, S.tp - (p.tpDepart - p.tp));
      DJ.mettreEnRecharge(etat(), p._equip || objetsEquipes().map(o => o.id), Date.now()); if (e > S.record) S.record = e; DJ.stat(etat(), 'etages', e);   // recharge 20 h : Île Maudite SEULEMENT
      return { txt: (p.fin === 'retour' ? 'Rentré sain et sauf : <b>' + rap + ' PO</b> rapportés.' : p.po ? 'Ramené, réanimé et soigné : taxe de résurrection −' + Math.round(p.taxe * 100) + ' % → <b>' + rap + ' PO</b> sur ' + p.po + '.' : 'Ramené, réanimé et soigné. Vous n’aviez pas encore de butin à perdre.') + '<br><span class="dim sm">' + e + ' étage(s) terminé(s) · équipement en recharge 20 h</span>' };
    }
    DJ.gagnerFragments(etat(), g); if (p.d.mode === 'quotidien' && p.fin === 'reussite') cmdEv('quotidiens', 1); if (!g) return { txt: '<span class="dim">Aucun fragment' + (p.d.mode === 'entrainement' ? ' : à l’entraînement, seule la victoire sur le gardien rapporte.' : '.') + '</span>' };
    return { txt: '<b>+' + g + ' fragment' + (g > 1 ? 's' : '') + '</b>' + (p.fin === 'echec' && p.gardienAtteint ? ' (gardien atteint)' : '') };
  }
  // ----- historique / carnet -----
  function ouvrirHistorique(titre, lignes) {
    const L = lignes || partie._journal; let h = '';
    L.forEach(l => { if (/^— Tour/.test(l)) h += '<div class="lbl-m" style="margin-top:8px">' + esc(l.replace(/—/g, '').trim()) + '</div>'; else if (/^★/.test(l)) h += '<div class="journal-l" style="color:var(--or2)">' + esc(l) + '</div>'; else h += '<div class="journal-l"' + (/d20 /.test(l) ? ' style="color:var(--dim)"' : '') + '>' + esc(l.replace(' (truqué)', '')) + '</div>'; });
    ouvrir(titre, h || '<p class="dim">Rien encore.</p>');
  }
  // ----- texte qui s'écrit (touche pour finir) -----
  let anim = 0;
  function ecrireTexte() {
    const el = document.querySelector('#dialogue .texte'); if (!el) return; cancelAnimationFrame(anim);
    if (el.dataset.plein || !el.dataset.t) { ui.texteFini = true; montrerChoix(); return; }
    const t = el.dataset.t; if (REDUIT || ui.texteFini || vitE() === 'x5') { el.textContent = t; ui.texteFini = true; montrerChoix(); return; }
    let pos = 0, t0 = performance.now(), dernier = -1; ui.vitesse = 75 * FACT[vitE()];
    const pas = now => { pos += (now - t0) / 1000 * ui.vitesse; t0 = now; const i = Math.min(t.length, Math.floor(pos)); if (i !== dernier) { dernier = i; el.innerHTML = esc(t.slice(0, i)) + (i < t.length ? '<span class="curseur"></span>' : ''); } if (i < t.length) anim = requestAnimationFrame(pas); else { ui.texteFini = true; montrerChoix(); } };
    anim = requestAnimationFrame(pas);
  }
  // 1er toucher : le texte accélère (×5) ; 2e toucher : il s'affiche d'un coup
  function finirTexte(force) { const el = document.querySelector('#dialogue .texte'); if (el && el.dataset.t && !ui.texteFini) { if (!force && ui.vitesse && ui.vitesse < 300) { ui.vitesse = 380; return true; } cancelAnimationFrame(anim); el.textContent = el.dataset.t; ui.texteFini = true; montrerChoix(); return true; } return false; }
  function montrerChoix() { const c = $('choix'); if (c) c.hidden = false; tutoEvent('texte'); }

  // ----- dé : lancé, roule, rebondit, puis résultat (couleur NEUTRE : rien ne trahit l'issue avant le chiffre) -----
  let deFin = null;
  const FISSURE = '<svg class="fissure" viewBox="0 0 64 64" aria-hidden="true"><path d="M24 9 L21 19 L26 25 L18 33 L22 42 L17 54"/><path d="M26 25 L33 21 M18 33 L11 35 M22 42 L29 47"/></svg>';
  function lancerDe(x, suite) {
    const el = $('de'), deux = x.des.length > 1, col = couleurDe(), garde = deux ? (x.des[0] === x.n ? 0 : 1) : 0;
    el.innerHTML = '<div class="boite"><div class="mode">' + (deux ? x.mode : '') + '</div><div class="des' + (deux ? ' deux' : '') + '">' + x.des.map((d, i) => '<div class="wrapd">' + G.D20(col) + (x.crit === 'ko' && d === 1 ? FISSURE : '') + '</div>').join('') + '</div><div class="verdict ' + x.cl + '">' + esc(x.verdict) + '</div></div>'
      + (x.crit === 'ok' ? '<div class="etincelles">' + Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, r = 110 + Math.random() * 90; return '<i style="--x:' + Math.round(Math.cos(a) * r) + 'px;--y:' + Math.round(Math.sin(a) * r) + 'px;animation-delay:' + (Math.random() * .25).toFixed(2) + 's"></i>'; }).join('') + '</div>' : '');
    const svgs = [...el.querySelectorAll('.d20')], wraps = [...el.querySelectorAll('.wrapd')], nums = svgs.map(s => s.querySelector('.d20n'));
    el.className = 'de'; void el.offsetWidth; el.classList.add('on', 'lance');
    let fini = false, t3 = 0;
    const fin = () => { if (fini) return; fini = true; clearInterval(tic); clearTimeout(t2);
      nums.forEach((n, i) => { n.textContent = x.des[i]; }); wraps.forEach((w, i) => w.classList.add(i === garde || (x.crit === 'ko' && x.des[i] === 1) ? 'garde' : 'ecarte'));
      el.classList.add('fini'); if (x.crit) el.classList.add(x.crit === 'ok' ? 'crit-ok' : 'crit-ko');
      (x.crit === 'ok' ? Son.critique : x.crit === 'ko' ? Son.fumble : x.cl === 'ok' ? Son.reussite : Son.echec)();
      t3 = setTimeout(ferme, x.crit ? 1900 : 1200); };
    const ferme = () => { clearTimeout(t3); el.classList.remove('on'); deFin = null; suite && suite(); };
    deFin = () => { if (!fini) fin(); else ferme(); };
    if (REDUIT) { fin(); return; }
    Son.lancer(deux);
    const tic = setInterval(() => nums.forEach(n => { n.textContent = 1 + Math.floor(Math.random() * 20); }), 70);
    const t2 = setTimeout(fin, deux ? 1250 : 1150);
  }
  $('de').addEventListener('click', () => deFin && deFin());
  function infoDe(lignes) {
    const l = lignes.find(x => /d20 /.test(x)); if (!l) return null;
    let m = /d20 \[(\d+), (\d+)\] (avantage|désavantage) → (\d+)/.exec(l), des, n, mode = '';
    if (m) { des = [+m[1], +m[2]]; n = +m[4]; mode = m[3]; } else { m = /d20 (\d+)/.exec(l); n = +m[1]; des = [n]; }
    const ok = /réussite|dégâts/i.test(l) && !/raté|: échec/.test(l), crit = n === 20 && ok ? 'ok' : n === 1 ? 'ko' : null;
    return { n, des, mode, ligne: l, ok, crit, verdict: crit === 'ok' ? 'Réussite critique !' : crit === 'ko' ? 'Échec critique…' : ok ? (/dégâts/.test(l) ? 'Touché !' : 'Réussite') : (/raté/.test(l) ? 'Raté' : 'Échec'), cl: crit === 'ok' ? 'or' : ok ? 'ok' : 'ko' };
  }
  // ----- actions de jeu -----
  function sortieConfirmee(act, fn) {
    const p = partie;
    if (act === 'tp') confirmer('Parchemin de Téléportation', 'Lire un parchemin et quitter l’Île Maudite maintenant, avec vos <b>' + p.po + ' PO</b> ? Il vous en restera ' + (p.tp - 1) + '.', 'Se téléporter', fn);
    else confirmer('Remonter à pied', 'Quitter l’Île à pied ? Risque de rencontre : <b>' + Math.round(p.chanceRencontre() * 100) + ' %</b>. En cas de mort, la taxe de résurrection s’applique.', 'Remonter', fn, true);
  }
  $('partie').addEventListener('click', e => {
    if (!partie) return;
    const bv = e.target.closest('[data-f-vitesse]'); if (bv) { vitesseE = vitSuivante(vitesseE, 'expedition-vitesse'); bv.innerHTML = LIB_V[vitesseE]; ui.vitesse = 75 * FACT[vitesseE]; if (vitesseE === 'x5') finirTexte(true); programmerSuite(); return; }
    if (e.target.closest('#dialogue') && !e.target.closest('button') && finirTexte()) return;
    if (e.target.closest('button')) finirTexte(true);
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.act === 'soin') { const p = partie; choisirSoin(p, p.pv >= p.f.pvMax, cle => { if (partie === p) jouer({ dataset: { act: 'soin', cle } }); }); return; }
    if (b.dataset.act === 'tp' || b.dataset.act === 'pied') { sortieConfirmee(b.dataset.act, () => jouer(b)); return; }
    jouer(b);
  });
  const STATS_DE = { n: 0, deux: 0, brut: 0, v: Array(21).fill(0), b: Array(21).fill(0) };   // jets du Mage vus à l'écran (session)
  function jouer(b) {
    if (!partieAJour()) return;
    const p = partie; p.anim = []; const n0 = p.log.length, pv0 = p.pv, po0 = p.po, s0 = ui.salleAffichee && ui.resultat ? ui.salleAffichee : p.salle(), i0 = p.i;
    let act = b.dataset.act, cJet = null;
    if (b.dataset.choix != null) { const c = s0.choix[+b.dataset.choix]; cJet = c; const r = p.choisirScene(+b.dataset.choix); if (r && r.refuse) p.dire(r.refuse); act = 'choix'; }
    else switch (act) {
      case 'attaquer': case 'soin': case 'rage': case 'fuir': p.agir(act, b.dataset.cle); break;
      case 'fouiller': p.fouiller(); break;
      case 'passer': p.passerFouille(); break;
      case 'tp': p.utiliserTP(); break;
      case 'pied': p.remonter(); break;
      case 'suite': ui = { texteFini: false }; garderPartie(); rPartie(); montrerAlbinos(); tutoEvent('suite'); return;
      case 'musique': if (!S.son) { S.son = true; sauver(); majTete(); if (!Musique.voulue()) Musique.basculer(true); } else Musique.basculer(true); b.classList.toggle('off', !Musique.voulue()); MusiqueExp.suivre(); return;
      case 'carnet': ouvrirHistorique('Carnet de l’expédition'); return;
      case 'historique': ouvrirHistorique('Historique de l’expédition'); return;
      case 'retour': if (partie.d.mode === 'tuto') { finTuto(); return; } partie = null; sauver(); rExpedition(); return;
      case 'livre': if (partie.d.mode === 'tuto') { finTuto(); return; } partie = null; sauver(); aller('bestiaire'); return;
      default: return;
    }
    const lignes = p.log.slice(n0), de = infoDe(lignes);
    if (de) { STATS_DE.n++; STATS_DE.v[de.n]++; if (de.des.length > 1) STATS_DE.deux++; de.des.forEach(d => { STATS_DE.brut++; STATS_DE.b[d]++; }); }
    if (p.i > i0) cmdEv('salles', p.i - i0);
    if (cJet && cJet.jet && de && de.ok) { cmdEv('epreuves', 1); if (cJet.ecole && cJet.ecole === S.ecole) cmdEv('ecole', 1); }
    if (act === 'fouiller') cmdEv('fouille', 1);
    const changeSalle = p.i !== i0 || p.fin || (s0.type === 'combat' && !p.combat) || act === 'choix' || act === 'fouiller' || act === 'passer';
    const effets = []; if (p.pv !== pv0) effets.push([(p.pv > pv0 ? '+' : '') + (p.pv - pv0) + ' PV', p.pv > pv0 ? 'or' : 'ko']); if (p.po !== po0) effets.push(['+' + (p.po - po0) + ' PO', 'or']);
    let msgs = lignes.filter(l => !/d20 |^— Tour/.test(l)).slice(0, 6);
    if (illusion()) msgs = msgs.map(l => /Vous vous effondrez/.test(l) ? 'Vous vous effondrez… puis tout se brouille : l’illusion se dissipe.' : l);
    if (act === 'attaquer' || act === 'rage' || (act === 'fuir' && !changeSalle)) { Son.coup(); const cr = $('creature'); if (cr) { cr.classList.remove('touche'); void cr.offsetWidth; cr.classList.add('touche'); } }
    let fin;   // ce que l'écran montrera après le dé
    if (changeSalle && !(act === 'fouiller' && p.special)) fin = { texteFini: true, salleAffichee: s0, resultat: { plaque: s0.titre, texte: act === 'choix' ? s0.texte : '', ko: de ? !de.ok : p.pv < pv0, boss: !!(s0.gardien || s0.mimic) && s0.type === 'combat',
      jet: (cJet ? cJet.t + (de ? ' · ' : '') : '') + (de ? de.ligne.replace(/^.*? — /, '').replace(' (truqué)', '') : ''), verdict: de ? de.verdict : '', cl: de ? de.cl : 'or', msgs, effets } };
    else fin = { texteFini: true, tour: msgs.join(' ') || ' ' };
    if (fin.resultat && !fin.resultat.texte) fin.resultat.texte = msgs.shift() || '';
    // gardé tout de suite, AVANT l'animation du dé : le résultat est acquis, recharger la page ne permet pas de rejouer le jet
    prendreLignes(); DjCloud.modifie(); garderPartie(fin);
    const anims = p.anim.slice(); if (act === 'soin') Son.reussite();
    const appliquer = () => { ui = fin; sauver(); rPartie(); animerSoins(anims); tutoEvent(act); };
    if (de && vitE() !== 'x5') lancerDe(de, appliquer); else { if (de) (de.crit === 'ok' ? Son.critique : de.crit === 'ko' ? Son.fumble : de.ok ? Son.reussite : Son.echec)(); appliquer(); }
  }

  // ----- révélation ALBINOS -----
  function montrerAlbinos() {
    if (!albinosEnAttente.length) return; const a = albinosEnAttente.shift(), c = BE.parId[a.cid], el = $('albinos');
    const eclats = Array.from({ length: 14 }, (_, i) => { const ang = i / 14 * Math.PI * 2, r = 120 + Math.random() * 80; return '<span class="eclat" style="--x:' + Math.round(Math.cos(ang) * r) + 'px;--y:' + Math.round(Math.sin(ang) * r) + 'px;animation-delay:' + (Math.random() * .8).toFixed(2) + 's"></span>'; }).join('');
    el.innerHTML = '<div class="rayons"></div>' + eclats + '<div class="portrait">' + (G.FAM[c.famille] || G.INCONNU)('#ffffff') + '</div><div class="oh">Oh ! Un spécimen rarissime…</div><h2>✶ ALBINOS ✶</h2><p>' + esc(c.nom) + ' albinos' + (a.nouveau ? ' — <b>nouvelle variante pour le Livre des Monstres !</b>' : '') + '</p><p class="dim sm">Touchez pour continuer</p>';
    el.classList.add('on'); Son.albinos();
    const fermerA = () => { el.classList.remove('on'); el.removeEventListener('click', fermerA); setTimeout(montrerAlbinos, 300); };
    el.addEventListener('click', fermerA);
  }

  // =====================================================================
  // FICHE DE MAGE
  // =====================================================================
  const SILHOUETTE = '<svg viewBox="0 0 120 160" aria-hidden="true"><defs><radialGradient id="silg" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="' + OR + '"/><stop offset="1" stop-color="' + OR + '" stop-opacity=".2"/></radialGradient></defs>'
    + '<ellipse cx="60" cy="152" rx="40" ry="5" fill="rgba(232,176,74,.08)"/><path d="M60 10 Q78 14 82 42 Q84 52 76 58 L92 150 H28 L44 58 Q36 52 38 42 Q42 14 60 10 Z" fill="rgba(10,14,26,.92)" stroke="' + OR + '" stroke-opacity=".55" stroke-width="1.3" stroke-linejoin="round"/>'
    + '<path d="M60 10 Q50 26 52 46 M60 10 Q70 26 68 46 M44 58 Q60 66 76 58 M50 90 L40 148 M70 90 L80 148 M60 70 V150" fill="none" stroke="' + OR + '" stroke-opacity=".22" stroke-width="1"/>'
    + '<path d="M52 40 Q60 34 68 40 Q66 52 60 54 Q54 52 52 40 Z" fill="rgba(3,5,10,.95)"/><circle cx="56.5" cy="44" r="1.6" fill="url(#silg)"/><circle cx="63.5" cy="44" r="1.6" fill="url(#silg)"/>'
    + '<path d="M54 74 L60 82 L66 74" fill="none" stroke="' + OR + '" stroke-opacity=".5" stroke-width="1.2"/><circle cx="60" cy="72" r="3" fill="url(#silg)"/><text x="60" y="118" text-anchor="middle" font-size="7" font-family="serif" fill="' + OR + '" fill-opacity=".4">ᚨ ᛗ ᛟ</text></svg>';
  const CADENAS = (ferme) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="' + (ferme ? 'M8 11V8a4 4 0 0 1 8 0v3' : 'M8 11V8a4 4 0 0 1 7.6-1.8') + '"/><circle cx="12" cy="16" r="1.3" fill="currentColor"/></svg>';
  const BADGE_LK = '<span class="lk-b" aria-hidden="true">' + CADENAS(true) + '</span>';
  const verrouille = k => !enTuto && !!S.lk[k];
  // catégorie Arène : la goutte d'huile ointe (rang + duels restants) et le rang de gravure sur la case de la poupée
  function ointHtml(k) {
    if (enTuto || !window.DjArene || curseurSet !== 'arene' || !etat().arene) return '';
    const A = DjArene.norm(etat().arene), g = A.ars.g[k] || 0, o = DjArene.huileActive(A, k);
    return (g ? '<span class="grav-r" style="--rc:' + RANG_C(g) + '">' + DjArene.ROMAIN[g] + '</span>' : '') + (o ? '<span class="oint-g" style="--hc:' + HUILE_C[o.r - 1] + '" title="huile de rang ' + DjArene.ROMAIN[o.r] + ' : encore ' + o.n + ' duel(s)"><i></i><b>+' + o.r + '</b></span>' : '');
  }
  const estBes = k => k[0] === 'b' && k.length === 2;   // b0, b1, b2 : un objet rangé dans la besace n'a pas besoin d'être harmonisé → jamais de badge « H » (sinon le compteur 3/3 paraît faux)
  // équipement enregistré avant la limite des 3 objets harmonisés (ou arme à deux mains + main gauche) : INCOMPATIBLE, il ne peut qu'être supprimé
  const incompatible = s => !!(M.dormants && M.dormants(equipDe(s.eq || {}, [])).length);
  // La recharge ne bloque QUE l'Île Maudite : en catégorie Fosse ou Arène, aucun objet n'est grisé ni marqué ⏳ (tout y est utilisable)
  const cdVu = id => curseurSet === 'donjon' ? recharge(id) : 0, etatVu = id => curseurSet === 'donjon' ? etatRecharge(id) : '';
  function slotHtml(k, cls, lbl, ic, o) {
    // exemplaires : seules les cases EN TROP par rapport aux copies chargées sont marquées « en recharge »
    const cd = o && !enTuto ? cdVu(o.id) : 0, lk = verrouille(k);
    return '<button class="slot ' + cls + (cd ? ' bloque' : '') + (lk ? ' lk' : '') + '" data-slot="' + k + '"' + (o ? ' data-r style="--rc:' + RC[o.rarete] + '"' : '') + ' aria-label="' + (o ? esc(o.nom) : lbl) + '">'
      + (o ? img(o) + (o.harmonisation !== false && !estBes(k) ? '<span class="h">H</span>' : '') + (cd ? '<span class="cd">⏳</span>' : '') : '<span class="vide">' + G.SLOT[ic]('#7c8aa0') + '</span>') + (lk ? BADGE_LK : '') + ointHtml(k) + '<span class="lbl">' + lbl + '</span></button>';
  }
  const setIcone = s => { const o = byId[s.icone] || byId[SL.map(k => s.eq[k]).find(Boolean)] || byId[s.besace[0]]; return o ? '<img src="../data/svg/' + o.id + '.svg#fige" alt="" style="--rc:' + RC[o.rarete] + '">' : ''; };
  // PANOPLIES (Défis, 2026-12-01) : chaque équipement enregistré a une ou plusieurs catégories (Donjon, Fosse, Arène) ; le curseur filtre la liste.
  const CAT_SET = [['donjon', 'Donjon'], ['fosse', 'Fosse'], ['arene', 'Arène']];
  const catsDe = s => Array.isArray(s.cat) && s.cat.length ? s.cat : ['donjon'];
  let curseurSet = (etat() && etat().cat) || 'donjon';
  // chaque catégorie garde son DERNIER équipement porté (même non enregistré) : D.pano[cat] = { eq, besace } ; D.cat = catégorie active
  function changerCat(cat) {
    const E = etat(); if (!E || enTuto) { curseurSet = cat; return; } E.pano = E.pano || {}; const act = E.cat || 'donjon';
    if (cat === act) { curseurSet = cat; return; }
    E.pano[act] = { eq: Object.assign({}, E.eq), besace: E.besace.slice() };
    const p = E.pano[cat]; if (p) { E.eq = Object.assign({}, p.eq); E.besace = (p.besace || []).slice(); E.lk = {}; alleger(E); }
    E.cat = cat; curseurSet = cat; sauver();
  }
  const chipsCat = cats => '<div class="chips-cat">' + CAT_SET.map(([k, l]) => '<button data-cat="' + k + '" class="' + (cats.includes(k) ? 'on' : '') + '" aria-pressed="' + cats.includes(k) + '">' + l + '</button>').join('') + '</div>';
  function rMage() {
    const so = sortie(); if (so && so.cat && (etat().cat || 'donjon') !== so.cat) changerCat(so.cat); $('e-mage').classList.toggle('consult', !!so);   // en sortie : l'équipement emporté, en lecture seule
    const e = equip(), f = fiche(), nLk = enTuto ? 0 : Object.values(S.lk).filter(Boolean).length;
    const med = (v, l, sous) => '<div class="medaillon"><b>' + v + '</b><span>' + l + '</span><small>' + sous + '</small></div>';
    const lignes = SL.filter(k => e[k]).map(k => [k, e[k]]).concat(e.besace.map((o, i) => ['b' + i, o]));
    $('e-mage').innerHTML = (so ? '<div class="consult-ban">' + CADENAS(true) + '<p><b>Consultation seulement</b>' + so.titre + ' : on ne change pas d’équipement en pleine action. Touchez un objet pour le relire.</p><button class="btn pri" data-retour-sortie>' + so.retour + ' ›</button></div>' : '') + '<div class="medaillons" id="medaillons">' + med(f.pvMax, 'PV', 'points de vie') + med('+' + f.atq, 'ATQ', 'dé ' + f.de) + med(f.def, 'DEF', 'à battre') + med('+' + f.jds, 'JdS', 'rang ' + S.rang + ' · +' + Math.ceil(S.rang / 2)) + '</div>'
      + '<div class="pane" id="poupee-pane"><div class="mage-barre"><h2>Équipement</h2><span class="aide-lk" data-info="<b>Verrouiller un emplacement</b><br>Restez appuyé sur un emplacement pour le verrouiller (ou le déverrouiller) : il ne peut plus être changé par erreur, et « Tout retirer » le laisse en place.">' + CADENAS(nLk > 0) + (nLk ? nLk + ' verrouillé' + (nLk > 1 ? 's' : '') : 'appui long : verrouiller') + '</span></div>'
      + '<div class="poupee" id="poupee"><div class="sil">' + SILHOUETTE + '</div>' + POUPEE.map(([k, cls, lbl, ic]) => slotHtml(k, cls, lbl, ic, e[k])).join('') + '</div>'
      + '<div class="besace" id="besace">' + [0, 1, 2].map(i => slotHtml('b' + i, '', 'Besace', 'besace', e.besace[i])).join('') + '</div>'
      + '<div class="effets" style="justify-content:center;margin-top:18px"><span class="tag' + (f.harmo > 3 ? ' ko' : ' or') + '" data-info="Objets harmonisés (H) : 3 au maximum. Les objets rangés dans la besace ne comptent pas.">harmonisés ' + f.harmo + ' / 3</span><span class="tag">' + (ECOLES[S.ecole] ? '★ ' + ECOLES[S.ecole] : 'sans école') + '</span>' + (window.DjFosse ? '<span class="tag vio" data-info="<b>Puissance</b><br>Résumé de la force de votre Mage (attaque, défense, JdS, PV, traits). Elle ouvre les niveaux de la Fosse et sert au Voile égalisateur.">Puissance ' + DjFosse.puissance(f) + '</span>' : '')
      + [...f.traits].map(t => { const ks = lignes.filter(([, o]) => (o.quete.traits || []).includes(t)).map(([k]) => k); return '<button class="b-trait b-tr" data-tr="' + t + '" data-ks="' + ks.join(',') + '"' + (ks.length ? '' : ' disabled') + '>' + T(t) + (ks.length > 1 ? '<em>×' + ks.length + '</em>' : '') + '</button>'; }).join('') + '</div>'
      + (!enTuto && lignes.some(([, o]) => cdVu(o.id)) ? '<p class="note-cd">⏳ Un objet en recharge n’est bloqué que pour l’<b>Île Maudite</b>. L’Entraînement et le Quotidien restent possibles.</p>' : '')
      + '<p class="erreur">' + esc(f.erreurs.join(' · ')) + '</p></div>'
      + appPane() + (curseurSet === 'arene' ? arenePane() : curseurSet === 'fosse' ? fossePane() : '')
      + '<div class="pane" id="sets-pane"><h2>Mes équipements</h2><div class="curseur-set" role="tablist">' + CAT_SET.map(([k, l]) => '<button role="tab" data-cs="' + k + '" class="' + (curseurSet === k ? 'on' : '') + '">' + l + ' <small>' + S.sets.filter(s => catsDe(s).includes(k)).length + '</small></button>').join('') + '</div><div class="sets" id="sets">' + (S.sets.map((s, i) => [s, i]).filter(([s]) => catsDe(s).includes(curseurSet)).map(([s, i]) => { const ids = SL.map(k => s.eq[k]).filter(Boolean).concat(s.besace), att = Math.max(0, ...ids.map(cdVu));
        return '<button class="set' + (incompatible(s) ? ' incomp' : att ? '' : ' ok') + '" data-set="' + i + '">' + setIcone(s) + '<span>' + esc(s.nom) + '<small>' + (incompatible(s) ? 'incompatible' : att ? '⏳ ' + att + ' h' : 'disponible') + ' · ' + ids.length + ' obj.</small></span></button>'; }).join('') || '<span class="dim sm">' + (curseurSet === 'donjon' ? 'Enregistrez plusieurs équipements pour enchaîner les sorties sur l’Île Maudite.' : 'Aucun équipement rangé dans « ' + CAT_SET.find(c => c[0] === curseurSet)[1] + ' ». Enregistrez celui que vous portez, ou ajoutez cette catégorie à un équipement existant.') + '</span>') + '</div>'
      + '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn mini" data-act="set">+ Enregistrer cet équipement</button><button class="btn mini" data-act="vider">Tout retirer' + (nLk ? ' (sauf verrouillés)' : '') + '</button></div></div>'
      + '<div class="pane" id="porte"><h2>Équipement porté</h2><div class="equipe-liste">' + (lignes.map(([k, o]) => '<button class="eq-ligne" data-slot="' + k + '" style="--rc:' + RC[o.rarete] + '">' + img(o) + '<span class="n"><b>' + esc(o.nom) + '</b><span>' + NOM_SLOT(k) + ' · ' + o.rarete + (o.harmonisation !== false && !estBes(k) ? ' · H' : '') + (etatVu(o.id) ? ' · ' + etatVu(o.id) : '') + '</span></span><span class="bonus">'
        + (k[0] === 'b' && k.length === 2 ? [soinLbl(o, k)].filter(Boolean) : bonusDe(o, k)).map(b => '<span class="b-stat">' + b + '</span>').join('') + o.quete.traits.map(t => '<span class="b-trait">' + T(t) + '</span>').join('') + '</span></button>').join('') || '<p class="dim sm">Touchez un emplacement pour équiper un objet.</p>') + '</div></div>';
  }
  // en sortie : on regarde, on ne touche pas (un objet touché montre sa fiche, un trait montre ses objets)
  function clicConsult(e, so) {
    if (e.target.closest('[data-retour-sortie]')) { aller(so.ecran); return true; }
    if (e.target.closest('[data-tr]')) return false;
    const s = e.target.closest('[data-slot]'), o = s && equip()[s.dataset.slot] || (s && /^b\d$/.test(s.dataset.slot) ? equip().besace[+s.dataset.slot[1]] : null);
    if (o) info(s, '<b>' + esc(o.nom) + '</b> <em style="color:' + RC[o.rarete] + '">' + o.rarete + '</em><br>' + esc(o.resume || ''));
    else if (e.target.closest('button')) { const b = e.target.closest('button'); info(b, '<b>' + so.titre + '</b><br>' + (s ? 'Cet emplacement est vide. Vous pourrez le remplir à votre retour.' : 'Vous pourrez changer cela à votre retour.')); if (!$('e-mage').classList.contains('consult')) rMage(); }
    return true;
  }
  $('e-mage').addEventListener('click', e => {
    if (enTuto) return; const so = sortie(); if (so && clicConsult(e, so)) return;
    const a = e.target.closest('[data-act]'), s = e.target.closest('[data-slot]'), st = e.target.closest('[data-set]');
    if (s) { if (appuiLongFait) { appuiLongFait = false; return; } if (s.classList.contains('slot') && verrouille(s.dataset.slot)) { info(s, '<b>Emplacement verrouillé</b><br>Restez appuyé dessus pour le déverrouiller.'); return; } if (verrouille(s.dataset.slot)) { info(s, '<b>Emplacement verrouillé</b><br>Déverrouillez-le d’un appui long sur la poupée.'); return; } choisirObjet(s.dataset.slot); return; }
    if (st) { ouvrirSet(+st.dataset.set); return; }
    const tr = e.target.closest('[data-tr]'); if (tr) { const on = !tr.classList.contains('on'); document.querySelectorAll('#e-mage .tr-hl').forEach(x => x.classList.remove('tr-hl')); document.querySelectorAll('#e-mage [data-tr].on').forEach(x => x.classList.remove('on'));
      if (on) { tr.classList.add('on'); tr.dataset.ks.split(',').filter(Boolean).forEach(k => document.querySelectorAll('#e-mage [data-slot="' + k + '"]').forEach(x => x.classList.add('tr-hl'))); } return; }
    const cs = e.target.closest('[data-cs]'); if (cs) { changerCat(cs.dataset.cs); rMage(); return; }
    if (!a) return;
    switch (a.dataset.act) {
      case 'vider': confirmer('Tout retirer', 'Retirer tous les objets de votre Mage' + (nbLk() ? ', sauf les emplacements verrouillés' : '') + ' ?', 'Tout retirer', () => {
          SL.forEach(k => { if (!S.lk[k]) delete S.eq[k]; });
          const garde = S.besace.map((id, i) => S.lk['b' + i] ? id : null); S.besace = garde.filter(Boolean);
          [0, 1, 2].forEach(i => { delete S.lk['b' + i]; }); S.besace.forEach((_, i) => { S.lk['b' + i] = true; });   // la besace se tasse : ses verrous suivent
          sauver(); rMage(); }, true); return;
      case 'set': enregistrerSet(); return;
      case 'app': choisirApp(a.dataset.t); return;
      case 'a-style': choisirStyle(); return;
      case 'f-trait': inscrire(); return;
    }
  });
  // ----- verrou PAR EMPLACEMENT : appui long (comme les sorts du Clicker) -----
  const nbLk = () => Object.values(S.lk).filter(Boolean).length;
  let lkTimer = 0, appuiLongFait = false;
  $('e-mage').addEventListener('pointerdown', e => {
    const s = e.target.closest('.slot[data-slot]'); if (!s || enTuto || sortie()) return; appuiLongFait = false; clearTimeout(lkTimer);
    s.classList.add('appui');
    lkTimer = setTimeout(() => { const k = s.dataset.slot; appuiLongFait = true; if (S.lk[k]) delete S.lk[k]; else S.lk[k] = true; sauver(); Son.page(); if (navigator.vibrate) navigator.vibrate(18); rMage();
      const n = document.querySelector('.slot[data-slot="' + k + '"]'); if (n) info(n, S.lk[k] ? '<b>Emplacement verrouillé</b>' : '<b>Emplacement déverrouillé</b>'); }, 500);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('e-mage').addEventListener(ev, () => { clearTimeout(lkTimer); document.querySelectorAll('.slot.appui').forEach(x => x.classList.remove('appui')); }));
  $('e-mage').addEventListener('contextmenu', e => { if (e.target.closest('.slot')) e.preventDefault(); });
  // ----- APPARENCE : 3 cases sous l'équipement (dé, bannière, titre) -----
  const LIB_APP = { de: 'Dé', ban: 'Bannière', titre: 'Titre' };
  function apercu(type, x) {
    const cx = ctxApp();
    if (type === 'de') return G.D20(AP.couleur(x, cx));
    if (type === 'ban') return x ? G.BANNIERE({ bc: AP.couleur(x, cx), br: AP.rune(x, cx), bf: x.forme }) : '<span class="app-vide">—</span>';
    return RUBAN(x ? '#e9c46a' : '#475569');
  }
  function appPane() {
    if (!AP) return '';
    const slot = type => { const x = AP.porte(type, etat(), ctxApp());
      return '<button class="app-slot" data-act="app" data-t="' + type + '"><span class="app-ic t-' + type + '">' + apercu(type, x) + '</span><b>' + LIB_APP[type] + '</b><small>' + esc(x ? (x.k === 'ecole' ? (ECOLES[S.ecole] || x.nom) : x.k === 'ecole2' ? (ECOLES[S.ecole2] || x.nom) : x.nom) : (type === 'ban' ? 'aucune' : 'aucun')) + '</small><i class="app-chev">›</i></button>'; };
    return '<div class="pane" id="app-pane"><div class="mage-barre"><h2>Apparence</h2><span class="dim sm">au Livret et en combat</span></div><div class="app-slots">' + slot('de') + slot('ban') + slot('titre') + '</div></div>';
  }
  function choisirApp(type, voirTout) {
    if (!AP) return; const L = AP.liste(type, etat(), ctxApp()), cur = AP.porte(type, etat(), ctxApp()), curK = cur ? cur.k : null;
    const ligne = (x, ok) => '<button class="ligne-obj app-l' + (ok ? '' : ' verrou') + (ok && (x ? x.k : null) === curK ? ' equipe' : '') + '" data-ak="' + (x ? x.k : '') + '"' + (ok ? '' : ' disabled') + '><i class="app-ic t-' + type + '">' + apercu(type, x) + '</i><span class="n"><b>' + esc(x ? (x.k === 'ecole' && S.ecole ? x.nom + ' · ' + ECOLES[S.ecole] : x.k === 'ecole2' && S.ecole2 ? x.nom + ' · ' + ECOLES[S.ecole2] : x.nom) : (type === 'ban' ? 'Aucune bannière' : 'Aucun titre')) + '</b><span>'
      + (ok ? esc(x && x.sous ? x.sous : (x && x.pvp ? 'Arène' : (x ? 'débloqué' : 'rien n’est affiché'))) : CADENAS(true) + ' ' + esc(x.o)) + '</span></span>' + (x && x.pvp ? '<em class="tag-pvp">Arène</em>' : '') + '</button>';
    const ok = (type === 'de' ? [] : [null]).concat(L.ok);
    ouvrir(LIB_APP[type] + ' du mage', '<div class="app-liste">' + ok.map(x => ligne(x, true)).join('') + '</div>'
      + (L.ko.length ? '<button class="app-plus" data-app-plus>' + (voirTout ? '‹ Masquer' : '› À débloquer') + ' <small>' + L.ko.length + '</small></button>' + (voirTout ? '<div class="app-liste">' + L.ko.map(x => ligne(x, false)).join('') + '</div>' : '') : ''), { remplace: voirTout != null,
      click: e => {
        if (e.target.closest('[data-app-plus]')) { choisirApp(type, !voirTout); return; }
        const b = e.target.closest('[data-ak]'); if (!b || b.disabled) return; const k = b.dataset.ak || null;
        const E = etat(); E.app = AP.norm(E.app); E.app[type] = k; if (type === 'de') S.deCouleur = k === 'ecole' ? 'ecole' : 'neutre';
        sauver(); Son.page(); fermer(); rMage(); majMaFiche(true);
      } });
  }
  // ----- choix d'un objet (fenêtre modale, comme le choix des sorts du Clicker) -----
  // ce que donne chaque emplacement (moteur.js, apport) — affiché par le « ? » du choix d'objet. Puissance de rareté : C/PC 1, R 2, TR 3, L 4, A 5.
  const ICO_AIDE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="rgba(10,14,26,.9)" stroke="#e8b04a" stroke-opacity=".8" stroke-width="1.4"/><path d="M9.4 9.4a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.2-2.6 3.8" fill="none" stroke="#f5d98a" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="17" r="1.1" fill="#f5d98a"/></svg>';
  const PR = 'selon sa rareté (commune ou peu commune 1, rare 2, très rare 3, légendaire 4, artefact 5)';
  const AIDE_SLOT = {
    main: '<b>Main droite : votre arme.</b> Elle donne l’<b>ATQ</b> (' + PR + ', ou son bonus d’attaque s’il est plus fort) et le <b>dé de dégâts</b> : 1d6 commune ou peu commune, 1d8 rare, 1d10 très rare, 1d12 légendaire, 2d8 artefact. <b>Deux mains</b> : un dé de plus, mais la main gauche reste libre. Attaque : d20 + ATQ contre la DEF. Attaque spéciale : avantage et un dé de plus. Le rang du mage ne compte pas ici.',
    main_g: '<b>Main gauche.</b> Un <b>bouclier</b> donne de la DEF (sa puissance de rareté − 1, au moins 1, ou son bonus de CA). Une <b>arme</b> ajoute la <b>moitié</b> de son ATQ ; son dé n’est pas utilisé. Indisponible avec une arme à deux mains.',
    armure: '<b>Armure.</b> Donne de la <b>DEF</b> ' + PR + ', ou son bonus de CA s’il est plus fort. La DEF est le nombre que l’ennemi doit atteindre avec d20 + ATQ.',
    anneau1: '<b>Anneau.</b> Donne du <b>JdS</b> (jets de sauvegarde) ' + PR + ' ; un anneau offensif (qui inflige des dégâts) n’en donne que la moitié. Deux anneaux possibles, jamais le même deux fois.',
    amulette: '<b>Amulette.</b> Donne des <b>PV</b> : 3 × sa puissance de rareté.',
    cape: '<b>Cape.</b> +1 DEF et du <b>JdS</b> (1, plus 1 par rareté au-delà de commune).',
    ceinture: '<b>Ceinture.</b> Donne des <b>PV</b> (2 × sa puissance de rareté) et +1 ATQ si elle est très rare ou mieux.',
    besace: '<b>Besace (3 places).</b> Ne donne pas de statistiques : on y range ce qui sert pendant l’aventure (soins, parchemins, outils) et ses <b>traits</b> comptent pour les épreuves et les points faibles. Un objet qui soigne sert autant de fois que sa fiche le dit, à chaque sortie ou combat de Fosse (jamais dans l’Arène).'
  };
  AIDE_SLOT.anneau2 = AIDE_SLOT.anneau1;
  // où un objet est-il déjà porté ? (autre main, autre anneau, besace) → nom de l'emplacement ou null
  const porteOu = id => { const k = SL.find(x => S.eq[x] === id); if (k) return NOM_SLOT(k); const i = S.besace.indexOf(id); return i >= 0 ? 'Besace' : null; };
  // filtre « Masquer en recharge » : éteint par défaut, gardé d'un emplacement à l'autre jusqu'à la fermeture de la page
  let sansCd = false;
  const SABLIER = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12M6 21h12M7.500 3c0 5 4.500 6 4.500 9s-4.500 4-4.500 9M16.500 3c0 5-4.500 6-4.500 9s4.500 4 4.500 9"/><path d="M9.500 18.500h5" stroke-opacity=".6"/></svg>';
  function choisirObjet(k) {
    const besace = k[0] === 'b' && k.length === 2, slot = besace ? 'besace' : k;
    const liste = collection().filter(o => M.emplacements(o).includes(slot)).map(o => { const a = M.apport(o, slot); return { o, a, score: a.atq * 2 + a.def * 2 + a.jds * 1.5 + a.pv * .5 + o.quete.traits.length * .3 }; }).sort((x, y) => y.score - x.score || RORD[x.o.rarete] - RORD[y.o.rarete]);
    const actuel = besace ? S.besace[+k[1]] : S.eq[k]; let q = '', rars = new Set(), hf = 0;   // raretés cumulables ; H : 0 tous · 1 harmonisés seuls · 2 sans harmonisés
    // ce que porterait le Mage avec cet objet ici ; tropH : ce serait le 4e objet harmonisé → refusé
    const avec = id => { const eq = Object.assign({}, S.eq); SL.forEach(s => { if (eq[s] === id) delete eq[s]; }); if (!besace) { eq[k] = id; if (k === 'main' && byId[id].quete.slot === 'deux_mains') delete eq.main_g; if (k === 'main_g' && eq.main && byId[eq.main].quete.slot === 'deux_mains') delete eq.main; } return eq; };
    const tropH = id => !besace && estH(id) && nbH(avec(id)) > M.MAX_HARMO;
    ouvrir(NOM_SLOT(k) + ' · ' + liste.length + ' objet(s)', '<div class="champ"><input class="recherche" id="f-rech" placeholder="Rechercher un objet ou un trait…"><button class="btn slot-aide-b" data-slot-aide aria-label="Ce que donne cet emplacement" title="Ce que donne cet emplacement">' + ICO_AIDE + '</button></div><div class="slot-aide" id="slot-aide" hidden>' + AIDE_SLOT[slot] + '</div><div class="rar-filtres" id="f-rar">' + ['', 'C', 'PC', 'R', 'TR', 'L', 'A'].map(r => '<button data-rar="' + r + '"' + (r ? ' style="--rc:' + RC[r] + '"' : '') + ' class="' + (r === '' ? 'on' : '') + '">' + (r || 'Toutes') + '</button>').join('') + '<button data-hf class="h-filtre">H</button><button data-cdf class="cd-filtre' + (sansCd ? ' on' : '') + '" aria-pressed="' + sansCd + '">' + SABLIER + 'Masquer en recharge</button></div>'
      + (actuel ? '<button class="btn mini dng" data-retirer="1" style="margin-bottom:8px">Retirer l’objet équipé</button>' : '') + '<p class="f-harmo' + (nbH(S.eq) >= M.MAX_HARMO ? ' plein' : '') + '"' + (besace ? ' hidden' : '') + '>Objets harmonisés (H) portés : <b>' + nbH(S.eq) + ' / ' + M.MAX_HARMO + '</b>' + (nbH(S.eq) >= M.MAX_HARMO ? ' · retirez-en un pour en porter un autre' : '') + '</p><div id="f-liste"></div>', {
      input: e => { if (e.target.id === 'f-rech') { q = e.target.value.toLowerCase(); rendreListe(); } },
      click: e => {
        const r = e.target.closest('[data-rar]'); if (r) { const v = r.dataset.rar; if (!v) rars.clear(); else rars.has(v) ? rars.delete(v) : rars.add(v);
          document.querySelectorAll('#f-rar [data-rar]').forEach(b => b.classList.toggle('on', b.dataset.rar ? rars.has(b.dataset.rar) : !rars.size)); rendreListe(); return; }
        if (e.target.closest('[data-slot-aide]')) { const x = $('slot-aide'); x.hidden = !x.hidden; return; }
        const cf = e.target.closest('[data-cdf]'); if (cf) { sansCd = !sansCd; cf.classList.toggle('on', sansCd); cf.setAttribute('aria-pressed', sansCd); rendreListe(); return; }
        const hb = e.target.closest('[data-hf]'); if (hb) { hf = (hf + 1) % 3; hb.className = 'h-filtre' + (hf ? ' on' : '') + (hf === 2 ? ' sans' : ''); hb.textContent = hf === 1 ? 'H seuls' : hf === 2 ? 'sans H' : 'H'; rendreListe(); return; }
        if (e.target.closest('[data-retirer]')) { if (besace) S.besace.splice(+k[1], 1); else delete S.eq[k]; }
        else { const b = e.target.closest('[data-obj]'); if (!b) return; const id = b.dataset.obj;
          if (tropH(id)) { Son.echec(); toastCmd('3 objets harmonisés au maximum : retirez-en un d’abord (' + SL.filter(s => S.eq[s] && estH(S.eq[s])).map(s => NOM_SLOT(s)).join(', ') + ').'); return; }
          SL.forEach(s => { if (S.eq[s] === id) delete S.eq[s]; }); S.besace = S.besace.filter(x => x !== id);   // RÈGLE : un objet ne se porte qu'une fois (jamais le même anneau à deux doigts) : on le déplace
          if (besace) { S.besace[+k[1]] = id; S.besace = S.besace.filter(Boolean).slice(0, 3); } else { S.eq[k] = id; if (k === 'main' && byId[id].quete.slot === 'deux_mains') delete S.eq.main_g; if (k === 'main_g' && S.eq.main && byId[S.eq.main].quete.slot === 'deux_mains') delete S.eq.main; } }
        sauver(); fermer(); rMage();
      } });
    function rendreListe() {
      $('f-liste').innerHTML = liste.filter(x => (!rars.size || rars.has(x.o.rarete)) && (!hf || (hf === 1) === (x.o.harmonisation !== false)) && (!sansCd || !recharge(x.o.id)) && (!q || x.o.nom.toLowerCase().includes(q) || x.o.quete.traits.map(T).join(' ').includes(q))).slice(0, 80).map(x => { const o = x.o, b = []; ['pv', 'atq', 'def', 'jds'].forEach(s => { if (x.a[s]) b.push((x.a[s] > 0 ? '+' : '') + x.a[s] + ' ' + s.toUpperCase()); }); if (x.a.de) b.push(x.a.de); const so = soinLbl(o, slot); if (so) b.push(so); const cd = cdVu(o.id);
        const ailleurs = o.id !== actuel ? porteOu(o.id) : null;
        return '<button class="ligne-obj' + (o.id === actuel ? ' equipe' : '') + (ailleurs ? ' ailleurs' : '') + (tropH(o.id) ? ' trop-h' : '') + '"' + (tropH(o.id) ? ' aria-disabled="true"' : '') + ' data-obj="' + o.id + '" style="--rc:' + RC[o.rarete] + '"><span class="lo-img">' + img(o) + (o.harmonisation !== false && !besace ? '<span class="h">H</span>' : '') + '</span><span class="n"><b style="color:var(--rc)">' + esc(o.nom) + '</b>' + (tropH(o.id) ? '<span class="lo-porte">refusé : 3 objets harmonisés déjà portés</span>' : ailleurs ? '<span class="lo-porte">déjà porté : ' + esc(ailleurs) + ' (il y sera retiré)</span>' : '') + '<span>' + (nbPossede(o.id) > 1 ? '×' + nbPossede(o.id) + ' · ' : '') + o.rarete + (o.harmonisation !== false && !besace ? ' · à harmoniser' : '') + (o.quete.traits.length ? ' · ' + o.quete.traits.map(T).join(', ') : '') + (etatVu(o.id) ? ' · ' + etatVu(o.id) : '') + '</span></span><span class="gain">' + (b.map(t => '<span>' + t + '</span>').join('') || '—') + '</span></button>'; }).join('') || '<p class="dim sm">Aucun objet.</p>';
    }
    rendreListe();
  }
  // ----- enregistrer / ouvrir un équipement (sets) -----
  function enregistrerSet() {
    if (S.sets.length >= 8) { ouvrir('Mes équipements', '<p>8 équipements au maximum. Supprimez-en un pour en enregistrer un nouveau.</p>'); return; }
    const objs = objetsEquipes(); if (!objs.length) { ouvrir('Mes équipements', '<p>Équipez d’abord au moins un objet.</p>'); return; }
    const pris = S.sets.map(s => s.nom), libres = NOMS_SET.filter(n => !pris.includes(n)), tirer = () => (libres.length ? libres : NOMS_SET)[Math.floor(Math.random() * (libres.length || NOMS_SET.length))];
    let icone = objs[0].id; const cats = [curseurSet];
    ouvrir('Enregistrer cet équipement', '<label class="lbl-m" for="set-nom">Nom de l’équipement</label><div class="champ"><input class="recherche" id="set-nom" maxlength="32" value="' + esc(tirer()) + '"><button class="btn" data-de title="Autre nom" aria-label="Proposer un autre nom">↻</button></div>'
      + '<span class="lbl-m">Catégories (plusieurs possibles)</span>' + chipsCat(cats) + '<span class="lbl-m">Icône</span><div class="icones">' + objs.map(o => '<button data-ic="' + o.id + '" class="' + (o.id === icone ? 'on' : '') + '" style="--rc:' + RC[o.rarete] + '" aria-label="' + esc(o.nom) + '">' + img(o) + '</button>').join('') + '</div>'
      + '<div class="mpied"><button class="btn" data-fermer>Annuler</button><button class="btn pri" data-ok>Enregistrer</button></div>', {
      click: e => {
        if (e.target.closest('[data-de]')) { $('set-nom').value = tirer(); return; }
        const ct = e.target.closest('[data-cat]'); if (ct) { const k = ct.dataset.cat, i = cats.indexOf(k); if (i >= 0 && cats.length > 1) cats.splice(i, 1); else if (i < 0) cats.push(k); document.querySelectorAll('.chips-cat button').forEach(b => { const on = cats.includes(b.dataset.cat); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); return; }
        const ic = e.target.closest('[data-ic]'); if (ic) { icone = ic.dataset.ic; document.querySelectorAll('.icones button').forEach(b => b.classList.toggle('on', b === ic)); return; }
        if (e.target.closest('[data-ok]')) { const nom = $('set-nom').value.trim() || tirer(); S.sets.push({ nom, icone, cat: cats.slice(), eq: Object.assign({}, S.eq), besace: S.besace.slice() }); sauver(); fermer(); rMage(); }
      } });
  }
  function ouvrirSet(i) {
    const s = S.sets[i], objs = SL.map(k => s.eq[k]).filter(Boolean).concat(s.besace).map(id => byId[id]).filter(Boolean);
    const inc = incompatible(s);
    ouvrir(s.nom, '<div class="mpied haut"><button class="btn dng" data-suppr>Supprimer</button>' + (inc ? '' : '<button class="btn pri" data-equiper>Équiper</button>') + '</div>' + (inc ? '<p class="incomp-txt"><b>Équipement incompatible</b>' + (nbH(s.eq) > M.MAX_HARMO ? 'Il contient ' + nbH(s.eq) + ' objets harmonisés (H), alors que 3 sont permis au maximum.' : 'Il associe une arme à deux mains et un objet en main gauche.') + ' Il ne peut plus être équipé, seulement supprimé. Vos objets restent dans votre inventaire.</p>' : '<span class="lbl-m">Catégories</span>' + chipsCat(catsDe(s))) + (!inc && nbLk() ? '<p class="sm" style="color:var(--or2);margin:-4px 0 10px">Le charger remplace tout, même les emplacements verrouillés, et retire les verrous.</p>' : '') + '<div class="equipe-liste">' + SL.filter(k => s.eq[k] && byId[s.eq[k]]).map(k => [k, byId[s.eq[k]]]).concat(s.besace.filter(id => byId[id]).map((id, j) => ['b' + j, byId[id]])).map(([k, o]) => '<div class="eq-ligne" style="--rc:' + RC[o.rarete] + '">' + img(o) + '<span class="n"><b>' + esc(o.nom) + '</b><span>' + NOM_SLOT(k) + ' · ' + o.rarete + (o.harmonisation !== false && !estBes(k) ? ' · H' : '') + (etatVu(o.id) ? ' · ' + etatVu(o.id) : '') + '</span></span><span class="effets">'
        + (k[0] === 'b' && k.length === 2 ? [soinLbl(o, k)].filter(Boolean) : bonusDe(o, k)).map(b => '<span class="b-stat">' + b + '</span>').join('') + (o.quete.traits || []).map(t => '<span class="b-trait">' + T(t) + '</span>').join('') + '</span></div>').join('') + '</div>'
      , {
      click: e => {
        const ct = e.target.closest('[data-cat]'); if (ct) { const c = catsDe(s).slice(), k = ct.dataset.cat, j = c.indexOf(k); if (j >= 0 && c.length > 1) c.splice(j, 1); else if (j < 0) c.push(k); s.cat = c; sauver();
          document.querySelectorAll('.chips-cat button').forEach(b => { const on = c.includes(b.dataset.cat); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); rMage(); return; }
        if (e.target.closest('[data-equiper]')) { if (incompatible(s)) return; S.eq = Object.assign({}, s.eq); S.besace = s.besace.slice(); S.lk = {}; sauver(); fermer(); rMage(); }
        if (e.target.closest('[data-suppr]')) confirmer('Supprimer « ' + s.nom + ' »', 'Supprimer cet équipement enregistré ? Vos objets ne sont pas touchés.', 'Supprimer', () => { S.sets.splice(i, 1); sauver(); rMage(); }, true);
      } });
  }

  // ----- choix d'une famille (fenêtre à pictogrammes, à la place des listes déroulantes natives) -----
  function choisirFamille(titre, actuel, fn, avecToutes) {
    const b = (v, l, ic) => '<button data-fam="' + v + '" class="' + (actuel === v ? 'on' : '') + '"><i>' + ic + '</i>' + l + '</button>';
    ouvrir(titre, '<div class="fams">' + (avecToutes ? b('', 'toutes', G.D20('#94a3b8')) : '') + BE.FAMILLES.map(f => b(f, f, (G.FAM[f] || G.INCONNU)('#e2e8f0'))).join('') + '</div>',
      { click: e => { const x = e.target.closest('[data-fam]'); if (!x) return; fermer(); fn(x.dataset.fam); } });
  }

  // =====================================================================
  // COMPTOIR
  // =====================================================================
  let ongletC = 'donjons';   // Comptoir : « Donjons » (l'Intendance) ou « Arène » (Comptoir des Joutes, phase 4)
  const ongletsC = () => window.DjArene ? '<div class="onglets c-onglets"><button data-cong="donjons" class="' + (ongletC === 'donjons' ? 'on' : '') + '">Donjons</button><button data-cong="arene" class="' + (ongletC === 'arene' ? 'on' : '') + '">Arène</button></div>' : '';
  function rComptoir() {
    if (ongletC === 'arene' && window.DjArene) { rComptoirArene(); return; }
    const etal = (k, ic, col, nom, txt, qte) => '<div class="etal"><div class="ic">' + G.ICO[ic](col) + '</div><b>' + nom + '</b><p>' + txt + '<br><span style="color:var(--tx)">Vous en avez : ' + qte + '</span></p><button class="btn" data-acheter="' + k + '"' + (S.po < PRIX[k] ? ' disabled' : '') + '>' + PRIX[k] + ' PO</button></div>';
    const portes = new Set(objetsEquipes().map(o => o.id)), enCd = Object.keys(S.cd).filter(id => byId[id] && DJ.enRecharge(etat(), id, Date.now()) > 0).map(id => byId[id]).sort((a, b) => (portes.has(b.id) - portes.has(a.id)) || hEpuise(b.id) - hEpuise(a.id));
    const elig = enCd.filter(o => portes.has(o.id) && !S.cdRed[o.id]), c2 = elig.reduce((x, o) => x + REPAR[o.rarete], 0), c3 = Math.round(c2 * 1.8);
    const ligneCd = o => { const r = S.cdRed[o.id], p2 = REPAR[o.rarete], p3 = Math.round(p2 * 1.8);
      return '<div class="cd-ligne" style="--rc:' + RC[o.rarete] + '">' + img(o) + '<span class="n"><b>' + esc(o.nom) + '</b><span>⏳ ' + duree(DJ.prochaineMs(etat(), o.id, Date.now())) + (DJ.enRecharge(etat(), o.id, Date.now()) > 1 ? ' · ' + DJ.enRecharge(etat(), o.id, Date.now()) + ' copies épuisées (dernière : ' + duree(DJ.resteMs(etat(), o.id, Date.now())) + ')' : '') + (nbPossede(o.id) > DJ.enRecharge(etat(), o.id, Date.now()) ? ' · ' + (nbPossede(o.id) - DJ.enRecharge(etat(), o.id, Date.now())) + ' chargée(s)' : '') + (portes.has(o.id) ? ' · porté' : '') + (r ? ' · <em>accéléré ÷' + r + '</em>' : '') + '</span></span>'
        + (r ? '<span class="dim sm">en cours</span>' : '<span class="cd-btns"><button class="btn mini" data-rch="' + o.id + '|2"' + (S.po < p2 ? ' disabled' : '') + '>÷2 · ' + p2 + ' PO</button><button class="btn mini" data-rch="' + o.id + '|3"' + (S.po < p3 ? ' disabled' : '') + '>÷3 · ' + p3 + ' PO</button></span>') + '</div>'; };
    $('e-comptoir').innerHTML = ongletsC() + '<div class="scene-comptoir ciel-comptoir">' + G.decor('comptoir').replace('xMidYMax slice', 'xMidYMax meet') + '<div class="sc-titre"><h2>Comptoir de l’Intendance</h2><p>L’Intendance cède à ses mages ce qu’elle produit, contre l’or rapporté de l’Île Maudite.</p></div></div>'
      + '<div class="etals">' + etal('fragment', 'fragment', '#22d3ee', 'Fragment de clé', '5 fragments = 1 clé.', S.fr) + etal('tp', 'tp', '#a78bfa', 'Parchemin de Téléportation', 'Quitter l’Île avec tout son butin.', S.tp) + etal('fiole', 'fiole', '#f87171', 'Fiole de soin', '+2d6+2 PV. 3 à la ceinture par sortie ou combat de Fosse.', S.fioles) + etal('appeau', 'appeau', '#4ade80', 'Appeau runique', 'Attire une famille de créatures.', S.appeaux) + '</div>'
      + (S.appeaux > 0 || S.appeauArme ? '<div class="pane" id="pane-appeau" style="margin-top:12px"><h2>Appeau runique</h2><p class="dim sm">' + (S.appeauArme ? 'Armé : « ' + S.appeauArme + ' » — pour votre prochaine sortie.' : 'Armez un appeau sur une famille : la prochaine rencontre ordinaire en sera une, si elle existe dans ce donjon.') + '</p>'
        + (S.appeauArme ? '' : '<div style="margin-top:8px"><button class="btn pri" id="b-armer" style="width:100%">Choisir une famille et armer l’appeau</button></div>') + '</div>' : '')
      + '<div class="pane" style="margin-top:12px"><div style="display:flex;gap:12px;align-items:center"><div style="width:44px;height:44px;flex:0 0 44px">' + G.ICO.recharge(OR) + '</div><div style="flex:1"><h2 style="margin:0">Accélérer la recharge</h2><p class="dim sm">' + (enCd.length ? enCd.length + ' objet(s) en recharge. Chaque objet ne s’accélère qu’une fois ; un objet déjà accéléré garde son propre décompte.' : 'Aucun objet en recharge (seule l’Île Maudite épuise l’équipement).') + '</p></div></div>'
      + (enCd.length ? '<div class="lbl-m" style="margin-top:10px">Tout l’équipement porté' + (elig.length ? ' · ' + elig.length + ' objet(s)' : '') + '</div>' + (elig.length ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-recharger="2"' + (S.po < c2 ? ' disabled' : '') + '>Temps ÷ 2 — ' + c2 + ' PO</button><button class="btn" data-recharger="3"' + (S.po < c3 ? ' disabled' : '') + '>Temps ÷ 3 — ' + c3 + ' PO</button></div>' : '<p class="dim sm">Rien à accélérer dans l’équipement porté.</p>')
        + '<div class="lbl-m" style="margin-top:12px">Objet par objet</div><div class="cd-liste">' + enCd.map(ligneCd).join('') + '</div>' : '') + '</div>';
  }
  $('e-comptoir').addEventListener('click', e => {
    const so = sortie(); if (so) { aller(so.ecran); toastCmd(so.titre + ' : le Comptoir est loin'); return; }   // sortie lancée dans une autre fenêtre
    const og = e.target.closest('[data-cong]'); if (og) { if (ongletC !== og.dataset.cong) { ongletC = og.dataset.cong; Son.clic && Son.clic(); rComptoir(); } return; }
    if (ongletC === 'arene') { clicJoutes(e); return; }
    let ok = false;
    const a = e.target.closest('[data-acheter]'); if (a && !a.disabled) { if (DJ.acheter(etat(), a.dataset.acheter)) { Son.reussite(); ok = true; if (a.dataset.acheter === 'fiole' || a.dataset.acheter === 'tp') cmdEv('comptoir', 1); } }
    // ACCÉLÉRER : payable UNE fois par objet. « Tout l'équipement » ne touche que les objets pas encore accélérés ; les autres gardent leur décompte.
    const r = e.target.closest('[data-recharger]'); if (r && !r.disabled && DJ.accelerer(etat(), objetsEquipes(), +r.dataset.recharger, Date.now()).ok) { Son.reussite(); ok = true; cmdEv('recharge', 1); }
    const r1 = e.target.closest('[data-rch]'); if (r1 && !r1.disabled) { const [id, d] = r1.dataset.rch.split('|'); if (byId[id] && DJ.accelerer(etat(), [byId[id]], +d, Date.now()).ok) { Son.reussite(); ok = true; cmdEv('recharge', 1); } }
    if (e.target.id === 'b-armer' && S.appeaux > 0) { choisirFamille('Armer l’appeau sur…', null, v => { if (!v || S.appeaux <= 0) return; S.appeauArme = v; sauver(); Son.reussite(); rendre(); }); return; }
    if (ok) { sauver(); rendre(); }   // pas de rendu sur un simple clic (sinon le menu déroulant se referme)
  });

  // =====================================================================
  // COMPTOIR DES JOUTES (Arène, phase 4) — Arsenal : gravures (définitives), huiles (3 duels, attaque), élixir de joute, apparences
  // =====================================================================
  const HUILE_C = ['#94a3b8', '#4ade80', '#38bdf8', '#c084fc', '#fbbf24'];   // rang I → V (étain, sève, onde, arcane, or)
  const RANG_C = r => r ? HUILE_C[Math.min(4, r - 1)] : 'rgba(203,213,225,.45)';
  const NOM_CASE = { main: 'Main', main_g: 'Main gauche', armure: 'Armure', anneau1: 'Anneau I', anneau2: 'Anneau II', amulette: 'Amulette', cape: 'Cape', ceinture: 'Ceinture' };
  const deuxMDe = eq => { const o = eq && eq.main && byId[eq.main]; return !!(o && o.quete && o.quete.slot === 'deux_mains'); };
  const icCase = (k, c) => G.SLOT[k.indexOf('anneau') === 0 ? 'anneau' : k](c);
  const pipsRang = (g, n) => '<span class="ars-pips">' + [1, 2, 3, 4, 5].map(r => '<i class="' + (r <= g ? 'on' : '') + (r === n ? ' prochain' : '') + '" style="--rc:' + RANG_C(r) + '"></i>').join('') + '</span>';
  function rComptoirArene() {
    const AR2 = window.DjArene, A = AE(), X = A.ars, ins = etat().ins || 0, R = AR2.ROMAIN;
    const tuile = k => { const g = X.g[k] || 0, h = X.h[k] || [0, 0, 0, 0, 0], o = AR2.huileActive(A, k), mort = k === 'main_g' && deuxMDe(S.eq);
      return '<button class="ars-case' + (g ? ' grave' : '') + (mort ? ' mort' : '') + '" data-ars="' + k + '" style="--rc:' + RANG_C(g) + '">'
        + '<span class="ars-ic">' + icCase(k, g ? RANG_C(g) : '#94a3b8') + '</span><b class="ars-rang">' + (g ? R[g] : '—') + '</b><small>' + NOM_CASE[k] + '</small>'
        + '<span class="ars-huiles">' + h.map((n, i) => '<i class="' + (n ? 'on' : '') + '" style="--hc:' + HUILE_C[i] + '">' + (n || '') + '</i>').join('') + '</span>'
        + (o ? '<span class="oint-g ars-g" style="--hc:' + HUILE_C[o.r - 1] + '" title="huile ointe de rang ' + DjArene.ROMAIN[o.r] + ' : encore ' + o.n + ' duel(s)"><i></i><b>+' + o.r + '</b><em>' + o.n + ' duel' + (o.n > 1 ? 's' : '') + '</em></span>' : '') + '</button>'; };
    const AP = window.DjApparence, appC = Object.keys(AR2.APP_PRIX).map(cle => { const [ty, k] = cle.split('.'), x = AP && AP.def(ty, k); if (!x) return '';
      const pos = ((etat().app || {}).pos || []).includes(cle), prix = AR2.APP_PRIX[cle];
      const vis = ty === 'de' ? '<span class="app-vis">' + G.D20(x.col) + '</span>' : ty === 'ban' ? '<span class="app-vis ban">' + G.BANNIERE({ bc: x.col, br: x.rune, bf: x.forme }) + '</span>' : '<span class="app-vis"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12 H36 V36 H12 Z" fill="rgba(10,14,26,.9)" stroke="#f5d98a" stroke-opacity=".7" stroke-width="1.3"/><path d="M8 12 a4 4 0 0 1 8 0 M32 36 a4 4 0 0 0 8 0 M40 36 V14 a4 4 0 0 0 -4 -4" fill="none" stroke="#f5d98a" stroke-opacity=".6" stroke-width="1.3"/><path d="M17 20 H31 M17 25 H31 M17 30 H26" stroke="#f5d98a" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/></svg></span>';
      return '<div class="app-pvp">' + vis + '<div><b>' + esc(x.nom) + '</b><small>' + (ty === 'de' ? 'teinte de dé' : ty === 'ban' ? 'bannière' : 'titre') + '</small></div>'
        + (pos ? '<span class="app-pos">À vous</span>' : '<button class="btn mini" data-app-a="' + cle + '"' + (ins < prix ? ' disabled' : '') + '>' + insIc() + ' ' + prix + '</button>') + '</div>'; }).join('');
    $('e-comptoir').innerHTML = ongletsC()
      + '<div class="scene-comptoir ciel-comptoir scene-joutes">' + G.decor('comptoirArene').replace('xMidYMax slice', 'xMidYMax meet') + '<div class="sc-titre"><h2>Comptoir des Joutes</h2><p>Forge, huiles et fanions : ici, on paie en Insignes gagnés à l’Arène.</p></div></div>'
      + '<div class="a-bourse">' + insIc() + '<b>' + ins + '</b> Insignes <span class="dim">·</span> <b>' + etat().po + '</b> PO</div>'
      + '<div class="pane"><div class="mage-barre"><h2>Arsenal</h2><span class="dim sm">touchez une case</span></div>'
      + '<p class="dim sm" style="margin:0 0 10px;line-height:1.5"><b style="color:var(--tx)">Gravure</b> : définitive, elle vous suit aussi en défense. <b style="color:var(--tx)">Huile</b> : s’ajoute à la gravure pendant ' + AR2.HUILE_DUELS + ' duels, en attaque seulement.</p>'
      + '<div class="arsenal">' + AR2.CASES.map(tuile).join('') + '</div></div>'
      + '<div class="pane elixir-j"><div class="ej-ic">' + G.ICO.fiole('#f472b6') + '</div><div class="ej-t"><b>Élixir de joute</b><small>Remplace votre élixir pour un duel : 3d6+4 PV au lieu de 2d6+3. Vous en avez : <b style="color:var(--tx)">' + X.el + '</b></small>'
      + (X.el ? '<label class="ej-emp"><input type="checkbox" data-ej-on' + (X.elOn ? ' checked' : '') + '> L’emporter au prochain duel</label>' : '') + '</div>'
      + '<div class="ej-btns"><button class="btn mini" data-ej="po"' + (etat().po < AR2.ELIXIR.po ? ' disabled' : '') + '>' + AR2.ELIXIR.po + ' PO</button><button class="btn mini" data-ej="ins"' + (ins < AR2.ELIXIR.ins ? ' disabled' : '') + '>' + insIc() + ' ' + AR2.ELIXIR.ins + '</button></div></div>'
      + '<div class="pane"><h2>Apparences des Joutes</h2><p class="dim sm" style="margin:0 0 8px">Rares et chères : elles se voient sur votre Livret et en duel.</p>' + appC + '</div>';
  }
  function ouvrirCase(k, remplace) {
    const AR2 = window.DjArene, A = AE(), X = A.ars, g = X.g[k] || 0, h = X.h[k] || [0, 0, 0, 0, 0], o = AR2.huileActive(A, k), B = AR2.BONUS[k], R = AR2.ROMAIN, ins = etat().ins || 0, mort = k === 'main_g' && deuxMDe(S.eq);
    const rp = (r, l) => (B.res ? '+' + B.res * r + ' RÉS' : '+' + B.pen * r + ' PÉN') + (l ? '' : ' · ' + B.txt(r));
    const html = '<div class="case-tete" style="--rc:' + RANG_C(g) + '"><span class="ars-ic">' + icCase(k, g ? RANG_C(g) : '#94a3b8') + '</span><div><b>' + esc(B.nom) + '</b><small>' + (g ? 'Gravure de rang ' + R[g] + ' : ' + rp(g) : 'Pas encore gravée.') + '</small></div></div>'
      + (mort ? '<p class="case-alerte">Votre arme à deux mains occupe cette main : la gravure reste inactive tant que vous la portez.</p>' : '')
      + '<div class="lbl-m">Gravure</div>' + pipsRang(g, g < AR2.RANG_MAX ? g + 1 : 0)
      + (g < AR2.RANG_MAX ? '<button class="btn pri case-grav" data-grav' + (ins < AR2.GRAV_PRIX[g] ? ' disabled' : '') + '><b>Graver le rang ' + R[g + 1] + '</b><small>' + rp(g + 1) + (g ? ' · rend la gravure ' + R[g] : '') + '</small><span>' + insIc() + ' ' + AR2.GRAV_PRIX[g] + '</span></button>' : '<p class="dim sm" style="text-align:center">Rang V : la gravure est à son sommet.</p>')
      + '<div class="lbl-m" style="margin-top:12px">Huiles' + (o ? ' · ointe : rang ' + R[o.r] + ', encore ' + o.n + ' duel(s)' : '') + '</div>'
      + '<div class="huiles">' + [1, 2, 3, 4, 5].map(r => '<div class="huile" style="--hc:' + HUILE_C[r - 1] + '"><i class="h-goutte"></i><b>' + R[r] + '</b><small>+' + r + ' rang' + (r > 1 ? 's' : '') + '</small><span class="h-n">×' + h[r - 1] + '</span>'
        + '<button class="btn mini" data-huile="' + r + '"' + (ins < AR2.HUILE_PRIX[r - 1] ? ' disabled' : '') + '>' + insIc() + ' ' + AR2.HUILE_PRIX[r - 1] + '</button>'
        + '<button class="btn mini" data-oindre="' + r + '"' + (h[r - 1] ? '' : ' disabled') + '>Oindre</button></div>').join('') + '</div>'
      + '<p class="dim sm" style="margin-top:8px;line-height:1.5">Oindre remplace l’huile en cours. Rang effectif en attaque : gravure + huile (' + R[AR2.ROMAIN.length - 1] + ' au plus).</p>';
    ouvrir(NOM_CASE[k] + ' · Arsenal', html, { remplace, click: ev => {
      const D = etat(); let r = null;
      if (ev.target.closest('[data-grav]')) { r = AR2.graver(D, k); if (r.ok) DJ.stat(D, 'arene.grav.' + k); }
      const hb = ev.target.closest('[data-huile]'); if (hb && !hb.disabled) { r = AR2.acheterHuile(D, k, +hb.dataset.huile); if (r.ok) DJ.stat(D, 'arene.huile'); }
      const ob = ev.target.closest('[data-oindre]'); if (ob && !ob.disabled) { const deja = AR2.huileActive(AE(), k), rr = +ob.dataset.oindre, go = () => { if (AR2.oindre(etat(), k, rr, Date.now()).ok) { Son.reussite(); sauver(); rComptoir(); ouvrirCase(k); } };
        if (deja) { confirmer('Oindre à nouveau', 'Une huile de rang ' + R[deja.r] + ' est encore ointe (' + deja.n + ' duel(s)). La remplacer par une huile de rang ' + R[rr] + ' ? L’ancienne est perdue.', 'Remplacer', go); return; } r = AR2.oindre(D, k, rr, Date.now()); }
      if (!r) return; if (!r.ok) { if (r.raison) toastCmd(r.raison); return; }
      Son.reussite(); sauver(); majJoute().catch(() => {}); rComptoir(); ouvrirCase(k, true); } });
  }
  function clicJoutes(e) {
    const AR2 = window.DjArene, D = etat();
    const c = e.target.closest('[data-ars]'); if (c) { ouvrirCase(c.dataset.ars); return; }
    const on = e.target.closest('[data-ej-on]'); if (on) { AE().ars.elOn = on.checked; sauver(); return; }
    let r = null;
    const ej = e.target.closest('[data-ej]'); if (ej && !ej.disabled) { r = AR2.acheterElixir(D, ej.dataset.ej); if (r.ok) DJ.stat(D, 'arene.elixir.' + ej.dataset.ej); }
    const ap = e.target.closest('[data-app-a]'); if (ap && !ap.disabled) { const cle = ap.dataset.appA; confirmer('Apparence des Joutes', 'Dépenser <b>' + AR2.APP_PRIX[cle] + ' Insignes</b> pour cette apparence ?', 'Acheter', () => { const q = AR2.acheterApp(etat(), cle); if (!q.ok) { if (q.raison) toastCmd(q.raison); return; } DJ.stat(etat(), 'arene.app'); Son.reussite(); sauver(); majJoute().catch(() => {}); rComptoir(); }); return; }
    if (!r) return; if (!r.ok) { if (r.raison) toastCmd(r.raison); return; }
    Son.reussite(); sauver(); rComptoir();
  }

  // =====================================================================
  // LE LIVRE DES MONSTRES (grimoire)
  // =====================================================================
  let pageLivre = 0, sensPage = 'av', filtre = 'toutes', famille = '', recherche = '';
  const eb = id => { const x = S.best[id] || {}; return { r: x.r || 0, v: x.v || 0, a: x.a || 0, m: (x.v || 0) >= BE.MAITRISE }; };
  const FILTRES = [['toutes', 'Toutes'], ['vues', 'Vues'], ['inconnues', 'Inconnues'], ['vaincues', 'Vaincues'], ['maitrisees', 'Maîtrisées'], ['albinos', 'Albinos ✶']];
  function pages() {
    const P = [{ k: 'couv' }, { k: 'glo' }];
    SAISONS.forEach(s => { if (s.ouverte) [1, 2, 3, 4].forEach(c => P.push({ k: 'ch', s: s.n, c })); else P.push({ k: 'scel', s: s.n }); });
    if (BE.CURIOSITES.some(c => eb(c.id).r)) P.push({ k: 'curio', s: 99 });
    return P;
  }
  const saisonDe = p => p.k === 'couv' || p.k === 'glo' ? 0 : p.s;
  const nomPage = p => p.k === 'couv' ? 'Couverture' : p.k === 'glo' ? 'Glossaire' : p.k === 'curio' ? 'Curiosités' : p.k === 'scel' ? 'S0' + p.s + ' scellée' : 'Ch.' + p.c + ' · S0' + p.s;
  const nomCourt = p => p.k === 'couv' ? 'Couv.' : p.k === 'glo' ? 'Gloss.' : p.k === 'curio' ? 'Curio.' : p.k === 'scel' ? 'S0' + p.s : 'Ch' + p.c + ' S0' + p.s;
  const filtreActif = () => filtre !== 'toutes' || famille || recherche;
  function entreeHtml(c) {
    const e = eb(c.id), col = c.rang === 'boss' ? '#e11d48' : c.rang === 'gardien' ? '#f97316' : 'var(--cs)';
    if (!e.r) return '<button class="entree inconnue" data-cr="' + c.id + '"><span class="gly">' + G.INCONNU('#4b5567') + '</span><b>???</b><small>' + (c.rang === 'boss' ? 'boss' : c.rang === 'gardien' ? 'gardien' : c.lieu === 'ile' ? 'Île' : 'quais') + '</small></button>';
    return '<button class="entree' + (e.a ? ' alb' : '') + '" data-cr="' + c.id + '">' + (e.m ? '<span class="mai">★</span>' : '') + '<span class="gly">' + (G.FAM[c.famille] || G.INCONNU)(c.rang === 'boss' || c.rang === 'gardien' ? col : '#e2e8f0') + '</span><b>' + esc(c.nom) + '</b><small>' + c.famille + '</small></button>';
  }
  const EMBLEME = '<svg class="embleme" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="emb" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#fff1b0"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#d4af37" stop-opacity="0"/></radialGradient></defs>'
    + '<path id="emb-arc" d="M4 60 A56 56 0 0 0 116 60" fill="none"/><path id="emb-arc2" d="M7 60 A53 53 0 0 1 113 60" fill="none"/>'
    + '<circle cx="60" cy="60" r="49" fill="none" stroke="#d4af37" stroke-opacity=".35" stroke-width="1"/><circle cx="60" cy="60" r="44" fill="none" stroke="#d4af37" stroke-opacity=".2" stroke-width="5" stroke-dasharray="1 7"/>'
    + '<path d="M60 18 L94 60 L60 102 L26 60 Z" fill="rgba(20,8,12,.6)" stroke="#d4af37" stroke-opacity=".6" stroke-width="1.3" stroke-linejoin="round"/>'
    + '<path d="M44 52 Q60 36 76 52 Q60 70 44 52 Z" fill="rgba(0,0,0,.6)" stroke="#d4af37" stroke-opacity=".7" stroke-width="1.2"/><ellipse cx="60" cy="52" rx="3.2" ry="7" fill="url(#emb)"/>'
    + '<path d="M48 74 L52 86 M60 76 L60 90 M72 74 L68 86" stroke="#d4af37" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>'
    + '<text font-size="7" font-family="serif" fill="#d4af37" fill-opacity=".55" letter-spacing="3.5" text-anchor="middle"><textPath href="#emb-arc" startOffset="50%">ᛒᛖᛋᛏᛁ · ᛗᛟᚾᛋᛏᚱ</textPath></text>'
    + '<text font-size="6" font-family="serif" fill="#d4af37" fill-opacity=".32" letter-spacing="5" text-anchor="middle"><textPath href="#emb-arc2" startOffset="50%">ᚨ ᚲ ᚨ ᛞ ᛖ ᛗ ᛁ ᚨ</textPath></text></svg>';
  const COIN = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M2 32 V8 Q2 2 8 2 H32" fill="none" stroke="#d4af37" stroke-opacity=".55" stroke-width="1.2"/><path d="M7 26 V11 Q7 7 11 7 H26" fill="none" stroke="#d4af37" stroke-opacity=".3" stroke-width="1"/><circle cx="7" cy="7" r="2" fill="#d4af37" fill-opacity=".6"/></svg>';
  const SCEAU = '<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="rgba(0,0,0,.3)" stroke="currentColor" stroke-opacity=".5" stroke-width="1.2"/><circle cx="42" cy="42" r="26" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-dasharray="2 4"/><rect x="31" y="38" width="22" height="17" rx="3" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="1.4"/><path d="M35 38 V33 a7 7 0 0 1 14 0 V38" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="1.4"/></svg>';
  const LIVRE_FERME = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="rgba(212,175,55,.08)"/><path d="M8 3v18" stroke-opacity=".5"/><path d="M13.5 8.5l1.5 2.5-1.5 2.5-1.5-2.5z" fill="currentColor" fill-opacity=".5"/></svg>';
  const SOMMAIRE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 5h16v14H4z" fill="rgba(212,175,55,.08)" stroke-linejoin="round"/><path d="M12 5v14" stroke-opacity=".45"/><path d="M6.5 9h3.5M6.5 12h3.5M6.5 15h2.5M14 9h3.5M14 12h3.5M14 15h2" stroke-opacity=".8"/></svg>';
  function rBestiaire() {
    const L = BE.SAISON, n = f => L.filter(c => f(eb(c.id))).length, vues = n(e => e.r);
    const P = pages(); if (pageLivre >= P.length) pageLivre = 0;
    const p = P[pageLivre], sa = SAISONS.find(s => s.n === p.s);
    let page, cs = OR, cls = '';
    if (filtreActif()) {
      const res = BE.BESTIAIRE.filter(c => (!c.easterEgg || eb(c.id).r) && (filtre === 'toutes' || (filtre === 'vues' && eb(c.id).r) || (filtre === 'inconnues' && !eb(c.id).r) || (filtre === 'vaincues' && eb(c.id).v) || (filtre === 'maitrisees' && eb(c.id).m) || (filtre === 'albinos' && eb(c.id).a))
        && (!famille || (eb(c.id).r && c.famille === famille)) && (!recherche || (eb(c.id).r && c.nom.toLowerCase().includes(recherche))));
      page = '<h3>Recherche</h3><div class="bande"></div><div class="sous">' + res.length + ' entrée(s)</div><div class="entrees">' + (res.map(entreeHtml).join('') || '<p class="dim sm">Aucune entrée.</p>') + '</div>';
    } else if (p.k === 'couv') {
      cls = ' couv';
      page = ['a', 'b', 'c', 'd'].map(x => '<span class="coin ' + x + '">' + COIN + '</span>').join('') + '<div class="couverture">' + EMBLEME + '<div class="titre"><span class="mon">Mon</span>Livre<br>des Monstres</div><div class="dim sm" style="margin-top:10px">Tour des Bêtes · Académie des Arcanes</div><div class="sm" style="margin-top:22px;color:var(--or2)">Saison 1 en cours · ' + vues + ' / ' + L.length + ' créatures vues</div></div>';
    } else if (p.k === 'glo') {
      const r = 46, circ = 2 * Math.PI * r;
      page = '<h3>Glossaire</h3><div class="bande"></div>'
        + '<div style="display:flex;gap:12px;align-items:center"><div class="anneau" style="width:100px;height:100px;margin:0"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="8"/><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + OR + '" stroke-width="8" stroke-linecap="round" stroke-opacity="' + (vues ? 1 : 0) + '" stroke-dasharray="' + (circ * vues / L.length).toFixed(1) + ' ' + circ.toFixed(1) + '"/></svg><b style="font-size:18px">' + vues + '/' + L.length + '<small>vues</small></b></div>'
        + '<div class="compteurs" style="flex:1;grid-template-columns:1fr;margin:0"><div><b>' + n(e => e.v) + '</b><span>vaincues</span></div><div data-info="<b>Maîtrisée ★</b><br>Une créature vaincue 10 fois : sa fiche dévoile toutes ses statistiques, et vos chances de la toucher deviennent exactes." role="button" tabindex="0"><b>' + n(e => e.m) + '</b><span>maîtrisées ⓘ</span></div><div><b>' + n(e => e.a) + '</b><span>albinos ✶</span></div></div></div>'
        + SAISONS.map(s => '<div class="saison-g' + (s.ouverte ? '' : ' scellee') + '" style="--cs:' + coulSaison(s.h) + '"><h4><span>Saison ' + s.n + (s.test ? ' <em class="dim" style="font:9px Inter">(test)</em>' : '') + '</span><span>' + (s.ouverte ? 'en cours' : 'scellée') + '</span></h4><div class="dim sm">' + esc(s.nom) + '</div><div class="chaps">'
          + [1, 2, 3, 4].map(c => { const idx = P.findIndex(x => x.k === 'ch' && x.s === s.n && x.c === c), tot = s.ouverte ? L.filter(x => x.sem === c).length : 0, vu = s.ouverte ? L.filter(x => x.sem === c && eb(x.id).r).length : 0;
            return '<button style="--cc:' + coulChap(s.h, c) + '"' + (s.ouverte ? ' data-page="' + idx + '"' : ' disabled') + '><span>Chapitre ' + c + ' · ' + (s.ouverte ? esc(BE.SOUS_LIEUX[c].nom) : '???') + '</span><span class="dim">' + (s.ouverte ? vu + ' / ' + tot : '—') + '</span></button>'; }).join('') + '</div></div>').join('')
        + (P.some(x => x.k === 'curio') ? '<div class="chaps" style="margin-top:10px"><button style="--cc:' + OR + '" data-page="' + P.findIndex(x => x.k === 'curio') + '"><span>✦ Curiosités</span><span class="dim">hors saison</span></button></div>' : '');
    } else if (p.k === 'curio') page = '<h3>✦ Curiosités</h3><div class="bande"></div><div class="sous">Elles ne se cherchent pas : elles vous trouvent.</div><div class="entrees">' + BE.CURIOSITES.filter(c => eb(c.id).r).map(entreeHtml).join('') + '</div>';
    else if (p.k === 'scel') { cs = coulSaison(sa.h); cls = ' scellee';
      page = '<h3>Saison ' + sa.n + '</h3><div class="bande"></div><div class="sceau" style="color:' + cs + '">' + SCEAU + '<span>Ces pages sont encore scellées.<br>Elles s’ouvriront avec une prochaine saison.</span></div><div class="chaps">' + [1, 2, 3, 4].map(c => '<button disabled style="--cc:' + coulChap(sa.h, c) + '"><span>Chapitre ' + c + ' · ???</span><span class="dim">?</span></button>').join('') + '</div>'; }
    else { cs = coulChap(sa.h, p.c);
      page = '<h3>Chapitre ' + p.c + ' · ' + BE.SOUS_LIEUX[p.c].nom + '</h3><div class="bande"></div><div class="sous">Saison ' + sa.n + ' · les quais et ' + BE.SOUS_LIEUX[p.c].ile.toLowerCase() + '</div><div class="entrees">' + L.filter(c => c.sem === p.c).map(entreeHtml).join('') + '</div>'; }
    const prev = P[pageLivre - 1], next = P[pageLivre + 1], fa = filtreActif();
    $('e-bestiaire').innerHTML = '<input class="recherche" id="b-rech" placeholder="Rechercher une créature découverte…" value="' + esc(recherche) + '" style="margin-bottom:8px">'
      + '<div class="filtres">' + FILTRES.map(([k, l]) => '<button class="filtre' + (filtre === k ? ' on' : '') + '" data-filtre="' + k + '">' + l + '</button>').join('') + '<button class="filtre fam-btn' + (famille ? ' on' : '') + '" data-famchoix>' + (famille ? '<i>' + (G.FAM[famille] || G.INCONNU)('#e2e8f0') + '</i>' + famille : 'toutes familles') + '</button></div>'
      + '<div class="raccourcis"><button class="btn mini" data-page="0"' + (fa || pageLivre === 0 ? ' disabled' : '') + '>' + LIVRE_FERME + 'Fermer le livre</button><button class="btn mini" data-page="1"' + (fa || pageLivre === 1 ? ' disabled' : '') + '>' + SOMMAIRE + 'Glossaire</button></div>'
      + '<div class="nav-livre"><button class="btn" data-saison="-1" aria-label="Saison précédente"' + (fa || !P.some((x, i) => i < pageLivre && saisonDe(x) < saisonDe(p)) ? ' disabled' : '') + '>«</button><button class="btn" data-tourner="-1" aria-label="Page précédente"' + (fa || !prev ? ' disabled' : '') + '>‹</button>'
      + '<div class="fil" style="--cs:' + cs + '">' + (fa ? '<b>Recherche</b>' : (prev ? '<span>' + nomCourt(prev) + '</span><i>|</i>' : '') + '<b>' + nomPage(p) + '</b>' + (next ? '<i>|</i><span>' + nomCourt(next) + '</span>' : '')) + '</div>'
      + '<button class="btn" data-tourner="1" aria-label="Page suivante"' + (fa || !next ? ' disabled' : '') + '>›</button><button class="btn" data-saison="1" aria-label="Saison suivante"' + (fa || !P.some((x, i) => i > pageLivre && saisonDe(x) > saisonDe(p)) ? ' disabled' : '') + '>»</button></div>'
      + '<div class="livre" id="livre"><div class="page' + cls + ' ' + (sensPage === 'av' ? 'tourne-av' : 'tourne-ar') + '" style="--cs:' + cs + '">' + page + (cls === ' couv' ? '' : '<div class="runes">ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ</div>' + (fa ? '' : '<div class="num">' + (pageLivre + 1) + ' / ' + P.length + '</div>')) + '</div></div>';
    const rech = $('b-rech'); rech.addEventListener('input', e => { recherche = e.target.value.toLowerCase().trim(); const pos = e.target.selectionStart; rBestiaire(); const r2 = $('b-rech'); r2.focus(); r2.setSelectionRange(pos, pos); });
    const livre = $('livre'); let x0 = null;
    livre.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    livre.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) tourner(dx < 0 ? 1 : -1); });
  }
  function allerPage(n) { const P = pages(); if (filtreActif() || n < 0 || n >= P.length || n === pageLivre) return; sensPage = n > pageLivre ? 'av' : 'ar'; pageLivre = n; Son.page(); rBestiaire(); }
  const tourner = d => allerPage(pageLivre + d);
  function sauterSaison(d) {
    const P = pages(), cur = saisonDe(P[pageLivre]);
    if (d > 0) { const i = P.findIndex((x, i) => i > pageLivre && saisonDe(x) > cur); if (i >= 0) allerPage(i); }
    else { let j = -1; for (let i = pageLivre - 1; i >= 0; i--) if (saisonDe(P[i]) < cur) { j = i; break; } if (j < 0) return; const s = saisonDe(P[j]); allerPage(P.findIndex(x => saisonDe(x) === s)); }
  }
  $('e-bestiaire').addEventListener('click', e => {
    const t = e.target.closest('[data-tourner]'); if (t) { if (!t.disabled) tourner(+t.dataset.tourner); return; }
    const sj = e.target.closest('[data-saison]'); if (sj) { if (!sj.disabled) sauterSaison(+sj.dataset.saison); return; }
    const pg = e.target.closest('[data-page]'); if (pg) { allerPage(+pg.dataset.page); return; }
    if (e.target.closest('[data-famchoix]')) { choisirFamille('Filtrer par famille', famille, v => { famille = v; rBestiaire(); }, true); return; }
    const f = e.target.closest('[data-filtre]'); if (f) { filtre = f.dataset.filtre; rBestiaire(); return; }
    const b = e.target.closest('[data-cr]'); if (b) carteIdentite(BE.parId[b.dataset.cr]);
  });
  // ----- carte d'identité de la créature (modale, sans défilement) -----
  function carteIdentite(c) {
    const x = eb(c.id), sa = SAISONS[0], cs = c.easterEgg ? OR : coulChap(sa.h, c.sem || 1), coulG = c.rang === 'boss' ? '#e11d48' : c.rang === 'gardien' ? '#f97316' : '#e2e8f0';
    const lieu = c.easterEgg ? 'partout, en fouillant une salle de boss' : c.lieu === 'ile' ? 'Île Maudite · ' + BE.SOUS_LIEUX[c.sem].ile : BE.SOUS_LIEUX[c.sem].nom;
    const ferm = '<button class="fermer" data-fermer aria-label="Fermer"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    if (!x.r) { ouvrir('Page vierge', '<div class="idc" style="--cs:#64748b">' + ferm + '<div class="idc-tete"><div class="idc-port">' + G.INCONNU('#4b5567') + '</div><div><h4>???</h4><div class="meta">' + (c.rang === 'boss' ? 'boss' : c.rang === 'gardien' ? 'gardien' : 'créature') + ' · ' + (c.easterEgg ? '?' : 'Saison 1 · ch. ' + c.sem) + '</div></div></div><p class="desc">Personne à l’Académie ne l’a encore décrite. Rencontrez-la pour ouvrir sa page.</p></div>', { cls: 'carte-id', sansTete: true }); return; }
    const st = c.stats, mt = x.m;
    ouvrir(c.nom, '<div class="idc" style="--cs:' + cs + '">' + ferm + '<div class="idc-tete"><div class="idc-port">' + (G.FAM[c.famille] || G.INCONNU)(coulG) + '</div><div><h4>' + esc(c.nom) + (mt ? ' <span style="color:var(--or)">★</span>' : '') + '</h4><div class="meta">' + c.famille + ' · ' + c.rang + '</div><div class="meta" style="text-transform:none;letter-spacing:0">' + esc(lieu) + '</div></div></div>'
      + '<p class="desc">' + esc(c.description) + '</p>'
      + '<div class="idc-grille"><div><b>' + (mt ? st.pv : '?') + '</b><span>PV</span></div><div><b>' + (mt ? st.def : '?') + '</b><span>DEF</span></div><div><b>' + (mt ? '+' + st.atq : '?') + '</b><span>ATQ</span></div><div><b style="font-size:12px">' + (mt ? st.de : '?') + '</b><span>DÉ</span></div></div>'
      + '<div class="idc-l"><u>Faiblesses</u>' + (x.v ? (c.faiblesses.map(t => '<span class="b-stat">' + T(t) + '</span>').join('') || '<span class="dim">aucune</span>') : '<span class="dim">à découvrir (1 victoire)</span>') + '</div>'
      + '<div class="idc-l"><u>Résistances</u>' + (x.v ? (c.resistances.map(t => '<span class="b-trait">' + T(t) + '</span>').join('') || '<span class="dim">aucune</span>') : '<span class="dim">à découvrir</span>') + '</div>'
      + (mt && c.capacite ? '<div class="idc-l"><u>Capacité</u><span>' + esc(BE.CAPA[c.capacite]) + '</span></div>' : '')
      + '<div class="idc-pied"><span>vue ' + x.r + '× · vaincue ' + x.v + '×</span><span>' + (mt ? '★ maîtrisée' : 'maîtrise ' + Math.min(x.v, BE.MAITRISE) + ' / ' + BE.MAITRISE) + '</span></div>'
      + (x.a ? '<div class="idc-pied" style="border:0;padding-top:4px;align-items:center"><span style="display:flex;align-items:center;gap:8px;color:#e9e3ff"><span class="idc-port alb mini" style="width:38px;height:38px;flex:0 0 38px;border-radius:10px">' + (G.FAM[c.famille] || G.INCONNU)('#ffffff') + '</span>✶ variante albinos vue</span></div>' : '') + '</div>',
      { cls: 'carte-id', sansTete: true });
  }

  // =====================================================================
  // TUTORIEL GUIDÉ (bulles + zone mise en lumière, avec Précédent) et ESSAI avec équipement prêté
  // =====================================================================
  let etapes = [], iEtape = 0, iMax = 0, attente = null;
  function ecranDe(i) { for (let j = i; j >= 0; j--) if (etapes[j].ecran) return etapes[j].ecran; return null; }
  // placement de la zone éclairée + bulle (v5, anti « yo-yo ») : défilement INSTANTANÉ seulement si la cible n'est pas déjà visible,
  // puis UNE mesure après mise en page ; une seule re-vérification, appliquée seulement si la cible a vraiment bougé.
  // La bulle est toujours positionnée par « top » (jamais top/bottom alternés, qui faisaient sauter la transition).
  let placeId = 0, dernierRect = '';
  function placer(sel, sansDefil) {
    const id = ++placeId, trou = $('tuto-trou'), bulle = $('tuto-bulle'), t0 = sel && document.querySelector(sel), bw = Math.min(320, innerWidth - 24);
    const centre = () => { dernierRect = ''; trou.style.cssText = 'left:50%;top:40%;width:0;height:0'; bulle.style.cssText = 'width:' + bw + 'px;left:' + ((innerWidth - bw) / 2) + 'px;top:30%'; };
    if (!t0) { centre(); return; }
    if (!sansDefil) {   // défile (instantanément) seulement si la cible + la bulle ne tiennent pas déjà à l'écran ; centre alors le couple cible + bulle
      bulle.style.width = bw + 'px'; const hB = bulle.offsetHeight || 150, r0 = t0.getBoundingClientRect();
      const tient = r0.top >= 8 && r0.bottom <= innerHeight - 8 && (r0.bottom + 14 + hB < innerHeight || r0.top - 14 - hB > 0);
      if (!tient) { if (r0.height + hB + 40 <= innerHeight) scrollBy(0, Math.round(r0.top - (innerHeight - (r0.height + hB + 28)) / 2)); else t0.scrollIntoView({ block: 'center', behavior: 'auto' }); }
    }
    const mesurer = force => { if (id !== placeId) return; const t = document.querySelector(sel); if (!t) { centre(); return; }
      const r = t.getBoundingClientRect(), cle = [r.left, r.top, r.width, r.height].map(Math.round).join(',');
      if (!force && cle === dernierRect) return; dernierRect = cle;
      const m = 6; trou.style.cssText = 'left:' + (r.left - m) + 'px;top:' + (r.top - m) + 'px;width:' + (r.width + 2 * m) + 'px;height:' + (r.height + 2 * m) + 'px';
      bulle.style.width = bw + 'px'; const hB = bulle.offsetHeight || 150, left = Math.max(12, Math.min(innerWidth - bw - 12, r.left + r.width / 2 - bw / 2));
      const top = r.bottom + 14 + hB < innerHeight ? r.bottom + 14 : r.top - 14 - hB > 0 ? r.top - 14 - hB : (r.top + r.height / 2 > innerHeight / 2 ? 12 : innerHeight - hB - 12);   // jamais par-dessus la cible
      const ni = !(r.bottom + 14 + hB < innerHeight) && !(r.top - 14 - hB > 0), cote = innerWidth - r.right > bw + 28 ? r.right + 14 : r.left > bw + 28 ? r.left - 14 - bw : null;
      if (ni && cote != null) { bulle.style.cssText = 'width:' + bw + 'px;left:' + Math.round(cote) + 'px;top:' + Math.round(Math.max(12, Math.min(innerHeight - hB - 12, r.top + r.height / 2 - hB / 2))) + 'px'; return; }   // grande cible sur PC : à côté
      bulle.style.cssText = 'width:' + bw + 'px;left:' + left + 'px;top:' + Math.round(top) + 'px'; };
    if (sansDefil) { mesurer(false); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => mesurer(true)));
    setTimeout(() => mesurer(false), 380);
  }
  function montrerEtape() {
    const e = etapes[iEtape];
    if (!e) { $('tuto').classList.remove('on'); const f = finEtapes; finEtapes = null; f && f(); return; }
    const ec = ecranDe(iEtape); if (ec && ec !== ecran) aller(ec);
    attente = iEtape === iMax ? (e.attendre || null) : null; if (attente === 'texte' && ui.texteFini) attente = null;
    $('tuto').classList.add('on'); $('tuto').style.pointerEvents = attente ? 'none' : 'auto';
    $('tuto-bulle').innerHTML = '<b class="qui">' + (e.qui || PROF) + '</b>' + e.txt + '<div class="tuto-ctrl"><button data-prec' + (iEtape > 0 ? '' : ' disabled') + '>‹ Précédent</button><small>' + (attente ? 'à vous de jouer' : (iEtape + 1) + ' / ' + etapes.length) + '</small>' + (attente ? '<span></span>' : '<button class="suiv" data-suiv>Suivant ›</button>') + '</div>';
    placer(e.sel);
  }
  let finEtapes = null;
  function suivreEtapes(liste, fin) { etapes = liste; iEtape = 0; iMax = 0; finEtapes = fin; montrerEtape(); }
  function avancer() { iEtape++; if (iEtape > iMax) iMax = iEtape; montrerEtape(); }
  $('tuto').addEventListener('click', e => {
    if (e.target.closest('[data-prec]')) { if (iEtape > 0) { iEtape--; montrerEtape(); } return; }
    if (attente) return;
    avancer();
  });
  addEventListener('resize', () => { if ($('tuto').classList.contains('on') && etapes[iEtape]) placer(etapes[iEtape].sel); });
  let tutoRaf = 0; addEventListener('scroll', () => { if (tutoRaf || !$('tuto').classList.contains('on') || !etapes[iEtape]) return; tutoRaf = requestAnimationFrame(() => { tutoRaf = 0; if (etapes[iEtape]) placer(etapes[iEtape].sel, true); }); }, { passive: true });
  // v2.a3.78 : pendant une visite, SEUL l'élément demandé répond (un « Attaquer » au lieu de « Fuyez ! » faisait dérailler l'essai guidé et bloquait les visites)
  function cibleTuto(t) {
    if (attente === 'texte') return !!t.closest('#dialogue') && !t.closest('button');
    if (attente === 'choix') return !!t.closest(etapes[iEtape].sel);
    if (attente === 'a-style') return !!t.closest('[data-a-style]');
    if (attente) return !!t.closest('[data-act="' + attente + '"]');
    return !!t.closest('#dialogue') && !t.closest('button');   // entre deux bulles : on peut seulement afficher le texte d'un coup
  }
  document.addEventListener('click', e => {
    const essai = enTuto && partie, visite = attente && $('tuto').classList.contains('on');
    if ((!essai && !visite) || !e.target.closest || !e.target.closest('.ecran, #nav, #b-aide, #b-mj') || cibleTuto(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    if (attente) toastCmd('Visite en cours : touchez l’élément encadré.');
  }, true);
  function tutoEvent(ev) {
    if (attente && etapes.length && attente === ev) { attente = null; setTimeout(avancer, ev === 'texte' ? 50 : 250); }
    if (!enTuto || !partie) return;
    if (enTuto.phase === 1 && ev === 'attaquer' && partie.combat && partie.combat.tour === 1) setTimeout(() => suivreEtapes([{ sel: '.actions', txt: 'Raté… et il vous a touché. Encore une fois !', attendre: 'attaquer' }], () => {}), 400);
    if (enTuto.phase === 1 && ev === 'attaquer' && partie.combat && partie.combat.tour === 2) { M.FORCE.length = 0; M.FORCE.push(17); setTimeout(() => suivreEtapes([{ sel: '.hud', txt: 'Vos PV fondent. Quand ça tourne mal, la <b>fuite</b> sauve la peau (mais pas le butin). Fuir est aussi un JdS : un d20 + votre bonus contre un DD de 12.' }, { sel: '.actions button:nth-child(3)', txt: 'Fuyez !', attendre: 'fuir' }], () => {}), 400); }
    if (enTuto.phase === 1 && (ev === 'fuir' || partie.fin)) { setTimeout(alterationDuTemps, 900); return; }
    if (enTuto.phase === 2 && ev === 'attaquer' && !partie.fin) setTimeout(() => suivreEtapes([{ sel: '.actions', txt: 'Il chancelle. Encore un coup !', attendre: 'attaquer' }], () => {}), 400);
    if (enTuto.phase === 2 && ev === 'attaquer' && partie.fin) setTimeout(() => suivreEtapes([
      { sel: '#dialogue', txt: 'Un <b>20 naturel</b> : réussite critique, dégâts doublés ! (Un <b>1 naturel</b>, lui, est un échec critique.) Le crabe est vaincu : sa page du Livre des Monstres s’ouvre.' },
      { sel: '#b-aide', txt: 'Un mot de JdR vous échappe ? Le bouton <b>?</b> ouvre le lexique. Vous pourrez aussi y revoir ce tutoriel.' },
      { sel: null, txt: 'L’essai est fini : l’Académie reprend son équipement. À vous de composer le vôtre avec votre collection. Bonne chasse !' }], finTuto), 900);
  }
  function lancerTuto() {
    enTuto = null; tutoA = false; attente = null; M.FORCE.length = 0; partie = null; aller('expedition');
    suivreEtapes([
      { ecran: 'expedition', sel: '#nav', txt: 'Bienvenue aux <b>Donjons</b> ! Ces cinq onglets sont vos outils : l’expédition, votre Mage, le comptoir, le Livre des Monstres et les Défis.' },
      { sel: '.portes', txt: 'Trois portes : l’<b>Entraînement</b> (une illusion de l’Académie, sans conséquence, 3 essais par jour), le <b>Quotidien</b> (une aventure différente chaque jour) et l’<b>Île Maudite</b>, sans fin.' },
      { sel: '.quete .resume', txt: 'Le résumé donne l’<b>ambiance</b> : de l’eau, de la brume, des serrures… À vous de deviner ce qui sera utile. Il ne dit jamais tout.' },
      { sel: '#bourse', txt: 'Vos ressources. <b>Touchez-les</b> à tout moment pour savoir à quoi elles servent.' },
      { ecran: 'mage', sel: '#medaillons', txt: '<b>PV</b> (points de vie) pour tenir, <b>ATQ</b> pour toucher, <b>DEF</b> pour ne pas être touché.' },
      { sel: '#medaillons .medaillon:nth-child(4)', txt: '<b>JdS = Jet de Sauvegarde.</b> Pour les épreuves de ruse, de savoir ou de réflexes : on lance un <b>d20</b> (dé à 20 faces), on ajoute ce bonus, et il faut atteindre un seuil, le <b>DD</b> (degré de difficulté), pour réussir l’action demandée.' },
      { sel: '#poupee', txt: 'Chaque emplacement accueille un objet de votre collection. La rareté donne la force ; les <b>traits</b> (feu, lumière, nage…) donnent l’<b>avantage</b> au bon moment : deux dés, le meilleur compte.' },
      { sel: '.aide-lk', txt: '<b>Restez appuyé</b> sur un emplacement pour le <b>verrouiller</b> : un petit cadenas apparaît et l’objet ne peut plus être changé par erreur.' },
      { sel: '#sets-pane', txt: 'Enregistrez plusieurs <b>équipements</b> et changez en un geste. Indispensable sur l’Île Maudite, où l’équipement se recharge 20 h au retour.' },
      { ecran: 'bestiaire', sel: '.nav-livre', txt: 'Le <b>Livre des Monstres</b> : ‹ › tournent les pages, « » sautent d’une saison à l’autre.' },
      { sel: '#livre', txt: 'Il se remplit à chaque rencontre. Vaincre une créature révèle ses faiblesses ; la maîtriser révèle tout.' },
      { ecran: 'expedition', sel: null, txt: 'Assez de théorie ! L’Académie vous <b>prête</b> un équipement pour un essai guidé sur les Pontons Noyés. Allons-y.' }
    ], essaiGuide);
  }
  // Essai guidé : scène + combat truqués, échec puis « altération du temps » et victoire
  // hasard du tutoriel bridé à [0,05 ; 0,95[ : aucun d20 naturel à 1 ou 20 (hors dés truqués du scénario) et aucun albinos (tirage < 1/20)
  const RNG_TUTO = () => 0.05 + Math.random() * 0.9;
  function donjonTuto(avecScene) {
    // phase 1 : le crabe touche à coup sûr ; phase 2 : il rate toujours et tombe sur un coup critique
    const truc = avecScene ? { atq: 30 } : { atq: -30, pv: 4, resistances: [], capacite: null };
    const sc = JSON.parse(JSON.stringify(D.P.intro)), crabe = { id: 'tuto-crabe', titre: 'Le Crabe de Vase', type: 'combat', texte: BE.parId['crabe-vase'].description, ennemis: [Object.assign(BE.ennemi('crabe-vase', 0), truc)] };
    return { mode: 'tuto', sem: 1, titre: 'Essai guidé — Les Pontons Noyés', resume: '', salles: avecScene ? [sc, crabe] : [crabe], recompense: { reussite: 0, partielle: 0, echec: 0, gardienAtteint: 0 } };
  }
  function essaiGuide() {
    enTuto = { phase: 1 }; M.FORCE.length = 0; M.FORCE.push(16);   // la lecture des registres réussira (avec avantage : 2 dés)
    nouvellePartie(donjonTuto(true), Object.assign(crochets(), { rng: RNG_TUTO })); aller('expedition');
    suivreEtapes([
      { sel: '.hud', txt: 'En haut : vos <b>PV</b> et votre progression salle par salle.' },
      { sel: '#dialogue', txt: 'La scène se raconte ici. Touchez le texte pour l’afficher d’un coup.', attendre: 'texte' },
      { sel: '#choix', txt: 'Chaque choix indique l’épreuve : « <b>JDS · DD 13</b> » veut dire un Jet de Sauvegarde, d20 + votre bonus de JdS, qui doit atteindre 13. À droite, vos <b>chances</b> ; ★ = votre école.' },
      { sel: '#choix button:nth-child(2)', txt: 'Vous portez un objet de <b>détection</b> : avantage sur les registres, vous lancerez deux dés ! Choisissez-les.', attendre: 'choix' },
      { sel: '#dialogue', txt: 'Le résultat s’affiche ici, avec ce que vous avez gagné ou perdu. Continuez.', attendre: 'suite' },
      { sel: '#creature', txt: 'Un <b>Crabe de Vase</b> ! Sa barre de vie est sous lui. En combat, chaque tour : vous agissez, puis il riposte.' },
      { sel: '.actions', txt: 'Attaquez ! (Les dés ne vont pas être de votre côté…)', attendre: 'attaquer' }
    ], () => {});
    M.FORCE.push(3, 2);   // deux attaques ratées
  }
  function alterationDuTemps() {
    suivreEtapes([{ sel: null, txt: '« Attendez ! Ce n’est qu’un essai. Grâce à notre magie, l’Académie va vous montrer une autre issue possible… »' }], () => {
      const el = $('rembobine'); el.classList.add('on'); Son.temps();
      setTimeout(() => { el.classList.remove('on'); enTuto.phase = 2; M.FORCE.length = 0; M.FORCE.push(20, 20);
        nouvellePartie(donjonTuto(false), Object.assign(crochets(), { rng: RNG_TUTO })); rExpedition();
        suivreEtapes([{ sel: '.actions', txt: 'Même crabe, même combat… mais cette fois, les dés vous sourient. Attaquez !', attendre: 'attaquer' }], () => {}); }, 1800);
    });
  }
  // VISITE DE L'ARÈNE (Maître Brannoc) : 1re visite de la porte Arène, ou depuis Lexique › Tutoriel. Rien n'est joué ni payé.
  let tutoA = false;
  function lancerTutoArene() {
    if (enTuto) { enTuto = null; partie = null; M.FORCE.length = 0; }
    attente = null; tutoA = true; defisSel = 'arene'; aller('defis');
    const sansStyle = !AE().style, B = BRANNOC;
    suivreEtapes([
      { ecran: 'defis', sel: null, txt: '« Ici s’arrête ma Tour. Les Joutes ont leur propre maître : je vous laisse entre les mains de <b>Maître Brannoc</b>. Ne le laissez pas vous impressionner… trop. »' },
      { sel: '.porte[data-defi=arene]', qui: B, txt: '« Alors c’est toi, la nouvelle recrue ? Bienvenue aux <b>Joutes de l’Académie</b>. Ici, tu affrontes le mage d’un autre élève. Lui n’est pas là : c’est l’Académie qui tient sa lame, à sa manière. »' },
      { sel: '.a-stats', qui: B, txt: '« Ta <b>Puissance d’Arène</b> : ton équipement, plus tes gravures. Elle fixe ta <b>tranche</b>, d’Écuyer à Maître d’armes : on ne te jette que contre des lames de ton calibre. La <b>cote</b> suit tes victoires et tes défaites ; les <b>Insignes</b> sont la monnaie des Joutes. »' },
      sansStyle
        ? { sel: '.a-styles', qui: B, txt: '« Quand un autre te défiera, c’est l’Académie qui maniera ton mage. Dis-lui comment : <b>Fougueux</b>, <b>Prudent</b> ou <b>Retors</b>. En défense, tu ne perds jamais rien. Choisis ! »', attendre: 'a-style' }
        : { sel: '.arene-p .infos', qui: B, txt: '« Ton style de défense est choisi : c’est ainsi que l’Académie maniera ton mage quand on te défiera. En défense, tu ne perds jamais rien. Tu peux en changer dans Mage › Arène. »' },
      { sel: '.arene-p .infos', qui: B, txt: '« Cinq duels classés par jour. L’entrée se paie en <b>PO</b> ou en <b>Insignes</b>, selon ta tranche. Victoire ou défaite, tu repars avec des Insignes, jusqu’au plafond de la semaine. »' },
      { sel: '.a-liste', qui: B, txt: '« Tes adversaires. Celui que tu as battu aujourd’hui descend dans la liste ; celui qui t’a battu, tu le reprendras au bout d’une heure. Avant le duel, l’écran de défi compare vos deux mages, et pour 5 Insignes tu peux <b>espionner</b> son style. »' },
      { sel: null, qui: B, txt: '« Un duel, c’est <b>trois manches, deux gagnantes</b>. À ton tour : <b>Attaquer</b>, <b>Attaque spéciale</b> (avantage et un dé de plus, puis elle se recharge sur un 6), <b>Garde</b> (+3 DEF) ou ton <b>élixir</b>, un seul par duel. Les chiffres sont écrits sur chaque bouton. »' },
      { sel: null, qui: B, txt: '« Et surtout : <b>Observer</b>. Un tour sur deux, sans perdre ton action, tu lis son prochain coup dans un anneau qui se resserre. Touche la bonne parade dans la zone dorée : son coup est contré. Hésite ou trompe-toi trop souvent, et tu finiras par perdre ton tour. »' },
      { ecran: 'comptoir', sel: '[data-cong=arene]', qui: B, txt: '« Au Comptoir, l’onglet <b>Arène</b>, c’est mon Arsenal. Les <b>gravures</b>, rangs I à V, sont définitives et défendent aussi pour toi. Les <b>huiles</b> s’y ajoutent pendant trois duels, en attaque seulement. »' },
      { ecran: 'mage', sel: '[data-cs=arene]', qui: B, txt: '« Prépare un équipement rien que pour l’Arène : le curseur <b>Arène</b> de ton Mage. Ton style de défense s’affiche juste en dessous. »' },
      { ecran: 'defis', sel: null, qui: B, txt: '« À chaque fin de saison, ta ligue te vaut un trophée et un sceau sur ton Livret. Le reste, tu l’apprendras sur le sable. Va, et fais honneur à l’Académie ! »' }
    ], () => { tutoA = false; S.tutoArene = true; sauver(); defisSel = 'arene'; aller('defis'); });
  }
  function finTuto() { enTuto = null; attente = null; etapes = []; partie = null; M.FORCE.length = 0; S.tutoFait = true; sauver(); $('tuto').classList.remove('on'); aller('expedition'); }

  // =====================================================================
  // DÉMARRAGE : connexion (session Google partagée avec le Coffre), puis vraies données du joueur
  // =====================================================================
  function lireExt(r) {
    const st = r.state || {}; let ck = null;
    try { ck = r.clicker && r.clicker.json ? JSON.parse(r.clicker.json) : null; } catch (e) {}
    const sp = (ck && ck.sp) || {}; ext.rang = Math.max(1, sp.rank | 0 || 1); ext.ecole = ECOLES[sp.school] ? sp.school : null; ext.ecole2 = ECOLES[sp.school2] && sp.school2 !== sp.school ? sp.school2 : null;   // rang et écoles : ceux du Clicker
    ext.pseudo = st.pseudo || ext.pseudo || ''; ext.frCoffre = st.fragments || 0; ext.claimed = st.donjonsClaimed || 0; const js = DJ.jourCle(Date.now()); ext.sorts = ck && ((sp.tut && sp.tut.cast) || (ck.st && ck.st.cast)) ? { j: js, n: +((ck.sd && ck.sd[js]) || {}).cast || 0 } : null;   // sorts lancés AUJOURD'HUI au Grimoire (commandes) ; st.cast est une LISTE par sort, pas un nombre
    const inv = st.inventory || {};   // inventaire du Coffre (obj-NNNN, chromatique obj-NNNNc = même objet, ancien slug)
    ext.nb = {}; Object.keys(inv).filter(k => inv[k] > 0).forEach(k => { const m = /^(obj-\d{4})c?$/.exec(k), id = m ? m[1] : (typeof objetDeSlug === 'function' ? objetDeSlug(k) : null); if (id && byId[id]) ext.nb[id] = (ext.nb[id] || 0) + inv[k]; });
    ext.coll = Object.keys(ext.nb);
    const E = etat(), garde = new Set(ext.coll);   // un objet qui n'est plus possédé ne reste pas équipé
    SL.forEach(k => { if (E.eq[k] && !garde.has(E.eq[k])) delete E.eq[k]; }); E.besace = E.besace.filter(id => garde.has(id));
    // L'INVENTAIRE FAIT FOI (contrôle à chaque ouverture) : un objet ne se porte qu'une fois ; s'il reste plus de copies « en recharge » que de
    // copies possédées (recyclage au Coffre entre-temps), on garde les fins les plus TARDIVES (jamais de recharge effacée par un recyclage)
    const vu = new Set(); SL.forEach(k => { const id = E.eq[k]; if (id && vu.has(id)) delete E.eq[k]; else if (id) vu.add(id); }); E.besace = E.besace.filter(id => !vu.has(id) && vu.add(id));
    if (!enTuto && alleger(E)) setTimeout(() => DjCloud.modifie(), 0);
    Object.keys(E.cd).forEach(id => { const n = ext.nb[id] || 0; if (!n) delete E.cd[id]; else if (E.cd[id].length > n) E.cd[id] = E.cd[id].slice(0, n); });
  }
  // AFFICHAGE IMMÉDIAT : la dernière lecture (rang, école, objets possédés, fragments) est gardée sur l'appareil, par compte ;
  // la page s'affiche tout de suite avec elle, puis se met à jour discrètement quand Firebase répond (rien n'est écrit avant).
  const CLE_EXT = () => CHANNEL.lsk('coffre-donjons-ext');
  function garderExt(uid) { try { localStorage.setItem(CLE_EXT(), JSON.stringify({ uid, rang: ext.rang, ecole: ext.ecole, ecole2: ext.ecole2, nb: ext.nb, frCoffre: ext.frCoffre, claimed: ext.claimed, sorts: ext.sorts || null })); } catch (e) {} }
  function reprendreExt() {
    let c = null; try { c = JSON.parse(localStorage.getItem(CLE_EXT()) || 'null'); } catch (e) {}
    let l = null; try { l = JSON.parse(localStorage.getItem(CHANNEL.lsk('coffre-donjons')) || 'null'); } catch (e) {}
    if (!c || !c.uid || !l || l.uid !== c.uid) return false;   // jamais l'état d'un autre compte
    Object.assign(ext, { rang: c.rang || 1, ecole: c.ecole || null, ecole2: c.ecole2 || null, nb: c.nb || {}, frCoffre: c.frCoffre || 0, claimed: c.claimed || 0, sorts: c.sorts || null }); ext.coll = Object.keys(ext.nb);
    return true;
  }
  const synchro = on => { const el = $('synchro'); if (el) el.hidden = !on; };
  function horsLigne(titre, txt) {
    $('avant').hidden = false; $('partie').hidden = true;
    $('avant').innerHTML = '<article class="pane" style="text-align:center;padding:26px 18px"><h2 style="color:var(--or2)">' + titre + '</h2><p class="dim" style="margin:10px 0 16px;line-height:1.6">' + txt + '</p><a class="btn pri" href="../">Retour au Coffre</a></article>';
  }
  // =====================================================================
  // DÉFIS (2026-12-01, CONCEPTION_QUETES §34) — onglet à 3 portes : La Fosse · L'Antre · (⟡ Joutes ⟡) · L'Arène.
  // Phase 2 : L'ANTRE (Fléau de la semaine, commun) ; La Fosse et L'Arène restent scellées (« bientôt »).
  // Réservoir commun : antre/{lundi} (ptu_antre en PTU) = { degats, vac, parties }, lu au plus 1 fois par minute, incrémenté 1 fois par partie.
  // =====================================================================
  const DF = window.DjDefis;   // absent si la page est encore l'ancienne (mélange de versions) : l'onglet Défis ne s'affiche alors pas
  const ctxDefis = () => { const c = cal(); return { saison: c.saison || 1, chapitre: S.sem || c.chapitre || 1, fosseOuverte: !!window.DjFosse }; };
  const etatA = (doc, prec, now, ctx) => { const e = DF.etat(doc, prec, now, ctx); return mjVal('antreTombe') ? Object.assign({}, e, { pct: 1, tombe: true, txt: 'Terrassé ! (outil MJ)' }) : e; };
  const antre = { sem: '', doc: null, prec: 0, lu: 0, err: false };
  let defisSel = 'antre', antreLecture = false, envoiEnCours = false;
  const refAntre = k => window.doc(window.db, CHANNEL.col('antre'), k);
  async function lireAntre(force) {
    const now = Date.now(), k = DF.semaineCle(now); if (!window.db || !window.getDoc || antreLecture) return;
    if (!force && antre.sem === k && now - antre.lu < 60e3) return;
    antreLecture = true;
    try {
      const s = await window.getDoc(refAntre(k)); antre.doc = s.exists() ? s.data() : { degats: 0, vac: 0 };
      if (!DF.etat(null, 0, now, ctxDefis()).destin) { const p = await window.getDoc(refAntre(DF.semaineCle(DF.lundi(now) - 3 * 864e5))); antre.prec = p.exists() ? (p.data().degats || 0) : 0; }
      antre.err = false;
    } catch (e) { antre.err = true; console.warn('[defis] lecture de l’Antre', e && (e.code || e.message)); }
    antre.sem = k; antre.lu = Date.now(); antreLecture = false;
    if (ecran === 'defis') rDefis();
  }
  // dégâts d'une partie Quotidien / Île Maudite → part du joueur (plafond du jour) ; l'envoi suit (les dégâts non envoyés attendent la prochaine fois)
  function noterDefis(p) {
    if (!DF || !p || enTuto || !(p.d.mode === 'quotidien' || p.d.infini)) return;
    const n = DF.noterDegats(etat().defis, Date.now(), p.degatsInfliges); if (n) DJ.stat(etat(), 'antre.deg', n);
  }
  async function envoyerAntre() {
    const u = window.auth && auth.currentUser; if (!DF || envoiEnCours || !u || !DjCloud.pret() || !window.setDoc || !window.increment) return;
    const now = Date.now(), n = DF.aEnvoyer(etat().defis, now); if (!n) return;
    envoiEnCours = true;
    try {
      const e = etatA(antre.doc, antre.prec, now, ctxDefis()), c = { degats: window.increment(n), parties: window.increment(1) };
      if (e.vacille) c.vac = window.increment(n);   // « Le Fléau vacille » (dès la semaine 3, 6e et 7e jours) : les dégâts comptent double
      await window.setDoc(refAntre(DF.semaineCle(now)), c, { merge: true });
      DF.confirmer(etat().defis, now, n); sauver(); lireAntre(true);
    } catch (e) { console.warn('[defis] envoi vers l’Antre', e && (e.code || e.message)); }
    finally { envoiEnCours = false; }
  }
  const TEINTE_DEFI = { fosse: '#f5c08a', antre: '#f4a6a6', arene: '#c9b8f5' };   // traits teintés : la porte de l'Antre peut perdre sa couleur de façon visible
  const PORTES_DEFIS = { fosse: ['La Fosse', 'Menace du jour'], antre: ['L’Antre', 'Fléau de la semaine'], arene: ['L’Arène', 'Joutes de l’Académie'] };
  function rDefis() {
    const el = $('defis-corps'); if (!el || !DF) return; if (!charge) { el.innerHTML = ''; return; }
    lireAntre(); envoyerAntre();
    if (!fosse && !enTuto && !tutoA && lireCombat()) {   // un combat attend : on y retourne tout de suite (après la synchro)
      if (!DjCloud.pret()) { el.innerHTML = '<article class="pane" style="text-align:center;padding:26px 18px"><h2 style="color:var(--or2)">Reprise du combat…</h2><p class="dim">Votre équipe vous attend.</p></article>'; return; }
      if (reprendreCombat()) return; }
    const pane = defisSel === 'antre' ? paneAntre() : defisSel === 'fosse' && FO ? paneFosse() : defisSel === 'arene' && AR ? paneArene() : paneScelle(defisSel);   // AVANT les portes : la fin d'un combat met à jour l'étiquette de la Fosse
    // porte de l'Antre : elle perd sa couleur du haut vers le bas à mesure que le Fléau est blessé (voile « saturation », une seule transformation)
    const ea = etatA(antre.doc, antre.prec, Date.now(), ctxDefis()), pa = Math.floor(ea.pct * 100);
    const porte = k => '<button class="porte ciel-' + k + (defisSel === k ? ' on' : '') + (k === 'antre' && ea.tombe ? ' terrasse' : '') + '" data-defi="' + k + '">' + G.decor(k, TEINTE_DEFI[k])
      + (k === 'antre' ? '<i class="usure" style="transform:scaleY(' + ea.pct.toFixed(3) + ')"></i><i class="usure voile" style="transform:scaleY(' + ea.pct.toFixed(3) + ')"></i>' + (ea.tombe || !pa ? '' : '<i class="front" style="top:' + (ea.pct * 100).toFixed(1) + '%"></i>') + '<span class="vtag blesse">' + (ea.tombe ? 'terrassé' : pa + ' %') + '</span>' : k === 'fosse' && FO ? '<span class="vtag' + (fosseJour().essais >= FO.ENTREES ? ' fait">entraînement' : '">' + (FO.ENTREES - fosseJour().essais) + ' entrée' + (FO.ENTREES - fosseJour().essais > 1 ? 's' : '')) + '</span>' : k === 'arene' && AR ? '<span class="vtag">' + (AR.DUELS_JOUR - AR.journee(AE(), DJ.jourCle(Date.now())).n) + ' duels</span>' : '<span class="vtag scel">bientôt</span>')
      + '<b>' + PORTES_DEFIS[k][0] + '</b><span>' + PORTES_DEFIS[k][1] + '</span></button>';
    el.innerHTML = '<div class="portes defis">' + porte('fosse') + porte('antre') + '<div class="sep-joutes" aria-hidden="true"><i></i><span>⟡ Joutes ⟡</span><i></i></div>' + porte('arene') + '</div>'
      + pane;
    if (fosse && fosse.etape && fosse.etape.fini) { const t = el.querySelector('.dialogue-f .texte'), su = el.querySelector('.suite-f'); if (t && fosse.etape.pages) t.innerHTML = pageHtml(fosse.etape); if (su) su.hidden = vitesseF !== 'manuel'; }
  }
  function paneScelle(k) {
    const t = k === 'fosse' ? 'Chaque jour, une menace différente attend au fond de la Fosse. Vous y descendrez à trois : vous et deux mages engagés au Registre de la Tour (ou des étudiants soudoyés). Quatre niveaux, de Novice à Archimage.'
      : 'Les Joutes de l’Académie : affrontez le mage d’un autre joueur, piloté par l’Académie. Cote de duel, classement des cinq meilleurs.';
    return '<article class="pane defi-pane"><h2>' + PORTES_DEFIS[k][0] + ' <span class="dim sm">· ' + PORTES_DEFIS[k][1] + '</span></h2><p class="dim" style="line-height:1.6">' + t + '</p><p class="sm" style="color:var(--or2)">Les portes sont encore scellées : elles ouvriront bientôt.</p></article>';
  }
  // petites bulles colorées (même famille que les « tags » de l'Expédition), avec une icône au trait
  const bulle = (txt, cls, ic, col) => '<span class="tag ' + (cls || '') + '">' + (ic ? '<i class="ti">' + G.ICO[ic](col || 'currentColor') + '</i>' : '') + txt + '</span>';
  function paneAntre() {
    const now = Date.now(), ctx = ctxDefis(), e = etatA(antre.doc, antre.prec, now, ctx), F = e.fleau, c = DF.conditions(etat().defis, now, ctx), s = DF.sem(etat().defis, now);
    const pct = Math.floor(e.pct * 100), aujourd = s.dj[DJ.jourCle(now)] || 0, attente = Math.max(0, s.deg - s.env), j = n => Math.min(n, 7) + '/' + c.exige;
    let action = '';
    if (c.recu) action = '<p class="antre-recu">Butin de la semaine reçu. Un nouveau Fléau se lèvera mercredi.</p>';
    else if (e.tombe && c.participe) action = '<button class="cta" data-antre-recl>Réclamer le butin</button>';
    else if (e.tombe) action = '<p class="dim sm">Le Fléau est tombé sans vous cette fois : partez au Quotidien ou sur l’Île Maudite pour prendre part au prochain.</p>';
    const ill = !c.destin && !c.recu && (c.q < 7 || c.f < 7) ? DF.prixIllusion(etat().defis, now) : 0;
    // carte de récompense : icône, nom, condition (bulle verte si remplie, dorée sinon)
    const lot = (cls, ic, col, nom, cond, ok) => '<button type="button" class="lot ' + cls + (ok ? ' ok' : '') + '" data-lot="' + cls + '"><i class="li">' + ic(col) + '</i><b>' + nom + '</b>' + bulle(cond, ok ? 'ok' : 'or') + '<em class="lot-q">Comment l’obtenir ›</em></button>';
    return '<article class="pane defi-pane antre' + (e.tombe ? ' tombe' : '') + '">'
      + '<div class="antre-hero ciel-antre">' + G.decor('antre', '#f4a6a6') + '<div class="hero-voile"></div>'
      + '<div class="hero-haut"><span class="badge-boss">' + (e.tombe ? 'Terrassé' : 'Boss de la semaine') + '</span><span class="hero-jour">jour ' + e.jour + '/7</span></div>'
      + '<div class="hero-corps"><div class="fleau-portrait"><div class="halo"></div>' + sceauFleau(e.tombe ? '#94a3b8' : '#ef4444') + '<div class="fleau-gly">' + (G.FLEAU[F.id] || G.INCONNU)(e.tombe ? '#64748b' : '#ef4444') + '</div></div>'
      + '<div><b class="hero-nom">' + esc(F.nom) + '</b><span class="hero-lieu">' + esc(F.lieu) + '</span></div></div>'
      + '<div class="hero-pv"><b>' + pct + '<small>%</small></b><span>' + esc(e.txt) + '</span></div>'
      + '<div class="antre-barre' + (e.vacille ? ' vacille' : '') + '"><i style="transform:scaleX(' + e.pct.toFixed(3) + ')"></i></div></div>'
      + '<p class="hero-texte">' + esc(F.texte) + '</p>'
      + (e.tombe ? '' : '<div class="antre-aide"><p>« Inutile de le chercher ici, mage : le Fléau se terre hors de portée. Mais un lien de brume l’unit à ses créatures. <b>Chaque coup porté au Quotidien ou sur l’Île Maudite le blesse à distance</b>, et toute l’Académie frappe avec vous. »<small>Maîtresse Évelyne</small></p>'
        + '<div class="mpied"><button class="btn" data-vers="quotidien">Quotidien ›</button><button class="btn" data-vers="infini">Île Maudite ›</button></div></div>')
      + '<div class="infos">' + (e.vacille ? bulle('Il vacille : vos coups comptent double', 'ko') : '') + (e.destin ? bulle('Lancement : ' + c.exige + ' jours sur 7 suffisent', 'vio') : bulle('Chaque jour compte', 'vio')) + bulle('Toute l’Académie frappe', '') + (antre.err ? bulle('réservoir injoignable : coups gardés', 'ko') : '') + '</div>'
      + '<div class="antre-stats"><div><b>' + s.deg + '</b><small>vos coups</small></div><div><b>' + aujourd + '</b><small>aujourd’hui / ' + DF.ANTRE.plafondJour + '</small></div><div><b>' + Math.min(c.f, 7) + '</b><small>jours de Fosse</small></div><div><b>' + Math.min(c.q, 7) + '</b><small>Quotidiens</small></div></div>'
      + (attente ? '<p class="dim sm" style="margin:-4px 0 8px;text-align:center">' + attente + ' coups en route vers l’Antre</p>' : '')
      + '<div class="lbl-m">Butin si le Fléau tombe</div><div class="lots">'
      + lot('relique', G.SLOT.amulette, RC.L, 'Relique légendaire', j(c.f) + ' j. ' + (ctx.fosseOuverte ? 'de Fosse' : 'de Quotidien'), c.legendaire)
      + lot('cles', G.ICO.cle, OR, c.cles === 3 || c.exige === 7 ? '3 clés' : '2 clés <small>(3 à 7/7)</small>', j(c.q) + ' Quotidiens', c.cles > 0)
      + lot('frag', G.ICO.fragment, '#22d3ee', DF.ANTRE.frParticipation + ' fragments', 'avoir participé', c.participe)
      + lot('po', G.ICO.po, OR, (c.po || DF.ANTRE.poMin) + ' PO', 'selon vos coups', c.po > 0) + '</div>'
      + action
      + (ill ? '<button class="btn" data-antre-ill style="margin-top:8px;width:100%">Soudoyer un étudiant illusionniste · ' + ill + ' PO<small style="display:block;color:var(--dim)">il se fait passer pour vous un jour manqué (' + (2 - s.ill) + ' restant' + (2 - s.ill > 1 ? 's' : '') + ')</small></button>' : '')
      + '</article>';
  }
  // depuis l'Antre : emmène le joueur là où l'on gagne cette récompense
  function versAntre(k) {
    fermer();
    if (k === 'fosse') { defisSel = 'fosse'; rDefis(); } else { S.mode = k; sauver(); aller('expedition'); }
    window.scrollTo(0, 0);
  }
  // une récompense de l'Antre touchée : ce qu'elle demande, où l'on en est, et le bouton qui y mène
  function infoLot(k) {
    const now = Date.now(), ctx = ctxDefis(), c = DF.conditions(etat().defis, now, ctx), s = DF.sem(etat().defis, now), e = etatA(antre.doc, antre.prec, now, ctx), A = DF.ANTRE, j = DJ.jourCle(now);
    const fo = ctx.fosseOuverte, faitQ = s.q.includes(j), faitF = fo ? s.f.includes(j) : faitQ, auj = s.dj[j] || 0;
    const ill = c.destin ? '' : ' Un jour manqué ? L’étudiant illusionniste peut en couvrir ' + A.illusion.length + ' par semaine, contre des PO.';
    const T = {
      relique: ['Relique légendaire', 'Un objet légendaire, déposé dans votre inventaire du Coffre.',
        fo ? 'Descendez dans la <b>Fosse</b> ' + c.exige + ' jours différents de la semaine. Une entrée payante par jour suffit, même en cas de défaite ; l’entraînement gratuit ne compte pas.' + ill
           : 'Partez au <b>Quotidien</b> ' + c.exige + ' jours différents de la semaine.' + ill,
        Math.min(c.f, 7) + ' jour' + (c.f > 1 ? 's' : '') + ' sur ' + c.exige, c.legendaire, faitF ? 'Le jour d’aujourd’hui est déjà compté.' : 'Aujourd’hui n’est pas encore compté.', [fo ? 'fosse' : 'quotidien']],
      cles: [c.exige === 7 ? '3 clés' : '2 ou 3 clés', 'Des clés pour ouvrir vos coffres, versées en fragments.',
        'Partez au <b>Quotidien</b> chaque jour : ' + (c.exige === 7 ? '7 jours donnent 3 clés.' : c.exige + ' jours donnent 2 clés, 7 jours en donnent 3.') + ' Une sortie compte, gagnée ou perdue.' + ill,
        Math.min(c.q, 7) + ' Quotidien' + (c.q > 1 ? 's' : '') + ' sur ' + (c.cles ? 7 : c.exige), c.cles > 0, faitQ ? 'Le Quotidien d’aujourd’hui est déjà compté.' : 'Le Quotidien d’aujourd’hui vous attend.', ['quotidien']],
      frag: [A.frParticipation + ' fragments', 'Le remerciement de l’Académie à tous ceux qui ont pris part au combat.',
        'Partez <b>au moins une fois</b> dans la semaine au Quotidien ou sur l’Île Maudite, et portez-y des coups.', c.participe ? 'Vous avez participé' : 'Pas encore participé', c.participe, '', faitQ ? ['infini'] : ['quotidien', 'infini']],
      po: ['Pièces d’or', 'Votre prime, à la mesure des coups que vous portez.',
        'Frappez les créatures du <b>Quotidien</b> et de l’<b>Île Maudite</b> : ' + Math.round(1 / A.poParDegat) + ' dégâts rapportent 1 PO (de ' + A.poMin + ' à ' + A.poMax + ' PO par semaine). L’Île permet de frapper bien plus longtemps.',
        s.deg + ' dégât' + (s.deg > 1 ? 's' : '') + ', soit ' + c.po + ' PO', c.po > 0, 'Aujourd’hui : ' + auj + ' dégât' + (auj > 1 ? 's comptés' : ' compté') + ' sur ' + A.plafondJour + ' au maximum.', faitQ ? ['infini'] : ['quotidien', 'infini']]
    }[k]; if (!T) return;
    const NOM = { fosse: 'Aller à la Fosse', quotidien: 'Aller au Quotidien', infini: 'Aller sur l’Île Maudite' }, dest = e.tombe ? [] : T[6];
    const etatB = c.recu ? 'Butin de cette semaine déjà reçu. Un nouveau Fléau se lèvera mercredi.' : e.tombe ? (c.participe ? 'Le Fléau est tombé : réclamez votre butin sous les récompenses.' : 'Le Fléau est tombé : la chasse reprendra mercredi.') : 'Le butin se réclame ici, dans l’Antre, dès que le Fléau est terrassé et avant mercredi.';
    ouvrir(T[0], '<p class="lot-i">' + T[1] + '</p><span class="lbl-m">Que faire ?</span><p class="lot-p">' + T[2] + '</p>'
      + '<div class="lot-e' + (T[4] ? ' ok' : '') + '"><b>' + T[3] + '</b>' + (T[5] && !e.tombe ? '<small>' + T[5] + '</small>' : '') + '</div><p class="dim sm" style="line-height:1.5">' + etatB + '</p>'
      + '<div class="mpied">' + (dest.length ? dest.map((d, i) => '<button class="btn' + (i === dest.length - 1 ? ' pri' : '') + '" data-vers="' + d + '">' + NOM[d] + '</button>').join('') : '<button class="btn pri" data-fermer>Compris</button>') + '</div>',
      { click: ev => { const b = ev.target.closest('[data-vers]'); if (b) versAntre(b.dataset.vers); } });
  }
  // sceau runique du Fléau (anneau gravé qui tourne lentement autour de la créature ; arrêté en Mode optimisé / mouvement réduit)
  const sceauFleau = c => '<svg class="sceau-fl" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="sc-rond" d="M50 50 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0"/>'
    + '<radialGradient id="sc-g"><stop offset=".55" stop-color="' + c + '" stop-opacity="0"/><stop offset="1" stop-color="' + c + '" stop-opacity=".16"/></radialGradient></defs>'
    + '<circle cx="50" cy="50" r="47" fill="url(#sc-g)" stroke="' + c + '" stroke-opacity=".5" stroke-width=".8"/><circle cx="50" cy="50" r="34" fill="none" stroke="' + c + '" stroke-opacity=".3" stroke-width=".6" stroke-dasharray="1 3"/>'
    + '<g class="sc-tour"><text font-size="7.4" font-family="serif" fill="' + c + '" fill-opacity=".7" letter-spacing="2.2"><textPath href="#sc-rond">ᚠᛚᛖᚨᚢ · ᛞᛖ · ᛚᚨ · ᛋᛖᛗᚨᛁᚾᛖ · ᚠᛚᛖᚨᚢ · ᛞᛖ · ᛚᚨ ·</textPath></text></g>'
    + [0, 90, 180, 270].map(a => '<path d="M50 1.5 l2 4 -2 2.6 -2 -2.6 z" fill="' + c + '" fill-opacity=".8" transform="rotate(' + a + ' 50 50)"/>').join('') + '</svg>';
  // =====================================================================
  // LA FOSSE (Défis, phase 3a) — boss du jour en équipe de 3 : vous + 2 alliés (étudiants soudoyés ; le Registre de la Tour viendra en 3b).
  // Entrée payée = Égide (aucune recharge d'objet). 3 entrées par jour (tous niveaux), gains dégressifs, puis entraînement gratuit sans récompense. Combat : fosse.js (DjFosse).
  // =====================================================================
  const FO = window.DjFosse;
  let fosseNiv = 0, fosseAllies = [{ pnj: 0 }, { pnj: 1 }], fosse = null;   // allié = { pnj: k } (étudiant soudoyé) ou { fp } (mage d'un joueur, Registre)   // fosse = { c: Combat, n, prix, sous } pendant le combat (gardé sur l'appareil, voir garderCombat ; avant le 2026-12-16 : quitter = défaite)
  // entrée possible ? (testeurs du PTU : sans limite par jour, mais la Puissance minimale et le prix restent)
  const entreeF = (jour, n, p) => { const e = FO.entree(etat().defis, jour, n, p); return e.entrainement && mjVal('sansLimite') ? Object.assign({}, e, { entrainement: false, prix: FO.NIVEAUX[n].prix, rang: 0, test: true }) : e; };   // (2026-12-02 : plus d'entrées illimitées pour les testeurs, demande de l'utilisateur)
  const fosseJour = () => FO.journee(etat().defis, DJ.jourCle(Date.now()));
  const portraitBoss = (id, col) => { const c = FO.creature(id); return (G.FLEAU[id] || G.FAM[c && c.famille] || G.INCONNU)(col); };
  function paneFosse() {
    if (fosse) return combatFosse();
    if ((etat().cat || 'donjon') !== 'fosse') changerCat('fosse');
    majMaFiche(false);
    const jour = DJ.jourCle(Date.now()), dj = FO.duJour(jour, ctxDefis().chapitre), c = FO.creature(dj.id), f = fiche(), p = FO.puissance(f), F = fosseJour();
    const N = FO.NIVEAUX[fosseNiv], e = entreeF(jour, fosseNiv, p), allies = fosseAllies.map(a => allieMembre(a, fosseNiv)), cout = e.ok && !e.entrainement ? e.prix + coutPnj(fosseNiv) : 0;
    const niv = FO.NIVEAUX.map((x, n) => '<button class="niv' + (n === fosseNiv ? ' on' : '') + (n > fosseMaxF() + 1 ? ' bloque' : '') + '" data-fniv="' + n + '"><b>' + x.nom + '</b><small>' + (n > fosseMaxF() + 1 ? 'vaincre ' + FO.NIVEAUX[n - 1].nom : x.prix + ' PO · conseillé ' + x.conseil) + '</small></button>').join('');
    const T = etat().defis.trophees || {}, troph = Object.keys(T).filter(k => T[k] >= 0);
    return '<article class="pane defi-pane fosse">'
      + '<div class="fleau"><div class="fleau-portrait"><div class="halo"></div>' + sceauFleau('#f97316') + '<div class="fleau-gly">' + portraitBoss(dj.id, '#f97316') + '</div></div>'
      + '<div class="fleau-txt"><span class="dim sm">Menace du jour · La Fosse</span><b class="or">' + esc(c.nom) + '</b><p>' + esc(c.description) + '</p></div></div>'
      + '<div class="strat"><span class="lbl-m" style="margin:0 0 4px">Stratégie du jour</span><span class="tag">Phase 2 · ' + FO.MECA[dj.meca[1]].nom + '</span><span class="tag">Phase 3 · ' + FO.MECA[dj.meca[2]].nom + '</span>'
      + (c.faiblesses && c.faiblesses.length ? '<span class="tag vio">faible : ' + c.faiblesses.map(T_).join(', ') + '</span>' : '') + '</div>'
      + '<span class="lbl-m">Niveau</span><div class="niveaux">' + niv + '</div>'
      + '<div class="puiss"><span>Votre Puissance</span><b class="' + (FO.ecart(fosseNiv, p) ? 'or' : p >= N.conseil ? 'ok' : p >= N.conseil - 8 ? 'or' : 'ko') + '">' + p + '</b><small>conseillé ' + N.conseil + ' · Voile : alliés plafonnés à ' + (N.plafond > 90 ? '—' : N.plafond) + (FO.ecart(fosseNiv, p) ? ' · <span style="color:var(--or2)">écart : vos compagnons mages ne seront ni payés ni notés</span>' : '') + '</small><button class="btn mini" data-f-mage>Équiper mon mage ›</button></div>'
      + '<span class="lbl-m">Votre équipe</span><div class="equipe">' + membreHtml({ nom: 'Vous', f, joueur: true }, p)
      + allies.map((a, i) => membreHtml(a, FO.puissance(a.f), i)).join('') + '</div>'
      + '<p class="dim sm" style="margin:6px 0 10px">Recrutez le mage d’un autre joueur (gratuit) ou un étudiant de l’Académie (' + FO.prixPnj(fosseNiv) + ' PO, payés à l’entrée du combat).</p>'
      + monRegistreHtml(e)
      + '<div class="entrees-f"><span>Entrées du jour</span><div class="pips-e">' + Array.from({ length: FO.ENTREES }, (_, k) => '<i class="' + (k < Math.min(FO.ENTREES, F.essais) ? 'use' : '') + '"></i>').join('') + '</div><b>' + (e.entrainement ? 'aucune' : (FO.ENTREES - Math.min(FO.ENTREES, F.essais)) + ' / ' + FO.ENTREES) + '</b><small>' + (e.entrainement ? 'il ne reste que l’entraînement (illusion)' : '3 par jour, tous niveaux confondus · une défaite compte') + '</small></div>'
      + '<button class="cta" data-f-entrer' + (e.ok && !f.erreurs.length && etat().po >= cout && !horsNiveau() && (e.entrainement || RG && RG.inscrit(reg.ma, semF())) ? '' : ' disabled') + '>' + (e.entrainement ? '(Illusion) Entraînement infini · pas de gain' : e.ok ? 'Entrer · ' + cout + ' PO' : 'Fosse fermée') + '</button>'
      + '<p class="erreur">' + esc(!e.ok ? e.raison : horsNiveau() ? horsNiveau() : f.erreurs.length ? 'Fiche invalide : ' + f.erreurs[0] : etat().po < cout ? 'Il vous manque ' + (cout - etat().po) + ' PO.' : '') + '</p>'
      + (() => {   // gains : barrés à l'entraînement ; « +1 jour pour l'Antre » seulement à la 1re entrée du jour
        const tr = !!e.entrainement, rg = tr ? 0 : e.rang || 0, g = FO.gainPO(fosseNiv, coutPnj(fosseNiv), rg), fr = FO.gainFr(fosseNiv, rg), x = c => c + (tr ? ' raye' : '');
        return '<span class="lbl-m">Si vous gagnez</span><div class="infos">' + bulle('+' + g[0] + ' à ' + g[1] + ' PO', x('or'), 'po', OR) + (fr || tr ? bulle('+' + (fr || FO.gainFr(fosseNiv, 0)) + ' fragment' + ((fr || FO.gainFr(fosseNiv, 0)) > 1 ? 's' : ''), x('cy'), 'fragment', '#22d3ee') : '')
          + (fosseNiv === 3 ? bulle('trophée assuré (1re victoire de la semaine)', x('vio')) : fosseNiv === 2 ? bulle('parfois un trophée', x('vio')) : '') + bulle('+1 jour pour la relique de l’Antre', 'ko' + (tr || rg > 0 ? ' raye' : '')) + '</div>'
          + '<div class="infos">' + bulle(tr ? 'Égide offerte (illusion)' : 'Égide : votre équipement ne part pas en recharge', 'vio') + (rg > 0 && !tr ? bulle('gains réduits (entrée ' + (rg + 1) + ')', 'ko') : '') + '</div>';
      })()
      + (troph.length ? '<span class="lbl-m">Trophées</span><div class="trophees">' + troph.map(k => tropheeHtml(k, T[k])).join('') + '</div>' : '')
      + '</article>';
  }
  const ACCENTS = { lumiere: 'lumière', controle: 'contrôle', detection: 'détection', elementaire: 'élémentaire', electricite: 'électricité', telepathie: 'télépathie' };
  const T_ = t => ACCENTS[t] || String(t).replace(/_/g, ' ');
  function membreHtml(m, p, i) {
    const fp = m.fp, note = fp ? RG.moyenne(fp.notes) : null;
    return '<div class="membre' + (m.joueur ? ' moi' : '') + (fp ? ' pj' : '') + '"' + (fp ? ' data-livret="' + i + '"' : '') + '><b>' + (fp && m.demot ? chandelle() + ' ' : '') + esc(m.nom) + (fp ? ' <span class="pj-tag">mage</span>' : m.pnj ? ' <span class="pnj-tag">étudiant</span>' : '') + '</b>'
      + '<small>Puissance ' + p + (m.trait ? ' · trait « ' + T_(m.trait) + ' »' : '') + (note ? ' · ★ ' + note.toFixed(1).replace('.', ',') + ' · ' + votesTxt(fp.notes) : '') + (fp && RG.ecart(fp) ? ' · ⚠' : '') + (m.demot ? ' · démotivé (−15 %)' : '') + '</small>'
      + (i != null ? '<button class="recruter" data-f-reg="' + i + '"><i>' + G.ICO.defi(OR) + '</i>Recruter un compagnon</button>' : '') + '</div>';
  }
  // trophée : sceau unique (rune du chapitre + rune de la saison), couleur du chapitre, liseré selon le niveau vaincu (bronze, argent, or, irisé)
  function tropheeHtml(id, n) {
    const c = FO.creature(id), sem = (c && c.sem) || 1, col = coulChap(SAISONS[0].h, sem), lis = ['#cd7f32', '#cbd5e1', '#e8b04a', 'url(#tr-iris)'][n];
    return '<div class="trophee" title="' + esc((c ? c.nom : id) + ' · ' + FO.NIVEAUX[n].nom) + '"><svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="tr-iris" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset=".5" stop-color="#22d3ee"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs>'
      + '<path d="M24 3 L42 12 V28 Q42 40 24 46 Q6 40 6 28 V12 Z" fill="rgba(10,14,26,.92)" stroke="' + lis + '" stroke-width="2"/><path d="M24 8 L37 15 V27 Q37 36 24 41 Q11 36 11 27 V15 Z" fill="none" stroke="' + col + '" stroke-opacity=".6" stroke-width="1"/>'
      + '<text x="17" y="30" text-anchor="middle" font-size="11" font-family="serif" fill="' + col + '">' + 'ᚠᚢᚦᚨ'[(sem - 1) % 4] + '</text><text x="31" y="30" text-anchor="middle" font-size="11" font-family="serif" fill="' + col + '" fill-opacity=".75">ᛋ</text></svg><small>' + esc(c ? c.nom.replace(/^(Le |La |L’)/, '') : id) + '</small></div>';
  }
  function entrerFosse() {
    const jour = DJ.jourCle(Date.now()), f = fiche(), p = FO.puissance(f), e = entreeF(jour, fosseNiv, p); if (!e.ok || f.erreurs.length || horsNiveau()) return;
    if (e.avert && !entrerFosse.ok) { const N0 = FO.NIVEAUX[fosseNiv];
      ouvrir('Attention', '<p style="line-height:1.6">Votre Puissance (<b>' + p + '</b>) est bien en dessous de celle conseillée pour le niveau ' + N0.nom + ' (<b>' + N0.conseil + '</b>). Un équipement changé ou mal équilibré peut coûter cher au fond de la Fosse.</p><div class="mpied"><button class="btn" data-fermer>Annuler</button><button class="btn pri" data-quand-meme>J’y vais quand même</button></div>',
        { click: ev => { if (ev.target.closest('[data-quand-meme]')) { entrerFosse.ok = true; entrerFosse(); entrerFosse.ok = false; } } }); return; }
    if (!e.entrainement && !(RG && RG.inscrit(reg.ma, semF()))) { inscrire(); return; }
    const cout = e.entrainement ? 0 : e.prix + coutPnj(fosseNiv); if (etat().po < cout) return;
    const dj = FO.duJour(jour, ctxDefis().chapitre), cb = FO.creature(dj.id), N = FO.NIVEAUX[fosseNiv];
    ouvrir('Entrer dans la Fosse', '<div class="f-recap"><div class="fleau-portrait petit"><div class="halo"></div><div class="fleau-gly">' + portraitBoss(dj.id, '#f97316') + '</div></div><div><b>' + esc(cb.nom) + '</b><div class="infos" style="margin:4px 0 0">' + bulle(N.nom, 'or') + bulle('Phase 2 · ' + FO.MECA[dj.meca[1]].nom, '') + bulle('Phase 3 · ' + FO.MECA[dj.meca[2]].nom, '') + '</div></div></div>'
      + (fosseNiv === 0 ? '<ol class="etapes"><li><b>Chacun joue à son tour</b>, dans l’ordre d’initiative affiché sous la scène.</li><li><b>Vous ne jouez que votre mage</b> : attaquer, protéger, soigner ou attaque spéciale. En Novice, un <em>conseil</em> vous guide.</li><li><b>Vos alliés jouent seuls</b>, mais vous pouvez leur donner un <b>ordre</b> à chaque tour. Le boss change de phase à 66 % puis à 33 % de ses PV.</li></ol>' : '')
      + '<div class="infos">' + (e.entrainement ? bulle('Entraînement : une illusion de l’Académie, gratuite et sans récompense', 'vio') : bulle('Égide ' + e.prix + ' PO', 'vio', 'po', '#c4b5fd') + (coutPnj(fosseNiv) ? bulle('étudiants ' + coutPnj(fosseNiv) + ' PO', '', 'po', '#cbd5e1') : '') + (fosseAllies.some(a => a.fp) ? bulle('mages engagés : gratuit', 'ok') : '') + bulle('entrée ' + (e.rang + 1) + ' / ' + FO.ENTREES, e.rang ? 'ko' : '')) + (FO.ecart(fosseNiv, p) && fosseAllies.some(a => a.fp) && !e.entrainement ? bulle('écart : vos compagnons mages ne seront ni payés ni notés', 'ko') : '') + (e.test ? bulle('test illimité (PTU)', 'cy') : '') + '</div>'
      + '<p class="dim sm">Un combat commencé se termine : si la page se ferme, vous le reprendrez là où il en était, sur cet appareil.</p><div class="mpied"><button class="btn" data-fermer>Annuler</button><button class="btn pri" data-oui>' + (e.entrainement ? 'S’entraîner' : 'Entrer · ' + cout + ' PO') + '</button></div>',
      { click: ev => { if (!ev.target.closest('[data-oui]')) return; fermer(); if (lireCombat()) { rDefis(); return; }
      etat().po -= cout; FO.entrer(etat().defis, jour, fosseNiv, e.entrainement); if (!e.entrainement) { DF.noterJour(etat().defis, Date.now(), 'fosse'); DJ.stat(etat(), 'fosse.entree.' + FO.NIVEAUX[fosseNiv].k); DJ.stat(etat(), 'achat.fosse', cout); } else DJ.stat(etat(), 'fosse.entrainement'); sauver();
      const allies = fosseAllies.map(a => allieMembre(a, fosseNiv));
      const ecartF = FO.ecart(fosseNiv, p);
      if (!e.entrainement && RG) { fosseAllies.filter(a => a.fp).forEach(a => RG.engager(a.fp.uid, monUid(), jour, fosseNiv, semF(), ecartF).catch(er => console.warn('[registre] engager', er && (er.code || er.message))));
        if (reg.ma) { reg.ma.meneur = (reg.ma.meneur || 0) + 1; majMaFiche(true); } }
      fosse = { c: new FO.Combat(FO.bossDe(dj.id, fosseNiv, dj.meca), [{ nom: (ext.pseudo || 'Mage') + ' (vous)', f, joueur: true, app: apPub() }].concat(allies), null, e.entrainement ? { fiole: 1, offerte: true } : { fiole: fioleEmportee((lirePartie() || {}).p) }), n: fosseNiv, jour, sous: null, file: [], ev: null, novice: fosseNiv === 0, entrainement: !!e.entrainement, rang: e.rang || 0, pnjCout: coutPnj(fosseNiv), notes: {}, ecart: FO.ecart(fosseNiv, p) };
      Son.coup(); window.scrollTo(0, 0); Musique.piste('fosse'); Musique.tempo(1); Musique.jouer(); fileFosse(fosse.c.demarrer()); } });
  }
  // ---- COMBAT (v2, tour par tour) : scène « visual novel » qui change de couleur à chaque phase, ordre d'initiative, cartes d'équipe qui
  // s'illuminent quand elles agissent et tremblent / rougissent quand elles sont touchées, dés animés pour VOS jets, ordres aux alliés.
  // Les évènements du moteur sont joués un par un (file) ; toucher la scène accélère.
  const COUP_F = { frappe: 'Frappe', charge: 'Charge ×2', balayage: 'Balayage', souffle: 'Souffle' };
  const PH_TEINTE = { 1: '#f5c08a', 2: '#fb923c', 3: '#f87171' };
  const ACT_F = { attaquer: ['Attaquer', 'frapper le boss'], proteger: ['Protéger', 'prendre le coup d’un allié'], soigner: ['Soigner', 'objet de soin ou fiole'], special: ['Attaque spéciale', 'avantage + 1 dé'] };
  // ---- RYTHME « visual novel » : les évènements du moteur sont regroupés en BULLES (une par tour de personnage) ; le texte s'écrit ;
  // 1er toucher = tout le texte d'un coup ; 2e toucher = bulle suivante. Mode Manuel ou Auto ×1 / ×2 / ×5 (bouton qui cycle, mémorisé).
  // Le joueur joue toujours ses tours lui-même : seul le défilement accélère. En ×5, les animations lourdes sont coupées.
  let vitesseF = lireVit('fosse-vitesse');
  // ----- COMBAT EN COURS (Fosse ou Arène) gardé sur l'appareil, comme l'expédition : { uid, id, n, arene, jour, f (fosse sans le moteur), c (photo du moteur) } -----
  // Écrit à CHAQUE bulle, avant de la montrer : le moteur a déjà tout tiré, recharger ne rejoue donc aucun jet et n'évite aucune défaite.
  // Gardé jusqu'à « Sortir » (les notes aux compagnons restent possibles) ; verse = gains déjà versés, jamais deux fois.
  const CLE_COMBAT = () => CHANNEL.lsk('coffre-donjons-combat');
  const lireCombat = () => { try { const x = JSON.parse(localStorage.getItem(CLE_COMBAT()) || 'null'); return x && x.uid && x.uid === DjCloud.uid() ? x : null; } catch (e) { return null; } };
  const oublierCombat = () => { try { localStorage.removeItem(CLE_COMBAT()); } catch (e) {} majNav(); };
  function garderCombat() {
    const F = fosse; if (!F || !DjCloud.uid()) return; F.id = F.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7); F.uid = F.uid || DjCloud.uid();
    const f = Object.assign({}, F, { c: undefined, obs: undefined, etape: undefined, tAuto: undefined, sous: null, garde: undefined, reprise: undefined, observait: !!F.obs });
    try { localStorage.setItem(CLE_COMBAT(), JSON.stringify({ uid: F.uid, id: F.id, n: (F.n_ || 0) + 1, f, c: M.photo(F.c) })); F.n_ = (F.n_ || 0) + 1; F.garde = true; }
    catch (e) { F.garde = false; oublierCombat(); }
  }
  // un combat fini après minuit compte pour le jour où il se termine (sinon les entrées du jour repartiraient à zéro) ; jourReg = jour d'entrée (Registre)
  function jourCombat() { const j = DJ.jourCle(Date.now()); if (fosse.jour !== j) { fosse.jourReg = fosse.jourReg || fosse.jour; fosse.jour = j; } }
  function reprendreCombat() {
    const x = lireCombat(); if (!x || !DjCloud.pret()) return false;
    try {
      if (x.f.verse && (x.f.jourReg || x.f.jour) !== DJ.jourCle(Date.now())) { oublierCombat(); return false; }   // déjà payé, écran de fin d'un autre jour
      const C = M.rendre(x.c, x.f.arene ? AR.Duel : FO.Combat); if (!Array.isArray(x.f.file) || !(C.eq || C.j)) throw new Error('photo illisible'); if (C.eq) C.convertir();
      fosse = Object.assign({}, x.f, { c: C, n_: x.n, garde: true, sous: null, obs: null, reprise: true, jingle: !!x.f.verse }); jourCombat();
      if (fosse.observait) { C.lu = true; fosse.observait = false; }   // rechargé pendant « Observer » : observation passée, ni bonus ni pénalité
      defisSel = fosse.arene ? 'arene' : 'fosse'; etapeSuivante(); toastCmd('Combat repris là où vous en étiez'); return true;
    } catch (e) { console.warn('[donjons] reprise combat', e); fosse = null; oublierCombat(); toastCmd('Le combat en cours n’a pas pu être repris'); return false; }
  }
  // cette page a-t-elle bien la dernière version du combat ? (jeu ouvert deux fois : seule la plus récente continue)
  function combatAJour() {
    if (!fosse || !fosse.garde) return true; const x = lireCombat(); if (x && x.id === fosse.id && x.n === fosse.n_) return true;
    clearTimeout(fosse.tAuto); if (fosse.obs) clearTimeout(fosse.obs.tm); cancelTexte(); Musique.arreter(); fosse = null; if (!x) toastCmd('Ce combat a été terminé dans une autre fenêtre'); rDefis(); majNav(); return false;
  }
  const SEP = { tour: 1, round: 1, 'a-vous': 1, phase: 1, init: 1, fin: 1 };
  function fileFosse(evts) { if (!evts) return; fosse.file = fosse.file.concat(evts); if (!fosse.etape) etapeSuivante(); }
  function etapeSuivante() {
    if (!fosse) return; clearTimeout(fosse.tAuto); cancelTexte(); if (!combatAJour()) return; fosse.etape = null; garderCombat(); majNav();
    let ev = fosse.file.shift();
    while (ev && ev.t === 'round') { fosse.round = ev.n; ev = fosse.file.shift(); }
    if (!ev || ev.t === 'a-vous') { fosse.etape = null; rDefis(); if (fosse.c.fin) finCombatSon(); return; }
    const E = { evs: [ev], qui: ev.t === 'tour' ? ev.qui : ev.t === 'ordre' ? 0 : ev.t === 'annonce' ? 'B' : ev.src != null ? ev.src : null, type: ev.t === 'init' ? 'init' : ev.t === 'phase' ? 'phase' : ev.t === 'fin' ? 'fin' : 'bulle' };
    if (E.type === 'bulle') while (fosse.file.length && !SEP[fosse.file[0].t]) E.evs.push(fosse.file.shift());
    E.lignes = E.evs.map(e => e.txt).filter(Boolean);
    if (E.type === 'bulle' && !E.lignes.length) { etapeSuivante(); return; }   // tour sans rien à dire (ex. début de tour d'un allié)
    fosse.etape = E; if (E.type === 'phase') Musique.tempo(E.evs[0].n);
    // vos dés d'abord (d20 d'attaque, d6 de recharge, d20 d'initiative), puis la bulle
    const moi = E.evs.find(e => (e.t === 'att' && e.src === 0 && !e.riposte) || (e.t === 'd6' && e.src === 0)), ji = E.type === 'init' ? E.evs[0].jets.find(j => j.k === 0) : null;
    const montrer = () => { rDefis(); taperTexte(); if (vitesseF !== 'x5' && !fosse.arene) { const rl = E.evs.find(e => e.t === 'releve'); if (rl) banReleve(document.querySelector('.fosse-vn .scene-fond'), rl.id, rl.v); if (E.evs.some(e => e.t === 'soin' && e.rage)) traitSang(document.querySelector('.fosse-cr'), document.querySelector('.carte-f.moi')); } };
    if (vitesseF === 'x5') { montrer(); return; }
    if (ji) { rDefis(); lancerDe({ des: [ji.d], n: ji.d, mode: '', crit: null, cl: 'ok', verdict: 'Initiative : ' + ji.d + (ji.bonus ? ' + ' + ji.bonus : '') + ' = ' + ji.total }, montrer); return; }
    if (moi && moi.t === 'att') { lancerDe({ des: moi.des, n: moi.d, mode: moi.mode, crit: moi.d === 20 ? 'ok' : moi.d === 1 ? 'ko' : null, cl: moi.touche ? 'ok' : 'ko', verdict: (moi.touche ? (moi.crit ? 'Critique ! ' : 'Touché ! ') + '−' + moi.deg + ' PV' : 'Raté') + ' · ' + moi.d + ' + ' + moi.atq + ' = ' + moi.total + ' contre DEF ' + moi.def }, montrer); return; }
    if (moi && moi.t === 'd6') { lancerD6(moi.d, montrer); return; }
    montrer();
  }
  // texte qui s'écrit (comme l'Expédition), dans une bulle de HAUTEUR FIXE (3 lignes) : un texte plus long est découpé en pages
  // (jamais au milieu d'un mot, « … » en fin de page) ; « toucher pour continuer » affiche la page suivante.
  // Mise en forme : « −12 PV » / « +5 PV » en gras, les précisions entre parenthèses (avantage…) en italique.
  let tapeRaf = 0;
  function cancelTexte() { cancelAnimationFrame(tapeRaf); }
  const MOTS_RE = /(\([^)]*\))|([−+]\d+ PV)/g;
  function jetons(txt) {   // → [{ t: 'mot ', c: '' | 'b' | 'i' }] (chaque mot garde son espace / retour à la ligne)
    const out = []; let k = 0, m; const pousse = (t, c) => (t.match(/[^ \n]*[ \n]?/g) || []).forEach(w => w && out.push({ t: w, c }));
    MOTS_RE.lastIndex = 0; while ((m = MOTS_RE.exec(txt))) { pousse(txt.slice(k, m.index), ''); pousse(m[0], m[1] ? 'i' : 'b'); k = m.index + m[0].length; }
    pousse(txt.slice(k), ''); return out;
  }
  function htmlJetons(js, n) {   // les n premiers caractères, mis en forme
    let h = '', reste = n == null ? 1e9 : n;
    for (const j of js) { if (reste <= 0) break; const t = j.t.slice(0, reste); reste -= t.length; h += j.c ? '<' + (j.c === 'b' ? 'b' : 'em') + '>' + esc(t) + '</' + (j.c === 'b' ? 'b' : 'em') + '>' : esc(t); }
    return h;
  }
  function paginer(txt, el) {   // découpe en pages de 3 lignes, mesurées dans la vraie bulle
    const js = jetons(txt), pages = []; let cur = [];
    const tient = arr => { el.innerHTML = htmlJetons(arr) + '…'; return el.scrollHeight <= el.clientHeight + 2; };
    js.forEach(j => { cur.push(j); if (!tient(cur) && cur.length > 1) { cur.pop(); pages.push(cur); cur = [j]; } });
    if (cur.length) pages.push(cur); el.innerHTML = ''; return pages;
  }
  const lenJ = js => js.reduce((n, j) => n + j.t.length, 0);
  function taperTexte() {
    const E = fosse && fosse.etape, el0 = document.querySelector('.dialogue-f .texte'); if (!E || !el0) return;
    if (!E.pages) { E.pages = paginer(E.lignes.join('\n'), el0); E.page = 0; }
    taperPage();
  }
  function taperPage() {
    const E = fosse.etape, js = E.pages[E.page], tot = lenJ(js), vit = 32 * FACT[vitesseF], t0 = performance.now(), der = E.page === E.pages.length - 1;
    E.fini = false; const sf = document.querySelector('.dialogue-f .suite-f'); if (sf) sf.hidden = true;
    if (E.type === 'phase' || E.type === 'init' || REDUIT) { finTexte(); return; }
    let dernierN = -1;
    const pas = now => { const n = Math.floor((now - t0) / 1000 * vit); if (n >= tot) { finTexte(); return; } if (n !== dernierN) { dernierN = n; const el = document.querySelector('.dialogue-f .texte'); if (el) el.innerHTML = htmlJetons(js, n); } tapeRaf = requestAnimationFrame(pas); };
    tapeRaf = requestAnimationFrame(pas);
  }
  function pageHtml(E) { return htmlJetons(E.pages[E.page]) + (E.page < E.pages.length - 1 ? '…' : ''); }
  function finTexte() {
    const E = fosse && fosse.etape; if (!E || !E.pages) return; cancelTexte(); E.fini = true;
    const el = document.querySelector('.dialogue-f .texte'); if (el) el.innerHTML = pageHtml(E);
    const s = document.querySelector('.dialogue-f .suite-f'); if (s) s.hidden = vitesseF !== 'manuel';
    if (vitesseF !== 'manuel') { const lu = (E.type === 'phase' ? 2800 : E.type === 'init' ? 2400 : 900 + 30 * lenJ(E.pages[E.page])) / FACT[vitesseF]; const auto = () => { if (!fosse) return; if ($('modale').classList.contains('on')) { fosse.tAuto = setTimeout(auto, 400); return; } suiteTexte(); }; fosse.tAuto = setTimeout(auto, lu); }   // une fenêtre ouverte (Carnet…) met le mode Auto en pause
  }
  function suiteTexte() { const E = fosse && fosse.etape; if (!E) return; clearTimeout(fosse.tAuto); if (E.pages && E.page < E.pages.length - 1) { E.page++; taperPage(); } else etapeSuivante(); }
  // 1er toucher : toute la page ; 2e : la page suivante, puis la bulle suivante
  function toucherScene() { const E = fosse && fosse.etape; if (!E) return false; if (!E.fini) finTexte(); else suiteTexte(); return true; }
  // d6 de recharge : petit cube qui roule, puis le chiffre (6 = rechargée)
  function lancerD6(d, suite) {
    const el = $('de'), cube = '<svg viewBox="0 0 64 64" class="d6"><rect x="10" y="10" width="44" height="44" rx="9" fill="rgba(10,14,26,.94)" stroke="#fde68a" stroke-width="2"/><rect x="16" y="16" width="32" height="32" rx="6" fill="none" stroke="#fde68a" stroke-opacity=".25"/><text class="d6n" x="32" y="42" text-anchor="middle" font-size="26" font-family="Cinzel,serif" font-weight="900" fill="#fde68a">?</text></svg>';
    el.innerHTML = '<div class="boite"><div class="mode">recharge de l’attaque spéciale</div><div class="des"><div class="wrapd">' + cube + '</div></div><div class="verdict ' + (d === 6 ? 'ok' : 'ko') + '">' + (d === 6 ? '6 ! Attaque spéciale rechargée' : d + ' : pas encore (il faut un 6)') + '</div></div>';
    const n = el.querySelector('.d6n'); el.className = 'de'; void el.offsetWidth; el.classList.add('on', 'lance');
    let fini = false; const tic = setInterval(() => { n.textContent = 1 + Math.floor(Math.random() * 6); }, 70);
    const fin = () => { if (fini) return; fini = true; clearInterval(tic); n.textContent = d; el.classList.add('fini'); (d === 6 ? Son.critique : Son.echec)(); t3 = setTimeout(ferme, 1100); };
    let t3 = 0; const ferme = () => { clearTimeout(t3); el.classList.remove('on'); deFin = null; suite && suite(); };
    deFin = () => { if (!fini) fin(); else ferme(); }; Son.lancer(false); setTimeout(fin, REDUIT ? 0 : 900);
  }
  // ---- MUSIQUE de combat (donjons/musique.js : thèmes « fosse » et « arene », version moderne ou Originel 8 bits selon le réglage du Coffre) + jingles ----
  const Musique = (function () {
    let ac = null, gain = null, M = null, minuteur = 0, cle = 'fosse', phase = 1;
    const N = n => 440 * Math.pow(2, (n - 69) / 12);
    const note = (t, f, d, type, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(gain); o.start(t); o.stop(t + d + 0.02); };
    const voulue = () => { try { return localStorage.getItem(CHANNEL.lsk('fosse-musique')) !== '0'; } catch (e) { return true; } };
    document.addEventListener('visibilitychange', () => { if (ac && M) document.hidden ? ac.suspend() : ac.resume(); });   // application en arrière-plan : silence
    return {
      voulue, basculer(muet) { try { localStorage.setItem(CHANNEL.lsk('fosse-musique'), voulue() ? '0' : '1'); } catch (e) {} if (muet) return; voulue() ? this.jouer() : this.arreter(); },
      tempo(p) { phase = p || 1; if (M) M.niveau(phase, ac.currentTime); },
      piste(k) { cle = k; },
      jouer() { if (M || !S.son || !voulue() || !window.DjMusique) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return; }
        const s = ac.createGain(); s.gain.value = 0.5; s.connect(ac.destination); const m = M = DjMusique.jouable(ac, cle, s); m.niveau(phase, ac.currentTime); m.caler(ac.currentTime + 0.05); m.planifier(ac.currentTime + 0.35); minuteur = setInterval(() => m.planifier(ac.currentTime + 0.35), 60); },
      arreter() { if (!M) return; clearInterval(minuteur); try { M.couper(ac.currentTime); } catch (e) {} M = null; },
      jingle(vic) { if (!S.son) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } const g0 = ac.createGain(); g0.gain.value = 0.5; g0.connect(ac.destination); const keep = gain; gain = g0;
        const t = ac.currentTime + 0.05, L = vic ? [[69, 0], [73, .12], [76, .24], [81, .36], [76, .52], [81, .64]] : [[69, 0], [68, .2], [67, .4], [63, .62]];
        L.forEach(([n, d], i) => note(t + d, N(n), i === L.length - 1 ? 0.9 : 0.22, 'square', 0.07)); L.forEach(([n, d]) => note(t + d, N(n - 24), 0.3, 'triangle', 0.2)); gain = keep; }
    };
  })();
  // ---- MUSIQUE DES EXPÉDITIONS (donjons/musique.js, thème « ombres ») : commune aux 3 modes ; elle accélère face au gardien / boss puis se calme.
  // Même réglage « ♫ » que la Fosse et l'Arène. suivre() peut être appelée n'importe quand : elle accorde la musique à ce qui est à l'écran.
  const MusiqueExp = (function () {
    let ac = null, sortie = null, M = null, minuteur = 0;
    const veut = () => !!(window.DjMusique && ecran === 'expedition' && partie && !partie.fin && !document.hidden && S.son && Musique.voulue());
    const auBoss = () => !!(partie.combat && (partie.salle() || {}).gardien);
    function couper() { if (!M) return; clearInterval(minuteur); try { M.couper(ac.currentTime); } catch (e) {} M = null; }
    function suivre() {
      if (!veut()) { couper(); return; }
      try {
        if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sortie = ac.createGain(); sortie.gain.value = 0.5; sortie.connect(ac.destination); }
        if (ac.state === 'suspended') ac.resume();
        if (!M) { const m = M = DjMusique.jouable(ac, 'ombres', sortie); m.caler(ac.currentTime + 0.1); minuteur = setInterval(() => { if (!veut()) { couper(); return; } m.planifier(ac.currentTime + 0.35); }, 60); }
        M.niveau(auBoss() ? 2 : 1, ac.currentTime);
      } catch (e) { console.warn('[musique] expédition', e); couper(); }
    }
    document.addEventListener('visibilitychange', suivre);
    return { suivre, etat: () => M ? (auBoss() ? 'boss' : 'exploration') : 'arret' };
  })();
  function finCombatSon() { if (fosse && !fosse.jingle) { fosse.jingle = true; Musique.arreter(); Musique.jingle(fosse.c.fin === 'victoire'); } }
  const nomF = m => m.nom.split(',')[0];
  // Fosse : ce que fait chaque action, chiffres compris (point faible du boss = avantage + 1 dé ; résistance = dégâts ÷ 2)
  function detailF(k, j, C) {
    const b = C.boss, faible = (b.faiblesse || []).some(t => j.f.traits.has(t)), resiste = !faible && (b.resistances || []).some(t => j.f.traits.has(t));
    const de = faible ? M.plusUnDe(j.f.de) : j.f.de, suite = (faible ? ' · point faible' : '') + (resiste ? ' · il résiste : ÷2' : '');
    if (k === 'attaquer') return (faible ? 'avantage · ' : '') + 'd20+' + j.f.atq + ' pour toucher · ' + de + ' dégâts' + suite;
    if (k === 'special') return 'avantage · d20+' + j.f.atq + ' · ' + M.plusUnDe(de) + ' dégâts' + suite;
    if (k === 'soigner') { const n = M.nbSoins(C); return n + ' soin' + (n > 1 ? 's' : '') + ' · vous ou un allié'; }
    return ACT_F[k][1];
  }
  function combatFosse() {
    const C = fosse.c, E = fosse.etape, evs = E ? E.evs : [], sous = fosse.sous, x5 = vitesseF === 'x5';
    // photo de l'état jointe au dernier évènement de la bulle affichée (le moteur a souvent déjà joué la suite) ; sans bulle : l'état réel
    const ph = E && E.evs[E.evs.length - 1].vue, b = ph ? Object.assign({}, C.boss, ph.b) : C.boss, EQ = ph ? C.eq.map((m, k) => Object.assign({}, m, ph.eq[k])) : C.eq;
    if (C.fin && !E) return finFosse();
    const qui = E ? E.qui : C.attente ? 0 : null;
    const coups = {}, soins = {}; evs.forEach(e => { if (e.t === 'att' && e.touche) coups[e.cib] = (coups[e.cib] || 0) + e.deg; if (e.t === 'soin') soins[e.cib] = (soins[e.cib] || 0) + e.v; if (e.t === 'etat' && e.deg) coups[e.cib] = (coups[e.cib] || 0) + e.deg; });
    evs.forEach(e => { if (e.t === 'releve') soins[e.cib] = (soins[e.cib] || 0) + e.v; });
    const a = (ph && ph.a) || C.annonce, vise = (a.type === 'frappe' || a.type === 'charge') && EQ[a.cible] && !EQ[a.cible].ko ? a.cible : null, tous = a.type === 'balayage' || a.type === 'souffle';
    const cs = fosse.novice && C.attente && !E ? C.conseil() : null, col = PH_TEINTE[b.phase];
    const barre = (v, m) => '<div class="barre"><i style="transform:scaleX(' + Math.max(0, v / m).toFixed(3) + ')"></i></div>';
    const init = E && E.type === 'init' ? E.evs[0].jets : null, phaseEv = E && E.type === 'phase' ? E.evs[0] : null;
    // --- la scène ---
    let h = '<div class="scene-vn fosse-vn"><div class="scene-fond ciel-fosse fp' + b.phase + '">' + G.decor('fosse', col) + '<div class="brume"></div>'
      + '<div class="hud"><div class="pv boss">' + barre(b.pv, b.pvMax) + '<small>' + esc(b.nom) + '</small>' + etatsHtml(b) + '</div><div class="droite"><div class="pips">' + [1, 2, 3].map(n => '<i class="' + (n < b.phase ? 'fait' : n === b.phase ? 'ici' : '') + '">' + n + '</i>').join('') + '</div><small>tour ' + Math.max(1, fosse.round || C.tour) + '</small></div></div>'
      + '<div class="creature fosse-cr' + (coups.B ? ' touche' : '') + (qui === 'B' ? ' agit' : '') + '"><div class="halo"></div>' + portraitBoss(b.id, col) + (coups.B ? '<span class="flottant">−' + coups.B + '</span>' : '') + '</div>'
      + (C.fin || init ? '' : '<div class="intention-vn' + (a.type === 'charge' ? ' fort' : '') + '"><small>prépare</small><b>' + COUP_F[a.type] + '</b><span>' + (tous ? 'toute l’équipe' : vise != null ? '→ ' + esc(nomF(EQ[vise])) : '') + '</span></div>')
      + (b.phase > 1 && !init ? '<div class="meca-vn">' + [2, 3].filter(n => b.phase >= n).map(n => '<span>' + FO.MECA[b.meca[n - 1]].nom + '</span>').join('') + '</div>' : '')
      + (init ? '<div class="debut-ban"><b>Début du combat</b><div class="jets">' + init.slice().sort((x, y) => y.total - x.total).map(j => '<span class="' + (j.k === 'B' ? 'boss' : j.k === 0 ? 'moi' : '') + '"><em>' + j.total + '</em>' + esc(j.k === 'B' ? b.nom.replace(/^(Le |La |L’)/, '') : j.k === 0 ? 'Vous' : nomF(EQ[j.k])) + '<small>d20 ' + j.d + (j.bonus ? ' + ' + j.bonus : '') + '</small></span>').join('') + '</div></div>' : '')
      + (phaseEv ? '<div class="phase-ban"><b>Phase ' + phaseEv.n + '</b><span>' + FO.MECA[phaseEv.meca].nom + '</span><small>' + esc(FO.MECA[phaseEv.meca].txt) + '</small></div>' : '')
      + BTNS_SCENE() + '</div></div>';
    // --- l'ordre d'initiative (le tour en cours brille) ---
    const quiK = qui === 'B' ? 'B' : qui;
    h += '<div class="initiative">' + C.ordre.map(k => { const m = k === 'B' ? null : EQ[k];
      return '<span class="' + (k === quiK && !init ? 'ici ' : '') + (k === 'B' ? 'boss' : m.joueur ? 'moi' : '') + (m && m.ko ? ' ko' : '') + '">' + esc(k === 'B' ? b.nom.replace(/^(Le |La |L’)/, '') : m.joueur ? 'Vous' : nomF(m)) + '</span>'; }).join('<i>›</i>') + '</div>';
    // --- l'équipe ---
    const cibleOk = m => { if (!sous || m.ko) return false;
      if (sous.etape === 'qui') return m.i > 0 && (sous.type !== 'special' || m.spe) && (sous.type !== 'soigner' || m.fioles > 0);
      if (sous.type === 'proteger') return m.i !== (sous.qui == null ? 0 : sous.qui);
      if (sous.type === 'soigner') return m.pv < m.pvMax; return false; };
    h += (sous ? '<p class="choisir">' + esc(sous.invite) + '</p>' : '') + '<div class="equipe-f">' + EQ.map(m => {
      const ok = cibleOk(m), tag = ok ? 'button' : 'div', garde = EQ.find(x => !x.ko && x.garde === m.i && x.i !== m.i);
      return '<' + tag + ' class="carte-f' + (m.joueur ? ' moi' : '') + (m.ko ? ' ko' : '') + (qui === m.i ? ' agit' : '') + (coups[m.i] ? ' touche' : '') + (soins[m.i] ? ' soigne' : '') + (vise === m.i || (tous && !m.ko) ? ' vise' : '') + (ok ? ' cible' : '') + (sous && !ok ? ' grise' : '') + '"' + (ok ? ' data-fc="' + m.i + '"' : '') + '>'
        + banHtml(m.app, 'ban-c') + '<b>' + esc(nomF(m)) + '</b>' + (m.app && m.app.t ? '<em class="titre-c">' + esc(m.app.t) + '</em>' : '') + barre(m.pv, m.pvMax) + '<small>' + (m.ko ? 'hors de combat' : m.pv + '/' + m.pvMax + ' PV') + '</small>'
        + '<span class="etats"><i class="spe' + (m.spe ? ' pret' : '') + '" title="' + (m.spe ? 'attaque spéciale prête' : 'attaque spéciale : se recharge sur un 6 au d6') + '">✦</i>' + (garde ? '<i class="bouclier" title="protégé par ' + esc(nomF(garde)) + '">⛉</i>' : '') + (m.ordre ? '<i class="ordre-ic" title="ordre reçu">!</i>' : '') + (!m.joueur ? '<i class="fio" title="fiole de soin">' + m.fioles + '</i>' : '') + (m.joueur && m.chant ? '<i class="chant" title="Loriot d’Or : encore ' + m.chant + ' chants">' + ICO_LORIOT + m.chant + '</i>' : '') + '</span>'
        + (coups[m.i] ? '<span class="flottant">−' + coups[m.i] + '</span>' : '') + (soins[m.i] ? '<span class="flottant vert">+' + soins[m.i] + '</span>' : '') + '</' + tag + '>'; }).join('') + '</div>';
    // --- la bulle (texte qui s'écrit) + rythme + musique ---
    const plaque = E ? (qui === 'B' ? b.nom : qui != null && EQ[qui] ? (qui === 0 ? 'Vous' : nomF(EQ[qui])) : E.type === 'phase' ? 'Phase ' + evs[0].n : E.type === 'init' ? 'Initiative' : 'La Fosse') : 'À vous';
    h += '<div class="dialogue-f" data-f-suite>' + BTN_VIT() + '<span class="plaque' + (qui === 'B' ? ' ko' : '') + '">' + esc(plaque) + '</span><div class="texte">' + (E ? '' : esc(C.fin ? '' : C.texteAnnonce())) + '</div>'
      + (E ? '<div class="suite-f" hidden>▸ toucher pour continuer</div>' : '') + (cs ? '<div class="conseil"><i>ᛟ</i>' + esc(cs.txt) + '</div>' : '') + '</div>';
    // --- vos actions (seulement à votre tour) ---
    if (C.attente && !E && !C.fin) {
      const moi = EQ[0];
      if (sous && sous.etape === 'ordre') h += '<div class="f-actions">' + [['attaquer', 'Attaquez !'], ['proteger', 'Protégez !'], ['soigner', 'Soignez !'], ['special', 'Attaque spéciale !']].map(([k, l]) => {
          const dispo = k === 'special' ? EQ.some(m => m.i > 0 && !m.ko && m.spe) : k === 'soigner' ? EQ.some(m => m.i > 0 && !m.ko && m.fioles > 0) : EQ.some(m => m.i > 0 && !m.ko);
          return '<button class="f-act ordre" data-fot="' + k + '"' + (dispo ? '' : ' disabled') + '><b>' + l + '</b></button>'; }).join('') + '<button class="btn large" data-fx>Annuler</button></div>';
      else if (sous) h += '<div class="f-actions">' + (sous.etape === 'qui' && sous.type === 'special' && EQ.filter(m => m.i > 0 && !m.ko && m.spe).length > 1 ? '<button class="f-act ordre large" data-fq="tous"><b>Les deux alliés</b></button>' : '') + '<button class="btn large" data-fx>Annuler</button></div>';
      else { const dispo = { attaquer: true, proteger: EQ.some(m => m.i > 0 && !m.ko), soigner: !!C.soinDispo(), special: moi.spe };
        h += '<div class="f-actions">' + Object.keys(ACT_F).map(k => '<button class="f-act' + (cs && cs.a.type === k ? ' conseil' : '') + '" data-fa="' + k + '"' + (dispo[k] ? '' : ' disabled') + '><b>' + ACT_F[k][0] + '</b><small>' + (k === 'special' && !moi.spe ? 'se recharge sur un 6 au d6' : k === 'soigner' && !dispo.soigner ? 'aucun soin restant' : detailF(k, moi, C)) + '</small>' + (cs && cs.a.type === k ? '<span class="badge-c">conseillé</span>' : '') + '</button>').join('')
          + rageF(C, cs) + '<button class="f-act ordre large centre" data-fo' + (C.ordreDonne ? ' disabled' : '') + '><b>Ordre</b><small>' + (C.ordreDonne ? 'ordre donné pour ce tour' : 'les allié·es peuvent préférer leur stratégie') + '</small></button></div>'; }
    }
    return '<article class="pane defi-pane fosse combat' + (x5 ? ' rapide' : '') + '">' + h + '</article>';
  }
  function rageF(C, cs) { const s = C.f.soins.find(x => x.type === 'frappe'); if (!s) return ''; const n = C.charges[s.id] || 0; return '<button class="f-act rage large centre' + (cs && cs.a.type === 'rage' ? ' conseil' : '') + '" data-fa="rage"' + (n ? '' : ' disabled') + '><b>Frappe de Rage · ' + n + '</b><small>' + (n ? 'si elle touche : +' + s.de + ' dégâts, et autant de PV pour vous' : 'épuisée pour ce combat') + '</small></button>'; }
  // mêmes boutons que l'Expédition, posés sur la scène (♫, Carnet) ; la vitesse est sur le bord de la bulle
  const BTNS_SCENE = () => '<div class="btns-scene"><button class="carnet mus' + (Musique.voulue() && S.son ? '' : ' off') + '" data-f-mus aria-label="Couper ou remettre la musique">♫</button><button class="carnet" data-f-carnet>Carnet</button></div>';
  const BTN_VIT = v => '<button class="vit-f" data-f-vitesse aria-label="Vitesse du récit">' + LIB_V[v || vitesseF] + '</button>';
  // Carnet du combat : tout ce qui a DÉJÀ été raconté (le moteur a de l'avance sur la scène : la suite n'est jamais montrée)
  function carnetCombat() {
    const C = fosse.c, E = fosse.etape, av = fosse.file.filter(e => e.txt).length + (E && !(E.fini && E.page >= E.pages.length - 1) ? E.lignes.length : 0);
    ouvrirHistorique(fosse.arene ? 'Carnet du duel' : 'Carnet du combat', C.log.slice(0, Math.max(0, C.log.length - av)));
  }
  // clics du combat
  function clicCombat(e) {
    const C = fosse && fosse.c; if (!C) return false;
    if (fosse.reprise) { fosse.reprise = false; if (!C.fin) { Musique.piste(fosse.arene ? 'arene' : 'fosse'); Musique.tempo(fosse.arene ? C.manche : C.boss.phase); Musique.jouer(); } }   // reprise : la musique repart au 1er toucher (règle des navigateurs)
    if (e.target.closest('[data-f-vitesse]')) { vitesseF = vitSuivante(vitesseF, 'fosse-vitesse');
      const bt = e.target.closest('[data-f-vitesse]'); bt.innerHTML = LIB_V[vitesseF]; document.querySelector('.fosse.combat').classList.toggle('rapide', vitesseF === 'x5');
      if (fosse.etape && fosse.etape.fini) { clearTimeout(fosse.tAuto); finTexte(); } return true; }
    if (e.target.closest('[data-f-mus]')) { if (!S.son) { S.son = true; sauver(); majTete(); Musique.voulue() ? Musique.jouer() : Musique.basculer(); } else Musique.basculer(); e.target.closest('[data-f-mus]').classList.toggle('off', !Musique.voulue()); return true; }
    if (e.target.closest('[data-f-carnet]')) { carnetCombat(); return true; }
    if (fosse.etape) { if (!e.target.closest('button,a,details')) toucherScene(); return true; }   // n'importe où : 1er toucher = tout le texte, 2e = la suite
    if (fosse.arene) return clicArene(e);
    if (!C.attente) return !!e.target.closest('.fosse.combat');
    const jouer = act => { fosse.sous = null; fileFosse(C.jouer(act)); };
    const fa = e.target.closest('[data-fa]'); if (fa) { const k = fa.dataset.fa;
      if (k === 'attaquer' || k === 'special' || k === 'rage') { jouer({ type: k }); return true; }
      if (k === 'proteger') { const ok = C.eq.filter(m => m.i > 0 && !m.ko); if (ok.length === 1) jouer({ type: k, cible: ok[0].i }); else { fosse.sous = { type: k, etape: 'cible', invite: 'Qui protéger ? Touchez un allié.' }; rDefis(); } return true; }
      if (k === 'soigner') { if (!C.eq.some(m => !m.ko && m.pv < m.pvMax)) { toastCmd('Toute l’équipe est en pleine forme.'); return true; }
        choisirSoin(C, false, cle => { if (!fosse || fosse.c !== C || !C.attente) return; fosse.sous = { type: k, etape: 'cible', cle, invite: 'Qui soigner ? Touchez une carte.' }; rDefis(); }); return true; } }
    if (e.target.closest('[data-fo]')) { fosse.sous = { etape: 'ordre', invite: 'Quel ordre donner ?' }; rDefis(); return true; }
    if (e.target.closest('[data-fx]')) { fosse.sous = null; rDefis(); return true; }
    const fot = e.target.closest('[data-fot]'); if (fot) { const k = fot.dataset.fot;
      if (k === 'attaquer') { fosse.sous = null; fileFosse(C.ordonner({ type: k, qui: 'tous' })); return true; }
      fosse.sous = { type: k, etape: 'qui', ordre: true, invite: k === 'special' ? 'Quel allié lance son attaque spéciale ?' : 'Quel allié reçoit l’ordre ?' }; rDefis(); return true; }
    const fq = e.target.closest('[data-fq]'); if (fq && fosse.sous) { fosse.sous = null; fileFosse(C.ordonner({ type: 'special', qui: 'tous' })); return true; }
    const fc = e.target.closest('[data-fc]'); if (fc && fosse.sous) { const i = +fc.dataset.fc, s = fosse.sous;
      if (s.ordre && s.etape === 'qui') { if (s.type === 'special') { fosse.sous = null; fileFosse(C.ordonner({ type: 'special', qui: i })); return true; }
        fosse.sous = { type: s.type, etape: 'cible', ordre: true, qui: i, invite: (s.type === 'proteger' ? 'Qui ' + nomF(C.eq[i]) + ' doit-il protéger ?' : 'Qui ' + nomF(C.eq[i]) + ' doit-il soigner ?') }; rDefis(); return true; }
      if (s.ordre) { fosse.sous = null; fileFosse(C.ordonner({ type: s.type, qui: s.qui, cible: i })); return true; }
      if (s.cle === 'fiole' && !C.offerte) { if (!combatAJour()) return true; S.fioles = Math.max(0, S.fioles - 1); sauver(); }   // la fiole achetée est bue
      jouer({ type: s.type, cible: i, cle: s.cle }); return true; }
    return false;
  }
  // NOTES des compagnons mages : 5 PO par note (6 notes payées par jour) ; grisées à l'entraînement et en « écart »
  const notable = () => fosse && !fosse.entrainement && !fosse.ecart;
  function notesHtml(C) {
    const pj = C.eq.filter(m => m.uid); if (!pj.length) return ''; const off = !notable();
    return (off ? '<p class="dim sm" style="margin-top:8px">' + (fosse.entrainement ? 'Entraînement : pas de note.' : 'Écart trop grand avec le niveau : pas de note.') + '</p>' : '<p class="dim sm" style="margin:8px 0 0">Notez vos compagnons : <b>+' + FO.PO_VOTE + ' PO</b> par note (' + FO.VOTES_JOUR + ' par jour).</p>')
      + pj.map(m => '<div class="noter' + (off ? ' off' : '') + '"><span>' + esc(m.nom) + '</span><div class="etoiles">' + [1, 2, 3, 4, 5].map(n => '<button data-note="' + m.uid + '|' + n + '" class="' + ((fosse.notes[m.uid] || 0) >= n ? 'on' : '') + '"' + (off || fosse.notes[m.uid] ? ' disabled' : '') + ' aria-label="' + n + ' étoile' + (n > 1 ? 's' : '') + '">★</button>').join('') + '</div></div>').join('');
  }
  function noterF(uid, n) {
    if (!fosse || !combatAJour() || !notable() || fosse.notes[uid]) return; fosse.notes[uid] = n; RG.noter(uid, monUid(), fosse.jourReg || fosse.jour, n).catch(er => console.warn('[registre] note', er && (er.code || er.message)));
    const po = FO.voter(etat().defis, fosse.jour); if (po) { DJ.gagnerPO(etat(), po); toastCmd('Merci pour votre note : +' + po + ' PO'); } sauver(); garderCombat(); Son.reussite();
  }
  function finFosse() {
    const C = fosse.c, win = C.fin === 'victoire';
    if (!fosse.verse) {
      jourCombat(); fosse.verse = win && !fosse.entrainement ? FO.recompense(etat().defis, fosse.jour, fosse.n, C.boss.id, DF.semaineCle(Date.now()), Math.random, fosse.pnjCout, fosse.rang) : { po: 0, fr: 0, entrainement: fosse.entrainement };
      if (win && !fosse.entrainement) { DJ.gagnerPO(etat(), fosse.verse.po); DJ.gagnerFragments(etat(), fosse.verse.fr); Son.critique(); } else (win ? Son.reussite : Son.echec)();
      DJ.stat(etat(), 'fosse.fin.' + (win ? 'victoire' : 'defaite')); DJ.stat(etat(), 'fosse.tours', C.tour); sauver(); garderCombat();
    }
    const v = fosse.verse, kiki = '<table class="kiki"><tr><th></th><th>Dégâts</th><th>Protégé</th><th>Traits</th><th>Soins</th></tr>' + C.eq.map(m => '<tr><td>' + esc(m.nom.split(',')[0]) + '</td><td>' + m.kiki.deg + '</td><td>' + m.kiki.prot + '</td><td>' + m.kiki.traits + '</td><td>' + m.kiki.soin + '</td></tr>').join('') + '</table>';
    return '<article class="pane defi-pane fosse fin"><div class="res ' + (win ? 'ok' : 'ko') + '">' + (win ? 'Victoire !' : 'Défaite') + '</div>'
      + '<p style="line-height:1.6">' + (win && v.entrainement ? 'L’illusion se dissipe : ' + esc(C.boss.nom) + ' vaincu en ' + C.tour + ' tours. Un entraînement ne rapporte rien, mais vos équipements ont fait leurs preuves.</p><div class="infos" style="justify-content:center">' : win ? esc(C.boss.nom) + ' est vaincu en ' + C.tour + ' tours.</p><div class="infos" style="justify-content:center">' + bulle('+' + v.po + ' PO', 'or', 'po', OR) + (v.fr ? bulle('+' + v.fr + ' fragment' + (v.fr > 1 ? 's' : ''), 'cy', 'fragment', '#22d3ee') : '') + (v.trophee === true ? bulle('nouveau trophée !', 'vio') : '') + '</div><p>' : 'L’équipe a été repoussée. ' + (entreeF(fosse.jour, fosse.n, 99).ok ? 'Une seconde chance est possible aujourd’hui (prix ×2).' : 'Revenez demain.')) + '</p>'
      + (v.trophee === true ? '<div class="trophees">' + tropheeHtml(C.boss.id, fosse.n) + '</div>' : '')
      + '<span class="lbl-m">Votre équipe (récapitulatif)</span>' + kiki
      + notesHtml(C)
      + '<button class="cta" data-f-retour style="margin-top:12px">Sortir</button></article>';
  }
  // =====================================================================
  // L'ARÈNE (Défis, phase 3 du PvP, v2.a3.55) — arene.js (DjArene). Duel asynchrone contre la fiche FIGÉE d'un autre joueur, pilotée par l'IA.
  // Le combat réutilise le séquenceur de la Fosse (fosse = { arene: true, c: Duel, … }) : bulles, Manuel/Auto, musique.
  // =====================================================================
  const AR = window.DjArene;
  const are = { liste: null, lu: 0, enCours: false, err: false, ma: null, garde: false, fantome: null };
  const saisonA = () => 'S' + ctxDefis().saison;
  const AE = () => (etat().arene = AR.norm(etat().arene));
  const pArene = () => AR.puissanceArene(FO.puissance(fiche()), AE().ars.g);   // + 1 par rang de gravure (phase 4)
  const trancheMoi = () => AR.tranche(pArene());
  const teinteE = e => e && ECOLE_H[e] != null ? 'hsl(' + ECOLE_H[e] + ',85%,70%)' : '#c4b5fd';
  const ligueH = c => { const l = AR.LIGUES[AR.ligue(c)]; return '<span class="ligue" style="--lg:' + l.c + '">' + l.nom + '</span>'; };
  const insIc = c => '<svg class="ins-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L20 6 V12 Q20 19 12 22 Q4 19 4 12 V6 Z" fill="rgba(10,14,26,.9)" stroke="' + (c || '#c4b5fd') + '" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 9 L16 15 M16 9 L8 15" stroke="' + (c || '#c4b5fd') + '" stroke-width="1.3" stroke-linecap="round" stroke-opacity=".8"/><circle cx="12" cy="12" r="1.8" fill="#fde68a"/></svg>';
  // fiche de défense : publiée à chaque visite (le sommet de Puissance d'Arène est gardé, voir DjArene.majDefense)
  async function majJoute() {
    if (!monUid() || !AE().style) return;
    const A = AE(), cur = ficheJoueur();
    // défense gardée par une ancienne version avec plus de 3 objets harmonisés : ramenée à la règle (équipement, Puissance et sommet)
    if (A.def) { const v = vraie({ eq: A.def.eq || {}, besace: A.def.besace || [], grav: A.def.grav || {}, p: A.def.p, rang: ext.rang, ecole: ext.ecole, ecole2: ext.ecole2 }); A.def.eq = v.eq; A.def.p = v.p; if (v.p < (A.pic || 0) * AR.MARGE_DEF) A.pic = v.p; }
    const r = AR.majDefense(A, { p: pArene(), eq: cur.eq, besace: cur.besace, grav: Object.assign({}, A.ars.g) }, Date.now()), d = A.def;
    const o = { nom: String(cur.nom).slice(0, 40), ecole: cur.ecole || '', ecole2: cur.ecole2 || '', rang: cur.rang || 1, eq: d.eq, besace: d.besace, grav: d.grav || {}, p: d.p, t: AR.tranche(d.p), cote: A.cote, style: A.style, saison: saisonA(), vu: Date.now(), v: A.st.v, dv: A.st.dv, dd: A.st.dd };
    if (cur.app) o.app = cur.app;
    if (A.palm.length) o.palm = A.palm.slice(-12).map(x => ({ s: x.s, l: x.l }));
    are.garde = r.garde; sauver(); await AR.ecrireJoute(monUid(), o); are.ma = o;
  }
  async function chargerArene(force) {
    if (!AR || are.enCours || !monUid() || !window.getDocs) return; if (!force && Date.now() - are.lu < 60e3) return;
    are.enCours = true; are.lu = Date.now();
    try {
      const A = AE(), s = saisonA(), t = trancheMoi();
      if (A.style) {
        const recus = await AR.duelsRecus(monUid(), s), g = AR.agregerDefenses(A, recus.map(d => ({ id: d.id, gagne: !!d.gagne, dD: d.dD, att: d.att, jour: d.jour, ts: d.ts })), DF.semaineCle(Date.now()), t);
        if (g.ins) { etat().ins = (etat().ins || 0) + g.ins; DJ.stat(etat(), 'arene.ins.def', g.ins); }
        if (g.tenues || g.tombees) { DJ.stat(etat(), 'arene.def.tenue', g.tenues); DJ.stat(etat(), 'arene.def.tombee', g.tombees); sauver();
          toastCmd('Votre mage a défendu à l’Arène : ' + g.tenues + ' tenue' + (g.tenues > 1 ? 's' : '') + ', ' + g.tombees + ' tombée' + (g.tombees > 1 ? 's' : '') + (g.ins ? ' · +' + g.ins + ' Insignes' : '') + (g.cote ? ' · cote +' + g.cote : '')); }
        await majJoute();
      }
      let L = (await AR.listeJoutes(s, t)).filter(x => x.uid !== monUid());
      if (L.length < 6) { const tous = (await AR.listeJoutes(s, null)).filter(x => x.uid !== monUid() && !L.some(y => y.uid === x.uid)); L = L.concat(tous); }   // peu de mages : tout le monde, trié par écart de tranche (DjArene.trier)
      are.liste = L.map(vraie); are.err = false;
    } catch (e) { are.err = true; console.warn('[arene] chargement', e && (e.code || e.message)); }
    finally { are.enCours = false; if (defisSel === 'arene' && !fosse) rDefis(); }
  }
  function paneArene() {
    if (fosse && fosse.arene) return combatArene();
    verifierSaison(); chargerArene();
    if (!S.tutoArene && !tutoA && !enTuto) setTimeout(() => { if (!S.tutoArene && !tutoA && !enTuto && !fosse && !$('tuto').classList.contains('on') && ecran === 'defis' && defisSel === 'arene') lancerTutoArene(); }, 450);
    const A = AE(), now = Date.now(), jour = DJ.jourCle(now), J = AR.journee(A, jour), p = pArene(), t = trancheMoi(), T0 = AR.TRANCHES[t], S0 = AR.semaine(A, DF.semaineCle(now));
    let h = '<article class="pane defi-pane arene-p"><div class="antre-hero ciel-arene">' + G.decor('arene', '#c9b8f5') + '<div class="hero-voile"></div>'
      + '<div class="hero-haut"><span class="badge-boss vio">Joutes de l’Académie</span><span class="hero-jour">' + (AR.DUELS_JOUR - J.n) + ' duel' + (AR.DUELS_JOUR - J.n > 1 ? 's' : '') + ' aujourd’hui</span></div>'
      + '<div class="a-stats"><div><b>' + p + '</b><small>Puissance d’Arène</small></div><div><b>' + esc(T0.nom) + '</b><small>tranche ' + (t + 1) + '/5</small></div><div><b>' + A.cote + '</b><small>' + ligueH(A.cote) + '</small></div><div><b>' + insIc() + (etat().ins || 0) + '</b><small>Insignes · ' + S0.ins + '/' + T0.plafond + ' sem.</small></div></div></div>';
    if (!A.style) {
      h += '<p class="hero-texte">Affrontez le mage d’un autre joueur : l’Académie le pilote selon le style qu’il a choisi. Trois manches, deux gagnantes. Personne ne perd rien en défense.</p>'
        + '<div class="lbl-m">Comment l’Académie pilotera VOTRE mage quand on vous défiera ?</div><div class="a-styles">' + Object.keys(AR.STYLES).map(k => '<button class="a-style" data-a-style="' + k + '"><b>' + AR.STYLES[k].nom + '</b><small>' + esc(AR.STYLES[k].txt) + '</small></button>').join('') + '</div>'
        + '<p class="dim sm" style="text-align:center">Modifiable à tout moment dans Mage › Arène.</p></article>';
      return h;
    }
    h += '<div class="infos">' + bulle('défense : ' + AR.STYLES[A.style].nom, 'vio') + bulle('entrée ' + T0.entree.po + ' PO ou ' + T0.entree.ins + ' Insigne' + (T0.entree.ins > 1 ? 's' : ''), 'or', 'po', OR) + bulle('victoire +' + T0.gain.v + ' · défaite +' + T0.gain.d + ' Insignes', '')
      + (are.garde ? bulle('⚠ votre ancien équipement (plus fort) défend encore', 'ko') : '') + (are.err ? bulle('Arène injoignable : réessayez', 'ko') : '') + '</div>';
    const L = AR.trier((are.liste || []).concat(are.fantome ? [are.fantome] : []), A, { t, cote: A.cote }, jour, now);
    h += '<div class="lbl-m">Adversaires · ' + esc(T0.nom) + '</div>';
    if (!are.liste && !are.fantome) h += '<p class="dim sm" style="text-align:center">' + (are.enCours ? 'Les mages entrent dans l’arène…' : '—') + '</p>';
    else if (!L.length) h += '<p class="dim sm" style="text-align:center;line-height:1.6">Aucun mage inscrit près de votre tranche pour l’instant. Revenez plus tard : chaque joueur qui choisit son style rejoint les Joutes.</p>';
    else h += '<div class="a-liste">' + L.slice(0, 12).map(x => { const d = AR.dispo(A, x.uid, jour, now);
      return '<div class="a-adv' + (d.battu ? ' battu' : '') + (!d.ok ? ' attend' : '') + '" style="--ec:' + teinteE(x.ecole) + '">' + banHtml(x.app, 'ban-c') + '<div class="a-n"><b>' + esc(x.nom) + (x.fantome ? ' <span class="pnj-tag">fantôme MJ</span>' : '') + '</b>' + (x.app && x.app.t ? '<em class="titre-c">' + esc(x.app.t) + '</em>' : '')
        + '<small>Puissance ' + (x.p || 0) + ' · cote ' + (x.cote || AR.COTE0) + ' · ' + esc(AR.TRANCHES[AR.tranche(x.p || 0)].nom) + (d.battu ? ' · battu aujourd’hui' : '') + '</small></div>'
        + (d.ok ? '<button class="btn mini pri" data-a-defi="' + esc(x.uid) + '">Défier</button>' : '<span class="a-rev">' + esc(d.raison) + '</span>') + '</div>'; }).join('') + '</div>';
    h += '<div class="mpied"><button class="btn" data-a-hist>Mes duels de la saison</button><button class="btn" data-a-recharger>Actualiser la liste des adversaires</button></div></article>';
    return h;
  }
  const advDe = uid => (are.liste || []).concat(are.fantome ? [are.fantome] : []).find(x => x.uid === uid);
  function defierA(uid, remplace) {
    const x = advDe(uid); if (!x) return; const A = AE(), now = Date.now(), jour = DJ.jourCle(now), t = trancheMoi(), e = AR.entree(A, jour, t, etat().po, etat().ins || 0), d = AR.dispo(A, uid, jour, now);
    if (!e.ok) { toastCmd(e.raison); return; } if (!d.ok) { toastCmd('Revanche possible ' + d.raison.replace('revanche ', '')); return; }
    const f = fiche(); if (f.erreurs.length) { toastCmd('Équipement invalide : ' + f.erreurs[0]); return; }
    const vu = !!A.espions[uid + '_' + saisonA()] || !!x.fantome, nGrav = Object.keys(x.grav || {}).filter(k => x.grav[k]).length, mp = pArene(), T0 = AR.TRANCHES[t], cA = AR.cote(A.cote, x.cote || AR.COTE0, true), cD = AR.cote(A.cote, x.cote || AR.COTE0, false);
    const col = (nom, p, c, extra, ecole) => '<div class="a-col" style="--ec:' + teinteE(ecole) + '"><b>' + esc(nom) + '</b><span><em>' + p + '</em> Puissance d’Arène</span><span>' + esc(AR.TRANCHES[AR.tranche(p)].nom) + '</span><span>cote ' + c + ' ' + ligueH(c) + '</span>' + extra + '</div>';
    ouvrir('Défier ' + x.nom, '<div class="a-vs">' + col('Vous', mp, A.cote, '<span>gravures : ' + Object.keys(A.ars.g).length + (AR.CASES.some(k => AR.huileActive(A, k)) ? ' · huiles ointes' : '') + (A.ars.elOn && A.ars.el ? ' · élixir de joute' : '') + '</span>', ext.ecole) + '<i class="vs">VS</i>'
      + col(x.nom, x.p || 0, x.cote || AR.COTE0, '<span>gravures : ' + nGrav + '</span><span>style : ' + (vu ? '<b>' + esc((AR.STYLES[x.style] || AR.STYLES.fougueux).nom) + '</b>' : '?') + '</span>', x.ecole) + '</div>'
      + (vu ? '' : '<button class="btn mini" data-espion style="display:block;margin:8px auto">Espionner · ' + AR.ESPION + ' Insignes<small style="display:block;color:var(--dim)">son style de combat et le détail de ses gravures</small></button>')
      + '<div class="infos" style="justify-content:center">' + (d.battu ? bulle('déjà battu aujourd’hui : victoire non classée', 'ko') : bulle('victoire : cote +' + cA.dA + ' · +' + T0.gain.v + ' Insignes', 'ok')) + bulle('défaite : cote ' + cD.dA + ' · +' + T0.gain.d + ' Insignes', '') + bulle('duel ' + (AR.journee(A, jour).n + 1) + '/' + AR.DUELS_JOUR, '') + '</div>'
      + '<p class="note-cd">Dans l’Arène, seul l’<b>élixir</b> soigne : les fioles et les objets de soin sont sans effet.</p><p class="dim sm">Trois manches, deux gagnantes. Un duel commencé se termine : si la page se ferme, vous le reprendrez là où il en était, sur cet appareil.</p>'
      + '<div class="mpied"><button class="btn" data-fermer>Annuler</button><button class="btn pri" data-payer="po"' + (e.payePO ? '' : ' disabled') + '>' + e.po + ' PO</button><button class="btn pri" data-payer="ins"' + (e.payeIns ? '' : ' disabled') + '>' + e.ins + ' Insigne' + (e.ins > 1 ? 's' : '') + '</button></div>',
      { remplace, click: ev => {
        if (ev.target.closest('[data-espion]')) { if ((etat().ins || 0) < AR.ESPION) { toastCmd('Il vous faut ' + AR.ESPION + ' Insignes.'); return; } etat().ins -= AR.ESPION; A.espions[uid + '_' + saisonA()] = 1; DJ.stat(etat(), 'arene.espion'); sauver(); Son.reussite(); defierA(uid, true); return; }
        const b = ev.target.closest('[data-payer]'); if (b && !b.disabled) { fermer(); lancerDuel(x, b.dataset.payer); } } });
  }
  function lancerDuel(x, pay) {
    if (lireCombat()) { rDefis(); return; }   // un combat attend déjà (autre fenêtre)
    const A = AE(), now = Date.now(), jour = DJ.jourCle(now), t = trancheMoi(), e = AR.entree(A, jour, t, etat().po, etat().ins || 0); if (!e.ok || fiche().erreurs.length) return;
    if (pay === 'po') { if (etat().po < e.po) return; etat().po -= e.po; } else { if ((etat().ins || 0) < e.ins) return; etat().ins -= e.ins; }
    const battu = AR.dispo(A, x.uid, jour, now).battu; AR.journee(A, jour).n++;
    DJ.stat(etat(), 'arene.entree'); DJ.stat(etat(), 'arene.paye.' + pay, pay === 'po' ? e.po : e.ins); sauver();
    const fAdv = M.fiche(equipDe(x.eq || {}, x.besace || []), x.rang || 1, x.ecole || null), ars = AR.equiperDuel(etat()); sauver();   // huiles : −1 charge ; élixir de joute emporté
    const D = new AR.Duel({ nom: ext.pseudo || 'Mage', f: fiche(), joueur: true, app: apPub(), ecole: ext.ecole, grav: ars.R, deuxM: deuxMDe(S.eq), elixir: ars.elixir }, { nom: x.nom, f: fAdv, style: x.style, grav: x.grav, deuxM: deuxMDe(x.eq), app: x.app || null, ecole: x.ecole }, { tranche: t });
    if (ars.huiles.length || ars.elixir) DJ.stat(etat(), 'arene.huilesDuel', ars.huiles.length);
    fosse = { arene: true, c: D, adv: x, jour, t, pay, battu, file: [], sous: null, obs: null, t0: now };
    Son.coup(); window.scrollTo(0, 0); Musique.piste('arene'); Musique.tempo(1); Musique.jouer(); fileFosse(D.demarrer());
  }
  // ---- le combat ----
  const ACT_A = { attaquer: ['Attaquer', ''], garde: ['Garde', 'DEF +3 jusqu’à votre prochain tour'], special: ['Attaque spéciale', 'avantage + 1 dé'], potion: ['Élixir', '1 par duel'] };
  // ce que fait chaque action, chiffres compris (toucher, dégâts, défense, soin) — bonus de lecture, gravures, élixir de joute
  function detailA(k, j, C) {
    const lu = C.lecture && C.lecture.av ? 1 : 0, atq = j.f.atq + lu, R = j.R || {}, sg = R.main ? ' · saignement ' + Math.round(Math.min(0.15, R.main * 0.03) * 100) + ' %' : '';
    if (k === 'attaquer') return 'd20+' + atq + ' pour toucher · ' + j.f.de + ' dégâts' + sg;
    if (k === 'special') return 'avantage · d20+' + atq + ' · ' + M.plusUnDe(j.f.de) + ' dégâts' + sg;
    if (k === 'garde') return 'DEF ' + j.f.def + ' → ' + (j.f.def + 3) + ' jusqu’à votre tour';
    if (k === 'potion') return (j.elixir ? '3d6+4' : '2d6+3') + (R.ceinture ? '+' + R.ceinture : '') + ' PV · 1 par duel';
    return ACT_A[k][1];
  }
  function combatArene() {
    const C = fosse.c, E = fosse.etape, evs = E ? E.evs : [], x5 = vitesseF === 'x5', ph = E && E.evs[E.evs.length - 1].vue, vj = k => ph ? Object.assign({}, C.j[k], ph.j[k]) : C.j[k], moi = vj(0), adv = vj(1), manche = Math.max(1, ph ? ph.m : C.manche);   // photo de la bulle en cours (voir DjArene P.vue)
    if (C.fin && !E) return finArene();
    const qui = E ? E.qui : C.attente ? 0 : null, coups = {}, soins = {}, contre = evs.some(e => e.contre || (e.t === 'obs' && e.res === 'parfait'));
    evs.forEach(e => { if (e.t === 'att' && e.touche) coups[e.cib] = (coups[e.cib] || 0) + e.deg; if (e.t === 'soin' && e.v) soins[e.cib] = (soins[e.cib] || 0) + e.v; if (e.t === 'etat' && e.deg) coups[e.cib] = (coups[e.cib] || 0) + e.deg; });
    const init = E && E.type === 'init' ? E.evs[0].jets : null, phaseEv = E && E.type === 'phase' ? E.evs[0] : null, cM = teinteE(moi.ecole), cA = teinteE(adv.ecole);
    const barre = (v, m) => '<div class="barre"><i style="transform:scaleX(' + Math.max(0, v / m).toFixed(3) + ')"></i></div>';
    const pips = j => '<span class="a-pips">' + [0, 1].map(n => '<i class="' + (n < j.manches ? 'ok' : '') + '"></i>').join('') + '</span>';
    const fl = i => (coups[i] ? '<span class="flottant">−' + coups[i] + '</span>' : '') + (soins[i] ? '<span class="flottant vert">+' + soins[i] + '</span>' : '');
    let h = '<div class="scene-vn arene-vn"><div class="scene-fond ciel-arene">' + G.decor('arene', '#c9b8f5') + '<div class="brume"></div>'
      + '<div class="hud"><div class="pv adv">' + barre(adv.pv, adv.pvMax) + '<small>' + esc(nomF(adv)) + ' ' + pips(adv) + '</small>' + etatsHtml(adv) + '</div><div class="droite"><b class="a-manche">Manche ' + manche + '</b><small>tour ' + Math.max(1, fosse.round || C.tour) + '</small></div></div>'
      + '<div class="duelliste adv' + (qui === 1 ? ' agit' : '') + (coups[1] ? ' touche' : '') + (adv.garde ? ' garde' : '') + '" style="--ec:' + cA + '"><div class="halo"></div>' + G.MAGE(cA, false) + fl(1) + '</div>'
      + '<div class="duelliste moi' + (qui === 0 ? ' agit' : '') + (coups[0] ? ' touche' : '') + (moi.garde ? ' garde' : '') + '" style="--ec:' + cM + '"><div class="halo"></div>' + G.MAGE(cM, true) + fl(0) + '</div>'
      + (contre ? '<div class="a-choc" aria-hidden="true"></div>' : '')
      + '<div class="pv-moi">' + barre(moi.pv, moi.pvMax) + '<small>Vous ' + pips(moi) + ' · ' + moi.pv + '/' + moi.pvMax + ' PV</small>' + etatsHtml(moi) + '</div>'
      + (init ? '<div class="debut-ban"><b>Manche ' + manche + '</b><div class="jets">' + init.slice().sort((x, y) => y.total - x.total).map(j => '<span class="' + (j.k === 0 ? 'moi' : 'boss') + '"><em>' + j.total + '</em>' + esc(j.k === 0 ? 'Vous' : nomF(adv)) + '<small>d20 ' + j.d + (j.bonus ? ' + ' + j.bonus : '') + '</small></span>').join('') + '</div></div>' : '')
      + (phaseEv ? '<div class="phase-ban"><b>Manche ' + phaseEv.n + '</b><span>' + phaseEv.score[0] + ' – ' + phaseEv.score[1] + '</span><small>La foule retient son souffle.</small></div>' : '')
      + BTNS_SCENE() + '</div></div>';
    const carte = j => '<div class="carte-f' + (j.joueur ? ' moi' : '') + (qui === j.i ? ' agit' : '') + (coups[j.i] ? ' touche' : '') + (soins[j.i] ? ' soigne' : '') + '">' + banHtml(j.app, 'ban-c') + '<b>' + esc(j.joueur ? 'Vous' : nomF(j)) + '</b>' + (j.app && j.app.t ? '<em class="titre-c">' + esc(j.app.t) + '</em>' : '')
      + barre(j.pv, j.pvMax) + '<small>' + j.pv + '/' + j.pvMax + ' PV · manches ' + j.manches + '</small><span class="etats"><i class="spe' + (j.spe ? ' pret' : '') + '" title="attaque spéciale">✦</i>' + (j.garde ? '<i class="bouclier" title="en garde">⛉</i>' : '') + '<i class="fio" title="élixir">' + j.potion + '</i></span>' + fl(j.i) + '</div>';
    h += '<div class="equipe-f duo">' + carte(moi) + carte(adv) + '</div>';
    const plaque = E ? (qui === 1 ? nomF(adv) : qui === 0 ? 'Vous' : E.type === 'phase' ? 'Manche ' + evs[0].n : E.type === 'init' ? 'Initiative' : 'L’Arène') : 'À vous';
    h += '<div class="dialogue-f" data-f-suite>' + BTN_VIT() + '<span class="plaque' + (qui === 1 ? ' ko' : '') + '">' + esc(plaque) + '</span><div class="texte">' + (E || C.fin ? '' : (C.observable() ? 'À vous. Vous pouvez d’abord observer votre adversaire.' : 'À vous.')) + '</div>' + (E ? '<div class="suite-f" hidden>▸ toucher pour continuer</div>' : '') + '</div>';
    if (C.attente && !E && !C.fin) {
      if (fosse.obs) h += obsHtml();
      else { const ok = { attaquer: true, garde: true, special: moi.spe, potion: C.possible(moi, 'potion') };
        h += '<div class="f-actions">' + Object.keys(ACT_A).map(k => '<button class="f-act" data-aa="' + k + '"' + (ok[k] ? '' : ' disabled') + '><b>' + ACT_A[k][0] + '</b><small>' + (k === 'special' && !moi.spe ? 'se recharge sur un 6 au d6' : k === 'potion' && !moi.potion ? 'déjà bu' : k === 'potion' && moi.pv >= moi.pvMax ? 'PV au maximum' : detailA(k, moi, C)) + '</small></button>').join('')
          + '<button class="f-act ordre large centre obs-b" data-a-obs' + (C.observable() ? '' : ' disabled') + '><b>Observer l’adversaire</b><small>' + (C.lu ? 'déjà observé ce tour' : C.observable() ? 'action gratuite · lisez son prochain coup et parez-le' : 'action gratuite · un tour sur deux') + (C.echecs >= 1 ? ' · risque de perdre son tour ' + Math.min(60, 15 * C.echecs) + ' %' : '') + '</small></button></div>'; }
    }
    return '<article class="pane defi-pane fosse combat arene' + (x5 ? ' rapide' : '') + '">' + h + '</article>';
  }
  // ---- OBSERVER : le pictogramme du coup adverse dans un anneau qui se resserre ; toucher la bonne parade (zone dorée = contre) ----
  const ZONE = [0.6, 0.76];   // fraction du temps où l'anneau traverse la zone dorée
  const zoneObs = () => { const r = (fosse && fosse.c && fosse.c.j[0].R && fosse.c.j[0].R.amulette) || 0, e = r * AR.AMULETTE; return [Math.max(0.3, ZONE[0] - e), Math.min(0.95, ZONE[1] + e)]; };   // gravure d'amulette « Œil de joute »
  const PARADES = { bouclier: 'Bouclier', dissipation: 'Dissipation', brise: 'Brise-garde', entaille: 'Entaille' };
  function obsHtml() {
    const o = fosse.obs, el = Math.round(performance.now() - o.t0), bon = AR.COUPS[o.o.coup].parade, aide = fosse.t === 0, anim = '', ZONE = zoneObs();
    return '<div class="obs" style="--od:' + o.dur + 'ms;--odl:-' + el + 'ms"><div class="obs-anneau"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="obs-g"><stop offset=".5" stop-color="#a78bfa" stop-opacity="0"/><stop offset="1" stop-color="#a78bfa" stop-opacity=".25"/></radialGradient></defs><circle cx="50" cy="50" r="47" fill="url(#obs-g)" stroke="#c4b5fd" stroke-opacity=".4"/>'
      + '<circle cx="50" cy="50" r="' + (47 * (1 - (ZONE[0] + ZONE[1]) / 2)).toFixed(1) + '" fill="none" stroke="#fbbf24" stroke-opacity=".5" stroke-width="' + (47 * (ZONE[1] - ZONE[0])).toFixed(1) + '"/>'
      + '<circle class="obs-cercle" cx="50" cy="50" r="47" fill="none" stroke="#f5d0fe" stroke-width="2.4"/></svg>'
      + '<div class="obs-picto">' + G.COUP[o.o.picto]('#f5d0fe') + '</div></div>'
      + '<p class="obs-indice">' + (o.o.indice ? esc(o.o.indice) : 'Touchez la bonne parade quand l’anneau traverse la zone dorée.') + '</p>'
      + '<div class="obs-parades">' + Object.keys(PARADES).map(k => '<button class="obs-p' + (aide && k === bon ? ' luit' : '') + '" data-a-par="' + k + '"><i>' + G.PARADE[k]('#e9d5ff') + '</i><b>' + PARADES[k] + '</b></button>').join('') + '</div>'
      + '<div class="obs-sablier"><i></i></div></div>';
  }
  function lancerObs() {
    const C = fosse.c; if (!C.observable() || fosse.obs) return; const o = C.preparerObservation(), dur = fosse.t === 0 ? 3400 : 2400;
    fosse.obs = { o, dur, t0: performance.now() }; garderCombat(); rDefis(); const ob = document.querySelector('.obs'); if (ob && ob.scrollIntoView) ob.scrollIntoView({ block: 'center', behavior: 'instant' });
    fosse.obs.t0 = performance.now(); fosse.obs.tm = setTimeout(() => finObs('retard'), dur + 60); const st = document.querySelector('.obs'); if (st) st.style.setProperty('--odl', '0ms');
  }
  function parer(k) {
    const o = fosse.obs; if (!o) return; const f = (performance.now() - o.t0) / o.dur, bon = AR.COUPS[o.o.coup].parade === k;
    const Z = zoneObs(); finObs(!bon ? 'rate' : f >= Z[0] && f <= Z[1] ? 'parfait' : 'bon');
  }
  function finObs(res) {
    const o = fosse && fosse.obs; if (!o) return; clearTimeout(o.tm); fosse.obs = null;
    (res === 'parfait' ? Son.critique : res === 'bon' ? Son.reussite : Son.echec)(); DJ.stat(etat(), 'arene.obs.' + res);
    fileFosse(fosse.c.observer(res));
  }
  function clicArene(e) {
    const C = fosse.c; if (!C.attente) return !!e.target.closest('.fosse.combat');
    const p = e.target.closest('[data-a-par]'); if (p) { parer(p.dataset.aPar); return true; }
    if (fosse.obs) return true;
    if (e.target.closest('[data-a-obs]')) { lancerObs(); return true; }
    const a = e.target.closest('[data-aa]'); if (a && !a.disabled) { fileFosse(C.jouer(a.dataset.aa)); return true; }
    return false;
  }
  function finArene() {
    const C = fosse.c, win = C.fin === 'victoire', x = fosse.adv;
    if (!fosse.verse) {
      jourCombat(); const A = AE(), now = Date.now(); if (AR.journee(A, fosse.jour).battus[x.uid]) fosse.battu = true;
      const classe = !(win && fosse.battu) && !x.fantome, c = AR.cote(A.cote, x.cote || AR.COTE0, win), dA = classe ? c.dA : 0, dD = classe ? c.dD : 0;
      const ins = x.fantome ? 0 : AR.insignes(A, DF.semaineCle(now), fosse.t, win && classe ? 'v' : 'd'); A.cote = Math.max(0, A.cote + dA); etat().ins = (etat().ins || 0) + ins;
      const J = AR.journee(A, fosse.jour); if (win) J.battus[x.uid] = 1; else J.rev[x.uid] = now;
      A.st[win ? 'v' : 'd']++; DJ.stat(etat(), 'arene.fin.' + (win ? 'victoire' : 'defaite')); DJ.stat(etat(), 'arene.tours', C.tour); if (ins) DJ.stat(etat(), 'arene.ins.gain', ins);
      fosse.verse = { dA, ins, classe }; sauver(); garderCombat(); (win ? Son.critique : Son.echec)();
      if (!x.fantome && (classe || !win)) { const b = C.bilan(), id = AR.idDuel(monUid(), x.uid, fosse.jour, win, now);
        AR.ecrireDuel(id, { att: monUid(), def: x.uid, jour: fosse.jour, ts: now, gagne: win, dA, dD, insA: ins, t: fosse.t, saison: saisonA(), style: x.style || 'fougueux', manches: b.manches, tours: b.tours, obs: b.obs, potions: b.potions,
          pAtt: pArene(), pDef: x.p || 0, cA: A.cote - dA, cD: x.cote || AR.COTE0, gravA: Object.keys(AE().ars.g).length, gravD: Object.keys(x.grav || {}).length, paye: fosse.pay, deg: b.deg }).catch(er => console.warn('[arene] duel', er && (er.code || er.message))); }
      if (!x.fantome) majJoute().catch(er => console.warn('[arene] fiche', er && (er.code || er.message)));
    }
    const v = fosse.verse, b = C.bilan(), moi = C.j[0], adv = C.j[1], o = b.obs, rates = o.rate + o.retard;
    return '<article class="pane defi-pane fosse fin arene"><div class="res ' + (win ? 'ok' : 'ko') + '">' + (win ? 'Victoire !' : 'Défaite') + '</div>'
      + '<p style="line-height:1.6;text-align:center">' + b.manches[0] + ' manche' + (b.manches[0] > 1 ? 's' : '') + ' à ' + b.manches[1] + ' contre ' + esc(x.nom) + ', en ' + C.tour + ' tours.' + (!v.classe && !x.fantome ? ' Déjà battu aujourd’hui : victoire non classée.' : '') + '</p>'
      + '<div class="infos" style="justify-content:center">' + (v.dA ? bulle('cote ' + (v.dA > 0 ? '+' : '') + v.dA + ' → ' + AE().cote, v.dA > 0 ? 'ok' : 'ko') : '') + (v.ins ? bulle('+' + v.ins + ' Insignes', 'vio') : '') + (x.fantome ? bulle('adversaire fantôme : rien n’est compté', 'cy') : '') + '</div>'
      + '<table class="kiki"><tr><th></th><th>Dégâts</th><th>Coups</th><th>Touchés</th><th>Gardes</th></tr>' + [moi, adv].map(j => '<tr><td>' + esc(j.joueur ? 'Vous' : nomF(j)) + '</td><td>' + j.kiki.deg + '</td><td>' + j.kiki.coups + '</td><td>' + j.kiki.touches + '</td><td>' + j.kiki.gardes + '</td></tr>').join('') + '</table>'
      + '<p class="dim sm" style="text-align:center">Observer : ' + o.parfait + ' contre' + (o.parfait > 1 ? 's' : '') + ' · ' + o.bon + ' lecture' + (o.bon > 1 ? 's' : '') + ' · ' + rates + ' ratée' + (rates > 1 ? 's' : '') + (o.perdus ? ' (' + o.perdus + ' tour' + (o.perdus > 1 ? 's' : '') + ' perdu' + (o.perdus > 1 ? 's' : '') + ')' : '') + '</p>'
      + '<button class="cta" data-f-retour style="margin-top:12px">Sortir</button></article>';
  }
  async function histArene() {
    ouvrir('Mes duels de la saison', '<p class="dim sm">Chargement…</p>');
    try { const L = (await AR.mesDuels(monUid(), saisonA())).sort((a, b) => b.ts - a.ts), R = (await AR.duelsRecus(monUid(), saisonA())).sort((a, b) => b.ts - a.ts);
      const ligne = (d, att) => { const ok = att ? d.gagne : !d.gagne; return '<div class="a-h ' + (ok ? 'ok' : 'ko') + '"><b>' + (ok ? 'Victoire' : 'Défaite') + '</b><span>' + (att ? 'attaque' : 'défense') + ' · ' + esc(d.jour) + ' · ' + (d.manches || []).join('–') + '</span><small>' + (att ? 'cote ' + (d.dA > 0 ? '+' : '') + d.dA : d.gagne ? '' : 'cote +' + d.dD) + '</small></div>'; };
      ouvrir('Mes duels de la saison', '<div class="lbl-m">En attaque (' + L.length + ')</div>' + (L.map(d => ligne(d, true)).join('') || '<p class="dim sm">Aucun duel.</p>') + '<div class="lbl-m">En défense (' + R.length + ')</div>' + (R.map(d => ligne(d, false)).join('') || '<p class="dim sm">Personne ne vous a encore défié.</p>') + '<div class="mpied"><button class="btn" data-fermer>Fermer</button></div>', { remplace: true });
    } catch (e) { ouvrir('Mes duels de la saison', '<p class="dim sm">Historique injoignable pour l’instant.</p><div class="mpied"><button class="btn" data-fermer>Fermer</button></div>', { remplace: true }); }
  }
  // Mage › Arène : style de défense (modifiable à tout moment)
  // ---- FIN DE SAISON (phase 5) : trophée et sceau de la ligue, bilan, palmarès ----
  const RUNE_L = ['ᛒ', 'ᛊ', 'ᛟ', 'ᚨ'];
  let nTro = 0;
  function trophee(l, cl) {
    const c = AR.LIGUES[l].c, id = 'tro' + (nTro++), D = 'rgba(8,11,20,.92)', T = a => 'stroke="' + c + '" stroke-opacity="' + a + '" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"';
    return '<svg class="' + (cl || 'trophee') + '" style="--lg:' + c + '" viewBox="0 0 64 72" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity=".45"/><stop offset=".55" stop-color="' + c + '" stop-opacity=".08"/><stop offset="1" stop-color="' + c + '" stop-opacity=".25"/></linearGradient></defs>'
      + '<path d="M18 14 Q6 14 7 24 Q8 33 20 34 M46 14 Q58 14 57 24 Q56 33 44 34" fill="none" ' + T(.6) + '/>'
      + '<path d="M16 8 H48 V22 Q48 40 32 44 Q16 40 16 22 Z" fill="' + D + '" ' + T(.85) + '/><path d="M16 8 H48 V22 Q48 40 32 44 Q16 40 16 22 Z" fill="url(#' + id + ')"/>'
      + '<path d="M20 12 H44" ' + T(.4) + '/><path d="M21 16 Q21 30 27 36" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.2" stroke-linecap="round"/>'
      + '<text x="32" y="30" text-anchor="middle" font-size="12" font-family="serif" fill="' + c + '" fill-opacity=".9">' + RUNE_L[l] + '</text>'
      + '<path d="M29 44 V52 H35 V44" fill="' + D + '" ' + T(.7) + '/><path d="M22 52 H42 L45 60 H19 Z" fill="' + D + '" ' + T(.8) + '/><path d="M16 60 H48 V64 H16 Z" fill="' + D + '" ' + T(.6) + '/>'
      + '<path d="M26 56 H38" ' + T(.35) + '/></svg>';
  }
  // sceau du Livret : anneau de runes + rune de la ligue
  const sceau = (l, s) => { const c = AR.LIGUES[l].c; return '<span class="sceau" style="--lg:' + c + '" title="' + esc(s + ' · ligue ' + AR.LIGUES[l].nom) + '"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="rgba(8,11,20,.9)" stroke="' + c + '" stroke-opacity=".75" stroke-width="1.3"/><circle cx="20" cy="20" r="13" fill="none" stroke="' + c + '" stroke-opacity=".35" stroke-dasharray="1.5 2.5"/><text x="20" y="24.5" text-anchor="middle" font-size="12" font-family="serif" fill="' + c + '">' + RUNE_L[l] + '</text></svg><small>' + esc(s.replace('·essai', '*')) + '</small></span>'; };
  const nomSaison = s => 'saison ' + Math.floor(AR.sNum(s)) + (/essai/.test(s) ? ' (essai)' : '');
  function montrerBilan() {
    const A = AE(), b = A.bilan; if (!b) return; A.bilanVu = b.s; sauver();
    const L = AR.LIGUES[b.ligue], AP = window.DjApparence, nomApp = k => { const [t, x] = k.split('.'), d = AP && AP.def(t, x); return d ? (t === 'titre' ? 'titre « ' + d.nom + ' »' : t === 'de' ? 'dé « ' + d.nom + ' »' : d.nom) : k; };
    ouvrir('Fin de la ' + nomSaison(b.s) + ' des Joutes', '<div class="bilan-s" style="--lg:' + L.c + '"><div class="bilan-tro">' + trophee(b.ligue, 'trophee grand') + '</div>'
      + '<p class="bilan-l">Ligue <b>' + L.nom + '</b></p><div class="antre-stats"><div><b>' + b.cote + '</b><small>cote finale</small></div><div><b>' + b.joues + '</b><small>duels</small></div><div><b>' + b.v + '</b><small>victoires</small></div><div><b>' + b.dv + '</b><small>défenses tenues</small></div></div>'
      + (b.ok ? '<div class="lbl-m">Récompenses</div><ul class="bilan-r">' + (b.ins ? '<li>' + insIc() + ' <b>+' + b.ins + '</b> Insignes</li>' : '') + b.app.map(k => '<li>✦ ' + esc(nomApp(k)) + '</li>').join('') + '<li>Trophée et sceau de la ligue ' + L.nom + ' au palmarès</li></ul>'
        : '<p class="dim sm" style="text-align:center;line-height:1.6">' + (b.joues ? 'Il fallait ' + AR.SAISON_MIN + ' duels pour les récompenses. Votre trophée entre tout de même au palmarès.' : 'Vous n’avez pas jouté cette saison.') + '</p>')
      + '<p class="bilan-n">Nouvelle saison : votre cote repart à <b>' + b.nouvelle + '</b> (à mi-chemin de 1 000).</p>'
      + '<button class="btn pri" data-fermer style="width:100%;margin-top:8px">Entrer dans la nouvelle saison</button></div>', {});
  }
  function verifierSaison() {
    const A = AE(), b = AR.cloture(A, etat(), saisonA()); if (b) { DJ.stat(etat(), 'arene.saison.' + b.ligue); sauver(); majJoute().catch(() => {}); }
    if (AR.bilanAMontrer(A) && !document.querySelector('.bilan-s')) setTimeout(montrerBilan, 400);
  }
  const palmHtml = A => A.palm.length ? '<div class="palm">' + A.palm.slice(-8).map(x => '<div class="palm-t" title="' + esc(nomSaison(x.s) + ' · ' + AR.LIGUES[x.l].nom + ' · cote ' + x.c) + '">' + trophee(x.l, 'trophee') + '<small>' + esc(x.s.replace('·essai', '*')) + '</small></div>').join('') + '</div>' : '';
  function arenePane() {
    if (!AR) return ''; const A = AE();
    return '<div class="pane" id="arene-pane"><div class="mage-barre"><h2>Arène</h2><span class="dim sm">cote ' + A.cote + ' · ' + (etat().ins || 0) + ' Insignes</span></div><button class="a-style" data-act="a-style"><b>Style de défense' + (A.style ? ' : ' + AR.STYLES[A.style].nom : '') + '</b><small>' + (A.style ? esc(AR.STYLES[A.style].txt) : 'pas encore inscrit aux Joutes (onglet Défis › L’Arène)') + '</small></button>' + (A.palm.length ? '<div class="lbl-m">Palmarès</div>' + palmHtml(A) : '') + '</div>';
  }
  function choisirStyle() {
    const A = AE(); ouvrir('Style de défense', '<p class="dim" style="line-height:1.6">Quand un joueur vous défie, l’Académie pilote votre mage ainsi :</p><div class="a-styles">' + Object.keys(AR.STYLES).map(k => '<button class="a-style' + (A.style === k ? ' on' : '') + '" data-st="' + k + '"><b>' + AR.STYLES[k].nom + '</b><small>' + esc(AR.STYLES[k].txt) + '</small></button>').join('') + '</div>',
      { click: ev => { const b = ev.target.closest('[data-st]'); if (!b) return; A.style = b.dataset.st; DJ.stat(etat(), 'arene.style.' + A.style); sauver(); fermer(); majJoute().catch(() => {}); rendre(); } });
  }
  // =====================================================================
  // REGISTRE DE LA TOUR + LIVRET D'ACADÉMIE (Défis, phase 3b) — registre.js (DjRegistre)
  // =====================================================================
  const RG = window.DjRegistre;
  const reg = { ma: null, pret: false, enCours: false, liste: null, lu: 0 };
  const semF = () => DF.semaineCle(Date.now());
  const monUid = () => (window.auth && auth.currentUser && auth.currentUser.uid) || '';
  const votesTxt = N => (N && N.n) + ' vote' + (N && N.n > 1 ? 's' : '');
  const fosseMaxF = () => { const v = etat().defis.fosseMax; return typeof v === 'number' ? v : -1; };
  // un compagnon mage déjà choisi qui ne convient plus au niveau sélectionné (trop faible / trop puissant)
  const horsNiveau = () => { const a = fosseAllies.find(x => x.fp && !FO.recrutable(fosseNiv, x.fp.p || 0).ok); return a ? a.fp.nom + ' est ' + FO.recrutable(fosseNiv, a.fp.p || 0).raison + ' : changez de compagnon.' : ''; };
  const coutPnj = n => fosseAllies.filter(a => a.pnj != null).length * FO.prixPnj(n);
  // un allié de l'équipe → membre de combat (mage d'un joueur : fiche recalculée depuis ses objets, Démotivé −15 %, puis Voile du niveau)
  function allieMembre(a, n) {
    const plaf = FO.NIVEAUX[n].plafond;
    if (a.fp) { const fp = a.fp, demot = RG.demotive(fp, Date.now()), f0 = M.fiche(equipDe(fp.eq || {}, fp.besace || []), fp.rang || 1, fp.ecole || null);
      return { nom: fp.nom, f: FO.voile(RG.ficheDe(f0, demot), plaf), trait: fp.trait || [...f0.traits][0] || null, pj: true, uid: fp.uid, fp, demot, app: fp.app || null }; }
    const m = FO.pnj(n, a.pnj); m.f = FO.voile(m.f, plaf); return m;
  }
  function ficheJoueur() { const f = fiche(); return { nom: ext.pseudo || 'Mage', ecole: ext.ecole, ecole2: ext.ecole2, rang: ext.rang, eq: eqLegal(S.eq, f.dormants), besace: S.besace.slice(), p: FO.puissance(f), app: apPub() }; }
  // à chaque visite : lire sa fiche, compter ses engagements (paiement : 1 fragment par jour engagé, puis quelques PO), se « remotiver »
  async function chargerRegistre() {
    if (!RG || reg.enCours || !monUid() || !window.getDocs) return; reg.enCours = true;
    try {
      reg.ma = await RG.lireFiche(monUid());
      if (reg.ma && RG.inscrit(reg.ma, semF())) {
        const engs = await RG.mesEngagements(monUid(), DJ.jourCle(Date.now() - 14 * 864e5)), g = RG.agreger(etat().defis.reg, engs, reg.ma, Date.now());
        if (g.fr) DJ.gagnerFragments(etat(), g.fr); if (g.po) DJ.gagnerPO(etat(), g.po);
        if (g.fr || g.po) { sauver(); toastCmd('Votre mage a été engagé au Registre : ' + (g.fr ? '+' + g.fr + ' fragment' + (g.fr > 1 ? 's' : '') : '') + (g.fr && g.po ? ' · ' : '') + (g.po ? '+' + g.po + ' PO' : '')); }
        await majMaFiche(true);
      }
    } catch (e) { console.warn('[registre] chargement', e && (e.code || e.message)); }
    reg.pret = true; reg.enCours = false; if (ecran === 'defis') rDefis();
  }
  async function majMaFiche(force) {
    if (!RG || !reg.ma || !RG.inscrit(reg.ma, semF())) return; const m = ficheJoueur(), sig = RG.signature(m.eq, m.besace);
    if (!force && sig === reg.ma.sig && JSON.stringify(m.app) === JSON.stringify(reg.ma.app || null) && Date.now() - (reg.ma.vu || 0) < 3600e3) return;
    RG.majFiche(reg.ma, m, Date.now()); try { await RG.ecrireFiche(monUid(), reg.ma); } catch (e) { console.warn('[registre] fiche', e && (e.code || e.message)); }
  }
  // chandelle éteinte (Démotivé) : mèche fumante, fumée qui monte (coupée en Mode optimisé / mouvement réduit)
  const chandelle = () => '<svg class="chandelle" viewBox="0 0 16 20" aria-label="démotivé"><path class="fumee" d="M8 6 Q6 4 8 2.5 Q10 1 8 0" fill="none" stroke="#94a3b8" stroke-opacity=".7" stroke-width=".9" stroke-linecap="round"/><path d="M8 6 V8" stroke="#475569" stroke-width="1"/><rect x="5" y="8" width="6" height="9" rx="1" fill="rgba(10,14,26,.9)" stroke="#94a3b8" stroke-opacity=".7"/><path d="M3 17.5 H13" stroke="#94a3b8" stroke-opacity=".6" stroke-linecap="round"/></svg>';
  function monRegistreHtml(e) {
    if (!RG) return ''; if (!reg.pret) return '<div class="inscr-f"><span class="dim sm">Ouverture du Registre de la Tour…</span></div>';
    if (RG.inscrit(reg.ma, semF())) return '<div class="inscr-f ok"><span>Votre mage est inscrit au Registre cette semaine' + (reg.ma.semN ? ' · engagé ' + reg.ma.semN + ' fois' : '') + '.</span><button class="btn mini" data-mon-livret>Mon Livret</button></div>';
    return '<div class="inscr-f"><span><b>Inscription obligatoire</b> : pour descendre dans la Fosse, inscrivez votre mage au Registre de la Tour cette semaine (les autres joueurs pourront l’engager).</span><button class="btn mini pri" data-f-inscrire>Inscrire mon mage</button></div>';
  }
  // Mage › Fosse (curseur « Fosse ») : l'inscription au Registre et le trait de prédilection
  function fossePane() {
    if (!RG) return ''; const ins = RG.inscrit(reg.ma, semF()), tr = ins && reg.ma.trait;
    return '<div class="pane" id="fosse-pane"><div class="mage-barre"><h2>Fosse</h2><span class="dim sm">Registre de la Tour</span></div><button class="a-style" data-act="f-trait"><b>Trait de prédilection' + (tr ? ' : ' + esc(T_(tr)) : '') + '</b><small>' + (ins ? 'Inscrit cette semaine : les autres mages peuvent l’engager. Touchez pour changer de trait.' : 'Pas encore inscrit cette semaine (obligatoire pour descendre dans la Fosse).') + '</small></button></div>';
  }
  function inscrire() {
    if (!RG) return; const f = fiche(), tr = RG.traitsProposes(f); let choix = reg.ma && tr.includes(reg.ma.trait) ? reg.ma.trait : tr[0] || null;
    const chips = () => tr.map(t => '<button data-trait="' + t + '" class="' + (t === choix ? 'on' : '') + '">' + esc(T_(t)) + '</button>').join('');
    ouvrir('Registre de la Tour', '<p style="line-height:1.6">Inscrivez votre mage pour la semaine : les autres mages pourront l’engager dans leur équipe à la Fosse. Chaque jour où il est engagé vous rapporte <b>1 fragment</b> (puis quelques PO).</p>'
      + '<span class="lbl-m">Son trait de prédilection</span>' + (tr.length ? '<div class="chips-cat" id="tr-chips">' + chips() + '</div>' : '<p class="dim sm">Votre équipement ne donne aucun trait.</p>')
      + '<div class="infos" style="margin-top:8px">' + bulle('Puissance ' + FO.puissance(f), 'vio') + bulle('avec votre équipement Fosse actuel', '') + '</div>'
      + '<p class="sm" style="color:var(--or2);line-height:1.5">' + chandelle() + ' Sans visite pendant 24 h, votre mage se <b>démotive</b> : −15 % quand il est engagé. Une visite suffit à le remotiver.</p>'
      + '<div class="mpied"><button class="btn" data-fermer>Annuler</button><button class="btn pri" data-ins-ok>Inscrire mon mage</button></div>', {
      click: async ev => { const c = ev.target.closest('[data-trait]'); if (c) { choix = c.dataset.trait; $('tr-chips').innerHTML = chips(); return; }
        if (!ev.target.closest('[data-ins-ok]')) return; const now = Date.now(), fp = reg.ma || { meneur: 0, allie: 0, notes: { s: 0, n: 0 }, notesEq: { s: 0, n: 0 } };
        RG.majFiche(fp, ficheJoueur(), now); fp.sem = semF(); fp.ins = now; fp.trait = choix; fp.semN = 0; fp.semSem = fp.sem;
        try { await RG.ecrireFiche(monUid(), fp); reg.ma = fp; Son.critique(); fermer(); rDefis(); } catch (e) { console.warn('[registre] inscription', e && (e.code || e.message)); ouvrir('Registre de la Tour', '<p>Le Registre est injoignable pour l’instant. Réessayez dans un moment.</p>'); } } });
  }
  // RECRUTER UN COMPAGNON : mages des joueurs (Registre, gratuit) + étudiants de l'Académie (PO payées à l'ENTRÉE du combat), filtres + recherche
  async function ouvrirRegistre(slot) {
    ouvrir('Recruter un compagnon', '<p class="dim">Ouverture du Registre de la Tour…</p>', { ephemere: true });
    let err = false; try { if (!reg.liste || Date.now() - reg.lu > 60e3) { reg.liste = (await RG.liste(semF())).map(vraie); reg.lu = Date.now(); } } catch (e) { err = true; reg.liste = reg.liste || []; }
    const autre = fosseAllies[1 - slot], pris = autre && autre.fp ? autre.fp.uid : null, pnjPris = autre && autre.pnj != null ? autre.pnj : -1, now = Date.now(), fav = new Set(S.favoris || []), N = FO.NIVEAUX[fosseNiv];
    const mages = RG.trier(reg.liste.filter(m => m.uid !== monUid() && m.uid !== pris), S.favoris, N.conseil, now);
    const etudiants = [0, 1, 2, 3, 4, 5].filter(k => k !== pnjPris).map(k => Object.assign(FO.pnj(fosseNiv, k), { k }));
    let filtre = 'tous', q = '';
    const ok = (txt) => !q || txt.toLowerCase().includes(q);
    const liste = () => {
      const M = filtre === 'etudiants' ? [] : mages.filter(m => ok(m.nom + ' ' + (ECOLES[m.ecole] || '') + ' ' + (ECOLES[m.ecole2] || '') + ' ' + T_(m.trait || ''))), E = filtre === 'mages' ? [] : etudiants.filter(m => ok(m.nom + ' ' + T_(m.trait)));
      return (filtre !== 'etudiants' ? '<div class="lbl-m">Mages du Registre · gratuit</div>' + (M.length ? '<div class="registre">' + M.map(m => { const note = RG.moyenne(m.notes), dm = RG.demotive(m, now);
          const rc = FO.recrutable(fosseNiv, m.p || 0);
          return '<button class="reg-carte' + (dm ? ' demot' : '') + (rc.ok ? '' : ' off') + '" data-mage="' + m.uid + '"' + (rc.ok ? '' : ' disabled') + '><b>' + (fav.has(m.uid) ? '<span class="fav">★</span> ' : '') + (dm ? chandelle() + ' ' : '') + esc(m.nom) + '</b><small>' + (nomEcoles(m)) + ' · rang ' + (m.rang || 1) + ' · trait « ' + esc(T_(m.trait || '—')) + ' »</small>'
            + '<span class="reg-p">' + (m.p || 0) + '<small>Puissance</small></span><span class="reg-n">' + (note ? '★ ' + note.toFixed(1).replace('.', ',') + ' · ' + votesTxt(m.notes) + (RG.ecart(m) ? ' ⚠' : '') : 'pas de note') + (m.semN ? ' · engagé ' + m.semN + '×' : '') + '</span>' + (rc.ok ? '' : '<span class="hors-niv">' + esc(rc.raison) + '</span>') + '</button>'; }).join('') + '</div>'
          : '<p class="dim sm">' + (err ? 'Le Registre est injoignable pour l’instant.' : 'Aucun mage trouvé.') + '</p>') : '')
        + (filtre !== 'mages' ? '<div class="lbl-m">Étudiants de l’Académie</div>' + (E.length ? '<div class="registre">' + E.map(m => '<button class="reg-carte pnj" data-pnj-k="' + m.k + '"><b>' + esc(m.nom) + '</b><small>trait « ' + esc(T_(m.trait)) + ' » · ne reçoit ni note ni fragment</small>'
          + '<span class="reg-p">' + FO.puissance(m.f) + '<small>Puissance</small></span><span class="cout-pnj">' + G.ICO.po(OR).replace('<svg', '<svg class="ic-po"') + FO.prixPnj(fosseNiv) + ' PO <em>payés à l’entrée du combat</em></span></button>').join('') + '</div>' : '<p class="dim sm">Aucun étudiant trouvé.</p>') : '');
    };
    const corps = () => '<input class="recherche" id="rec-q" placeholder="Rechercher un nom, une école, un trait…" value="' + esc(q) + '"><div class="chips-cat" id="rec-f">' + [['tous', 'Tous'], ['mages', 'Mages'], ['etudiants', 'Étudiants']].map(([k, l]) => '<button data-rf="' + k + '" class="' + (filtre === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div><div id="rec-l">' + liste() + '</div>';
    ouvrir('Recruter un compagnon', corps(), { remplace: true,
      input: ev => { if (ev.target.id === 'rec-q') { q = ev.target.value.trim().toLowerCase(); $('rec-l').innerHTML = liste(); } },
      click: ev => { const f = ev.target.closest('[data-rf]'); if (f) { filtre = f.dataset.rf; document.querySelectorAll('#rec-f button').forEach(b => b.classList.toggle('on', b === f)); $('rec-l').innerHTML = liste(); return; }
        const b = ev.target.closest('[data-mage]'); if (b) { ouvrirLivret(reg.liste.find(m => m.uid === b.dataset.mage), { slot }); return; }
        const p = ev.target.closest('[data-pnj-k]'); if (p) { fosseAllies[slot] = { pnj: +p.dataset.pnjK }; Son.reussite(); fermer(); rDefis(); } } });
  }
  // LIVRET D'ACADÉMIE : carte d'identité recto (PvE) / verso (Joutes), Inspecter, favori, Engager, Partager
  // emblèmes des deux faces du Livret : la Tour (expéditions, Fosse, Registre) au recto, les épées croisées des Joutes au verso
  const LV_EMB = {
    tour: '<svg viewBox="0 0 48 48"><path d="M17 42 V18 L24 8 L31 18 V42 Z" fill="rgba(10,14,26,.9)" stroke="#e8b04a" stroke-opacity=".75" stroke-width="1.3" stroke-linejoin="round"/><path d="M13 42 H35 M20 24 H28 M24 24 V30" stroke="#e8b04a" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/><circle cx="24" cy="15" r="1.8" fill="#fde68a"/></svg>',
    joute: '<svg viewBox="0 0 48 48"><path d="M10 38 L34 10 M38 38 L14 10" stroke="#f87171" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/><path d="M8 34 l6 6 M40 34 l-6 6 M30 10 h6 v6 M18 10 h-6 v6" stroke="#fca5a5" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round" fill="none"/><circle cx="24" cy="24" r="3" fill="rgba(10,14,26,.9)" stroke="#f87171" stroke-opacity=".8"/></svg>'
  };
  function ouvrirLivret(fp, opt) {
    opt = opt || {}; const now = Date.now(), note = RG.moyenne(fp.notes), noteEq = RG.moyenne(fp.notesEq), dm = RG.demotive(fp, now), fav = (S.favoris || []).includes(fp.uid);
    const objs = Object.keys(fp.eq || {}).map(k => byId[fp.eq[k]]).concat((fp.besace || []).map(id => byId[id])).filter(Boolean);
    const ap = fp.app || null, tete = sous => '<div class="lv-tete' + (ap && ap.b ? ' avec-ban' : '') + '">' + banHtml(ap, 'lv-ban') + '<div><b>' + (dm ? chandelle() + ' ' : '') + esc(fp.nom) + '</b>' + (ap && ap.t ? '<em class="lv-titre">' + esc(ap.t) + '</em>' : '') + '<span>' + sous + '</span></div></div>';
    const recto = tete(nomEcoles(fp) + ' · rang ' + (fp.rang || 1))
      + '<div class="lv-stats"><div><b>' + (fp.p || 0) + '</b><small>Puissance</small></div><div><b>' + (note ? '★ ' + note.toFixed(1).replace('.', ',') : '—') + '</b><small>' + (fp.notes && fp.notes.n ? fp.notes.n + ' note' + (fp.notes.n > 1 ? 's' : '') : 'pas de note') + '</small></div><div><b>' + (noteEq ? '★ ' + noteEq.toFixed(1).replace('.', ',') : '—') + '</b><small>équipement actuel</small></div></div>'
      + (RG.ecart(fp) ? '<p class="sm" style="color:var(--or2)">⚠ Équipement très changé depuis ses notes : à vérifier.</p>' : '')
      + (dm ? '<p class="sm" style="color:#94a3b8">' + chandelle() + ' Démotivé : pas venu depuis plus de 24 h (−15 % s’il est engagé).</p>' : '')
      + '<div class="infos">' + bulle('trait « ' + T_(fp.trait || '—') + ' »', 'vio') + bulle('Meneur ' + (fp.meneur || 0), '') + bulle('Allié ' + (fp.allie || 0), '') + bulle('engagé ' + (fp.semN || 0) + '× cette semaine', '') + '</div>'
      + '<div class="lv-objets">' + objs.map(o => '<span style="--rc:' + RC[o.rarete] + '" title="' + esc(o.nom) + '">' + img(o) + '</span>').join('') + '</div>'
      + '<div id="lv-inspect" hidden>' + objs.map(o => '<div class="eq-ligne" style="--rc:' + RC[o.rarete] + '">' + img(o) + '<span class="n"><b>' + esc(o.nom) + '</b><span>' + o.rarete + (o.quete.traits.length ? ' · ' + o.quete.traits.map(T).join(', ') : '') + '</span></span></div>').join('') + '</div>'
      + '<p class="dim sm" style="margin:8px 0 0">Retournez le Livret pour ses Joutes à l’Arène.</p>';
    const verso = tete('Joutes de l’Académie') + (ap && ap.dc ? '<div class="lv-de"><i>' + G.D20(ap.dc) + '</i><span>dé de duel</span></div>' : '') + '<div id="lv-joutes"><p class="dim sm">Lecture des Joutes…</p></div>';
    if (AR && fp.uid) setTimeout(() => AR.lireJoute(fp.uid).then(vraie).then(j => { const el = $('lv-joutes'); if (!el) return;
      if (!j || j.saison !== saisonA()) { el.innerHTML = '<p class="dim" style="line-height:1.6">Pas encore inscrit aux Joutes cette saison.</p>' + (j && Array.isArray(j.palm) && j.palm.length ? '<div class="sceaux">' + j.palm.map(x => sceau(Math.max(0, Math.min(3, +x.l || 0)), String(x.s || ''))).join('') + '</div>' : ''); return; }
      const l = AR.LIGUES[AR.ligue(j.cote || 0)], A = opt.moi ? AE() : null;
      el.innerHTML = '<div class="lv-ligue" style="--lg:' + l.c + '"><b>' + (j.cote || 0) + '</b><span>cote · ligue ' + l.nom + '</span></div><div class="antre-stats"><div><b>' + (A ? A.st.v : '—') + '</b><small>victoires</small></div><div><b>' + (j.dv || 0) + '</b><small>défenses tenues</small></div><div><b>' + (j.p || 0) + '</b><small>Puissance d’Arène</small></div><div><b>' + esc(AR.TRANCHES[AR.tranche(j.p || 0)].nom) + '</b><small>tranche</small></div></div>'
        + (Array.isArray(j.palm) && j.palm.length ? '<div class="sceaux">' + j.palm.map(x => sceau(Math.max(0, Math.min(3, +x.l || 0)), String(x.s || ''))).join('') + '</div>' : '')
        + (opt.moi ? '<p class="dim sm">Style de défense : <b>' + esc((AR.STYLES[j.style] || {}).nom || '—') + '</b> (modifiable dans Mage › Arène).</p>' : '');
    }).catch(() => { const el = $('lv-joutes'); if (el) el.innerHTML = '<p class="dim sm">Joutes injoignables.</p>'; }), 0);
    ouvrir('Livret d’Académie', '<div class="livret" id="livret"><div class="lv-face recto"><span class="lv-sceau-face" aria-hidden="true">' + LV_EMB.tour + '</span>' + recto + '</div><div class="lv-face verso"><span class="lv-sceau-face" aria-hidden="true">' + LV_EMB.joute + '</span>' + verso + '</div></div>'
      + '<div class="mpied haut" style="flex-wrap:wrap"><button class="btn" data-lv-tourner>Retourner</button><button class="btn" data-lv-inspect>Inspecter</button>' + (opt.moi ? '' : '<button class="btn" data-lv-fav>' + (fav ? '★ Favori' : '☆ Favori') + '</button>') + '' + (opt.moi ? '<button class="btn" data-lv-partage>Partager</button>' : '') + '' + (opt.slot != null ? '<button class="btn pri" data-lv-engager>Engager</button>' : '') + '</div>', { remplace: !!opt._r,
      click: ev => {
        if (ev.target.closest('[data-lv-tourner]')) { const v = $('livret').classList.toggle('verso-on'); $('lv-inspect').hidden = true; const bi = document.querySelector('[data-lv-inspect]'); if (bi) bi.hidden = v; return; }
        if (ev.target.closest('[data-lv-inspect]')) { if ($('livret').classList.contains('verso-on')) return; const x = $('lv-inspect'); x.hidden = !x.hidden; return; }
        if (ev.target.closest('[data-lv-fav]')) { const F = S.favoris = (S.favoris || []).filter(u => u !== fp.uid); if (!fav) F.push(fp.uid); sauver(); ouvrirLivret(fp, Object.assign({}, opt, { _r: true })); return; }
        if (ev.target.closest('[data-lv-partage]')) { partager(fp); return; }
        if (ev.target.closest('[data-lv-engager]')) { fosseAllies[opt.slot] = { fp }; Son.reussite(); fermer(); rDefis(); }
      } });
  }
  function partager(fp) {
    const objs = {}; OBJETS.forEach(o => { objs[o.id] = o; }); const base = Object.assign({}, fp, { ecoleNom: ECOLES[fp.ecole], slots: Object.fromEntries(POUPEE.map(x => [x[0], x[2]])) });
    let mode = 'discord';
    const corps = () => '<div class="onglets"><button data-pm="discord" class="' + (mode === 'discord' ? 'on' : '') + '">Discord</button><button data-pm="brut" class="' + (mode === 'brut' ? 'on' : '') + '">Texte brut</button></div>'
      + '<textarea class="partage" id="pt-txt" readonly rows="10">' + esc(RG.partage(base, objs, mode === 'discord')) + '</textarea><div class="mpied"><button class="btn pri" data-pt-copier>Copier</button></div>'
      + (mode === 'discord' ? '<p class="dim sm">À coller sur Discord : les couleurs s’affichent sur ordinateur (pas sur l’application mobile).</p>' : '');
    ouvrir('Partager le Livret', corps(), { click: ev => { const m = ev.target.closest('[data-pm]'); if (m) { mode = m.dataset.pm; $('f-corps').innerHTML = corps(); return; }
      if (ev.target.closest('[data-pt-copier]')) { const t = RG.partage(base, objs, mode === 'discord'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { ev.target.textContent = 'Copié !'; }, () => { $('pt-txt').select(); document.execCommand('copy'); ev.target.textContent = 'Copié !'; }); } } });
  }
  function reclamerAntre() {
    const now = Date.now(), r = DF.reclamer(etat().defis, now, ctxDefis(), OBJETS); if (!r) return;
    DJ.gagnerFragments(etat(), r.fr); DJ.gagnerPO(etat(), r.po); DJ.stat(etat(), 'antre.recu'); if (r.objet) DJ.stat(etat(), 'antre.relique'); sauver(); Son.critique();
    const o = r.objet ? byId[r.objet.id.replace(/c$/, '')] : null, chroma = r.objet && /c$/.test(r.objet.id);
    ouvrir('Le Fléau est terrassé !', '<p style="line-height:1.6">L’Académie a vaincu le Fléau de la semaine. Votre part du butin :</p>'
      + (o ? '<div class="eq-ligne" style="--rc:' + RC.L + ';margin:10px 0">' + img(o) + '<span class="n"><b style="color:var(--rc)">' + esc(o.nom) + (chroma ? ' ✦ chromatique' : '') + '</b><span>Relique légendaire · arrive dans votre inventaire du Coffre</span></span></div>' : '')
      + '<ul class="antre-cond">' + (r.cles ? '<li class="ok"><i>✓</i><span>' + r.cles + ' clés (en fragments)</span></li>' : '') + '<li class="ok"><i>✓</i><span>+' + r.fr + ' fragments au total</span></li><li class="ok"><i>✓</i><span>+' + r.po + ' PO</span></li></ul>'
      + '<p class="dim sm">Les fragments et la relique sont récupérés par le Coffre à sa prochaine ouverture.</p><div class="mpied"><button class="btn pri" data-fermer>Merveilleux</button></div>');
    rDefis();
  }
  if ($('defis-corps')) $('defis-corps').addEventListener('click', e => {
    const d = e.target.closest('[data-defi]'); if (d) { if (!fosse) defisSel = d.dataset.defi; rDefis(); return; }
    const fn = e.target.closest('[data-fniv]'); if (fn) { fosseNiv = +fn.dataset.fniv; rDefis(); return; }
    const fp = e.target.closest('[data-f-pnj]'); if (fp) { const i = +fp.dataset.fPnj, autre = fosseAllies[1 - i].pnj; let k = ((fosseAllies[i].pnj == null ? -1 : fosseAllies[i].pnj) + 1) % 6; if (k === autre) k = (k + 1) % 6; fosseAllies[i] = { pnj: k }; rDefis(); return; }
    const fr = e.target.closest('[data-f-reg]'); if (fr) { ouvrirRegistre(+fr.dataset.fReg); return; }
    const lv = e.target.closest('[data-livret]'); if (lv && fosseAllies[+lv.dataset.livret].fp) { ouvrirLivret(fosseAllies[+lv.dataset.livret].fp, {}); return; }
    if (e.target.closest('[data-f-inscrire]')) { inscrire(); return; }
    if (e.target.closest('[data-mon-livret]')) { if (reg.ma) ouvrirLivret(Object.assign({ uid: monUid() }, reg.ma), { moi: true }); return; }
    const nt = e.target.closest('[data-note]'); if (nt && fosse) { const [uid, n] = nt.dataset.note.split('|'); noterF(uid, +n); rDefis(); return; }
    if (e.target.closest('[data-f-mage]')) { changerCat('fosse'); aller('mage'); return; }
    if (e.target.closest('[data-f-entrer]')) { entrerFosse(); return; }
    const as = e.target.closest('[data-a-style]'); if (as) { AE().style = as.dataset.aStyle; DJ.stat(etat(), 'arene.inscription'); sauver(); Son.reussite(); majJoute().then(() => chargerArene(true)).catch(er => console.warn('[arene] inscription', er && (er.code || er.message))); rDefis(); tutoEvent('a-style'); return; }
    const ad = e.target.closest('[data-a-defi]'); if (ad) { defierA(ad.dataset.aDefi); return; }
    if (e.target.closest('[data-a-hist]')) { histArene(); return; }
    if (e.target.closest('[data-a-recharger]')) { chargerArene(true); return; }
    if (fosse && clicCombat(e)) return;
    if (e.target.closest('[data-f-retour]')) { const C = fosse && !fosse.arene && fosse.c, reste = C && notable() ? C.eq.filter(m => m.uid && !fosse.notes[m.uid]) : [];
      if (reste.length && !fosse.relance) { fosse.relance = true; const corps = () => '<p style="line-height:1.6">Vos compagnons attendent votre avis ! Chaque note vous rapporte <b>+' + FO.PO_VOTE + ' PO</b>.</p>' + notesHtml(C) + '<div class="mpied"><button class="btn" data-sortir>Sortir sans noter</button><button class="btn pri" data-sortir>Terminé</button></div>';
        ouvrir('Notez vos compagnons', corps(), { click: ev => { const b = ev.target.closest('[data-note]'); if (b) { const [uid, n] = b.dataset.note.split('|'); noterF(uid, +n); $('f-corps').innerHTML = corps(); return; }
          if (ev.target.closest('[data-sortir]')) { fermer(); Musique.arreter(); fosse = null; oublierCombat(); rDefis(); } } }); return; }
      Musique.arreter(); fosse = null; oublierCombat(); rDefis(); return; }
    const lo = e.target.closest('[data-lot]'); if (lo) { infoLot(lo.dataset.lot); return; }
    const vs = e.target.closest('[data-vers]'); if (vs) { versAntre(vs.dataset.vers); return; }
    if (e.target.closest('[data-antre-recl]')) { reclamerAntre(); return; }
    if (e.target.closest('[data-antre-ill]')) {
      const p = DF.prixIllusion(etat().defis, Date.now());
      confirmer('Étudiant illusionniste', 'Pour ' + p + ' PO, un étudiant de la Tour d’Illusion prend votre apparence et joue un jour manqué à votre place. Il compte comme un jour joué cette semaine.', 'Payer ' + p + ' PO',
        () => { if (DF.illusion(etat().defis, Date.now(), ctxDefis(), x => { if (etat().po < x) return false; etat().po -= x; DJ.stat(etat(), 'achat.illusion'); return true; })) { Son.reussite(); sauver(); } rDefis(); });
    }
  });

  // ---------------- PANNEAU MJ (PTU, testeurs) ----------------
  function majBoutonMJ() { const b = $('b-mj'); if (b) b.hidden = !mjOk(); }
  function dotationObjets() {   // 100 objets au hasard (≥ 1 par rareté, Artefact compris), AUCUN chromatique ; le Coffre les récupère à sa prochaine ouverture
    const par = {}; OBJETS.forEach(o => (par[o.rarete] = par[o.rarete] || []).push(o.id));
    const pick = a => a[Math.floor(Math.random() * a.length)], ids = ['C', 'PC', 'R', 'TR', 'L', 'A'].map(r => pick(par[r]));
    while (ids.length < 100) ids.push(pick(OBJETS).id);
    const t = Date.now(); ids.forEach((id, i) => etat().defis.butin.push({ k: 'mj-' + t + '-' + i, id })); return ids.length;
  }
  function ouvrirMJ() {
    if (!mjOk()) return; const opt = (v, cur, l) => '<option value="' + v + '"' + (String(v) === String(cur == null ? '' : cur) ? ' selected' : '') + '>' + l + '</option>';
    const chk = (k, l) => '<label class="mj-l"><input type="checkbox" data-mjc="' + k + '"' + (MJ[k] ? ' checked' : '') + '> ' + l + '</label>';
    const b = (k, l, cls) => '<button class="btn mini' + (cls ? ' ' + cls : '') + '" data-mj="' + k + '">' + l + '</button>';
    ouvrir('Outils MJ (PTU)', '<div class="mj">'
      + '<p class="dim sm" style="margin-top:0">Réservé aux comptes testeurs du PTU (jamais sur la version officielle). Réglages gardés sur cet appareil.</p>'
      + '<div class="mj-s"><b>Calendrier</b><label class="mj-l">Chapitre <select data-mjc="chap">' + opt('', MJ.chap, 'auto') + [1, 2, 3, 4].map(c => opt(c, MJ.chap, c + ' — ' + BE.SOUS_LIEUX[c].nom)).join('') + '</select></label><label class="mj-l">Jour <select data-mjc="jour">' + opt('', MJ.jour, 'auto') + [1, 2, 3, 4, 5, 6, 7].map(j => opt(j, MJ.jour, j)).join('') + '</select></label></div>'
      + '<div class="mj-s"><b>Parties</b>' + chk('sansLimite', 'Entrées illimitées (Expédition et Fosse)') + chk('pvInf', 'PV infinis (Expédition)') + chk('albinos', 'Albinos garanti à la prochaine rencontre')
      + '<label class="mj-l">Chances <select data-mjc="chances">' + opt('', MJ.chances, 'selon le rang') + opt('exact', MJ.chances, 'exactes') + opt('aucune', MJ.chances, 'aucune') + '</select></label>'
      + '<label class="mj-l">Dés truqués <input type="text" id="mj-des" placeholder="20,1,15" style="width:7em"> ' + b('des', 'Appliquer') + ' <span class="dim sm">' + M.FORCE.length + ' en attente</span></label></div>'
      + '<div class="mj-s"><b>La Fosse</b>' + b('fosseNiv', 'Débloquer tous les niveaux') + b('fosseEnt', 'Remettre les entrées du jour') + '</div>'
      + '<div class="mj-s"><b>L’Antre</b>' + chk('antreTombe', 'Fléau terrassé (pour tester le butin)') + b('antreRecu', 'Rendre le butin réclamable') + '</div>'
      + '<div class="mj-s"><b>L’Arène</b>' + b('ins', '+50 Insignes') + b('areneJour', 'Remettre les duels du jour') + b('fantome', 'Adversaire fantôme') + b('finSaison', 'Fin de saison (essai)') + b('tutoArene', '1re visite (Brannoc, style à rechoisir)') + '</div>'
      + '<div class="mj-s"><b>Tous les joueurs du PTU</b><p class="dim sm" style="margin:2px 0 6px">Remet à zéro les recharges de combat de CHAQUE joueur du PTU à sa prochaine visite : essais de l’Expédition, entrées de la Fosse, duels et revanches de l’Arène (le Quotidien, les PO et la progression ne bougent pas).</p>' + b('resetTous', 'Reset des recharges pour tous', 'pri') + '</div>'
      + '<div class="mj-s"><b>Bourse</b>' + b('po2000', 'PO à 2 000') + b('po', '+1 000 PO') + b('fr', '+10 fragments') + b('appeau', '+1 appeau') + b('recharge', 'Tout recharger') + '</div>'
      + '<div class="mj-s"><b>Divers</b>' + b('bestiaire', 'Tout révéler au Bestiaire') + b('tuto', 'Relancer le tutoriel') + '</div>'
      + '<div class="mj-s"><b>Stats de test</b><p class="dim sm" style="margin:2px 0 6px">2 000 PO, entrées et recharges remises à zéro, butin de l’Antre réclamable, + 100 objets au hasard (≥ 1 par rareté, aucun chromatique, récupérés à la prochaine ouverture du Coffre).</p>' + b('stats', 'Remettre les stats de test', 'pri') + '</div>'
      + '</div>', {
      change: ev => { const k = ev.target.dataset.mjc; if (!k) return; MJ[k] = ev.target.type === 'checkbox' ? ev.target.checked : (ev.target.value === '' ? null : (isNaN(+ev.target.value) ? ev.target.value : +ev.target.value)); mjSave(); sauver(); rendre(); },
      click: ev => { const x = ev.target.closest('[data-mj]'); if (!x) return; const E = etat(), now = Date.now(), k = x.dataset.mj, ok = t => { toastCmd('MJ : ' + t); sauver(); rendre(); };
        if (k === 'des') { M.FORCE.length = 0; ($('mj-des').value || '').split(',').map(v => +v.trim()).filter(v => v >= 1 && v <= 20).forEach(v => M.FORCE.push(v)); ok(M.FORCE.length + ' dé(s) truqué(s)'); ouvrirMJ(); return; }
        if (k === 'fosseNiv') { E.defis.fosseMax = 3; ok('tous les niveaux de la Fosse sont débloqués'); return; }
        if (k === 'fosseEnt') { E.defis.fosse = { j: '', essais: 0, gagne: false, ratt: false, niv: -1 }; ok('entrées de la Fosse remises à zéro'); return; }
        if (k === 'po2000') { E.po = 2000; ok('PO remises à 2 000'); return; }
        if (k === 'resetTous') { confirmer('Reset pour tout le PTU', 'Remettre à zéro les recharges de combat (Expédition, Fosse, Arène) de tous les joueurs du PTU ? Chacun le recevra à sa prochaine visite.', 'Tout remettre', () => resetTousPTU()); return; }
        if (k === 'ins') { E.ins = (E.ins || 0) + 50; ok('+50 Insignes'); return; }
        if (k === 'finSaison') { fermer(); confirmer('Fin de saison (essai)', 'Clôturer votre saison des Joutes <b>pour de faux</b> : bilan, récompenses de votre ligue (une seule fois), trophée « essai » au palmarès, cote remise à mi-chemin et stats à zéro. La saison ne change pas.', 'Clôturer', () => { AR.cloture(AE(), etat(), saisonA(), true); sauver(); majJoute().catch(() => {}); rendre(); montrerBilan(); }); return; }
        if (k === 'tutoArene') { S.tutoArene = false; AE().style = ''; defisSel = 'arene'; fermer(); ok('1re visite de l’Arène : rechoisissez votre style'); aller('defis'); return; }
        if (k === 'areneJour') { const A = AE(); A.j = { d: '', n: 0, battus: {}, rev: {} }; ok('duels du jour remis à zéro'); return; }
        if (k === 'fantome') { const cur = ficheJoueur(); are.fantome = { uid: 'fantome-mj', fantome: true, nom: 'Reflet de ' + cur.nom, ecole: Object.keys(ECOLES)[Math.floor(Math.random() * 8)], rang: cur.rang || 1, eq: cur.eq, besace: cur.besace, grav: {}, p: pArene(), cote: AE().cote, style: Object.keys(AR.STYLES)[Math.floor(Math.random() * 3)], app: cur.app };
          defisSel = 'arene'; fermer(); ok('un reflet de votre mage attend dans l’Arène (rien n’est compté)'); aller('defis'); return; }
        if (k === 'antreRecu') { DF.sem(E.defis, now).recu = false; ok('butin de l’Antre réclamable'); return; }
        if (k === 'po') { DJ.gagnerPO(E, 1000); ok('+1 000 PO'); return; }
        if (k === 'fr') { DJ.gagnerFragments(E, 10); ok('+10 fragments'); return; }
        if (k === 'appeau') { E.appeaux++; ok('+1 appeau'); return; }
        if (k === 'recharge') { E.cd = {}; E.cdRed = {}; ok('tout est rechargé'); return; }
        if (k === 'bestiaire') { BE.BESTIAIRE.forEach(c => { const x2 = E.best[c.id] = E.best[c.id] || { r: 0, v: 0, a: 0 }; x2.r = Math.max(x2.r, 1); x2.v = Math.max(x2.v, BE.MAITRISE); x2.a = 1; }); ok('Bestiaire révélé'); return; }
        if (k === 'tuto') { fermer(); partie = null; lancerTuto(); return; }
        if (k === 'stats') confirmer('Stats de test', 'Remettre ce compte aux stats de test (2 000 PO, entrées et recharges à zéro) et ajouter 100 objets au hasard (aucun chromatique) ?', 'Remettre', () => {
          E.po = 2000; E.jour = { d: DJ.jourCle(now), essais: 0, quotidien: false }; E.defis.fosse = { j: '', essais: 0, gagne: false, ratt: false, niv: -1 }; E.cd = {}; E.cdRed = {}; DF.sem(E.defis, now).recu = false;
          const n = dotationObjets(); sauver(); DjCloud.enregistrer(true); rendre(); toastCmd('MJ : stats de test remises · ' + n + ' objets arrivent dans le Coffre'); });
      } });
  }
  // ---- RESET GÉNÉRAL DU PTU (testeurs, 2026-12-10) : un testeur publie ptu_config/reset { ts } ; chaque joueur du PTU l'applique UNE fois
  // à sa visite (Expédition : essais du jour ; Fosse : entrées ; Arène : duels du jour et revanches). Jamais sur le Live (CHANNEL.ptu).
  function appliquerResetPTU(ts) {
    const E = etat(); if (!ts || (E.mjReset || 0) >= ts) return false; E.mjReset = ts;
    E.jour = { d: DJ.jourCle(Date.now()), essais: 0, quotidien: !!(E.jour && E.jour.d === DJ.jourCle(Date.now()) && E.jour.quotidien) };
    E.defis.fosse = { j: '', essais: 0, gagne: false, ratt: false, niv: -1 };
    if (AR) AE().j = { d: '', n: 0, battus: {}, rev: {} };
    sauver(); toastCmd('PTU : les recharges de combat ont été remises à zéro par un testeur'); return true;
  }
  async function lireResetPTU() {
    if (!window.CHANNEL || !CHANNEL.ptu || !window.getDoc || !monUid()) return;
    try { const s = await getDoc(doc(db, 'ptu_config', 'reset')); if (s.exists() && appliquerResetPTU(+s.data().ts || 0)) rendre(); }
    catch (e) { console.warn('[ptu] reset', e && (e.code || e.message)); }
  }
  async function resetTousPTU() {
    if (!mjOk() || !CHANNEL.ptu) return; const ts = Date.now();
    try { await setDoc(doc(db, 'ptu_config', 'reset'), { ts, par: monUid() }); appliquerResetPTU(ts); rendre(); toastCmd('MJ : recharges de combat remises à zéro pour tous les joueurs du PTU (à leur prochaine visite)'); }
    catch (e) { toastCmd('MJ : échec (' + (e && (e.code || e.message)) + ') — règles publiées ?'); }
  }
  if ($('b-mj')) $('b-mj').addEventListener('click', ouvrirMJ);
  let charge = false;
  function demarrer() {
    if (!window.auth || !window.onAuthStateChanged) { setTimeout(demarrer, 80); return; }
    window.onAuthStateChanged(window.auth, async u => {
      if (!u) { charge = false; synchro(false); horsLigne('Connexion requise', 'Connectez-vous depuis le Coffre des Arcanes (compte Google), puis revenez aux Donjons.'); return; }
      try { CHANNEL.verifTesteur(u.uid); } catch (e) {}
      try {
        const r = await DjCloud.charger(u);
        if (!r.ok) { charge = false; synchro(false); horsLigne('Compte de test à créer', 'Ouvrez d’abord le Coffre de la version de test pour créer votre compte de test, puis revenez.'); return; }
        if (fosse && fosse.uid && fosse.uid !== u.uid) { Musique.arreter(); fosse = null; }
        if (partie && partie._uid && partie._uid !== u.uid) { partie = null; ui = {}; }   // autre compte : jamais l'expédition du précédent
        lireExt(r); garderExt(u.uid); const dejaAffiche = charge; charge = true; synchro(false); envoyerAntre(); setTimeout(chargerRegistre, 400); setTimeout(lireResetPTU, 600); majBoutonMJ();
        if (!dejaAffiche && lireCombat()) ecran = 'defis';   // un combat attend
        if (!dejaAffiche || !partie) aller(ecran); else majTete();   // en pleine sortie : on ne redessine pas la scène, seulement l'en-tête
        if (!S.tutoFait && !enTuto && !partie && !tutoA) setTimeout(() => { if (!S.tutoFait && !enTuto && !partie && !tutoA) lancerTuto(); }, 500);
      } catch (e) { console.warn('[donjons] chargement', e); synchro(false); if (charge) return; horsLigne('Connexion impossible', 'Vérifiez votre connexion internet, puis rechargez la page.'); }
    });
  }
  if (reprendreExt()) { charge = true; synchro(true); aller(lireCombat() ? 'defis' : 'expedition'); }
  else { aller('expedition'); horsLigne('Chargement…', 'Ouverture des portes de l’Académie…'); }
  demarrer();
})();
