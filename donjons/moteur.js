// MOTEUR DE RÈGLES DES QUÊTES — prototype (CONCEPTION_QUETES.md §2-7). Partagé par la maquette (navigateur) et la simulation (Node).
// Aucune dépendance au DOM. Hasard injectable (rng) pour la simulation.
(function (root) {
  'use strict';
  const PUISS = { C: 1, PC: 1, R: 2, TR: 3, L: 4, A: 5 };
  const DES = ['1d6', '1d8', '1d10', '1d12', '2d8', '2d10'];
  const DE_RAR = { C: 0, PC: 0, R: 1, TR: 2, L: 3, A: 4 };
  const BASE = { pv: 15, atq: 0, def: 10, jds: 0 };   // PV 15 : réglé par simulation (10 = débutant mort 8 fois sur 10)
  const MAX_HARMO = 3, BESACE = 3;
  const SLOTS = ['main', 'main_g', 'armure', 'anneau1', 'anneau2', 'amulette', 'cape', 'ceinture'];   // + besace (3)

  const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;
  const bonusChiffre = (o, k) => { let m = null; (o.effets || []).forEach(e => { if (e.k === k && num(e.n) != null) m = Math.max(m == null ? -99 : m, e.n); }); return m; };
  const offensif = o => (o.effets || []).some(e => e.k === 'degats');
  const harmo = o => o.harmonisation !== false;

  // Emplacements possibles d'un objet (slot du bloc quete → emplacements de la fiche)
  function emplacements(o) {
    const s = o.quete && o.quete.slot;
    if (s === 'main') return ['main', 'main_g'];
    if (s === 'deux_mains') return ['main'];
    if (s === 'main_g') return ['main_g'];
    if (s === 'anneau') return ['anneau1', 'anneau2'];
    if (s === 'besace') return ['besace'];
    return s ? [s] : ['besace'];
  }

  // Ce que donne UN objet dans UN emplacement
  function apport(o, slot) {
    const p = PUISS[o.rarete] || 1, r = { pv: 0, atq: 0, def: 0, jds: 0, de: null, notes: [] };
    const q = o.quete || {};
    const deuxM = q.slot === 'deux_mains';
    if (slot === 'main') {
      r.atq = Math.max(p, bonusChiffre(o, 'bonus_attaque') || 0);
      r.de = DES[Math.min(DE_RAR[o.rarete] + (deuxM ? 1 : 0), DES.length - 1)];
    } else if (slot === 'main_g') {
      if (q.slot === 'main_g') r.def = Math.max(Math.max(p - 1, 1), bonusChiffre(o, 'bonus_ca') || 0);
      else r.atq = Math.floor(p / 2);
    } else if (slot === 'armure') r.def = Math.max(p, bonusChiffre(o, 'bonus_ca') || 0);
    else if (slot === 'anneau1' || slot === 'anneau2') r.jds = Math.max(offensif(o) ? Math.ceil(p / 2) : p, bonusChiffre(o, 'bonus_save') || 0);
    else if (slot === 'amulette') r.pv = 3 * p;
    else if (slot === 'cape') { r.def = 1; r.jds = 1 + (p >= 2 ? p - 1 : 0); }
    else if (slot === 'ceinture') { r.pv = 2 * p; if (p >= 3) r.atq = 1; }
    if (slot !== 'besace' && (o.effets || []).some(e => e.k === 'malediction')) { r.jds -= 1; r.notes.push('maudit : JdS −1'); }
    // Surcharge (variantes « +N ») : la valeur écrite dans quete.stats remplace la règle de rareté pour cette stat
    //   (sauf en main gauche pour une arme : la 2e main garde sa moitié)
    if (q.stats && slot !== 'besace') Object.keys(q.stats).forEach(k => { if (k in r && !(slot === 'main_g' && q.slot !== 'main_g')) r[k] = q.stats[k]; });
    return r;
  }

  // OBJETS DORMANTS : ce qui dépasse la règle ne compte JAMAIS, ni chez soi ni sur une fiche publiée (défense d'Arène, Registre) :
  // main gauche avec une arme à deux mains, et objets harmonisés au-delà de 3 (seuls les 3 plus forts comptent). Renvoie les emplacements à ignorer.
  function dormants(equip) {
    const out = [], vus = new Set(), H = [];
    SLOTS.forEach((s, i) => { const o = equip[s]; if (!o) return;
      if (s === 'main_g' && equip.main && equip.main.quete && equip.main.quete.slot === 'deux_mains') { out.push(s); return; }
      if (vus.has(o.id)) return; vus.add(o.id);
      if (harmo(o)) H.push({ s, i, v: score(apport(o, s)) + ((o.quete && o.quete.traits) || []).length * 0.3 }); });
    if (H.length > MAX_HARMO) H.sort((a, b) => b.v - a.v || a.i - b.i).slice(MAX_HARMO).forEach(x => out.push(x.s));
    return out;
  }

  // ---------- SOINS PAR OBJET (règles de l'utilisateur, 2026-12-16 : chaque objet suit sa fiche) ----------
  // n = utilisations par sortie ou par combat de Fosse ; de (dés) ou pv (fixe). type : rien = menu « Soin » · frappe = attaque qui soigne d'autant
  // · chant = soin passif, 1 par tour de combat, même PV pleins · releve = seul, à 0 PV · crit = seul, au coup critique. JAMAIS dans l'Arène.
  // Première brique de la future « barre d'objets » : une ligne = un objet utilisable.
  const SOIN_RAR = { C: '1d6+2', PC: '1d6+2', R: '2d6+2', TR: '3d6+3', L: '4d6+4', A: '4d6+4' }, FIOLE = '2d6+2';
  const SOINS = {
    'obj-0117': { n: 3, de: '2d6' }, 'obj-0385': { n: 1, de: '3d6+3' }, 'obj-0169': { n: 1, de: '1d4' }, 'obj-0222': { n: 1, de: '2d8' }, 'obj-0180': { n: 1, de: '6d4+6' },
    'obj-0286': { n: 3, de: '2d10' }, 'obj-0206': { n: 2, de: '4d6+4' }, 'obj-0351': { n: 3, de: '4d6+4' }, 'obj-0439': { n: 1, de: '3d6+3' }, 'obj-0138': { n: 1, pv: 6 }, 'obj-0392': { n: 1, de: '2d8' },
    'obj-0442': { n: 8, de: '3d6', type: 'frappe' }, 'obj-0243': { n: 12, de: '1d8', type: 'chant' }, 'obj-0440': { n: 1, de: '2d6', type: 'releve', av: true },
    // portés ailleurs que dans la besace : 1 fois
    'obj-0418': { n: 1, pv: 70 }, 'obj-0219': { n: 1, de: '5d8' }, 'obj-0044': { n: 1, de: '3d8' }, 'obj-0104': { n: 1, de: '2d8' }, 'obj-0193': { n: 1, de: '2d6' }, 'obj-0419': { n: 1, de: '1d8' },
    'obj-0028': { n: 1, de: '2d4' }, 'obj-0427': { n: 1, de: '1d6' }, 'obj-0174': { n: 1, de: '1d4' }, 'obj-0205': { n: 1, pv: 12, type: 'crit' }, 'obj-0012': { n: 1, de: '1d4', type: 'releve' }, 'obj-0005': { n: 1, de: '1d4', type: 'releve' }
  };
  function soinDe(o, case_) {   // règle de soin d'un objet (null : il ne soigne pas) ; repli : objet de besace qui soigne sans règle écrite
    const s = SOINS[o.id] || (case_ === 'besace' && (o.effets || []).some(e => e.k === 'soin') ? { n: 1, de: SOIN_RAR[o.rarete] } : null);
    return s ? Object.assign({ id: o.id, nom: o.nom }, s) : null;
  }
  const soinTxt = s => s.pv ? s.pv + ' PV' : s.de + ' PV', soinMoyen = s => s.pv || deMoyen(s.de), soinJet = (s, rng) => s.pv || lancer(s.de, rng);
  // charges du départ : { id: n }
  const chargesDe = f => { const c = {}; (f.soins || []).forEach(s => { c[s.id] = s.n; }); return c; };
  // menu « Soin » : objets (type vide), fiole emportée, fioles trouvées. p = { f, charges, fioles, offerte, potions }
  function menuSoins(p) {
    const L = p.f.soins.filter(s => !s.type).map(s => ({ cle: s.id, nom: s.nom, reste: p.charges[s.id] || 0, max: s.n, txt: soinTxt(s), moy: soinMoyen(s), objet: true }));
    if (p.fiolesDepart) L.push({ cle: 'fiole', nom: p.offerte ? 'Fiole offerte' : 'Fiole de soin', reste: p.fioles || 0, max: p.fiolesDepart, txt: FIOLE + ' PV', moy: deMoyen(FIOLE) });
    if (p.potions) L.push({ cle: 'trouvee', nom: 'Fiole trouvée', reste: p.potions, max: p.potions, txt: FIOLE + ' PV', moy: deMoyen(FIOLE) });
    return L;
  }
  const nbSoins = p => menuSoins(p).reduce((n, x) => n + x.reste, 0);
  // consomme un soin (cle ; sans clé : fiole trouvée, puis objet, puis fiole emportée) → { cle, nom, v } ou null
  function prendreSoin(p, cle, rng) {
    const L = menuSoins(p).filter(x => x.reste > 0), x = cle ? L.find(y => y.cle === cle) : (L.find(y => y.cle === 'trouvee') || L[0]); if (!x) return null;
    if (x.objet) { p.charges[x.cle]--; return { cle: x.cle, nom: x.nom, v: soinJet(p.f.soins.find(s => s.id === x.cle), rng) }; }
    if (x.cle === 'fiole') p.fioles--; else p.potions--; return { cle: x.cle, nom: x.nom, v: lancer(FIOLE, rng) };
  }
  // objet à effet encore chargé, le plus fort d'abord
  const soinPret = (p, type) => p.f.soins.filter(s => s.type === type && (p.charges[s.id] || 0) > 0).sort((a, b) => soinMoyen(b) - soinMoyen(a))[0] || null;

  // Fiche complète : equip = { main: obj, main_g: obj, …, besace: [obj, obj, obj] } ; rang 0-9 ; ecole 'div'…
  function fiche(equip, rang, ecole, ecole2) {   // ecole2 (v2.a3.68) : seconde école du Grimoire, +2 aux épreuves de son école (la spécialité, elle, donne l'avantage)
    const f = Object.assign({}, BASE, { de: '1d4', traits: new Set(), harmo: 0, rang: rang || 0, ecole: ecole || null, ecole2: (ecole2 && ecole2 !== ecole) ? ecole2 : null, erreurs: [], soins: [] });
    const vus = {};   // Donjons réels : equip.exemplaires = { id: copies possédées } → un objet peut être porté autant de fois qu'on en possède
    const tous = SLOTS.map(s => [s, equip[s]]).filter(x => x[1]).concat((equip.besace || []).filter(Boolean).map(o => ['besace', o]));
    if (equip.main && equip.main.quete && equip.main.quete.slot === 'deux_mains' && equip.main_g) f.erreurs.push('arme à deux mains : main gauche indisponible');
    const dort = f.dormants = dormants(equip);
    tous.forEach(([s, o]) => {
      vus[o.id] = (vus[o.id] || 0) + 1; const max = (equip.exemplaires && equip.exemplaires[o.id]) || 1;
      if (vus[o.id] > max) { f.erreurs.push(o.nom + (max > 1 ? ' : vous n’en possédez que ' + max : ' équipé deux fois')); return; }
      if (harmo(o) && s !== 'besace' && !(s === 'main_g' && equip.main && equip.main.quete && equip.main.quete.slot === 'deux_mains')) f.harmo++;
      if (dort.includes(s)) return;   // objet dormant : aucun bonus, aucun trait
      const a = apport(o, s);
      f.pv += a.pv; f.atq += a.atq; f.def += a.def; f.jds += a.jds; if (a.de) f.de = a.de;
      ((o.quete && o.quete.traits) || []).forEach(t => f.traits.add(t));
      const so = soinDe(o, s); if (so) { const d = f.soins.find(x => x.id === so.id); if (d) d.n += so.n; else f.soins.push(so); }   // deux exemplaires : leurs charges s'ajoutent
    });
    if (f.harmo > MAX_HARMO) f.erreurs.push('trop d\'objets harmonisés (' + f.harmo + '/' + MAX_HARMO + ') : seuls les ' + MAX_HARMO + ' plus forts comptent');
    if ((equip.besace || []).filter(Boolean).length > BESACE) f.erreurs.push('besace : 3 places');
    f.jds += Math.ceil((rang || 0) / 2);
    f.pvMax = f.pv;
    f.etatsSrc = root.QuetesEtats ? root.QuetesEtats.sources(dort.length ? Object.assign({}, equip, Object.fromEntries(dort.map(s => [s, null]))) : equip) : [];   // états que ses armes peuvent infliger (etats.js)
    return f;
  }

  // ---------- Dés ----------
  function lancer(expr, rng) { const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(expr); let t = 0; for (let i = 0; i < +m[1]; i++) t += 1 + Math.floor(rng() * +m[2]); return t + (+m[3] || 0); }
  const FORCE = [];   // OUTIL TESTEUR (maquette) : valeurs imposées aux prochains d20 du Mage
  function d20(rng, av, desav) {
    if (FORCE.length) { const v = FORCE.shift();   // dé truqué ; avec avantage/désavantage, le 2e dé est tiré pour ne pas changer le résultat
      if (av && !desav) return { d: v, des: [v, 1 + Math.floor(rng() * v)], mode: 'avantage' };
      if (desav && !av) return { d: v, des: [v, v + Math.floor(rng() * (21 - v))], mode: 'désavantage' };
      return { d: v, des: [v], mode: 'truqué' }; }
    const a = 1 + Math.floor(rng() * 20), b = 1 + Math.floor(rng() * 20);
    if (av && !desav) return { d: Math.max(a, b), des: [a, b], mode: 'avantage' };
    if (desav && !av) return { d: Math.min(a, b), des: [a, b], mode: 'désavantage' };
    return { d: a, des: [a], mode: '' };
  }
  const bonus2 = (f, opt) => (!!opt.ecole && !!f.ecole2 && opt.ecole === f.ecole2 && opt.ecole !== f.ecole) ? 2 : 0;
  // Jet de test : stat de la fiche + d20 ≥ DD ; avantage si un trait demandé est présent ou si l'école correspond
  function test(f, opt, rng) {
    const av = !!opt.avantageForce || (opt.av || []).some(t => f.traits.has(t)) || (!!opt.ecole && opt.ecole === f.ecole);
    const r = d20(rng, av, !!opt.desav), mod = (f[opt.jet] || 0) + bonus2(f, opt), total = r.d + mod;
    const ok = r.d === 20 || (r.d !== 1 && total >= opt.dd);
    return { ok, crit: r.d === 20, d: r.d, des: r.des, mode: r.mode, mod, total, dd: opt.dd };
  }
  // Probabilité de réussite (pour la politique du simulateur et l'affichage « chance »)
  function proba(f, opt) {
    const av = !!opt.avantageForce || (opt.av || []).some(t => f.traits.has(t)) || (!!opt.ecole && opt.ecole === f.ecole);
    const mod = (f[opt.jet] || 0) + bonus2(f, opt); let p1 = 0; for (let d = 1; d <= 20; d++) if (d === 20 || (d !== 1 && d + mod >= opt.dd)) p1++;
    p1 /= 20; return av ? 1 - (1 - p1) * (1 - p1) : opt.desav ? p1 * p1 : p1;
  }
  const deMoyen = expr => { const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(expr); return +m[1] * (+m[2] + 1) / 2 + (+m[3] || 0); };
  const plusUnDe = expr => { const m = /^(\d+)d(\d+)/.exec(expr); return (+m[1] + 1) + 'd' + m[2]; };

  // ---------- Équipement automatique « au mieux » ----------
  const score = a => a.atq * 2 + a.def * 2 + a.jds * 1.5 + a.pv * 0.5;
  function equiperAuMieux(coll) {
    const eq = { besace: [] }; let harmo = 0; const pris = new Set();
    const ordre = ['main', 'armure', 'main_g', 'anneau1', 'anneau2', 'amulette', 'cape', 'ceinture'];
    ordre.forEach(s => {
      if (s === 'main_g' && eq.main && eq.main.quete.slot === 'deux_mains') return;
      const cands = coll.filter(o => !pris.has(o.id) && emplacements(o).includes(s) && (o.harmonisation === false || harmo < MAX_HARMO))
        .map(o => ({ o, v: score(apport(o, s)) + (o.quete.traits.length * 0.3) - (o.harmonisation !== false ? 0.8 : 0) })).sort((a, b) => b.v - a.v);
      if (cands.length && cands[0].v > 0) { eq[s] = cands[0].o; pris.add(cands[0].o.id); if (cands[0].o.harmonisation !== false) harmo++; }
    });
    const soin = coll.filter(o => !pris.has(o.id) && emplacements(o).includes('besace') && o.effets.some(e => e.k === 'soin')).sort((a, b) => PUISS[b.rarete] - PUISS[a.rarete])[0];
    if (soin) { eq.besace.push(soin); pris.add(soin.id); }
    const deja = new Set(Object.values(eq).flat().filter(Boolean).flatMap(o => o.quete ? o.quete.traits : []));
    coll.filter(o => !pris.has(o.id) && emplacements(o).includes('besace'))
      .map(o => ({ o, n: o.quete.traits.filter(t => !deja.has(t)).length })).sort((a, b) => b.n - a.n)
      .slice(0, BESACE - eq.besace.length).forEach(x => { if (x.n > 0) { eq.besace.push(x.o); x.o.quete.traits.forEach(t => deja.add(t)); } });
    return eq;
  }
  const TAUX = [['C', 40], ['PC', 25], ['R', 20], ['TR', 8], ['L', 5], ['A', 2]];
  function collection(n, rng, OBJETS) {
    const parR = {}; OBJETS.forEach(o => (parR[o.rarete] = parR[o.rarete] || []).push(o));
    const s = new Map();
    for (let i = 0; i < n; i++) { let x = rng() * 100, r = 'C'; for (const [k, p] of TAUX) { if (x < p) { r = k; break; } x -= p; } const l = parR[r]; const o = l[Math.floor(rng() * l.length)]; s.set(o.id, o); }
    return [...s.values()];
  }

  // PHOTO (JSON) d'un combat en cours : données seules (les Set sont gardés, le hasard et les fonctions non) ; rendre() recrée l'objet avec ses méthodes
  const photo = o => JSON.stringify(Object.assign({}, o, { rng: undefined, log: (o.log || []).slice(-60) }), (k, v) => v instanceof Set ? { _set: Array.from(v) } : typeof v === 'function' ? undefined : v);
  function rendre(txt, Classe, rng) { const o = JSON.parse(txt, (k, v) => v && typeof v === 'object' && Array.isArray(v._set) ? new Set(v._set) : v); return Object.assign(Object.create(Classe.prototype), o, { rng: rng || Math.random }); }

  root.QuetesMoteur = { SOINS, SOIN_RAR, FIOLE, soinDe, soinTxt, soinMoyen, soinJet, chargesDe, menuSoins, nbSoins, prendreSoin, soinPret, photo, rendre, PUISS, DES, BASE, MAX_HARMO, BESACE, SLOTS, emplacements, apport, dormants, fiche, lancer, d20, test, proba, deMoyen, plusUnDe, equiperAuMieux, collection, TAUX, FORCE };
  if (typeof module !== 'undefined') module.exports = root.QuetesMoteur;
})(typeof window !== 'undefined' ? window : globalThis);
