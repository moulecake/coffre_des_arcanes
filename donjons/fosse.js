// ============================================================
// LA FOSSE (Défis, phase 3a, 2026-12-01) — moteur du boss du jour en ÉQUIPE DE 3. Logique pure (aucun DOM) : testable en Node
// (scripts/tests/test-defis.js) et simulable (scripts/simulations/fosse.js). Conception : CONCEPTION_QUETES.md §34.
//  • 4 niveaux (Novice → Archimage) : prix d'entrée (l'Égide : les objets ne partent pas en recharge), Puissance minimale, plafond du
//    Voile égalisateur (un allié plus fort est ramené au plafond), récompenses.
//  • Boss du jour : tiré par la date parmi les boss débloqués jusqu'au chapitre (gardien du Quotidien, boss de l'Île, boss propre à la Fosse).
//  • 3 phases (66 % / 33 %), mécanique du jour par phase ; le boss ANNONCE son prochain coup un tour à l'avance.
//  • Actions du joueur : attaquer · protéger un allié · objet (soin de la besace) · trait d'un allié (1 fois par allié et par combat).
//  • Les alliés agissent seuls (une attaque par tour). Kikimeter : dégâts, protections, traits par membre.
// Dépend de QuetesMoteur (moteur.js) et QuetesBestiaire (bestiaire.js).
// ============================================================
(function (root) {
  'use strict';
  const M = root.QuetesMoteur, B = root.QuetesBestiaire;
  // ★ réglages (simulation : node scripts/simulations/fosse.js)
  const NIVEAUX = [
    { k: 'novice', nom: 'Novice', prix: 50, pmin: 0, conseil: 15, plafond: 25, fr: 1, pv: 1.7, def: 0, atq: 1, dd: 11 },
    { k: 'adepte', nom: 'Adepte', prix: 150, pmin: 20, conseil: 28, plafond: 35, fr: 2, pv: 2.4, def: 1, atq: 2, dd: 12 },
    { k: 'maitre', nom: 'Maître', prix: 400, pmin: 30, conseil: 38, plafond: 45, fr: 3, pv: 3.1, def: 2, atq: 3, dd: 13 },
    { k: 'archimage', nom: 'Archimage', prix: 1000, pmin: 40, conseil: 48, plafond: 99, fr: 3, pv: 3.0, def: 3, atq: 3, dd: 14 }
  ];
  const GAIN_PO = 1.6, RATTRAPAGE = 2, TOURS_MAX = 30, CHANCE_TROPHEE_MAITRE = 0.25;
  // Boss propres à la Fosse (un par chapitre, textes originaux © MCC)
  const S = (pv, def, atq, de) => ({ pv, def, atq, de });
  const BOSS_FOSSE = {
    1: { id: 'pecheur-sans-visage', sem: 1, nom: 'Le Pêcheur Sans Visage', famille: 'esprit', stats: S(15, 13, 4, '1d8'), faiblesses: ['lumiere', 'feu'], resistances: ['eau'],
      description: 'Une silhouette en ciré trempé, debout sur une barque qui ne flotte sur rien. Sous la capuche, il n’y a qu’une brume. Son filet ne remonte pas des poissons.' },
    2: { id: 'marchande-voeux', sem: 2, nom: 'La Marchande de Vœux', famille: 'humanoïde', stats: S(16, 13, 4, '1d8'), faiblesses: ['detection', 'lumiere'], resistances: ['charme'],
      description: 'Elle vend des vœux en flacons, au marché, à la nuit tombée. Ceux qui ne paient pas restent à son étal, sous forme de bibelots.' },
    3: { id: 'gardien-lanterne-noire', sem: 3, nom: 'Le Gardien de la Lanterne Noire', famille: 'construct', stats: S(18, 14, 4, '1d10'), faiblesses: ['foudre', 'force_brute'], resistances: ['feu'],
      description: 'Un automate de cuivre noirci qui veille sur une lanterne dont la flamme est d’ombre. Il ne laisse personne monter au sommet du phare.' },
    4: { id: 'grue-de-fer', sem: 4, nom: 'La Grue de Fer', famille: 'construct', stats: S(20, 14, 5, '1d10'), faiblesses: ['foudre', 'acide'], resistances: ['force_brute'],
      description: 'La grande grue des Docks Secs a arraché ses chaînes. Elle pivote toute seule, et son crochet cherche quelque chose — ou quelqu’un.' }
  };
  const ILE_BOSS = { 1: 'pretre-jaguar', 2: 'mere-lianes', 3: 'esprit-volcan', 4: 'oracle-sans-bouche' };
  const GARDIEN = { 1: 'gorge-brume', 2: 'peseur-bronze', 3: 'gardien-feu', 4: 'calfat-noye' };
  // mécaniques (une par phase 2 et 3, tirée par la date)
  const MECA = {
    rage:      { nom: 'Rage', txt: 'La créature enrage : ses coups portent plus fort (ATQ +2).' },
    carapace:  { nom: 'Carapace', txt: 'Sa peau durcit comme de la pierre (DEF +2).' },
    drain:     { nom: 'Drain', txt: 'Chaque blessure qu’elle inflige la soigne de moitié.' },
    brume:     { nom: 'Brume', txt: 'Une brume épaisse tombe : toutes les attaques ont le désavantage, sauf pour qui voit dans le noir ou porte la lumière.' },
    frenesie:  { nom: 'Frénésie', txt: 'Elle frappe deux fois par tour.' },
    regen:     { nom: 'Régénération', txt: 'Ses plaies se referment : +2 PV à chaque tour.' }
  };
  const graine = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };

  // ---- Puissance (UNE seule formule, affichée et utilisée par le Voile) ----
  const puissance = f => Math.max(0, Math.round(f.atq * 2 + (f.def - 10) * 2 + f.jds * 1.5 + (f.pvMax - 15) * 0.5 + f.traits.size * 0.3));
  // Voile égalisateur : un mage plus puissant que le plafond est ramené au plafond (ATQ, DEF, JdS, PV réduits en proportion ; traits gardés)
  function voile(f, plafond) {
    const p = puissance(f); if (p <= plafond) return f;
    const k = plafond / p, g = Object.assign({}, f, { traits: new Set(f.traits) });
    g.atq = Math.round(f.atq * k); g.def = 10 + Math.round((f.def - 10) * k); g.jds = Math.round(f.jds * k); g.pvMax = g.pv = 15 + Math.round((f.pvMax - 15) * k); g.voile = true; return g;
  }
  // PNJ « étudiant soudoyé » : puissance fixe, SOUS le plafond (toujours moins rentable qu'un vrai mage), prix en PO
  const PNJ_NOMS = ['Ilda, étudiante en Évocation', 'Corwen, apprenti illusionniste', 'Maëlis, étudiante en Abjuration', 'Taddeo, apprenti nécromancien', 'Sefa, étudiante en Divination', 'Ourell, apprenti transmutateur'];
  const PNJ_TRAITS = ['lumiere', 'feu', 'vision', 'foudre', 'force_brute', 'detection'];
  const prixPnj = n => [20, 50, 120, 300][n];
  function pnj(n, i) {
    const N = NIVEAUX[n], cible = Math.round(Math.min(N.plafond, N.conseil + 6) * 0.72), t = PNJ_TRAITS[i % PNJ_TRAITS.length];
    const atq = Math.round(cible * 0.14), def = 10 + Math.round(cible * 0.12), pv = 15 + Math.round(cible * 0.3);
    return { nom: PNJ_NOMS[i % PNJ_NOMS.length], pnj: true, trait: t, f: { atq, def, jds: Math.round(cible * 0.08), pv, pvMax: pv, de: cible > 30 ? '1d10' : '1d8', traits: new Set([t]), soins: [], rang: 1, ecole: null } };
  }

  // ---- boss du jour ----
  function pool(chapitre) { const ids = []; for (let c = 1; c <= Math.min(4, chapitre || 1); c++) ids.push(GARDIEN[c], ILE_BOSS[c], BOSS_FOSSE[c].id); return ids; }
  const creature = id => B.parId[id] || Object.values(BOSS_FOSSE).find(b => b.id === id);
  function duJour(jour, chapitre) {
    const r = graine('fosse-' + jour), P = pool(chapitre), id = P[Math.floor(r() * P.length)], ks = Object.keys(MECA);
    const m2 = ks[Math.floor(r() * ks.length)]; let m3 = ks[Math.floor(r() * ks.length)]; if (m3 === m2) m3 = ks[(ks.indexOf(m2) + 1) % ks.length];
    return { id, meca: [null, m2, m3] };
  }
  function bossDe(id, n, meca) {
    const c = creature(id), N = NIVEAUX[n], st = c.stats, pv = Math.round((st.pv * 2.5 + 20) * N.pv);
    return { id, nom: c.nom, famille: c.famille, description: c.description, pv, pvMax: pv, def: st.def + N.def, atq: st.atq + N.atq, de: n >= 3 ? M.plusUnDe(st.de) : st.de,
      faiblesse: c.faiblesses || [], resistances: c.resistances || [], phase: 1, meca: meca || [null, 'rage', 'frenesie'], dd: N.dd };
  }

  // ---- combat (v2, 2026-12-02 : TOUR PAR TOUR avec initiative) ----
  // Chacun agit à son tour dans l'ordre d'initiative (d20 + bonus, tiré au début). Le joueur ne contrôle QUE son mage :
  // attaquer · protéger (il prend à la place d'un allié le prochain coup qui le vise, DEF +2, jusqu'à son prochain tour) · soigner · attaque spéciale
  // (avantage + 1 dé, 2 sur un point faible ; ensuite elle se recharge sur un 6 au d6 au début de chaque tour). Une fois par tour, il peut donner un
  // ORDRE gratuit à un allié (attaquez, protégez X, soignez X, attaque spéciale) : l'allié obéit le plus souvent, mais peut préférer sa stratégie.
  // Le moteur produit une liste d'ÉVÈNEMENTS (evts) que la page anime un par un (dés, cartes qui s'illuminent, cibles touchées).
  const OBEIT = 0.75, ROUNDS_MAX = 20;
  const ET = () => root.QuetesEtats;   // moteur d'états (etats.js), facultatif
  const SOIN_ALLIE = '2d4+2';
  // opts.fiole = 1 : votre fiole de soin (opts.offerte : prêtée à l'entraînement, jamais consommée)
  function Combat(boss, membres, rng, opts) {
    this.rng = rng || Math.random; this.boss = boss; this.tour = 0; this.fin = null; this.log = []; this.evts = []; this.desav = {};
    this.eq = membres.map((m, i) => Object.assign({ i, pv: m.f.pvMax, pvMax: m.f.pvMax, ko: false, spe: true, garde: null, ordre: null, fioles: m.joueur ? 0 : 1,
      kiki: { deg: 0, prot: 0, traits: 0, soin: 0 } }, m));
    this.f.soins = this.f.soins || []; this.charges = M.chargesDe(this.f); this.fioles = (opts && opts.fiole) || 0; this.fiolesDepart = this.fioles; this.offerte = !!(opts && opts.offerte); this.potions = 0;   // soins du joueur (moteur.js)
    this.eq[0].chant = this.chants(); boss.etats = boss.etats || {}; this.eq.forEach(m => { m.etats = {}; });
    // INITIATIVE : chacun lance un d20 + bonus (½ JdS ; le boss : ½ ATQ) ; jets gardés pour l'ouverture du combat
    const jet = (k, bonus) => { const d = 1 + Math.floor(this.rng() * 20); return { k, d, bonus, total: d + bonus }; };
    this.jets = this.eq.map(m => jet(m.i, Math.floor((m.f.jds || 0) / 2))).concat([jet('B', Math.floor(boss.atq / 2))]);
    this.ordre = this.jets.slice().sort((a, b) => b.total - a.total || (a.k === 0 ? -1 : b.k === 0 ? 1 : 0)).map(x => x.k); this.pos = -1; this.attente = false; this.ordreDonne = false;
    this.annonce = this.choisir();
  }
  const P = Combat.prototype;
  Object.defineProperty(P, 'f', { get() { return this.eq[0].f; } });   // fiche du joueur (pour les soins de moteur.js)
  const nomCourt = m => m.nom.split(',')[0];
  P.chants = function () { return this.f.soins.filter(s => s.type === 'chant').reduce((n, s) => n + (this.charges[s.id] || 0), 0); };
  P.rage = function () { return M.soinPret(this, 'frappe'); };
  // rend v PV à un membre (poison : moitié) → PV vraiment rendus
  P.rendrePV = function (c, v) { if (ET()) v = ET().soin(c, v); v = Math.min(v, c.pvMax - c.pv); c.pv += v; return v; };
  // chaque évènement emporte une PHOTO de l'état (PV, KO, états…) : l'écran affiche celle de la bulle en cours, jamais l'état « en avance » du moteur
  const cp = o => JSON.parse(JSON.stringify(o || {}));
  P.vue = function () { const b = this.boss; return { b: { pv: b.pv, phase: b.phase, etats: cp(b.etats) }, eq: (this.eq || []).map(m => ({ pv: m.pv, ko: m.ko, spe: m.spe, fioles: m.fioles, chant: m.chant, garde: m.garde, ordre: m.ordre, etats: cp(m.etats) })), a: this.annonce ? Object.assign({}, this.annonce) : null }; };
  P.emit = function (ev) { if (this.boss) ev.vue = this.vue(); this.evts.push(ev); if (ev.txt) this.log.push(ev.txt); return ev; };
  P.vivants = function () { return this.eq.filter(m => !m.ko); };
  P.mecaActive = function (k) { const b = this.boss; return (b.phase >= 2 && b.meca[1] === k) || (b.phase >= 3 && b.meca[2] === k); };
  P.brume = function (m) { return this.mecaActive('brume') && !m.f.traits.has('vision') && !m.f.traits.has('lumiere'); };
  P.choisir = function () {
    const v = this.vivants(), r = this.rng(), cible = v[Math.floor(this.rng() * v.length)];
    return { type: r < 0.45 ? 'frappe' : r < 0.65 ? 'charge' : r < 0.85 ? 'balayage' : 'souffle', cible: cible ? cible.i : 0 };
  };
  P.texteAnnonce = function () {
    const a = this.annonce, b = this.boss.nom, c = this.eq[a.cible] ? nomCourt(this.eq[a.cible]) : '';
    return { frappe: b + ' se tourne vers ' + c + '.', charge: b + ' fixe ' + c + ' et se ramasse pour une charge (dégâts doublés) !', balayage: b + ' prend de l’élan pour balayer toute l’équipe.', souffle: b + ' inspire profondément…' }[a.type];
  };
  // une attaque d'un membre sur le boss
  P.frapper = function (m, special, frappe) {   // frappe : objet « frappe » (Rage Rouge), dégâts en plus et autant de PV rendus si le coup touche
    const b = this.boss; if (b.pv <= 0 || m.ko) return;
    const tf = b.faiblesse.find(t => m.f.traits.has(t)), faible = !!tf, elan = !!m.elan, av = faible || special || elan, sonne = !!this.desav[m.i], brume = this.brume(m), etourdi = !!(ET() && ET().desav(m)), ds = sonne || brume || etourdi; this.desav[m.i] = false;
    const raisons = [].concat(faible ? ['point faible « ' + (({ lumiere: 'lumière', detection: 'détection', elementaire: 'élémentaire', electricite: 'électricité' })[tf] || String(tf).replace(/_/g, ' ')) + ' »'] : [], special ? ['attaque spéciale'] : [], elan ? ['relevé par la Source'] : []), contre = [].concat(sonne ? ['sonné par le souffle'] : [], brume ? ['brume'] : [], etourdi ? ['étourdi'] : []);
    const mod = av && ds ? ' (avantage et désavantage s’annulent : ' + raisons.concat(contre).join(', ') + ')' : av ? ' (avantage : ' + raisons.join(', ') + ')' : ds ? ' (désavantage : ' + contre.join(', ') + ')' : '';
    const def = b.def + (this.mecaActive('carapace') ? 2 : 0), r = M.d20(this.rng, av, ds), touche = r.d === 20 || (r.d !== 1 && r.d + m.f.atq >= def);
    let deg = 0, rage = 0; m.elan = false;
    if (touche) { let de = faible ? M.plusUnDe(m.f.de) : m.f.de; if (special) { de = M.plusUnDe(de); if (faible) de = M.plusUnDe(de); }
      deg = M.lancer(de, this.rng); if (r.d === 20) deg *= 2; if (!faible && b.resistances.some(t => m.f.traits.has(t))) deg = Math.max(1, Math.floor(deg / 2));
      if (ET()) deg = ET().reduire(m, deg);
      if (frappe && this.charges[frappe.id] > 0) { this.charges[frappe.id]--; rage = M.soinJet(frappe, this.rng); deg += rage; }
      b.pv = Math.max(0, b.pv - deg); m.kiki.deg += deg; }
    if (special) m.kiki.traits++;
    this.emit({ t: 'att', src: m.i, cib: 'B', des: r.des, d: r.d, mode: r.mode, atq: m.f.atq, total: r.d + m.f.atq, def, touche, deg, crit: r.d === 20, special, faible, rage,
      txt: (m.joueur ? 'Vous ' + (special ? 'lancez votre attaque spéciale' : frappe ? 'frappez avec rage' : 'frappez') : nomCourt(m) + (special ? ' lance son attaque spéciale' : ' frappe')) + mod + (touche ? ' : −' + deg + ' PV' + (r.d === 20 ? ' (critique !)' : '') + (faible ? ' · point faible !' : '') : ' : raté.') });
    if (rage) { const v = this.rendrePV(m, rage); m.kiki.soin += v; this.emit({ t: 'soin', src: m.i, cib: m.i, v, rage: true, txt: 'Votre marque boit sa force : +' + v + ' PV.' }); }
    const cr = m.joueur && touche && r.d === 20 && M.soinPret(this, 'crit');
    if (cr) { this.charges[cr.id]--; const v = this.rendrePV(m, M.soinJet(cr, this.rng)); m.kiki.soin += v; this.emit({ t: 'soin', src: m.i, cib: m.i, v, txt: cr.nom + ' se nourrit du coup critique : +' + v + ' PV.' }); }
    const et = touche && b.pv > 0 && ET() ? ET().infliger(b, m.f.etatsSrc, this.rng) : null;
    if (et) this.emit({ t: 'etat', src: m.i, cib: 'B', k: et.k, txt: ET().txtInflige(b.nom, et.k) });
    this.phases();
  };
  P.phases = function () {
    const b = this.boss, p = b.pv / b.pvMax, n = p <= 1 / 3 ? 3 : p <= 2 / 3 ? 2 : 1;
    while (b.phase < n && b.pv > 0) { b.phase++; const k = b.meca[b.phase - 1]; this.emit({ t: 'phase', n: b.phase, meca: k, txt: 'Phase ' + b.phase + ' — ' + MECA[k].nom + ' : ' + MECA[k].txt }); }
    if (b.pv <= 0 && !this.fin) { this.fin = 'victoire'; this.emit({ t: 'fin', res: 'victoire', txt: b.nom + ' s’effondre au fond de la Fosse !' }); }
  };
  P.soigner = function (m, cible, cle) {
    let v, nom = '';
    if (m.joueur) { const x = M.prendreSoin(this, cle, this.rng); if (!x) return false; v = x.v; nom = ' (' + x.nom + ')'; }
    else { if (m.fioles < 1) return false; m.fioles--; v = M.lancer(SOIN_ALLIE, this.rng); }
    const c = this.eq[cible]; v = this.rendrePV(c, v); m.kiki.soin += v;
    this.emit({ t: 'soin', src: m.i, cib: c.i, v, txt: (m.joueur ? 'Vous soignez ' : nomCourt(m) + ' soigne ') + (c.i === m.i ? (m.joueur ? 'vos blessures' : 'ses blessures') : nomCourt(c)) + nom + ' : +' + v + ' PV.' }); return true;
  };
  P.proteger = function (m, cible) { m.garde = cible; this.emit({ t: 'garde', src: m.i, cib: cible, txt: (m.joueur ? 'Vous vous placez' : nomCourt(m) + ' se place') + ' devant ' + nomCourt(this.eq[cible]) + '.' }); };
  P.subir = function (m, deg) {
    m.pv = Math.max(0, m.pv - deg); if (this.mecaActive('drain')) this.boss.pv = Math.min(this.boss.pvMax, this.boss.pv + Math.floor(deg / 2));
    const s = m.pv === 0 && m.joueur && M.soinPret(this, 'releve');   // objet qui relève : un seul par chute, le plus fort d'abord
    if (s) { this.charges[s.id]--; const v = m.pv = Math.min(m.pvMax, M.soinJet(s, this.rng)); m.elan = !!s.av; m.kiki.soin += v; this.emit({ t: 'releve', cib: m.i, v, id: s.id, txt: 'Vous tombez… mais ' + s.nom + ' vous relève : +' + v + ' PV' + (s.av ? ', avantage à votre prochain coup !' : ' !') }); return; }
    if (m.pv === 0) { m.ko = true; m.garde = null; this.emit({ t: 'ko', cib: m.i, txt: (m.joueur ? 'Vous êtes' : nomCourt(m) + ' est') + ' hors de combat.' }); }
  };
  P.coupBoss = function () {
    const b = this.boss, a = this.annonce, atq = b.atq + (this.mecaActive('rage') ? 2 : 0);
    const viser = (m, bonus, mult) => {
      if (m.ko) return; const g = this.eq.find(x => !x.ko && x.garde === m.i && x.i !== m.i), cible = g || m, def = g ? g.f.def + 2 : m.f.def, d1 = 1 + Math.floor(this.rng() * 20), d = ET() && ET().desav(b) ? Math.min(d1, 1 + Math.floor(this.rng() * 20)) : d1;
      const touche = d === 20 || (d !== 1 && d + atq + bonus >= def), brut = touche ? Math.round((d === 20 ? Math.round(M.deMoyen(b.de) * 2 - 1) : M.lancer(b.de, this.rng)) * mult) : 0, deg = ET() ? ET().reduire(b, brut) : brut;
      if (g && touche) g.kiki.prot += deg;
      this.emit({ t: 'att', src: 'B', cib: cible.i, protege: g ? m.i : null, d, total: d + atq + bonus, def, touche, deg, crit: d === 20,
        txt: g ? nomCourt(g) + ' s’interpose devant ' + nomCourt(m) + (touche ? ' : −' + deg + ' PV.' : ' et pare le coup.') : b.nom + (touche ? ' touche ' + (m.joueur ? 'vous' : nomCourt(m)) + ' : −' + deg + ' PV' + (d === 20 ? ' (critique)' : '') + '.' : ' manque ' + (m.joueur ? 'vous' : nomCourt(m)) + '.') });
      if (touche) this.subir(cible, deg);
    };
    if (a.type === 'souffle') this.vivants().forEach(m => { const r = M.test(m.f, { jet: 'jds', dd: b.dd }, this.rng); if (!r.ok) this.desav[m.i] = true;
      this.emit({ t: 'jds', cib: m.i, ok: r.ok, total: r.total, dd: b.dd, txt: (m.joueur ? 'Vous' : nomCourt(m)) + ' — sauvegarde ' + r.total + ' contre ' + b.dd + (r.ok ? ' : tient bon.' : ' : désavantage au prochain coup.') }); });
    else if (a.type === 'balayage') this.vivants().forEach(m => viser(m, -2, 1));
    else viser(this.eq[a.cible].ko ? (this.vivants()[0] || this.eq[0]) : this.eq[a.cible], 0, a.type === 'charge' ? 2 : 1);
  };
  P.tourBoss = function () {
    const n = this.mecaActive('frenesie') ? 2 : 1;
    this.emit({ t: 'tour', qui: 'B', txt: '' });
    if (ET()) { ET().debut(this.boss, this.rng).forEach(x => { if (this.fin) return; this.boss.pv = Math.max(0, this.boss.pv - x.deg); this.emit({ t: 'etat', cib: 'B', k: x.k, deg: x.deg, txt: ET().txtTick(this.boss.nom, x.k, x.deg) }); this.phases(); });
      if (this.fin) return; if (ET().desav(this.boss)) this.emit({ t: 'etat', cib: 'B', k: 'etourdi', txt: this.boss.nom + ' chancelle, étourdi (désavantage).' }); }
    for (let k = 0; k < n && !this.fin; k++) { if (k) this.annonce = this.choisir(); this.coupBoss(); if (this.eq[0].ko && !this.fin) { this.fin = 'defaite'; this.emit({ t: 'fin', res: 'defaite', txt: 'Vous tombez : l’équipe vous ramène à la surface.' }); } }
    if (!this.fin && this.mecaActive('regen') && this.boss.pv > 0) { this.boss.pv = Math.min(this.boss.pvMax, this.boss.pv + 2); this.emit({ t: 'regen', v: 2, txt: this.boss.nom + ' régénère (+2 PV).' }); }
    if (ET()) ET().fin(this.boss);
    if (!this.fin) { this.annonce = this.choisir(); this.emit({ t: 'annonce', a: Object.assign({}, this.annonce), txt: this.texteAnnonce() }); }
  };
  // début du tour d'un membre : sa garde tombe, son attaque spéciale peut se recharger (6 au d6)
  P.debutTour = function (m) {
    m.garde = null; this.emit({ t: 'tour', qui: m.i, txt: '' });
    if (!m.spe) { const d = 1 + Math.floor(this.rng() * 6), ok = d === 6; if (ok) m.spe = true;   // recharge de l'attaque spéciale : un d6, seulement sur un 6
      this.emit({ t: 'd6', src: m.i, d, ok, txt: (m.joueur ? 'Vous lancez' : nomCourt(m) + ' lance') + ' le d6 de recharge : ' + d + (ok ? ' — attaque spéciale rechargée !' : ' — pas encore.') }); }
  };
  // stratégie d'un allié (et du joueur en simulation)
  P.strategie = function (m) {
    const v = this.vivants(), a = this.annonce, peutSoin = m.joueur ? !!this.soinDispo() : m.fioles > 0, b = this.boss;
    if (m.joueur && m.pv < m.pvMax * 0.75 && this.rage()) return { type: 'rage' };
    if (peutSoin && m.pv < m.pvMax * 0.35) return { type: 'soigner', cible: m.i };
    const bas = v.filter(x => x.i !== m.i && x.pv < x.pvMax * 0.3)[0]; if (peutSoin && bas) return { type: 'soigner', cible: bas.i };
    if (a.type === 'charge' && a.cible !== m.i && !this.eq[a.cible].ko && m.pv > m.pvMax * 0.5 && this.rng() < 0.6) return { type: 'proteger', cible: a.cible };
    if (m.spe && (b.faiblesse.some(t => m.f.traits.has(t)) || b.pv < b.pvMax * 0.5 || this.rng() < 0.3)) return { type: 'special' };
    return { type: 'attaquer' };
  };
  P.possible = function (m, act) {
    if (act.type === 'special') return m.spe; if (act.type === 'rage') return !!m.joueur && !!this.rage();
    if (act.type === 'proteger') return act.cible != null && act.cible !== m.i && this.eq[act.cible] && !this.eq[act.cible].ko;
    if (act.type === 'soigner') return (m.joueur ? (act.cle ? M.menuSoins(this).some(x => x.cle === act.cle && x.reste > 0) : !!this.soinDispo()) : m.fioles > 0) && this.eq[act.cible] && !this.eq[act.cible].ko && this.eq[act.cible].pv < this.eq[act.cible].pvMax;
    return act.type === 'attaquer';
  };
  P.executer = function (m, act) {
    if (act.type === 'special') { m.spe = false; this.frapper(m, true); }
    else if (act.type === 'proteger') this.proteger(m, act.cible);
    else if (act.type === 'soigner') this.soigner(m, act.cible, act.cle);
    else if (act.type === 'rage') this.frapper(m, false, this.rage());
    else this.frapper(m, false);
  };
  P.tourAllie = function (m) {
    this.debutTour(m); let act = null;
    if (m.ordre) { const o = m.ordre; m.ordre = null;
      if (this.possible(m, o) && this.rng() < OBEIT) { act = o; this.emit({ t: 'obeit', src: m.i, txt: nomCourt(m) + ' suit votre ordre.' }); }
      else this.emit({ t: 'refus', src: m.i, txt: nomCourt(m) + ' préfère jouer sa stratégie.' }); }
    if (!act) act = this.strategie(m);
    this.executer(m, this.possible(m, act) ? act : { type: 'attaquer' });
  };
  // avance jusqu'au prochain tour du joueur (ou la fin) ; renvoie les évènements produits
  P.avancer = function () {
    let garde = 0;
    while (!this.fin && garde++ < 50) {
      this.pos++; if (this.pos >= this.ordre.length) { this.pos = 0; this.tour++; if (this.tour > ROUNDS_MAX) { this.fin = 'defaite'; this.emit({ t: 'fin', res: 'defaite', txt: 'Épuisée, l’équipe doit remonter.' }); break; } this.emit({ t: 'round', n: this.tour, txt: '— Tour ' + this.tour + ' —' }); }
      const k = this.ordre[this.pos];
      if (k === 'B') { this.tourBoss(); continue; }
      const m = this.eq[k]; if (m.ko) continue;
      if (m.joueur) { this.debutTour(m); this.attente = true; this.ordreDonne = false; this.emit({ t: 'a-vous', txt: '' }); break; }
      this.tourAllie(m);
    }
    return this.evts.splice(0);
  };
  P.demarrer = function () { this.emit({ t: 'init', jets: this.jets.map(j => Object.assign({}, j)), txt: 'Initiative : ' + this.ordre.map(k => k === 'B' ? this.boss.nom : this.eq[k].joueur ? 'vous' : nomCourt(this.eq[k])).join(', puis ') + '.' }); this.emit({ t: 'annonce', a: Object.assign({}, this.annonce), txt: this.texteAnnonce() }); return this.avancer(); };
  // action du joueur : { type: 'attaquer' | 'proteger' | 'soigner' | 'special', cible } → évènements jusqu'à son prochain tour (ou null si impossible)
  P.jouer = function (act) {
    const moi = this.eq[0]; if (this.fin || !this.attente || !this.possible(moi, act)) return null;
    this.attente = false; this.executer(moi, act); if (!this.fin) this.chanter(moi); if (this.fin) return this.evts.splice(0); return this.avancer();
  };
  // Loriot d'Or : il chante à la fin de chacun de vos tours, même PV pleins
  P.chanter = function (m) { const s = M.soinPret(this, 'chant'); if (!s) return; this.charges[s.id]--; m.chant = this.chants(); const v = this.rendrePV(m, M.soinJet(s, this.rng)); m.kiki.soin += v;
    this.emit({ t: 'soin', src: m.i, cib: m.i, v, chant: true, txt: 'Le loriot d’or chante' + (v ? ' : +' + v + ' PV.' : '.') }); };
  // ORDRE (gratuit, 1 par tour) : { type, qui: index d'allié | 'tous', cible } → évènement « ordre » (l'allié décidera à son tour)
  P.ordonner = function (o) {
    if (this.fin || !this.attente || this.ordreDonne) return null;
    const qui = o.qui === 'tous' ? this.eq.filter(m => m.i > 0 && !m.ko) : [this.eq[o.qui]].filter(m => m && m.i > 0 && !m.ko); if (!qui.length) return null;
    qui.forEach(m => { m.ordre = { type: o.type, cible: o.cible }; }); this.ordreDonne = true;
    const lib = { attaquer: 'Attaquez !', proteger: 'Protégez ' + (this.eq[o.cible] ? (o.cible === 0 ? 'moi' : nomCourt(this.eq[o.cible])) : '') + ' !', soigner: 'Soignez ' + (this.eq[o.cible] ? (o.cible === 0 ? 'moi' : nomCourt(this.eq[o.cible])) : '') + ' !', special: 'Attaque spéciale !' }[o.type];
    this.emit({ t: 'ordre', qui: qui.map(m => m.i), txt: 'Vous criez à ' + qui.map(nomCourt).join(' et ') + ' : « ' + lib + ' »' });
    return this.evts.splice(0);
  };
  // combat commencé avant les soins par objet (2026-12-16) : fiche convertie à la reprise
  P.convertir = function () { const m = this.eq[0], u = this.soinsUtilises; if (this.charges) return; m.f.soins = (m.f.soins || []).map(o => M.soinDe(o, 'besace')).filter(Boolean); this.charges = M.chargesDe(m.f);
    m.f.soins.forEach(x => { if (u && u.has && u.has(x.id)) this.charges[x.id]--; }); this.fioles = this.fiolesDepart = this.potions = 0; m.chant = this.chants(); };
  P.soinDispo = function () { return M.nbSoins(this) > 0; };
  // simulation / tests : le joueur suit la même stratégie que les alliés
  P.auto = function () { const m = this.eq[0], a = this.strategie(m); return this.possible(m, a) ? a : { type: 'attaquer' }; };
  // conseil (Novice seulement) : la stratégie du joueur, expliquée
  P.conseil = function () { const a = this.auto(), c = this.eq[a.cible];
    return { a, txt: a.type === 'proteger' ? 'La charge vise ' + nomCourt(c) + ' : protégez-le.' : a.type === 'soigner' ? (a.cible === 0 ? 'Vous êtes très blessé : soignez-vous.' : nomCourt(c) + ' est très blessé : soignez-le.') : a.type === 'rage' ? 'Vous êtes blessé : la Frappe de Rage blesse et soigne à la fois.' : a.type === 'special' ? 'Votre attaque spéciale est prête : lancez-la !' : 'Frappez !' }; };

  // ---- entrée, récompenses (état : D.defis.fosse = { j, essais, gagne, ratt } ; D.defis.trophees = { bossId: niveau max } ) ----
  function journee(X, jour) { const F = X.fosse = X.fosse && X.fosse.j === jour ? X.fosse : { j: jour, essais: 0, gagne: false, ratt: false, niv: -1 }; return F; }
  // peut-on entrer ? renvoie { ok, prix, raison, rattrapage }
  // ENTRÉES : 3 par jour, TOUTES difficultés confondues ; gains DÉGRESSIFS (dès la 2e, le coût des étudiants n'est plus remboursé :
  // une entrée avec des PNJ n'est rentable que la 1re fois → on joue avec de vrais mages). Une défaite consomme l'entrée.
  // Une fois les 3 entrées utilisées : ENTRAÎNEMENT (illusion, gratuite, sans aucune récompense) pour tester ses équipements.
  // ANTI POWER-LEVELING (2026-12-02) : un meneur bien plus fort que le niveau (> plafond × 1,3, jamais en Archimage) est en « ÉCART » :
  // ses compagnons ne sont ni payés ni notés (le combat compte quand même pour eux) ; un mage n'est recrutable que si sa Puissance va de
  // (conseil − 10) à (plafond × 1,3) ; avertissement si le meneur est sous (conseil − 8). Votes : 5 PO par note, 6 notes payées par jour.
  const ECART = 1.3, MARGE_RECRUE = 10, MARGE_AVERT = 8, PO_VOTE = 5, VOTES_JOUR = 6;
  const ecart = (n, p) => n < 3 && p > Math.round(NIVEAUX[n].plafond * ECART);
  function recrutable(n, p) {
    const N = NIVEAUX[n]; if (p < N.conseil - MARGE_RECRUE) return { ok: false, raison: 'trop faible pour le niveau ' + N.nom + ' (minimum ' + (N.conseil - MARGE_RECRUE) + ')' };
    if (ecart(n, p)) return { ok: false, raison: 'trop puissant pour le niveau ' + N.nom + ' (maximum ' + Math.round(N.plafond * ECART) + ')' }; return { ok: true };
  }
  function voter(X, jour) { const V = X.votes = X.votes && X.votes.j === jour ? X.votes : { j: jour, n: 0 }; if (V.n >= VOTES_JOUR) return 0; V.n++; return PO_VOTE; }
  const ENTREES = 3, DEGRESSIF = [{ k: 1.25, pnj: true, fr: 1 }, { k: 1.2, pnj: false, fr: 0.5 }, { k: 1.05, pnj: false, fr: 0 }];
  function entree(X, jour, n, p) {
    const F = journee(X, jour), N = NIVEAUX[n];
    // DÉBLOCAGE (2026-12-02) : plus de Puissance minimale ; vaincre un niveau débloque le suivant (retenu pour toujours, X.fosseMax)
    if (n > (X.fosseMax == null ? -1 : X.fosseMax) + 1) return { ok: false, verrou: true, raison: 'Vainquez d’abord le niveau ' + NIVEAUX[n - 1].nom + ' pour débloquer ' + N.nom + '.' };
    const avert = p < N.conseil - MARGE_AVERT;   // Puissance bien en dessous du conseil : avertissement (le joueur peut entrer quand même)
    if (F.essais < ENTREES) return { ok: true, prix: N.prix, rang: F.essais, avert };
    return { ok: true, prix: 0, entrainement: true, avert };
  }
  function entrer(X, jour, n, entrainement) { const F = journee(X, jour); if (!entrainement) F.essais++; F.niv = n; }
  // gain de PO de la k-ième entrée du jour (0, 1, 2) : base × coefficient + une part aléatoire selon le niveau
  const ALEA_PO = [[5, 30], [10, 60], [20, 120], [50, 300]];
  const gainPO = (n, pnj, k) => { const d = DEGRESSIF[Math.min(2, k || 0)], b = Math.round((NIVEAUX[n].prix + (d.pnj ? (pnj || 0) : 0)) * d.k); return [b + ALEA_PO[n][0], b + ALEA_PO[n][1]]; };
  const gainFr = (n, k) => Math.floor(NIVEAUX[n].fr * DEGRESSIF[Math.min(2, k || 0)].fr);
  function recompense(X, jour, n, bossId, semaine, rng, pnj, k) {
    const F = journee(X, jour); F.gagne = true; X.fosseMax = Math.max(X.fosseMax == null ? -1 : X.fosseMax, n);
    const T = X.trophees = X.trophees || {}, TS = X.tropheeSem = X.tropheeSem || {};
    let trophee = false;
    if (n === 3 && TS.archi !== semaine) { trophee = true; TS.archi = semaine; } else if (n === 2 && (rng || Math.random)() < CHANCE_TROPHEE_MAITRE) trophee = true;
    if (trophee && (T[bossId] == null || T[bossId] < n)) T[bossId] = n; else if (trophee && T[bossId] >= n) trophee = 'deja';
    const [a, b] = gainPO(n, pnj, k); return { po: a + Math.floor((rng || Math.random)() * (b - a + 1)), fr: gainFr(n, k), trophee };
  }

  root.DjFosse = { ECART, PO_VOTE, VOTES_JOUR, ecart, recrutable, voter, ENTREES, gainPO, gainFr, NIVEAUX, BOSS_FOSSE, MECA, GAIN_PO, RATTRAPAGE, puissance, voile, pnj, prixPnj, pool, creature, duJour, bossDe, Combat, journee, entree, entrer, recompense };
  if (typeof module !== 'undefined') module.exports = root.DjFosse;
})(typeof window !== 'undefined' ? window : globalThis);
