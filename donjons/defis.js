// ============================================================
// DÉFIS (2026-12-01) — logique pure (aucun DOM, aucun Firebase ; testable en Node : scripts/tests/test-defis.js).
// Conception : CONCEPTION_QUETES.md §34. Phase 2 = L'ANTRE (Fléau de la semaine, commun à toute l'Académie).
//  • Réservoir commun : chaque partie Quotidien / Île Maudite ajoute ses dégâts (plafond par joueur et par jour) au document partagé
//    antre/{lundi} = { degats, vac, parties } (ptu_antre en PTU). Les dégâts non encore envoyés restent dans l'état du joueur (env < deg) :
//    rien n'est perdu si le réseau ou les règles refusent, ils partent à la prochaine ouverture.
//  • Barre affichée en % seulement (jamais de PV chiffrés). S01 semaines 1-2 : « courbe de destin » → le Fléau tombe le 6e jour quoi qu'il
//    arrive (les vrais dégâts accélèrent un peu la barre, sans jamais la faire reculer). Dès la semaine 3 : PV = 0,8 × dégâts de la semaine
//    précédente (seuil minimum PV_MIN) ; à partir du 6e jour « Le Fléau vacille » : les dégâts comptent double (champ vac).
//  • Récompenses (une fois par semaine, si le Fléau est tombé) : Légendaire de la semaine, clés (en fragments, via le pont existant),
//    fragments de participation, PO selon ses propres dégâts. L'objet passe au Coffre par D.defis.butin (réclamé une seule fois, clé k).
// ============================================================
(function (root) {
  'use strict';
  const J = 864e5, H = 3600e3;
  // ★ réglages
  const ANTRE = {
    plafondJour: 1000,       // dégâts comptés par joueur et par jour (une partie de l'Île en fait ~280, un Quotidien ~40)
    envoiMax: 1200,          // dégâts envoyés en une écriture (borne aussi vérifiée par firestore.rules)
    K: 6000,                 // courbe de destin : dégâts « de référence » (plus la communauté frappe, plus la chute est tôt dans le 6e jour)
    PV_MIN: 3000,            // dès la semaine 3 : PV minimum (si presque personne ne joue, le Fléau ne tombe pas)
    ratio: 0.8,              // dès la semaine 3 : PV = ratio × dégâts de la semaine précédente
    semainesDestin: 2,       // S01 : semaines où le Fléau tombe le 6e jour quoi qu'il arrive
    jours: 5,                // jours joués exigés (sur 7) pendant la tolérance de lancement ; ensuite 7 (illusionniste pour combler)
    illusion: [300, 900],    // prix (PO) du 1er puis du 2e jour couvert par l'étudiant illusionniste (dès la semaine 3)
    frParticipation: 3, poParDegat: 0.25, poMin: 10, poMax: 1000
  };
  // Les 4 Fléaux de la Saison 1 (un par chapitre, textes originaux © MCC)
  const FLEAUX = {
    1: { id: 'veuve-amarres', nom: 'La Veuve des Amarres', famille: 'aberration', lieu: 'Les Pontons Noyés',
      texte: 'Un nœud géant de cordages pourris et de vase, qui s’enroule sous les pontons et les tire un à un vers le fond. On l’entend la nuit : un grincement de chanvre mouillé, comme une respiration.' },
    2: { id: 'roi-crabe', nom: 'Le Roi-Crabe des Étals', famille: 'bête', lieu: 'Le Marché Flottant',
      texte: 'Sa carapace est incrustée de pièces volées et de bijoux d’étal. Il renverse les barques des marchands à la recherche de nouvelles parures, et la Bourse a doublé la prime.' },
    3: { id: 'oeil-naufrageur', nom: 'L’Œil du Naufrageur', famille: 'esprit', lieu: 'Le Phare des Naufrageurs',
      texte: 'Une lumière froide s’est logée dans la lanterne du vieux phare. Elle n’éclaire pas : elle appelle. Trois navires se sont déjà brisés sur les récifs en la suivant.' },
    4: { id: 'leviathan-ossements', nom: 'Le Léviathan d’Ossements', famille: 'mort-vivant', lieu: 'Les Docks Secs',
      texte: 'La carcasse d’une baleine, échouée depuis un siècle dans la cale sèche, s’est remise à bouger. Ses côtes claquent comme des portes, et la marée monte avec elle.' }
  };
  // textes de la barre selon l'avancée (jamais de chiffres de PV)
  const ETATS = [[0, 'Intact. Il observe l’Académie.'], [.15, 'Égratigné. Il gronde.'], [.35, 'Blessé. Il recule d’un pas.'], [.6, 'Gravement touché. Il saigne la brume.'],
    [.85, 'Il chancelle !'], [1, 'Terrassé ! L’Académie a gagné.']];

  const jourCle = t => { const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  // v2.a3.74 : la semaine s'ouvre le MERCREDI à 04:00 UTC (nom « lundi » gardé pour ne rien casser ailleurs)
  const ANCRE = Date.UTC(2026, 11, 2, 4), SEM = 7 * J;
  const lundi = t => ANCRE + Math.floor((t - ANCRE) / SEM) * SEM;
  const semaineCle = t => new Date(lundi(t)).toISOString().slice(0, 10);
  const jourDeSemaine = t => Math.min(7, Math.floor((t - lundi(t)) / J) + 1);   // 1 = mercredi … 7 = mardi
  const graine = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };

  // ---- état du joueur : D.defis = { antre: { 'AAAA-MM-JJ' (lundi): S }, butin: [{ k, id }] } ----
  // S = { q: [jours Quotidien], f: [jours Fosse], deg, dj: {jour: dégâts}, env, recu, ill }
  const sVide = () => ({ q: [], f: [], deg: 0, dj: {}, env: 0, recu: false, ill: 0 });
  const fVide = () => ({ j: '', essais: 0, gagne: false, ratt: false, niv: -1 });
  const vide = () => ({ antre: {}, butin: [], fosse: fVide(), trophees: {}, tropheeSem: {}, reg: { vus: {}, notes: {}, payes: {} }, fosseMax: -1, votes: { j: '', n: 0 } });   // fosse / trophees : La Fosse (fosse.js)
  function norm(X) {
    if (!X || typeof X !== 'object') return vide();
    if (!X.antre || typeof X.antre !== 'object' || Array.isArray(X.antre)) X.antre = {};
    if (!Array.isArray(X.butin)) X.butin = [];
    X.fosse = Object.assign(fVide(), X.fosse && typeof X.fosse === 'object' ? X.fosse : {});
    if (typeof X.fosseMax !== 'number') X.fosseMax = -1; if (!X.votes || typeof X.votes !== 'object') X.votes = { j: '', n: 0 };
    if (!X.reg || typeof X.reg !== 'object') X.reg = {}; ['vus', 'notes', 'payes'].forEach(k => { if (!X.reg[k] || typeof X.reg[k] !== 'object') X.reg[k] = {}; });
    ['trophees', 'tropheeSem'].forEach(k => { if (!X[k] || typeof X[k] !== 'object' || Array.isArray(X[k])) X[k] = {}; });
    Object.keys(X.antre).forEach(k => { const s = Object.assign(sVide(), X.antre[k] || {});
      ['q', 'f'].forEach(c => { if (!Array.isArray(s[c])) s[c] = []; });
      ['deg', 'env', 'ill'].forEach(c => { s[c] = Math.max(0, Math.floor(+s[c] || 0)); });
      if (!s.dj || typeof s.dj !== 'object') s.dj = {}; s.recu = !!s.recu; X.antre[k] = s; });
    const ks = Object.keys(X.antre).sort(); while (ks.length > 3) delete X.antre[ks.shift()];   // 3 semaines gardées (réclamer la précédente)
    return X;
  }
  const uni = (a, b) => [...new Set([].concat(a || [], b || []))].sort();
  // fusion à 3 voies (mêmes principes que DjData.fusion) : listes = union, dégâts = additifs C + (L − B), le reste = max / OU
  function fusion(L, C, B) {
    L = norm(L); C = norm(C); B = B ? norm(B) : null; const M = vide();
    new Set([...Object.keys(L.antre), ...Object.keys(C.antre)]).forEach(k => {
      const l = L.antre[k] || sVide(), c = C.antre[k] || sVide(), b = B && B.antre[k] ? B.antre[k] : null;
      const dj = {}; new Set([...Object.keys(l.dj), ...Object.keys(c.dj)]).forEach(j => { dj[j] = Math.max(l.dj[j] || 0, c.dj[j] || 0); });
      M.antre[k] = { q: uni(l.q, c.q), f: uni(l.f, c.f), dj, deg: b ? Math.max(c.deg, l.deg, c.deg + (l.deg - b.deg)) : Math.max(l.deg, c.deg),
        env: Math.max(l.env, c.env), recu: l.recu || c.recu, ill: Math.max(l.ill, c.ill) };
    });
    const fl = L.fosse, fc = C.fosse;   // Fosse : même jour → essais max, victoire / rattrapage = OU ; sinon le jour le plus récent
    const fb = B && B.fosse.j === fl.j ? B.fosse : null;   // 3 voies, comme la journée des Donjons
    M.fosse = fl.j === fc.j ? (fb ? { j: fl.j, essais: Math.max(0, fc.essais + (fl.essais - fb.essais)), gagne: fc.gagne || (fl.gagne && !fb.gagne), ratt: fc.ratt || (fl.ratt && !fb.ratt), niv: Math.max(fl.niv, fc.niv) }
      : { j: fl.j, essais: Math.max(fl.essais, fc.essais), gagne: fl.gagne || fc.gagne, ratt: fl.ratt || fc.ratt, niv: Math.max(fl.niv, fc.niv) }) : Object.assign({}, fl.j > fc.j ? fl : fc);
    new Set([...Object.keys(L.trophees), ...Object.keys(C.trophees)]).forEach(k => { M.trophees[k] = Math.max(L.trophees[k] == null ? -1 : L.trophees[k], C.trophees[k] == null ? -1 : C.trophees[k]); });
    M.reg = { vus: Object.assign({}, C.reg.vus, L.reg.vus), notes: Object.assign({}, C.reg.notes, L.reg.notes), payes: {} };   // Registre : jamais deux fois le même paiement
    new Set([...Object.keys(L.reg.payes), ...Object.keys(C.reg.payes)]).forEach(j => { const a = L.reg.payes[j] || {}, b = C.reg.payes[j] || {}; M.reg.payes[j] = { fr: Math.max(a.fr || 0, b.fr || 0), po: Math.max(a.po || 0, b.po || 0) }; });
    M.fosseMax = Math.max(L.fosseMax, C.fosseMax);   // niveaux débloqués : jamais perdus
    M.votes = L.votes.j === C.votes.j ? { j: L.votes.j, n: Math.max(L.votes.n, C.votes.n) } : Object.assign({}, L.votes.j > C.votes.j ? L.votes : C.votes);
    M.tropheeSem = { archi: [L.tropheeSem.archi || '', C.tropheeSem.archi || ''].sort().pop() };
    const vu = new Set(); M.butin = [].concat(C.butin, L.butin).filter(x => x && x.k && !vu.has(x.k) && vu.add(x.k));
    return norm(M);
  }
  function sem(X, now) { const k = semaineCle(now); return X.antre[k] = X.antre[k] || sVide(); }

  // ---- évènements de jeu ----
  // une partie Quotidien ou Île Maudite se termine : ses dégâts comptent (plafond du jour) ; renvoie les dégâts comptés
  function noterDegats(X, now, degats) {
    const s = sem(X, now), j = jourCle(now), deja = s.dj[j] || 0, n = Math.max(0, Math.min(Math.floor(degats || 0), ANTRE.plafondJour - deja));
    if (n) { s.dj[j] = deja + n; s.deg += n; } return n;
  }
  const noterJour = (X, now, quoi) => { const s = sem(X, now), j = jourCle(now), c = quoi === 'fosse' ? 'f' : 'q'; if (!s[c].includes(j)) s[c].push(j); };
  // part à envoyer au réservoir commun (le reste attend la prochaine écriture) ; confirmer() après une écriture réussie
  function aEnvoyer(X, now) { const s = sem(X, now); return Math.min(ANTRE.envoiMax, Math.max(0, s.deg - s.env)); }
  function confirmer(X, now, n) { const s = sem(X, now); s.env = Math.min(s.deg, s.env + n); }

  // ---- état du Fléau (affichage) : doc = { degats, vac } de la semaine ; prec = dégâts de la semaine précédente ----
  // ctx = { chapitre, saison } (calendrier de la saison)
  function etat(doc, prec, now, ctx) {
    const t0 = lundi(now), jour = jourDeSemaine(now), total = Math.max(0, (doc && doc.degats) || 0), ch = (ctx && ctx.chapitre) || 1;
    const destin = ((ctx && ctx.saison) || 1) === 1 && ch <= ANTRE.semainesDestin;
    let pct, chute = null;
    if (destin) {
      const s = total / (total + ANTRE.K);                        // 0 → 1 quand la communauté frappe fort
      chute = t0 + 5 * J + (9 - 6 * s) * H;                       // 6e jour (lundi), entre 07 h et 13 h UTC (8 h-14 h à Paris)
      pct = now >= chute ? 1 : Math.min(0.97, Math.pow(Math.max(0, now - t0) / (chute - t0), 1.1) * (0.92 + 0.16 * s));
    } else {
      const pv = Math.max(ANTRE.PV_MIN, Math.round(ANTRE.ratio * Math.max(0, prec || 0)));
      pct = Math.min(1, (total + Math.max(0, (doc && doc.vac) || 0)) / pv);
    }
    const tombe = pct >= 1, txt = ETATS.filter(e => pct >= e[0]).pop()[1];
    return { pct, tombe, jour, destin, vacille: !destin && jour >= 6 && !tombe, txt, chute, fleau: FLEAUX[((ch - 1) % 4) + 1] };
  }

  // ---- récompenses ----
  // Légendaires de la saison : 4 par saison (1 par Fléau), tirés SANS REMISE sur un cycle de 2 saisons (8), puis tous remis en jeu
  function legendaire(objets, saison, chapitre) {
    const L = objets.filter(o => o.rarete === 'L' && /^obj-\d{4}$/.test(o.id)).map(o => o.id).sort(), cycle = Math.floor((saison - 1) / 2), r = graine('antre-legendaires-' + cycle);
    for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    return L[(((saison - 1) % 2) * 4 + ((chapitre - 1) % 4)) % L.length];
  }
  // conditions de la semaine (fosseOuverte = false tant que la Fosse n'existe pas : le Quotidien compte pour le Légendaire)
  function conditions(X, now, ctx) {
    const s = sem(X, now), destin = ((ctx && ctx.saison) || 1) === 1 && ((ctx && ctx.chapitre) || 1) <= ANTRE.semainesDestin, exige = destin ? ANTRE.jours : 7;
    const q = s.q.length + s.ill, f = (ctx && ctx.fosseOuverte ? s.f.length : s.q.length) + s.ill;
    return { exige, q, f, legendaire: f >= exige, cles: q >= exige ? (q >= 7 ? 3 : 2) : 0, participe: s.deg > 0 || s.q.length > 0, deg: s.deg,
      po: s.deg > 0 ? Math.max(ANTRE.poMin, Math.min(ANTRE.poMax, Math.round(s.deg * ANTRE.poParDegat))) : 0, recu: s.recu, ill: s.ill, destin };
  }
  // réclamer (une fois) : renvoie le détail ; l'appelant crédite fragments et PO par DjData (gagnerFragments / gagnerPO)
  function reclamer(X, now, ctx, objets, rnd) {
    const s = sem(X, now), c = conditions(X, now, ctx); if (s.recu || !c.participe) return null;
    s.recu = true; const out = { fr: ANTRE.frParticipation + 5 * c.cles, cles: c.cles, po: c.po, objet: null };
    if (c.legendaire) { const id = legendaire(objets, (ctx && ctx.saison) || 1, (ctx && ctx.chapitre) || 1), chroma = (rnd || Math.random)() < 0.035;
      out.objet = { k: 'antre-' + semaineCle(now), id: id + (chroma ? 'c' : '') }; if (!X.butin.some(b => b.k === out.objet.k)) X.butin.push(out.objet); }
    return out;
  }
  // étudiant illusionniste : couvre 1 puis 2 jours manqués (hors tolérance de lancement) ; renvoie le prix payé ou 0
  const prixIllusion = (X, now) => { const s = sem(X, now); return s.ill < ANTRE.illusion.length ? ANTRE.illusion[s.ill] : 0; };
  function illusion(X, now, ctx, payer) {
    const c = conditions(X, now, ctx), p = prixIllusion(X, now); if (c.destin || c.recu || !p || (c.q >= 7 && c.f >= 7)) return 0;
    if (!payer(p)) return 0; sem(X, now).ill++; return p;
  }

  root.DjDefis = { ANTRE, FLEAUX, vide, norm, fusion, semaineCle, jourDeSemaine, lundi, noterDegats, noterJour, aEnvoyer, confirmer, etat, legendaire, conditions, reclamer, prixIllusion, illusion, sem };
  if (typeof module !== 'undefined') module.exports = root.DjDefis;
})(typeof window !== 'undefined' ? window : globalThis);
