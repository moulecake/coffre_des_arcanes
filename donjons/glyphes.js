// GLYPHES « TRAIT RUNIQUE » de la maquette des quêtes (icônes d'emplacement, familles de créatures, comptoir, d20).
// DA : aplats sombres, traits fins translucides, UNE touche de dégradé (l'accent), runes en texte ; halo en CSS (pas de filtre SVG : performances).
// Chaque glyphe = fonction (couleur) → chaîne SVG 48×48. Léger, sans dépendance.
(function (root) {
  'use strict';
  let n = 0;
  const DARK = 'rgba(10,14,26,.92)';
  const wrap = (c, body, accent) => { const id = 'gq' + (n++); return '<svg viewBox="0 0 48 48" aria-hidden="true" class="gl"><defs><radialGradient id="' + id + '" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="' + c + '"/><stop offset="1" stop-color="' + c + '" stop-opacity=".25"/></radialGradient></defs>' + body.replace(/ACC/g, 'url(#' + id + ')') + '</svg>'; };
  const T = (c, a) => 'stroke="' + c + '" stroke-opacity="' + (a || .75) + '" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"';
  const rune = (x, y, ch, c) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="5.5" font-family="serif" fill="' + c + '" fill-opacity=".55">' + ch + '</text>';

  // ---------- Emplacements de la fiche (vides) ----------
  const SLOT = {
    main: c => wrap(c, '<path d="M24 6 L28 12 V30 H20 V12 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M15 30 H33 L31 34 H17 Z" fill="' + DARK + '" ' + T(c) + '/><rect x="21.5" y="34" width="5" height="7" rx="1.5" fill="' + DARK + '" ' + T(c, .6) + '/><circle cx="24" cy="32" r="1.8" fill="ACC"/><path d="M24 12 V28" ' + T(c, .3) + '/>'),
    main_g: c => wrap(c, '<path d="M11 9 H37 V24 Q37 37 24 43 Q11 37 11 24 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M15 13 H33 V24 Q33 33 24 38 Q15 33 15 24 Z" fill="none" ' + T(c, .3) + ' stroke-dasharray="2 2.5"/><path d="M24 11 V41 M13 24 H35" ' + T(c, .3) + '/><circle cx="24" cy="24" r="3" fill="ACC"/>'),
    armure: c => wrap(c, '<path d="M14 10 L20 7 Q24 11 28 7 L34 10 L40 18 L34 21 V40 Q24 44 14 40 V21 L8 18 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M20 7 Q24 15 28 7" fill="none" ' + T(c, .5) + '/><path d="M14 27 H34 M14 33 H34" ' + T(c, .25) + '/><path d="M24 18 L27 23 L24 28 L21 23 Z" fill="ACC"/>'),
    anneau: c => wrap(c, '<ellipse cx="24" cy="28" rx="12" ry="9" fill="none" ' + T(c) + ' stroke-width="3.2"/><ellipse cx="24" cy="28" rx="12" ry="9" fill="none" stroke="' + DARK + '" stroke-width="1.4"/><path d="M19 18 L24 11 L29 18 L24 22 Z" fill="ACC" ' + T(c, .8) + ' stroke-width=".8"/>'),
    amulette: c => wrap(c, '<path d="M10 6 Q14 22 24 26 Q34 22 38 6" fill="none" ' + T(c, .5) + ' stroke-dasharray="2.5 2"/><path d="M24 24 L32 32 L24 43 L16 32 Z" fill="' + DARK + '" ' + T(c) + '/><circle cx="24" cy="33" r="3.6" fill="ACC"/>' + rune(24, 21, 'ᛟ', c)),
    cape: c => wrap(c, '<path d="M16 7 Q24 11 32 7 L36 14 Q34 30 40 42 Q32 39 24 42 Q16 39 8 42 Q14 30 12 14 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M18 14 Q20 28 16 39 M30 14 Q28 28 32 39 M24 12 V41" fill="none" ' + T(c, .25) + '/><circle cx="24" cy="10" r="2.4" fill="ACC"/>'),
    ceinture: c => wrap(c, '<path d="M5 20 Q24 26 43 20 V28 Q24 34 5 28 Z" fill="' + DARK + '" ' + T(c) + '/><rect x="18" y="18" width="12" height="14" rx="2" fill="' + DARK + '" ' + T(c) + '/><rect x="21" y="21" width="6" height="8" rx="1" fill="ACC"/><path d="M10 24 H16 M32 24 H38" ' + T(c, .3) + '/>'),
    besace: c => wrap(c, '<path d="M10 18 Q10 12 16 12 H32 Q38 12 38 18 V38 Q38 42 34 42 H14 Q10 42 10 38 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M10 20 Q24 30 38 20" fill="none" ' + T(c, .6) + '/><path d="M18 12 Q18 5 24 5 Q30 5 30 12" fill="none" ' + T(c, .6) + '/><circle cx="24" cy="25" r="2.6" fill="ACC"/>')
  };

  // ---------- Familles de créatures (Livre des Monstres) ----------
  const FAM = {
    'bête': c => wrap(c, '<path d="M14 38 Q8 30 14 24 Q20 20 24 26 Q28 20 34 24 Q40 30 34 38 Q24 44 14 38 Z" fill="' + DARK + '" ' + T(c) + '/><ellipse cx="12" cy="15" rx="3.6" ry="4.6" fill="' + DARK + '" ' + T(c) + '/><ellipse cx="20" cy="10" rx="3.6" ry="4.6" fill="' + DARK + '" ' + T(c) + '/><ellipse cx="28" cy="10" rx="3.6" ry="4.6" fill="' + DARK + '" ' + T(c) + '/><ellipse cx="36" cy="15" rx="3.6" ry="4.6" fill="' + DARK + '" ' + T(c) + '/><circle cx="24" cy="32" r="3" fill="ACC"/>'),
    'humanoïde': c => wrap(c, '<path d="M14 42 Q14 28 24 26 Q34 28 34 42 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M15 22 Q15 8 24 6 Q33 8 33 22 Q30 27 24 27 Q18 27 15 22 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M19 17 H21 M27 17 H29" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/><path d="M24 30 L26 34 L24 38 L22 34 Z" fill="ACC"/>'),
    'construct': c => wrap(c, '<rect x="11" y="11" width="26" height="26" rx="3" fill="' + DARK + '" ' + T(c) + '/><path d="M11 20 H37 M11 28 H37 M20 11 V37 M28 11 V37" ' + T(c, .22) + '/><circle cx="24" cy="24" r="5" fill="none" ' + T(c) + '/><circle cx="24" cy="24" r="2.5" fill="ACC"/><path d="M24 5 V11 M24 37 V43 M5 24 H11 M37 24 H43" ' + T(c, .6) + '/>'),
    'esprit': c => wrap(c, '<path d="M24 5 Q34 14 33 26 Q32 35 26 42 Q27 35 22 33 Q24 39 18 42 Q14 34 15 26 Q14 15 24 5 Z" fill="' + DARK + '" ' + T(c) + '/><ellipse cx="20.5" cy="22" rx="1.8" ry="2.6" fill="ACC"/><ellipse cx="27.5" cy="22" rx="1.8" ry="2.6" fill="ACC"/><path d="M8 18 Q6 26 10 32 M40 18 Q42 26 38 32" fill="none" ' + T(c, .35) + ' stroke-dasharray="1.5 2.5"/>'),
    'insecte': c => wrap(c, '<ellipse cx="24" cy="29" rx="9" ry="12" fill="' + DARK + '" ' + T(c) + '/><circle cx="24" cy="13" r="5.5" fill="' + DARK + '" ' + T(c) + '/><path d="M24 17 V41" ' + T(c, .4) + '/><path d="M15 24 L6 18 M15 30 L5 30 M16 36 L7 42 M33 24 L42 18 M33 30 L43 30 M32 36 L41 42 M21 9 L17 3 M27 9 L31 3" ' + T(c, .7) + '/><circle cx="24" cy="13" r="2" fill="ACC"/>'),
    'plante': c => wrap(c, '<path d="M24 44 Q22 30 26 20 Q30 10 24 4" fill="none" ' + T(c) + ' stroke-width="2"/><path d="M25 24 Q36 18 40 8 Q30 10 25 24 Z M23 32 Q12 28 8 18 Q18 20 23 32 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M25 24 L36 12 M23 32 L11 21" ' + T(c, .3) + '/><circle cx="24" cy="36" r="3" fill="ACC"/>'),
    'élémentaire': c => wrap(c, '<path d="M24 4 Q31 14 29 20 Q35 16 34 10 Q42 20 38 32 Q34 43 24 44 Q14 43 10 32 Q7 22 14 14 Q14 22 19 22 Q16 12 24 4 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M24 22 Q29 28 27 34 Q24 39 21 34 Q19 28 24 22 Z" fill="ACC"/>'),
    'mort-vivant': c => wrap(c, '<path d="M12 22 Q12 6 24 6 Q36 6 36 22 Q36 29 31 31 V37 H17 V31 Q12 29 12 22 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M17 20 Q19 16 22 20 Q19 24 17 20 Z M26 20 Q29 16 31 20 Q29 24 26 20 Z" fill="ACC"/><path d="M23 26 L24 28 L25 26 M19 37 V42 M24 37 V42 M29 37 V42" ' + T(c, .6) + '/>'),
    'aberration': c => wrap(c, '<path d="M8 20 Q8 10 24 10 Q40 10 40 20 V24 H8 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M8 26 H40 V38 Q40 42 36 42 H12 Q8 42 8 38 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M10 24 L13 28 L16 24 L19 28 L22 24 L25 28 L28 24 L31 28 L34 24 L37 28" fill="none" ' + T(c, .9) + '/><path d="M22 30 Q24 38 28 34" fill="none" stroke="ACC" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="17" r="2" fill="ACC"/><circle cx="30" cy="17" r="2" fill="ACC"/>')
  };
  // Créature inconnue : silhouette « ??? »
  const INCONNU = c => wrap(c, '<circle cx="24" cy="24" r="17" fill="' + DARK + '" ' + T(c, .35) + ' stroke-dasharray="2 3"/><text x="24" y="30" text-anchor="middle" font-size="17" font-family="Cinzel,serif" fill="' + c + '" fill-opacity=".5">?</text>');

  // ---------- Comptoir et ressources ----------
  const ICO = {
    po: c => wrap(c, '<circle cx="24" cy="24" r="15" fill="' + DARK + '" ' + T(c) + '/><circle cx="24" cy="24" r="11" fill="none" ' + T(c, .3) + ' stroke-dasharray="1.5 2"/><circle cx="24" cy="24" r="6" fill="ACC"/>' + rune(24, 26, 'ᚠ', '#000')),
    fragment: c => wrap(c, '<path d="M24 5 L33 16 L29 40 L19 40 L15 16 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M15 16 H33 M24 5 L24 40" ' + T(c, .3) + '/><path d="M24 16 L28 24 L24 34 L20 24 Z" fill="ACC"/>'),
    tp: c => wrap(c, '<path d="M12 10 H34 Q38 10 38 14 V36 Q38 40 34 40 H14 Q10 40 10 36 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M10 14 Q6 14 6 18 Q6 21 10 21 M38 33 Q42 33 42 37 Q42 40 38 40" fill="none" ' + T(c, .6) + '/><circle cx="24" cy="25" r="7" fill="none" ' + T(c) + ' stroke-dasharray="3 2"/><circle cx="24" cy="25" r="3" fill="ACC"/>'),
    fiole: c => wrap(c, '<path d="M20 5 H28 V15 Q37 19 37 30 Q37 43 24 43 Q11 43 11 30 Q11 19 20 15 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M14 30 Q24 26 34 30 Q34 40 24 40 Q14 40 14 30 Z" fill="ACC" fill-opacity=".85"/><path d="M19 5 H29" ' + T(c) + ' stroke-width="2.2"/>'),
    appeau: c => wrap(c, '<path d="M8 28 Q8 20 16 20 H32 L40 24 L32 28 H16 Q12 28 12 32 Q12 36 16 36" fill="' + DARK + '" ' + T(c) + '/><path d="M16 20 V36" ' + T(c, .3) + '/><circle cx="34" cy="24" r="2" fill="ACC"/><path d="M42 16 Q45 20 42 24 M42 24 Q45 28 42 32" fill="none" ' + T(c, .6) + '/>' + rune(22, 31, 'ᛉ', c)),
    // clé du Coffre : anneau à joyau, tige, panneton à dents (même famille que l'icône de clé du Coffre)
    cle: c => wrap(c, '<circle cx="15" cy="15" r="9" fill="' + DARK + '" ' + T(c) + '/><circle cx="15" cy="15" r="4" fill="ACC"/><path d="M21 21 L40 40" ' + T(c) + ' stroke-width="3.4"/><path d="M21 21 L40 40" stroke="' + DARK + '" stroke-width="1.4" stroke-linecap="round"/><path d="M33 33 L37 29 M37 37 L41 33" ' + T(c) + ' stroke-width="2.4"/>'),
    // Défis : deux lames croisées au trait, garde runique, gemme (UNE touche de couleur)
    defi: c => wrap(c, '<path d="M10 38 L32 10 L36 8 L34 12 L12 40 Z M38 38 L16 10 L12 8 L14 12 L36 40 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M15 30 L21 36 M33 30 L27 36" ' + T(c) + ' stroke-width="2"/><path d="M8 42 L12 38 M40 42 L36 38" ' + T(c, .7) + ' stroke-width="2.4"/><circle cx="24" cy="24" r="3.2" fill="ACC"/><circle cx="24" cy="24" r="7" fill="none" ' + T(c, .3) + ' stroke-dasharray="1.5 2"/>'),
    recharge: c => wrap(c, '<circle cx="24" cy="24" r="15" fill="' + DARK + '" ' + T(c) + '/><path d="M24 12 A12 12 0 1 1 13 19" fill="none" ' + T(c) + ' stroke-width="1.8"/><path d="M13 12 V19 H20" fill="none" ' + T(c) + '/><path d="M24 16 V24 L29 28" fill="none" stroke="ACC" stroke-width="2.2" stroke-linecap="round"/>')
  };

  // ---------- d20 (vue de face) ----------
  const D20 = c0 => { const c = COUL_SURE(c0) ? c0 : '#cbd5e1'; return D20_(c); };
  const D20_ = c => '<svg viewBox="0 0 64 64" aria-hidden="true" class="d20"><defs><linearGradient id="d20g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="' + c + '"/><stop offset="1" stop-color="' + c + '" stop-opacity=".3"/></linearGradient></defs>'
    + '<path d="M32 3 L57 17 V47 L32 61 L7 47 V17 Z" fill="rgba(10,14,26,.95)" stroke="' + c + '" stroke-opacity=".8" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M32 3 L19 25 H45 Z M19 25 L32 47 L45 25 M7 17 L19 25 L7 47 M57 17 L45 25 L57 47 M32 47 L7 47 M32 47 L57 47 M32 47 V61" fill="none" stroke="' + c + '" stroke-opacity=".3" stroke-width="1"/>'
    + '<path d="M19 25 H45 L32 47 Z" fill="url(#d20g)" fill-opacity=".22"/><text class="d20n" x="32" y="40" text-anchor="middle" font-size="15" font-weight="900" font-family="Cinzel,serif" fill="#fff">20</text></svg>';

  // ---------- FLÉAUX de l'Antre (2026-12-01) : un portrait propre à chaque Fléau (jamais un glyphe de famille : celui des aberrations est le Mimic) ----------
  const FLEAU = {
    // nœud de cordages pourris : trois boucles entrelacées, filins qui pendent, fibres effilochées, un œil de vase au cœur du nœud
    'veuve-amarres': c => wrap(c, '<path d="M24 8 Q38 8 38 20 Q38 30 24 30 Q10 30 10 20 Q10 8 24 8 Z" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M13 13 Q24 26 35 13 M12 24 Q24 12 36 24 M24 8 Q18 19 24 30 Q30 19 24 8" fill="none" ' + T(c, .55) + '/>'
      + '<path d="M14 28 Q12 34 15 38 Q17 42 14 45 M21 30 Q23 36 20 40 Q18 43 21 46 M28 30 Q26 35 29 39 Q31 43 28 46 M34 28 Q37 33 34 37 Q32 41 35 44" fill="none" ' + T(c, .7) + '/>'
      + '<path d="M13 45 l-1.5 1.5 M14 45 l1 1.8 M21 46 l-1.4 1 M28 46 l1.5 1 M35 44 l1.6 1.2" ' + T(c, .4) + '/>'
      + '<ellipse cx="24" cy="19" rx="4.2" ry="3" fill="ACC"/><path d="M24 17 V21" stroke="#000" stroke-opacity=".7" stroke-width="1.2"/>' + rune(24, 6, 'ᚨᛗ', c)),
    // crabe géant : carapace incrustée de pièces, pinces levées, yeux pédonculés, joyau volé (accent)
    'roi-crabe': c => wrap(c, '<path d="M10 30 Q10 18 24 18 Q38 18 38 30 Q38 36 24 36 Q10 36 10 30 Z" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M10 26 Q4 22 6 14 L10 10 L9 16 L13 14 Q12 20 14 23 M38 26 Q44 22 42 14 L38 10 L39 16 L35 14 Q36 20 34 23" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M19 18 V12 M29 18 V12" ' + T(c, .7) + '/><circle cx="19" cy="11" r="1.8" fill="' + DARK + '" ' + T(c) + '/><circle cx="29" cy="11" r="1.8" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M12 34 L7 40 M16 36 L13 43 M32 36 L35 43 M36 34 L41 40" ' + T(c, .6) + '/>'
      + '<circle cx="17" cy="27" r="2" fill="none" ' + T(c, .5) + '/><circle cx="31" cy="27" r="2" fill="none" ' + T(c, .5) + '/><circle cx="20" cy="32" r="1.5" fill="none" ' + T(c, .4) + '/><circle cx="28" cy="32" r="1.5" fill="none" ' + T(c, .4) + '/>'
      + '<path d="M24 22 L27 26 L24 30 L21 26 Z" fill="ACC"/>'),
    // lanterne du phare : coupole, verrière, un ŒIL à la place de la flamme, rayons qui appellent les navires
    'oeil-naufrageur': c => wrap(c, '<path d="M16 16 Q24 6 32 16 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M24 6 V3" ' + T(c, .6) + '/>'
      + '<path d="M15 16 H33 V34 H15 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M21 16 V34 M27 16 V34" ' + T(c, .3) + '/><path d="M12 34 H36 L34 40 H14 Z" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M17 25 Q24 18 31 25 Q24 32 17 25 Z" fill="' + DARK + '" ' + T(c, .9) + '/><circle cx="24" cy="25" r="3.4" fill="ACC"/><circle cx="24" cy="25" r="1.2" fill="#000" fill-opacity=".75"/>'
      + '<path d="M10 22 L3 20 M10 28 L3 30 M38 22 L45 20 M38 28 L45 30" ' + T(c, .45) + ' stroke-dasharray="2 2"/>' + rune(24, 45, 'ᛟᚲ', c)),
    // crâne de baleine et côtes : mâchoire ouverte, côtes en arcs, orbite qui brille
    'leviathan-ossements': c => wrap(c, '<path d="M6 22 Q8 12 22 12 Q34 12 42 18 L36 22 Q30 20 22 22 Z" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M8 26 Q20 24 36 26 L40 30 Q24 30 10 30 Z" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M12 22 L13 25 M16 22 L17 25 M20 22 L21 25 M24 22 L25 25 M28 22 L29 25" ' + T(c, .7) + '/>'
      + '<path d="M14 34 Q24 30 34 34 M16 38 Q24 35 32 38 M19 42 Q24 40 29 42" fill="none" ' + T(c, .55) + '/><path d="M24 30 V44" ' + T(c, .35) + '/>'
      + '<circle cx="15" cy="17" r="2.6" fill="ACC"/>' + rune(36, 44, 'ᛚᛖ', c)),
    // ---- boss propres à la FOSSE ----
    // pêcheur sans visage : capuche de ciré, vide brumeux à la place du visage, canne et filet
    'pecheur-sans-visage': c => wrap(c, '<path d="M14 44 L16 24 Q16 10 25 9 Q34 10 34 24 L36 44 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M19 22 Q25 14 31 22 Q31 30 25 31 Q19 30 19 22 Z" fill="#000" fill-opacity=".85" ' + T(c, .4) + '/>'
      + '<ellipse cx="25" cy="25" rx="4" ry="3" fill="ACC" fill-opacity=".55"/><path d="M34 30 L44 6 M44 6 Q46 16 44 22" ' + T(c, .7) + '/><path d="M44 22 q2 2 0 4 q-2 1 -2 -1" fill="none" ' + T(c, .7) + '/>'
      + '<path d="M4 34 L14 30 M4 40 L15 36 M6 30 L8 44 M11 29 L12 44" ' + T(c, .4) + '/>'),
    // marchande de vœux : silhouette voilée derrière son étal, trois flacons de vœux (un qui brille)
    'marchande-voeux': c => wrap(c, '<path d="M16 30 Q14 14 24 8 Q34 14 32 30 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M20 18 Q24 22 28 18" fill="none" ' + T(c, .5) + '/><circle cx="21" cy="17" r=".9" fill="' + c + '"/><circle cx="27" cy="17" r=".9" fill="' + c + '"/>'
      + '<path d="M6 30 H42 V36 H6 Z M9 36 V44 M39 36 V44" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M11 30 V25 Q11 22 13 22 Q15 22 15 25 V30 M33 30 V26 Q33 23 35 23 Q37 23 37 26 V30" fill="' + DARK + '" ' + T(c, .7) + '/><path d="M22 30 V24 Q22 21 24 21 Q26 21 26 24 V30 Z" fill="ACC"/>' + rune(24, 42, 'ᚹᛟ', c)),
    // gardien de la lanterne noire : automate de cuivre, tête ronde à hublot, lanterne à flamme d'ombre
    'gardien-lanterne-noire': c => wrap(c, '<circle cx="20" cy="12" r="6" fill="' + DARK + '" ' + T(c) + '/><circle cx="20" cy="12" r="2.4" fill="ACC"/><path d="M12 20 H28 V36 H12 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M16 24 H24 M16 28 H24 M16 32 H24" ' + T(c, .35) + '/>'
      + '<path d="M14 36 V44 M26 36 V44 M28 22 L36 26" ' + T(c, .7) + '/><path d="M33 26 H41 V38 H33 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M37 29 Q35 32 37 35 Q39 32 37 29 Z" fill="#000" ' + T(c, .6) + '/><path d="M35 26 L37 23 L39 26" fill="none" ' + T(c, .6) + '/>'),
    // grue de fer : mât rivé, flèche, chaîne arrachée, crochet qui cherche
    'grue-de-fer': c => wrap(c, '<path d="M10 44 H22 L18 40 H14 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M14 40 V10 M18 40 V10 M14 16 L18 22 M18 16 L14 22 M14 26 L18 32 M18 26 L14 32" ' + T(c, .7) + '/>'
      + '<path d="M10 10 H42 L40 14 H12 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M38 14 V22" ' + T(c, .6) + ' stroke-dasharray="2 1.5"/><path d="M38 22 Q34 28 38 31 Q42 31 41 27" fill="none" stroke="ACC" stroke-width="2.4" stroke-linecap="round"/>' + rune(28, 8, 'ᛁᚱ', c))
  };
  // ---------- ÉTATS (etats.js, 2026-12-10) : pastilles au trait, cœur en dégradé ----------
  const ETAT = {
    saignement: c => wrap(c, '<path d="M24 6 Q36 22 36 30 Q36 42 24 42 Q12 42 12 30 Q12 22 24 6 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M24 16 Q31 26 31 31 Q31 37 24 37 Q17 37 17 31 Q17 26 24 16 Z" fill="ACC"/><path d="M19 30 Q19 26 22 23" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/><path d="M34 40 Q36 43 34 45 Q32 43 34 40 Z" fill="' + c + '" fill-opacity=".7"/>'),
    brulure: c => wrap(c, '<path d="M24 4 Q34 16 32 24 Q38 20 37 13 Q44 24 40 34 Q36 44 24 44 Q12 44 8 34 Q5 25 12 18 Q12 26 17 27 Q13 14 24 4 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M24 18 Q31 27 29 33 Q33 31 32 27 Q36 34 32 39 Q28 42 24 42 Q16 42 15 35 Q15 30 19 27 Q19 32 22 33 Q19 25 24 18 Z" fill="ACC"/>'),
    poison: c => wrap(c, '<path d="M20 6 H28 V14 Q38 18 38 29 Q38 42 24 42 Q10 42 10 29 Q10 18 20 14 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M13 28 Q24 23 35 28 Q35 39 24 39 Q13 39 13 28 Z" fill="ACC" fill-opacity=".9"/><circle cx="20" cy="33" r="1.8" fill="#000" fill-opacity=".35"/><circle cx="28" cy="31" r="1.3" fill="#000" fill-opacity=".35"/><circle class="gl-bulle" cx="26" cy="20" r="1.6" fill="none" ' + T(c, .7) + '/><circle class="gl-bulle b2" cx="21" cy="17" r="1.1" fill="none" ' + T(c, .6) + '/><path d="M19 6 H29" ' + T(c) + ' stroke-width="2.2"/>'),
    etourdi: c => wrap(c, '<circle cx="24" cy="25" r="16" fill="' + DARK + '" ' + T(c, .5) + '/><path d="M24 25 m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -10 0 a8 8 0 1 1 16 0 a11 11 0 1 1 -22 0" fill="none" stroke="ACC" stroke-width="2" stroke-linecap="round"/><path d="M38 7 L39.2 10.3 L42.5 11.5 L39.2 12.7 L38 16 L36.8 12.7 L33.5 11.5 L36.8 10.3 Z M10 6 L10.8 8.2 L13 9 L10.8 9.8 L10 12 L9.2 9.8 L7 9 L9.2 8.2 Z" fill="' + c + '" fill-opacity=".85"/>'),
    affaibli: c => wrap(c, '<path d="M24 4 L28 9 V30 H20 V9 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M14 30 H34 M24 30 V40 M20 44 H28" ' + T(c) + '/><path d="M21 12 L27 16 L22 20 L27 24" fill="none" stroke="ACC" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 34 L38 44 M34 40 L38 44 L42 40" fill="none" ' + T(c, .8) + '/>')
  };
  // ---------- BANNIÈRE du mage (apparences.js, 2026-12-10) : Trait Runique — hampe, étoffe sombre au trait, liseré pointillé, rune, une touche de dégradé ----------
  // p = { bc: teinte, br: rune, bf: 'pointe' | 'queue' | 'droite' }
  const COUL_SURE = v => typeof v === 'string' && /^(#[0-9a-fA-F]{3,8}|hsl\(\d{1,3}(\.\d+)?(,| )\s?\d{1,3}%(,| )\s?\d{1,3}%\))$/.test(v);
  const BANNIERE = p => {
    const c = p && COUL_SURE(p.bc) ? p.bc : '#94a3b8', r = p && typeof p.br === 'string' && /^[\u16A0-\u16FF]$/.test(p.br) ? p.br : 'ᚨ', f = p && ['pointe', 'queue', 'droite'].includes(p.bf) ? p.bf : 'pointe', id = 'gb' + (n++);
    const bas = f === 'queue' ? 'L32 52 L20 44 L8 52' : f === 'droite' ? 'L32 48 L8 48' : 'L32 44 L20 52 L8 44';
    const basIn = f === 'queue' ? 'L29 47 L20 41 L11 47' : f === 'droite' ? 'L29 45 L11 45' : 'L29 42 L20 48 L11 42';
    return '<svg viewBox="0 0 40 56" aria-hidden="true" class="ban-svg"><defs><radialGradient id="' + id + '" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="' + c + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>'
      + '<path d="M3 6 H37" stroke="' + c + '" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/><circle cx="3" cy="6" r="1.8" fill="' + DARK + '" ' + T(c) + '/><circle cx="37" cy="6" r="1.8" fill="' + DARK + '" ' + T(c) + '/>'
      + '<path d="M20 6 V2.5" ' + T(c, .5) + '/>'
      + '<g class="ban-etoffe"><path d="M8 7 H32 V' + (f === 'droite' ? 48 : 44) + ' ' + bas + ' Z" fill="' + DARK + '" ' + T(c, .8) + '/>'
      + '<path d="M11 10 H29 V' + (f === 'droite' ? 45 : 42) + ' ' + basIn + ' Z" fill="none" ' + T(c, .35) + ' stroke-dasharray="1.6 2.2"/>'
      + '<path d="M11 15 H29" ' + T(c, .25) + '/>'
      + '<circle cx="20" cy="28" r="8.5" fill="url(#' + id + ')" fill-opacity=".45"/><circle cx="20" cy="28" r="7" fill="none" ' + T(c, .45) + '/>'
      + '<text x="20" y="32.5" text-anchor="middle" font-size="12" font-family="serif" fill="#fff" fill-opacity=".92">' + r + '</text></g></svg>';
  };
  // ARÈNE (v2.a3.55) : les 4 coups qu'on peut OBSERVER chez l'adversaire, et les 4 parades qui y répondent
  const COUP = {
    epee: c => wrap(c, '<path d="M24 4 L28 9 V30 H20 V9 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M24 8 V28" ' + T(c, .35) + '/><path d="M13 30 H35 L33 34 H15 Z" fill="' + DARK + '" ' + T(c) + '/><rect x="21.5" y="34" width="5" height="7" rx="1.5" fill="' + DARK + '" ' + T(c, .6) + '/><circle cx="24" cy="43" r="2.4" fill="ACC"/>'),
    rune: c => wrap(c, '<circle cx="24" cy="24" r="17" fill="' + DARK + '" ' + T(c) + '/><circle cx="24" cy="24" r="12.5" fill="none" ' + T(c, .3) + ' stroke-dasharray="1.6 2.4"/><path d="M24 11 V37 M24 17 L32 12 M24 24 L16 19 M24 30 L32 25" ' + T(c) + ' stroke-width="2"/><circle cx="24" cy="24" r="3" fill="ACC"/>'),
    egide: c => wrap(c, '<path d="M24 5 L39 11 V23 Q39 36 24 43 Q9 36 9 23 V11 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M24 10 L34 14 V23 Q34 32 24 37 Q14 32 14 23 V14 Z" fill="none" ' + T(c, .35) + '/><path d="M24 14 V33 M17 22 H31" ' + T(c, .5) + '/><circle cx="24" cy="22" r="3.2" fill="ACC"/>'),
    fiole: c => wrap(c, '<path d="M20 5 H28 V9 H26 V16 Q37 20 37 31 Q37 43 24 43 Q11 43 11 31 Q11 20 22 16 V9 H20 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M13.5 30 Q19 27 24 30 Q29 33 34.5 30 Q35 41 24 41 Q13 41 13.5 30 Z" fill="ACC"/><path d="M17 23 Q18 20 21 19" ' + T(c, .45) + '/>')
  };
  const PARADE = {
    bouclier: c => wrap(c, '<circle cx="24" cy="24" r="18" fill="' + DARK + '" ' + T(c) + '/><circle cx="24" cy="24" r="13" fill="none" ' + T(c, .4) + '/><circle cx="24" cy="24" r="5" fill="ACC"/>' + [0, 60, 120, 180, 240, 300].map(a => '<circle cx="24" cy="8.5" r="1.3" fill="' + c + '" fill-opacity=".7" transform="rotate(' + a + ' 24 24)"/>').join('')),
    dissipation: c => wrap(c, '<circle cx="24" cy="24" r="15" fill="none" ' + T(c, .35) + ' stroke-dasharray="3 3"/><path d="M24 6 L27 21 L42 24 L27 27 L24 42 L21 27 L6 24 L21 21 Z" fill="' + DARK + '" ' + T(c) + '/><circle cx="24" cy="24" r="3.6" fill="ACC"/><path d="M12 12 L16 16 M36 12 L32 16 M12 36 L16 32 M36 36 L32 32" ' + T(c, .55) + '/>'),
    brise: c => wrap(c, '<path d="M24 5 L39 11 V23 Q39 36 24 43 Q9 36 9 23 V11 Z" fill="' + DARK + '" ' + T(c, .45) + '/><path d="M26 6 L21 18 L28 22 L19 34 L22 42" fill="none" ' + T(c) + ' stroke-width="2.2"/><path d="M33 16 L38 13 M12 30 L7 33" ' + T(c, .6) + '/><circle cx="28" cy="22" r="2.6" fill="ACC"/>'),
    entaille: c => wrap(c, '<path d="M9 39 L35 9 L39 9 L39 13 L13 43 Z" fill="' + DARK + '" ' + T(c) + '/><path d="M11 41 L37 11" ' + T(c, .35) + '/><path d="M28 30 Q33 33 36 38 M32 27 Q38 29 42 33" ' + T(c, .6) + '/><circle cx="37" cy="11" r="2.4" fill="ACC"/>')
  };
  // un mage en duel, au trait : de DOS (le joueur, au premier plan) ou de FACE (l'adversaire). Robe, capuche, bâton et orbe à la couleur de l'école.
  let nMage = 0;
  function MAGE(c, dos) {
    const id = 'mg' + (nMage++), orbe = '<circle cx="' + (dos ? 92 : 28) + '" cy="30" r="9" fill="url(#' + id + 'o)"/><circle class="mg-orbe" cx="' + (dos ? 92 : 28) + '" cy="30" r="3.4" fill="#fff" fill-opacity=".9"/>';
    const baton = '<path d="M' + (dos ? 92 : 28) + ' 38 L' + (dos ? 88 : 32) + ' 150" stroke="' + c + '" stroke-opacity=".75" stroke-width="2.6" stroke-linecap="round"/><path d="M' + (dos ? 86 : 22) + ' 38 Q' + (dos ? 92 : 28) + ' 44 ' + (dos ? 98 : 34) + ' 38" ' + T(c, .6) + ' fill="none"/>';
    const robe = '<path d="M60 40 Q78 44 82 62 L94 150 Q60 158 26 150 L38 62 Q42 44 60 40 Z" fill="url(#' + id + 'r)" ' + T(c, .7) + '/>';
    const capuche = dos ? '<path d="M60 10 Q78 12 80 34 Q78 50 60 52 Q42 50 40 34 Q42 12 60 10 Z" fill="' + DARK + '" ' + T(c, .75) + '/><path d="M60 14 Q72 22 70 46" ' + T(c, .3) + ' fill="none"/>'
      : '<path d="M60 10 Q78 12 80 34 Q78 50 60 52 Q42 50 40 34 Q42 12 60 10 Z" fill="' + DARK + '" ' + T(c, .75) + '/><path d="M48 30 Q60 22 72 30 Q70 46 60 48 Q50 46 48 30 Z" fill="#02030a"/><path d="M53 35 H56 M64 35 H67" stroke="' + c + '" stroke-width="2" stroke-linecap="round" class="mg-yeux"/>';
    const plis = dos ? '<path d="M60 54 V150 M48 70 L42 148 M72 70 L78 148" ' + T(c, .22) + ' fill="none"/><path d="M44 96 Q60 102 76 96" ' + T(c, .4) + ' fill="none"/>'
      : '<path d="M60 54 V150" ' + T(c, .25) + ' fill="none"/><path d="M50 60 L60 80 L70 60" ' + T(c, .45) + ' fill="none"/><path d="M44 96 Q60 102 76 96" ' + T(c, .5) + ' fill="none"/><circle cx="60" cy="99" r="2.6" fill="' + c + '" fill-opacity=".8"/>';
    const bras = dos ? '<path d="M80 62 Q88 70 90 58" ' + T(c, .6) + ' fill="none" stroke-width="5"/>' : '<path d="M40 62 Q32 70 30 58" ' + T(c, .6) + ' fill="none" stroke-width="5"/><path d="M80 62 Q86 84 74 96" ' + T(c, .45) + ' fill="none" stroke-width="4"/>';
    return '<svg class="mage-svg' + (dos ? ' dos' : ' face') + '" viewBox="0 0 120 160" aria-hidden="true"><defs><radialGradient id="' + id + 'o"><stop offset="0" stop-color="' + c + '" stop-opacity=".95"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + id + 'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1020"/><stop offset="1" stop-color="' + c + '" stop-opacity=".22"/></linearGradient></defs>'
      + '<ellipse cx="60" cy="152" rx="40" ry="6" fill="#000" fill-opacity=".45"/>' + baton + robe + plis + bras + capuche + orbe + '</svg>';
  }
  root.QuetesGlyphes = { SLOT, FAM, INCONNU, ICO, D20, FLEAU, ETAT, BANNIERE, COUP, PARADE, MAGE };
})(typeof window !== 'undefined' ? window : globalThis);

// ---------- DÉCORS DE SCÈNE (« visual novel » léger) : une silhouette au trait par lieu, viewBox 400×220 ----------
// Ciel en dégradé CSS (classe du décor) ; ici seulement les silhouettes : aplats sombres + traits fins translucides + 1 accent (lanternes, feu, lueur).
(function (root) {
  'use strict';
  const D = 'rgba(6,9,18,.92)', L = (c, a) => 'stroke="' + c + '" stroke-opacity="' + (a || .5) + '" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const eau = c => '<path class="vn-eau" d="M0 196 Q25 190 50 196 T100 196 T150 196 T200 196 T250 196 T300 196 T350 196 T400 196 V220 H0 Z" fill="' + D + '"/><path class="vn-eau" d="M-20 202 Q10 197 40 202 T100 202 T160 202 T220 202 T280 202 T340 202 T420 202" ' + L(c, .35) + '/>';
  const lanterne = (x, y, c) => '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + c + '" fill-opacity=".14"/><circle class="vn-lum" cx="' + x + '" cy="' + y + '" r="2.4" fill="' + c + '"/>';
  const DECOR = {
    pontons: c => '<path d="M0 150 H400" ' + L(c, .25) + '/>' + [30, 85, 140, 210, 265, 330, 380].map((x, i) => '<path d="M' + x + ' ' + (120 + (i % 3) * 8) + ' V200" ' + L(c, .55) + ' stroke-width="3"/>').join('')
      + '<path d="M20 128 H160 M195 136 H345 M300 122 H400" ' + L(c, .6) + ' stroke-width="2.4"/><path d="M60 110 L80 92 L100 110 Z M250 118 L268 100 L286 118 Z" fill="' + D + '" ' + L(c, .5) + '/>' + lanterne(80, 116, '#fbbf24') + lanterne(268, 124, '#fbbf24') + lanterne(372, 118, '#f97316') + eau(c),
    marche: c => [[20, 150, 90], [130, 158, 80], [230, 146, 100], [345, 156, 70]].map(([x, y, w]) => '<path d="M' + x + ' ' + y + ' H' + (x + w) + ' L' + (x + w - 8) + ' ' + (y + 10) + ' H' + (x + 8) + ' Z" fill="' + D + '" ' + L(c, .55) + '/><path d="M' + (x + 12) + ' ' + y + ' L' + (x + w / 2) + ' ' + (y - 34) + ' L' + (x + w - 12) + ' ' + y + ' Z" fill="' + D + '" ' + L(c, .45) + '/><path d="M' + (x + w / 2) + ' ' + (y - 34) + ' V' + (y - 46) + ' L' + (x + w / 2 + 12) + ' ' + (y - 42) + ' L' + (x + w / 2) + ' ' + (y - 38) + '" ' + L(c, .6) + '/>').join('')
      + '<path d="M0 96 Q100 116 200 98 T400 100" ' + L(c, .3) + ' stroke-dasharray="2 4"/>' + [40, 110, 180, 250, 320, 380].map((x, i) => lanterne(x, 104 + (i % 2) * 6, i % 2 ? '#f472b6' : '#fbbf24')).join('') + eau(c),
    phare: c => '<path d="M230 200 L246 60 H274 L290 200 Z" fill="' + D + '" ' + L(c, .6) + '/><path d="M242 46 H278 V60 H242 Z M250 34 H270 L274 46 H246 Z" fill="' + D + '" ' + L(c, .6) + '/><path d="M240 100 H280 M236 140 H284" ' + L(c, .3) + '/>'
      + '<g class="vn-faisceau"><path d="M260 52 L60 20 L60 84 Z" fill="#a3e635" fill-opacity=".07"/></g>' + lanterne(260, 52, '#a3e635')
      + '<path d="M0 182 Q40 160 80 176 Q120 150 170 178 L190 200 H0 Z M300 190 Q340 168 400 176 V200 H300 Z" fill="' + D + '" ' + L(c, .5) + '/>' + eau(c),
    docks: c => '<path d="M60 200 V60 M60 60 H230 M60 60 L100 100 M140 60 V90" ' + L(c, .6) + ' stroke-width="2"/><path d="M134 90 H146 V100 H134 Z" fill="' + D + '" ' + L(c, .6) + '/>'
      + '<path d="M170 170 Q260 120 360 170 Z" fill="' + D + '" ' + L(c, .6) + '/><path d="M200 160 Q260 130 330 160" ' + L(c, .3) + '/><path d="M190 178 L196 200 M240 168 L244 200 M300 168 L296 200 M345 176 L340 200" ' + L(c, .5) + ' stroke-width="2.4"/>'
      + '<path d="M0 200 H400" ' + L(c, .4) + '/>' + lanterne(30, 150, '#f59e0b') + lanterne(380, 140, '#f59e0b'),
    ile: c => '<path d="M150 140 H250 L240 126 H160 Z M165 126 L175 108 H225 L235 126 M182 108 L190 92 H210 L218 108 M194 92 L198 80 H202 L206 92" fill="' + D + '" ' + L(c, .45) + '/>'
      + '<path d="M0 170 Q30 120 60 150 Q80 110 120 150 Q150 128 170 160 L170 220 H0 Z M230 160 Q260 120 290 150 Q320 104 350 148 Q380 120 400 140 V220 H230 Z" fill="' + D + '" ' + L(c, .5) + '/>'
      + '<path d="M0 200 Q100 186 200 200 T400 200 V220 H0 Z" fill="' + D + '"/>' + lanterne(200, 84, '#34d399'),
    halte: c => '<path d="M130 200 V120 Q130 90 160 90 Q190 90 190 120 V200 M210 200 V120 Q210 90 240 90 Q270 90 270 120 V200" fill="' + D + '" ' + L(c, .55) + '/><path d="M110 200 H290 M120 86 H280" ' + L(c, .5) + '/>' + lanterne(200, 150, '#fbbf24') + '<path d="M0 205 Q200 190 400 205 V220 H0 Z" fill="' + D + '"/>',
    boss: c => '<path d="M90 200 L110 170 H290 L310 200 Z M120 170 L135 140 H265 L280 170 M150 140 L165 112 H235 L250 140" fill="' + D + '" ' + L(c, .55) + '/><path d="M180 112 V92 H220 V112" fill="' + D + '" ' + L(c, .6) + '/>' + lanterne(160, 130, '#ef4444') + lanterne(240, 130, '#ef4444') + lanterne(200, 86, '#f97316')
  };
  // Salle d'entraînement de l'Académie : grande verrière, cercle runique au sol, mannequin d'exercice, pontons ILLUSOIRES en pointillés qui ondulent
  DECOR.classe = c => '<path d="M150 150 V70 Q150 30 200 30 Q250 30 250 70 V150 Z" fill="rgba(46,30,90,.35)" ' + L('#c4b5fd', .5) + '/><path d="M200 30 V150 M150 90 H250 M162 54 Q200 70 238 54" ' + L('#c4b5fd', .28) + '/>'
    + '<circle cx="178" cy="66" r="1.2" fill="#e9d5ff"/><circle cx="222" cy="78" r="1" fill="#e9d5ff"/><circle cx="210" cy="50" r=".9" fill="#e9d5ff"/>'
    + '<path d="M40 150 V60 M360 150 V60 M30 60 H70 M330 60 H370 M0 150 H400" ' + L(c, .4) + '/><path d="M0 200 H400" ' + L(c, .3) + '/>'
    + '<g class="vn-illusion">' + [60, 110, 290, 340].map((x, i) => '<path d="M' + x + ' ' + (150 + (i % 2) * 6) + ' V196" stroke="#c4b5fd" stroke-opacity=".35" stroke-width="2.4" stroke-dasharray="3 5" fill="none"/>').join('') + '<path d="M40 158 H130 M270 162 H360" stroke="#c4b5fd" stroke-opacity=".3" stroke-width="1.6" stroke-dasharray="2 6" fill="none"/></g>'
    + '<ellipse cx="200" cy="188" rx="92" ry="14" fill="rgba(168,85,247,.06)" ' + L('#a78bfa', .45) + ' stroke-dasharray="1 5"/><ellipse cx="200" cy="188" rx="70" ry="10" ' + L('#a78bfa', .3) + '/>'
    + '<text x="200" y="207" text-anchor="middle" font-size="8" font-family="serif" fill="#c4b5fd" fill-opacity=".45" letter-spacing="6">ᛁᛚᛚᚢᛋᛁᛟ</text>'
    + '<path d="M200 186 V150 M188 150 H212 M200 150 V128" ' + L(c, .55) + ' stroke-width="2"/><circle cx="200" cy="120" r="8" fill="' + D + '" ' + L(c, .55) + '/><path d="M196 120 L204 120 M200 116 V124" ' + L('#f87171', .6) + '/>'
    + lanterne(120, 96, '#c084fc') + lanterne(280, 104, '#c084fc') + lanterne(200, 18, '#e9d5ff');
  // Comptoir de l'Intendance : étagères de fioles et de parchemins, balance, grand comptoir runique, enseigne suspendue, lanterne
  DECOR.comptoir = c => {
    const fiole = (x, y, col, h) => '<path d="M' + (x - 2) + ' ' + (y - h) + ' h4 v4 q5 3 5 9 q0 6 -7 6 q-7 0 -7 -6 q0 -6 5 -9 z" fill="' + D + '" ' + L(c, .55) + '/><path d="M' + (x - 5) + ' ' + (y - 3) + ' q5 2 10 0" stroke="' + col + '" stroke-opacity=".8" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle class="vn-lum" cx="' + x + '" cy="' + (y - 4) + '" r="5" fill="' + col + '" fill-opacity=".12"/>';
    const rouleau = (x, y) => '<path d="M' + x + ' ' + y + ' h16 a3 3 0 0 1 0 6 h-16 a3 3 0 0 1 0 -6 z" fill="' + D + '" ' + L(c, .5) + '/><path d="M' + (x + 4) + ' ' + (y + 3) + ' h8" ' + L('#a78bfa', .5) + '/>';
    return '<path d="M20 40 H380 M20 92 H380" ' + L(c, .35) + ' stroke-width="2"/><path d="M20 40 V150 M380 40 V150" ' + L(c, .25) + '/>'
      + fiole(46, 40, '#f87171', 14) + fiole(66, 40, '#f87171', 12) + fiole(88, 40, '#34d399', 15) + rouleau(110, 30) + rouleau(132, 32) + fiole(300, 40, '#a78bfa', 13) + fiole(322, 40, '#22d3ee', 15) + fiole(344, 40, '#f87171', 12)
      + rouleau(40, 82) + rouleau(62, 84) + '<path d="M96 92 V76 H118 V92" fill="' + D + '" ' + L(c, .5) + '/><path d="M100 80 H114" ' + L('#4ade80', .45) + '/>'
      + '<path d="M300 92 l6 -12 l6 12 M318 92 l6 -12 l6 12" fill="' + D + '" ' + L('#22d3ee', .55) + '/><path d="M340 92 V74 a8 8 0 0 1 16 0 V92" fill="' + D + '" ' + L(c, .5) + '/>'
      // enseigne suspendue
      + '<path d="M170 0 V14 M230 0 V14" ' + L(c, .4) + '/><path d="M160 14 H240 V40 H160 Z" fill="' + D + '" ' + L('#e8b04a', .6) + '/><text x="200" y="31" text-anchor="middle" font-size="10" font-family="serif" fill="#e8b04a" fill-opacity=".7" letter-spacing="5">ᛁᚾᛏᛖᚾᛞ</text>'
      // balance
      + '<path d="M200 128 V82 M176 88 H224 M200 82 l-3 -5 h6 z" ' + L('#e8b04a', .6) + '/><path d="M176 88 l-8 18 h16 z M224 88 l-8 18 h16 z" fill="' + D + '" ' + L('#e8b04a', .5) + '/><path d="M190 128 h20" ' + L('#e8b04a', .6) + ' stroke-width="2"/>'
      + '<circle cx="168" cy="104" r="2.2" fill="#fbbf24"/><circle cx="173" cy="103" r="2.2" fill="#fbbf24" fill-opacity=".8"/>'
      // comptoir
      + '<path d="M0 132 H400 V220 H0 Z" fill="' + D + '"/><path d="M0 132 H400 M0 140 H400" ' + L(c, .5) + '/><path d="M40 150 H360 V200 H40 Z" ' + L(c, .22) + '/>'
      + '<text x="200" y="182" text-anchor="middle" font-size="9" font-family="serif" fill="' + c + '" fill-opacity=".3" letter-spacing="8">ᚲ ᛟ ᛗ ᛈ ᛏ ᛟ ᛁ ᚱ</text>'
      + '<path d="M250 132 l10 -8 h22 l-4 8" fill="' + D + '" ' + L('#22d3ee', .5) + '/><circle cx="268" cy="126" r="2" fill="#22d3ee"/>'
      + lanterne(140, 112, '#fbbf24') + lanterne(268, 108, '#f59e0b');
  };
  // Comptoir des Joutes (Arène, phase 4) : guirlande de fanions, râtelier d'armes, forge à gravures (la seule lueur chaude : la gueule du foyer),
  // enclume où une rune refroidit, étagère des huiles (5 teintes = 5 rangs), écu des Insignes, comptoir gravé « JOUTE »
  DECOR.comptoirArene = c => {
    const HC = ['#94a3b8', '#4ade80', '#38bdf8', '#c084fc', '#fbbf24'];
    let fan = '';
    [[24, 20, '#ef4444'], [58, 26, '#e8b04a'], [92, 30, '#a78bfa'], [126, 31, '#ef4444'], [160, 28, '#e8b04a'], [240, 28, '#a78bfa'], [274, 31, '#ef4444'], [308, 30, '#e8b04a'], [342, 26, '#a78bfa'], [376, 20, '#ef4444']].forEach(([x, y, col], i) => {
      fan += '<g class="vn-fanion" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:-' + (i * 0.37).toFixed(2) + 's"><path d="M' + (x - 8) + ' ' + y + ' H' + (x + 8) + ' L' + x + ' ' + (y + 18) + ' Z" fill="' + D + '" ' + L(col, .7) + '/><path d="M' + (x - 4) + ' ' + (y + 3) + ' H' + (x + 4) + '" ' + L(col, .45) + '/></g>';
    });
    const flacon = (x, y, col, h) => '<path d="M' + (x - 2.5) + ' ' + (y - h) + ' h5 v5 q6 3 6 10 q0 ' + (h - 15) + ' -8.5 ' + (h - 15) + ' q-8.5 0 -8.5 -' + (h - 15) + ' q0 -7 6 -10 z" fill="' + D + '" ' + L(c, .5) + '/>'
      + '<path d="M' + (x - 6) + ' ' + (y - 6) + ' q6 2.5 12 0" stroke="' + col + '" stroke-opacity=".85" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="' + x + '" cy="' + (y - h - 1.5) + '" r="1.6" fill="' + D + '" ' + L(col, .6) + '/>';
    return '<defs><radialGradient id="forge-joute" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fde68a" stop-opacity=".95"/><stop offset=".35" stop-color="#fb923c" stop-opacity=".7"/><stop offset="1" stop-color="#7c2d12" stop-opacity="0"/></radialGradient></defs>'
      // guirlande + fanions
      + '<path d="M0 14 Q100 40 200 24 Q300 40 400 14" ' + L(c, .45) + '/>' + fan
      // râtelier d'armes (gauche) : 2 montants, 2 traverses, épée, lance, hache, écu rond suspendu
      + '<path d="M24 52 V132 M108 52 V132 M18 62 H114 M18 118 H114" ' + L(c, .5) + ' stroke-width="1.6"/>'
      + '<path d="M38 128 V70 M33 76 H43 M38 70 l-2 -6 h4 z" ' + L('#cbd5e1', .7) + '/><path d="M38 78 V124" stroke="#e2e8f0" stroke-opacity=".25" stroke-width="1"/>'
      + '<path d="M56 130 V58" ' + L(c, .6) + '/><path d="M56 58 q-4 -6 0 -14 q4 8 0 14 z" fill="' + D + '" ' + L('#cbd5e1', .7) + '/>'
      + '<path d="M74 130 V66" ' + L(c, .6) + '/><path d="M74 70 q-11 2 -12 12 q8 -1 12 -4 z" fill="' + D + '" ' + L('#cbd5e1', .7) + '/>'
      + '<circle cx="96" cy="88" r="12" fill="' + D + '" ' + L('#ef4444', .6) + '/><circle cx="96" cy="88" r="7" ' + L('#ef4444', .35) + '/><text x="96" y="91.5" text-anchor="middle" font-size="9" font-family="serif" fill="#ef4444" fill-opacity=".75">ᛏ</text>'
      // forge à gravures (centre) : hotte, cheminée, foyer voûté et sa lueur (le seul dégradé), braises
      + '<path d="M182 0 V20 H218 V0" fill="' + D + '" ' + L(c, .4) + '/><path d="M160 58 L182 20 H218 L240 58 Z" fill="' + D + '" ' + L(c, .55) + '/><path d="M170 50 H230" ' + L(c, .3) + '/>'
      + '<path d="M156 132 V58 H244 V132" fill="' + D + '" ' + L(c, .6) + '/><path d="M156 72 H244 M156 90 H170 M230 90 H244 M156 108 H166 M234 108 H244" ' + L(c, .22) + '/>'
      + '<path d="M174 132 V100 Q200 74 226 100 V132 Z" fill="url(#forge-joute)"/><path d="M174 132 V100 Q200 74 226 100 V132" ' + L('#fb923c', .7) + '/>'
      + '<path class="vn-lum" d="M188 130 q4 -10 8 -2 q4 -12 8 0 q4 -8 8 2 Z" fill="#fde68a" fill-opacity=".8"/>'
      + '<circle class="vn-lum" cx="192" cy="96" r="1.2" fill="#fde68a"/><circle class="vn-lum" cx="208" cy="90" r="1" fill="#fbbf24" style="animation-delay:-1.4s"/><circle class="vn-lum" cx="201" cy="84" r=".9" fill="#fde68a" style="animation-delay:-2.2s"/>'
      // enclume devant la forge : la rune qu'on grave refroidit (violet → or)
      + '<path d="M250 112 H290 Q292 118 284 120 H272 V128 H280 V132 H256 V128 H264 V120 H258 Q248 118 250 112 Z" fill="' + D + '" ' + L(c, .65) + '/>'
      + '<text class="vn-lum" x="270" y="118" text-anchor="middle" font-size="7" font-family="serif" fill="#fbbf24" fill-opacity=".9">ᚷ</text>'
      + '<path d="M292 100 L304 90 M300 86 l8 8 l3 -3 l-8 -8 z" fill="' + D + '" ' + L('#cbd5e1', .6) + '/>'
      // étagère des huiles (droite) : 5 flacons, une teinte par rang
      + '<path d="M300 74 H388 M300 77 H388" ' + L(c, .45) + '/>' + HC.map((col, i) => flacon(310 + i * 17, 74, col, 18 + (i % 2) * 3)).join('')
      // écu des Insignes accroché
      + '<path d="M344 34 L356 40 V50 Q356 60 344 64 Q332 60 332 50 V40 Z" fill="' + D + '" ' + L('#c4b5fd', .7) + '/><path d="M338 44 L350 56 M350 44 L338 56" ' + L('#c4b5fd', .55) + '/>'
      // comptoir gravé
      + '<path d="M0 132 H400 V220 H0 Z" fill="' + D + '"/><path d="M0 132 H400 M0 140 H400" ' + L(c, .5) + '/><path d="M40 150 H360 V200 H40 Z" ' + L(c, .22) + '/>'
      + '<text x="200" y="182" text-anchor="middle" font-size="9" font-family="serif" fill="' + c + '" fill-opacity=".3" letter-spacing="8">ᛃ ᛟ ᚢ ᛏ ᛖ</text>'
      + lanterne(140, 106, '#fbbf24');
  };
  // ---------- DÉFIS (2026-12-01) : portes de La Fosse, L'Antre, L'Arène (Nocturne Runique : aplats sombres, traits fins, une source de lumière) ----------
  // L'Antre : entrée d'un repaire taillée dans la falaise du port (JAMAIS de gueule ni de dents : ce n'est pas un Mimic) — pilastres et linteau gravés,
  // escalier qui s'enfonce dans le noir, chaîne arrachée, deux braseros, une lueur rouge tout au fond (seule source de lumière), mer au pied de la falaise
  DECOR.antre = c => '<path d="M0 220 V96 L22 88 L40 64 L66 58 L84 34 L118 40 L140 22 L176 30 L204 16 L236 28 L262 20 L292 40 L318 36 L340 60 L366 64 L384 84 L400 82 V220 Z" fill="' + D + '" ' + L(c, .5) + '/>'
    + '<path d="M18 120 L60 112 M300 104 L352 114 M30 160 L70 150 M330 150 L384 158 M96 70 L120 76 M270 62 L300 70 M150 48 L176 56 M224 44 L252 52" ' + L(c, .25) + '/>'
    // pilastres + linteau gravé + clé de voûte
    + '<path d="M144 204 V118 H160 V204 Z M240 204 V118 H256 V204 Z" fill="' + D + '" ' + L(c, .7) + '/><path d="M136 118 H264 V102 H136 Z" fill="' + D + '" ' + L(c, .75) + '/><path d="M190 102 L200 88 L210 102" fill="' + D + '" ' + L(c, .75) + '/>'
    + '<text x="200" y="114" text-anchor="middle" font-size="9" font-family="serif" fill="' + c + '" fill-opacity=".75" letter-spacing="6">ᚠᛚᛖᚨᚢ</text>'
    // ouverture : le noir, un escalier qui descend, une lueur rouge tout au fond
    + '<path d="M162 204 V140 Q162 122 200 122 Q238 122 238 140 V204 Z" fill="#020305" ' + L(c, .55) + '/>'
    + '<ellipse cx="200" cy="158" rx="30" ry="22" fill="#ef4444" fill-opacity=".12"/><circle class="vn-lum" cx="200" cy="154" r="2.6" fill="#ef4444"/>'
    + '<path d="M168 204 H232 M172 194 H228 M176 185 H224 M180 177 H220 M184 170 H216" ' + L(c, .45) + '/>'
    // chaîne arrachée qui pend du linteau
    + '<path d="M168 118 Q164 130 170 138 Q165 146 170 154" ' + L(c, .6) + ' stroke-dasharray="3 2" stroke-width="1.6"/><path d="M170 154 l-3 5 m3 -5 l4 4" ' + L(c, .6) + '/>'
    // deux braseros sur le linteau (la couleur vive de la porte, en haut : c'est elle qui s'éteint en premier quand le Fléau faiblit)
    + '<path d="M140 102 L144 94 H156 L160 102 Z M240 102 L244 94 H256 L260 102 Z" fill="' + D + '" ' + L(c, .7) + '/>'
    + '<circle cx="150" cy="84" r="15" fill="#f97316" fill-opacity=".14"/><circle cx="250" cy="84" r="15" fill="#f97316" fill-opacity=".14"/>'
    + '<path class="vn-lum" d="M150 94 Q142 84 150 70 Q152 80 157 76 Q160 88 150 94 Z M250 94 Q242 84 250 70 Q252 80 257 76 Q260 88 250 94 Z" fill="#fb923c"/>'
    + '<path d="M150 93 Q147 87 150 81 Q152 87 150 93 Z M250 93 Q247 87 250 81 Q252 87 250 93 Z" fill="#fde68a"/>' + eau(c);
  // La Fosse : arène creusée vue en perspective, pieux, chaînes entre deux poteaux, lueur de braise au fond, runes sur la margelle
  DECOR.fosse = c => '<path d="M0 220 V150 H400 V220 Z" fill="' + D + '"/><path d="M0 150 H400" ' + L(c, .3) + '/>'
    + '<ellipse cx="200" cy="178" rx="150" ry="30" fill="#030407" ' + L(c, .6) + '/><ellipse cx="200" cy="184" rx="112" ry="20" ' + L(c, .3) + '/><ellipse cx="200" cy="190" rx="70" ry="11" fill="#f97316" fill-opacity=".08" ' + L('#f97316', .35) + '/>'
    + '<circle class="vn-lum" cx="200" cy="191" r="3" fill="#fb923c"/>'
    + [70, 110, 150, 250, 290, 330].map((x, i) => '<path d="M' + x + ' ' + (160 - (i % 2) * 4) + ' L' + (x + 4) + ' ' + (140 - (i % 3) * 5) + ' L' + (x + 8) + ' ' + (160 - (i % 2) * 4) + '" fill="' + D + '" ' + L(c, .55) + '/>').join('')
    + '<path d="M40 150 V62 M360 150 V62 M32 62 H48 M352 62 H368" ' + L(c, .55) + ' stroke-width="2.4"/>'
    + '<path d="M48 70 Q200 128 352 70" ' + L(c, .5) + ' stroke-dasharray="5 3" stroke-width="1.6"/><path d="M48 84 Q200 136 352 84" ' + L(c, .3) + ' stroke-dasharray="5 3"/>'
    + '<text x="200" y="168" text-anchor="middle" font-size="8" font-family="serif" fill="' + c + '" fill-opacity=".4" letter-spacing="9">ᚠ ᛟ ᛋ ᛋ ᛖ</text>'
    + lanterne(40, 56, '#f97316') + lanterne(360, 56, '#f97316');
  // L'Arène : gradins en arcs, deux bannières (une par camp), sable au centre avec un sceau de duel, lanternes violettes de l'Académie
  DECOR.arene = c => '<path d="M0 118 Q200 56 400 118 V220 H0 Z" fill="' + D + '" ' + L(c, .45) + '/>'
    + [0, 1, 2].map(i => '<path d="M' + (8 + i * 16) + ' ' + (126 + i * 13) + ' Q200 ' + (72 + i * 15) + ' ' + (392 - i * 16) + ' ' + (126 + i * 13) + '" ' + L(c, .32 - i * .07) + '/>').join('')
    // la foule : têtes et épaules au trait sur les gradins (quelques-unes s'agitent)
    + [0, 1].map(r => { let o = ''; for (let k = 0; k < 17; k++) { const t = (k + .5) / 17, x = (8 + r * 16) + t * (384 - r * 32), y = (1 - t) * (1 - t) * (126 + r * 13) + 2 * t * (1 - t) * (72 + r * 15) + t * t * (126 + r * 13) - 5 + ((k * 7 + r * 3) % 3);
      o += '<g class="' + (((k + r) % 5) === 0 ? 'vn-foule' : '') + '"><circle cx="' + x.toFixed(1) + '" cy="' + (y - 4).toFixed(1) + '" r="2.6" fill="' + D + '" ' + L(c, .38) + '/><path d="M' + (x - 4.5).toFixed(1) + ' ' + (y + 3).toFixed(1) + ' Q' + x.toFixed(1) + ' ' + (y - 2).toFixed(1) + ' ' + (x + 4.5).toFixed(1) + ' ' + (y + 3).toFixed(1) + '" ' + L(c, .3) + '/></g>'; } return o; }).join('')
    + '<ellipse cx="200" cy="190" rx="150" ry="24" fill="#0b0a12" ' + L(c, .45) + '/><ellipse cx="200" cy="190" rx="110" ry="16" ' + L(c, .2) + ' stroke-dasharray="3 4"/>'
    + '<g transform="matrix(1 0 0 .3 0 133)"><circle cx="200" cy="190" r="26" fill="#a78bfa" fill-opacity=".06" ' + L('#a78bfa', .5) + '/><circle cx="200" cy="190" r="19" ' + L('#c4b5fd', .35) + ' stroke-dasharray="2 3"/><path d="M186 176 L214 204 M214 176 L186 204" ' + L('#c4b5fd', .55) + '/></g>'
    + '<path d="M62 190 V92 M338 190 V92" ' + L(c, .55) + ' stroke-width="2"/>'
    + '<path d="M62 94 H92 L86 110 L92 126 H62 Z" fill="' + D + '" ' + L('#22d3ee', .55) + '/><path d="M338 94 H308 L314 110 L308 126 H338 Z" fill="' + D + '" ' + L('#f472b6', .55) + '/>'
    + '<text x="200" y="70" text-anchor="middle" font-size="8" font-family="serif" fill="' + c + '" fill-opacity=".4" letter-spacing="8">ᛃᛟᚢᛏᛖᛋ</text>'
    + lanterne(62, 86, '#a78bfa') + lanterne(338, 86, '#a78bfa') + lanterne(140, 104, '#fbbf24') + lanterne(260, 104, '#fbbf24');
  const decor = (k, c) => '<svg class="vn-decor" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + (DECOR[k] || DECOR.ile)(c || '#cbd5e1') + '</svg>';
  root.QuetesGlyphes.DECOR = DECOR; root.QuetesGlyphes.decor = decor;
})(typeof window !== 'undefined' ? window : globalThis);
