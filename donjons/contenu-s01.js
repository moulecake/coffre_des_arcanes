// CONTENU DES DONJONS — SAISON 1, semaines 2 à 4 (la semaine 1 « Les Pontons Noyés » est dans quetes-donjon.js, objet P).
// Chaque semaine = un sous-lieu de Porto-Libré : résumé (ambiance, ne dévoile rien), 2 introductions, 6 scènes, 2 créatures, 1 gardien.
// Entraînement de la semaine = scénario FIXE (indices dans `entr`) ; quotidien = intro + 4 briques tirées + gardien.
// Flags compris par le moteur : indice · traces (avantage au hublot/passages) · surprise · faiblesseVue (gardien DEF −2) · premierCoup.
(function (root) {
  'use strict';
  const o = (msg, x) => Object.assign({ msg }, x || {});
  const c = (t, jet, dd, av, ecole, ok, ko) => Object.assign({ t, ok, ko }, jet ? { jet, dd, av } : {}, ecole ? { ecole } : {});
  const sc = (id, titre, texte, choix) => ({ id, titre, type: 'scene', texte, choix });

  const SEMAINES = {
    // ================= SEMAINE 2 — LE MARCHÉ FLOTTANT =================
    2: {
      lieu: 'Le Marché Flottant', ddBonus: 0,
      resume: 'Les radeaux du marché flottant s’entrechoquent sous les cris des marchands. Quelqu’un a déréglé la grande balance de la Bourse, et les prix deviennent fous.',
      intros: [
        sc('m-intro', 'La criée des radeaux', 'Maître Oriel Vasque vous attend au bout d’une passerelle, l’air sombre : depuis l’aube, le Peseur de Bronze, l’automate juré de la Bourse, pèse tout de travers. Les marchands se battent déjà.',
          [c('Écouter les plaintes des marchands', 'jds', 12, ['communication'], 'enc', o('Tous accusent un radeau couvert de toiles bleues.', { flag: 'indice' }), o('Ils parlent tous en même temps : vous n’en tirez rien.')),
           c('Examiner une balance truquée', 'jds', 13, ['detection'], 'div', o('Un aimant caché sous le plateau : quelqu’un fausse les pesées exprès.', { flag: 'faiblesseVue' }), o('Vous vous coincez les doigts dans le mécanisme.', { pv: -1 })),
           c('Filer droit vers le grand radeau de la Bourse', null, 0, null, null, o('Vous jouez des coudes entre les étals.'))]),
        sc('m-intro2', 'Le cri du poissonnier', 'Un poissonnier hurle au voleur : sa recette du jour vient de disparaître, et des traces de pas mouillées filent de radeau en radeau vers le centre du marché.',
          [c('Suivre les traces mouillées', 'jds', 13, ['detection', 'vitesse'], null, o('Les traces mènent droit au cœur du marché.', { flag: 'traces' }), o('Elles se perdent dans la foule.')),
           c('Rassurer le poissonnier pour qu’il parle', 'jds', 12, ['communication', 'controle'], 'enc', o('« C’est la bande des toiles bleues, ils travaillent pour quelqu’un de la Bourse ! »', { flag: 'indice' }), o('Il vous jette un hareng à la figure.')),
           c('Ignorer et continuer', null, 0, null, null, o('Ce n’est pas votre affaire… pour l’instant.'))])
      ],
      scenes: [
        sc('m-passerelles', 'Les passerelles mouvantes', 'Les radeaux tanguent et s’écartent : pour avancer, il faut sauter de l’un à l’autre au-dessus de l’eau grise.',
          [c('Sauter de radeau en radeau', 'atq', 13, ['vitesse', 'vol'], 'tra', o('Vous atterrissez à chaque fois sur vos deux pieds.'), o('Un plongeon forcé, sous les rires des marchands.', { pv: -2 })),
           c('Payer un passeur en barque', null, 0, null, null, o('Le passeur prend une pièce et vous dépose plus loin.')),
           c('Traverser à la nage sous les radeaux', 'jds', 13, ['nage'], null, o('Vous ressortez discrètement au bon endroit.', { flag: 'traces' }), o('Une corde d’amarre vous fouette le visage.', { pv: -2 }))]),
        sc('m-etal-epices', 'L’étal aux épices', 'Une marchande d’épices vous retient : on a volé son poivre noir, et elle jure qu’elle sait qui. Une odeur piquante flotte dans l’air.',
          [c('Accepter de l’aider', 'jds', 12, ['communication'], 'enc', o('Elle vous glisse un sachet de piment : « Contre les rats, rien de mieux. »', { flag: 'premierCoup' }), o('Elle parle, parle… et vous perdez du temps.')),
           c('Suivre l’odeur du poivre', 'jds', 13, ['detection'], 'div', o('L’odeur vous mène à une cache sous un radeau.', { flag: 'indice' }), o('Vous éternuez à vous en faire mal.', { pv: -1 })),
           c('Passer votre chemin', null, 0, null, null, o('Elle vous lance une malédiction en trois langues.'))]),
        sc('m-tripot', 'Le tripot du radeau rouge', 'Sous une bâche rouge, des joueurs de dés parient gros. L’un d’eux porte une veste de toile bleue.',
          [c('Jouer une partie pour l’approcher', 'jds', 13, ['controle', 'communication'], 'ill', o('Vous gagnez sa confiance, et il parle trop.', { flag: 'indice' }), o('Vous perdez la partie et votre fierté.')),
           c('L’intimider franchement', 'atq', 13, ['force_brute'], 'evo', o('Il avoue tout, en tremblant.', { flag: 'faiblesseVue' }), o('La table se renverse : bagarre générale.', { pv: -3, alerte: 1 })),
           c('Observer de loin', 'jds', 12, ['discretion', 'detection'], null, o('Vous le voyez glisser un aimant à un complice.', { flag: 'traces' }), o('Il vous repère et file.'))]),
        sc('m-cordages', 'Le dédale des cordages', 'Entre deux radeaux-entrepôts, un fouillis de cordes, de filets et de poulies barre le passage.',
          [c('Se faufiler entre les cordes', 'jds', 13, ['discretion', 'vitesse'], 'con', o('Vous passez sans rien toucher.'), o('Une poulie vous tombe sur l’épaule.', { pv: -2 })),
           c('Trancher les cordages', 'atq', 12, ['force_brute', 'feu'], null, o('Le passage s’ouvre, sous les jurons des marins.', { alerte: 1 }), o('Vous vous emmêlez dans un filet.', { pv: -2 })),
           c('Grimper par les poulies', 'atq', 14, ['escalade', 'vol'], 'tra', o('Vous passez par le haut et voyez tout le marché.', { flag: 'traces' }), o('Vous glissez et tombez lourdement.', { pv: -3 }))]),
        sc('m-changeur', 'Le changeur de monnaie', 'Un changeur aux doigts couverts de bagues pèse les pièces sur une petite balance. Il connaît tout le monde au marché.',
          [c('Lui demander qui a déréglé le Peseur', 'jds', 13, ['communication', 'controle'], 'enc', o('« Un mage, avec un aimant gros comme le poing. Il l’a fixé sous le plateau de l’automate. »', { flag: 'faiblesseVue' }), o('Il ne parle qu’aux clients.')),
           c('Vérifier ses pièces (il triche ?)', 'jds', 14, ['detection'], 'div', o('Il triche, et il vous paie pour vous taire… en informations.', { flag: 'indice' }), o('Il appelle la garde du marché.', { alerte: 1 })),
           c('Changer une pièce et partir', null, 0, null, null, o('Il vous rend la monnaie… un peu légère.'))]),
        sc('m-entrepot', 'Le radeau-entrepôt bâché', 'Un grand radeau couvert de toiles bleues, sans personne autour. Une serrure de bourse ferme la trappe de la cale.',
          [c('Crocheter la trappe', 'jds', 14, ['deverrouillage'], 'tra', o('La trappe s’ouvre sur une cale pleine de balances truquées.', { flag: 'surprise' }), o('Une aiguille piégée vous pique la main.', { pv: -2, alerte: 1 })),
           c('Soulever la bâche et passer dessous', 'jds', 13, ['discretion'], 'ill', o('Personne ne vous a vu entrer.', { flag: 'surprise' }), o('La bâche s’effondre avec fracas.', { alerte: 2 })),
           c('Ouvrir avec un objet (déverrouillage)', null, 0, null, null, o('La trappe s’ouvre d’elle-même.'))])
      ],
      combats: ['rats-cale', 'voleur-etals'], gardien: 'peseur-bronze',
      gardienTexte: 'Au centre du marché, l’automate de bronze se dresse sur ses pieds de balance, plateaux brandis comme des boucliers. Il vous pèse du regard… et vous trouve trop lourd.',
      entr: [0, 0, 'c0', 4, 5, 'g']
    },
    // ================= SEMAINE 3 — LE PHARE DES NAUFRAGEURS =================
    3: {
      lieu: 'Le Phare des Naufrageurs', ddBonus: 0,
      resume: 'Trois navires se sont brisés sur les récifs en une semaine. Le grand phare de Porto-Libré brûle pourtant toutes les nuits… d’une lumière qui n’est plus tout à fait la sienne.',
      intros: [
        sc('f-intro', 'La jetée du phare', 'Au bout de la longue jetée, le phare crache une lumière verdâtre. Un vieux gardien de quai vous attend, une lanterne éteinte à la main : « Ce n’est plus notre feu, là-haut. »',
          [c('Interroger le vieux gardien', 'jds', 12, ['communication'], 'nec', o('« L’esprit du feu a bu de l’huile volée aux naufrages. Il est devenu fou. Il craint l’eau de mer. »', { flag: 'faiblesseVue' }), o('Il marmonne et s’en va.')),
           c('Observer la lumière du phare', 'jds', 13, ['detection', 'vision_nuit'], 'div', o('La lumière vacille à chaque fois qu’une vague touche la base du phare.', { flag: 'indice' }), o('La lumière vous éblouit.', { pv: -1 })),
           c('Avancer sur la jetée', null, 0, null, null, o('Les embruns vous fouettent le visage.'))]),
        sc('f-intro2', 'L’épave échouée', 'Au pied des récifs, une épave fumante. Un marin trempé se cramponne à un morceau de mât et crie qu’on a allumé de faux feux sur les rochers.',
          [c('Aider le marin à sortir de l’eau', 'atq', 12, ['nage', 'force_brute'], null, o('Il vous indique le sentier des naufrageurs.', { flag: 'traces' }), o('Une vague vous projette contre la coque.', { pv: -2 })),
           c('Fouiller l’épave', 'jds', 13, ['detection'], null, o('Vous trouvez une lanterne truquée aux verres verts.', { flag: 'indice' }), o('Le bois cède sous vos pieds.', { pv: -2 })),
           c('Courir vers le phare', null, 0, null, null, o('Le marin vous maudit, puis vous remercie.'))])
      ],
      scenes: [
        sc('f-recifs', 'Les rochers des faux feux', 'Sur les rochers, des braseros éteints et des lanternes vertes : le matériel des naufrageurs, encore chaud.',
          [c('Éteindre et renverser les braseros', 'jds', 12, ['eau', 'force_brute'], 'evo', o('Plus aucun navire ne s’y laissera prendre ce soir.'), o('Une braise vous saute au visage.', { pv: -2 })),
           c('Suivre les traces des naufrageurs', 'jds', 13, ['detection'], 'div', o('Elles mènent à une porte cachée au pied du phare.', { flag: 'traces' }), o('La marée efface tout.')),
           c('Monter sur le plus haut rocher pour voir', 'atq', 14, ['escalade', 'vol'], null, o('Vous voyez l’entrée secrète des naufrageurs.', { flag: 'surprise' }), o('Le rocher glissant vous envoie à l’eau.', { pv: -3 }))]),
        sc('f-escalier', 'L’escalier en colimaçon', 'Trois cents marches de pierre montent dans le noir. La rampe est brûlante par endroits.',
          [c('Monter à tâtons dans le noir', 'jds', 13, ['vision_nuit', 'lumiere'], null, o('Vous montez sans un faux pas.'), o('Une marche manque : chute.', { pv: -3 })),
           c('Monter en courant', 'atq', 13, ['vitesse'], 'tra', o('Vous arrivez essoufflé mais rapide.'), o('Vous vous tordez la cheville.', { pv: -2 })),
           c('Éclairer avec un objet (lumière)', null, 0, null, null, o('La lumière révèle des inscriptions sur les murs.'))]),
        sc('f-cabane', 'La cabane du gardien disparu', 'À mi-hauteur, la petite chambre du gardien du phare : lit défait, journal ouvert, et une odeur d’huile rance.',
          [c('Lire le journal du gardien', 'jds', 12, ['communication'], 'nec', o('« Il a soif. Plus je verse d’huile, plus il a soif. » L’esprit du feu craint le froid.', { flag: 'faiblesseVue' }), o('L’écriture est illisible.')),
           c('Fouiller la cabane', 'jds', 13, ['detection'], null, o('Un flacon d’eau de mer bénite, oublié sous le lit.', { flag: 'premierCoup' }), o('Un rat vous mord en sortant d’un tiroir.', { pv: -1 })),
           c('Ne pas traîner ici', null, 0, null, null, o('Vous continuez à monter.'))]),
        sc('f-reserve', 'La réserve d’huile', 'Des dizaines de tonneaux d’huile volée aux naufrages, empilés jusqu’au plafond. Le moindre étincelle et tout saute.',
          [c('Vider les tonneaux à la mer par la lucarne', 'atq', 13, ['force_brute'], 'evo', o('Moins d’huile, moins de feu : le gardien sera affaibli.', { flag: 'faiblesseVue' }), o('Un tonneau vous écrase le pied.', { pv: -2 })),
           c('Passer sans rien toucher', 'jds', 12, ['discretion'], 'ill', o('Pas une étincelle.'), o('Votre lanterne frôle un tonneau… il fume.', { pv: -2, alerte: 1 })),
           c('Protéger la réserve d’un sort', 'jds', 14, ['protection', 'anti_magie'], 'abj', o('La réserve ne risque plus rien.'), o('Le sort crépite et brûle vos mains.', { pv: -2 }))]),
        sc('f-goelands', 'Le nid des goélands', 'Une fenêtre béante sur la mer. Des goélands noirs y ont fait leur nid et défendent leur territoire en criant.',
          [c('Passer en rasant le mur', 'jds', 13, ['discretion', 'vitesse'], 'con', o('Ils ne vous ont pas remarqué.'), o('Coups de bec en rafale.', { pv: -2 })),
           c('Les effrayer avec du bruit ou de la lumière', 'jds', 12, ['lumiere', 'foudre', 'controle'], 'evo', o('Ils s’envolent tous en même temps.'), o('Ils vous attaquent de plus belle.', { pv: -2, alerte: 1 })),
           c('Leur jeter du pain sec', null, 0, null, null, o('Ils se battent entre eux pour les miettes.'))]),
        sc('f-lanterne', 'La salle de la grande lanterne', 'Juste sous le sommet, le mécanisme qui fait tourner la grande lentille grince. Quelqu’un y a coincé une barre de fer.',
          [c('Réparer le mécanisme', 'jds', 14, ['force_brute', 'detection'], 'tra', o('La lentille tourne de nouveau : la vraie lumière revient.', { flag: 'surprise' }), o('Un engrenage vous pince les doigts.', { pv: -2 })),
           c('Retirer la barre et tout bloquer', 'atq', 13, ['force_brute'], null, o('La lentille s’arrête : l’esprit du feu hurle de rage.', { alerte: 1 }), o('La barre vous échappe et tombe dans l’escalier.', { alerte: 2 })),
           c('Monter directement au sommet', null, 0, null, null, o('La chaleur devient insupportable.'))])
      ],
      combats: ['goelands-noirs', 'naufrageur'], gardien: 'gardien-feu',
      gardienTexte: 'Au sommet, la flamme du phare prend forme humaine : un géant de feu vert, qui rit en dévorant l’huile volée. « Encore ! » rugit-il en vous voyant.',
      entr: [0, 0, 'c1', 2, 3, 'g']
    },
    // ================= SEMAINE 4 — LES DOCKS SECS =================
    4: {
      lieu: 'Les Docks Secs', ddBonus: 1,
      resume: 'Dans les docks secs, les coques en réparation pourrissent d’un coup, et les ouvriers refusent de descendre en cale la nuit. On parle d’un charpentier qui travaille encore, longtemps après sa mort.',
      intros: [
        sc('d-intro', 'Le chantier à l’arrêt', 'Les grues sont immobiles, les ouvriers assis sur des caisses. Le contremaître, une femme couverte de goudron, vous tend une lanterne : « Le Calfat est revenu. On ne descend plus. »',
          [c('Demander qui était le Calfat', 'jds', 12, ['communication'], 'nec', o('« Mort dans la cale du Vieux-Héron, écrasé par une coque. Il déteste la lumière du jour. »', { flag: 'faiblesseVue' }), o('Personne ne veut en parler.')),
           c('Inspecter une coque pourrie', 'jds', 13, ['detection'], 'div', o('Le bois est rongé de l’intérieur : des termites, et pas des petites.', { flag: 'indice' }), o('Un éclat de bois vous entaille la main.', { pv: -1 })),
           c('Descendre vers les cales', null, 0, null, null, o('Les ouvriers vous regardent partir sans un mot.'))]),
        sc('d-intro2', 'Les chiens du chantier', 'Les molosses du chantier aboient à s’en briser la voix devant une coque retournée, sans oser s’en approcher.',
          [c('Calmer les chiens', 'jds', 13, ['communication', 'controle'], 'enc', o('Un chien vous mène vers une trappe dans la coque.', { flag: 'traces' }), o('Ils grondent et vous montrent les crocs.', { alerte: 1 })),
           c('Regarder ce qui leur fait peur', 'jds', 13, ['detection', 'vision_nuit'], 'div', o('Des traces de pieds nus, mouillées de goudron, qui entrent dans la coque.', { flag: 'indice' }), o('Il fait trop sombre.')),
           c('Contourner les chiens', null, 0, null, null, o('Vous faites un long détour.'))])
      ],
      scenes: [
        sc('d-grue', 'La grue de levage', 'Une grue géante tient une coque suspendue au-dessus du passage. Les cordes grincent.',
          [c('Passer dessous en courant', 'atq', 13, ['vitesse'], 'tra', o('La coque ne bouge pas… cette fois.'), o('Une poulie tombe juste à côté de vous.', { pv: -3 })),
           c('Bloquer le frein de la grue', 'jds', 13, ['force_brute', 'detection'], null, o('La coque est bloquée pour de bon.'), o('Le frein vous échappe : la coque descend d’un coup.', { pv: -2, alerte: 1 })),
           c('Grimper par la grue', 'atq', 14, ['escalade', 'vol'], 'con', o('D’en haut, vous voyez la cale où travaille le Calfat.', { flag: 'surprise' }), o('Le vertige vous fait lâcher prise.', { pv: -3 }))]),
        sc('d-goudron', 'Les cuves de goudron', 'De grandes cuves de goudron chaud fument au milieu du chantier. Le sol autour est collant et glissant.',
          [c('Traverser en sautant de planche en planche', 'atq', 13, ['vitesse', 'vol'], 'tra', o('Vous passez sans coller.'), o('Pied englué : vous vous brûlez en le dégageant.', { pv: -3 })),
           c('Refroidir le goudron d’un sort', 'jds', 13, ['froid', 'eau'], 'evo', o('Le goudron durcit : un chemin s’ouvre.'), o('Un nuage de fumée noire vous fait tousser.', { pv: -1 })),
           c('Faire le tour par les ateliers', null, 0, null, null, o('Le détour vous fait perdre du temps, mais rien de plus.'))]),
        sc('d-atelier', 'L’atelier des voiliers', 'Des voiles immenses sèchent sur des perches. Entre elles, des silhouettes bougent… ou est-ce le vent ?',
          [c('Déchirer une voile pour voir', 'atq', 12, ['force_brute', 'feu'], null, o('Ce n’était que le vent.'), o('Le voilier vous poursuit avec ses ciseaux.', { pv: -1, alerte: 1 })),
           c('Avancer sans bruit entre les voiles', 'jds', 13, ['discretion'], 'ill', o('Personne ne vous a entendu.', { flag: 'traces' }), o('Vous vous prenez les pieds dans un cordage.', { pv: -1 })),
           c('Écouter les esprits du chantier', 'jds', 14, ['communication'], 'nec', o('Une voix de bois mort vous dit où frapper le Calfat.', { flag: 'premierCoup' }), o('Un murmure glacé vous transperce.', { pv: -2 }))]),
        sc('d-scierie', 'La scierie', 'Une scie géante, mue par une roue à eau, tourne toute seule au milieu de la nuit.',
          [c('Arrêter la roue à eau', 'jds', 13, ['force_brute', 'eau'], 'tra', o('La scie s’arrête dans un dernier grincement.'), o('La lame vous frôle le bras.', { pv: -3 })),
           c('Passer très vite', 'atq', 14, ['vitesse'], null, o('Vous passez entre deux tours de lame.'), o('Votre manche est arrachée, et un peu de peau avec.', { pv: -2 })),
           c('Protéger votre passage d’un sort', 'jds', 13, ['protection'], 'abj', o('La lame glisse sur votre bouclier magique.'), o('Le sort se brise au contact du métal.', { pv: -2 }))]),
        sc('d-cale-seche', 'La cale du Vieux-Héron', 'Une coque immense, retournée sur ses cales. À l’intérieur, des bruits de marteau. Une odeur de mer et de mort.',
          [c('Entrer par la trappe des chiens', 'jds', 13, ['discretion'], 'ill', o('Vous entrez dans le dos du Calfat.', { flag: 'surprise' }), o('La trappe grince horriblement.', { alerte: 1 })),
           c('Allumer toutes les lanternes de la coque', 'jds', 12, ['lumiere', 'feu'], 'evo', o('La lumière l’affaiblira.', { flag: 'faiblesseVue' }), o('Une lanterne se renverse sur votre bras.', { pv: -2 })),
           c('Entrer par la grande porte', null, 0, null, null, o('Le marteau s’arrête. Il vous attend.'))]),
        sc('d-entrepot-bois', 'L’entrepôt à bois', 'Des piles de planches montent jusqu’au toit. Certaines sont percées de milliers de petits trous.',
          [c('Repérer les piles rongées', 'jds', 13, ['detection'], 'div', o('Vous évitez les piles qui menacent de s’écrouler.'), o('Une pile s’effondre sur vous.', { pv: -3 })),
           c('Brûler les termites', 'jds', 13, ['feu'], 'evo', o('Les termites fuient en masse.', { flag: 'premierCoup' }), o('Le feu prend trop vite : vous reculez en toussant.', { pv: -2, alerte: 1 })),
           c('Grimper par-dessus les piles', 'atq', 14, ['escalade'], 'con', o('Vous passez par le haut.'), o('Les planches cèdent sous vous.', { pv: -3 }))])
      ],
      combats: ['termites-carene', 'molosse-docks'], gardien: 'calfat-noye',
      gardienTexte: 'Dans le ventre de la coque, un charpentier noyé, couvert d’algues et de goudron, lève un marteau rouillé. Ses yeux sont deux clous brillants.',
      entr: [0, 4, 'c0', 1, 5, 'g']
    }
  };
  // Salles de l'Île Maudite ajoutées pour la saison (scènes autonomes) : rien de plus, les créatures viennent du Bestiaire
  root.QuetesContenuS01 = { SEMAINES };
  if (typeof module !== 'undefined') module.exports = root.QuetesContenuS01;
})(typeof window !== 'undefined' ? window : globalThis);
// Choix « avec un objet (trait) » : réussite sûre si un objet porte ce trait (comme dans la semaine 1)
(function (root) {
  const T = { 'déverrouillage': 'deverrouillage', 'lumière': 'lumiere' };
  Object.values(root.QuetesContenuS01.SEMAINES).forEach(w => w.intros.concat(w.scenes).forEach(s => s.choix.forEach(ch => {
    const m = /avec un objet \(([^)]+)\)/.exec(ch.t); if (m && T[m[1]]) { ch.utiliser = T[m[1]]; delete ch.jet; }
  })));
})(typeof window !== 'undefined' ? window : globalThis);
