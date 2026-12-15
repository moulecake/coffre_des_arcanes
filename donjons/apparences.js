// APPARENCES (Arène phase 2, 2026-12-10, CONCEPTION_QUETES.md §35) — dé, bannière, titre du mage. Logique pure (aucun DOM).
// État : D.app = { de, ban, titre, pos: [clés achetées / offertes] }. Les apparences « gagnées » (Fosse, Antre…) se débloquent
// d'elles-mêmes d'après la progression ; celles du Comptoir de l'Arène (Insignes) et de fin de saison iront dans pos.
// Publié sur la fiche du Registre (fp.app = { d, b, t }) pour le Livret et les combats.
(function (root) {
  'use strict';
  const fosseMax = D => (D && D.defis && typeof D.defis.fosseMax === 'number') ? D.defis.fosseMax : -1;
  const fleau = D => !!(D && D.defis && D.defis.antre && Object.values(D.defis.antre).some(a => a && a.recu));
  const a = (D, k) => !!(D && D.app && (D.app.pos || []).includes(k));
  // c : condition (D, ctx) → bool ; o : comment l'obtenir (affiché quand c'est verrouillé)
  const DES = [
    { k: 'neutre', nom: 'Argent', col: '#cbd5e1', sous: 'neutre, ne trahit rien', c: () => true },
    { k: 'ecole', nom: 'Mon école', col: null, sous: 'la teinte de votre école', c: (D, x) => !!(x && x.ecole), o: 'Choisir une école au Grimoire' },
    { k: 'ecole2', nom: 'Ma seconde école', col: null, e2: true, sous: 'la teinte de votre seconde école', c: (D, x) => !!(x && x.ecole2), o: 'Réussir l’examen IV du Grimoire et choisir une seconde école' },
    { k: 'braise', nom: 'Braise', col: '#fb923c', c: D => fosseMax(D) >= 1, o: 'Vaincre la Fosse en Adepte' },
    { k: 'givre', nom: 'Givre', col: '#7dd3fc', c: D => fosseMax(D) >= 2, o: 'Vaincre la Fosse en Maître' },
    { k: 'astre', nom: 'Astre', col: '#fde68a', c: D => fosseMax(D) >= 3, o: 'Vaincre la Fosse en Archimage' },
    { k: 'fleau', nom: 'Sève du Fléau', col: '#a3e635', c: D => fleau(D), o: 'Terrasser un Fléau de l’Antre et réclamer son butin' },
    { k: 'sang', nom: 'Sang de joute', col: '#f87171', c: D => a(D, 'de.sang'), o: 'Comptoir de l’Arène · Insignes', pvp: true },
    { k: 'ether', nom: 'Éther', col: '#c4b5fd', c: D => a(D, 'de.ether'), o: 'Fin de saison de l’Arène · ligue d’Or', pvp: true }
  ];
  // bannière : forme du bas (queue d'aronde, pointe, droite), rune centrale, teinte
  const BANNIERES = [
    { k: 'academie', nom: 'Bannière de l’Académie', col: '#94a3b8', rune: 'ᚨ', forme: 'pointe', c: () => true },
    { k: 'ecole', nom: 'Bannière de mon école', col: null, rune: null, forme: 'queue', c: (D, x) => !!(x && x.ecole), o: 'Choisir une école au Grimoire' },
    { k: 'ecole2', nom: 'Bannière de ma seconde école', col: null, rune: null, e2: true, forme: 'pointe', c: (D, x) => !!(x && x.ecole2), o: 'Réussir l’examen IV du Grimoire et choisir une seconde école' },
    { k: 'fosse', nom: 'Bannière de la Fosse', col: '#f97316', rune: 'ᚦ', forme: 'droite', c: D => fosseMax(D) >= 0, o: 'Vaincre la Fosse (n’importe quel niveau)' },
    { k: 'fleau', nom: 'Bannière du Fléau', col: '#84cc16', rune: 'ᛉ', forme: 'queue', c: D => fleau(D), o: 'Terrasser un Fléau de l’Antre et réclamer son butin' },
    { k: 'joute', nom: 'Fanion des Joutes', col: '#ef4444', rune: 'ᛏ', forme: 'pointe', c: D => a(D, 'ban.joute'), o: 'Comptoir de l’Arène · Insignes', pvp: true },
    { k: 'champion', nom: 'Étendard du Champion', col: '#fbbf24', rune: 'ᛟ', forme: 'queue', c: D => a(D, 'ban.champion'), o: 'Fin de saison de l’Arène · ligue d’Or', pvp: true }
  ];
  const TITRES = [
    { k: 'apprenti', nom: 'Apprenti de la Tour', c: () => true },
    { k: 'f0', nom: 'Rescapé de la Fosse', c: D => fosseMax(D) >= 0, o: 'Vaincre la Fosse en Novice' },
    { k: 'f1', nom: 'Adepte de la Fosse', c: D => fosseMax(D) >= 1, o: 'Vaincre la Fosse en Adepte' },
    { k: 'f2', nom: 'Maître de la Fosse', c: D => fosseMax(D) >= 2, o: 'Vaincre la Fosse en Maître' },
    { k: 'f3', nom: 'Archimage de la Fosse', c: D => fosseMax(D) >= 3, o: 'Vaincre la Fosse en Archimage' },
    { k: 'fleau', nom: 'Pourfendeur de Fléau', c: D => fleau(D), o: 'Terrasser un Fléau de l’Antre et réclamer son butin' },
    { k: 'duelliste', nom: 'Duelliste', c: D => a(D, 'titre.duelliste'), o: 'Gagner un duel à l’Arène', pvp: true },
    { k: 'gladiateur', nom: 'Gladiateur de l’Académie', c: D => a(D, 'titre.gladiateur'), o: 'Comptoir de l’Arène · Insignes', pvp: true },
    { k: 'argent', nom: 'Lame d’Argent', c: D => a(D, 'titre.argent'), o: 'Fin de saison de l’Arène · ligue d’Argent', pvp: true },
    { k: 'or', nom: 'Champion d’Or des Joutes', c: D => a(D, 'titre.or'), o: 'Fin de saison de l’Arène · ligue d’Or', pvp: true },
    { k: 'arcane', nom: 'Arcaniste des Joutes', c: D => a(D, 'titre.arcane'), o: 'Fin de saison de l’Arène · ligue Arcane', pvp: true }
  ];
  const LISTES = { de: DES, ban: BANNIERES, titre: TITRES };
  const ECOLE_H = { evo: 25, enc: 320, ill: 190, nec: 350, abj: 215, div: 270, tra: 45, con: 150 };
  const RUNE_ECOLE = { evo: 'ᚲ', enc: 'ᛗ', ill: 'ᛁ', nec: 'ᚾ', abj: 'ᛒ', div: 'ᛞ', tra: 'ᛇ', con: 'ᚷ' };
  const teinteEcole = e => e && ECOLE_H[e] != null ? 'hsl(' + ECOLE_H[e] + ' 80% 68%)' : '#cbd5e1';

  const vide = () => ({ de: 'neutre', ban: null, titre: null, pos: [] });
  function norm(app, deCouleur) {
    const b = vide(); if (!app || typeof app !== 'object') { app = b; if (deCouleur === 'ecole') app.de = 'ecole'; }
    if (typeof app.de !== 'string') app.de = 'neutre';
    if (app.ban != null && typeof app.ban !== 'string') app.ban = null;
    if (app.titre != null && typeof app.titre !== 'string') app.titre = null;
    if (!Array.isArray(app.pos)) app.pos = [];
    return app;
  }
  // fusion : choix = l'état le plus récent (base), possessions = union (jamais perdues)
  function fusion(base, L, C) { const m = norm(Object.assign({}, base)); m.pos = [...new Set([].concat((L && L.pos) || [], (C && C.pos) || []))]; return m; }
  const def = (type, k) => LISTES[type].find(x => x.k === k) || null;
  const debloque = (type, k, D, ctx) => { const x = def(type, k); return !!(x && x.c(D, ctx)); };
  // ce qui est porté (retombe sur un choix valide si la condition n'est plus remplie, ex. école changée)
  function porte(type, D, ctx) {
    const app = (D && D.app) || vide(), k = app[type];
    if (k && debloque(type, k, D, ctx)) return def(type, k);
    return type === 'de' ? DES[0] : null;
  }
  // rendu : couleur réelle (l'école prend sa teinte)
  const ec = (x, ctx) => ctx ? (x && x.e2 ? ctx.ecole2 : ctx.ecole) : null;   // v2.a3.68 : apparences de la seconde école
  const couleur = (x, ctx) => x ? (x.col || teinteEcole(ec(x, ctx))) : '#cbd5e1';
  const rune = (x, ctx) => x ? (x.rune || RUNE_ECOLE[ec(x, ctx)] || 'ᚨ') : 'ᚨ';
  // ce qui part sur la fiche publique : clés + teinte/rune résolues (le Livret d'un autre joueur ne connaît pas son école de la même façon)
  function publique(D, ctx) {
    const d = porte('de', D, ctx), b = porte('ban', D, ctx), t = porte('titre', D, ctx);
    return { d: d.k, dc: couleur(d, ctx), b: b ? b.k : null, bc: b ? couleur(b, ctx) : null, br: b ? rune(b, ctx) : null, bf: b ? b.forme : null, t: t ? t.nom : null };
  }
  // liste pour le sélecteur : débloqués d'abord, puis verrouillés (avec comment les obtenir)
  function liste(type, D, ctx) {
    const L = LISTES[type].map(x => ({ x, ok: x.c(D, ctx) }));
    return { ok: L.filter(e => e.ok).map(e => e.x), ko: L.filter(e => !e.ok).map(e => e.x) };
  }

  const API = { DES, BANNIERES, TITRES, LISTES, vide, norm, fusion, def, debloque, porte, couleur, rune, publique, liste, teinteEcole };
  root.DjApparence = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
