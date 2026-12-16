// ============================================================
// PATCHNOTE « LIVE » (brouillon v2.a3.73) — copié sous le nom patchnotes.js dans le dépôt officiel au push Live,
// comme manifest_LIVE.json. Il remplace TOUTES les entrées du PTU (2.a3.38 → 2.a3.7x) par une seule entrée résumée.
// Version Live : 2.4.0 (scripts/preparer-live.sh l'écrit aussi dans CURRENT_VERSION et CACHE_NAME de la copie Live).
// Les entrées après la première sont celles du Live actuel (2.3.1 et avant), reprises telles quelles. Format compact : `h` = accroche d'une ligne, `items` = détails derrière « Lire plus ».
// ============================================================
const PATCHNOTES = [
  {
    v: '2.4.0', name: 'Les Donjons de l’Académie', date: '2026-12-15',
    gift: 'Cadeau de mise à jour : 3 clés offertes !',
    sections: [
      { t: '🏰 Les Donjons ouvrent leurs portes', h: 'Un tout nouveau mode : votre mage part à l’aventure, affronte des boss et défie les autres joueurs.', items: [
        '**Expéditions** : explorez les chapitres, lancez les dés et faites vos choix, équipé des objets gagnés dans le Coffre.',
        '**La Fosse** : un boss différent chaque jour.',
        '**L’Antre** : un Fléau commun à toute l’Académie chaque semaine ; s’il tombe, tout le monde est récompensé (clés, fragments, Légendaire).',
        '**L’Arène** : duels contre les mages des autres joueurs, en 3 manches. Gagnez des Insignes, gravez votre équipement et visez la meilleure ligue de la saison.',
        '**Registre** : recrutez le mage d’un autre joueur comme compagnon.',
        '**Guides** : Maîtresse Évelyne et Maître Brannoc vous font visiter.',
        '**Calendrier** : exceptionnellement, le chapitre 1 dure jusqu’au mercredi 23 décembre, pour que chacun ait le temps de se lancer. Ensuite, un nouveau chapitre chaque mercredi à 5 h (heure de Paris).'
      ] },
      { t: '🗝️ Une ouverture épique', h: 'La vraie carte de votre objet jaillit du coffre, avec de nouveaux sons.', items: [
        '**Les Objets d’Ashnard** : chaque objet a désormais sa carte illustrée (« Voir la carte »).',
        '**Son originel** : à retrouver dans Personnalisation › Son d’ouverture.',
        '**Inventaire** : filtre « Doublons », défilement plus doux, cartes qui s’inclinent avec le téléphone.',
        '**Accueil** : nouvelles icônes, bouton Menu plus visible.'
      ] },
      { t: '📖 L’Académie s’agrandit', h: 'Seconde école de magie et paliers à acheter.', items: [
        '**Visite guidée du Grimoire** : l’Archimage Blanchefleur vous fait le tour du Voile, du Grimoire et de l’Académie (à revoir avec le bouton « ? »).',
        '**Les bâtiments deviennent des auxiliaires** : Lutin Scribe, Pylône, Bougie… portent enfin un nom qui leur ressemble.',
        '**Paliers à acheter** : sous chaque auxiliaire, 8 paliers (10 à 300). Atteint, un palier se met à pulser : achetez-le pour multiplier tout ce que produit cet auxiliaire (×2, puis ×1,5 après 100 ; les effets se cumulent). Les paliers 10 à 100 déjà atteints vous sont offerts.',
        '**Seconde école** : après l’examen IV, choisissez-en une seconde (bonus à moitié, apparences débloquées). Toutes les écoles sont consultables.',
        '**Emplacements de sorts** : le 6e emplacement se débloque bien.',
        '**Diplôme** : il ne se déroule plus deux fois.'
      ] },
      { t: '🔄 Un seul coffre, plusieurs appareils (16/12)', h: 'Ordinateur et téléphone : la même partie, partout.', items: [
        '**Clés** : une même recharge ne compte plus deux fois quand vous changez d’appareil, et une clé gagnée n’est plus perdue.',
        '**Éther, Sagesse et micro-fragments** : les gains de chaque appareil s’additionnent au lieu de s’écraser.',
        '**Ouverture puis fermeture rapide** : le coffre ouvert est compté une seule fois.',
        '**Hors connexion** : vous jouez normalement, tout se remet d’accord au retour du réseau.'
      ] },
      { t: '⚡ Plus fluide partout', h: 'Moins de saccades, surtout sur téléphone.', items: [
        '**Ciel étoilé**, **ouverture du coffre** et **Donjons** allégés, en particulier l’onglet Défis.',
        '**Mode optimisé** (la lune) : disponible aussi dans les Donjons.',
        '**Mises à jour** : le jeu se met à jour plus sûrement, sans vieille version coincée.'
      ] },
      { t: '🛡️ Sécurité et vie privée', h: 'Failles corrigées, et mesure d’audience uniquement avec votre accord.', items: [
        '**Sécurité** : les fiches des autres joueurs sont vérifiées avant affichage ; la triche au classement de l’Arène est bloquée.',
        '**Mesure d’audience** : anonyme, sans publicité, et seulement si vous l’acceptez (« Gérer mes choix » en bas de page).',
        '**Vos choix** : une seule fenêtre pour la mesure d’audience et, à part, l’accord pour que l’Académie cite votre pseudo dans ses annonces (Menu › Options).',
        '**Textes légaux** : nouvelles Conditions d’utilisation et politique de confidentialité.'
      ] }
    ]
  },
  {
    v: '2.3.1', fold: true, name: 'Correctif : réductions de prix visibles', date: '2026-11-28',
    gift: 'Cadeau de mise à jour : 3 clés offertes !',
    sections: [
      { t: '🛠️ Correctif', items: [
        '**Réductions de prix visibles** : quand tes sorts baissent le prix d’un bâtiment (Charme-Personne, Portail Mineur, Mot de Pouvoir…), l’ancien prix apparaît barré avec un badge vert « −N % ». Les réductions fonctionnaient déjà, elles se voient maintenant.',
        '**Rappel** : Charme-Personne et Portail Mineur s’activent **10 minutes** après avoir été équipés (5 min dans leur école de spécialité). Charme-Personne agit sur les bâtiments du Grimoire, pas sur le prix des cours.'
      ] }
    ]
  },
  {
    v: '2.3.0', name: 'L’Académie des Arcanes', date: '2026-11-27',
    gift: 'Cadeau de mise à jour : 3 clés offertes !',
    sections: [
      { t: '🎁 Nouveautés', items: [
        '!!**Remise à zéro du Grimoire** : ta progression du Clicker (Éther, Sagesse, bâtiments, sorts) repart de zéro pour faire place à une nouvelle version corrigée, améliorée et rééquilibrée. Ton inventaire du Coffre, tes clés et tes fragments sont conservés.!!',
        '**L’Académie des Arcanes** : 8 écoles de magie, des examens du rang I au rang V, une spécialité puis une seconde école, un diplôme pour chaque réussite.',
        '**40 sorts** : passifs et actifs, jusqu’à 5 emplacements par panneau, decks nommés avec résumé et carte détaillée de chaque sort, recherche et filtres.',
        '**Barre de sorts** : rang discret sur chaque case ; un toucher rapide affiche le nom et l’effet du sort. Appui long : verrouiller l’emplacement.',
        '**Hors ligne** : bilan détaillé à ton retour, préparation des sorts avant de partir, plafond de 12 heures.',
        '**Lexique** et **Taxe d’adaptation** : touche un mot souligné pour sa définition ; changer ses sorts juste après un effort a un prix.',
        '**Personnalisation** (Profil) : sceau, couleur et halo du coffre, fond et skins de coffre aux couleurs de ton école, à débloquer à l’Académie.',
        '**Coffre de l’Artefact** : recycle un artefact en double pour obtenir un coffre spécial et sa clé, ouvert en priorité : 30 % de chance d’un Artefact, sinon un Légendaire et 1 à 5 fragments de clé.',
        '**Recommencer à zéro** : depuis la fenêtre de spécialité, repars de zéro dans le Clicker si tu veux changer d’école.',
        '**Classement** : l’école de chaque mage s’affiche à côté de son pseudo.',
        '**Support** : un bouton du menu ouvre le serveur Discord du Coffre.'
      ] },
      { t: '🛠 Améliorations', items: [
        '**Confort** : bouton retour (◁) natif, installation de l’application, compteurs collants, Top 10 du classement.',
        '**Surchauffe** revue, raccourcis clavier des sorts (1-5 / 6-9, 0), effets visuels plus lisibles.',
        '**Mobile** : bulles d’examens qui ne débordent plus, clés rangées sur plusieurs lignes quand tu en as beaucoup, ascenseurs aux couleurs du jeu.',
        '**Mentions légales** accessibles depuis le Clicker.',
        '**Nouvelle icône sur iPhone** : l’iPhone garde l’ancienne icône. Pour voir la nouvelle, supprime l’application de ton écran d’accueil puis réinstalle-la depuis le site (Partager › Sur l’écran d’accueil) : ta progression est conservée.'
      ] }
    ]
  },
  {
    v: '2.2.0', name: 'L’Éveil du Grimoire', date: '2026-11-18',
    gift: 'Cadeau de mise à jour : 3 clés offertes !',
    sections: [
      { t: '🎁 Nouveautés', items: [
        '**Le Clicker** (bouton ⚡ GRIMOIRE) : le Voile d’Éther et le Grimoire aux Pages Infinies. Frappe, lis, recrute des serviteurs et rends-toi à l’Académie. Le reste, à toi de le découvrir !',
        '**Fragments de clé** : le Clicker en produit, par ton effort comme tout seul avec le temps. Ils deviennent des clés pour le Coffre, avec une animation quand la clé arrive.',
        '**Notifications** : sois prévenu quand tes clés sont rechargées ou qu’une clé est prête dans le Clicker. Activées par défaut, modifiables dans Menu › Options.',
        '**Options** (Menu) : coupe les sons et les vibrations.',
        '**Correctifs** : de nombreux bugs ont été répertoriés grâce aux alpha-testeurs. Merci à eux !',
        '**Soutien participatif** : si tu veux soutenir le projet, rends-toi sur le bouton « Soutenir le projet » ou dans le nouveau menu aux diverses fonctionnalités.',
        '**Patchnote** : retrouve les nouveautés ici à tout moment.'
      ] },
      { t: '🛠 Améliorations', items: [
        '**Recyclage plus juste** : un doublon rapporte 1 fragment (commun), 2 (peu commun), 3 (rare), 4 (très rare) ou 5 (légendaire).',
        '**Lancement plus rapide** : plus d’écran de connexion à chaque retour.',
        '**Sauvegarde améliorée** : ta collection est protégée si tu joues sur plusieurs appareils ou hors-ligne, avec des copies de secours automatiques.',
        '**Classement** plus léger et plus rapide.',
        '**Anti-autoclic** : le Voile et le Grimoire réagiront.',
        '**Visuels** : de nombreux ajouts et ajustements visuels effectués.'
      ] },
      { t: '🐛 Corrections', items: [
        'Les objets « peu commun » sont à nouveau classés comme tels.',
        'L’installation de l’appli sur l’écran d’accueil est fiabilisée.'
      ] }
    ]
  },
  {
    v: '2.0', name: 'Le Compte des Mages', date: '',
    sections: [
      { t: 'Au programme', items: [
        'Connexion avec Google : ta progression est sauvegardée en ligne et te suit sur tous tes appareils.',
        'Un pseudo public et le classement des mages 🏆.',
        'Profil, collection avec pourcentage de complétion, recyclage des doublons en fragments, code promo.',
        'Installation possible sur l’écran d’accueil.'
      ] }
    ]
  },
  {
    v: '1.0', name: 'Le Coffre', date: '',
    sections: [
      { t: 'Au programme', items: [
        'Ouvre des coffres et découvre plus de 460 objets magiques, de Commun à Artéfact.',
        'Des clés qui se rechargent avec le temps.',
        'Un inventaire pour garder ta collection.',
        'Sauvegarde locale uniquement, sur ton appareil.'
      ] }
    ]
  }
];
