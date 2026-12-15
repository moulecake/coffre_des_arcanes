// MOTEUR D'ÉTATS — commun à la Fosse, à l'Expédition et (bientôt) à l'Arène (CONCEPTION_QUETES.md §35, 2026-12-10).
// Aucune dépendance au DOM. Hasard injectable (rng).
// Un « porteur » (créature, boss, membre d'équipe, duelliste) garde ses états dans porteur.etats = { k: tours restants }.
//   debut(p, rng) : au DÉBUT de son tour → dégâts des états qui blessent (saignement, brûlure, poison) ;
//   fin(p)        : à la FIN de son tour  → chaque état perd 1 tour (l'étourdissement compte donc pour SON prochain coup).
// Les armes en main donnent une CHANCE d'infliger un état quand elles touchent (élément de l'objet, sinon sa forme).
(function (root) {
  'use strict';
  const ETATS = {
    saignement: { nom: 'Saignement', duree: 3, de: '1d3', verbe: 'saigne', coul: '#f87171', aide: 'perd 1 à 3 PV au début de chacun de ses tours (3 tours).' },
    brulure: { nom: 'Brûlure', duree: 2, de: '1d4', verbe: 'brûle', coul: '#fb923c', aide: 'perd 1 à 4 PV au début de chacun de ses tours (2 tours).' },
    poison: { nom: 'Poison', duree: 3, de: '1d2', verbe: 'est empoisonné', coul: '#a3e635', soin: 0.5, aide: 'perd 1 à 2 PV par tour et ne reçoit que la moitié des soins (3 tours).' },
    etourdi: { nom: 'Étourdissement', duree: 1, verbe: 'est étourdi', coul: '#facc15', desav: true, aide: 'son prochain coup se joue avec désavantage.' },
    affaibli: { nom: 'Affaiblissement', duree: 2, verbe: 'est affaibli', coul: '#a78bfa', moins: 2, aide: 'ses coups font 2 dégâts de moins (2 tours, minimum 1).' }
  };
  const ORDRE = ['saignement', 'brulure', 'poison', 'etourdi', 'affaibli'];
  // élément de l'objet → état
  const DE_ELEM = { feu: 'brulure', acide: 'brulure', radiant: 'brulure', poison: 'poison', necrotique: 'affaibli', ombre: 'affaibli', psychique: 'affaibli',
    froid: 'affaibli', eau: 'affaibli', foudre: 'etourdi', tonnerre: 'etourdi', force: 'etourdi', terre: 'etourdi', air: 'etourdi' };
  // sans élément : la forme de l'arme décide (lames et pointes font saigner, masses étourdissent)
  const DE_FORME = { marteau: 'etourdi', baton: 'etourdi', sceptre: 'etourdi', masse: 'etourdi', fleau: 'etourdi', bouclier: 'etourdi' };
  const CHANCE = { C: 0.10, PC: 0.12, R: 0.14, TR: 0.17, L: 0.20, A: 0.25 };
  const lancer = (expr, rng) => { const m = /^(\d+)d(\d+)$/.exec(expr); let t = 0; for (let i = 0; i < +m[1]; i++) t += 1 + Math.floor(rng() * +m[2]); return t; };

  // l'état qu'un objet peut infliger (null si ce n'est pas une arme)
  function source(o) {
    if (!o) return null;
    const q = o.quete || {}, arme = q.slot === 'main' || q.slot === 'deux_mains' || (q.slot === 'main_g' && o.type === 'arme');
    if (!arme) return null;
    const ch = CHANCE[o.rarete] || 0.1;
    if ((o.effets || []).some(e => e.k === 'degats' && /saign/i.test(String(e.v || '')))) return { k: 'saignement', ch: ch + 0.1, el: null, id: o.id };
    const el = (o.elements || []).find(x => DE_ELEM[x]);
    if (el) return { k: DE_ELEM[el], ch, el, id: o.id };
    return { k: DE_FORME[o.forme] || 'saignement', ch, el: null, id: o.id };
  }
  // sources d'une fiche : les armes portées en main (main droite, et main gauche si c'est une arme)
  function sources(equip) { return ['main', 'main_g'].map(s => source(equip && equip[s])).filter(Boolean); }

  // tente d'infliger un état après un coup qui touche → { k, el } ou null. Une créature qui RÉSISTE à l'élément y échappe.
  function infliger(cible, srcs, rng, bonus) {
    if (!cible || !srcs || !srcs.length) return null;
    cible.etats = cible.etats || {};
    for (const s of srcs) {
      if (s.el && (cible.resistances || []).includes(s.el)) continue;
      if (rng() < s.ch + (bonus || 0)) { const d = ETATS[s.k].duree; cible.etats[s.k] = Math.max(cible.etats[s.k] || 0, d); return { k: s.k, el: s.el }; }
    }
    return null;
  }
  // pose un état directement (mécanique, gravure d'Arène…)
  function poser(cible, k) { cible.etats = cible.etats || {}; cible.etats[k] = Math.max(cible.etats[k] || 0, ETATS[k].duree); }
  // début du tour du porteur : dégâts des états → [{ k, deg }] (le code appelant retire les PV et raconte)
  function debut(p, rng) {
    const out = []; if (!p || !p.etats) return out;
    ORDRE.forEach(k => { if (p.etats[k] > 0 && ETATS[k].de) out.push({ k, deg: lancer(ETATS[k].de, rng) }); });
    return out;
  }
  // fin du tour du porteur : chaque état perd un tour
  function fin(p) { if (!p || !p.etats) return; Object.keys(p.etats).forEach(k => { p.etats[k]--; if (p.etats[k] <= 0) delete p.etats[k]; }); }
  const a = (p, k) => !!(p && p.etats && p.etats[k] > 0);
  const desav = p => a(p, 'etourdi');
  const reduire = (p, deg) => a(p, 'affaibli') && deg > 0 ? Math.max(1, deg - ETATS.affaibli.moins) : deg;
  const soin = (p, v) => a(p, 'poison') ? Math.floor(v * ETATS.poison.soin) : v;
  const actifs = p => ORDRE.filter(k => a(p, k)).map(k => ({ k, n: p.etats[k] }));
  const nom = k => ETATS[k].nom;
  // phrases
  const txtInflige = (qui, k) => qui + ' ' + ETATS[k].verbe + ' !';
  const txtTick = (qui, k, deg) => qui + ' — ' + ETATS[k].nom.toLowerCase() + ' : −' + deg + ' PV.';

  const API = { ETATS, ORDRE, DE_ELEM, CHANCE, source, sources, infliger, poser, debut, fin, desav, reduire, soin, actifs, nom, txtInflige, txtTick };
  root.QuetesEtats = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
