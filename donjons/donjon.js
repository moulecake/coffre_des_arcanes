// DONJONS DE TEST (CONCEPTION_QUETES.md §14, §16) + déroulement d'une partie, pour les 3 modes :
//   Entraînement : scénario FIXE toute la semaine (« Les Pontons Noyés »), 3 essais/jour, conseil d'équipement autorisé
//   Quotidien    : même thème et même gardien, scénario VARIABLE chaque jour (briques tirées avec la graine du jour)
//   Infini       : Île Maudite, salles AUTONOMES tirées au hasard, difficulté croissante, 30 étages max, aucune aide
// Données + machine à états, sans DOM. Partagé par la maquette et la simulation.
(function (root) {
  'use strict';
  const M = root.QuetesMoteur || (typeof require !== 'undefined' ? require('./quetes-moteur.js') : null);
  const ET = () => root.QuetesEtats;   // moteur d'états (etats.js), facultatif
  // INFINI (v2, 2026-11-30) : un ÉTAGE = 4 salles (25 % d'évènements aléatoires) + 1 halte assurée + 1 boss d'étage.
  // Pas de limite par défaut : la difficulté monte à chaque étage jusqu'à la chute. Limite réglable (outil testeur).
  // (v3, 2026-11-30) La ziggourat s'enfonce dans le sol : chaque étage est plus LARGE que le précédent → étage k = 5 + k salles
  // (étage 1 : 6 salles ; dernières salles = halte puis boss). Pas de maximum.
  const SALLES_ETAGE = 6, ETAGES_MAX = 30;
  const tailleEtage = k => 5 + k;
  const debutEtage = k => 5 * (k - 1) + (k - 1) * k / 2;          // index de la 1re salle de l'étage k (0, 6, 13, 21…)
  function placeDe(n) { let k = 1; while (debutEtage(k + 1) <= n) k++; return { etage: k, pos: n - debutEtage(k), taille: tailleEtage(k) }; }

  // ---------- Briques de Porto-Libré ----------
  const P = {
    intro: { id: 'p-intro', titre: 'Le ponton des Peseurs', type: 'scene',
      texte: "La Bourse des quais ferme ses volets. Maître Oriel Vasque, peseuse jurée de la zone franche, vous retient par la manche : le Héron-de-Sel, navire-entrepôt ancré au bout des pontons de l'ouest, a coupé ses amarres sans autorisation.",
      choix: [
        { t: 'Interroger les dockers', jet: 'jds', dd: 12, av: ['communication'], ok: { msg: 'Le navire n\'a pas bougé : il a coulé à moitié sous les pilotis.', flag: 'indice' }, ko: { msg: 'Personne ne veut parler.' } },
        { t: 'Lire les registres de pesée', jet: 'jds', dd: 13, av: ['detection'], ecole: 'div', ok: { msg: 'Un faux poids : la cargaison cachait autre chose.', flag: 'indice' }, ko: { msg: 'Une heure perdue dans les chiffres.', pv: -1 } },
        { t: 'Partir directement', ok: { msg: 'Vous filez vers les pontons de l\'ouest.' } }
      ] },
    intro2: { id: 'p-intro2', titre: 'La criée du matin', type: 'scene',
      texte: "Sur la criée, une rumeur court plus vite que les mouettes : un navire-entrepôt aurait sombré cette nuit, et quelqu'un paie très cher pour qu'on n'en parle pas.",
      choix: [
        { t: 'Payer un gamin des quais pour des nouvelles', ecole: 'enc', jet: 'jds', dd: 11, av: ['communication'], ok: { msg: 'Le gamin vous montre les pontons de l\'ouest du doigt.', flag: 'indice' }, ko: { msg: 'Il prend la pièce et file.' } },
        { t: 'Suivre l\'homme qui paie le silence', jet: 'jds', dd: 14, av: ['discretion'], ok: { msg: 'Il vous mène droit au bon ponton.', flag: 'traces' }, ko: { msg: 'Il vous repère et donne l\'alerte.', alerte: 1 } },
        { t: 'Aller voir la Bourse des quais', ok: { msg: 'Maître Vasque vous indique le Héron-de-Sel.' } }
      ] },
    pilotis: { id: 'p-pilotis', titre: 'Sous les pilotis', type: 'scene',
      texte: "La marée a envahi les passerelles basses. Les lanternes des tavernes flottantes éclairent mal ; quelque chose bouge entre les poteaux couverts de moules.",
      choix: [
        { t: 'Avancer dans l\'eau jusqu\'à la taille', jet: 'jds', dd: 13, av: ['nage'], ok: { msg: 'Vous passez, trempé mais entier.' }, ko: { msg: 'Un crabe de vase vous pince la jambe.', pv: -3 } },
        { t: 'Passer par les poutres', ecole: 'con', jet: 'atq', dd: 14, av: ['escalade', 'vol'], ok: { msg: 'Vous filez de poutre en poutre.' }, ko: { msg: 'Chute dans l\'eau froide, et du bruit.', pv: -2, alerte: 1 } },
        { t: 'Éclairer et repérer (objet de lumière)', utiliser: 'lumiere', ok: { msg: 'La lumière révèle un passage sûr… et les traces fraîches d\'une barque.', flag: 'traces' } }
      ] },
    crabe: { id: 'p-crabe', titre: 'Le Crabe de Vase', type: 'combat', texte: 'Un crabe gros comme un tonneau, carapace couverte de vase noire, sort de l\'eau.',
      ennemis: [{ nom: 'Crabe de Vase', pv: 8, def: 13, atq: 2, de: '1d6', capacite: 'agrippe', faiblesse: ['froid'] }] },
    contrebandier: { id: 'p-contre', titre: 'Le contrebandier des pontons', type: 'combat', texte: 'Un homme en ciré noir surgit d\'une barque, un crochet de docker à la main.',
      ennemis: [{ nom: 'Contrebandier', pv: 7, def: 12, atq: 3, de: '1d6', faiblesse: ['lumiere'] }] },
    rats: { id: 'p-rats', titre: 'Les rats de cale', type: 'combat', texte: 'Une marée grise de rats affamés déferle d\'une écoutille. Ils comptent comme un seul ennemi.',
      ennemis: [{ nom: 'Essaim de rats', pv: 8, def: 11, atq: 2, de: '1d6', faiblesse: ['feu'] }] },
    douane: { id: 'p-douane', titre: 'La barrière des douaniers', type: 'scene',
      texte: "Une chaîne barre le ponton. Deux douaniers de la zone franche jouent aux dés sous une lanterne et réclament un laissez-passer que vous n'avez pas.",
      choix: [
        { t: 'Bluffer : « Je viens de la part de la Bourse »', ecole: 'enc', jet: 'jds', dd: 13, av: ['communication', 'controle'], ok: { msg: 'Ils soulèvent la chaîne en grommelant.' }, ko: { msg: 'Ils rient… et préviennent quelqu\'un.', alerte: 1 } },
        { t: 'Ouvrir le cadenas de la chaîne pendant leur partie', ecole: 'ill', jet: 'jds', dd: 14, av: ['deverrouillage', 'discretion'], ok: { msg: 'La chaîne glisse sans bruit.' }, ko: { msg: 'Un douanier vous attrape le bras : bousculade.', pv: -2 } },
        { t: 'Passer par l\'eau', jet: 'jds', dd: 12, av: ['nage'], ok: { msg: 'Vous contournez la barrière à la nage.' }, ko: { msg: 'L\'eau glacée vous coupe le souffle.', pv: -2 } }
      ] },
    taverne: { id: 'p-taverne', titre: 'La taverne flottante', type: 'scene',
      texte: "Le Hareng-Joyeux, une taverne sur radeau, tangue sous la brume. Un vieux marin borgne prétend avoir vu « une bête qui brillait » sous le Héron-de-Sel.",
      choix: [
        { t: 'Lui offrir à boire et l\'écouter', jet: 'jds', dd: 12, av: ['communication'], ok: { msg: '« Elle craint le feu, la bête. Comme tout ce qui a du gaz dans le ventre. »', flag: 'faiblesseVue' }, ko: { msg: 'Il s\'endort au milieu de son histoire.' } },
        { t: 'Lire dans son regard s\'il ment', jet: 'jds', dd: 13, av: ['detection'], ecole: 'div', ok: { msg: 'Il dit vrai, et il a peur : vous saurez d\'où elle viendra.', flag: 'premierCoup' }, ko: { msg: 'Impossible de savoir.' } },
        { t: 'Ne pas perdre de temps', ok: { msg: 'Vous ressortez dans la brume.' } }
      ] },
    filet: { id: 'p-filet', titre: 'Le filet piégé', type: 'scene',
      texte: "Un filet de pêche lesté pend au-dessus de la seule passerelle. Une ficelle court au ras des planches.",
      choix: [
        { t: 'Repérer et éviter la ficelle', ecole: 'div', jet: 'jds', dd: 13, av: ['detection'], ok: { msg: 'Vous enjambez la ficelle.' }, ko: { msg: 'Le filet tombe : vous vous en dégagez en vous coupant.', pv: -3 } },
        { t: 'Trancher le filet d\'un coup', jet: 'atq', dd: 13, av: ['force_brute', 'feu'], ok: { msg: 'Le filet tombe en lambeaux à l\'eau.' }, ko: { msg: 'Pris dans les mailles, vous perdez du temps et de la peau.', pv: -2, alerte: 1 } },
        { t: 'Passer très vite', ecole: 'tra', jet: 'jds', dd: 14, av: ['vitesse', 'vol'], ok: { msg: 'Le filet tombe derrière vous.' }, ko: { msg: 'Le filet vous fauche.', pv: -3 } }
      ] },
    coque: { id: 'p-coque', titre: 'La coque éventrée', type: 'scene',
      texte: "Le Héron-de-Sel gît de travers, la poupe hors de l'eau. La porte de la cale est fermée par une serrure de bourse, à trois clés.",
      choix: [
        { t: 'Crocheter', ecole: 'tra', jet: 'jds', dd: 15, av: ['deverrouillage'], ok: { msg: 'Clic. La porte cède en silence.' }, ko: { msg: 'Une aiguille piégée, et un grincement.', pv: -2, alerte: 1 } },
        { t: 'Forcer', ecole: 'evo', jet: 'atq', dd: 15, av: ['force_brute'], ok: { msg: 'La porte vole en éclats.' }, ko: { msg: 'Vous y arrivez, mais tout le port a dû l\'entendre.', alerte: 2 } },
        { t: 'Passer par le hublot noyé', jet: 'jds', dd: 13, av: ['nage', 'discretion'], avFlag: 'traces', ok: { msg: 'Vous entrez dans la cale sans un bruit.', flag: 'surprise' }, ko: { msg: 'Vous vous écorchez sur le cuivre du hublot.', pv: -2 } },
        { t: 'Ouvrir avec un objet (déverrouillage)', utiliser: 'deverrouillage', ok: { msg: 'La serrure s\'ouvre d\'elle-même.' } }
      ] },
    cale: { id: 'p-cale', titre: 'La cale aux tonneaux', type: 'scene',
      texte: "Les tonneaux de vin sont éventrés de l'intérieur, comme mordus. Des bulles grasses remontent d'un trou dans la coque, et l'air sent le marais.",
      choix: [
        { t: 'Examiner les tonneaux', ecole: 'div', jet: 'jds', dd: 13, av: ['detection'], ok: { msg: 'Une créature se gonfle d\'un gaz de vase : le feu la blessera.', flag: 'faiblesseVue' }, ko: { msg: 'Une bulle s\'enflamme au contact de votre lanterne.', pv: -3 } },
        { t: 'Écouter le souffle', ecole: 'nec', jet: 'jds', dd: 12, av: ['communication', 'vision_nuit'], ok: { msg: 'Vous savez d\'où elle viendra.', flag: 'premierCoup' }, ko: { msg: 'Rien que le clapotis.' } },
        { t: 'Récupérer ce qui reste', ok: { msg: 'Maître Vasque vous en sera reconnaissante.' } }
      ] },
    gardien: { id: 'p-gardien', titre: 'La Gorge-Brume', type: 'combat', gardien: true,
      texte: 'Une anguille énorme, translucide, gonflée d\'un gaz de vase qui brille faiblement, se déroule dans la cale inondée.',
      ennemis: [{ nom: 'La Gorge-Brume', pv: 14, def: 13, atq: 3, de: '1d8', capacite: 'souffle', faiblesse: ['feu', 'foudre'] }] }
  };
  const RESUME_PORTO = "La brume est tombée sur les pilotis de Porto-Libré, et un navire-entrepôt manque à l'appel. La Bourse des quais paie bien ceux qui ramènent des nouvelles… et sa cargaison.";

  // ---------- Briques de l'Île Maudite (infini) : chaque salle se suffit à elle-même ----------
  const ILE = [
    { id: 'i-chaussee', titre: 'La chaussée de jade', type: 'scene', texte: 'Une chaussée de pierres vertes enjambe un ravin couvert de brume. Plusieurs dalles manquent.',
      choix: [{ t: 'Sauter de dalle en dalle', ecole: 'tra', jet: 'atq', dd: 13, av: ['vitesse', 'vol'], ok: { msg: 'Vous atterrissez de l\'autre côté.' }, ko: { msg: 'Une dalle se dérobe.', pv: -3 } },
        { t: 'Descendre et remonter par la paroi', jet: 'jds', dd: 13, av: ['escalade'], ok: { msg: 'Lent, mais sûr.' }, ko: { msg: 'Vos mains glissent sur la mousse.', pv: -3 } }] },
    { id: 'i-jaguar', titre: 'Le jaguar d\'obsidienne', type: 'combat', texte: 'Un fauve de pierre noire aux yeux de braise descend d\'une stèle.',
      ennemis: [{ nom: 'Jaguar d\'obsidienne', pv: 9, def: 13, atq: 3, de: '1d8', faiblesse: ['force_brute', 'foudre'] }] },
    { id: 'i-glyphes', titre: 'Les glyphes qui murmurent', type: 'scene', texte: 'Un mur couvert de glyphes à têtes d\'animaux. Les voix des anciens esprits chuchotent dans la pierre.',
      choix: [{ t: 'Écouter et répondre aux voix', ecole: 'nec', jet: 'jds', dd: 14, av: ['communication', 'detection'], ok: { msg: 'Les esprits vous bénissent : +3 PV.', pv: 3 }, ko: { msg: 'Un cri dans votre tête.', pv: -2 } },
        { t: 'Passer sans regarder', ok: { msg: 'Les voix se taisent derrière vous.' } }] },
    { id: 'i-cenote', titre: 'Le cenote', type: 'scene', texte: 'Un puits naturel d\'eau turquoise, très profond. Le seul passage est de l\'autre côté, sous l\'eau.',
      choix: [{ t: 'Plonger et traverser', ecole: 'tra', jet: 'jds', dd: 13, av: ['nage'], ok: { msg: 'Vous ressortez dans une grotte fraîche.' }, ko: { msg: 'Vous manquez d\'air.', pv: -4 } },
        { t: 'Longer la paroi', jet: 'atq', dd: 14, av: ['escalade', 'vol'], ok: { msg: 'Vous contournez le puits.' }, ko: { msg: 'Chute dans l\'eau glacée.', pv: -3 } }] },
    { id: 'i-lucioles', titre: 'Les lucioles-esprits', type: 'combat', texte: 'Un nuage de lucioles pâles tourbillonne et pique comme des braises froides.',
      ennemis: [{ nom: 'Nuée de lucioles-esprits', pv: 7, def: 12, atq: 2, de: '1d6', faiblesse: ['eau', 'froid'] }] },
    { id: 'i-autel', titre: 'L\'autel aux offrandes', type: 'scene', texte: 'Un autel couvert de jade et de plumes de pierre. Un bol d\'obsidienne attend une offrande.',
      choix: [{ t: 'Faire une offrande de votre sang', ok: { msg: 'La douleur, puis une chaleur qui vous porte : −2 PV maintenant, la suite vous semble plus légère.', pv: -2, flag: 'beni' } },
        { t: 'Dérober le jade', ecole: 'ill', jet: 'jds', dd: 15, av: ['discretion'], ok: { msg: 'Personne n\'a rien vu… pour l\'instant.' }, ko: { msg: 'Les esprits se fâchent.', pv: -4 } },
        { t: 'Saluer et passer', ok: { msg: 'Vous passez avec respect.' } }] },
    { id: 'i-lianes', titre: 'La passerelle de lianes', type: 'scene', texte: 'Un pont de lianes au-dessus de la canopée, rongé par endroits.',
      choix: [{ t: 'Courir', jet: 'atq', dd: 13, av: ['vitesse', 'vol'], ok: { msg: 'Le pont tient juste assez.' }, ko: { msg: 'Une liane casse sous vous.', pv: -3 } },
        { t: 'Renforcer avec un sort ou un objet', ecole: 'abj', jet: 'jds', dd: 13, av: ['protection', 'controle'], ok: { msg: 'Les lianes se raidissent.' }, ko: { msg: 'Rien ne tient vraiment.', pv: -2 } }] },
    { id: 'i-masque', titre: 'Le gardien masqué', type: 'combat', texte: 'Une silhouette de brume portant un masque de jade se dresse et pousse un cri ancien.',
      ennemis: [{ nom: 'Gardien masqué', pv: 11, def: 14, atq: 3, de: '1d8', capacite: 'souffle', faiblesse: ['lumiere', 'anti_magie'] }] },
    { id: 'i-brume', titre: 'La brume des ancêtres', type: 'scene', texte: 'Une brume épaisse tombe d\'un coup. On y voit des visages.',
      choix: [{ t: 'Résister aux visions', ecole: 'abj', jet: 'jds', dd: 14, av: ['protection', 'anti_magie'], ok: { msg: 'La brume se dissipe autour de vous.' }, ko: { msg: 'Vous errez une heure, épuisé.', pv: -3 } },
        { t: 'Avancer à la lumière', ecole: 'evo', jet: 'jds', dd: 12, av: ['lumiere', 'vision_nuit'], ok: { msg: 'La lumière ouvre un chemin.' }, ko: { msg: 'Vous trébuchez dans les racines.', pv: -2 } }] },
    { id: 'i-serpent', titre: 'Le serpent de pierre ailé', type: 'combat', texte: 'Une statue de serpent aux ailes de plumes taillées s\'arrache à son socle.',
      ennemis: [{ nom: 'Serpent de pierre ailé', pv: 12, def: 13, atq: 4, de: '1d8', faiblesse: ['foudre', 'force_brute'] }] },
    { id: 'i-escalier', titre: 'L\'escalier de la pyramide', type: 'scene', texte: 'Cent marches raides mènent au temple. Certaines sont piégées de lames.',
      choix: [{ t: 'Repérer les marches piégées', ecole: 'div', jet: 'jds', dd: 13, av: ['detection'], ok: { msg: 'Vous montez sans rien déclencher.' }, ko: { msg: 'Une lame jaillit.', pv: -3 } },
        { t: 'Monter par le côté, à mains nues', jet: 'atq', dd: 14, av: ['escalade', 'force_brute'], ok: { msg: 'Vous évitez l\'escalier.' }, ko: { msg: 'Glissade sur la pierre.', pv: -3 } }] },
    { id: 'i-source', titre: 'La source tiède', type: 'scene', texte: 'Une petite source fume entre les racines. L\'eau a un goût de fer.',
      choix: [{ t: 'Boire et se reposer', ecole: 'nec', jet: 'jds', dd: 11, av: ['soin', 'detection'], ok: { msg: 'Vous reprenez des forces : +4 PV.', pv: 4 }, ko: { msg: 'Elle vous retourne l\'estomac.', pv: -1 } },
        { t: 'Ne pas s\'arrêter', ok: { msg: 'Vous continuez.' } }] }
  ];
  const RESUME_ILE = "Au-delà du détroit, la grande île sauvage dresse ses jungles et ses pyramides. Les anciens esprits n'aiment pas les visiteurs : jusqu'où irez-vous ?";

  // ---------- Construction des donjons ----------
  function graine(n) { let a = n | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const copie = x => JSON.parse(JSON.stringify(x));
  // ---------- SAISON 1 : semaines (sous-lieux de Porto-Libré) + créatures du Bestiaire ----------
  const B = root.QuetesBestiaire || (typeof require !== 'undefined' ? require('./quetes-bestiaire.js') : null);
  const CS = root.QuetesContenuS01 || (typeof require !== 'undefined' ? require('./quetes-contenu-s01.js') : null);
  const SEMAINES = Object.assign({ 1: { lieu: 'Les Pontons Noyés', ddBonus: 0, resume: RESUME_PORTO, intros: [P.intro, P.intro2], scenes: [P.pilotis, P.douane, P.taverne, P.filet, P.coque, P.cale],
    combats: ['crabe-vase', 'contrebandier'], gardien: 'gorge-brume', gardienTexte: P.gardien.texte, entr: [0, 0, 'c0', 4, 5, 'g'] } }, CS ? CS.SEMAINES : {});
  const semaine = n => SEMAINES[Math.max(1, Math.min(4, n || 1))] || SEMAINES[1];
  const combatDe = (cid, k, titre) => { const c = B.parId[cid]; return { id: 'cb-' + cid, titre: titre || c.nom, type: 'combat', texte: c.description, ennemis: [B.ennemi(cid, k || 0)] }; };
  const gardienDe = w => ({ id: 'g-' + w.gardien, titre: B.parId[w.gardien].nom, type: 'combat', gardien: true, texte: w.gardienTexte, ennemis: [B.ennemi(w.gardien, 0)] });
  const tirerPoids = (r, ids) => { const L = ids.map(id => B.parId[id]), S = L.reduce((x, c) => x + c.poids, 0); let x = r() * S; for (const c of L) { x -= c.poids; if (x < 0) return c.id; } return L[0].id; };
  const ddPlus = (salles, n) => { if (n) salles.forEach(x => (x.choix || []).forEach(ch => { if (ch.dd) ch.dd += n; })); return salles; };
  // Entraînement : scénario FIXE de la semaine (indices de entr : intro, scènes, 'cN' = combat N, 'g' = gardien)
  function entrainement(sem) {
    const w = semaine(sem), sal = w.entr.map((x, i) => i === 0 ? copie(w.intros[x]) : x === 'g' ? gardienDe(w) : typeof x === 'string' ? combatDe(w.combats[+x.slice(1)]) : copie(w.scenes[x]));
    return { mode: 'entrainement', sem: sem || 1, titre: 'Entraînement — ' + w.lieu + ' (semaine ' + (sem || 1) + ')', resume: w.resume + ' (Même scénario toute la semaine.)',
      salles: ddPlus(sal, w.ddBonus), recompense: { reussite: 1, partielle: 0, echec: 0, gardienAtteint: 0 }, conseil: true };
  }
  // Quotidien : intro (1 des 2) + 4 briques tirées (1 ou 2 combats, créatures tirées selon leur poids) + gardien, selon la graine du jour
  function quotidien(jour, sem) {
    const w = semaine(sem), r = graine(1000 + 17 * (sem || 1) + jour), pick = l => l[Math.floor(r() * l.length)];
    const nbC = 1 + (r() < 0.45 ? 1 : 0), milieu = [];
    for (let i = 0; i < nbC; i++) milieu.push(combatDe(tirerPoids(r, w.combats)));
    const sc = w.scenes.slice().sort(() => r() - 0.5);
    for (let i = 0; milieu.length < 4; i++) milieu.push(copie(sc[i]));
    milieu.sort(() => r() - 0.5);
    return { mode: 'quotidien', jour, sem: sem || 1, titre: 'Quotidien (semaine ' + (sem || 1) + ', jour ' + jour + ') — ' + w.lieu, resume: w.resume,
      salles: ddPlus([copie(pick(w.intros))].concat(milieu, [gardienDe(w)]), w.ddBonus), recompense: { reussite: 4, partielle: 2, echec: 0, gardienAtteint: 1 }, conseil: false };
  }
  // Boss d'étage de l'Île Maudite (un par étage, tiré au hasard)
  const ILE_BOSS_IDS = ['pretre-jaguar', 'mere-lianes', 'esprit-volcan', 'oracle-sans-bouche'];
  const bossDe = (cid, k) => { const c = B.parId[cid]; return { id: 'b-' + cid, titre: c.nom, type: 'combat', gardien: true, texte: c.description, ennemis: [B.ennemi(cid, k)] }; };
  // Halte assurée avant chaque boss d'étage
  const HALTE = { id: 'halte', titre: 'Halte : un sanctuaire en ruine', type: 'scene', halte: true, texte: 'Un petit sanctuaire couvert de mousse, à l\'abri des esprits. Vous pouvez souffler avant d\'aller plus haut.',
    choix: [{ t: 'Se reposer (récupère 40 % des PV max)', ok: { msg: 'Vous reprenez des forces.', soinPct: 0.4 } },
      { t: 'Fouiller les ruines (butin, mais pas de repos)', ecole: 'div', jet: 'jds', dd: 12, av: ['detection'], ok: { msg: 'Une cache derrière l\'autel !', butin: 2 }, ko: { msg: 'Rien… et un scorpion.', pv: -2 } }] };
  // Évènements aléatoires (25 % des salles ordinaires)
  const EVENTS = [
    { id: 'e-cendres', titre: 'Pluie de cendres', type: 'scene', evenement: true, texte: 'Le volcan tousse. Une pluie de cendres brûlantes vous pique les yeux.', choix: [{ t: 'Continuer, les yeux plissés', ok: { msg: 'Désavantage à votre prochain jet.', desavProchain: true } }] },
    { id: 'e-offrande', titre: 'Une offrande oubliée', type: 'scene', evenement: true, texte: 'Au pied d\'un arbre, un panier tressé déposé pour les esprits. Il y a longtemps.', choix: [{ t: 'La prendre', ok: { msg: 'Les esprits regardent ailleurs.', butin: 1 } }, { t: 'La laisser', ok: { msg: 'Un souffle tiède vous remercie : avantage à votre prochain jet.', avProchain: true } }] },
    { id: 'e-racines', titre: 'Racines piégées', type: 'scene', evenement: true, texte: 'Le sol cède sous une racine pourrie.', choix: [{ t: 'Se rattraper', ecole: 'con', jet: 'jds', dd: 12, av: ['vitesse', 'vol', 'escalade'], ok: { msg: 'De justesse.' }, ko: { msg: 'Vous tombez dans un trou plein d\'épines.', pv: -3 } }] },
    { id: 'e-fiole', titre: 'Le squelette d\'un explorateur', type: 'scene', evenement: true, texte: 'Un explorateur d\'un autre temps, adossé à un arbre. Sa sacoche est encore fermée.', choix: [{ t: 'Fouiller la sacoche', ok: { msg: 'Une fiole de soin intacte (utilisable pendant cette sortie).', potion: 1 } }] },
    { id: 'e-tambours', titre: 'Les tambours de la jungle', type: 'scene', evenement: true, texte: 'Des tambours résonnent au loin. Vous sentez votre cœur battre plus fort.', choix: [{ t: 'Se laisser porter', ok: { msg: 'Avantage à votre prochain jet.', avProchain: true } }] }
  ];
  // Butin : PO de l'Île Maudite, avec un « objet de valeur » pour l'ambiance (le joueur reçoit des PO)
  const VALEURS = ['un rubis taillé', 'une statuette en or', 'un masque de jade', 'un collier de dents d\'or', 'une coupe d\'obsidienne', 'une plume de jade sculptée', 'des perles de turquoise'];
  function butin(rng, etage, poids) {
    const po = Math.round((4 + rng() * 6) * etage * (poids || 1));
    if (rng() < 0.45) return { po, txt: po + ' PO dans une bourse rongée' };
    return { po, txt: VALEURS[Math.floor(rng() * VALEURS.length)] + ' d\'une valeur de ' + po + ' PO' };
  }
  function infini(seed, limite, sem) {
    sem = sem || 4;   // créatures et boss de l'Île débloqués jusqu'à cette semaine
    const creatures = B.BESTIAIRE.filter(c => c.lieu === 'ile' && c.sem <= sem && c.poids > 0).map(c => c.id), boss = ILE_BOSS_IDS.filter(id => B.parId[id].sem <= sem);
    return { mode: 'infini', sem, titre: 'Infini — l\'Île Maudite', resume: RESUME_ILE, infini: true, rng: graine(seed || Date.now()), pool: ILE.filter(x => x.type !== 'combat'), creatures, boss,
      limite: limite || null, salles: [], recompense: { reussite: 0, partielle: 0, echec: 0, gardienAtteint: 0 }, conseil: false };
  }
  // Salle n°n (0, 1, 2…) de l'infini : position dans l'étage → salle / évènement / halte / boss ; difficulté selon l'étage
  //   par étage : DD +1, ennemis attaque +1 et PV +3 ; DEF +1 tous les 2 étages (proposé)
  function salleInfini(d, n) {
    const pl = placeDe(n), etage = pl.etage, pos = pl.pos, k = etage - 1;
    let s;
    if (pos === pl.taille - 1) s = bossDe(d.boss[Math.floor(d.rng() * d.boss.length)], k);
    else if (pos === pl.taille - 2) s = copie(HALTE);
    else { const x = d.rng(); s = x < 0.25 ? copie(EVENTS[Math.floor(d.rng() * EVENTS.length)]) : x < 0.5 ? combatDe(tirerPoids(d.rng, d.creatures), k) : copie(d.pool[Math.floor(d.rng() * d.pool.length)]); }
    s.etage = etage; s.pos = pos + 1;
    (s.choix || []).forEach(c => { if (c.dd) c.dd += k; });
    return s;
  }

  const SOIN_RAR = M.SOIN_RAR;

  // ---------- Partie ----------
  function Partie(f, rng, donjon, opts) {
    opts = opts || {};
    this.f = f; this.rng = rng || Math.random; this.d = donjon || entrainement(); this.pv = f.pvMax; this.i = 0; this.flags = {}; this.alerte = 0;
    this.log = []; this.fin = null; this.partielle = false; this.utilises = new Set(); this.combat = null; this.gardienAtteint = false; this.immortel = false;
    this.stats = { tours: [], jets: 0, reussis: 0 }; this.degatsInfliges = 0; this.po = 0; this.butins = []; this.potions = 0;   // fioles TROUVÉES (perdues à la fin)
    this.fioles = opts.fioles || 0; this.fiolesDepart = this.fioles; this.offerte = !!opts.offerte; this.charges = M.chargesDe(f); this.anim = [];   // fiole emportée (gardée si non bue) ; charges des objets de soin ; anim = soins à montrer
    this.tp = opts.tp || 0; this.tpDepart = this.tp; this.enRetour = false; this.taxe = 0;
    this.opts = opts; this.appeau = opts.appeau || null; this.albinosForce = !!opts.albinosForce; this.rencontres = [];
    if (this.d.infini) this.d.salles = [salleInfini(this.d, 0)];
    this.entrer();
  }
  // salle « spéciale » (mimic après une fouille) : jouée à la place de la salle courante, sans décaler la numérotation des étages
  Partie.prototype.salle = function () { return this.special || this.d.salles[this.i]; };
  // Fouille de la salle du boss (bouton) : 20 → grosse cache · réussite → cache · échec → « rien de mieux » · 1 naturel → UN MIMIC !
  const txtDes = r => r.des.length > 1 ? '[' + r.des.join(', ') + '] ' + r.mode + ' → ' + r.d : r.d + (r.mode ? ' (' + r.mode + ')' : '');
  Partie.prototype.fouiller = function () {
    if (!this.attenteFouille || this.fin) return null;
    this.attenteFouille = false;
    const k = this.etage() - 1, r = M.test(this.f, { jet: 'jds', dd: 12 + k, av: ['detection'] }, this.rng);
    this.dire('Fouille — d20 ' + txtDes(r) + ' + ' + r.mod + ' = ' + r.total + ' contre DD ' + r.dd + ' : ' + (r.ok ? 'réussite' : 'échec'));
    if (r.d === 1) {   // RÈGLE IMMUABLE (utilisateur) : 1 naturel seulement ; avec l'avantage, il faut un double 1
      this.dire('Vous fouillez la salle du boss… le coffre dans le coin ouvre une gueule pleine de dents : UN MIMIC !');
      this.special = { id: 'mimic', titre: 'Un mimic !', type: 'combat', mimic: true, texte: 'Le coffre se jette sur vous, langue collante en avant. Il faut le vaincre (ou le fuir) avant de monter.',
        ennemis: [B.ennemi('mimic', k)] };
      this.ouvrirCombat(this.special); return r;
    }
    if (r.ok) { this.dire('Vous fouillez la salle du boss et dénichez une cache' + (r.crit ? ' magnifique' : '') + ' :'); this.gagner(r.crit ? 1.6 : 0.8); }
    else this.dire('Vous fouillez la salle du boss et ne trouvez rien de mieux.');
    this.suivante(); return r;
  };
  Partie.prototype.passerFouille = function () { if (!this.attenteFouille) return; this.attenteFouille = false; this.dire('Vous montez sans fouiller.'); this.suivante(); };
  Partie.prototype.dire = function (t) { this.log.push(t); };
  Partie.prototype.etage = function () { return this.d.infini ? placeDe(this.i).etage : this.i + 1; };
  Partie.prototype.place = function () { return placeDe(this.i); };
  Partie.prototype.etagesFinis = function () { if (this._etagesRetour != null) return this._etagesRetour; return this.d.infini ? placeDe(this.i).etage - 1 : 0; };
  Partie.prototype.gagner = function (poids) { const b = butin(this.d.rng || this.rng, this.etage(), poids); this.po += b.po; this.butins.push(b.txt); this.dire('Butin : ' + b.txt + '.'); };
  Partie.prototype.blesser = function (n) {
    if (n < 0 && this.immortel) { this.dire('(testeur : PV infinis, ' + n + ' ignoré)'); return; }
    this.pv = Math.max(0, Math.min(this.f.pvMax, this.pv + n));
    if (this.pv === 0 && n < 0) { const s = M.soinPret(this, 'releve');   // objet qui relève à 0 PV : un seul par chute, le plus fort d'abord
      if (s) { this.charges[s.id]--; const v = this.pv = Math.min(this.f.pvMax, M.soinJet(s, this.rng)); if (s.av) this.flags.avProchain = true; this.anim.push({ k: 'releve', v, id: s.id }); this.dire('Vous tombez… mais ' + s.nom + ' vous relève : +' + v + ' PV' + (s.av ? ', avantage à votre prochain jet !' : ' !')); return; } }
    if (this.pv === 0) { this.fin = 'echec'; this.dire('Vous vous effondrez. La sortie s\'arrête là (votre collection ne bouge pas).'); }
  };
  Partie.prototype.entrer = function () { const s = this.salle(); if (s.gardien) this.gardienAtteint = true; if (s.type === 'combat') this.ouvrirCombat(s); };
  Partie.prototype.suivante = function () {
    this.special = null; this.attenteFouille = false; this.combat = null;
    // retour à pied : on reste sur la salle de la rencontre (sinon la salle courante n'existe plus → écran bloqué sur « Continuer »)
    if (this.enRetour) { this.fin = 'retour'; this.dire('Vous sortez de l’île avec votre butin : ' + this.po + ' PO.'); return; }
    this.i++;
    if (this.d.infini) {
      if (placeDe(this.i).pos === 0) this.dire('★ Étage ' + (this.etage() - 1) + ' terminé ! Vous montez à l\'étage ' + this.etage() + ' (tout devient plus dur).');
      if (this.d.limite && this.etage() > this.d.limite) { this.i--; this.fin = 'reussite'; this.dire('Limite de test atteinte : ' + this.d.limite + ' étage(s) terminés.'); return; }
      this.d.salles.push(salleInfini(this.d, this.i));
    } else if (this.i >= this.d.salles.length) { this.fin = this.partielle ? 'partielle' : 'reussite'; return; }
    this.entrer();
  };
  Partie.prototype.optScene = function (c) { return { jet: c.jet, dd: c.dd, av: c.av, ecole: c.ecole, avantageForce: !!(c.avFlag && this.flags[c.avFlag]) || !!this.flags.avProchain, desav: !!this.flags.desavProchain }; };
  Partie.prototype.choisirScene = function (k) {
    const s = this.salle(), c = s.choix[k];
    if (c.utiliser) {
      if (!this.f.traits.has(c.utiliser)) return { refuse: 'Aucun objet équipé n\'a le trait « ' + c.utiliser + ' ».' };
      this.utilises.add(c.utiliser); this.dire(c.t + ' — objet utilisé' + (this.d.infini ? ' (bloqué 20 h, jamais perdu)' : ' (surchargé par l’Académie : il ne s’épuise pas)')); this.applique(c.ok); if (!this.fin) this.suivante(); return { auto: true };
    }
    if (!c.jet) { this.dire(c.t); this.applique(c.ok); if (!this.fin) this.suivante(); return { auto: true }; }
    const r = M.test(this.f, this.optScene(c), this.rng); this.flags.avProchain = false; this.flags.desavProchain = false;
    if (r.ok && this.d.infini && !s.halte && !(c.ok && c.ok.butin) && this.rng() < 0.3) this.gagner(0.5);   // petite trouvaille en route
    this.stats.jets++; if (r.ok) this.stats.reussis++;
    this.dire(c.t + ' — d20 ' + (r.des.length > 1 ? '[' + r.des.join(', ') + '] ' + r.mode + ' → ' + r.d : r.d + (r.mode ? ' (' + r.mode + ')' : '')) + ' + ' + r.mod + ' = ' + r.total + ' contre DD ' + r.dd + ' : ' + (r.ok ? (r.crit ? 'RÉUSSITE CRITIQUE' : 'réussite') : 'échec'));
    this.applique(r.ok ? c.ok : c.ko);
    if (!this.fin) this.suivante();
    return r;
  };
  Partie.prototype.applique = function (e) {
    if (!e) return; if (e.msg) this.dire(e.msg);
    if (e.flag) this.flags[e.flag] = true; if (e.alerte) this.alerte += e.alerte; if (e.pv) this.blesser(e.pv);
    if (e.soinPct) { const h = Math.round(this.f.pvMax * e.soinPct); this.pv = Math.min(this.f.pvMax, this.pv + h); this.dire('+' + h + ' PV.'); }
    if (e.butin) for (let k = 0; k < e.butin; k++) this.gagner(1);
    if (e.potion) this.potions += e.potion;
    if (e.avProchain) this.flags.avProchain = true; if (e.desavProchain) this.flags.desavProchain = true;
  };
  // ---------- Combat ----------
  Partie.prototype.ouvrirCombat = function (s) {
    // APPEAU RUNIQUE : la prochaine rencontre ordinaire sera une créature de la famille choisie (parmi celles disponibles ici)
    if (this.appeau && !s.gardien && !s.mimic && s.ennemis[0] && s.ennemis[0].famille === this.appeau) { this.dire('L’appeau runique a attiré une créature de la famille « ' + this.appeau + ' ».'); this.appeau = null; }
    if (this.appeau && !s.gardien && !s.mimic && s.ennemis[0] && s.ennemis[0].famille !== this.appeau) {
      const dispo = (this.d.infini ? this.d.creatures : semaine(this.d.sem).combats).filter(id => B.parId[id].famille === this.appeau);
      if (dispo.length) { const k = (s.etage || 1) - 1; s.ennemis = [B.ennemi(dispo[Math.floor(this.rng() * dispo.length)], k)]; s.titre = B.parId[s.ennemis[0].cid].nom; s.texte = 'L’appeau a parlé : ' + B.parId[s.ennemis[0].cid].description; this.dire('L’appeau runique attire une créature de la famille « ' + this.appeau + ' ».'); this.appeau = null; }
    }
    const ens = s.ennemis.map(e => Object.assign({}, e, { pvMax: e.pv }));
    // ALBINOS : 1/20 par rencontre (3/20 contre un gardien ou un boss) ; la variante compte à part dans le Bestiaire
    ens.forEach(e => { if (!e.cid) return; const p = s.gardien ? B.ALBINOS_BOSS : B.ALBINOS;
      if (this.albinosForce || this.rng() < p) { e.albinos = true; e.nom = e.nom + ' albinos'; this.albinosForce = false; }   // annonce : la révélation animée à l'entrée du combat (app.js), jamais dans le texte de l'étape précédente
      this.rencontres.push({ cid: e.cid, albinos: !!e.albinos }); if (this.opts.onRencontre) this.opts.onRencontre(e.cid, !!e.albinos); });
    if (s.gardien) {
      if (this.alerte >= 2) { ens[0].pv += 3; ens[0].pvMax += 3; this.dire('Alertée par le bruit, la créature vous attend (+3 PV).'); }
      if (this.flags.faiblesseVue) { ens[0].def -= 2; this.dire('Vous connaissez son point faible (DEF −2).'); }
    }
    this.combat = { ens, tour: 0, agrippe: false, desavSuivant: false, premier: !!(s.gardien && this.flags.premierCoup) || !!this.flags.beni };
    if (this.flags.beni) { this.flags.beni = false; this.dire('La bénédiction des esprits guide votre premier coup.'); }
    if (s.gardien && this.flags.surprise) { this.dire('Vous attaquez par surprise !'); this.attaquer(true); }
  };
  Partie.prototype.cible = function () { return this.combat.ens.find(e => e.pv > 0); };
  Partie.prototype.soigner = function (v) { const a = this.pv; this.pv = Math.min(this.f.pvMax, this.pv + v); return this.pv - a; };
  // frappe = objet « frappe » (Marque de la Rage Rouge) : si le coup touche, dégâts en plus et autant de PV rendus ; raté = charge gardée
  Partie.prototype.attaquer = function (gratuit, frappe) {
    const c = this.combat, e = this.cible(); if (!e) return;
    if (c.agrippe && !gratuit) { c.agrippe = false; this.dire('Vous êtes agrippé : pas d\'attaque ce tour.'); return; }
    const faible = (e.faiblesse || []).some(t => this.f.traits.has(t));
    const av = faible || c.premier || !!this.flags.avProchain; c.premier = false;
    const r = M.d20(this.rng, av, c.desavSuivant || !!this.flags.desavProchain); c.desavSuivant = false; this.flags.avProchain = false; this.flags.desavProchain = false;
    const total = r.d + this.f.atq, touche = r.d === 20 || (r.d !== 1 && total >= e.def);
    this.stats.jets++; if (touche) this.stats.reussis++;
    let deg = 0;
    // RÉSISTANCE : si le Mage n'exploite aucune faiblesse mais porte un trait auquel la créature résiste, dégâts divisés par 2
    const resiste = !faible && (e.resistances || []).some(t => this.f.traits.has(t));
    if (touche) { deg = M.lancer(faible ? M.plusUnDe(this.f.de) : this.f.de, this.rng); if (r.d === 20) deg *= 2; if (resiste) deg = Math.max(1, Math.floor(deg / 2)); }
    const rage = touche && frappe && this.charges[frappe.id] > 0 ? M.soinJet(frappe, this.rng) : 0; if (rage) { this.charges[frappe.id]--; deg += rage; }
    if (touche) e.pv = Math.max(0, e.pv - deg);
    this.dire((rage ? 'Frappe de Rage' : 'Attaque') + ' sur ' + e.nom + ' — d20 ' + (r.des.length > 1 ? '[' + r.des.join(', ') + '] ' + r.mode + ' → ' + r.d : r.d + (r.mode ? ' (' + r.mode + ')' : '')) + ' + ' + this.f.atq + ' = ' + total + ' contre DEF ' + e.def + ' : ' + (touche ? deg + ' dégâts' + (faible ? ' (point faible !)' : resiste ? ' (elle résiste !)' : '') + (e.pv === 0 ? ', vaincu' : '') : 'raté'));
    if (rage) { const g = this.soigner(rage); this.anim.push({ k: 'rage', v: rage, g, id: frappe.id }); this.dire('Votre marque boit sa force : −' + rage + ' PV pour elle, ' + (g ? '+' + g + ' PV pour vous.' : 'mais vous êtes déjà en pleine forme.')); }
    const cr = touche && r.d === 20 && M.soinPret(this, 'crit');   // Faux du Glas Muet : le critique rend des PV
    if (cr) { this.charges[cr.id]--; const v = M.soinJet(cr, this.rng); this.soigner(v); this.anim.push({ k: 'soin', v, id: cr.id }); this.dire(cr.nom + ' se nourrit du coup critique : +' + v + ' PV.'); }
    const et = touche && e.pv > 0 && ET() ? ET().infliger(e, this.f.etatsSrc, this.rng) : null;
    if (et) this.dire(ET().txtInflige(e.nom, et.k) + ' (' + ET().nom(et.k).toLowerCase() + ')');
    if (touche && e.pv === 0 && e.cid && this.opts.onVictoire) this.opts.onVictoire(e.cid, !!e.albinos);
    if (touche && e.pv === 0 && e.albinos && this.d.infini) this.gagner(0.5);   // petit bonus de butin pour une variante albinos
    this.degatsInfliges += deg;
  };
  Partie.prototype.riposte = function () {
    const c = this.combat;
    c.ens.filter(e => e.pv > 0).forEach(e => {
      if (this.fin) return;
      // ÉTATS (etats.js) : saignement / brûlure / poison au début de son tour ; ils peuvent l'achever
      if (ET()) { ET().debut(e, this.rng).forEach(x => { if (e.pv <= 0) return; e.pv = Math.max(0, e.pv - x.deg); this.degatsInfliges += x.deg; this.dire(ET().txtTick(e.nom, x.k, x.deg) + (e.pv === 0 ? ' Vaincu.' : ''));
        if (e.pv === 0) { if (e.cid && this.opts.onVictoire) this.opts.onVictoire(e.cid, !!e.albinos); if (e.albinos && this.d.infini) this.gagner(0.5); } });
        if (e.pv <= 0) return; }
      const etourdi = !!(ET() && ET().desav(e));
      if (e.capacite === 'souffle' && c.tour === 2) { if (ET()) ET().fin(e);
        const r = M.test(this.f, { jet: 'jds', dd: 13 }, this.rng);
        this.dire(e.nom + ' souffle / hurle — JdS ' + r.total + ' contre 13 : ' + (r.ok ? 'vous tenez bon' : 'désavantage au prochain tour'));
        if (!r.ok) c.desavSuivant = true; return;
      }
      const d1 = 1 + Math.floor(this.rng() * 20), d = etourdi ? Math.min(d1, 1 + Math.floor(this.rng() * 20)) : d1, touche = d === 20 || (d !== 1 && d + e.atq >= this.f.def);
      if (etourdi) this.dire(e.nom + ' chancelle, étourdi (désavantage).');
      // critique ennemi = MAXIMUM du dé (pas le double : réglé par simulation)
      if (touche) { const brut = d === 20 ? Math.round(M.deMoyen(e.de) * 2 - 1) : M.lancer(e.de, this.rng), deg = ET() ? ET().reduire(e, brut) : brut; this.dire(e.nom + ' vous touche' + (d === 20 ? ' (critique)' : '') + ' : −' + deg + ' PV'); this.blesser(-deg); if (!this.fin && e.capacite === 'agrippe' && d >= 18) { c.agrippe = true; this.dire('Il vous agrippe !'); } }
      else this.dire(e.nom + ' vous rate.');
      if (ET()) ET().fin(e);
    });
  };
  Partie.prototype.finTour = function () {
    const c = this.combat, s = this.salle();
    if (this.fin) return;
    if (!this.cible()) {
      this.dire(s.gardien ? s.ennemis[0].nom + ' s\'effondre.' : 'Combat gagné.');
      if (this.d.infini && s.gardien) {
        // BOSS D'ÉTAGE (v3) : il ne fuit jamais ; STAT CACHÉE : au-delà de 3 tours, le butin du boss diminue (−15 % par tour, 40 % au minimum)
        const f = Math.max(0.4, 1 - 0.15 * Math.max(0, c.tour - 3));
        if (f < 1) this.dire('(visible en test seulement) combat long : butin du boss ×' + f.toFixed(2));
        this.gagner(3 * f);
        // v4 : la fouille de la salle du boss est un CHOIX du joueur (bouton) → voir fouiller()
        this.stats.tours.push({ g: true, n: c.tour }); this.combat = null; this.attenteFouille = true;
        this.dire('La salle du boss est calme. Vous pouvez la fouiller avant de monter.');
        return;
      } else if (this.d.infini) this.gagner(this.special && this.special.mimic ? 1.5 : 1);
      this.stats.tours.push({ g: !!s.gardien, n: c.tour }); this.suivante(); return;
    }
    if (c.tour >= 3 && !(this.d.infini && s.gardien)) {   // les boss de l'infini ne fuient jamais : le combat continue
      this.stats.tours.push({ g: !!s.gardien, n: 3 }); if (s.gardien) this.partielle = true;
      this.dire(s.gardien ? s.ennemis[0].nom + ' s\'enfuit' + (this.d.infini ? ' avec son trésor (aucun butin).' : ' (réussite partielle).') : 'La créature restante s\'enfuit (aucun butin).');
      this.suivante();
    }
  };
  // action : 'attaquer' | 'soin' (cle : objet, 'fiole' ou 'trouvee') | 'rage' | 'fuir'
  Partie.prototype.agir = function (action, cle) {
    const c = this.combat; if (!c || this.fin) return; c.tour++; this.anim = [];
    this.dire('— Tour ' + c.tour + ' —');
    if (action === 'soin') {
      const x = M.prendreSoin(this, cle, this.rng);
      if (x) { this.soigner(x.v); this.anim.push({ k: 'soin', v: x.v, id: x.cle });
        this.dire((x.cle === 'trouvee' ? 'Vous buvez une fiole trouvée en route' : x.cle === 'fiole' ? 'Vous buvez votre fiole de soin' : 'Vous utilisez ' + x.nom) + ' : +' + x.v + ' PV.'); }
      else this.attaquer();
    } else if (action === 'fuir') {
      const r = M.test(this.f, { jet: 'jds', dd: 12 }, this.rng);
      this.dire('Fuite — d20 ' + txtDes(r) + ' + ' + r.mod + ' = ' + r.total + ' contre DD 12 : ' + (r.ok ? 'réussite, vous décrochez' : 'échec'));
      if (r.ok) { this.partielle = true; this.stats.tours.push({ g: false, n: c.tour }); this.suivante(); return; }
    } else this.attaquer(false, action === 'rage' ? M.soinPret(this, 'frappe') : null);
    if (this.cible()) this.riposte();
    const ch = !this.fin && M.soinPret(this, 'chant');   // Loriot d'Or : il chante à chaque tour de combat, même PV pleins
    if (ch) { this.charges[ch.id]--; const v = M.soinJet(ch, this.rng), g = this.soigner(v); this.anim.push({ k: 'chant', v: g, id: ch.id }); this.dire('Le loriot d’or chante : ' + (g ? '+' + g + ' PV.' : 'vous êtes déjà en pleine forme.')); }
    this.finTour();
  };
  Partie.prototype.soinDispo = function () { return M.nbSoins(this) > 0; };
  // Récompense : réussite / partielle ; échec = 1 fragment si le gardien a été atteint (quotidien), 0 sinon
  // ---------- Sortie de l'infini (gold sink + risque) ----------
  // Parchemin de TP : sortie immédiate avec TOUT le butin (hors combat). Remonter à pied : gratuit, mais risque de rencontre
  // qui croît avec la profondeur. Mort : taxe de résurrection, on perd 50 à 75 % des PO (pas de checkpoint).
  Partie.prototype.peutSortir = function () { return !!(this.d.infini && !this.fin && !this.combat && !this.enRetour && !this.special); };
  Partie.prototype.chanceRencontre = function () { return Math.min(0.85, 0.15 + 0.07 * (this.etage() - 1)); };
  Partie.prototype.utiliserTP = function () {
    if (!this.peutSortir() || this.tp <= 0) return false;
    this.tp--; this.fin = 'retour'; this.dire('Vous lisez le parchemin : l’île s’efface, vous voilà au comptoir avec ' + this.po + ' PO.'); return true;
  };
  Partie.prototype.remonter = function () {
    if (!this.peutSortir()) return false;
    const ch = this.chanceRencontre(), k = this.etage() - 1;
    this.dire('Vous rebroussez chemin à pied (risque de mauvaise rencontre : ' + Math.round(ch * 100) + ' %).');
    if (this.rng() >= ch) { this.fin = 'retour'; this.dire('Le chemin est calme. Vous sortez de l’île avec ' + this.po + ' PO.'); return true; }
    this._etagesRetour = this.etagesFinis(); this.enRetour = true;
    let rencontre;
    if (this.rng() < 0.5) rencontre = { id: 'retour-piege', titre: 'Sur le chemin du retour : un piège', type: 'scene', texte: 'Un piège que vous n’aviez pas vu à l’aller se déclenche sous vos pieds.',
      choix: [{ t: 'Éviter le piège', jet: 'jds', dd: 12 + k, av: ['detection', 'vitesse'], ok: { msg: 'De justesse.' }, ko: { msg: 'Le piège vous déchire.', pv: -(3 + this.etage()) } }] };
    else { rencontre = combatDe(tirerPoids(this.rng, this.d.creatures), k); rencontre.titre = 'Sur le chemin du retour : ' + rencontre.titre; }
    this.d.salles.splice(this.i + 1, this.d.salles.length, rencontre); this.i++; this.combat = null; this.entrer(); return true;
  };
  // PO réellement rapportés : tout en cas de sortie (TP ou à pied) ; 25 à 50 % en cas de mort (taxe de résurrection)
  Partie.prototype.poRapportes = function () {
    if (this.fin === 'echec') { if (!this.taxe) this.taxe = 0.5 + 0.25 * this.rng(); return Math.round(this.po * (1 - this.taxe)); }
    return this.po;
  };
  // PHOTO d'une partie en cours (JSON) : un rechargement de la page ne fait rien perdre. Le hasard n'est pas dans la photo : elle est prise APRÈS
  // chaque action, le résultat d'un jet est donc acquis (recharger ne permet pas de le rejouer). reprendre() recrée une partie identique.
  const ensembles = (k, v) => v instanceof Set ? { _set: Array.from(v) } : typeof v === 'function' ? undefined : v;
  const rendreEns = (k, v) => v && typeof v === 'object' && Array.isArray(v._set) ? new Set(v._set) : v;
  Partie.prototype.photo = function () {
    const o = Object.assign({}, this, { rng: undefined, opts: undefined, anim: [], log: [], _lu: 0 });   // le journal affiché est dans _journal (app.js)
    o.d = Object.assign({}, this.d, { rng: undefined, pool: undefined, salles: this.d.salles.map((s, j) => j < this.i ? 0 : s) });   // salles passées : inutiles
    return JSON.stringify(o, ensembles);
  };
  Partie.reprendre = function (txt, opts) {
    const o = JSON.parse(txt, rendreEns), p = Object.create(Partie.prototype); Object.assign(p, o);
    if (!p.f || !(p.f.traits instanceof Set) || !(p.utilises instanceof Set) || !p.d || !Array.isArray(p.d.salles) || (!p.fin && !p.salle())) throw new Error('photo illisible');
    if (!p.charges) {   // sortie commencée avant les soins par objet (2026-12-16) : anciennes fiches et anciennes fioles converties
      p.f.soins = (p.f.soins || []).map(o => M.soinDe(o, 'besace')).filter(Boolean); p.charges = M.chargesDe(p.f); p.f.soins.forEach(x => { if (p.utilises.has(x.id)) p.charges[x.id]--; });
      p.fioles = Math.min(p.fiolesDepart || 0, p.potions || 0); p.potions = (p.potions || 0) - p.fioles; }
    p.anim = []; p.rng = (opts && opts.rng) || Math.random; p.opts = opts || {};
    if (p.d.infini) { p.d.rng = Math.random; p.d.pool = ILE.filter(x => x.type !== 'combat'); }
    return p;
  };
  Partie.prototype.recompense = function () {
    const R = this.d.recompense;
    if (this.fin === 'echec') return this.gardienAtteint ? R.gardienAtteint : 0;
    return R[this.fin] || 0;
  };

  // ---------- Joueur automatique (simulation et outil « simuler » de la maquette) ----------
  function choixScene(p) {
    const s = p.salle(); let best = 0, bv = -9;
    s.choix.forEach((c, k) => {
      let v;
      if (c.utiliser) v = p.f.traits.has(c.utiliser) ? 1.1 : -9;
      else if (!c.jet) v = c.ok && c.ok.pv < 0 ? 0.5 : 0.8;
      else {
        const pr = M.proba(p.f, p.optScene(c));
        const cout = ((c.ko && c.ko.pv) ? -c.ko.pv / Math.max(1, p.pv) * 2 : 0) + ((c.ko && c.ko.alerte) ? 0.25 * c.ko.alerte : 0);
        v = pr * (1 + (c.ok && (c.ok.flag || c.ok.pv > 0) ? 0.25 : 0)) - (1 - pr) * cout;
      }
      if (v > bv) { bv = v; best = k; }
    });
    return best;
  }
  function actionCombat(p) {
    if (p.pv <= p.f.pvMax * 0.75 && M.soinPret(p, 'frappe') && !p.combat.agrippe) return 'rage';
    if (p.pv <= p.f.pvMax * 0.35 && p.soinDispo()) return 'soin';
    if (p.pv <= 3 && !p.salle().gardien) return 'fuir';
    return 'attaquer';
  }
  // strat (infini) : 'mort' (ne sort jamais) · 'tp' (parchemin si PV < 40 % sans soin) · 'remonter' (à pied si PV < 50 %) · 'mixte' (TP sinon à pied)
  function sortieAuto(p, strat) {
    if (!p.peutSortir() || strat === 'mort' || p.soinDispo()) return false;
    const r = p.pv / p.f.pvMax;
    if ((strat === 'tp' || strat === 'mixte') && r < 0.4 && p.tp > 0) return p.utiliserTP();
    if ((strat === 'remonter' || (strat === 'mixte' && p.tp <= 0)) && r < 0.5) return p.remonter();
    return false;
  }
  function jouerAuto(f, rng, donjon, opts) {
    opts = opts || {}; const p = new Partie(f, rng, donjon, opts); let garde = 0;
    while (!p.fin && garde++ < 600) { if (p.attenteFouille) { p.fouiller(); continue; } if (p.salle().type === 'scene') { if (sortieAuto(p, opts.strat || 'mort')) continue; p.choisirScene(choixScene(p)); } else p.agir(actionCombat(p)); }
    return p;
  }

  root.QuetesDonjon = { P, ILE, ILE_BOSS_IDS, SEMAINES, semaine, EVENTS, HALTE, SALLES_ETAGE, ETAGES_MAX, placeDe, tailleEtage, entrainement, quotidien, infini, Partie, SOIN_RAR, jouerAuto, choixScene, actionCombat, DONJON: entrainement() };
  if (typeof module !== 'undefined') module.exports = root.QuetesDonjon;
})(typeof window !== 'undefined' ? window : globalThis);
