// BESTIAIRE — SAISON 1 (Porto-Libré + l'Île Maudite), 24 créatures. CONCEPTION_QUETES.md §28-29.
// Par semaine : 2 créatures des quais + 1 gardien (quotidien / entraînement) + 2 créatures de l'Île (infini) ; + 1 boss d'étage de l'Île.
// Tout est inventé pour Ashnard (aucun monstre repris d'un autre jeu). Texte seulement : la maquette n'a pas d'illustrations.
//   lieu : 'porto' (sous-lieu de la semaine) | 'ile' ; rang : 'commune' | 'peu commune' | 'gardien' | 'boss' | 'speciale'
//   poids : fréquence de rencontre (créatures ordinaires) ; faiblesses / resistances : traits du vocabulaire fermé
(function (root) {
  'use strict';
  const C = (id, sem, lieu, rang, poids, nom, famille, description, stats, faiblesses, resistances, capacite) =>
    ({ id, sem, lieu, rang, poids, nom, famille, description, stats, faiblesses, resistances: resistances || [], capacite: capacite || null });
  const S = (pv, def, atq, de) => ({ pv, def, atq, de });
  const CAPA = {
    agrippe: 'Agrippe : sur un 18 ou plus, elle vous saisit et vous perdez votre prochaine attaque.',
    souffle: 'Souffle / cri : au 2e tour, JdS DD 13 ou désavantage au tour suivant.'
  };
  const SOUS_LIEUX = {
    1: { nom: 'Les Pontons Noyés', ile: 'La lisière de la jungle' },
    2: { nom: 'Le Marché Flottant', ile: 'Les terrasses des serpents' },
    3: { nom: 'Le Phare des Naufrageurs', ile: 'La canopée des brumes' },
    4: { nom: 'Les Docks Secs', ile: 'Le parvis de la ziggourat' }
  };
  const BESTIAIRE = [
    // ---------- SEMAINE 1 ----------
    C('crabe-vase', 1, 'porto', 'commune', 6, 'Crabe de Vase', 'bête', 'Gros comme un tonneau, il dort sous la vase des pilotis et pince tout ce qui bouge.', S(8, 13, 2, '1d6'), ['froid'], ['eau'], 'agrippe'),
    C('contrebandier', 1, 'porto', 'peu commune', 4, 'Contrebandier des pontons', 'humanoïde', 'Ciré noir, crochet de docker, barque sans lanterne : il travaille quand la Bourse dort.', S(7, 12, 3, '1d6'), ['lumiere'], []),
    C('gorge-brume', 1, 'porto', 'gardien', 0, 'La Gorge-Brume', 'bête', 'Une anguille énorme et translucide, gonflée d’un gaz de vase qui brille faiblement.', S(14, 13, 3, '1d8'), ['feu', 'foudre'], ['eau'], 'souffle'),
    C('jaguar-obsidienne', 1, 'ile', 'commune', 5, 'Jaguar d’obsidienne', 'construct', 'Un fauve de pierre noire aux yeux de braise, qui descend des stèles quand on passe trop près.', S(9, 13, 3, '1d8'), ['force_brute', 'foudre'], []),
    // MIMIC : créature PERMANENTE, hors Bestiaire de saison (« easter egg », clin d'œil au mimic caché de la page principale).
    // Uniquement sur un 1 naturel en fouillant une salle de boss (double 1 avec l'avantage) : règle immuable. Ni statistiques de saison, ni appeau.
    Object.assign(C('mimic', 0, 'ile', 'curiosite', 0, 'Mimic', 'aberration', 'Un coffre qui a des dents. On ne le croise qu’en fouillant une salle de boss… avec beaucoup de malchance.', S(10, 13, 3, '1d8'), ['feu', 'force_brute'], [], 'agrippe'), { easterEgg: true }),
    C('pretre-jaguar', 1, 'ile', 'boss', 0, 'Le Prêtre-Jaguar de jade', 'humanoïde', 'Masque de jaguar, couteau d’obsidienne : le gardien du premier étage parle encore la langue des anciens esprits.', S(15, 13, 3, '1d10'), ['lumiere', 'anti_magie'], ['ombre'], 'souffle'),
    // ---------- SEMAINE 2 ----------
    C('rats-cale', 2, 'porto', 'commune', 6, 'Essaim de rats de cale', 'bête', 'Une marée grise qui déferle des écoutilles. Ils comptent comme un seul ennemi, et mangent tout.', S(8, 11, 2, '1d6'), ['feu'], []),
    C('voleur-etals', 2, 'porto', 'peu commune', 4, 'Voleur des étals', 'humanoïde', 'Un gamin agile qui saute de radeau en radeau, les poches pleines de ce qui n’est pas à lui.', S(6, 13, 3, '1d6'), ['controle', 'vitesse'], ['force_brute']),
    C('peseur-bronze', 2, 'porto', 'gardien', 0, 'Le Peseur de Bronze', 'construct', 'L’automate juré de la Bourse : il pèse les marchandises… et les voleurs. Quelqu’un a déréglé sa balance.', S(14, 13, 3, '1d8'), ['foudre', 'force_brute'], ['froid']),
    C('serpent-aile', 2, 'ile', 'commune', 5, 'Serpent de pierre ailé', 'construct', 'Une statue de serpent aux ailes de plumes taillées, qui s’arrache à son socle en grinçant.', S(12, 13, 4, '1d8'), ['foudre', 'force_brute'], []),
    C('gardien-masque', 2, 'ile', 'peu commune', 3, 'Gardien masqué', 'esprit', 'Une silhouette de brume portant un masque de jade, qui pousse un cri venu d’un autre âge.', S(11, 14, 3, '1d8'), ['lumiere', 'anti_magie'], ['ombre', 'froid'], 'souffle'),
    C('mere-lianes', 2, 'ile', 'boss', 0, 'La Mère des Lianes', 'plante', 'Le mur entier se met à bouger : lianes, racines, et un cœur rouge qui bat au milieu.', S(17, 12, 3, '1d8'), ['feu', 'force_brute'], ['eau'], 'agrippe'),
    // ---------- SEMAINE 3 ----------
    C('goelands-noirs', 3, 'porto', 'commune', 6, 'Goélands noirs', 'bête', 'Une volée de goélands au plumage de suie, qui ont appris à voler les lanternes.', S(7, 12, 3, '1d6'), ['foudre', 'controle'], []),
    C('naufrageur', 3, 'porto', 'peu commune', 4, 'Naufrageur', 'humanoïde', 'Il allume de faux feux sur les rochers pour attirer les navires sur les récifs, puis pille les épaves.', S(8, 12, 3, '1d6'), ['lumiere'], ['ombre']),
    C('gardien-feu', 3, 'porto', 'gardien', 0, 'Le Gardien du Feu', 'esprit', 'L’esprit de la flamme du phare, devenu fou depuis qu’on l’a nourri d’huile volée.', S(14, 13, 4, '1d8'), ['eau', 'froid'], ['feu'], 'souffle'),
    C('araignee-brume', 3, 'ile', 'commune', 5, 'Araignée tisse-brume', 'insecte', 'Grande comme un chien, elle tisse des toiles si fines qu’on les prend pour de la brume.', S(9, 12, 3, '1d6'), ['feu'], [], 'agrippe'),
    C('lucioles-esprits', 3, 'ile', 'peu commune', 3, 'Nuée de lucioles-esprits', 'esprit', 'Des lucioles pâles qui piquent comme des braises froides. On dit que ce sont les âmes des porteurs d’offrandes.', S(7, 12, 2, '1d6'), ['eau', 'froid'], ['lumiere']),
    C('esprit-volcan', 3, 'ile', 'boss', 0, 'L’Esprit du Volcan Endormi', 'élémentaire', 'La chaleur monte d’un coup : une silhouette de lave refroidie se détache de la roche et rugit.', S(15, 14, 3, '1d10'), ['eau', 'froid'], ['feu'], 'souffle'),
    // ---------- SEMAINE 4 ----------
    C('termites-carene', 4, 'porto', 'commune', 6, 'Termites de carène', 'insecte', 'Une colonie qui ronge les coques en cale sèche. Elles comptent comme un seul ennemi.', S(8, 11, 2, '1d6'), ['feu'], ['force_brute']),
    C('molosse-docks', 4, 'porto', 'peu commune', 4, 'Molosse des docks', 'bête', 'Le chien de garde des chantiers, dressé à ne jamais lâcher une jambe.', S(9, 12, 3, '1d6'), ['controle', 'communication'], [], 'agrippe'),
    C('calfat-noye', 4, 'porto', 'gardien', 0, 'Le Calfat Noyé', 'mort-vivant', 'Un charpentier de marine mort en cale sèche, qui calfate encore les coques… avec ce qu’il trouve.', S(15, 13, 3, '1d10'), ['lumiere', 'feu'], ['froid', 'ombre'], 'agrippe'),
    C('tortue-autel', 4, 'ile', 'commune', 5, 'Tortue-autel', 'construct', 'Une tortue de pierre géante qui porte un autel sur sa carapace, et charge comme un bélier.', S(13, 15, 2, '1d8'), ['foudre'], ['force_brute']),
    C('singe-hurleur', 4, 'ile', 'peu commune', 3, 'Singe hurleur de jade', 'bête', 'Ses hurlements font trembler les feuilles, et ses yeux de jade ne cillent jamais.', S(8, 12, 3, '1d6'), ['controle'], [], 'souffle'),
    C('oracle-sans-bouche', 4, 'ile', 'boss', 0, 'L’Oracle Sans Bouche', 'esprit', 'Assis au sommet de la ziggourat, il répond aux questions qu’on ne lui a pas posées, directement dans votre tête.', S(16, 14, 4, '1d10'), ['communication', 'anti_magie'], ['controle'], 'souffle')
  ];
  const parId = {}; BESTIAIRE.forEach(c => { parId[c.id] = c; });
  const SAISON = BESTIAIRE.filter(c => !c.easterEgg), CURIOSITES = BESTIAIRE.filter(c => c.easterEgg);   // Bestiaire de saison (23) / curiosités permanentes
  const FAMILLES = [...new Set(SAISON.map(c => c.famille))];   // familles proposées à l'Appeau (jamais le Mimic)
  // Ennemi de combat à partir d'une créature, mis à l'échelle (k = étage − 1 en infini : attaque +k, PV +3k, DEF +k/2)
  function ennemi(cid, k) {
    const c = parId[cid]; k = k || 0;
    return { cid, nom: c.nom, famille: c.famille, pv: c.stats.pv + 3 * k, def: c.stats.def + Math.floor(k / 2), atq: c.stats.atq + k, de: c.stats.de, capacite: c.capacite, faiblesse: c.faiblesses.slice(), resistances: c.resistances.slice() };
  }
  root.QuetesBestiaire = { BESTIAIRE, SAISON, CURIOSITES, parId, FAMILLES, SOUS_LIEUX, CAPA, ennemi, ALBINOS: 1 / 20, ALBINOS_BOSS: 3 / 20, MAITRISE: 10 };
  if (typeof module !== 'undefined') module.exports = root.QuetesBestiaire;
})(typeof window !== 'undefined' ? window : globalThis);
