// ============================================================
// DONJONS — COUCHE DE DONNÉES (D1, 2026-12-01). Logique pure : aucun DOM, aucun Firebase (testable en Node : scripts/tests/test-donjons-data.js).
// Même modèle que le Clicker : la page Donjons écrit SON champ « donjons » dans players/{uid} (jamais « state », réservé à syncState du Coffre) :
//   players/{uid}.donjons = { json: JSON.stringify(D), earned: fragments gagnés au total, rev, ts }
// Le Coffre récupère les fragments par un PONT idempotent : earned − state.donjonsClaimed (comme clickerEarned / clickerClaimed).
//
// Règles de fusion (deux appareils, ou cloud modifié entre lecture et écriture) — un gain n'est JAMAIS perdu :
//  • CROISSANTS (max / union) : fr.earned, record, best (Bestiaire : max par créature et par champ), tutoFait, st (statistiques), cdRed.
//  • RECHARGES PAR EXEMPLAIRE : cd[id] = [fins en ms] (une par copie épuisée). Un joueur qui possède un objet en N exemplaires peut en équiper
//    plusieurs, et utiliser les copies encore chargées quand une autre se recharge. Fusion : copie par copie, les fins les plus TARDIVES.
//  • JOURNÉE : essais du jour = max, quotidien fait = OU (même jour local) ; un jour plus récent remplace l'ancien.
//  • FUSION À 3 VOIES quand on connaît B = dernier état synchronisé par CET appareil : compteurs additifs = C + (L − B) (bourse PO/TP/fioles/appeaux,
//    fragments gagnés, rencontres et victoires du Bestiaire) → les gains ET les dépenses des deux appareils s'additionnent (comme le Coffre).
//    Sans B (premier chargement) : max pour les gains, la version la plus récente pour la bourse.
//  • MODIFIABLES (équipement, besace, sets, verrous, appeau armé, couleur du dé) : la version la plus RÉCENTE (ts) gagne.
// Calendrier (v2.a3.74) : remise HEBDOMADAIRE le MERCREDI à 04:00 UTC (5 h à Paris l'hiver) pour tout (chapitres, Antre, Registre,
// Commandes de la semaine, plafond d'Insignes) ; le quotidien reste à minuit local. Chapitre 1 long jusqu'à SAISON.ch2, puis 1 chapitre par semaine.
// ============================================================
(function (root) {
  'use strict';
  const V = 1;
  const SAISON = { n: 1, ch2: Date.UTC(2026, 11, 23, 4), chapitres: 4 };   // ★ chapitre 1 (allongé) jusqu'au mercredi 23/12/2026 04:00 UTC ; ch. 2 le 23/12, 3 le 30/12, 4 le 06/01
  const SEMAINE = 7 * 864e5, ANCRE = Date.UTC(2026, 11, 2, 4);   // un mercredi 04:00 UTC quelconque
  const debutSemaine = t => ANCRE + Math.floor((t - ANCRE) / SEMAINE) * SEMAINE;
  const PRIX = { fragment: 150, tp: 50, fiole: 15, appeau: 150 };
  const REPAR = { C: 4, PC: 6, R: 10, TR: 18, L: 30, A: 50 };   // PO par objet pour accélérer la recharge (÷2 ; ÷3 = ×1,8)
  const RECHARGE_MS = 20 * 3600e3, ESSAIS_ENTRAINEMENT = 3, SETS_MAX = 8;

  const jourCle = t => { const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };   // date LOCALE AAAA-MM-JJ
  function vide(now) {
    return { v: V, ts: now || 0, rev: 0, eq: {}, besace: [], sets: [], lk: {}, po: 0, tp: 0, fioles: 0, appeaux: 0, appeauArme: null, deCouleur: 'neutre',
      best: {}, cd: {}, cdRed: {}, record: 0, jour: { d: '', essais: 0, quotidien: false }, fr: { earned: 0 }, tutoFait: false, tutoArene: false, st: {},
      cmd: { j: '', liste: [], relance: 0, s: '', hebdo: null }, defis: { antre: {}, butin: [] }, pano: {}, cat: 'donjon', favoris: [], app: { de: 'neutre', ban: null, titre: null, pos: [] }, ins: 0, arene: {} };   // ins : Insignes (Arène) ; arene : DjArene (arene.js)   // app : apparences (apparences.js)   // pano/cat : dernier équipement porté par catégorie (Donjon, Fosse, Arène)   // defis : DjDefis (donjons/defis.js, chargé AVANT data.js)
  }
  // remet d'aplomb un état lu (ancien format, champ manquant, JSON abîmé) sans jamais perdre de progression
  function norm(D) {
    const b = vide(0); if (!D || typeof D !== 'object') return b;
    Object.keys(b).forEach(k => { if (D[k] == null || typeof D[k] !== typeof b[k] || Array.isArray(b[k]) !== Array.isArray(D[k])) D[k] = b[k]; });
    if (!(D.fr.earned >= 0)) D.fr.earned = 0;
    ['po', 'tp', 'fioles', 'appeaux', 'record', 'ins'].forEach(k => { D[k] = Math.max(0, Math.floor(+D[k] || 0)); });
    if (root.DjArene) D.arene = root.DjArene.norm(D.arene);
    if (D.sets.length > SETS_MAX) D.sets = D.sets.slice(0, SETS_MAX);
    if (D.besace.length > 3) D.besace = D.besace.slice(0, 3);
    if (!Array.isArray(D.cmd.liste)) D.cmd.liste = [];
    if (root.DjDefis) D.defis = root.DjDefis.norm(D.defis);
    if (root.DjApparence) { D.app = root.DjApparence.norm(D.app); if (D.app.de === 'neutre' && D.deCouleur === 'ecole') D.app.de = 'ecole'; }   // reprend l'ancien choix de couleur du dé (deCouleur reste synchronisé)
    Object.keys(D.cd).forEach(id => { const v = D.cd[id]; D.cd[id] = (Array.isArray(v) ? v : [v]).filter(t => typeof t === 'number' && t > 0).sort((a, b) => b - a); if (!D.cd[id].length) delete D.cd[id]; });
    return D;
  }
  const maxObj = (a, b) => { const o = Object.assign({}, a || {}); Object.entries(b || {}).forEach(([k, v]) => { o[k] = typeof v === 'number' ? Math.max(o[k] || 0, v) : (o[k] != null ? o[k] : v); }); return o; };
  function fusionBest(a, b) {
    const o = {}; new Set([...Object.keys(a || {}), ...Object.keys(b || {})]).forEach(k => {
      const x = (a || {})[k] || {}, y = (b || {})[k] || {}; o[k] = { r: Math.max(x.r || 0, y.r || 0), v: Math.max(x.v || 0, y.v || 0), a: Math.max(x.a || 0, y.a || 0) };
    }); return o;
  }
  function fusionSt(a, b) {   // statistiques : { c: {clé: n}, d: {jour: {clé: n}} } → max par clé
    a = a || {}; b = b || {}; const d = {};
    new Set([...Object.keys(a.d || {}), ...Object.keys(b.d || {})]).forEach(j => { d[j] = maxObj((a.d || {})[j], (b.d || {})[j]); });
    return { c: maxObj(a.c, b.c), d };
  }
  // fusion de deux états : L (local) et C (cloud). Résultat : rev = max + 1 côté appelant, ts = max.
  function fusion(L, C, B) {
    L = norm(L); C = norm(C); B = B ? norm(B) : null;
    const R = L.ts >= C.ts ? L : C, M = JSON.parse(JSON.stringify(R));   // base = le plus récent (champs modifiables)
    const delta = (l, c, b) => Math.max(0, c + (l - b));
    if (B) {
      M.fr = { earned: Math.max(C.fr.earned, delta(L.fr.earned, C.fr.earned, B.fr.earned)) };
      ['po', 'tp', 'fioles', 'appeaux', 'ins'].forEach(k => { M[k] = delta(L[k], C[k], B[k]); });
      M.best = fusionBest(L.best, C.best);
      Object.keys(M.best).forEach(id => { const l = L.best[id] || {}, c = C.best[id] || {}, b = B.best[id] || {};
        M.best[id].r = Math.max(M.best[id].r, delta(l.r || 0, c.r || 0, b.r || 0)); M.best[id].v = Math.max(M.best[id].v, delta(l.v || 0, c.v || 0, b.v || 0)); });
    } else { M.fr = { earned: Math.max(L.fr.earned, C.fr.earned) }; M.best = fusionBest(L.best, C.best); }
    M.record = Math.max(L.record, C.record);
    M.tutoFait = L.tutoFait || C.tutoFait;
    M.tutoArene = !!(L.tutoArene || C.tutoArene);
    M.st = fusionSt(L.st, C.st);
    M.cd = {}; new Set([...Object.keys(L.cd), ...Object.keys(C.cd)]).forEach(id => { const a = L.cd[id] || [], b = C.cd[id] || [], n = Math.max(a.length, b.length);
      M.cd[id] = Array.from({ length: n }, (_, i) => Math.max(a[i] || 0, b[i] || 0)).filter(Boolean); });   // listes triées (fin la plus tardive d'abord) : copie par copie
    M.cdRed = maxObj(L.cdRed, C.cdRed);
    const jl = L.jour, jc = C.jour;
    const jb = B && B.jour.d === jl.d ? B.jour : null;   // 3 voies : ce que CET appareil a joué depuis sa dernière synchro s'ajoute au cloud (une correction faite dans le cloud n'est plus écrasée)
    M.jour = jl.d === jc.d ? (jb ? { d: jl.d, essais: Math.max(0, jc.essais + (jl.essais - jb.essais)), quotidien: jc.quotidien || (jl.quotidien && !jb.quotidien) }
      : { d: jl.d, essais: Math.max(jl.essais, jc.essais), quotidien: jl.quotidien || jc.quotidien }) : (jl.d > jc.d ? Object.assign({}, jl) : Object.assign({}, jc));
    M.cmd = fusionCmd(L.cmd, C.cmd, L.ts >= C.ts);
    if (root.DjDefis) M.defis = root.DjDefis.fusion(L.defis, C.defis, B && B.defis);   // Défis : jours joués = union, dégâts additifs, butin = union
    if (root.DjApparence) M.app = root.DjApparence.fusion(M.app, L.app, C.app);
    if (!B) M.ins = Math.max(L.ins, C.ins);
    if (root.DjArene) M.arene = root.DjArene.fusion(L.arene, C.arene, B && B.arene);   // Arène : cote en delta, duels du jour comptés   // apparences possédées : union
    M.ts = Math.max(L.ts, C.ts); M.rev = Math.max(L.rev, C.rev);
    return M;
  }
  // ---- journée, calendrier, recharges ----
  function journee(D, now) { const d = jourCle(now); if (D.jour.d !== d) D.jour = { d, essais: 0, quotidien: false }; return D.jour; }
  function calendrier(now) {   // jour = 1 (mercredi) … 7 (mardi) ; fin = heure du prochain chapitre ; après le dernier chapitre on y reste (fini)
    const jour = Math.floor((now - debutSemaine(now)) / 864e5) + 1;
    if (now < SAISON.ch2) return { saison: SAISON.n, chapitre: 1, jour, long: true, fin: SAISON.ch2 };
    const c = Math.floor((now - SAISON.ch2) / SEMAINE) + 2;
    return { saison: SAISON.n, chapitre: Math.min(SAISON.chapitres, c), jour, fini: c > SAISON.chapitres, fin: c > SAISON.chapitres ? null : SAISON.ch2 + (c - 1) * SEMAINE };
  }
  const fins = (D, id, now) => (D.cd[id] || []).filter(t => t > now);
  const enRecharge = (D, id, now) => fins(D, id, now).length;                                         // copies épuisées en ce moment
  const resteMs = (D, id, now) => Math.max(0, ...fins(D, id, now).map(t => t - now));               // la plus longue attente
  const prochaineMs = (D, id, now) => { const f = fins(D, id, now); return f.length ? Math.min(...f) - now : 0; };   // la 1re copie qui revient
  // ids : une entrée PAR copie utilisée (le même id deux fois = deux exemplaires épuisés)
  function mettreEnRecharge(D, ids, now) { ids.forEach(id => { D.cd[id] = fins(D, id, now).concat(now + RECHARGE_MS).sort((a, b) => b - a); delete D.cdRed[id]; }); }
  // accélérer : UNE fois par objet ; « tout l'équipement » = seulement les objets pas encore accélérés (les autres gardent leur décompte)
  function accelerer(D, objets, div, now) {
    const vus = new Set(), liste = objets.filter(o => !vus.has(o.id) && vus.add(o.id) && enRecharge(D, o.id, now) > 0 && !D.cdRed[o.id]);
    const cout = Math.round(liste.reduce((x, o) => x + (REPAR[o.rarete] || 10) * enRecharge(D, o.id, now), 0) * (div === 3 ? 1.8 : 1));   // prix par exemplaire épuisé
    if (!liste.length || D.po < cout) return { ok: false, cout };
    D.po -= cout; liste.forEach(o => { D.cd[o.id] = fins(D, o.id, now).map(t => now + Math.ceil((t - now) / div)); D.cdRed[o.id] = div; });
    return { ok: true, cout, n: liste.length };
  }
  // ---- gains (les seuls chemins qui créent de la valeur) ----
  function gagnerFragments(D, n) { n = Math.max(0, Math.floor(n || 0)); D.fr.earned += n; stat(D, 'fr', n); return n; }
  function gagnerPO(D, n) { n = Math.max(0, Math.floor(n || 0)); D.po += n; stat(D, 'po', n); return n; }
  function acheter(D, k) {   // comptoir : PO → fragment / TP / fiole / appeau
    const p = PRIX[k]; if (!p || D.po < p) return false; D.po -= p;
    if (k === 'fragment') { D.fr.earned += 1; stat(D, 'frAchat'); } else if (k === 'tp') D.tp++; else if (k === 'fiole') D.fioles++; else D.appeaux++;
    stat(D, 'achat.' + k); return true;
  }
  // ---- Bestiaire ----
  function rencontre(D, cid, albinos) { const x = D.best[cid] = D.best[cid] || { r: 0, v: 0, a: 0 }; x.r++; if (albinos) x.a = 1; }
  function victoire(D, cid) { const x = D.best[cid] = D.best[cid] || { r: 0, v: 0, a: 0 }; x.v++; }
  // ---- statistiques (lues par STATS-COFFRE) ----
  function stat(D, k, v, now) { const n = v == null ? 1 : v; D.st.c = D.st.c || {}; D.st.d = D.st.d || {}; D.st.c[k] = (D.st.c[k] || 0) + n;
    const j = jourCle(now || Date.now()); const top = k.split('.')[0]; (D.st.d[j] = D.st.d[j] || {})[top] = (D.st.d[j][top] || 0) + n;
    const ks = Object.keys(D.st.d).sort(); while (ks.length > 60) delete D.st.d[ks.shift()]; }
  // ---- enregistrement : corps du champ « donjons » ----
  const corps = (D, now) => { D.ts = now; D.rev = (D.rev || 0) + 1; return { json: JSON.stringify(D), earned: D.fr.earned, butin: (D.defis && D.defis.butin) || [], rev: D.rev, ts: now }; };   // butin : objets gagnés (Antre…) réclamés par le Coffre
  const lire = champ => { if (!champ || !champ.json) return null; try { return norm(JSON.parse(champ.json)); } catch (e) { return null; } };

  // ============================================================
  // COMMANDES DE L'ACADÉMIE (D5, 2026-12-01) — PAS des « quêtes » (ce mot est réservé à une future catégorie à part entière) :
  // en RP, les maîtres des Tours de l'Académie affichent chaque jour leurs commandes au tableau ; les mages les remplissent en donjon.
  // 3 commandes par jour (minuit local) + 1 commande de la semaine (mercredi 04:00 UTC) ; 1 relance gratuite par jour ; au plus 1 commande liée au Grimoire.
  // Récompenses : PO (jour) ; fragments de clé (semaine). Liste tirée au hasard, mais REPRODUCTIBLE (graine = compte + date) : même liste sur tous les appareils.
  // ============================================================
  const TOURS = { betes: 'Tour des Bêtes', cartes: 'Tour des Cartes', ruines: 'Tour des Ruines', ecole: 'Tour de ton école', intendance: 'Intendance' };
  const CMD = {   // ★ réglages : n = [min, max] à atteindre ; po = [min, max] de récompense
    vaincre:  { tour: 'betes', n: [3, 5], po: [40, 60], txt: c => 'Vaincre ' + c.n + ' créatures' },
    famille:  { tour: 'betes', n: [2, 3], po: [50, 70], txt: c => 'Vaincre ' + c.n + ' créatures de la famille « ' + c.x + ' »', besoin: 'familles' },
    epreuves: { tour: 'cartes', n: [3, 5], po: [40, 60], txt: c => 'Réussir ' + c.n + ' épreuves' },
    salles:   { tour: 'cartes', n: [6, 10], po: [40, 60], txt: c => 'Franchir ' + c.n + ' salles' },
    fouille:  { tour: 'ruines', n: [1, 2], po: [60, 80], txt: c => 'Fouiller ' + c.n + ' salle' + (c.n > 1 ? 's' : '') + ' de boss sur l’Île Maudite' },
    butin:    { tour: 'ruines', n: [60, 120], po: [50, 70], txt: c => 'Rapporter ' + c.n + ' PO de l’Île Maudite' },
    ecole:    { tour: 'ecole', n: [1, 2], po: [50, 70], txt: c => 'Réussir ' + c.n + ' épreuve' + (c.n > 1 ? 's' : '') + ' de ton école', besoin: 'ecole' },
    sorts:    { tour: 'ecole', n: [5, 10], po: [40, 60], txt: c => 'Lancer ' + c.n + ' sorts au Grimoire', besoin: 'clicker' },
    comptoir: { tour: 'intendance', n: [1, 2], po: [30, 40], txt: c => 'Acheter ' + c.n + ' fiole' + (c.n > 1 ? 's' : '') + ' ou parchemin' + (c.n > 1 ? 's' : '') + ' au Comptoir' }
  };
  const HEBDO = {   // ★ commande de la semaine : fragments de clé
    vaincre:    { tour: 'betes', n: 12, fr: 3, txt: c => 'Vaincre ' + c.n + ' créatures dans la semaine (la même compte à chaque victoire)' },
    etage:      { tour: 'cartes', n: 3, fr: 3, txt: () => 'Terminer 3 étages de l’Île Maudite en une sortie', max: true },
    quotidiens: { tour: 'cartes', n: 4, fr: 3, txt: () => 'Réussir 4 sorties Quotidiennes' },
    recharge:   { tour: 'intendance', n: 1, fr: 3, txt: () => 'Accélérer la recharge d’un objet au Comptoir' }
  };
  const graine = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
  const entre = (r, [a, b], pas) => { const v = a + r() * (b - a); return pas ? Math.max(pas, Math.round(v / pas) * pas) : Math.round(v); };
  const semaineCle = t => new Date(debutSemaine(t)).toISOString().slice(0, 10);   // v2.a3.74 : date (UTC) du mercredi qui ouvre la semaine
  const possible = (k, ctx) => { const b = CMD[k].besoin; return !b || (b === 'ecole' && !!ctx.ecole) || (b === 'clicker' && ctx.cast != null) || (b === 'familles' && ctx.familles && ctx.familles.length); };
  function tirerCommande(r, k, ctx, id) {
    const T = CMD[k], c = { id, type: k, n: entre(r, T.n, k === 'butin' ? 10 : 0), po: entre(r, T.po, 5), prog: 0, rendu: false };
    if (k === 'famille') c.x = ctx.familles[Math.floor(r() * ctx.familles.length)];
    if (k === 'sorts') c.prog = Math.min(c.n, +ctx.cast || 0);   // ctx.cast = sorts lancés AUJOURD'HUI (comme la commande, il repart à zéro à minuit)
    return c;
  }
  // ctx = { uid, ecole, cast (sorts lancés au Grimoire AUJOURD'HUI ; null si le joueur n'a encore jamais lancé de sort), familles: [] }
  function commandes(D, now, ctx) {
    const j = jourCle(now), s = semaineCle(now), C = D.cmd = D.cmd || { j: '', liste: [], relance: 0, s: '', hebdo: null }; let neuf = false;
    if (C.j !== j) {
      const r = graine((ctx.uid || '') + '|' + j), dispo = Object.keys(CMD).filter(k => possible(k, ctx)), liste = [];
      while (liste.length < 3 && dispo.length) { const k = dispo.splice(Math.floor(r() * dispo.length), 1)[0]; if (k === 'sorts' && liste.some(c => CMD[c.type].besoin === 'clicker')) continue; liste.push(tirerCommande(r, k, ctx, j + '-' + liste.length)); }
      Object.assign(C, { j, liste, relance: 0 }); neuf = true;
    }
    if (C.s !== s) { const r = graine((ctx.uid || '') + '|S|' + s), ks = Object.keys(HEBDO), k = ks[Math.floor(r() * ks.length)];
      C.s = s; C.hebdo = { id: 'S' + s, type: k, n: HEBDO[k].n, fr: HEBDO[k].fr, prog: 0, rendu: false }; neuf = true; }
    C.liste.concat(C.hebdo || []).forEach(c => { if (c && !(c.prog >= 0 && c.prog !== null)) { c.prog = 0; neuf = true; } });   // répare les avancements « NaN » (mission des sorts avant le 2026-12-16)
    { const h = C.hebdo, T = h && HEBDO[h.type]; if (T && !h.rendu && h.n > T.n) { h.n = T.n; h.prog = Math.min(h.prog, T.n); neuf = true; } }   // objectif baissé en cours de semaine (25 → 12 créatures, 2026-12-16) : l'avancement est gardé
    if (ctx.cast != null) C.liste.forEach(c => { if (c.type === 'sorts' && !c.rendu) { delete c.base; c.prog = Math.min(c.n, Math.max(c.prog, +ctx.cast || 0)); } });
    return neuf;
  }
  const texteCmd = c => (CMD[c.type] || HEBDO[c.type]).txt(c);
  const tourCmd = c => TOURS[(CMD[c.type] || HEBDO[c.type]).tour];
  // évènement de jeu → avancement (v = quantité ; pour « etage », v = valeur atteinte) ; meta = { famille, ecole }
  function cmdEvent(D, type, v, meta) {
    const C = D.cmd; if (!C) return []; const finies = [];
    C.liste.concat(C.hebdo ? [C.hebdo] : []).forEach(c => {
      if (c.type !== type || c.rendu || c.prog >= c.n) return;
      if (type === 'famille' && meta && meta.famille !== c.x) return;
      const T = CMD[c.type] || HEBDO[c.type];
      c.prog = Math.min(c.n, T.max ? Math.max(c.prog, v) : c.prog + v); if (c.prog >= c.n) finies.push(c);
    });
    return finies;
  }
  // réclamer la récompense (une fois) ; i = index du jour ou 'hebdo'
  function cmdRendre(D, i) {
    const C = D.cmd, c = i === 'hebdo' ? C && C.hebdo : C && C.liste[i]; if (!c || c.rendu || c.prog < c.n) return null;
    c.rendu = true; if (c.fr) gagnerFragments(D, c.fr); else gagnerPO(D, c.po); stat(D, 'cmd.' + (i === 'hebdo' ? 'hebdo' : 'jour'));
    return c;
  }
  // relance gratuite (1 par jour) d'une commande pas encore remplie
  function cmdRelancer(D, i, ctx, now) {
    const C = D.cmd, c = C && C.liste[i]; if (!c || C.relance || c.rendu || c.prog >= c.n) return null;
    const r = graine((ctx.uid || '') + '|R|' + C.j + '|' + i), dispo = Object.keys(CMD).filter(k => possible(k, ctx) && !C.liste.some(x => x.type === k) && !(k === 'sorts' && C.liste.some(x => CMD[x.type] && CMD[x.type].besoin === 'clicker')));
    if (!dispo.length) return null;
    C.liste[i] = tirerCommande(r, dispo[Math.floor(r() * dispo.length)], ctx, C.j + '-r' + i); C.relance = 1; stat(D, 'cmd.relance'); return C.liste[i];
  }
  // fusion : même jour → avancement max / récompense rendue si rendue quelque part ; sinon le jour le plus récent
  function fusionCmd(a, b, aRecent) {
    a = a || {}; b = b || {}; const plusRecent = (x, y) => (x || '') > (y || '');
    const fus = (x, y) => (x && y && x.id === y.id) ? Object.assign({}, x, { prog: Math.max(+x.prog || 0, +y.prog || 0), rendu: x.rendu || y.rendu }) : (x || y);
    let M;
    if (a.j === b.j) { const base = (a.relance || 0) >= (b.relance || 0) ? a : b, autre = base === a ? b : a;
      M = { j: a.j, relance: Math.max(a.relance || 0, b.relance || 0), liste: (base.liste || []).map(c => fus(c, (autre.liste || []).find(x => x.id === c.id))) }; }
    else M = JSON.parse(JSON.stringify(plusRecent(a.j, b.j) ? a : b)), M = { j: M.j, liste: M.liste || [], relance: M.relance || 0 };
    if (a.s === b.s) { M.s = a.s; M.hebdo = fus(a.hebdo, b.hebdo); } else { const w = plusRecent(a.s, b.s) ? a : b; M.s = w.s; M.hebdo = w.hebdo ? JSON.parse(JSON.stringify(w.hebdo)) : null; }
    if (M.s === undefined) M.s = ''; if (M.hebdo === undefined) M.hebdo = null; if (!M.j) M.j = '';
    return M;
  }

  const api = { V, SAISON, PRIX, REPAR, RECHARGE_MS, ESSAIS_ENTRAINEMENT, SETS_MAX, jourCle, debutSemaine, vide, norm, fusion, journee, calendrier, resteMs, prochaineMs, enRecharge, mettreEnRecharge, accelerer,
    gagnerFragments, gagnerPO, acheter, rencontre, victoire, stat, corps, lire,
    TOURS, CMD, HEBDO, semaineCle, commandes, texteCmd, tourCmd, cmdEvent, cmdRendre, cmdRelancer, fusionCmd };
  root.DjData = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
