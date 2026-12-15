// ============================================================
// CATALOGUE DES OBJETS MAGIQUES — Le Coffre des Arcanes · © Moulecake Corporation Company (MCC)
// Contenu 100 % original (noms, descriptions, mécaniques). Lisible dans le navigateur ET en Node (vm), sans DOM.
//   Node : vm.runInNewContext(src + ';this.OBJETS=OBJETS;this.OBJETS_META=OBJETS_META;', ctx)  ou  require() (module.exports)
//
// SCHÉMA v1 — un objet = { … } :
//   id            'obj-NNNN' — STABLE, jamais réattribué ni recyclé, indépendant du nom (inventaires, quêtes, traductions, stats s'appuient dessus)
//   nom           nom affiché (unique dans le catalogue)
//   rarete        'C' | 'PC' | 'R' | 'TR' | 'L' | 'A'
//   type          'arme' | 'armure' | 'anneau' | 'potion' | 'parchemin' | 'baguette' | 'baton' | 'sceptre' | 'merveilleux'
//   forme         silhouette du SVG : epee hache marteau arc arbalete dague lance trident armure bouclier anneau amulette fiole rouleau
//                 baguette baton sceptre cape bottes gants ceinture casque livre instrument tatouage gemme figurine sac outil carte orbe …
//   usage         'permanent' | 'charges' | 'consommable'
//   charges       { max: n, recharge: 'aube' | 'crepuscule' | 'lune' | 'semaine' | 'jamais', recup: '1d4' (facultatif) } ou null
//   harmonisation false | true | 'condition courte' (ex. 'paladin', 'barde', 'lanceur')
//   resume        une ligne lisible par le code ET le joueur : ce que fait l'objet
//   description   texte joueur (2 à 4 phrases), univers d'Ashnard
//   effets        [{ k, v?, n? }] — k dans EFFETS_K ci-dessous ; v = cible / élément / nom de sort ; n = valeur chiffrée
//   elements      sous-liste de ELEMENTS (dégâts, résistances, thème)
//   tags          libres : quete maudit sentient artefact divination soin eau lumiere musique …
//   droits        clé de OBJETS_META.droits (affichée discrètement sur la carte)
//   visuel        (facultatif, pour le générateur de SVG) { teinte: '#rrggbb', motif: 'lierre' | 'vagues' | … }
//   quete         (schéma 2, QUÊTES) { slot, ecole, traits[], stats? } — généré par scripts/objets/gen-quete.js (+ corrections : quete-manuel.js)
//                 slot dans SLOTS ; ecole toujours null aujourd’hui (ECOLES gardé pour plus tard) ; traits (0 à 4) dans TRAITS ; stats facultatif { pv, atq, def, jds } (sinon règle du jeu)
// Les SVG ne sont PAS ici : data/svg/<id>.svg, chargés à la demande.
// ============================================================
const OBJETS_META = {
  set: 'objets', schema: 2,
  droits: { MCC: 'Ashnard - © MCC' },
  EFFETS_K: ['bonus_attaque', 'bonus_degats', 'bonus_ca', 'bonus_save', 'bonus_carac', 'bonus', 'bonus_dd', 'degats', 'soin', 'resistance', 'immunite',
    'sort', 'deplacement', 'detection', 'vision', 'invisibilite', 'protection', 'controle', 'invocation', 'communication', 'stockage', 'utilitaire', 'malediction'],
  ELEMENTS: ['feu', 'froid', 'foudre', 'tonnerre', 'acide', 'poison', 'necrotique', 'radiant', 'force', 'psychique', 'eau', 'terre', 'air', 'ombre'],
  TYPES: ['arme', 'armure', 'anneau', 'potion', 'parchemin', 'baguette', 'baton', 'sceptre', 'merveilleux'],
  USAGES: ['permanent', 'charges', 'consommable'],
  SLOTS: ['main', 'main_g', 'deux_mains', 'armure', 'anneau', 'amulette', 'cape', 'ceinture', 'besace'],   // main = main droite OU gauche ; main_g = gauche seulement (bouclier)
  ECOLES: ['evo', 'enc', 'ill', 'nec', 'abj', 'div', 'tra', 'con'],
  TRAITS: ['feu', 'froid', 'foudre', 'lumiere', 'ombre', 'eau', 'vol', 'nage', 'escalade', 'deverrouillage', 'detection', 'vision_nuit',
    'discretion', 'soin', 'protection', 'communication', 'controle', 'force_brute', 'vitesse', 'anti_magie']
};

const OBJETS = [
  {
    id: "obj-0001", nom: "Soufflet de la Grande Kermesse", rarete: "R", type: "merveilleux", forme: "instrument",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: "barde",
    resume: "+1 aux attaques de sorts de barde ; 2/jour : Ronde de Kermesse (alliés à 9 m : +1d4 aux sauvegardes contre peur et charme, 1 min)",
    description: "Un soufflet à boutons de nacre, rapiécé cent fois par les musiciens itinérants d'Ashnard. Quand il s'ouvre, l'air sent le pain chaud et la poussière des places de village. Sa ronde redonne courage à ceux qui l'entendent : terreurs et envoûtements glissent sur eux tant que la musique dure.",
    effets: [{"k":"bonus_attaque","v":"sorts de barde","n":1},{"k":"protection","v":"alliés à 9 m : +1d4 aux sauvegardes contre peur et charme, 1 min"}],
    elements: [], tags: ["musique","fete","barde","soutien"], droits: "MCC", visuel: {"teinte":"#e0566b","motif":"notes"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0002", nom: "Pierre-Aimant des Hauts Vents", rarete: "TR", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: true,
    resume: "5 charges : léviter 10 min (1), attirer à soi une créature de 9 m, Force DD 16 (1), retourner la pesanteur dans un cube de 12 m (4)",
    description: "Une pierre violette veinée de fer qui tire toujours vers le ciel. Ceux qui la portent sentent le sol les lâcher doucement, et peuvent, d'un geste, arracher un ennemi à la terre.",
    effets: [{"k":"deplacement","v":"lévitation 10 min"},{"k":"controle","v":"attraction, Force DD 16","n":9},{"k":"controle","v":"pesanteur inversée, cube 12 m"}],
    elements: ["force"], tags: ["gravite"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"spirale","variante":"goutte"},
    quete: {"slot":"besace","ecole":null,"traits":["vol","controle"]}
  },
  {
    id: "obj-0003", nom: "Pendentif du Voile Gris", rarete: "PC", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "Vous sentez toute divination qui vous vise ; 2 charges : elle ne voit qu'une image trompeuse de vous ailleurs",
    description: "Un disque de plomb terni, enveloppé d'un fil de soie grise. Quand un œil magique cherche son porteur, le fil se resserre sur sa gorge comme un avertissement. Il peut alors tendre un voile : le curieux aperçoit une silhouette paisible dans une auberge qui n'existe pas.",
    effets: [{"k":"detection","v":"divination qui vous cible"},{"k":"protection","v":"image trompeuse pour la divination"}],
    elements: ["ombre"], tags: ["secret"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"yeux","variante":"disque"},
    quete: {"slot":"amulette","ecole":null,"traits":["ombre","detection","protection"]}
  },
  {
    id: "obj-0004", nom: "Pendentif du Cœur de Chêne", rarete: "R", type: "merveilleux", forme: "amulette",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+2 Constitution (max 20) ; avantage aux sauvegardes contre les maladies",
    description: "Un gland de chêne pétrifié serti dans un anneau de bronze. On le dit taillé dans le premier arbre planté à Ashnard : son porteur dort mieux, marche plus longtemps et laisse les fièvres glisser sur lui comme la pluie sur l'écorce.",
    effets: [{"k":"bonus_carac","v":"Constitution (max 20)","n":2},{"k":"bonus_save","v":"contre les maladies"}],
    elements: ["terre"], tags: ["sante","nature"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"lierre","variante":"amulette"},
    quete: {"slot":"amulette","ecole":null,"traits":[]}
  },
  {
    id: "obj-0005", nom: "Fibule du Souffle Tenace", rarete: "PC", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+2 aux sauvegardes contre la mort ; 1/jour : tombé à 0 PV, vous récupérez 1d4 PV au début de votre prochain tour",
    description: "Une fibule de bronze en forme de poumon stylisé, offerte aux soldats des marches. Elle refuse de laisser partir son porteur trop vite : le souffle revient, court mais têtu, quand tout semblait fini.",
    effets: [{"k":"bonus_save","v":"contre la mort","n":2},{"k":"soin","v":"à 0 PV, 1/jour","n":"1d4"}],
    elements: [], tags: ["survie"], droits: "MCC", visuel: {"teinte":"#f87171","motif":"gouttes","variante":"broche"},
    quete: {"slot":"amulette","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0006", nom: "Médaillon de la Vipère Bue", rarete: "R", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Résistance au poison et avantage aux sauvegardes contre le poison ; 1/jour : en touchant une créature, neutralise un poison qui l'affecte",
    description: "Les goûteurs des princes marchands portaient ce médaillon où une vipère se mord la queue. Il ne rend pas invincible au venin, mais il en émousse les crocs, et son porteur peut, une fois par jour, aspirer le poison qui ronge un camarade.",
    effets: [{"k":"resistance","v":"poison"},{"k":"bonus_save","v":"contre le poison"},{"k":"soin","v":"neutralise un poison, 1/jour"}],
    elements: ["poison"], tags: ["serpent"], droits: "MCC", visuel: {"teinte":"#4ade80","motif":"spirale","variante":"broche"},
    quete: {"slot":"amulette","ecole":null,"traits":["soin","protection"]}
  },
  {
    id: "obj-0007", nom: "Médaillon d'Ambre Saine", rarete: "PC", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":1,"recharge":"semaine"}, harmonisation: false,
    resume: "+2 aux sauvegardes contre les maladies ; 1/semaine : réduit de moitié la durée d'une maladie",
    description: "Un éclat d'ambre où dort une abeille, serti dans un cercle de cuivre. Les guérisseurs le disent bon contre les fièvres des marais : il ne les empêche pas toujours, mais il les chasse plus vite.",
    effets: [{"k":"bonus_save","v":"contre les maladies","n":2},{"k":"soin","v":"durée d'une maladie ÷2, 1/semaine"}],
    elements: [], tags: ["soin"], droits: "MCC", visuel: {"teinte":"#f59e0b","motif":"gouttes","variante":"goutte"},
    quete: {"slot":"amulette","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0008", nom: "Médaillon de l'Encre Nocturne", rarete: "C", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "pactisant",
    resume: "Focaliseur de pactisant ; 1/jour : portée d'un sort mineur doublée",
    description: "Un disque d'onyx où l'encre semble encore couler, signé d'un pacte dont nul ne se souvient. Il sert de focaliseur à ceux qui tirent leur magie d'une promesse, et une fois par jour il étire un sort mineur jusqu'à deux fois sa portée habituelle.",
    effets: [{"k":"utilitaire","v":"focaliseur de pactisant"},{"k":"bonus","v":"portée d'un sort mineur ×2, 1/jour"}],
    elements: ["ombre"], tags: ["focaliseur","pacte"], droits: "MCC", visuel: {"teinte":"#8b5cf6","motif":"etoiles","variante":"disque"},
    quete: {"slot":"amulette","ecole":null,"traits":["ombre"]}
  },
  {
    id: "obj-0009", nom: "Rosaire du Pèlerin Ardent", rarete: "PC", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "prêtre ou paladin",
    resume: "Focaliseur sacré ; 1/jour : un sort de soin rend +2 PV à chaque cible",
    description: "Un rang de perles de bois usées par les prières de milliers de routes. Il sert de symbole sacré à qui le porte avec foi, et une fois par jour il ajoute un peu de chaleur aux mains qui soignent.",
    effets: [{"k":"utilitaire","v":"focaliseur sacré"},{"k":"soin","v":"bonus aux sorts de soin, par cible","n":2}],
    elements: ["radiant"], tags: ["sacre","soin"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"etoiles","variante":"collier"},
    quete: {"slot":"amulette","ecole":null,"traits":["lumiere","soin"]}
  },
  {
    id: "obj-0010", nom: "Médaillon des Mille Seuils", rarete: "TR", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "1/aube : nommer un lieu connu d'un autre monde et s'y rendre avec 6 alliés ; Arcanes DD 14, sinon arrivée au hasard (d6)",
    description: "Un médaillon percé de mille trous minuscules, chacun ouvrant sur un ciel différent. Il faut savoir exactement où l'on va : une hésitation, et la porte s'ouvre sur un monde inconnu.",
    effets: [{"k":"deplacement","v":"voyage vers un autre plan, 7 créatures"},{"k":"malediction","v":"arrivée aléatoire si échec"}],
    elements: ["force"], tags: ["voyage","planaire"], droits: "MCC", visuel: {"teinte":"#818cf8","motif":"etoiles","variante":"hexa"},
    quete: {"slot":"amulette","ecole":null,"traits":[]}
  },
  {
    id: "obj-0011", nom: "Pendentif à Échappement", rarete: "C", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : +2 à un jet d'attaque déjà lancé",
    description: "Un mécanisme d'horloger tient dans ce pendentif de laiton, réglé par les artisans du Rouage Éternel. Quand une frappe s'annonce de travers, son tic-tac s'accélère et rattrape le geste : une fois par jour, le porteur ajoute 2 à un jet d'attaque après l'avoir lancé.",
    effets: [{"k":"bonus_attaque","v":"1/jour, après le jet","n":2}],
    elements: [], tags: ["horlogerie"], droits: "MCC", visuel: {"teinte":"#d4af37","motif":"rouages","variante":"hexa"},
    quete: {"slot":"amulette","ecole":null,"traits":[]}
  },
  {
    id: "obj-0012", nom: "Reliquaire du Dernier Souffle", rarete: "TR", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "Résistance aux dégâts nécrotiques. 2/aube : rendre 1d4 PV à une créature à 0 PV à 9 m (réaction)",
    description: "Un minuscule reliquaire d'argent qui contient une plume de colombe. Quand un compagnon tombe, la plume frémit, et un souffle chaud ramène le blessé juste au bord de la vie.",
    effets: [{"k":"resistance","v":"nécrotique"},{"k":"soin","v":"relève à 0 PV, 1d4","n":9}],
    elements: ["radiant"], tags: ["soin","protection"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"plumes","variante":"goutte"},
    quete: {"slot":"amulette","ecole":null,"traits":["lumiere","soin","protection"]}
  },
  {
    id: "obj-0013", nom: "Anneau du Courant Libre", rarete: "R", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Ignore le terrain difficile non magique ; 1/jour (réaction) : se libère aussitôt d'une entrave, d'une paralysie ou d'un ralentissement magique",
    description: "Un anneau d'argent poli comme un galet de rivière. L'eau ne se laisse pas retenir, et son porteur non plus : la boue, les ronces et les éboulis s'écartent sous ses pas, et une fois par jour il glisse hors d'un sortilège qui voulait le figer.",
    effets: [{"k":"deplacement","v":"ignore le terrain difficile"},{"k":"protection","v":"se libère d'une entrave magique, 1/jour"}],
    elements: ["eau"], tags: ["liberte"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"vagues"},
    quete: {"slot":"anneau","ecole":null,"traits":["eau","protection"]}
  },
  {
    id: "obj-0014", nom: "Anneau du Pas de Côté", rarete: "R", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "2 charges/aube (réaction) : +1d10 à une sauvegarde de Dextérité, avant ou après le jet",
    description: "Un anneau de cuivre torsadé, chaud au doigt quand un danger approche. Au moment où le plafond s'effondre ou la flamme jaillit, il tire sèchement la main de son porteur… et le reste du corps suit.",
    effets: [{"k":"bonus_save","v":"Dextérité, réaction","n":"1d10"}],
    elements: [], tags: ["reflexe"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"spirale"},
    quete: {"slot":"anneau","ecole":null,"traits":[]}
  },
  {
    id: "obj-0015", nom: "Anneau du Berger des Bêtes", rarete: "R", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":4,"recharge":"aube"}, harmonisation: false,
    resume: "4 charges/aube : parler aux bêtes 10 min (1) ; apaiser une bête hostile, Sagesse DD 14 (2) ; les bêtes du coin vous guident vers un lieu (1)",
    description: "Un anneau de corne gravé d'un chien, d'un bœuf et d'un corbeau. Les bergers des hauts plateaux se le transmettent : il délie la langue des bêtes, calme les chiens de garde et fait des renards de bons guides.",
    effets: [{"k":"communication","v":"bêtes, 10 min"},{"k":"controle","v":"apaise une bête, Sagesse DD 14"},{"k":"utilitaire","v":"guidage par les bêtes"}],
    elements: [], tags: ["nature","animaux"], droits: "MCC", visuel: {"teinte":"#d6b98c","motif":"lierre"},
    quete: {"slot":"anneau","ecole":null,"traits":["communication","controle"]}
  },
  {
    id: "obj-0016", nom: "Anneau du Néant Clair", rarete: "L", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3/aube (action bonus) : invisible 10 min avec votre équipement ; une attaque ne vous révèle que jusqu'à la fin du tour",
    description: "Un anneau de verre si pur qu'il semble absent du doigt. Tourné vers l'intérieur, il efface son porteur comme la buée d'une vitre ; seul un coup porté fait réapparaître, un instant, sa silhouette.",
    effets: [{"k":"invisibilite","v":"10 min, 3/aube"}],
    elements: ["air"], tags: ["infiltration"], droits: "MCC", visuel: {"teinte":"#e0f2fe"},
    quete: {"slot":"anneau","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0017", nom: "Anneau du Huis Clos", rarete: "PC", type: "anneau", forme: "anneau",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+2 aux sauvegardes contre la lecture et la fouille de l'esprit ; vous sentez chaque tentative",
    description: "Un anneau de fer noir fermé par une minuscule serrure gravée. Il verrouille l'esprit comme une porte de chêne : les intrus mentaux frappent, et son porteur entend les coups.",
    effets: [{"k":"bonus_save","v":"contre la lecture d'esprit","n":2},{"k":"detection","v":"tentative d'intrusion mentale"}],
    elements: ["psychique"], tags: ["esprit","protection"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"cle"},
    quete: {"slot":"anneau","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0018", nom: "Anneau du Feu de Veillée", rarete: "PC", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Vous et une créature tenue par la main ignorez le froid extrême ; 1/jour : feu de camp sans bois pendant 8 h",
    description: "Un jonc de cuivre rouge toujours tiède. Il garde au chaud son porteur et celui dont il tient la main, et une fois par jour, posé au sol, il fait naître un feu de veillée qui brûle sans bois jusqu'à l'aube.",
    effets: [{"k":"protection","v":"froid extrême (vous + 1 créature)"},{"k":"utilitaire","v":"feu de camp 8 h, 1/jour"}],
    elements: ["feu"], tags: ["voyage"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"flammes"},
    quete: {"slot":"anneau","ecole":null,"traits":["feu","protection"]}
  },
  {
    id: "obj-0019", nom: "Alliance des Cœurs Jumeaux", rarete: "TR", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Liez un allié : chaque soin reçu par l'un rend aussi 3 PV à l'autre (18 m). 1/aube : son prochain coup réussi devient critique",
    description: "Deux anneaux forgés dans le même lingot, dont on n'en trouve plus qu'un. Il cherche encore son jumeau : l'allié choisi sent battre un second cœur à côté du sien.",
    effets: [{"k":"soin","v":"soin partagé","n":3},{"k":"bonus_degats","v":"critique assuré 1/aube"}],
    elements: [], tags: ["lien","allie"], droits: "MCC", visuel: {"teinte":"#f472b6","motif":"fleurs","variante":"double"},
    quete: {"slot":"anneau","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0020", nom: "Anneau des Quatre Souffles", rarete: "L", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d4+2"}, harmonisation: true,
    resume: "Choisissez Feu, Eau, Terre ou Air : résistance à cet élément. 6 charges : soumettre un élémentaire (2), mur (2), nuée élémentaire 8d6 (3)",
    description: "Quatre gemmes minuscules tournent autour de l'anneau, une seule s'allume à l'harmonisation. Les esprits de cet élément reconnaissent alors le porteur comme un maître qu'il vaut mieux ne pas défier.",
    effets: [{"k":"resistance","v":"élément choisi"},{"k":"controle","v":"soumet un élémentaire"},{"k":"protection","v":"mur élémentaire"},{"k":"degats","v":"nuée élémentaire 8d6"}],
    elements: ["feu","eau","terre","air"], tags: ["elementaire"], droits: "MCC", visuel: {"teinte":"#f59e0b"},
    quete: {"slot":"anneau","ecole":null,"traits":["feu","eau","protection","controle"]}
  },
  {
    id: "obj-0021", nom: "Anneau du Génie des Vents", rarete: "L", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "1/aube : appeler un génie des vents allié pendant 1 h (il vole, porte 2 personnes, soulève des tempêtes). S'il meurt, l'anneau s'éteint",
    description: "Un génie des vents dort dans la spirale d'argent de cet anneau, lié par une vieille dette. Il répond à l'appel avec une bourrasque, et sert avec humeur tant que son porteur le traite avec respect.",
    effets: [{"k":"invocation","v":"génie des vents 1 h"},{"k":"deplacement","v":"vol porté, 2 personnes"}],
    elements: ["air"], tags: ["genie"], droits: "MCC", visuel: {"teinte":"#7dd3fc"},
    quete: {"slot":"anneau","ecole":null,"traits":["vol"]}
  },
  {
    id: "obj-0022", nom: "Anneau des Lucioles d'Argent", rarete: "TR", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":7,"recharge":"aube","recup":"1d6"}, harmonisation: "porté de nuit, à ciel ouvert",
    resume: "7 charges : nuée de lumières (0), lucioles qui aveuglent, Con DD 15 (1), 1 à 3 orbes de foudre 3d8 (2), pluie d'étincelles 4d6 radiant, cube 6 m (1-3)",
    description: "Le chaton est vide : il n'y loge qu'une poussière de lumière. Sous les étoiles, elle s'échappe en lucioles, en orbes crépitants, puis retombe en pluie brûlante sur les ennemis.",
    effets: [{"k":"utilitaire","v":"lumières à volonté"},{"k":"controle","v":"aveuglement, Con DD 15"},{"k":"degats","v":"foudre 3d8 par orbe"},{"k":"degats","v":"radiant 4d6, cube 6 m"}],
    elements: ["foudre","radiant"], tags: ["nuit","lumiere"], droits: "MCC", visuel: {"teinte":"#e0f2fe","motif":"etoiles"},
    quete: {"slot":"anneau","ecole":null,"traits":["foudre","lumiere","controle"]}
  },
  {
    id: "obj-0023", nom: "Anneau de la Graine Ailée", rarete: "R", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "En chute : descente lente (15 m/round), aucun dégât, 1 m horizontal par mètre de chute ; 1/jour : bond vertical de 6 m",
    description: "Une samare d'érable prise dans un anneau de bois blond. Son porteur tombe comme tombe une graine : en tournoyant, doucement, en choisissant où se poser. Une fois par jour, elle l'aide à bondir vers le ciel.",
    effets: [{"k":"protection","v":"aucun dégât de chute"},{"k":"deplacement","v":"plané"},{"k":"deplacement","v":"bond vertical, 1/jour","n":6}],
    elements: ["air"], tags: ["chute"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"plumes"},
    quete: {"slot":"anneau","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0024", nom: "Anneau de la Libellule", rarete: "PC", type: "anneau", forme: "anneau",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Courir sur l'eau tant que vous vous déplacez ; si vous finissez votre tour sur l'eau, vous enfoncez",
    description: "Un anneau d'argent fin portant deux ailes translucides. Son porteur file à la surface des rivières comme une libellule… à condition de ne jamais s'arrêter : à l'immobilité, l'eau le reprend.",
    effets: [{"k":"deplacement","v":"course sur l'eau (en mouvement)"}],
    elements: ["eau"], tags: ["exploration"], droits: "MCC", visuel: {"teinte":"#5eead4","motif":"vagues"},
    quete: {"slot":"anneau","ecole":null,"traits":["eau","vitesse"]}
  },
  {
    id: "obj-0025", nom: "Anneau de la Loutre Grise", rarete: "PC", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Nage 9 m ; 1/jour : respirer sous l'eau 10 min",
    description: "Un jonc d'étain mat gravé d'une loutre qui se mord la queue. Son porteur glisse dans l'eau avec l'aisance d'une bête de rivière, et une fois par jour il peut y respirer le temps de trouver ce qu'il cherche. Les pêcheurs de perles d'Ashnard le lèguent à l'aîné, avec la promesse de ne jamais plonger seul.",
    effets: [{"k":"deplacement","v":"nage","n":9},{"k":"utilitaire","v":"respiration aquatique 10 min, 1/jour"}],
    elements: ["eau"], tags: ["eau","exploration"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"vagues"},
    quete: {"slot":"anneau","ecole":null,"traits":["eau","nage"]}
  },
  {
    id: "obj-0026", nom: "Anneau du Rempart Discret", rarete: "R", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+1 CA ; 1/jour (réaction) : +3 CA contre une attaque qui vous touche",
    description: "Une simple bague de fer gris. Elle pousse l'air autour de son porteur comme un bouclier invisible, et quand un coup mortel arrive, elle se raidit d'un coup sec pour le dévier.",
    effets: [{"k":"bonus_ca","n":1},{"k":"protection","v":"+3 CA en réaction, 1/jour"}],
    elements: ["force"], tags: ["defense"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"rouages"},
    quete: {"slot":"anneau","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0027", nom: "Anneau de l'Œil de Verre", rarete: "R", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "2 charges/aube : 1 min, voir à travers 1 m de pierre ou de bois (pas le métal) jusqu'à 6 m",
    description: "Une perle de verre laiteux montée sur un anneau d'étain. Tournée vers l'intérieur, elle rend les murs aussi fins qu'un voile de lin, mais le métal reste opaque : les coffres-forts d'Ashnard sont doublés de plomb depuis qu'il circule.",
    effets: [{"k":"vision","v":"à travers 1 m de pierre ou de bois","n":6}],
    elements: [], tags: ["espionnage"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"yeux"},
    quete: {"slot":"anneau","ecole":null,"traits":[]}
  },
  {
    id: "obj-0028", nom: "Anneau de la Sève Vive", rarete: "TR", type: "anneau", forme: "anneau",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Tant que vous avez au moins 1 PV : récupérez 2d4 PV par heure de marche ou de repos ; un membre perdu repousse en une semaine",
    description: "Un anneau de bois vert qui ne sèche jamais, où pousse parfois une feuille. Sa sève coule dans le sang du porteur : les plaies se ferment lentement, comme l'écorce se referme sur une entaille.",
    effets: [{"k":"soin","v":"régénération par heure, 2d4"},{"k":"soin","v":"membre perdu, 7 jours"}],
    elements: ["terre"], tags: ["regeneration","nature"], droits: "MCC", visuel: {"teinte":"#4ade80","motif":"lierre","variante":"torsade"},
    quete: {"slot":"anneau","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0029", nom: "Anneau du Reflet Rebelle", rarete: "L", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "+2 aux sauvegardes contre les sorts. 2/aube (réaction) : renvoyer à son lanceur un sort qui ne vise que vous",
    description: "Le chaton de cet anneau est un minuscule miroir convexe. Les sorts qui visent son porteur s'y voient eux-mêmes, hésitent, et repartent parfois d'où ils viennent.",
    effets: [{"k":"bonus_save","v":"contre les sorts","n":2},{"k":"protection","v":"renvoie un sort"}],
    elements: ["force"], tags: ["anti-magie"], droits: "MCC", visuel: {"teinte":"#c4b5fd"},
    quete: {"slot":"anneau","ecole":null,"traits":["protection","anti_magie"]}
  },
  {
    id: "obj-0030", nom: "Anneau des Quatre Saisons", rarete: "R", type: "anneau", forme: "anneau",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "À l'aube, choisissez : résistance au feu (été), au froid (hiver), à la foudre (printemps) ou à l'acide (automne)",
    description: "Quatre pierres minuscules, rouge, blanche, verte et ambre, cerclent cet anneau. Chaque matin, son porteur tourne la saison de son choix vers le haut, et l'anneau le protège des colères de celle-ci.",
    effets: [{"k":"resistance","v":"feu, froid, foudre ou acide (choix à l'aube)"}],
    elements: ["feu","froid","foudre","acide"], tags: ["saisons"], droits: "MCC", visuel: {"teinte":"#f472b6","motif":"fleurs"},
    quete: {"slot":"anneau","ecole":null,"traits":["feu","froid","foudre","protection"]}
  },
  {
    id: "obj-0031", nom: "Anneau de Rouille-Sève", rarete: "R", type: "anneau", forme: "anneau",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Résistance au poison ; insensible aux poisons ingérés ; +2 Médecine pour identifier un poison",
    description: "Un anneau d'écorce rouge durcie, taillé dans l'arbre à rouille des marais. Sa sève amère imprègne la peau : les poisons avalés passent sans effet, et son porteur reconnaît d'instinct ce qui a été versé dans une coupe.",
    effets: [{"k":"resistance","v":"poison"},{"k":"immunite","v":"poisons ingérés"},{"k":"bonus","v":"Médecine (poisons)","n":2}],
    elements: ["poison"], tags: ["marais"], droits: "MCC", visuel: {"teinte":"#ea580c","motif":"gouttes"},
    quete: {"slot":"anneau","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0032", nom: "Anneau du Labyrinthe Plié", rarete: "C", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: false,
    resume: "2/jour : +1d4 à un test pour résoudre une énigme ou comprendre un mécanisme",
    description: "Son jonc est gravé d'un dédale si fin qu'on s'y perd du regard. Face à une serrure à combinaison, une énigme gravée ou un mécanisme inconnu, il tiédit et guide l'esprit vers la bonne piste, deux fois par jour.",
    effets: [{"k":"bonus","v":"énigmes et mécanismes","n":"1d4"}],
    elements: [], tags: ["enigme","exploration"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"spirale"},
    quete: {"slot":"anneau","ecole":null,"traits":[]}
  },
  {
    id: "obj-0033", nom: "Anneau du Grillon", rarete: "PC", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Sauts en longueur et en hauteur ×2 ; 1/jour : bond de 9 m sans élan",
    description: "Gravé d'un grillon aux pattes repliées, il rend les jambes vives et légères. Une fois par jour, son porteur peut s'arracher du sol d'un seul bond prodigieux, sans même prendre d'élan.",
    effets: [{"k":"deplacement","v":"saut ×2"},{"k":"deplacement","v":"bond 1/jour","n":9}],
    elements: [], tags: ["agilite"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"etoiles"},
    quete: {"slot":"anneau","ecole":null,"traits":[]}
  },
  {
    id: "obj-0034", nom: "Anneau Reliquaire", rarete: "R", type: "anneau", forme: "anneau",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Garde un seul sort de niveau 3 ou moins lancé dedans par quelqu'un d'autre ; le porteur le relâche quand il veut (une fois, puis vide)",
    description: "Un anneau creux comme une boîte à reliques, fermé par une minuscule porte d'or. Un mage peut y enfermer un de ses sorts ; le porteur le libère plus tard, d'un mot, avec la force de celui qui l'a confié.",
    effets: [{"k":"stockage","v":"un sort de niveau 3 ou moins"},{"k":"sort","v":"sort confié"}],
    elements: ["force"], tags: ["magie"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"etoiles"},
    quete: {"slot":"anneau","ecole":null,"traits":[]}
  },
  {
    id: "obj-0035", nom: "Anneau des Mains Lointaines", rarete: "TR", type: "anneau", forme: "anneau",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "À volonté (concentration) : déplacer par la pensée un objet libre de 150 kg max à 18 m, 9 m par tour ; pas une créature ni un objet tenu",
    description: "Le porteur sent deux mains invisibles prolonger les siennes. Elles soulèvent un coffre, tirent un levier hors de portée ou referment une porte, mais n'osent jamais toucher un être vivant.",
    effets: [{"k":"utilitaire","v":"déplacer un objet de 150 kg","n":18}],
    elements: ["force"], tags: ["esprit"], droits: "MCC", visuel: {"teinte":"#93c5fd","motif":"spirale","variante":"chevaliere"},
    quete: {"slot":"anneau","ecole":null,"traits":[]}
  },
  {
    id: "obj-0036", nom: "Anneau des Trois Vœux", rarete: "L", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":3,"recharge":"jamais"}, harmonisation: false,
    resume: "3 charges, sans recharge : formuler un vœu (le MJ l'exauce, au plus près des mots). Après le dernier, l'anneau devient de cuivre",
    description: "Trois pierres de couleur, et chacune contient un vœu. Les sages d'Ashnard conseillent d'en écrire les mots à l'avance : l'anneau exauce exactement ce qu'on dit, pas ce qu'on pense.",
    effets: [{"k":"sort","v":"vœu, 3 fois"}],
    elements: [], tags: ["voeu"], droits: "MCC", visuel: {"teinte":"#facc15"},
    quete: {"slot":"anneau","ecole":null,"traits":[]}
  },
  {
    id: "obj-0037", nom: "Anneau du Bouc des Cimes", rarete: "R", type: "anneau", forme: "anneau",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges/aube : poussée à 18 m, 1d8 force et recul 1,5 m par charge (Force DD 14 annule le recul) ; ou +3 par charge pour enfoncer une porte",
    description: "Deux cornes recourbées enlacent cet anneau de fer noir. Celui qui serre le poing sent la charge d'un bouc de montagne lui traverser le bras, et quelque chose d'invisible percute ce qu'il désigne.",
    effets: [{"k":"degats","v":"force, par charge","n":"1d8"},{"k":"controle","v":"recul 1,5 m par charge, Force DD 14"}],
    elements: ["force"], tags: ["montagne"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"spirale"},
    quete: {"slot":"anneau","ecole":null,"traits":["controle","force_brute"]}
  },
  {
    id: "obj-0038", nom: "Croc d'Ambre du Wyrm Soleil", rarete: "L", type: "arme", forme: "croc",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Arme de jet +2 qui revient en main : +2d6 radiant à 18 m. 1/aube : un rayon d'ambre réduit en poussière un objet ou une créature à 0 PV",
    description: "Une dent de dragon d'ambre doré, montée sur un manche court. Lancée, elle file comme un rayon ; une fois par jour, elle peut changer en poussière ce qui se trouve sur son chemin.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"degats","v":"radiant 2d6","n":18},{"k":"degats","v":"désagrège à 0 PV"}],
    elements: ["radiant"], tags: ["dragon"], droits: "MCC", visuel: {"teinte":"#f59e0b"},
    quete: {"slot":"amulette","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0039", nom: "Arbalète du Fil d'Étoiles", rarete: "R", type: "arme", forme: "arc",
    usage: "charges", charges: {"max":3,"recharge":"lune"}, harmonisation: true,
    resume: "Toute cible touchée brille 1 round (plus d'invisibilité) ; 3 charges par lune : carreau d'étoile, +2d6 radiants",
    description: "Une arbalète de bois sombre dont la corde est filée avec la lumière des étoiles. Ses carreaux laissent une traînée argentée et allument leur cible comme une lanterne ; trois fois par cycle de lune, un carreau devient étoile filante.",
    effets: [{"k":"detection","v":"la cible touchée brille, plus d'invisibilité"},{"k":"degats","v":"radiant, 3 par lune","n":"2d6"}],
    elements: ["radiant"], tags: ["etoiles","distance"], droits: "MCC", visuel: {"teinte":"#c4b5fd","motif":"etoiles","variante":"arbalete"},
    quete: {"slot":"deux_mains","ecole":null,"traits":["lumiere","detection"]}
  },
  {
    id: "obj-0040", nom: "Arc des Écailles Vives", rarete: "R", type: "arme", forme: "arc",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "À l'aube, choisissez feu, froid, foudre, acide ou poison : vos flèches infligent +1d4 de ce type ; 1/jour, après un tir : bond plané de 6 m",
    description: "Les branches de cet arc sont couvertes d'écailles qui changent de couleur au lever du soleil. Le matin venu, l'archer choisit la teinte, et ses flèches mordent comme le souffle du dragon correspondant.",
    effets: [{"k":"degats","v":"élément choisi à l'aube","n":"1d4"},{"k":"deplacement","v":"bond plané après un tir, 1/jour","n":6}],
    elements: ["feu","froid","foudre","acide","poison"], tags: ["dragon","distance"], droits: "MCC", visuel: {"teinte":"#f87171","motif":"flammes"},
    quete: {"slot":"deux_mains","ecole":null,"traits":["feu","froid","foudre"]}
  },
  {
    id: "obj-0041", nom: "Arc du Chant Lointain", rarete: "TR", type: "arme", forme: "arc",
    usage: "permanent", charges: null, harmonisation: "barde ou maître du chant",
    resume: "Arc +2. La corde vibre comme une harpe : +1d6 tonnerre par flèche ; 1/aube, un tir assourdit et charme la cible 1 min (Sag DD 15)",
    description: "Sa corde est faite d'un boyau de harpe, son bois d'un pupitre de chantre. Chaque flèche part avec une note, et la dernière d'un combat résonne si fort qu'elle cloue l'ennemi sur place.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"degats","v":"tonnerre 1d6"},{"k":"controle","v":"charme et assourdi, Sag DD 15"}],
    elements: ["tonnerre"], tags: ["musique"], droits: "MCC", visuel: {"teinte":"#c084fc","motif":"notes"},
    quete: {"slot":"deux_mains","ecole":null,"traits":["foudre","controle"]}
  },
  {
    id: "obj-0042", nom: "Arc de la Proie Jurée", rarete: "TR", type: "arme", forme: "arc",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Désignez une proie jusqu'à sa mort (ou 5 jours) : +2d8 perforant et avantage contre elle, portée doublée ; -2 aux attaques contre les autres",
    description: "Ferlan le chasseur de primes ne quittait jamais une piste. Son arc a gardé cette obsession : une fois la proie nommée, il ne voit plus qu'elle, quitte à rater tout le reste.",
    effets: [{"k":"degats","v":"perforant 2d8 contre la proie"},{"k":"bonus_attaque","v":"avantage contre la proie"},{"k":"malediction","v":"-2 contre les autres cibles"}],
    elements: [], tags: ["traque","serment"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"yeux"},
    quete: {"slot":"deux_mains","ecole":null,"traits":[]}
  },
  {
    id: "obj-0043", nom: "Arc de la Mèche Rousse", rarete: "R", type: "arme", forme: "arc",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges/aube : flèche-brûlot, +1d8 feu, et le sol prend feu dans un rayon de 1,5 m pendant 1 round (1d4 feu à qui y entre)",
    description: "Une corde enduite de résine, un bois noirci par les flammes. L'archer frotte la pointe sur le dos de l'arc : elle s'allume, et là où elle tombe les herbes s'embrasent un court instant.",
    effets: [{"k":"degats","v":"feu","n":"1d8"},{"k":"degats","v":"zone enflammée 1 round","n":"1d4"}],
    elements: ["feu"], tags: ["distance"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"flammes"},
    quete: {"slot":"deux_mains","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0044", nom: "Arc du Foyer Retrouvé", rarete: "L", type: "arme", forme: "arc",
    usage: "charges", charges: {"max":8,"recharge":"aube","recup":"1d6+2"}, harmonisation: true,
    resume: "Arc +3. 8 charges : une flèche guérit au lieu de blesser, 3d8 PV (1) ; flèche de feu de camp, zone 6 m, soins 2d8 aux alliés (3)",
    description: "Taillé dans la poutre maîtresse d'une maison où l'on revenait toujours. Ses flèches portent la chaleur d'un foyer : elles soignent ceux qu'elles touchent, comme un repas chaud après la tempête.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"soin","v":"flèche soignante 3d8"},{"k":"soin","v":"alliés 2d8, zone 6 m"}],
    elements: ["feu","radiant"], tags: ["soin"], droits: "MCC", visuel: {"teinte":"#fb923c"},
    quete: {"slot":"deux_mains","ecole":null,"traits":["feu","lumiere","soin"]}
  },
  {
    id: "obj-0045", nom: "Arc du Croissant Pâle", rarete: "R", type: "arme", forme: "arc",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+1 attaque et dégâts ; la nuit, portée longue doublée ; 1/jour : flèche-lune, avantage aux attaques contre la cible jusqu'à votre prochain tour",
    description: "Un arc d'if blanchi, courbé comme une lune de deux jours. Il tire plus loin sous le ciel nocturne, et une fois par nuit sa flèche marque la proie d'un halo argenté que tous les chasseurs voient.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"detection","v":"marque la cible, avantage aux attaques, 1/jour"}],
    elements: ["radiant"], tags: ["lune","distance"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"lune"},
    quete: {"slot":"deux_mains","ecole":null,"traits":["lumiere","detection"]}
  },
  {
    id: "obj-0046", nom: "Almanach des Conjonctions", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "2 charges/aube (réaction) : un d20 visible, pas encore lancé, donne 10 ; 1/jour : présage des astres (favorable, défavorable, incertain)",
    description: "Les astrologues d'Ashnard notent dans ce grand registre les conjonctions des sept lunes. Celui qui a su le lire peut figer le destin d'un jet au milieu exact de sa course, ni chance ni malchance.",
    effets: [{"k":"controle","v":"un d20 devient 10, 2/aube"},{"k":"detection","v":"présage oui/non, 1/jour"}],
    elements: [], tags: ["savoir","destin"], droits: "MCC", visuel: {"teinte":"#818cf8","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":["detection","controle"]}
  },
  {
    id: "obj-0047", nom: "Lame de Compagnon (+1)", rarete: "PC", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 attaque ; si on vous la vole, vous sentez sa direction",
    description: "Chaque soldat d'Ashnard reçoit un jour une arme qui l'a choisi. Celle-ci frappe juste et reste fidèle : si une main étrangère s'en empare, son vrai propriétaire sent d'instinct de quel côté elle s'éloigne.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"detection","v":"direction de l'arme volée"}],
    elements: [], tags: ["fidele","serie-forge"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"cle"},
    quete: {"slot":"main","ecole":null,"traits":["detection"],"stats":{"atq":1}}
  },
  {
    id: "obj-0048", nom: "Hache Brise-Barrière", rarete: "TR", type: "arme", forme: "hache",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Hache +2. Un coup brise net toute paroi, cage ou bouclier fait de pure magie de force ; +2d6 contre les créatures invoquées",
    description: "Une hache sans ornement, au tranchant gris mat. Les sorciers la détestent : les murs invisibles volent en éclats sous son fer, et les êtres appelés par magie reculent devant elle.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"utilitaire","v":"brise les barrières de force"},{"k":"degats","v":"contre les invoqués 2d6"}],
    elements: ["force"], tags: ["anti-magie"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"eclairs"},
    quete: {"slot":"main","ecole":null,"traits":["force_brute","anti_magie"]}
  },
  {
    id: "obj-0049", nom: "Lame du Héraut Couronné", rarete: "TR", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":4,"recharge":"aube"}, harmonisation: true,
    resume: "Épée +1. Avantage en Persuasion et Intimidation. 4 charges : apaiser une foule (1), ordre d'un mot (1), parole entendue à 1 km (1), exiger la vérité (2)",
    description: "L'épée cérémonielle des hérauts d'Ashnard, qu'on ne tire que pour proclamer. Elle tranche moins bien qu'elle ne parle : sa simple vue fait taire une salle et plier les plus fiers.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"bonus","v":"Persuasion, Intimidation"},{"k":"controle","v":"ordre d'un mot"},{"k":"communication","v":"voix portée 1 km"}],
    elements: [], tags: ["noblesse","commandement"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"rayons"},
    quete: {"slot":"main","ecole":null,"traits":["communication","controle"]}
  },
  {
    id: "obj-0050", nom: "Lame des Mauvais Jours", rarete: "R", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Sur un coup critique, la cible saigne : 1d6 tranchants au début de ses 2 prochains tours",
    description: "Une épée courte à la lame dentelée, forgée par un coutelier rancunier. Elle n'est pas plus précise qu'une autre, mais quand elle trouve la faille, la blessure refuse de se fermer.",
    effets: [{"k":"degats","v":"saignement 2 tours sur critique","n":"1d6"}],
    elements: [], tags: ["saignement"], droits: "MCC", visuel: {"teinte":"#dc2626","motif":"gouttes"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0051", nom: "Arme du Veilleur d'Aube", rarete: "PC", type: "arme", forme: "lance",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+1 initiative ; vibre si une créature hostile invisible se trouve à 6 m",
    description: "Une lance de sentinelle dont la hampe est ceinte d'un anneau de cristal. Le cristal frémit quand un ennemi invisible approche, et son porteur est toujours le premier à lever son arme.",
    effets: [{"k":"bonus","v":"initiative","n":1},{"k":"detection","v":"hostile invisible à 6 m"}],
    elements: [], tags: ["veille"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"yeux"},
    quete: {"slot":"main","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0052", nom: "Brigandine d'Apprenti (+0)", rarete: "C", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 CA contre la première attaque de chaque combat",
    description: "Le premier travail sérieux de tout apprenti des forges d'Ashnard, rivet par rivet, sous l'œil d'un maître. La magie qui y dort est timide : elle ne se réveille qu'au premier coup porté, pour le dévier un peu, puis se rendort.",
    effets: [{"k":"bonus_ca","v":"contre la 1re attaque du combat","n":1}],
    elements: [], tags: ["forge","serie-forge"], droits: "MCC", visuel: {"teinte":"#a1a1aa","motif":"etoiles","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":[],"stats":{"def":0}}
  },
  {
    id: "obj-0053", nom: "Cuirasse de Fer-Météore", rarete: "PC", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Les coups critiques contre vous infligent 1d6 dégâts de moins ; ne rouille jamais",
    description: "Forgée dans le fer d'une étoile tombée sur les collines d'Ashnard, sombre et piquetée d'éclats. Les coups qui devraient la percer glissent au dernier moment, et ni l'eau ni le sel ne la ternissent.",
    effets: [{"k":"protection","v":"critiques −1d6"},{"k":"utilitaire","v":"inoxydable"}],
    elements: [], tags: ["forge","meteore"], droits: "MCC", visuel: {"teinte":"#64748b","motif":"etoiles","variante":"ecailles"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0054", nom: "Cuirasse du Silence Arcanique", rarete: "TR", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "+1 CA. 2/aube : réaction pour réussir d'office une sauvegarde contre un sort ; ou dépenser les 2 pour éteindre toute magie à 3 m pendant 1 min",
    description: "Une cuirasse noire gravée de runes effacées à la lime. La magie glisse sur elle comme la pluie sur l'ardoise, et, au besoin, elle étouffe tous les sorts autour de son porteur.",
    effets: [{"k":"bonus_ca","n":1},{"k":"protection","v":"sauvegarde réussie contre un sort"},{"k":"controle","v":"zone sans magie 3 m, 1 min"}],
    elements: ["force"], tags: ["anti-magie"], droits: "MCC", visuel: {"teinte":"#64748b","motif":"rouages","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["protection","controle","anti_magie"]}
  },
  {
    id: "obj-0055", nom: "Cotte des Plumes d'Ardoise", rarete: "C", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : chute ralentie (aucun dégât de chute jusqu'à 18 m)",
    description: "Des écailles d'ardoise taillées fin comme des plumes, cousues sur un cuir souple. Quand le sol se dérobe, elles s'écartent et freinent la chute comme une aile qui s'ouvre : le porteur se pose en douceur.",
    effets: [{"k":"deplacement","v":"chute ralentie 18 m"}],
    elements: ["air"], tags: ["exploration"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"plumes","variante":"ecailles"},
    quete: {"slot":"armure","ecole":null,"traits":[]}
  },
  {
    id: "obj-0056", nom: "Carapace du Grand Wyrm", rarete: "TR", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+2 CA (écailles). Résistance à l'élément du wyrm d'origine (table) ; 1/aube : souffle de cet élément, cône 9 m, 6d6 (Dex DD 15)",
    description: "Taillée dans la mue d'un wyrm ancien, elle garde la chaleur ou le froid de la bête. Son porteur ne craint plus le souffle des dragons, et peut, une fois par jour, rendre la pareille.",
    effets: [{"k":"bonus_ca","n":2},{"k":"resistance","v":"élément du wyrm"},{"k":"degats","v":"souffle 6d6, cône 9 m"}],
    elements: ["feu","froid"], tags: ["dragon"], droits: "MCC", visuel: {"teinte":"#dc2626","motif":"flammes","variante":"ecailles"},
    quete: {"slot":"armure","ecole":null,"traits":["feu","froid","protection"]}
  },
  {
    id: "obj-0057", nom: "Plates de l'Inébranlable", rarete: "L", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+3 CA (lourde). Résistance aux armes non magiques. 1/aube : immunité à toutes les armes non magiques pendant 10 min",
    description: "Une armure grise sans éclat, cabossée de mille coups qui n'ont jamais percé. Les lames ordinaires y laissent à peine une rayure, et parfois, rien du tout.",
    effets: [{"k":"bonus_ca","n":3},{"k":"resistance","v":"armes non magiques"},{"k":"immunite","v":"armes non magiques, 10 min"}],
    elements: ["terre"], tags: ["protection"], droits: "MCC", visuel: {"teinte":"#9ca3af"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0058", nom: "Brigandine du Comédien", rarete: "R", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 CA ; aucun bruit (pas de désavantage en Discrétion) ; action bonus : change de couleur pour se fondre dans le décor (+2 Discrétion à l'arrêt)",
    description: "Cousue par une troupe de comédiens ambulants qui jouaient parfois les voleurs pour de vrai. Ses clous sont gainés de feutre, et son cuir prend en un instant la teinte du mur, du feuillage ou du rideau de scène.",
    effets: [{"k":"bonus_ca","n":1},{"k":"bonus","v":"Discrétion à l'arrêt","n":2}],
    elements: [], tags: ["discretion","theatre"], droits: "MCC", visuel: {"teinte":"#a16207","motif":"cartes"},
    quete: {"slot":"armure","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0059", nom: "Cuirasse du Jumeau Perdu", rarete: "R", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+1 CA ; 1/jour : un double spectral à 6 m attaque à votre place 1 round ; maudite : murmures, désavantage à la Perception auditive",
    description: "On raconte qu'un chevalier fit forger cette cuirasse pour son frère jumeau, mort avant d'avoir pu la porter. Le frère est toujours là, dedans : il se détache pour frapper, puis revient chuchoter des reproches que personne d'autre n'entend.",
    effets: [{"k":"bonus_ca","n":1},{"k":"invocation","v":"double spectral 1 round, 1/jour"},{"k":"malediction","v":"désavantage Perception auditive"}],
    elements: ["necrotique"], tags: ["maudit","spectre"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"fumee"},
    quete: {"slot":"armure","ecole":null,"traits":[]}
  },
  {
    id: "obj-0060", nom: "Gilet de Corne-de-Brume", rarete: "PC", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Vous flottez toujours (impossible de couler malgré vous) ; nage 6 m",
    description: "Une armure légère de cuir huilé dont les doublures retiennent des bulles d'air enchantées. Les marins d'Ashnard ne s'y noient jamais : même assommés, ils remontent et flottent comme des bouchons.",
    effets: [{"k":"protection","v":"ne peut pas couler"},{"k":"deplacement","v":"nage","n":6}],
    elements: ["eau"], tags: ["marin"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"vagues","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["eau","nage","protection"]}
  },
  {
    id: "obj-0061", nom: "Mailles de Plume-d'Argent", rarete: "PC", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Pèse un quart d'une cotte ordinaire ; se plie dans une bourse",
    description: "Un métal pâle, presque blanc, tissé si fin qu'il coule entre les doigts comme de l'eau. La cotte pèse à peine et se replie dans une bourse de ceinture, au grand bonheur des voyageurs.",
    effets: [{"k":"utilitaire","v":"poids ÷4, pliable"}],
    elements: [], tags: ["voyage","leger"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"plumes","variante":"mailles"},
    quete: {"slot":"armure","ecole":null,"traits":[]}
  },
  {
    id: "obj-0062", nom: "Haubert du Veilleur Infatigable", rarete: "TR", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+1 CA. Vos PV max augmentent de 2 par niveau. 1/aube : vous et 6 alliés gagnez avantage contre la peur et 2d6 PV temporaires",
    description: "Les veilleurs des remparts dormaient debout dans ces mailles sans jamais faiblir. Le haubert donne au corps une endurance de pierre, et son éclat redonne courage à ceux qui tiennent la ligne.",
    effets: [{"k":"bonus_ca","n":1},{"k":"protection","v":"PV max +2 par niveau"},{"k":"protection","v":"PV temporaires 2d6, 7 créatures"}],
    elements: [], tags: ["endurance"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"rayons","variante":"mailles"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0063", nom: "Harnois des Éléments Domptés", rarete: "R", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Résistance au type de dégâts gravé à la forge (au choix du MJ) ; 1/jour (réaction) : immunité à ce type jusqu'au début de votre prochain tour",
    description: "Les forgerons de Skaldheim gravent sur le plastron le glyphe d'un seul élément. Le harnois ne craint plus guère ce fléau-là, et au pire moment il peut s'en rendre totalement imperméable le temps d'un souffle.",
    effets: [{"k":"resistance","v":"type gravé"},{"k":"immunite","v":"type gravé, 1 round, 1/jour"}],
    elements: [], tags: ["forge"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"rouages"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0064", nom: "Plastron de Mousse-Grise", rarete: "C", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour (réaction, touché au corps à corps) : l'attaquant perd 3 m de déplacement jusqu'à son prochain tour",
    description: "Un lichen gris et collant a pris racine dans les jointures de ce plastron et refuse d'en partir. Frappé de près, il lâche une poussière poisseuse qui colle aux bottes de l'agresseur et le ralentit.",
    effets: [{"k":"controle","v":"vitesse −3 m de l'attaquant"}],
    elements: ["terre"], tags: ["nature","champignon"], droits: "MCC", visuel: {"teinte":"#a3a35a","motif":"champignons","variante":"mailles"},
    quete: {"slot":"armure","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0065", nom: "Cotte du Marché de Dupes", rarete: "R", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Résistance aux dégâts tranchants et perforants ; maudite : les attaques contre vous sont critiques sur 19 ou 20, et vous ne pouvez plus l'ôter",
    description: "Un marchand jurait que cette cotte arrêtait toutes les lames. Il ne mentait pas tout à fait : épées et flèches ricochent… mais celui qui la porte ne peut plus la quitter, et les coups bien placés la traversent comme du papier.",
    effets: [{"k":"resistance","v":"tranchant et perforant"},{"k":"malediction","v":"critiques contre vous sur 19-20, impossible à retirer"}],
    elements: [], tags: ["maudit"], droits: "MCC", visuel: {"teinte":"#78716c","motif":"crane"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0066", nom: "Carcan de la Gueule Rouge", rarete: "TR", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+2 CA (lourde). Poings armés de griffes : 1d10 tranchant magique. Maudite : impossible à ôter, et désavantage aux sauvegardes contre les fiélons",
    description: "Une armure rouge sombre aux gantelets crochus, chaude comme une bête endormie. Elle offre une force terrible, puis se referme sur son porteur et murmure dans une langue de cendres.",
    effets: [{"k":"bonus_ca","n":2},{"k":"degats","v":"griffes 1d10 tranchant"},{"k":"malediction","v":"ne s'enlève plus, désavantage contre les fiélons"}],
    elements: ["feu"], tags: ["maudit","fielon"], droits: "MCC", visuel: {"teinte":"#b91c1c","motif":"crane"},
    quete: {"slot":"armure","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0067", nom: "Haubert du Veilleur des Tombes", rarete: "C", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : sentir les morts-vivants à 18 m pendant 1 min ; +1 aux tests pour les identifier",
    description: "Porté par les gardiens des cimetières d'Ashnard, il garde le froid des nuits de veille. Ses mailles frissonnent quand une chose morte remue à proximité, et une fois par jour son porteur peut suivre ce frisson jusqu'à sa source.",
    effets: [{"k":"detection","v":"morts-vivants à 18 m, 1 min"},{"k":"bonus","v":"identifier les morts-vivants","n":1}],
    elements: ["necrotique"], tags: ["veilleur"], droits: "MCC", visuel: {"teinte":"#9ca3af","motif":"crane","variante":"mailles"},
    quete: {"slot":"armure","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0068", nom: "Armure des Bourrasques", rarete: "R", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+2 Acrobaties ; ignore les effets du vent fort ; 1/jour : rafale, les créatures à 3 m sont repoussées de 3 m (Force DD 13)",
    description: "Une armure légère aux plaques ajourées où siffle le vent. Elle rend son porteur souple comme un roseau, et quand il frappe du talon, elle relâche d'un coup tout l'air accumulé.",
    effets: [{"k":"bonus","v":"Acrobaties","n":2},{"k":"controle","v":"rafale, recul 3 m, Force DD 13, 1/jour"}],
    elements: ["air"], tags: ["vent"], droits: "MCC", visuel: {"teinte":"#a5f3fc","motif":"plumes"},
    quete: {"slot":"armure","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0069", nom: "Maille du Bois-Rêvant", rarete: "R", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: false,
    resume: "Immunité au sommeil magique ; 2 charges/aube : une créature à 9 m oublie vous avoir vu pendant 1 min (Sagesse DD 14)",
    description: "Ses anneaux sont tressés de fils d'argent et de brins de chèvrefeuille qui ne fanent jamais. Venue du Bois-Rêvant, elle tient son porteur éveillé quand tout s'endort, et efface son visage de la mémoire des curieux.",
    effets: [{"k":"immunite","v":"sommeil magique"},{"k":"controle","v":"oubli 1 min, Sagesse DD 14"}],
    elements: ["psychique"], tags: ["feerie"], droits: "MCC", visuel: {"teinte":"#86efac","motif":"fleurs"},
    quete: {"slot":"armure","ecole":null,"traits":["protection","controle"]}
  },
  {
    id: "obj-0070", nom: "Maille de Crépuscule", rarete: "R", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: false,
    resume: "+2 Discrétion dans la pénombre ; 2 charges/aube : devenir ombre et glisser de 6 m sans provoquer d'attaque d'opportunité",
    description: "Forgée à l'heure où le soleil touche l'horizon, cette maille noire boit la lumière. Dans la pénombre, son porteur devient une ombre parmi les ombres, et peut couler entre ses ennemis sans qu'ils puissent le saisir.",
    effets: [{"k":"bonus","v":"Discrétion (pénombre)","n":2},{"k":"deplacement","v":"glissement d'ombre sans attaque d'opportunité","n":6}],
    elements: ["ombre"], tags: ["discretion"], droits: "MCC", visuel: {"teinte":"#64748b","motif":"lune"},
    quete: {"slot":"armure","ecole":null,"traits":["ombre","discretion"]}
  },
  {
    id: "obj-0071", nom: "Écailles de Braise Morte", rarete: "C", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Reflets de cendre rougeoyante ; protège du froid modéré",
    description: "Ses écailles semblent couver un feu éteint depuis longtemps, avec des reflets de braise qui vont et viennent. Elles diffusent une chaleur douce : leur porteur ne souffre pas des nuits froides ni du gel ordinaire.",
    effets: [{"k":"protection","v":"froid modéré"}],
    elements: ["feu"], tags: ["cosmetique"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"flammes","variante":"ecailles"},
    quete: {"slot":"armure","ecole":null,"traits":["feu","protection"]}
  },
  {
    id: "obj-0072", nom: "Cotte du Rouage Éternel", rarete: "TR", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "+1 CA. 3 charges : remplacer votre jet d'un d20 par 12 avant de lancer (1) ; jamais surpris tant qu'il reste une charge",
    description: "Forgée par la confrérie du Rouage Éternel, elle bat comme une horloge contre la poitrine. Elle refuse le hasard : au moment décisif, elle remet le destin à une valeur sûre.",
    effets: [{"k":"bonus_ca","n":1},{"k":"utilitaire","v":"d20 remplacé par 12"},{"k":"protection","v":"jamais surpris"}],
    elements: [], tags: ["ordre","mecanique"], droits: "MCC", visuel: {"teinte":"#d97706","motif":"rouages","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0073", nom: "Corselet à Lacets Dociles", rarete: "C", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "S'enfile en 1 min, les lacets se nouent seuls",
    description: "Il suffit de l'endosser : ses lacets de cuir trouvent seuls leurs œillets et se serrent juste comme il faut. Les éclaireurs le préfèrent à tout autre quand l'alarme sonne au milieu de la nuit.",
    effets: [{"k":"utilitaire","v":"enfiler en 1 minute"}],
    elements: [], tags: ["pratique"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"spirale","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":[]}
  },
  {
    id: "obj-0074", nom: "Mailles du Héraut", rarete: "C", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "À volonté : affiche les couleurs et le blason de votre choix",
    description: "Les hérauts d'Ashnard ne changent pas d'armure, ils changent de bannière. Sur un mot, ces mailles prennent les couleurs et le blason voulus, qu'on reconnaît de loin sur un champ de bataille.",
    effets: [{"k":"utilitaire","v":"blason et couleurs au choix"}],
    elements: [], tags: ["cosmetique","heraldique"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"etoiles","variante":"mailles"},
    quete: {"slot":"armure","ecole":null,"traits":[]}
  },
  {
    id: "obj-0075", nom: "Atlas des Routes Pliées", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "3 charges/aube : action bonus, échanger sa place avec un allié visible à 9 m (1) ; ouvrir 1 round un passage vers un lieu déjà visité à 1,5 km (3)",
    description: "Les cartes de cet atlas se plient d'elles-mêmes, rapprochant deux points jusqu'à ce qu'ils se touchent. Son lecteur peut changer de place avec un compagnon, ou plier une page entière pour enjamber une lieue d'un seul pas.",
    effets: [{"k":"deplacement","v":"échange de place, 9 m"},{"k":"deplacement","v":"passage 1,5 km vers un lieu connu"}],
    elements: ["force"], tags: ["voyage","savoir"], droits: "MCC", visuel: {"teinte":"#2dd4bf","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0076", nom: "Baguette du Ciel Fendu", rarete: "R", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d4+2"}, harmonisation: "lanceur de sorts",
    resume: "6 charges : un arc électrique saute entre 3 cibles à 9 m l'une de l'autre, 3d6 foudre (Dextérité DD 14, moitié) ; +2 charges : +1 cible et +1d6",
    description: "Taillée dans le bois d'un chêne frappé sept fois par la foudre. Pointée vers un ennemi, elle crache un éclair qui ne s'arrête pas : il rebondit de corps en corps comme une bille sur un plateau.",
    effets: [{"k":"degats","v":"foudre, 3 cibles, Dextérité DD 14","n":"3d6"}],
    elements: ["foudre"], tags: ["orage"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"eclairs"},
    quete: {"slot":"main","ecole":null,"traits":["foudre"]}
  },
  {
    id: "obj-0077", nom: "Sceptre-Ossuaire de Morvagh", rarete: "A", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d6"}, harmonisation: true,
    resume: "Masse +2 (+2d8 nécrotiques), +2 CA tenue. 6 charges : relever des os, flétrir, parler aux morts. 1/lune : armée de cendres. Lien mortel (CON DD 16)",
    description: "Un fémur de géant serti d'un crâne d'obsidienne, taillé par Morvagh, le prince-démon qui rêve d'un monde sans souffle. Qui le saisit sans en être digne tombe aussitôt, et se relève à son service. Le sceptre murmure sans cesse la même promesse : que rien de ce qui meurt ne se perd vraiment.",
    effets: [{"k":"bonus_attaque","v":"masse","n":2},{"k":"degats","v":"nécrotique 2d8"},{"k":"bonus_ca","v":"tant qu'il est tenu","n":2},{"k":"invocation","v":"squelettes et goules relevés"},{"k":"sort","v":"flétrissement, parole des morts"},{"k":"invocation","v":"armée de cendres, 1/lune"},{"k":"malediction","v":"lien : mort et servitude si JS CON DD 16 raté"}],
    elements: ["necrotique"], tags: ["artefact","maudit","mort-vivant","morvagh"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"crane"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0078", nom: "Baguette du Brasier-Pommier", rarete: "R", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d4+2"}, harmonisation: "lanceur de sorts",
    resume: "6 charges : lance une pomme de feu qui roule 12 m puis éclate dans un rayon de 3 m, 4d6 feu (Dextérité DD 14, moitié) ; ou la poser comme piège pendant 1 min",
    description: "Une baguette de pommier dont le bout porte un fruit rouge qui ne pourrit pas. D'un geste, elle en fait tomber une copie brûlante qui roule, rebondit… et explose en gerbe de flammes là où on le souhaite.",
    effets: [{"k":"degats","v":"feu, rayon 3 m, Dextérité DD 14","n":"4d6"},{"k":"utilitaire","v":"piège 1 min"}],
    elements: ["feu"], tags: ["explosion"], droits: "MCC", visuel: {"teinte":"#ef4444","motif":"flammes"},
    quete: {"slot":"main","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0079", nom: "Baguette des Lucioles Mélomanes", rarete: "C", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : nuée de lucioles qui suit le rythme d'une musique, lumière faible 3 m, 10 min",
    description: "Agitée près d'un musicien, elle libère une nuée de lucioles qui dansent au tempo de la mélodie. Les fêtes de village l'empruntent volontiers ; les voleurs aussi, pour éclairer sans attirer l'œil.",
    effets: [{"k":"utilitaire","v":"lumière faible 3 m, 10 min"}],
    elements: ["radiant"], tags: ["musique","lumiere"], droits: "MCC", visuel: {"teinte":"#fde047","motif":"notes","variante":"etoile"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0080", nom: "Baguette du Chien Fidèle", rarete: "R", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: true,
    resume: "5 charges : pendant 10 min, frémit vers chaque créature hostile à 18 m, même invisible (le plomb bloque)",
    description: "Le manche de cette baguette est sculpté en tête de chien, oreilles dressées. Elle gronde doucement et pointe le museau vers ceux qui vous veulent du mal, qu'ils soient cachés derrière un mur ou fondus dans l'air.",
    effets: [{"k":"detection","v":"créatures hostiles, même invisibles","n":18}],
    elements: [], tags: ["vigilance"], droits: "MCC", visuel: {"teinte":"#d97706","motif":"yeux"},
    quete: {"slot":"main","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0081", nom: "Baguette du Sourcier d'Arcanes", rarete: "PC", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: false,
    resume: "3 charges : 10 min, pointe vers la source de magie la plus puissante à 18 m",
    description: "Une baguette fourchue de noisetier, comme celles des sourciers qui cherchent l'eau. Elle ne montre pas les auras : elle tire simplement la main vers la magie la plus forte, comme un chien sur une piste.",
    effets: [{"k":"detection","v":"source de magie la plus forte, 18 m"}],
    elements: [], tags: ["divination"], droits: "MCC", visuel: {"teinte":"#a5b4fc","motif":"etoiles","variante":"cristal"},
    quete: {"slot":"main","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0082", nom: "Baguette des Mille Peaux", rarete: "TR", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d4+2"}, harmonisation: "lanceur de sorts",
    resume: "6 charges : changer une créature en bête de son choix 1 h, Sag DD 16 (2) ; prendre soi-même la forme d'une bête 1 h (1)",
    description: "Une baguette couverte de poils, de plumes et d'écailles qui changent à chaque regard. Un geste, et l'ennemi devient chèvre ; un autre, et c'est son porteur qui file en renard.",
    effets: [{"k":"controle","v":"transformation en bête, Sag DD 16"},{"k":"utilitaire","v":"forme de bête 1 h"}],
    elements: [], tags: ["transformation"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"plumes","variante":"liane"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0083", nom: "Baguette du Givre Figé", rarete: "R", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d4+2"}, harmonisation: "lanceur de sorts",
    resume: "6 charges : rayon à 18 m, Constitution DD 14 ou pieds gelés au sol (entravé) 1 min ; nouvelle sauvegarde à chaque fin de tour",
    description: "Une baguette de verre bleu toujours couverte de givre. Son rayon ne tue pas : il soude au sol les pieds de la cible dans un bloc de glace qui craque peu à peu.",
    effets: [{"k":"controle","v":"entravé 1 min, Constitution DD 14"}],
    elements: ["froid"], tags: ["glace"], droits: "MCC", visuel: {"teinte":"#7dd3fc","motif":"etoiles"},
    quete: {"slot":"main","ecole":null,"traits":["froid","controle"]}
  },
  {
    id: "obj-0084", nom: "Baguette des Ombres Longues", rarete: "R", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d4+2"}, harmonisation: true,
    resume: "6 charges : une créature fuit pendant 1 round (1 charge) ; les ombres s'étirent dans un cône de 9 m, effrayé 1 min (3 charges) ; Sagesse DD 14",
    description: "Au bout de cette baguette d'ébène, les ombres s'allongent comme au soir. Elles grimpent vers les ennemis, prennent des formes de loups et de pendus, et font fuir les plus braves.",
    effets: [{"k":"controle","v":"fuite 1 round, Sagesse DD 14"},{"k":"controle","v":"effroi, cône 9 m, 1 min"}],
    elements: ["ombre","psychique"], tags: ["peur"], droits: "MCC", visuel: {"teinte":"#475569","motif":"fumee"},
    quete: {"slot":"main","ecole":null,"traits":["ombre","controle"]}
  },
  {
    id: "obj-0085", nom: "Baguette des Aiguilles d'Azur", rarete: "PC", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: false,
    resume: "5 charges : aiguille de force, attaque de sort 18 m, 2d4 force ; touchée, la cible perd sa réaction",
    description: "Une baguette de verre bleu qui crache des aiguilles de lumière solide. Elles piquent assez fort pour couper le souffle et clouer un adversaire dans l'hésitation.",
    effets: [{"k":"degats","v":"force, 18 m","n":"2d4"},{"k":"controle","v":"pas de réaction"}],
    elements: ["force"], tags: ["combat"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"etoiles","variante":"etoile"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0086", nom: "Baguette des Signaux Colorés", rarete: "C", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: false,
    resume: "5 charges : colonne de fumée colorée de 30 m, visible de loin, 10 min",
    description: "Les patrouilles des marches d'Ashnard communiquent par couleurs : rouge pour le danger, vert pour le retour, bleu pour l'appel. Cette baguette fait monter du sol une colonne de fumée de la teinte choisie, visible à des lieues.",
    effets: [{"k":"communication","v":"signal de fumée coloré visible de loin"}],
    elements: ["air"], tags: ["signal","patrouille"], droits: "MCC", visuel: {"teinte":"#f472b6","motif":"fumee","variante":"perle"},
    quete: {"slot":"main","ecole":null,"traits":["communication"]}
  },
  {
    id: "obj-0087", nom: "Baguette du Fil de Soie Grise", rarete: "PC", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: "lanceur",
    resume: "5 charges : filet de soie sur une créature à 9 m, Dex DD 13 ou entravée (action pour se libérer)",
    description: "Taillée dans un os de grande tisseuse des grottes, elle projette un filet de soie grise qui s'enroule autour d'une seule cible. La soie se dissout d'elle-même au crépuscule.",
    effets: [{"k":"controle","v":"entrave une cible, Dex DD 13"}],
    elements: [], tags: ["controle"], droits: "MCC", visuel: {"teinte":"#d4d4d8","motif":"spirale","variante":"perle"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0088", nom: "Baguette des Chaînes de Lumière", rarete: "R", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d4+2"}, harmonisation: "lanceur de sorts",
    resume: "6 charges : chaîne radiante, immobilise 1 min un humanoïde (2) ou toute créature (4), Sagesse DD 15 ; réaction (1) : +1d4 contre l'entrave",
    description: "Les juges itinérants d'Ashnard l'emportent sur les routes. Des maillons de lumière jaillissent de sa pointe et s'enroulent autour du fuyard, qui reste figé jusqu'à ce que justice soit dite.",
    effets: [{"k":"controle","v":"immobilisé 1 min, Sagesse DD 15"},{"k":"bonus_save","v":"contre l'entrave","n":"1d4"}],
    elements: ["radiant"], tags: ["justice"], droits: "MCC", visuel: {"teinte":"#fde047","motif":"cle"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","controle"]}
  },
  {
    id: "obj-0089", nom: "Baguette du Caprice", rarete: "R", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":7,"recharge":"aube","recup":"1d6+1"}, harmonisation: "lanceur de sorts",
    resume: "7 charges : 1 charge, lancez 1d12 sur la table du Caprice (pluie de grenouilles, éclair, soin, nuée de papillons, cri assourdissant, vous rapetissez…)",
    description: "Personne ne sait qui l'a fabriquée, et sans doute pas elle-même. Chaque coup de baguette tire au sort un prodige : un vrai sortilège, une farce, ou quelque chose qui n'a pas encore de nom.",
    effets: [{"k":"sort","v":"effet aléatoire (table d12)"}],
    elements: [], tags: ["chaos","humour"], droits: "MCC", visuel: {"teinte":"#e879f9","motif":"cartes"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0090", nom: "Baguette du Pressentiment", rarete: "PC", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: false,
    resume: "3 charges : 10 min, tremble à moins de 3 m d'un mécanisme caché (piège, porte, compartiment)",
    description: "Une baguette nerveuse comme un chat. Pendant dix minutes, elle frissonne dès qu'on passe près d'un piège armé, d'un panneau dérobé ou d'un double fond.",
    effets: [{"k":"detection","v":"mécanismes cachés à 3 m"}],
    elements: [], tags: ["exploration","piege"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"yeux","variante":"cristal"},
    quete: {"slot":"main","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0091", nom: "Baguette des Fils Tissés", rarete: "L", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":7,"recharge":"aube","recup":"1d6+1"}, harmonisation: true,
    resume: "7 charges : +1d8 à l'initiative (1), changer un échec en réussite (3), trouver une créature connue n'importe où dans le même monde (2)",
    description: "Une baguette enroulée de fils d'or, d'argent et de noir. Elle tire les fils du destin : un coup raté qui finit par porter, un ami perdu qui apparaît sur la carte, un instant d'avance sur l'ennemi.",
    effets: [{"k":"bonus","v":"initiative +1d8"},{"k":"utilitaire","v":"échec changé en réussite"},{"k":"detection","v":"localiser une créature"}],
    elements: [], tags: ["destin"], droits: "MCC", visuel: {"teinte":"#fde68a"},
    quete: {"slot":"main","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0092", nom: "Baguette du Bâillement", rarete: "C", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : une créature à 9 m (Con DD 10) bâille bruyamment, désavantage à sa prochaine Discrétion",
    description: "Une baguette de saule taillée par un précepteur fatigué de ses élèves. Pointée vers quelqu'un, elle lui arrache un bâillement sonore impossible à retenir — fort gênant pour qui se cache.",
    effets: [{"k":"controle","v":"bâillement : désavantage Discrétion"}],
    elements: [], tags: ["farce"], droits: "MCC", visuel: {"teinte":"#93c5fd","motif":"lune","variante":"perle"},
    quete: {"slot":"main","ecole":null,"traits":["discretion","controle"]}
  },
  {
    id: "obj-0093", nom: "Baguette du Hoquet", rarete: "C", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : une créature à 9 m (Con DD 10) a le hoquet 1 min : −2 aux tests de Charisme oraux",
    description: "Taillée dans un sarment de vigne, elle porte sur elle les rires des vendanges. Celui qu'elle vise est pris d'un hoquet tenace qui coupe les beaux discours et ruine les mensonges les mieux préparés.",
    effets: [{"k":"controle","v":"hoquet : −2 Charisme oral, 1 min"}],
    elements: [], tags: ["farce"], droits: "MCC", visuel: {"teinte":"#86efac","motif":"spirale","variante":"cristal"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0094", nom: "Baguette de Duel de Compagnon (+1)", rarete: "PC", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "lanceur",
    resume: "+1 aux attaques de sort ; 1/jour : relancer un 1 sur un jet d'attaque de sort",
    description: "La baguette réglementaire des duellistes de l'Académie, garde de laiton et pointe d'onyx. Elle affine la visée et pardonne, une fois par jour, un geste malheureux.",
    effets: [{"k":"bonus_attaque","v":"sorts","n":1},{"k":"utilitaire","v":"relance d'un 1, 1/jour"}],
    elements: ["force"], tags: ["academie","duel","serie-forge"], droits: "MCC", visuel: {"teinte":"#f43f5e","motif":"etoiles","variante":"etoile"},
    quete: {"slot":"main","ecole":null,"traits":[],"stats":{"atq":1}}
  },
  {
    id: "obj-0095", nom: "Balai des Toits d'Ashnard", rarete: "PC", type: "merveilleux", forme: "balai",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Vol 12 m jusqu'à 2 h par jour, un seul cavalier (50 kg de bagages max) ; 1/jour : plonge rattraper son cavalier qui tombe",
    description: "Les ramoneurs-messagers d'Ashnard filent de cheminée en cheminée sur ces balais de genêt. Ils ne portent qu'un cavalier et son sac, deux heures par jour, mais ils sont loyaux : si leur maître glisse, ils piquent vers le sol pour le rattraper.",
    effets: [{"k":"deplacement","v":"vol, 2 h/jour","n":12},{"k":"protection","v":"rattrape le cavalier qui tombe, 1/jour"}],
    elements: ["air"], tags: ["vol","monture"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"plumes"},
    quete: {"slot":"besace","ecole":null,"traits":["vol","protection"]}
  },
  {
    id: "obj-0096", nom: "Bandeau du Calcul Clair", rarete: "PC", type: "merveilleux", forme: "couronne",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+1 Intelligence (max 20) ; +2 aux tests d'Arcanes",
    description: "Un bandeau de soie bleue brodé de chiffres anciens. Il chasse le brouillard des pensées : les équations se résolvent d'elles-mêmes et les formules arcaniques se lisent comme une lettre d'ami.",
    effets: [{"k":"bonus_carac","v":"Intelligence (max 20)","n":1},{"k":"bonus","v":"Arcanes","n":2}],
    elements: ["psychique"], tags: ["savoir","academie"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"etoiles","variante":"bandeau"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0097", nom: "Bandelettes du Poing de Pierre", rarete: "C", type: "merveilleux", forme: "gants",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Coups à mains nues : 1d4 contondants ; +2 aux tests de Force pour briser un objet",
    description: "Des bandes de lin trempées dans l'eau d'une carrière sacrée. Nouées autour des poings, elles leur donnent le poids de la roche : portes, chaînes et mâchoires cèdent plus volontiers.",
    effets: [{"k":"degats","v":"mains nues contondants","n":"1d4"},{"k":"bonus","v":"Force pour briser","n":2}],
    elements: ["terre"], tags: ["moine","combat"], droits: "MCC", visuel: {"teinte":"#d6d3d1","motif":"etoiles","variante":"bandes"},
    quete: {"slot":"besace","ecole":null,"traits":["force_brute"]}
  },
  {
    id: "obj-0098", nom: "Coquille de Noix du Passeur", rarete: "R", type: "merveilleux", forme: "bateau",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Une coquille de noix devient barque (4 places) ou péniche à voile (10 places) ; sur un mot, avance seule à 3 km/h ; redevient noix si personne n'est à bord",
    description: "Les passeurs des Sept Rivières gardent cette noix dans leur poche. Jetée à l'eau avec le bon mot, elle grandit jusqu'à devenir une embarcation solide, qui sait remonter doucement le courant toute seule.",
    effets: [{"k":"utilitaire","v":"embarcation 4 ou 10 places"},{"k":"deplacement","v":"navigation autonome 3 km/h"}],
    elements: ["eau"], tags: ["voyage","bateau"], droits: "MCC", visuel: {"teinte":"#a16207","motif":"vagues"},
    quete: {"slot":"besace","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0099", nom: "Bâton du Conteur de Cour", rarete: "R", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":8,"recharge":"aube","recup":"1d6+2"}, harmonisation: "barde, ensorceleur, magicien ou occultiste",
    resume: "8 charges : suggestion d'une phrase (1), charme d'un humanoïde 1 h (2), toutes les langues 1 h (1) ; avantage contre le charme",
    description: "Ce bâton d'apparat, pommeau d'ivoire et rubans de soie, appartenait au conteur favori d'une reine. Sa voix devenait irrésistible, ses histoires changeaient les avis, et personne ne pouvait lui tourner la tête.",
    effets: [{"k":"sort","v":"suggestion courte"},{"k":"controle","v":"charme 1 h"},{"k":"communication","v":"toutes les langues, 1 h"},{"k":"bonus_save","v":"contre le charme"}],
    elements: ["psychique"], tags: ["cour","parole"], droits: "MCC", visuel: {"teinte":"#f9a8d4","motif":"notes"},
    quete: {"slot":"main","ecole":null,"traits":["communication","controle"]}
  },
  {
    id: "obj-0100", nom: "Bâton du Brasier Vif", rarete: "TR", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":8,"recharge":"aube","recup":"1d6+2"}, harmonisation: "druide, ensorceleur, magicien ou occultiste",
    resume: "Résistance au feu. 8 charges : jet de braise 3d8 (1), sphère de flammes 7d6 (3), couronne de feu autour de soi 1 min (4)",
    description: "Un bâton de bois noirci dont la tête rougeoie comme une forge. Il crache des braises, roule des sphères de flammes et, au besoin, enveloppe son maître d'une couronne qui dévore les assaillants.",
    effets: [{"k":"resistance","v":"feu"},{"k":"degats","v":"feu 3d8"},{"k":"degats","v":"feu 7d6, sphère"},{"k":"protection","v":"couronne de feu 1 min"}],
    elements: ["feu"], tags: ["elementaire"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"flammes"},
    quete: {"slot":"main","ecole":null,"traits":["feu","protection"]}
  },
  {
    id: "obj-0101", nom: "Bâton de Ronce-Grise", rarete: "R", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: "druide, prêtre ou occultiste",
    resume: "Arme ; 3 charges : sur un coup, +1d10 nécrotique par charge et la vitesse de la cible baisse de 3 m par charge jusqu'à la fin de son prochain tour",
    description: "Une branche de ronce morte, grise et tordue, qui garde ses épines. Chaque coup y laisse une écharde qui vole un peu de vie et alourdit les jambes de la victime.",
    effets: [{"k":"degats","v":"nécrotique, par charge","n":"1d10"},{"k":"controle","v":"vitesse -3 m par charge"}],
    elements: ["necrotique"], tags: ["ronce"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"crane","variante":"liane"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0102", nom: "Bâton du Givre Mordant", rarete: "TR", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":8,"recharge":"aube","recup":"1d6+2"}, harmonisation: "druide, ensorceleur, magicien ou occultiste",
    resume: "Résistance au froid. 8 charges : brume glacée (1), sol verglacé 6 m (2), averse de grêle 4d8 (3), rempart de glace (4)",
    description: "Taillé dans un sapin des cimes, couvert d'un givre qui ne fond pas. Il glace l'air, fait tomber la grêle et dresse des murailles bleutées que seules les flammes osent attaquer.",
    effets: [{"k":"resistance","v":"froid"},{"k":"controle","v":"sol verglacé 6 m"},{"k":"degats","v":"grêle 4d8"},{"k":"protection","v":"rempart de glace"}],
    elements: ["froid"], tags: ["elementaire"], droits: "MCC", visuel: {"teinte":"#7dd3fc","motif":"etoiles"},
    quete: {"slot":"main","ecole":null,"traits":["froid","protection","controle"]}
  },
  {
    id: "obj-0103", nom: "Bâton de la Ruche Royale", rarete: "R", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":9,"recharge":"aube","recup":"1d6+3"}, harmonisation: "druide, prêtre ou magicien",
    resume: "9 charges : nuage d'abeilles, désavantage aux attaques (1) ; essaim, 4d4 perforants sur 6 m (3) ; abeille géante alliée 1 h (4)",
    description: "Le pommeau de ce bâton est une ruche de cire durcie, où bourdonne en permanence une reine minuscule. À son appel, ses filles sortent par milliers, pour aveugler, piquer ou servir.",
    effets: [{"k":"controle","v":"nuage d'abeilles, désavantage"},{"k":"degats","v":"perforant, 6 m","n":"4d4"},{"k":"invocation","v":"abeille géante 1 h"}],
    elements: ["poison"], tags: ["insectes","nature"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"champignons"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0104", nom: "Bâton de la Source Tiède", rarete: "R", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":9,"recharge":"aube","recup":"1d6+3"}, harmonisation: "barde, druide ou prêtre",
    resume: "9 charges : soigne une créature, 2d4 + mod. (1) ; met fin à une maladie, à la cécité ou à la surdité (2) ; soigne 3 créatures, 2d8 chacune (3)",
    description: "Taillé dans un saule qui poussait au bord d'une source chaude. Ce bâton suinte toujours un peu d'eau tiède, et cette eau referme les plaies, rend la vue et chasse les fièvres.",
    effets: [{"k":"soin","v":"PV","n":"2d4"},{"k":"soin","v":"maladie, cécité ou surdité"},{"k":"soin","v":"3 créatures","n":"2d8"}],
    elements: ["eau","radiant"], tags: ["soin"], droits: "MCC", visuel: {"teinte":"#5eead4","motif":"gouttes"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","eau","soin"]}
  },
  {
    id: "obj-0105", nom: "Bâton aux Crocs de Sauge", rarete: "PC", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "druide ou prêtre",
    resume: "1/jour (action bonus) : la tête devient serpent 1 min, allonge 3 m, 1d4 perforants et la cible ne récupère pas de PV jusqu'à son prochain tour",
    description: "Le pommeau sculpté d'une tête de couleuvre sent la sauge et la terre mouillée. Réveillé, il mord à distance d'homme, et sa salive empêche les plaies de se refermer un court instant.",
    effets: [{"k":"degats","v":"perforant, allonge 3 m","n":"1d4"},{"k":"malediction","v":"pas de récupération de PV 1 tour"}],
    elements: ["poison"], tags: ["serpent","nature"], droits: "MCC", visuel: {"teinte":"#84cc16","motif":"lierre","variante":"serpent"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0106", nom: "Bâton du Mage-Souverain", rarete: "TR", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":16,"recharge":"aube","recup":"2d6+4"}, harmonisation: "ensorceleur, magicien ou occultiste",
    resume: "+1 attaque, dégâts, CA, sauvegardes et attaques de sort. 16 charges : coup +1d8 force (1), éclair, sphère, bouclier… ; brisé : explosion 8 × charges",
    description: "Le bâton des archimages qui gouvernaient Ashnard avant les guerres. Il amplifie tout ce que fait son porteur ; brisé volontairement, il libère d'un coup toute la puissance qu'il contenait.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_ca","n":1},{"k":"bonus_save","n":1},{"k":"degats","v":"force 1d8"},{"k":"sort","v":"éclair, sphère de feu, bouclier de force"},{"k":"degats","v":"explosion 8 par charge"}],
    elements: ["force"], tags: ["archimage"], droits: "MCC", visuel: {"teinte":"#a855f7","motif":"rayons"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0107", nom: "Bâton du Ciel en Colère", rarete: "TR", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":4,"recharge":"aube"}, harmonisation: true,
    resume: "+2. 4 charges : coup +2d8 foudre (1), assourdir à 6 m, Con DD 16 (1), trait de foudre 8d6 en ligne (2), les deux à la fois (4)",
    description: "Un bâton de frêne frappé par la foudre, encore tiède. Il gronde au moindre geste ; tapé au sol, il fait trembler l'air, et levé vers le ciel, il déchire l'horizon d'un trait blanc.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"degats","v":"foudre 2d8"},{"k":"controle","v":"assourdi, Con DD 16"},{"k":"degats","v":"foudre 8d6 en ligne"}],
    elements: ["foudre","tonnerre"], tags: ["orage"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"eclairs"},
    quete: {"slot":"main","ecole":null,"traits":["foudre","controle"]}
  },
  {
    id: "obj-0108", nom: "Bâton du Nichoir", rarete: "C", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : l'oiseau de bois s'anime 10 min et porte un objet de 30 g max jusqu'à 30 m",
    description: "Au sommet, un petit oiseau sculpté fait son nid dans le bois même du bâton. Sur un sifflement, il s'éveille, prend son envol et va déposer une clé, un mot ou une pièce là où on le lui demande.",
    effets: [{"k":"utilitaire","v":"messager : objet 30 g, 30 m"}],
    elements: ["air"], tags: ["oiseau","nature"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"plumes","variante":"oiseau"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0109", nom: "Bâton des Racines Têtues", rarete: "R", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+1 attaque et dégâts ; coup : Force DD 13 ou entravé 1 tour ; 1/jour, planté : terrain difficile pour vos ennemis (4,5 m, 1 min)",
    description: "Un bâton noueux qui n'aime pas qu'on le déplace. Chaque coup fait jaillir une racine qui agrippe la cheville de l'adversaire ; planté en terre, il fait trembler le sol sous les pieds des ennemis.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"controle","v":"entravé, Force DD 13"},{"k":"controle","v":"terrain difficile 4,5 m, 1/jour"}],
    elements: ["terre"], tags: ["nature","collines"], droits: "MCC", visuel: {"teinte":"#a16207","motif":"lierre"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0110", nom: "Bâton du Grand Houx", rarete: "R", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":8,"recharge":"aube","recup":"1d6+2"}, harmonisation: "druide",
    resume: "+1 attaque (armes et sorts) ; 8 charges : parler aux plantes (1), ronces 6 m, 2d4 perforants (2), la forêt s'ouvre en sentier 1 h (3)",
    description: "Le houx garde ses feuilles quand tout meurt, et ce bâton garde ses pouvoirs quand tout se tait. Les arbres lui répondent, les ronces lui obéissent, et les forêts les plus denses s'écartent devant son porteur.",
    effets: [{"k":"bonus_attaque","v":"armes et sorts","n":1},{"k":"communication","v":"plantes"},{"k":"degats","v":"ronces, 6 m","n":"2d4"},{"k":"deplacement","v":"sentier forestier 1 h"}],
    elements: ["terre"], tags: ["nature","foret"], droits: "MCC", visuel: {"teinte":"#16a34a","motif":"lierre","variante":"liane"},
    quete: {"slot":"main","ecole":null,"traits":["communication"]}
  },
  {
    id: "obj-0111", nom: "Bâton de l'Ouroboros Vert", rarete: "PC", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "druide ou prêtre",
    resume: "1/jour : devient une liane vivante de 6 m pendant 10 min (corde, ou entrave une créature : Force DD 12) ; détruite, elle repousse en 7 jours",
    description: "Ce bâton est une branche qui n'a jamais accepté de mourir. Sur un mot, il se déroule en une longue liane obéissante qui grimpe, s'enroule et retient. Tranchée, elle se dessèche… puis repousse en une semaine.",
    effets: [{"k":"utilitaire","v":"corde vivante 6 m"},{"k":"controle","v":"entrave, Force DD 12"}],
    elements: ["terre"], tags: ["nature"], droits: "MCC", visuel: {"teinte":"#22c55e","motif":"lierre","variante":"liane"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0112", nom: "Bâton du Grand Arcaniste", rarete: "L", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":40,"recharge":"aube","recup":"3d8+4"}, harmonisation: "ensorceleur, magicien ou occultiste",
    resume: "+3 attaques, dégâts et sorts. 40 charges : sorts puissants (1 à 7), absorber un sort (réaction) ; brisé : explosion 12 × charges",
    description: "Le bâton que les archimages d'Ashnard se transmettent en secret, de maître à élève. Il boit les sorts ennemis, nourrit ceux de son porteur et garde au fond de lui une colère capable d'effacer une colline.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"bonus_dd","v":"sorts","n":3},{"k":"sort","v":"grands sorts (1 à 7 charges)"},{"k":"protection","v":"absorbe un sort"},{"k":"degats","v":"explosion 12 par charge"}],
    elements: ["force"], tags: ["archimage"], droits: "MCC", visuel: {"teinte":"#a855f7"},
    quete: {"slot":"main","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0113", nom: "Bâton de Saison", rarete: "C", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Change d'aspect selon la saison voulue ; 1/jour : fait mûrir un fruit ou germer une graine",
    description: "Bourgeons au printemps, fleurs en été, feuilles rousses à l'automne, givre en hiver : le bois change d'habit au gré de son porteur. Une fois par jour, il accélère la nature pour faire mûrir un fruit ou germer une graine sous les yeux.",
    effets: [{"k":"utilitaire","v":"mûrir un fruit / germer une graine, 1/jour"}],
    elements: ["terre"], tags: ["nature","cosmetique"], droits: "MCC", visuel: {"teinte":"#f9a8d4","motif":"fleurs","variante":"fourche"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0114", nom: "Bâton du Porte-Lanterne", rarete: "C", type: "baton", forme: "baton",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Un objet de 1 kg max suspendu au crochet flotte derrière vous à 1,5 m, 1 h",
    description: "Un long bâton de voyage terminé par un crochet de fer. La lanterne qu'on y pend peut s'en détacher et suivre son maître comme un chien fidèle, laissant ses deux mains libres pour l'escalade ou la lame.",
    effets: [{"k":"utilitaire","v":"objet flottant qui suit, 1 kg, 1 h"}],
    elements: [], tags: ["lumiere","pratique"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"lune","variante":"crosse"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0115", nom: "Bâton du Fracas", rarete: "TR", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":8,"recharge":"aube","recup":"1d6+2"}, harmonisation: true,
    resume: "+2. 8 charges : par coup, dépenser 1 à 3 charges pour +1d8 force chacune ; 3 charges d'un coup repoussent la cible de 3 m",
    description: "Un gros bâton cerclé de fer, rugueux comme une poutre de grange. Chaque charge s'abat avec la force d'un bélier, et le dernier coup d'une série envoie l'ennemi rouler plus loin.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"degats","v":"force 1d8 par charge"},{"k":"controle","v":"repousse 3 m"}],
    elements: ["force"], tags: ["combat"], droits: "MCC", visuel: {"teinte":"#78716c","motif":"rouages"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0116", nom: "Bâton du Midi", rarete: "R", type: "baton", forme: "baton",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+1d6 radiants à chaque coup ; lumière vive sur 6 m à volonté ; 1/jour : éclat de midi, les créatures à 3 m sont aveuglées 1 round (Constitution DD 14)",
    description: "Une hampe de bois doré coiffée d'un disque de cristal. Il brille comme le soleil à son zénith, brûle ce qu'il frappe et, une fois par jour, éclate d'une lumière que personne ne peut regarder en face.",
    effets: [{"k":"degats","v":"radiant","n":"1d6"},{"k":"utilitaire","v":"lumière 6 m"},{"k":"controle","v":"aveuglé 1 round, Constitution DD 14, 1/jour"}],
    elements: ["radiant","feu"], tags: ["soleil","lumiere"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"etoiles"},
    quete: {"slot":"main","ecole":null,"traits":["feu","lumiere","controle"]}
  },
  {
    id: "obj-0117", nom: "Onguent de Dame Hessaline", rarete: "PC", type: "merveilleux", forme: "onguent",
    usage: "charges", charges: {"max":3,"recharge":"jamais"}, harmonisation: false,
    resume: "3 doses (1 min à appliquer) : soigne 2d6 PV et met fin à une maladie OU à un poison",
    description: "Dame Hessaline, guérisseuse des routes du sud, préparait cet onguent à la camomille et à la cire d'abeille. Étalé sur une plaie, il referme les chairs et chasse, au choix, la fièvre d'une maladie ou le venin d'une morsure.",
    effets: [{"k":"soin","v":"PV","n":"2d6"},{"k":"soin","v":"fin d'une maladie ou d'un poison"}],
    elements: [], tags: ["soin","consommable"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"fleurs"},
    quete: {"slot":"besace","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0118", nom: "Bottines du Héron", rarete: "PC", type: "merveilleux", forme: "bottes",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Plané : 3 m horizontaux par mètre de chute ; 1/jour : vol 9 m pendant 1 min",
    description: "De fines bottines grises ornées de deux plumes de héron. Elles transforment les chutes en vols planés et, une fois par jour, soulèvent leur porteur pour une courte minute de vol véritable.",
    effets: [{"k":"deplacement","v":"plané"},{"k":"deplacement","v":"vol 1 min, 1/jour","n":9}],
    elements: ["air"], tags: ["vol"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"plumes","variante":"ailes"},
    quete: {"slot":"besace","ecole":null,"traits":["vol"]}
  },
  {
    id: "obj-0119", nom: "Bottes de la Fausse Piste", rarete: "C", type: "merveilleux", forme: "bottes",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Vos traces s'effacent 1 min après votre passage",
    description: "Cousues par un braconnier qui ne s'est jamais fait prendre. Les empreintes qu'elles laissent pâlissent puis disparaissent au bout d'une minute, comme si le sol oubliait qu'on l'a foulé.",
    effets: [{"k":"utilitaire","v":"traces effacées après 1 min"}],
    elements: [], tags: ["discretion"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"fumee"},
    quete: {"slot":"besace","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0120", nom: "Bottes de Plume-Nuage", rarete: "R", type: "merveilleux", forme: "bottes",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "À volonté : monter ou descendre de 6 m par round et flotter sur place, 10 min d'affilée au plus",
    description: "Bourrées de duvet de nuage récolté au sommet des pics, ces bottes refusent de toucher terre quand on le leur demande. On s'élève comme une bulle, on reste suspendu, puis on redescend doucement.",
    effets: [{"k":"deplacement","v":"lévitation 6 m/round, 10 min","n":6}],
    elements: ["air"], tags: ["vol"], droits: "MCC", visuel: {"teinte":"#f1f5f9","motif":"plumes","variante":"ailes"},
    quete: {"slot":"besace","ecole":null,"traits":["vol"]}
  },
  {
    id: "obj-0121", nom: "Bottes du Lièvre Pressé", rarete: "R", type: "merveilleux", forme: "bottes",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges/aube : action bonus, pendant 1 min, vitesse +6 m et Foncer en action bonus",
    description: "Deux pattes de lièvre cousues au talon. Un claquement de talons, et leur porteur détale comme un levraut surpris, plus vite que les chevaux de poste sur la route d'Ashnard.",
    effets: [{"k":"deplacement","v":"vitesse +6 m et Foncer, 1 min","n":6}],
    elements: [], tags: ["vitesse"], droits: "MCC", visuel: {"teinte":"#e7e5e4","motif":"spirale","variante":"longue"},
    quete: {"slot":"besace","ecole":null,"traits":["vitesse"]}
  },
  {
    id: "obj-0122", nom: "Bottes du Long Chemin", rarete: "PC", type: "merveilleux", forme: "bottes",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Vitesse +3 m ; en voyage, rythme rapide sans malus de Perception",
    description: "Usées jusqu'à la trame par des générations de courriers, elles semblent connaître la route mieux que leur porteur. On y marche plus vite, et l'œil reste vif même au pas de course.",
    effets: [{"k":"deplacement","v":"vitesse +3 m","n":3},{"k":"utilitaire","v":"rythme rapide sans malus"}],
    elements: [], tags: ["voyage"], droits: "MCC", visuel: {"teinte":"#d6b98c","motif":"spirale","variante":"longue"},
    quete: {"slot":"besace","ecole":null,"traits":["vitesse"]}
  },
  {
    id: "obj-0123", nom: "Bottes de Fourrure du Col", rarete: "PC", type: "merveilleux", forme: "bottes",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Pas de glissade sur la glace ; +2 Survie en terrain glacé ; 1/jour : pont de glace de 3 m pendant 10 min",
    description: "Doublées de fourrure de chèvre des cimes, elles accrochent la glace comme des griffes. Une fois par jour, leur porteur peut frapper le sol du talon pour lancer devant lui un étroit pont de glace au-dessus d'une crevasse.",
    effets: [{"k":"bonus","v":"Survie en terrain glacé","n":2},{"k":"utilitaire","v":"pont de glace 3 m, 10 min"}],
    elements: ["froid"], tags: ["montagne"], droits: "MCC", visuel: {"teinte":"#bae6fd","motif":"etoiles","variante":"fourrure"},
    quete: {"slot":"besace","ecole":null,"traits":["froid"]}
  },
  {
    id: "obj-0124", nom: "Godillots du Trimardeur", rarete: "R", type: "merveilleux", forme: "bottes",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Pas d'épuisement dû à la marche forcée ; +2 Survie pour s'orienter ; 1/jour : se désengager et bondir de 6 m",
    description: "Rapiécés vingt fois, ressemelés trente, ces godillots ont fait le tour des royaumes. Ils ne fatiguent jamais leur propriétaire, savent d'instinct où est le nord, et l'aident à filer quand l'auberge tourne mal.",
    effets: [{"k":"protection","v":"pas d'épuisement de marche forcée"},{"k":"bonus","v":"Survie (orientation)","n":2},{"k":"deplacement","v":"désengagement et bond, 1/jour","n":6}],
    elements: [], tags: ["voyage"], droits: "MCC", visuel: {"teinte":"#92400e","motif":"spirale","variante":"fourrure"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0125", nom: "Chaussons de Mousse Feutrée", rarete: "PC", type: "merveilleux", forme: "bottes",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+2 Discrétion en se déplaçant ; 1/jour : une plaque de pression ne se déclenche pas sous vos pas",
    description: "Feutrés de mousse séchée et de laine de brebis, ils étouffent chaque pas. Les cambrioleurs prudents apprécient surtout leur second talent : une fois par jour, ils pèsent si peu qu'une dalle piégée ne les sent pas.",
    effets: [{"k":"bonus","v":"Discrétion en mouvement","n":2},{"k":"utilitaire","v":"ignore une plaque de pression, 1/jour"}],
    elements: [], tags: ["discretion","voleur"], droits: "MCC", visuel: {"teinte":"#86efac","motif":"lierre"},
    quete: {"slot":"besace","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0126", nom: "Targe de Compagnon (+1)", rarete: "PC", type: "armure", forme: "bouclier",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 CA ; +2 contre les attaques à distance",
    description: "Une targe ronde que les archers ennemis maudissent. Ses runes s'éveillent au sifflement d'une flèche et l'attirent vers le bois plutôt que vers la chair.",
    effets: [{"k":"bonus_ca","v":"général","n":1},{"k":"bonus_ca","v":"contre les attaques à distance","n":2}],
    elements: [], tags: ["bouclier","defense","serie-forge"], droits: "MCC", visuel: {"teinte":"#93c5fd","motif":"etoiles","variante":"croix"},
    quete: {"slot":"main_g","ecole":null,"traits":[],"stats":{"def":1}}
  },
  {
    id: "obj-0127", nom: "Pavois Sentinelle", rarete: "TR", type: "armure", forme: "bouclier",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "Écu +1. 2/aube (action bonus) : il s'envole et vous protège seul 1 min, mains libres ; il peut aussi couvrir un allié adjacent",
    description: "Un grand pavois peint d'un œil ouvert. Sur un mot, il quitte le bras et flotte à vos côtés, se tournant tout seul vers chaque coup, comme un écuyer fidèle et muet.",
    effets: [{"k":"bonus_ca","n":1},{"k":"protection","v":"bouclier flottant 1 min"},{"k":"protection","v":"couvre un allié adjacent"}],
    elements: ["force"], tags: ["protection"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"yeux","variante":"chevron"},
    quete: {"slot":"main_g","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0128", nom: "Pavois des Mille Flèches", rarete: "R", type: "armure", forme: "bouclier",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "+1 CA (en plus du bouclier) ; résistance aux dégâts des munitions ; 2/aube (réaction) : dévie un projectile qui visait un allié à 1,5 m",
    description: "Ce grand pavois porte les cicatrices d'un siège de quarante jours : mille flèches s'y sont plantées sans jamais le traverser. Il attire encore les traits perdus, mais pour les briser.",
    effets: [{"k":"bonus_ca","n":1},{"k":"resistance","v":"munitions"},{"k":"protection","v":"dévie un projectile pour un allié, 2/aube"}],
    elements: [], tags: ["defense","siege"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"rouages"},
    quete: {"slot":"main_g","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0129", nom: "Pavois de l'Écho", rarete: "C", type: "armure", forme: "bouclier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour (réaction) : +2 CA contre une attaque, l'attaquant est repoussé de 1,5 m",
    description: "Sa face creuse renvoie le fracas des coups comme une cloche. Une fois par jour, au moment de l'impact, l'écho enfle et rejette l'assaillant d'un pas en arrière.",
    effets: [{"k":"bonus_ca","v":"réaction, 1/jour","n":2},{"k":"controle","v":"repousse de 1,5 m"}],
    elements: ["tonnerre"], tags: ["bouclier"], droits: "MCC", visuel: {"teinte":"#7dd3fc","motif":"vagues","variante":"rayons"},
    quete: {"slot":"main_g","ecole":null,"traits":["foudre","controle"]}
  },
  {
    id: "obj-0130", nom: "Écu de l'Appât", rarete: "R", type: "armure", forme: "bouclier",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Résistance aux dégâts perforants des attaques à distance ; maudit : un projectile qui rate une cible à 6 m de vous est relancé contre vous",
    description: "Un écu orné d'une cible peinte, offert par un ennemi « réconcilié ». Il encaisse bien les flèches… parce qu'il les appelle toutes à lui, même celles qui ne lui étaient pas destinées.",
    effets: [{"k":"resistance","v":"perforant à distance"},{"k":"malediction","v":"attire les projectiles manqués"}],
    elements: [], tags: ["maudit"], droits: "MCC", visuel: {"teinte":"#b91c1c","motif":"yeux"},
    quete: {"slot":"main_g","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0131", nom: "Écu de la Carapace Lente", rarete: "C", type: "armure", forme: "bouclier",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Action bonus : Repli, +2 CA mais vitesse 0 jusqu'à votre prochain tour",
    description: "Bombé et lourd, couvert d'écailles hexagonales, il évoque la carapace d'une tortue des marais. Son porteur peut s'y retrancher tout entier : plus rien ne l'atteint vraiment, mais il ne bouge plus d'un pouce.",
    effets: [{"k":"bonus_ca","v":"Repli, vitesse 0","n":2}],
    elements: [], tags: ["bouclier","defense"], droits: "MCC", visuel: {"teinte":"#84cc16","motif":"spirale","variante":"croix"},
    quete: {"slot":"main_g","ecole":null,"traits":[]}
  },
  {
    id: "obj-0132", nom: "Écu de Lapis Profond", rarete: "TR", type: "armure", forme: "bouclier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Écu +1. Résistance psychique et tonnerre. Réaction : 2d8 tonnerre à l'attaquant au contact ; 1/aube : sentir les êtres d'Outre-Ciel à 1,5 km",
    description: "Un bouclier bleu nuit pavé de lapis, qui bourdonne quand on le frappe. Il protège l'esprit autant que le corps, et frémit à l'approche des choses venues d'Outre-Ciel.",
    effets: [{"k":"bonus_ca","n":1},{"k":"resistance","v":"psychique, tonnerre"},{"k":"degats","v":"tonnerre 2d8 en riposte"},{"k":"detection","v":"êtres d'Outre-Ciel, 1,5 km"}],
    elements: ["psychique","tonnerre"], tags: ["outre-ciel"], droits: "MCC", visuel: {"teinte":"#3b82f6","motif":"spirale","variante":"rayons"},
    quete: {"slot":"main_g","ecole":null,"traits":["foudre","detection","protection"]}
  },
  {
    id: "obj-0133", nom: "Écu de la Forge Vivante", rarete: "L", type: "armure", forme: "bouclier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Écu +2. Immunité au feu. Action bonus : guérir une maladie ou un empoisonnement. 1/aube : charge brûlante 4d6 feu et renversé (For DD 17)",
    description: "Un écu de fer qui rougeoie comme une enclume sous le marteau. Il brûle le mal dans le sang de son porteur, et, lancé en avant d'une charge, frappe comme une coulée de métal fondu.",
    effets: [{"k":"bonus_ca","n":2},{"k":"immunite","v":"feu"},{"k":"soin","v":"maladie ou poison"},{"k":"degats","v":"feu 4d6, renversé"}],
    elements: ["feu"], tags: ["forge"], droits: "MCC", visuel: {"teinte":"#f97316"},
    quete: {"slot":"main_g","ecole":null,"traits":["feu","soin","protection"]}
  },
  {
    id: "obj-0134", nom: "Bouclier Rugissant", rarete: "C", type: "armure", forme: "bouclier",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 Intimidation ; rugit quand on le frappe de son arme",
    description: "La gueule d'une bête est peinte sur son orbe, crocs découverts. Quand son porteur le frappe du plat de son arme, un rugissement en sort, assez convaincant pour faire reculer les bandits les moins courageux.",
    effets: [{"k":"bonus","v":"Intimidation","n":1}],
    elements: ["tonnerre"], tags: ["bouclier","cosmetique"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"yeux","variante":"chevron"},
    quete: {"slot":"main_g","ecole":null,"traits":["foudre"]}
  },
  {
    id: "obj-0135", nom: "Bouclier du Verbe Rompu", rarete: "TR", type: "armure", forme: "bouclier",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Écu +1. +2 aux sauvegardes contre les sorts ; les attaques de sort contre vous ont un malus de -3",
    description: "Les runes de ce bouclier sont gravées à l'envers, comme pour contredire chaque incantation. Les sorts y perdent leurs mots en route, et ceux qui le visent visent mal.",
    effets: [{"k":"bonus_ca","n":1},{"k":"bonus_save","v":"contre les sorts","n":2},{"k":"protection","v":"attaques de sort -3"}],
    elements: [], tags: ["anti-magie"], droits: "MCC", visuel: {"teinte":"#a5b4fc","motif":"rayons","variante":"croix"},
    quete: {"slot":"main_g","ecole":null,"traits":["protection","anti_magie"]}
  },
  {
    id: "obj-0136", nom: "Écu du Guet", rarete: "PC", type: "armure", forme: "bouclier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+1 Perception ; 1/jour (réaction) : un allié à 3 m gagne +2 CA contre une attaque",
    description: "Le bouclier des gardes de remparts, frappé d'un œil ouvert. Son porteur voit venir le danger et peut crier gare à temps pour qu'un camarade se protège.",
    effets: [{"k":"bonus","v":"Perception","n":1},{"k":"bonus_ca","v":"allié à 3 m, réaction 1/jour","n":2}],
    elements: [], tags: ["bouclier","veille"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"yeux","variante":"rayons"},
    quete: {"slot":"main_g","ecole":null,"traits":[]}
  },
  {
    id: "obj-0137", nom: "Globe des Brumes Lointaines", rarete: "C", type: "merveilleux", forme: "orbe",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : montre le temps qu'il fera dans les 24 h, sur 8 km",
    description: "Une sphère de verre où tournent sans fin nuages, pluie et éclaircies miniatures. Les capitaines et les fermiers d'Ashnard la consultent avant de partir : elle ne ment jamais sur le temps du lendemain.",
    effets: [{"k":"detection","v":"météo 24 h, 8 km"}],
    elements: ["air"], tags: ["divination","meteo"], droits: "MCC", visuel: {"teinte":"#a5b4fc","motif":"fumee"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0138", nom: "Poivrier de Maître Pévrel", rarete: "C", type: "merveilleux", forme: "outil",
    usage: "charges", charges: {"max":6,"recharge":"aube"}, harmonisation: false,
    resume: "6 tours/jour : un plat fade devient savoureux ; qui le mange récupère +1 PV au repos court",
    description: "Maître Pévrel, cuisinier des caravanes, ne voyageait jamais sans lui. Quelques tours de moulin suffisent à rendre délicieux le plus triste brouet, et un estomac content se remet mieux de ses blessures.",
    effets: [{"k":"soin","v":"+1 PV au repos court","n":1},{"k":"utilitaire","v":"repas savoureux"}],
    elements: [], tags: ["cuisine","voyage"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"fleurs","variante":"moulin"},
    quete: {"slot":"besace","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0139", nom: "Carafe du Génie de Braise", rarete: "TR", type: "merveilleux", forme: "vase",
    usage: "charges", charges: {"max":3,"recharge":"jamais"}, harmonisation: false,
    resume: "Débouchée (3 fois au plus) : d10 — 1 génie furieux 3 tours ; 2-9 génie serviteur 1 h ; 10 il exauce un vœu modeste et s'en va",
    description: "Un flacon de verre fumé où tourne une braise vivante. Le génie qu'il enferme sert de mauvaise grâce et compte les fois : à la troisième, il s'en va pour toujours, avec ou sans politesse.",
    effets: [{"k":"invocation","v":"génie de braise 1 h"},{"k":"utilitaire","v":"vœu modeste"},{"k":"malediction","v":"génie hostile sur 1"}],
    elements: ["feu"], tags: ["genie","hasard"], droits: "MCC", visuel: {"teinte":"#ef4444","motif":"fumee","variante":"carafe"},
    quete: {"slot":"besace","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0140", nom: "Gourde des Brumes de Lande", rarete: "PC", type: "merveilleux", forme: "vase",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : brume de 6 m de rayon, zone faiblement obscurcie, 10 min",
    description: "Une gourde de cuir qui sent la tourbe et le matin. Débouchée, elle exhale la brume des landes du nord : de quoi couvrir une retraite ou une embuscade, sans aveugler complètement.",
    effets: [{"k":"vision","v":"brume 6 m, faiblement obscurci, 10 min"}],
    elements: ["air"], tags: ["discretion"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"fumee","variante":"carafe"},
    quete: {"slot":"besace","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0141", nom: "Brassard des Mains de Halvorin", rarete: "A", type: "merveilleux", forme: "bracelet",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: true,
    resume: "Une main de force à volonté (portée 18 m). 5 charges : poing qui frappe 4d8 (1), main qui saisit (2), paume-rempart 3/4 abri (1). 1/semaine : main colossale",
    description: "Halvorin, l'archimage des Forge-Monts, n'aimait pas se baisser : il fit forger ce brassard de bronze aux cinq doigts gravés. Des mains d'énergie pâle en jaillissent, assez fines pour enfiler une aiguille, assez fortes, les jours de colère, pour soulever un pont.",
    effets: [{"k":"utilitaire","v":"main de force à volonté, 18 m"},{"k":"degats","v":"poing de force 4d8"},{"k":"controle","v":"main qui saisit et entrave"},{"k":"protection","v":"paume-rempart : abri 3/4"},{"k":"controle","v":"main colossale, 1/semaine"}],
    elements: ["force"], tags: ["artefact","halvorin"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"mains"},
    quete: {"slot":"besace","ecole":null,"traits":["protection","controle"]}
  },
  {
    id: "obj-0142", nom: "Brassards du Tir Tendu", rarete: "PC", type: "merveilleux", forme: "bracelet",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+1 dégâts avec un arc ; portée normale des arcs +6 m",
    description: "Des brassards de cuir clouté gravés d'une corde tendue. Ils raffermissent le bras qui tire : la flèche part plus loin et mord plus profond.",
    effets: [{"k":"bonus_degats","v":"arcs","n":1},{"k":"utilitaire","v":"portée normale +6 m"}],
    elements: [], tags: ["archer"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"plumes"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0143", nom: "Brassards du Moine Sans Robe", rarete: "R", type: "merveilleux", forme: "bracelet",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "+1 CA sans armure ni bouclier ; 3/aube (réaction) : +2 CA contre une attaque",
    description: "Deux brassards de cuir tressé, usés par des années de gestes répétés. Le moine qui les portait ne s'encombrait d'aucune armure : ses avant-bras suffisaient à écarter les lames.",
    effets: [{"k":"bonus_ca","v":"sans armure","n":1},{"k":"protection","v":"+2 CA en réaction, 3/aube"}],
    elements: [], tags: ["moine","defense"], droits: "MCC", visuel: {"teinte":"#d6b98c","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0144", nom: "Rameau des Clochettes Pâles", rarete: "R", type: "merveilleux", forme: "baguette",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "Tinte si une fée ou un mort-vivant approche à 18 m ; 3 charges/aube : cercle de 3 m, 10 min, ces êtres ont le désavantage contre ceux dedans",
    description: "Un rameau de bouleau où pendent de minuscules clochettes d'argent. Elles s'agitent d'elles-mêmes à l'approche des fées et des morts, et leur son trace autour du groupe un cercle que ces êtres ont du mal à franchir.",
    effets: [{"k":"detection","v":"fées et morts-vivants","n":18},{"k":"protection","v":"cercle 3 m, désavantage aux attaques"}],
    elements: ["radiant"], tags: ["feerie","clochettes"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"notes"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","detection","protection"]}
  },
  {
    id: "obj-0145", nom: "Âtre des Salamandres", rarete: "R", type: "merveilleux", forme: "brasier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/aube : allumé, invoque un esprit de flamme allié pendant 1 h (élémentaire du feu)",
    description: "Un brasero de fonte noire gravé de salamandres qui se mordent la queue. Quand on y allume le premier feu de la journée, une silhouette de flammes se dresse au-dessus des braises et attend les ordres.",
    effets: [{"k":"invocation","v":"esprit de flamme 1 h"}],
    elements: ["feu"], tags: ["elementaire"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"flammes","variante":"brasero"},
    quete: {"slot":"besace","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0146", nom: "Broche du Bouclier de Verre", rarete: "PC", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges (réaction) : réduit de 1d8+2 des dégâts de force reçus",
    description: "Une broche de verre soufflé où tourne une bulle d'air. Quand un éclat de force vole vers son porteur, la bulle jaillit en un mince écran de verre qui absorbe une partie du choc.",
    effets: [{"k":"protection","v":"dégâts de force −1d8+2 (réaction)"}],
    elements: ["force"], tags: ["protection"], droits: "MCC", visuel: {"teinte":"#bae6fd","motif":"etoiles","variante":"broche"},
    quete: {"slot":"amulette","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0147", nom: "Serrure aux Dents de Rat", rarete: "C", type: "merveilleux", forme: "cadenas",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Qui la crochète sans la clé subit 1 dégât perforant et elle pousse un cri aigu",
    description: "Un cadenas de fer noir dont l'anse est hérissée de petites dents. Il mord les doigts trop curieux et couine comme un rat pris au piège, assez fort pour réveiller toute une auberge.",
    effets: [{"k":"degats","v":"perforant au crocheteur","n":1},{"k":"detection","v":"alarme sonore"}],
    elements: [], tags: ["piege","securite"], droits: "MCC", visuel: {"teinte":"#9ca3af","motif":"cle"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0148", nom: "Canne-Fourreau du Pèlerin", rarete: "C", type: "merveilleux", forme: "baton",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Pommeau creux : boussole et gourde de 1 L qui se remplit d'eau à l'aube",
    description: "Une canne de marcheur au pommeau dévissable. On y trouve une petite boussole et une gourde qui, chaque matin, se remplit d'eau fraîche. Les pèlerins des routes d'Ashnard la transmettent de main en main.",
    effets: [{"k":"utilitaire","v":"boussole"},{"k":"utilitaire","v":"1 L d'eau par aube"}],
    elements: ["eau"], tags: ["voyage"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"gouttes","variante":"canne"},
    quete: {"slot":"besace","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0149", nom: "Pèlerine aux Mille Teintures", rarete: "C", type: "merveilleux", forme: "cape",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Prend la couleur du lieu ; +1 Discrétion immobile en milieu naturel",
    description: "Sa laine boit les couleurs du paysage : verte en forêt, ocre dans les collines, grise sous la pluie. Celui qui s'y enroule et ne bouge plus devient difficile à distinguer des pierres et des fougères.",
    effets: [{"k":"bonus","v":"Discrétion immobile en nature","n":1}],
    elements: [], tags: ["discretion","nature"], droits: "MCC", visuel: {"teinte":"#65a30d","motif":"lierre"},
    quete: {"slot":"cape","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0150", nom: "Capuchon de l'Absent", rarete: "L", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "Capuche relevée : invisible. 3 heures par jour en tout (par tranches de 10 min). Même invisible, vos pas ne laissent aucune trace",
    description: "Une cape grise à capuche, si commune qu'on l'oublie dès qu'on l'a vue. Capuche relevée, c'est son porteur qu'on oublie : ni silhouette, ni ombre, ni trace dans la boue.",
    effets: [{"k":"invisibilite","v":"3 h par jour"},{"k":"utilitaire","v":"aucune trace"}],
    elements: ["ombre"], tags: ["infiltration"], droits: "MCC", visuel: {"teinte":"#64748b"},
    quete: {"slot":"cape","ecole":null,"traits":["ombre","discretion"]}
  },
  {
    id: "obj-0151", nom: "Cape du Mirage d'Été", rarete: "R", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges/aube (réaction, quand on vous attaque) : votre image se décale ; l'attaquant lance 1d6, sur 1 à 3 il rate",
    description: "L'air tremble autour de cette cape couleur sable, comme au-dessus d'une route en plein été. Ceux qui frappent son porteur visent souvent un reflet à une main de lui.",
    effets: [{"k":"protection","v":"attaque ratée sur 1-3 (d6), 3/aube"}],
    elements: ["air"], tags: ["illusion"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"vagues"},
    quete: {"slot":"cape","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0152", nom: "Mante de la Tisseuse", rarete: "TR", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "Résistance au poison, escalade au plafond à votre vitesse, jamais pris dans les toiles. 3/aube : lancer une toile collante 6 m (Dex DD 14)",
    description: "Une cape d'un gris soyeux, fine comme un voile, brodée de huit pattes noires. Son porteur court au plafond comme sur le sol, et sème des filets qui collent ses ennemis aux murs.",
    effets: [{"k":"resistance","v":"poison"},{"k":"deplacement","v":"escalade, plafonds"},{"k":"controle","v":"toile 6 m, Dex DD 14"}],
    elements: ["poison"], tags: ["araignee"], droits: "MCC", visuel: {"teinte":"#6b7280","motif":"spirale"},
    quete: {"slot":"cape","ecole":null,"traits":["escalade","protection","controle"]}
  },
  {
    id: "obj-0153", nom: "Mantelet de la Noctule", rarete: "R", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Vision dans le noir 18 m ; avantage en Discrétion la nuit ; 1/jour : planer 10 min (vol 9 m en descente)",
    description: "Taillé dans un velours brun aux bords dentelés, il s'ouvre en ailes de chauve-souris quand on écarte les bras. La nuit, son porteur voit sans lumière et passe sans bruit.",
    effets: [{"k":"vision","v":"dans le noir","n":18},{"k":"bonus","v":"Discrétion la nuit"},{"k":"deplacement","v":"plané 10 min, 1/jour","n":9}],
    elements: ["ombre"], tags: ["nuit"], droits: "MCC", visuel: {"teinte":"#78350f","motif":"lune"},
    quete: {"slot":"cape","ecole":null,"traits":["ombre","vol","vision_nuit","discretion"]}
  },
  {
    id: "obj-0154", nom: "Cape de l'Anguille Bleue", rarete: "PC", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Nage 9 m ; capuche rabattue : respirer sous l'eau 1 h par jour",
    description: "Taillée dans une peau bleue et lisse qui ondule comme un corps d'anguille. Dans l'eau, elle pousse son porteur en avant, et sa capuche lui fournit l'air d'une heure de plongée chaque jour.",
    effets: [{"k":"deplacement","v":"nage","n":9},{"k":"utilitaire","v":"respiration aquatique 1 h/jour"}],
    elements: ["eau"], tags: ["eau","exploration"], droits: "MCC", visuel: {"teinte":"#3b82f6","motif":"vagues"},
    quete: {"slot":"cape","ecole":null,"traits":["eau","nage"]}
  },
  {
    id: "obj-0155", nom: "Mante du Gardien de Seuil", rarete: "PC", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+1 CA ; 1/jour (réaction) : +2 à une sauvegarde",
    description: "La cape grise des gardiens de seuils sacrés, brodée de serrures et de clés. Elle détourne les coups et, une fois par jour, aide son porteur à tenir bon face à un sortilège.",
    effets: [{"k":"bonus_ca","n":1},{"k":"bonus_save","v":"réaction, 1/jour","n":2}],
    elements: [], tags: ["protection"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"cle"},
    quete: {"slot":"cape","ecole":null,"traits":[]}
  },
  {
    id: "obj-0156", nom: "Manteau des Grandes Ailes", rarete: "R", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "2 charges/aube : le manteau se déploie en ailes, vol 15 m pendant 30 min",
    description: "Un lourd manteau de plumes grises qui pend sans grâce… jusqu'à ce qu'on prononce le mot. Il s'ouvre alors en deux ailes d'aigle de trois mètres, et son porteur quitte le sol.",
    effets: [{"k":"deplacement","v":"vol 30 min","n":15}],
    elements: ["air"], tags: ["vol"], droits: "MCC", visuel: {"teinte":"#9ca3af","motif":"plumes"},
    quete: {"slot":"cape","ecole":null,"traits":["vol"]}
  },
  {
    id: "obj-0157", nom: "Capeline du Saltimbanque", rarete: "R", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: false,
    resume: "2 charges/aube : action bonus, téléportation 9 m dans des confettis ; à l'arrivée, aveuglé 1 tour à 1,5 m (Constitution DD 13)",
    description: "Rouge et or, bordée de grelots, elle appartenait à un acrobate qui disparaissait au milieu de son numéro. Un tourbillon de confettis, et le voilà de l'autre côté de la scène, sous les applaudissements.",
    effets: [{"k":"deplacement","v":"téléportation 9 m","n":9},{"k":"controle","v":"aveuglé, Constitution DD 13"}],
    elements: ["force"], tags: ["theatre"], droits: "MCC", visuel: {"teinte":"#ef4444","motif":"etoiles"},
    quete: {"slot":"cape","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0158", nom: "Cape du Sous-Bois", rarete: "PC", type: "merveilleux", forme: "cape",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Capuche rabattue : +3 Discrétion pour se cacher en restant immobile",
    description: "Couleur de feuilles mortes et de mousse, elle semble pousser plutôt que tomber. Celui qui s'y enveloppe et retient son souffle devient une souche parmi d'autres.",
    effets: [{"k":"bonus","v":"Discrétion immobile","n":3}],
    elements: [], tags: ["discretion","nature"], droits: "MCC", visuel: {"teinte":"#4d7c0f","motif":"lierre"},
    quete: {"slot":"cape","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0159", nom: "Mantelet de Bourrasque", rarete: "C", type: "merveilleux", forme: "cape",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Flotte comme dans le vent à volonté ; +1 Représentation pour impresser",
    description: "Même dans une salle close, ce mantelet claque au vent comme sur un rempart. Les acteurs et les orateurs l'adorent : une entrée en scène n'a jamais eu autant d'allure.",
    effets: [{"k":"bonus","v":"Représentation","n":1}],
    elements: ["air"], tags: ["cosmetique","spectacle"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"plumes"},
    quete: {"slot":"cape","ecole":null,"traits":[]}
  },
  {
    id: "obj-0160", nom: "Capuche à Bulle d'Écume", rarete: "PC", type: "merveilleux", forme: "casque",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : bulle d'air autour de la tête, 10 min sous l'eau",
    description: "Un capuchon de toile cirée dont l'ourlet scintille comme de l'écume. Sur un mot, il gonfle une bulle d'air transparente autour de la tête : dix minutes de souffle au fond d'un lac.",
    effets: [{"k":"utilitaire","v":"respiration aquatique 10 min"}],
    elements: ["eau"], tags: ["eau"], droits: "MCC", visuel: {"teinte":"#7dd3fc","motif":"gouttes"},
    quete: {"slot":"besace","ecole":null,"traits":["eau","nage"]}
  },
  {
    id: "obj-0161", nom: "Outre de la Source Vive", rarete: "PC", type: "merveilleux", forme: "vase",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "À volonté : 1 L d'eau fraîche par minute ; 1/jour : purifie 100 L d'eau (puits, abreuvoir)",
    description: "Une outre de terre vernissée, liée à une source de montagne qu'on dit éternelle. L'eau fraîche y coule sans fin, et une fois par jour elle peut rendre potable tout un abreuvoir croupi.",
    effets: [{"k":"utilitaire","v":"eau 1 L/min"},{"k":"utilitaire","v":"purification 100 L, 1/jour"}],
    elements: ["eau"], tags: ["voyage"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"gouttes","variante":"carafe"},
    quete: {"slot":"besace","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0162", nom: "Clochette des Huis", rarete: "R", type: "merveilleux", forme: "cloche",
    usage: "charges", charges: {"max":8,"recharge":"jamais"}, harmonisation: false,
    resume: "8 tintements : chaque tintement ouvre une serrure ou un loquet à 9 m (bruyant) ; au dernier, la clochette se brise",
    description: "Une clochette de bronze vert-de-gris, au son aigrelet. Chaque fois qu'on la fait tinter, une serrure à portée claque et s'ouvre ; mais chaque note la fêle un peu plus.",
    effets: [{"k":"utilitaire","v":"ouvre une serrure à 9 m"}],
    elements: [], tags: ["serrure","consommable"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"cle"},
    quete: {"slot":"besace","ecole":null,"traits":["deverrouillage"]}
  },
  {
    id: "obj-0163", nom: "Herbier des Cœurs Tendres", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "3 charges/aube : une créature à 9 m retire 1d4 à sa sauvegarde contre votre prochain charme ; 1/jour : un poème rend un humanoïde amical 10 min (Sagesse DD 14)",
    description: "Entre ses pages séchent des pensées, des violettes et des billets doux jamais envoyés. Son lecteur y puise des mots qui attendrissent les plus durs, et un poème bien choisi désarme un garde mieux qu'une épée.",
    effets: [{"k":"bonus_dd","v":"charme","n":"1d4"},{"k":"controle","v":"amical 10 min, Sagesse DD 14"}],
    elements: ["psychique"], tags: ["parole","fleurs"], droits: "MCC", visuel: {"teinte":"#f9a8d4","motif":"fleurs"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0164", nom: "Carquois d'Ysmeralde", rarete: "PC", type: "merveilleux", forme: "fleche",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Contient 40 flèches sans poids ; 1/jour : en tirer une flèche de lumière (+1d6 radiant)",
    description: "Brodé de feuilles de chêne par les prêtresses d'Ysmeralde, dame des forêts profondes. Il porte ses flèches sans le moindre poids, et chaque jour il en offre une qui brille comme un rayon entre les branches.",
    effets: [{"k":"stockage","v":"40 flèches sans poids"},{"k":"degats","v":"radiant, 1 flèche/jour","n":"1d6"}],
    elements: ["radiant"], tags: ["archer","nature"], droits: "MCC", visuel: {"teinte":"#86efac","motif":"lierre","variante":"faisceau"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0165", nom: "Jeu des Mirages Peints", rarete: "PC", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : une carte jetée à 9 m devient l'illusion d'un décor (mur, porte, rocher, pont) de 3 m, 1 h ; Investigation DD 13",
    description: "Douze cartes où sont peints des paysages : un mur de pierre, une porte cloutée, un rocher moussu, une passerelle. Jetée au sol, chacune déploie son décor en trompe-l'œil, parfait pour cacher une issue ou en inventer une.",
    effets: [{"k":"utilitaire","v":"illusion de décor 3 m, 1 h"}],
    elements: ["psychique"], tags: ["illusion"], droits: "MCC", visuel: {"teinte":"#f0abfc","motif":"cartes","variante":"maison"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0166", nom: "Jeu des Petites Fortunes", rarete: "C", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : tirer une carte, petit effet au hasard (lumière, parfum, pièce, conseil +1, mauvais présage −1, rien)",
    description: "Un jeu de cartes de colporteur aux dessins naïfs. Chaque jour, la première carte tirée réserve une surprise : une lueur, une odeur de fleurs, une pièce de cuivre, un bon pressentiment… ou rien du tout.",
    effets: [{"k":"utilitaire","v":"effet mineur aléatoire"},{"k":"bonus","v":"test suivant (selon la carte)","n":1}],
    elements: [], tags: ["hasard"], droits: "MCC", visuel: {"teinte":"#f0abfc","motif":"etoiles","variante":"etoile"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0167", nom: "Jeu des Sept Présages", rarete: "R", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/aube : tirez 1 carte sur 7 ; son don dure jusqu'à l'aube suivante (Phare : +2 Perception ; Lame : +1d4 à une attaque ; Clé : avantage pour crocheter…)",
    description: "Sept cartes peintes à la main par une diseuse des faubourgs : le Phare, la Lame, la Clé, le Puits, la Couronne, le Masque et l'Étoile. Chaque matin, la carte tirée colore toute la journée de son porteur.",
    effets: [{"k":"bonus","v":"don de la carte tirée, 1 jour"}],
    elements: [], tags: ["destin","cartes"], droits: "MCC", visuel: {"teinte":"#c084fc","motif":"cartes"},
    quete: {"slot":"besace","ecole":null,"traits":["deverrouillage"]}
  },
  {
    id: "obj-0168", nom: "Jeu des Portes Peintes", rarete: "TR", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: true,
    resume: "5 charges : poser une carte puis s'y téléporter dans les 2 jours (1) ; saut de 15 m (1) ; ouvrir une porte entre deux cartes posées, 1 min (3)",
    description: "Un paquet de cartes où chaque image montre une porte différente. Laissez-en une sur une table d'auberge : demain, à l'autre bout du pays, vous pourrez y revenir d'un pas.",
    effets: [{"k":"deplacement","v":"téléportation vers une carte"},{"k":"deplacement","v":"saut 15 m"},{"k":"deplacement","v":"portail entre deux cartes"}],
    elements: ["force"], tags: ["voyage"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"cartes","variante":"maison"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0169", nom: "Cartes du Colporteur d'Augures", rarete: "C", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : une carte posée face cachée donne 1d4 PV temporaires à qui la retourne",
    description: "Le colporteur les laissait sur les tables d'auberge, face cachée, en guise de porte-bonheur. Celui qui retourne la carte sent un regain de vigueur, comme après une bonne nouvelle.",
    effets: [{"k":"soin","v":"PV temporaires","n":"1d4"}],
    elements: ["radiant"], tags: ["chance"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"cartes","variante":"bourse"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","soin"]}
  },
  {
    id: "obj-0170", nom: "Jeu du Destin Retourné", rarete: "L", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":1,"recharge":"jamais"}, harmonisation: false,
    resume: "Annoncez combien de cartes vous tirez (1 à 4) : chaque carte bouleverse votre vie (fortune, malédiction, ennemi, vœu…). Puis le jeu disparaît",
    description: "Un jeu de seize cartes peintes à la main, dont aucune ne montre deux fois la même image. Ceux qui le tirent n'en sortent jamais indemnes : rois, mendiants, ou les deux à la fois.",
    effets: [{"k":"utilitaire","v":"tirage de destin (table)"},{"k":"malediction","v":"cartes néfastes possibles"}],
    elements: [], tags: ["hasard","destin"], droits: "MCC", visuel: {"teinte":"#e879f9"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0171", nom: "Jeu des Messagers Pliés", rarete: "C", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : une carte pliée devient un oiseau de papier qui porte un message à 300 m",
    description: "Pliées selon un art secret, ces cartes prennent la forme d'oiseaux de papier qui s'envolent vers le destinataire désigné. Elles se déplient dans sa main pour révéler le message, puis redeviennent cartes.",
    effets: [{"k":"communication","v":"message porté à 300 m"}],
    elements: ["air"], tags: ["message"], droits: "MCC", visuel: {"teinte":"#e0e7ff","motif":"plumes","variante":"oiseau"},
    quete: {"slot":"besace","ecole":null,"traits":["communication"]}
  },
  {
    id: "obj-0172", nom: "Ceinture du Portefaix", rarete: "C", type: "merveilleux", forme: "ceinture",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Capacité de charge doublée",
    description: "Large ceinture de cuir clouté, usée par les dockers du port d'Ashnard. Sanglée autour des reins, elle répartit le poids des fardeaux : son porteur charrie le double de ce qu'il pourrait porter.",
    effets: [{"k":"utilitaire","v":"charge portée ×2"}],
    elements: [], tags: ["force","pratique"], droits: "MCC", visuel: {"teinte":"#d97706","motif":"rouages"},
    quete: {"slot":"ceinture","ecole":null,"traits":[]}
  },
  {
    id: "obj-0173", nom: "Ceinturon des Forge-Monts", rarete: "R", type: "merveilleux", forme: "ceinture",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+1 Constitution (max 20) ; résistance au poison ; vision dans le noir 18 m ; avantage pour ne pas être poussé ni renversé",
    description: "Une large ceinture de cuir clouté de fer, à boucle en forme d'enclume. Les mineurs des Forge-Monts la portent pour descendre au plus profond : on y respire mieux, on y voit sans torche, et rien ne fait plier les genoux.",
    effets: [{"k":"bonus_carac","v":"Constitution (max 20)","n":1},{"k":"resistance","v":"poison"},{"k":"vision","v":"dans le noir","n":18},{"k":"bonus_save","v":"contre poussée et renversement"}],
    elements: ["terre"], tags: ["mineur","montagne"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"rouages"},
    quete: {"slot":"ceinture","ecole":null,"traits":["vision_nuit","protection"]}
  },
  {
    id: "obj-0174", nom: "Ceinture du Souffle Calme", rarete: "PC", type: "merveilleux", forme: "ceinture",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "moine",
    resume: "+1 aux sauvegardes ; 1/jour (action bonus) : regagner 1d4 PV et +3 m de vitesse ce tour",
    description: "Une large ceinture de tissu noué, frappée d'un seul caractère : « respire ». Une fois par jour, son porteur peut s'arrêter le temps d'un souffle et repartir plus vif, comme lavé de sa fatigue.",
    effets: [{"k":"bonus_save","n":1},{"k":"soin","v":"1/jour","n":"1d4"},{"k":"deplacement","v":"vitesse +3 m ce tour"}],
    elements: [], tags: ["moine"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"spirale"},
    quete: {"slot":"ceinture","ecole":null,"traits":["soin","vitesse"]}
  },
  {
    id: "obj-0175", nom: "Bougie de Brume Tenace", rarete: "C", type: "merveilleux", forme: "chandelle",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Ne s'éteint ni au vent ni sous la pluie, seulement par son propriétaire",
    description: "Une bougie de cire grise qui ne raccourcit jamais. Ni la tempête, ni la pluie battante, ni le souffle d'un ennemi ne peuvent l'éteindre : seul son propriétaire, d'un mot, en coupe la flamme.",
    effets: [{"k":"utilitaire","v":"lumière inextinguible"}],
    elements: ["feu"], tags: ["lumiere"], droits: "MCC", visuel: {"teinte":"#fdba74","motif":"flammes"},
    quete: {"slot":"besace","ecole":null,"traits":["feu","lumiere"]}
  },
  {
    id: "obj-0176", nom: "Tricorne aux Mille Visages", rarete: "PC", type: "merveilleux", forme: "chapeau",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges : modifier les traits de votre visage pendant 1 h (vêtements inchangés)",
    description: "Un tricorne de feutre sombre au revers piqué d'une plume de pie. Celui qui le porte peut remodeler son propre visage — nez, yeux, rides, barbe — mais jamais son costume.",
    effets: [{"k":"utilitaire","v":"déguisement du visage 1 h"}],
    elements: ["psychique"], tags: ["deguisement","espionnage"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"yeux","variante":"large"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0177", nom: "Bonnet de l'Étudiant Distrait", rarete: "C", type: "merveilleux", forme: "chapeau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "mage",
    resume: "Focaliseur de mage ; 1/jour : se rappeler mot pour mot une page lue dans la semaine",
    description: "Le bonnet pointu des étudiants de l'Académie, cabossé et taché d'encre. Il sert de focaliseur aux mages et, une fois par jour, rend à son porteur le souvenir exact d'une page lue récemment.",
    effets: [{"k":"utilitaire","v":"focaliseur de mage"},{"k":"utilitaire","v":"mémoire parfaite d'une page, 1/jour"}],
    elements: ["psychique"], tags: ["academie","focaliseur"], droits: "MCC", visuel: {"teinte":"#818cf8","motif":"etoiles","variante":"pointu"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0178", nom: "Capeline du Jardinier", rarete: "C", type: "merveilleux", forme: "chapeau",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : une poignée de graines tombe du bord et pousse en herbe tendre (fourrage d'un jour pour une monture)",
    description: "Un large chapeau de paille dont le bord laisse parfois échapper des graines. Jetées au sol, elles poussent en quelques instants en herbe grasse : de quoi nourrir une monture une journée entière.",
    effets: [{"k":"utilitaire","v":"fourrage pour une monture, 1/jour"}],
    elements: ["terre"], tags: ["nature","voyage"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"fleurs","variante":"large"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0179", nom: "Tente des Cartes Pliées", rarete: "C", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : se déplie en tente de papier pour 2 personnes, protège de la pluie et du froid 8 h",
    description: "Une seule carte, épaisse et soigneusement pliée. Posée au sol, elle se déploie en une tente de papier ciré qui garde deux voyageurs au sec et au chaud jusqu'au matin, puis se replie d'elle-même.",
    effets: [{"k":"protection","v":"pluie et froid, 2 personnes, 8 h"}],
    elements: [], tags: ["voyage","abri"], droits: "MCC", visuel: {"teinte":"#fef3c7","motif":"cartes","variante":"maison"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0180", nom: "Marmite de Mère Sorgue", rarete: "TR", type: "merveilleux", forme: "chaudron",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "1/aube : un bouillon qui soigne 6d4+6 PV (garde 1 jour). 1/lune : un corps mort depuis 7 jours au plus y revient à la vie, épuisé",
    description: "La vieille marmite de fonte de Mère Sorgue, l'herboriste des Basses-Rives. On y cuit un bouillon qui remet sur pied, et, les nuits de pleine lune, elle rend parfois un ami perdu.",
    effets: [{"k":"soin","v":"bouillon 6d4+6"},{"k":"soin","v":"retour à la vie, 1/lune"}],
    elements: ["eau"], tags: ["soin","resurrection"], droits: "MCC", visuel: {"teinte":"#22c55e","motif":"fumee"},
    quete: {"slot":"besace","ecole":null,"traits":["eau","soin"]}
  },
  {
    id: "obj-0181", nom: "Chaussons du Lézard des Murs", rarete: "PC", type: "merveilleux", forme: "bottes",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Escalade 6 m sur les surfaces sèches ; 1/jour : marcher au plafond pendant 1 min",
    description: "Des chaussons souples à semelle granuleuse. Ils accrochent la pierre sèche comme les pattes d'un lézard, et une fois par jour ils permettent même de traverser une salle la tête en bas.",
    effets: [{"k":"deplacement","v":"escalade","n":6},{"k":"deplacement","v":"plafond 1 min, 1/jour"}],
    elements: [], tags: ["exploration"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":["escalade"]}
  },
  {
    id: "obj-0182", nom: "Gobelet du Bon Conseiller", rarete: "C", type: "merveilleux", forme: "chope",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Boire de l'eau dedans : +1 au prochain test de Perspicacité dans l'heure",
    description: "Les juges de paix d'Ashnard y boivent avant d'entendre les plaignants. L'eau qu'on y verse éclaircit l'esprit et aiguise le jugement, juste assez pour sentir qui ment.",
    effets: [{"k":"bonus","v":"Perspicacité, 1 h","n":1}],
    elements: ["psychique"], tags: ["justice"], droits: "MCC", visuel: {"teinte":"#bae6fd","motif":"yeux"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0183", nom: "Prisme des Leçons Gravées", rarete: "TR", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "Contient 6 sorts (niveau 3 max), utilisables comme les vôtres. Vous connaissez 2 sorts mineurs de plus. 3/aube : lancer un sort sans gestes ni paroles",
    description: "Un cristal taillé où des lignes d'écriture tournent lentement. C'est le cahier d'études d'une novice de Sélvane, que tout lanceur de sorts peut feuilleter en pensée.",
    effets: [{"k":"sort","v":"6 sorts gravés"},{"k":"sort","v":"2 sorts mineurs"},{"k":"utilitaire","v":"sort sans gestes ni paroles"}],
    elements: ["psychique"], tags: ["savoir","selvane"], droits: "MCC", visuel: {"teinte":"#a5f3fc","motif":"rayons","variante":"ovale"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0184", nom: "Chandelle des Fidèles", rarete: "TR", type: "merveilleux", forme: "chandelle",
    usage: "charges", charges: {"max":1,"recharge":"jamais"}, harmonisation: true,
    resume: "Allumée : 6 h de lumière à 9 m ; les alliés de même foi y gagnent +1d4 aux attaques et sauvegardes. Ou la souffler pour appeler un portail vers un temple",
    description: "Un gros cierge de cire d'abeille, marqué du signe d'un dieu. Sa flamme rassemble les croyants autour d'elle ; mouchée d'un souffle, elle ouvre une porte vers le sanctuaire de sa foi.",
    effets: [{"k":"bonus_attaque","v":"alliés de même foi, 1d4"},{"k":"bonus_save","v":"alliés de même foi, 1d4"},{"k":"deplacement","v":"portail vers un temple"}],
    elements: ["radiant"], tags: ["foi","consommable"], droits: "MCC", visuel: {"teinte":"#fde047","motif":"flammes"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0185", nom: "Sabre du Vent Pressé", rarete: "TR", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Sabre +2. Action bonus : une attaque de plus. Votre vitesse augmente de 3 m et vous ne provoquez pas d'attaque en vous retirant",
    description: "Une lame courbe et légère, qui siffle même rangée. Le vent pousse le bras de son porteur : deux coups là où d'autres n'en portent qu'un, puis un pas de côté avant la riposte.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"utilitaire","v":"attaque supplémentaire"},{"k":"deplacement","v":"vitesse","n":3}],
    elements: ["air"], tags: ["vitesse"], droits: "MCC", visuel: {"teinte":"#bae6fd","motif":"plumes"},
    quete: {"slot":"main","ecole":null,"traits":["vitesse"]}
  },
  {
    id: "obj-0186", nom: "Cisailles du Fil Coupé", rarete: "TR", type: "merveilleux", forme: "ciseaux",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Utilisées comme arme légère : +2d4 force. 1/aube : vos coups critiques sur 18-20 pendant 1 min contre une même créature",
    description: "De longues cisailles d'argent noirci, qui coupent l'air avec un bruit de fil qu'on tranche. On dit qu'elles ont appartenu à une fileuse de destins, et qu'elles savent où couper.",
    effets: [{"k":"degats","v":"force 2d4"},{"k":"bonus_degats","v":"critique 18-20, 1 min"}],
    elements: ["force"], tags: ["destin"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"lune"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0187", nom: "Clef-Rapière du Geôlier", rarete: "R", type: "merveilleux", forme: "cle",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : ouvre une serrure non magique ; action bonus : devient une rapière +1 qui inflige +1d4 force pendant 1 h",
    description: "Un geôlier las des évasions fit fondre son trousseau pour en tirer une seule clé. Elle ouvre ce qu'il faut ouvrir, et quand un prisonnier s'en prend à lui, elle s'allonge en une fine lame.",
    effets: [{"k":"utilitaire","v":"ouvre une serrure, 1/jour"},{"k":"bonus_attaque","v":"rapière","n":1},{"k":"degats","v":"force","n":"1d4"}],
    elements: ["force"], tags: ["serrure","arme"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"cle"},
    quete: {"slot":"besace","ecole":null,"traits":["deverrouillage"]}
  },
  {
    id: "obj-0188", nom: "Clé de la Porte Oubliée", rarete: "C", type: "merveilleux", forme: "cle",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Usage unique : ouvre une porte que vous avez déjà franchie",
    description: "Une clé de bronze sans dents. Glissée dans la serrure d'une porte qu'on a déjà passée un jour, elle prend la forme exacte qu'il faut, tourne une fois, puis tombe en poussière.",
    effets: [{"k":"utilitaire","v":"ouvre une porte déjà franchie"}],
    elements: [], tags: ["serrure","exploration"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"cle"},
    quete: {"slot":"besace","ecole":null,"traits":["deverrouillage"]}
  },
  {
    id: "obj-0189", nom: "Registre des Appels Lointains", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "3 charges/aube : une créature que vous avez invoquée gagne 2d6 PV temporaires et +2 aux attaques pendant 1 min",
    description: "Un registre de greffier où sont consignés les noms de créatures venues d'ailleurs. Celui qui en appelle une en lisant sa ligne la voit arriver plus solide et plus féroce que de coutume.",
    effets: [{"k":"invocation","v":"renfort d'une invocation : +2 attaques"},{"k":"protection","v":"PV temporaires","n":"2d6"}],
    elements: [], tags: ["invocation","savoir"], droits: "MCC", visuel: {"teinte":"#818cf8","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0190", nom: "Résine des Éternels Liens", rarete: "L", type: "merveilleux", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "1d4+2 doses : colle deux choses pour toujours en 1 min (une dose = 30 × 30 cm). Seule l'Eau des Liens Défaits la dissout",
    description: "Une résine dorée, plus épaisse que le miel, tirée d'un arbre qui ne pousse que dans les ruines. Ce qu'elle unit, aucune force ne le sépare, sauf son unique contraire.",
    effets: [{"k":"utilitaire","v":"colle permanente"}],
    elements: ["terre"], tags: ["alchimie","consommable"], droits: "MCC", visuel: {"teinte":"#fbbf24"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0191", nom: "Collier de l'Air Pur", rarete: "PC", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+2 aux sauvegardes contre les gaz et fumées ; 1/jour : respirer sans air pendant 10 min",
    description: "Un rang de perles de verre dont chacune enferme un souffle de vent des cimes. Il protège des vapeurs empoisonnées et, une fois par jour, libère assez d'air pur pour traverser une crypte enfumée.",
    effets: [{"k":"bonus_save","v":"gaz et fumées","n":2},{"k":"utilitaire","v":"respiration sans air 10 min, 1/jour"}],
    elements: ["air","poison"], tags: ["protection"], droits: "MCC", visuel: {"teinte":"#a5f3fc","motif":"fumee","variante":"collier"},
    quete: {"slot":"amulette","ecole":null,"traits":[]}
  },
  {
    id: "obj-0192", nom: "Chapelet des Braises Sœurs", rarete: "R", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":5,"recharge":"jamais"}, harmonisation: false,
    resume: "5 perles : lancée à 18 m, une perle couve 1 round puis éclate au début de votre prochain tour, 4d6 feu dans 3 m (Dextérité DD 14, moitié)",
    description: "Un collier de perles d'ambre où dorment des braises. Arrachée et jetée, une perle se pose en rougeoyant, laisse aux malins le temps de fuir… et embrase ceux qui ne l'ont pas vue.",
    effets: [{"k":"degats","v":"feu, rayon 3 m, à retardement","n":"4d6"}],
    elements: ["feu"], tags: ["explosion","consommable"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"flammes","variante":"collier"},
    quete: {"slot":"amulette","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0193", nom: "Rosaire des Sept Grâces", rarete: "R", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":4,"recharge":"aube"}, harmonisation: "prêtre, druide ou paladin",
    resume: "4 grains, chacun 1/aube en action bonus : Soin (2d6 PV) ; Bénédiction (+1d4 à 3 alliés, 1 min) ; Lumière (9 m, 1 h) ; Paix (met fin à l'effroi)",
    description: "Un rosaire de bois de cèdre dont quatre grains sont taillés dans une pierre pâle. Les pèlerins le récitent en marchant : chaque grain, effleuré au bon moment, accorde une petite grâce.",
    effets: [{"k":"soin","v":"PV","n":"2d6"},{"k":"bonus","v":"3 alliés, 1 min","n":"1d4"},{"k":"utilitaire","v":"lumière 9 m"},{"k":"soin","v":"fin de l'effroi"}],
    elements: ["radiant"], tags: ["priere"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"etoiles","variante":"collier"},
    quete: {"slot":"amulette","ecole":null,"traits":["lumiere","soin"]}
  },
  {
    id: "obj-0194", nom: "Corne du Bélier Hurlant", rarete: "R", type: "merveilleux", forme: "cor",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Cône de 9 m : 4d6 tonnerre et assourdi 1 round (Constitution DD 14, moitié) ; brise le verre ; au-delà du 1er usage du jour : 1d4 tonnerre pour vous",
    description: "Une corne torsadée qui pousse un beuglement capable de faire trembler les remparts. Elle ne se lasse jamais, mais son souffleur, lui, sent ses dents vibrer de plus en plus fort.",
    effets: [{"k":"degats","v":"tonnerre, cône 9 m","n":"4d6"},{"k":"controle","v":"assourdi 1 round"},{"k":"malediction","v":"1d4 tonnerre au porteur au-delà du 1er usage"}],
    elements: ["tonnerre"], tags: ["son"], droits: "MCC", visuel: {"teinte":"#d6d3d1","motif":"eclairs","variante":"cor"},
    quete: {"slot":"besace","ecole":null,"traits":["foudre","controle"]}
  },
  {
    id: "obj-0195", nom: "Olifant du Dernier Carré", rarete: "R", type: "merveilleux", forme: "cor",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Avantage contre l'effroi ; 1/jour : sonné, les alliés à 9 m gagnent 5 PV temporaires et l'immunité à l'effroi pendant 1 min",
    description: "On l'a retrouvé serré dans la main d'un capitaine tombé avec ses derniers hommes. Son appel ne fait pas reculer l'ennemi, mais il interdit aux siens de reculer.",
    effets: [{"k":"bonus_save","v":"contre l'effroi"},{"k":"protection","v":"alliés : 5 PV temp. et immunité à l'effroi","n":5}],
    elements: [], tags: ["guerre"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"notes","variante":"cor"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0196", nom: "Cor de Skaldheim", rarete: "C", type: "merveilleux", forme: "cor",
    usage: "charges", charges: {"max":1,"recharge":"semaine"}, harmonisation: false,
    resume: "1/semaine : un guerrier spectral apparaît 1 min, ne combat pas mais donne +1 aux attaques d'un allié adjacent",
    description: "Taillé dans la corne d'un bœuf des glaces, il appelle un écho de Skaldheim, la halle des guerriers tombés. Le spectre qui répond ne frappe plus, mais sa présence raffermit le bras de celui qu'il veille.",
    effets: [{"k":"invocation","v":"guerrier spectral 1 min"},{"k":"bonus_attaque","v":"allié adjacent","n":1}],
    elements: ["froid"], tags: ["guerre","esprit"], droits: "MCC", visuel: {"teinte":"#bfdbfe","motif":"crane","variante":"cor"},
    quete: {"slot":"besace","ecole":null,"traits":["froid"]}
  },
  {
    id: "obj-0197", nom: "Corde de la Couleuvre Grise", rarete: "R", type: "merveilleux", forme: "corde",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Corde de 9 m : action, elle se jette sur une créature à 6 m (Dextérité DD 14 ou entravée, évasion DD 14) ; sur ordre, grimpe et se noue seule",
    description: "Une corde de chanvre gris qui ondule comme une couleuvre quand on la pose au sol. Elle grimpe, se noue toute seule, et sur un ordre fond sur un fuyard pour l'enlacer.",
    effets: [{"k":"controle","v":"entravé, Dextérité DD 14"},{"k":"utilitaire","v":"grimpe et se noue seule"}],
    elements: [], tags: ["serpent"], droits: "MCC", visuel: {"teinte":"#9ca3af","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":["escalade","controle"]}
  },
  {
    id: "obj-0198", nom: "Corde du Lierre Grimpant", rarete: "PC", type: "merveilleux", forme: "corde",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "15 m ; sur un mot, grimpe seule et s'ancre jusqu'à 15 m de hauteur, avec des prises tous les 30 cm",
    description: "Une corde de fibres végétales encore vertes. Lancée vers le haut, elle pousse le long de la paroi comme du lierre, s'agrippe au sommet et se couvre de petites prises qui rendent l'ascension facile.",
    effets: [{"k":"utilitaire","v":"corde grimpante 15 m"},{"k":"deplacement","v":"escalade facilitée"}],
    elements: ["terre"], tags: ["exploration"], droits: "MCC", visuel: {"teinte":"#65a30d","motif":"lierre"},
    quete: {"slot":"besace","ecole":null,"traits":["escalade"]}
  },
  {
    id: "obj-0199", nom: "Corde de Chanvre Fidèle", rarete: "C", type: "merveilleux", forme: "corde",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "15 m ; sur un mot, se noue ou se dénoue seule jusqu'à 9 m",
    description: "Une corde de quinze mètres qui obéit à la voix. Elle se noue autour d'un piton, se défait d'elle-même une fois la descente terminée, ou serre un nœud de marin à neuf mètres de son maître.",
    effets: [{"k":"utilitaire","v":"nœuds à distance 9 m"}],
    elements: [], tags: ["exploration"], droits: "MCC", visuel: {"teinte":"#d6b98c","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0200", nom: "Sifflet du Guetteur Muet", rarete: "C", type: "merveilleux", forme: "cor",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : fait vibrer un caillou-témoin jumeau jusqu'à 1,5 km",
    description: "Un petit cor d'os livré avec un caillou poli. Quand on souffle dedans, aucun son ne sort, mais le caillou, où qu'il soit à moins d'une lieue, se met à vibrer dans la poche de celui qui le garde.",
    effets: [{"k":"communication","v":"alerte silencieuse 1,5 km"}],
    elements: [], tags: ["signal","patrouille"], droits: "MCC", visuel: {"teinte":"#e5e7eb","motif":"vagues","variante":"cor"},
    quete: {"slot":"besace","ecole":null,"traits":["discretion","communication"]}
  },
  {
    id: "obj-0201", nom: "Conque de l'Écoute", rarete: "C", type: "merveilleux", forme: "cor",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Tenue à l'oreille : entendre à travers une porte ou un mur fin ; +2 Perception auditive",
    description: "Une conque nacrée ramassée sur les grèves d'Ashnard. Collée à une porte ou à une cloison, elle porte jusqu'à l'oreille les murmures de l'autre côté.",
    effets: [{"k":"bonus","v":"Perception (ouïe)","n":2},{"k":"detection","v":"sons à travers une paroi fine"}],
    elements: ["eau"], tags: ["espionnage"], droits: "MCC", visuel: {"teinte":"#fbcfe8","motif":"vagues","variante":"conque"},
    quete: {"slot":"besace","ecole":null,"traits":["eau","detection"]}
  },
  {
    id: "obj-0202", nom: "Diadème des Astres Errants", rarete: "TR", type: "merveilleux", forme: "couronne",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: true,
    resume: "5 charges : voler à 12 m pendant 10 min (2) ; lancer 3 éclats glacés de 1d10 froid à 30 m (1) ; nuée de comètes 6d6, rayon 6 m (4)",
    description: "Trois petites comètes de glace tournent sans fin autour de ce diadème. Le porteur peut les lancer comme des pierres de fronde, ou s'élever avec elles dans une traîne bleutée.",
    effets: [{"k":"deplacement","v":"vol 10 min","n":12},{"k":"degats","v":"froid 1d10 par éclat"},{"k":"degats","v":"froid 6d6, rayon 6 m"}],
    elements: ["froid"], tags: ["astral","vol"], droits: "MCC", visuel: {"teinte":"#7dd3fc","motif":"etoiles","variante":"diademe"},
    quete: {"slot":"besace","ecole":null,"traits":["froid","vol"]}
  },
  {
    id: "obj-0203", nom: "Diadème de l'Aigreur", rarete: "R", type: "merveilleux", forme: "couronne",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Vos coups infligent +1d4 psychiques à qui vous a blessé depuis votre dernier tour ; 1/jour : regard noir, une créature effrayée 1 min (Sagesse DD 14)",
    description: "Ce cercle de fer noirci a coiffé un roi qui n'oubliait aucune offense. Son porteur rend chaque coup avec intérêt, et son regard suffit parfois à faire fuir un insolent.",
    effets: [{"k":"degats","v":"psychique contre qui vous a blessé","n":"1d4"},{"k":"controle","v":"effroi 1 min, Sagesse DD 14"}],
    elements: ["psychique"], tags: ["rancune"], droits: "MCC", visuel: {"teinte":"#7f1d1d","motif":"crane","variante":"couronne"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0204", nom: "Marteau du Coup de Tonnerre", rarete: "TR", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Marteau +1. 1/aube, en frappant le sol : onde de choc rayon 4,5 m, 4d6 tonnerre et renversé (Con DD 15, moitié sans chute)",
    description: "Un marteau de forgeron à tête de cuivre, gravé d'un nuage. Abattu sur le sol, il fait gronder la terre comme un orage qui éclate à vos pieds.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"degats","v":"tonnerre 4d6, rayon 4,5 m"},{"k":"controle","v":"renversé, Con DD 15"}],
    elements: ["tonnerre"], tags: ["orage"], droits: "MCC", visuel: {"teinte":"#f59e0b","motif":"eclairs","variante":"marteau"},
    quete: {"slot":"main","ecole":null,"traits":["foudre","controle"]}
  },
  {
    id: "obj-0205", nom: "Faux du Glas Muet", rarete: "L", type: "arme", forme: "serpe",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Faux +3, +1d8 nécrotique. Un critique vous rend 12 PV. 1/aube : un coup paralyse la cible jusqu'à son prochain tour (Sag DD 17)",
    description: "Une grande faux noire qui ne fait aucun bruit, même en fendant l'air. Les coups qu'elle porte volent un peu de vie, et son regard d'acier fige le cœur de ceux qu'elle frappe.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"degats","v":"nécrotique 1d8"},{"k":"soin","v":"critique : 12 PV"},{"k":"controle","v":"paralysé, Sag DD 17"}],
    elements: ["necrotique"], tags: ["mort"], droits: "MCC", visuel: {"teinte":"#94a3b8"},
    quete: {"slot":"main","ecole":null,"traits":["soin","controle"]}
  },
  {
    id: "obj-0206", nom: "Houlette de Solenn", rarete: "A", type: "merveilleux", forme: "baton",
    usage: "charges", charges: {"max":7,"recharge":"aube","recup":"1d6+1"}, harmonisation: true,
    resume: "Aura de calme 9 m (avantage vs charme et peur). 7 charges : soin de groupe (3), purifier (2), renvoyer un démon (2). Chaque usage : 1 chance sur 10 de fêlure",
    description: "La crosse de berger de Solenn, le dieu qui préférait les mots aux épées. Le cristal qui la couronne garde une larme qu'il versa sur la première guerre. Elle chasse les démons comme on chasse des loups, mais une fêlure court dans sa pierre : à trop la presser, une porte s'ouvre de l'autre côté.",
    effets: [{"k":"protection","v":"aura de calme 9 m : avantage contre charme et peur"},{"k":"soin","v":"soin de groupe"},{"k":"sort","v":"purification"},{"k":"controle","v":"renvoi des démons à 1 km"},{"k":"malediction","v":"fêlure : 1 chance sur 10 d'ouvrir une brèche"}],
    elements: ["radiant"], tags: ["artefact","sacre","solenn"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"cristal"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","soin","protection","controle"]}
  },
  {
    id: "obj-0207", nom: "Cruche du Tavernier Malin", rarete: "PC", type: "merveilleux", forme: "vase",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : se remplit de 2 L au choix (lait, vin, bière, vinaigre ou huile)",
    description: "Une cruche ventrue au bec ébréché, fierté d'une taverne de carrefour. Chaque matin, son propriétaire choisit ce qu'elle donnera : lait pour les enfants, vin pour les clients, huile pour la lampe.",
    effets: [{"k":"utilitaire","v":"2 L de liquide courant au choix, 1/jour"}],
    elements: [], tags: ["taverne"], droits: "MCC", visuel: {"teinte":"#fca5a5","motif":"gouttes","variante":"cruche"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0208", nom: "Dé de la Muraille Pliée", rarete: "R", type: "merveilleux", forme: "de",
    usage: "charges", charges: {"max":20,"recharge":"aube","recup":"1d10"}, harmonisation: true,
    resume: "20 charges : mur de force de 3 × 3 m, 1 min (2) ; plateforme flottante pour 2 personnes (3) ; dôme de 3 m qui arrête les projectiles (5)",
    description: "Un cube de cristal dont chaque face porte une architecture minuscule. Lancé au sol, il se déplie en murailles, en ponts ou en coupoles de force translucide, puis se replie en attendant le prochain usage.",
    effets: [{"k":"protection","v":"mur de force 3 × 3 m"},{"k":"deplacement","v":"plateforme flottante"},{"k":"protection","v":"dôme contre les projectiles"}],
    elements: ["force"], tags: ["construction"], droits: "MCC", visuel: {"teinte":"#67e8f9","motif":"rouages"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0209", nom: "Cube des Six Seuils", rarete: "L", type: "merveilleux", forme: "cube",
    usage: "charges", charges: {"max":4,"recharge":"aube","recup":"1d4"}, harmonisation: false,
    resume: "Chaque face mène à un monde. 4 charges : ouvrir une porte vers le monde d'une face, 1 min (1) ; y emmener 8 personnes (2)",
    description: "Un petit cube de pierre polie, chaque face gravée d'un paysage différent. Il suffit d'appuyer sur l'image choisie pour qu'une porte s'ouvre dans l'air, avec le vent de l'ailleurs.",
    effets: [{"k":"deplacement","v":"porte vers un autre monde"},{"k":"deplacement","v":"voyage, 8 personnes"}],
    elements: ["force"], tags: ["planaire","voyage"], droits: "MCC", visuel: {"teinte":"#818cf8"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0210", nom: "Cuirasse du Cœur de Roc", rarete: "L", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+2 CA. Résistance aux armes. Impossible à renverser ni à déplacer contre votre gré. 1/aube : dresser un mur de pierre de 9 m",
    description: "Taillée dans le flanc d'une montagne vivante, elle pèse moins lourd qu'on ne croit. Celui qui la porte devient un rempart : les coups glissent, et la terre se lève pour le protéger.",
    effets: [{"k":"bonus_ca","n":2},{"k":"resistance","v":"armes"},{"k":"protection","v":"inamovible"},{"k":"protection","v":"mur de pierre 9 m"}],
    elements: ["terre"], tags: ["forge-monts"], droits: "MCC", visuel: {"teinte":"#78716c"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0211", nom: "Dague du Scorpion Pâle", rarete: "R", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "+1 aux attaques et dégâts ; 3 charges/aube : le prochain coup inflige +1d8 poison et empoisonne jusqu'à la fin du tour suivant de la cible (Constitution DD 13)",
    description: "Une dague à lame courbe et à pommeau en forme de dard. En pressant la garde, son porteur fait perler sur le fil un venin blanc qui engourdit les membres de sa victime.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"degats","v":"poison","n":"1d8"},{"k":"controle","v":"empoisonné, Constitution DD 13"}],
    elements: ["poison"], tags: ["dague","venin"], droits: "MCC", visuel: {"teinte":"#e7e5e4","motif":"gouttes"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0212", nom: "Osselet du Tricheur Honnête", rarete: "C", type: "merveilleux", forme: "de",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Chauffe quand quelqu'un triche à un jeu de hasard à 3 m",
    description: "Ironie du sort, cet osselet appartenait à un tricheur repenti devenu croupier. Il brûle la paume de son porteur dès qu'un dé pipé roule ou qu'une carte sort d'une manche à proximité.",
    effets: [{"k":"detection","v":"triche aux jeux, 3 m"}],
    elements: [], tags: ["jeu","chance"], droits: "MCC", visuel: {"teinte":"#fef9c3","motif":"yeux"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0213", nom: "Grondeval, Marteau des Forge-Monts", rarete: "L", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: "nain ou forgeron des Forge-Monts",
    resume: "Marteau +3, lançable, revient en main (+2d6 contre les géants). 2/aube : onde qui étourdit à 6 m (Con DD 17). Gêne en plein ciel",
    description: "Grondeval fut forgé pour défendre les galeries des Forge-Monts. Il gronde comme une avalanche, mais il a gardé la peur de son maître : en plein ciel, loin de la roche, il tremble dans la main.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"degats","v":"contre les géants 2d6"},{"k":"controle","v":"étourdi, Con DD 17","n":6},{"k":"malediction","v":"gêné à ciel ouvert"}],
    elements: ["terre","tonnerre"], tags: ["forge-monts","sentient"], droits: "MCC", visuel: {"teinte":"#b45309"},
    quete: {"slot":"main","ecole":null,"traits":["foudre","controle"]}
  },
  {
    id: "obj-0214", nom: "Grimoire des Abîmes de Vharelle", rarete: "A", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":8,"recharge":"aube","recup":"1d8"}, harmonisation: "lanceur de sorts",
    resume: "Piège un démon dans ses pages (CHA DD 19). 8 charges : cercle de garde (1), pacte (2), appel d'un démon lié (3). Repos long : un captif tente la possession",
    description: "Vharelle, la mère des sorcières, nomma chaque démon qu'elle rencontra, puis les enferma un par un dans ce livre relié de cuir écailleux. Les pages griffées se tournent seules la nuit. Celui qui le lit commande aux prisonniers… tant qu'aucun ne trouve la phrase qui lui ouvre la porte de son esprit.",
    effets: [{"k":"controle","v":"emprisonner un démon (CHA DD 19)"},{"k":"protection","v":"cercle de garde"},{"k":"sort","v":"pacte infernal"},{"k":"invocation","v":"démon captif lié"},{"k":"malediction","v":"tentative de possession à chaque repos long"}],
    elements: ["ombre","feu"], tags: ["artefact","maudit","demon","vharelle"], droits: "MCC", visuel: {"teinte":"#f43f5e","motif":"griffes"},
    quete: {"slot":"besace","ecole":null,"traits":["feu","ombre","protection","controle"]}
  },
  {
    id: "obj-0215", nom: "Mâchoire de Kaldhur", rarete: "A", type: "merveilleux", forme: "collier",
    usage: "charges", charges: {"max":1,"recharge":"lune"}, harmonisation: true,
    resume: "Collier de 9 dents. Implanter une dent : pouvoir permanent tiré au sort (+1 caractéristique, sort, résistance…) et une marque. 1/lune : morsure-écho 6d6",
    description: "Kaldhur, le prêtre-roi au sourire terrible, s'arracha une dent pour chaque secret qu'il volait. Ses neuf dents pendent à ce cordon de tendon. Celui qui s'en fait poser une dans la bouche gagne un fragment de son savoir, et une part de sa faim : la mâchoire n'est jamais rassasiée.",
    effets: [{"k":"bonus_carac","v":"dent implantée (au hasard)","n":1},{"k":"sort","v":"chaque dent offre un sort"},{"k":"resistance","v":"selon la dent"},{"k":"degats","v":"morsure-écho 6d6, 1/lune"},{"k":"malediction","v":"chaque dent laisse une marque et une faim"}],
    elements: ["necrotique","psychique"], tags: ["artefact","maudit","kaldhur"], droits: "MCC", visuel: {"teinte":"#e7e5e4","motif":"dents"},
    quete: {"slot":"amulette","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0216", nom: "Masse de l'Aube Claire", rarete: "TR", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Masse +1, +1d6 radiant. Lumière à volonté sur 6 m. 1/aube : rayon de soleil en ligne de 18 m, 5d8 radiant et aveuglé (Con DD 15)",
    description: "Une masse d'or pâle, dont la tête en étoile luit comme un matin d'été. Elle éclaire les couloirs, brûle les créatures de la nuit et, levée haut, lâche un rayon de plein midi.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"degats","v":"radiant 1d6"},{"k":"degats","v":"radiant 5d8 en ligne"},{"k":"controle","v":"aveuglé, Con DD 15"}],
    elements: ["radiant"], tags: ["lumiere","soleil"], droits: "MCC", visuel: {"teinte":"#fde047","motif":"rayons"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","controle"]}
  },
  {
    id: "obj-0217", nom: "Diadème de la Flèche Ardente", rarete: "PC", type: "merveilleux", forme: "couronne",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : trait de feu, attaque de sort 18 m, 2d6 feu",
    description: "Un fin diadème d'or rouge serti d'un grenat en flamme. Son porteur peut, d'un froncement de sourcils, en libérer un trait de feu qui file droit vers sa cible.",
    effets: [{"k":"degats","v":"feu, 18 m","n":"2d6"}],
    elements: ["feu"], tags: ["combat"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"flammes","variante":"diademe"},
    quete: {"slot":"besace","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0218", nom: "Couronne de Nuée", rarete: "TR", type: "merveilleux", forme: "couronne",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Aucun dégât de chute. Action bonus : bond de brume de 6 m. 1/aube : devenir nuage 1 min (vol 9 m, résistance aux armes, ne peut attaquer)",
    description: "Un bandeau d'argent si fin qu'on dirait un fil de pluie. Une brume claire flotte au-dessus, et son porteur peut s'y fondre, glisser d'un point à l'autre ou tomber sans jamais se blesser.",
    effets: [{"k":"protection","v":"aucun dégât de chute"},{"k":"deplacement","v":"bond de brume 6 m"},{"k":"protection","v":"forme de nuage 1 min"}],
    elements: ["air"], tags: ["brume"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"fumee","variante":"bandeau"},
    quete: {"slot":"besace","ecole":null,"traits":["vol","protection"]}
  },
  {
    id: "obj-0219", nom: "Étole du Wyrm d'Argent", rarete: "L", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":4,"recharge":"aube","recup":"1d4"}, harmonisation: true,
    resume: "4 charges : soigner 5d8 (1) ; +2 CA et immunité radiante 1 min (2) ; 1/aube, souffle de lumière 6d6 radiant, cône 9 m",
    description: "Une étole d'argent fin qui scintille comme des écailles au soleil. Elle a gardé la bienveillance d'un grand wyrm d'argent : elle soigne, elle protège, et elle sait souffler une lumière brûlante.",
    effets: [{"k":"soin","v":"5d8"},{"k":"bonus_ca","v":"1 min","n":2},{"k":"immunite","v":"radiant"},{"k":"degats","v":"radiant 6d6, cône 9 m"}],
    elements: ["radiant"], tags: ["dragon"], droits: "MCC", visuel: {"teinte":"#e5e7eb"},
    quete: {"slot":"cape","ecole":null,"traits":["lumiere","soin","protection"]}
  },
  {
    id: "obj-0220", nom: "Égide de Sthérine", rarete: "L", type: "merveilleux", forme: "bouclier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Immunité à la pétrification, résistance au poison. 1/aube : réussir d'office une sauvegarde contre l'entrave ; et figer d'un regard (Con DD 17)",
    description: "Le bouclier de Sthérine, la gardienne aux cheveux de serpent, qui changeait les envahisseurs en statues. Son regard d'émail fige encore les ennemis, tandis que son porteur ne craint plus la pierre.",
    effets: [{"k":"immunite","v":"pétrification"},{"k":"resistance","v":"poison"},{"k":"protection","v":"entrave évitée"},{"k":"controle","v":"regard qui fige, Con DD 17"}],
    elements: ["poison","terre"], tags: ["gorgone"], droits: "MCC", visuel: {"teinte":"#65a30d"},
    quete: {"slot":"main_g","ecole":null,"traits":["protection","controle"]}
  },
  {
    id: "obj-0221", nom: "Élixir des Printemps Rendus", rarete: "TR", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Rajeunit de 2d4+4 ans (jamais sous 15 ans). Chaque nouvel élixir bu dans la même vie : 15 % de risque cumulé de vieillir d'autant",
    description: "Un liquide vert tendre qui sent la pluie sur l'herbe neuve. Il efface quelques hivers, mais le temps n'aime pas qu'on le vole deux fois : chaque gorgée suivante est un pari.",
    effets: [{"k":"utilitaire","v":"rajeunit de 2d4+4 ans"},{"k":"malediction","v":"risque de vieillir 15 % cumulé"}],
    elements: [], tags: ["potion","consommable","temps"], droits: "MCC", visuel: {"teinte":"#86efac","motif":"fleurs","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0222", nom: "Tisane de Mère Sorgue", rarete: "R", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Soigne 2d8 PV, met fin à une maladie et à un état au choix (aveuglé, assourdi ou empoisonné) ; avantage contre les maladies pendant 24 h",
    description: "Mère Sorgue, herboriste des Basses-Rives, ne donnait jamais sa recette. Cette tisane de thym, d'ortie et d'eau de pluie guérit les corps fatigués et chasse les maux tenaces.",
    effets: [{"k":"soin","v":"PV","n":"2d8"},{"k":"soin","v":"maladie et un état"},{"k":"bonus_save","v":"contre les maladies, 24 h"}],
    elements: [], tags: ["soin","consommable","potion"], droits: "MCC", visuel: {"teinte":"#86efac","motif":"fleurs"},
    quete: {"slot":"besace","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0223", nom: "Écusson du Rempart", rarete: "PC", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges (réaction) : réduit de 5 les dégâts d'une attaque contre vous ou un allié adjacent",
    description: "Un petit écusson de fer qu'on rive sur un bouclier ou une cuirasse. Il porte la marque d'un rempart crénelé et, au moment du coup, se dresse comme un mur entre la lame et la chair.",
    effets: [{"k":"protection","v":"dégâts −5, vous ou allié adjacent"}],
    elements: [], tags: ["protection"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"etoiles","variante":"hexa"},
    quete: {"slot":"amulette","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0224", nom: "Encensoir des Sylphes", rarete: "R", type: "merveilleux", forme: "brasier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/aube : l'encens allumé appelle un esprit du vent allié pendant 1 h (élémentaire de l'air)",
    description: "Un encensoir d'argent ajouré qu'on balance au bout d'une chaînette. Sa fumée blanche se tord, prend la forme d'un être de vent et attend, tourbillonnant, qu'on lui donne un ordre.",
    effets: [{"k":"invocation","v":"esprit du vent 1 h"}],
    elements: ["air"], tags: ["elementaire"], droits: "MCC", visuel: {"teinte":"#e0f2fe","motif":"fumee","variante":"encensoir"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0225", nom: "Fléau-Encensoir du Pèlerin", rarete: "R", type: "arme", forme: "brasier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+1d6 radiants à chaque coup ; 1/jour : nuage d'encens de 3 m pendant 1 min, les alliés dedans ont l'avantage contre l'effroi et le charme",
    description: "Les pèlerins des routes du nord portent un lourd encensoir de bronze qui sert aussi d'arme. Ses coups brûlent d'une lumière sainte, et sa fumée garde les esprits clairs.",
    effets: [{"k":"degats","v":"radiant","n":"1d6"},{"k":"protection","v":"avantage contre effroi et charme, 3 m"}],
    elements: ["radiant"], tags: ["priere"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"fumee","variante":"encensoir"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","protection"]}
  },
  {
    id: "obj-0226", nom: "Lame du Fil Parfait", rarete: "TR", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Épée +1. Contre les objets : dégâts doublés. Sur 20 naturel : +3d8 tranchant ; deux 20 de suite sur la même cible : blessure grave (au choix du MJ)",
    description: "Le tranchant de cette épée est si fin qu'il disparaît vu de face. Elle coupe une chaîne comme une ficelle, et, quand le coup est parfait, elle laisse une blessure qui ne s'oublie pas.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"degats","v":"objets : dégâts doublés"},{"k":"degats","v":"tranchant 3d8 sur 20"}],
    elements: [], tags: ["tranchant"], droits: "MCC", visuel: {"teinte":"#e5e7eb","motif":"rayons"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0227", nom: "Lame de la Forge Vive", rarete: "R", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges/aube : action bonus, la lame rougeoie 1 min : +1d8 feu, lumière sur 6 m et résistance au froid",
    description: "Cette épée n'a jamais vraiment refroidi depuis sa trempe. Sur un mot, elle reprend la couleur du métal en fusion : elle éclaire, réchauffe son porteur et mord ses ennemis d'une brûlure profonde.",
    effets: [{"k":"degats","v":"feu","n":"1d8"},{"k":"utilitaire","v":"lumière 6 m"},{"k":"resistance","v":"froid (lame active)"}],
    elements: ["feu"], tags: ["forge"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"flammes"},
    quete: {"slot":"main","ecole":null,"traits":["feu","lumiere","protection"]}
  },
  {
    id: "obj-0228", nom: "Épée Volante de Skaldheim", rarete: "TR", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "Épée +1. Action bonus : elle vole et attaque seule à 9 m pendant 3 tours, une fois par tour, puis revient ; 3/aube",
    description: "Les guerriers tombés de Skaldheim se battent encore, dit-on, à travers leurs lames. Lâchée en l'air, celle-ci tournoie vers l'ennemi et frappe d'elle-même avant de regagner la main de son porteur.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"utilitaire","v":"attaque seule 3 tours","n":9}],
    elements: ["force"], tags: ["skaldheim","animee"], droits: "MCC", visuel: {"teinte":"#93c5fd","motif":"plumes"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0229", nom: "Parjure, lame de Sérak", rarete: "A", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "Épée longue +2, critique sur 18-20, +2d12 contre les morts-vivants, +1d8 initiative. 3/aube : foudre, parole d'autorité, coup fatal. Doit boire le sang",
    description: "Sérak forgea cette lame pour servir une liche, puis la retourna contre son maître. Depuis, l'épée pense, juge et réclame : tirée du fourreau, elle doit goûter le sang avant la fin de la minute, ou elle impose sa volonté à celui qui la tient. Elle hait Ulthaar plus que tout au monde.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"utilitaire","v":"critique sur 18-20"},{"k":"degats","v":"morts-vivants +2d12"},{"k":"bonus","v":"initiative","n":8},{"k":"sort","v":"foudre, parole d'autorité, coup fatal"},{"k":"malediction","v":"doit boire le sang sous 1 min (CHA DD 16)"}],
    elements: ["foudre"], tags: ["artefact","sentient","maudit","serak","ulthaar"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"sang"},
    quete: {"slot":"main","ecole":null,"traits":["foudre"]}
  },
  {
    id: "obj-0230", nom: "Lame de Veille-Lune", rarete: "C", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Plantée au sol pendant votre sommeil : vous réveille si un intrus approche à 9 m",
    description: "Une épée à la garde en croissant, prisée des voyageurs solitaires. Plantée près du feu de camp, elle veille à la place de son maître et le tire du sommeil d'un tintement clair quand quelqu'un approche.",
    effets: [{"k":"detection","v":"alarme de camp 9 m"}],
    elements: [], tags: ["veille","voyage"], droits: "MCC", visuel: {"teinte":"#c7d2fe","motif":"lune"},
    quete: {"slot":"main","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0231", nom: "Épée de la Riposte Juste", rarete: "L", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Épée +3. Réaction : quand on vous blesse au contact, riposte avec avantage ; ce coup ignore résistances et immunités",
    description: "Neuf lames jumelles furent forgées pour un ordre de justiciers, chacune portant une vertu. Celle-ci ne frappe jamais la première, mais ne laisse jamais un coup sans réponse.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"utilitaire","v":"riposte avec avantage"},{"k":"degats","v":"ignore résistances"}],
    elements: [], tags: ["justice"], droits: "MCC", visuel: {"teinte":"#93c5fd"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0232", nom: "Lame des Voies d'Ailleurs", rarete: "L", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Épée +3. Elle blesse les créatures éthérées. 1/aube : vous emportez la cible touchée avec vous vers un autre monde pendant 1 min",
    description: "Une épée dont la lame semble faite de plusieurs reflets superposés. Elle frappe entre les mondes, et d'un coup bien placé, elle emporte son adversaire dans un ailleurs où lui seul est perdu.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"degats","v":"touche l'éthéré"},{"k":"deplacement","v":"emporte la cible ailleurs 1 min"}],
    elements: ["force"], tags: ["planaire"], droits: "MCC", visuel: {"teinte":"#a5b4fc"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0233", nom: "Épée du Loup Gris", rarete: "R", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Chaque coup consécutif sur la même cible ajoute +1d4 (jusqu'à +3d4) ; changer de cible remet le bonus à zéro",
    description: "Le loup ne lâche pas sa proie. Cette épée à la garde en forme de crocs non plus : plus on s'acharne sur un même adversaire, plus elle mord profondément.",
    effets: [{"k":"degats","v":"cumulatif sur la même cible, max +3d4","n":"1d4"}],
    elements: [], tags: ["loup","traque"], droits: "MCC", visuel: {"teinte":"#9ca3af","motif":"lune"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0234", nom: "Épée de l'Aube Claire", rarete: "R", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+1, finesse ; lumière sur 6 m sur commande ; +1d6 radiants contre morts-vivants et créatures d'ombre ; 1/jour : un éclat aveugle une cible 1 round",
    description: "Sa lame est d'un acier si pâle qu'on la dirait taillée dans le premier rayon du matin. Elle éclaire les cryptes, brûle les morts qui marchent et, une fois par jour, jette un éclat de soleil au visage d'un ennemi.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"degats","v":"radiant contre morts-vivants et ombres","n":"1d6"},{"k":"controle","v":"aveuglé 1 round, 1/jour"}],
    elements: ["radiant"], tags: ["lumiere","soleil"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"etoiles"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","controle"]}
  },
  {
    id: "obj-0235", nom: "Lame de la Rancune Tenace", rarete: "PC", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+1 dégâts contre la dernière créature qui vous a blessé ; maudite : dégainée hors combat, −2 aux tests de Charisme",
    description: "Une épée à la garde noircie qui n'oublie jamais une blessure. Elle frappe plus fort celui qui a fait saigner son porteur — mais hors du combat elle ne supporte pas d'être tirée sans raison, et son humeur sombre se lit sur le visage de qui la tient.",
    effets: [{"k":"bonus_degats","v":"contre le dernier agresseur","n":1},{"k":"malediction","v":"−2 Charisme si dégainée hors combat"}],
    elements: ["necrotique"], tags: ["maudit"], droits: "MCC", visuel: {"teinte":"#991b1b","motif":"crane"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0236", nom: "Lame Sangsue", rarete: "R", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Réduire une créature à 0 PV vous donne 2d6 PV temporaires ; sur un critique : +1d8 nécrotique",
    description: "Une lame noire veinée de rouge, qui semble respirer. Chaque adversaire qu'elle abat lui cède ce qui lui restait de souffle, et elle le partage, à contrecœur, avec son porteur.",
    effets: [{"k":"protection","v":"PV temporaires sur un ennemi abattu","n":"2d6"},{"k":"degats","v":"nécrotique sur critique","n":"1d8"}],
    elements: ["necrotique"], tags: ["vampirique"], droits: "MCC", visuel: {"teinte":"#991b1b","motif":"gouttes"},
    quete: {"slot":"main","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0237", nom: "Fil du Couperet Clair", rarete: "L", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Épée +3, ignore la résistance aux tranchants. Sur 20 naturel : la tête tombe (si la créature en a une) ; sinon +8d8 tranchant",
    description: "Une épée si fine qu'elle chante en tranchant l'air. On raconte qu'elle n'a jamais eu besoin d'un second coup : le premier, quand il est parfait, termine tous les combats.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"degats","v":"décapitation sur 20 (sinon 8d8)"}],
    elements: [], tags: ["tranchant"], droits: "MCC", visuel: {"teinte":"#e5e7eb"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0238", nom: "Éventail du Zéphyr Moqueur", rarete: "PC", type: "merveilleux", forme: "eventail",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : souffle de 9 m (éteint des flammes, soulève un objet léger ou repousse une créature Petite de 3 m, Force DD 12)",
    description: "Un éventail de soie peinte d'un petit génie aux joues gonflées. D'un coup de poignet, il libère un souffle espiègle qui souffle les chandelles, envole les chapeaux et bouscule les petites créatures.",
    effets: [{"k":"controle","v":"repousse une Petite créature, Force DD 12"},{"k":"utilitaire","v":"souffle 9 m"}],
    elements: ["air"], tags: ["farce"], droits: "MCC", visuel: {"teinte":"#f9a8d4","motif":"plumes"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0239", nom: "Lame de Givre-Serre", rarete: "TR", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Épée +1, +2d4 froid. Résistance au feu. 1/aube, dégainée : souffle glacé qui éteint toute flamme non magique à 12 m et gèle l'eau",
    description: "Une épée d'acier bleuté, toujours couverte de buée. Elle mord la chair d'un froid d'hiver, et son simple éclat suffit à étouffer les feux d'un camp entier.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"degats","v":"froid 2d4"},{"k":"resistance","v":"feu"},{"k":"utilitaire","v":"éteint les flammes à 12 m"}],
    elements: ["froid"], tags: ["hiver"], droits: "MCC", visuel: {"teinte":"#bae6fd","motif":"etoiles"},
    quete: {"slot":"main","ecole":null,"traits":["froid","protection"]}
  },
  {
    id: "obj-0240", nom: "Fers du Vent d'Ouest", rarete: "R", type: "merveilleux", forme: "fer",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "4 fers : la monture ferrée gagne +6 m de vitesse et peut forcer la marche 4 h de plus sans s'épuiser",
    description: "Quatre fers d'argent battu, gravés d'une plume. Les chevaux qui les portent semblent poussés par le vent d'ouest : ils galopent plus vite et plus longtemps que toute autre monture.",
    effets: [{"k":"deplacement","v":"monture +6 m","n":6},{"k":"protection","v":"monture : marche forcée sans épuisement"}],
    elements: ["air"], tags: ["monture"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"plumes"},
    quete: {"slot":"besace","ecole":null,"traits":["protection","vitesse"]}
  },
  {
    id: "obj-0241", nom: "Fers du Souffle Léger", rarete: "TR", type: "merveilleux", forme: "fer",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Ferrée, une monture marche au-dessus de l'eau, de la boue et de la lave, sans laisser de trace ; +3 m de vitesse ; 10 h de route sans fatigue",
    description: "Quatre fers d'argent ciselés de nuages. La monture qui les porte foule à peine le sol : elle passe les rivières sans se mouiller et galope une journée entière sans souffler.",
    effets: [{"k":"deplacement","v":"marche sur l'eau et la lave"},{"k":"deplacement","v":"vitesse","n":3},{"k":"protection","v":"10 h sans fatigue"}],
    elements: ["air"], tags: ["monture"], droits: "MCC", visuel: {"teinte":"#e0f2fe","motif":"plumes"},
    quete: {"slot":"besace","ecole":null,"traits":["protection","vitesse"]}
  },
  {
    id: "obj-0242", nom: "Corbeau d'Étain du Messager", rarete: "PC", type: "merveilleux", forme: "figurine",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : devient un corbeau éclaireur 1 h ; vous voyez par ses yeux jusqu'à 1,5 km",
    description: "Une statuette d'étain d'un corbeau aux ailes repliées. Jetée en l'air, elle prend vie et part en reconnaissance au-dessus des collines, tandis que son maître voit le pays défiler par ses yeux.",
    effets: [{"k":"invocation","v":"corbeau éclaireur 1 h"},{"k":"vision","v":"par les yeux du corbeau, 1,5 km"}],
    elements: ["air"], tags: ["eclaireur"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"plumes","variante":"bete"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0243", nom: "Loriot d'Or Chanteur", rarete: "L", type: "merveilleux", forme: "figurine",
    usage: "charges", charges: {"max":1,"recharge":"semaine"}, harmonisation: false,
    resume: "1/semaine : la figurine devient un loriot d'or 12 h ; son chant soigne 1d8 PV à tous les alliés à 9 m chaque heure et réveille les endormis",
    description: "Un petit oiseau d'or massif, aux plumes ciselées une à une. Posé sur un rebord, il s'anime et chante : sa mélodie apaise les blessures, chasse les cauchemars et réveille ceux qu'un sort a endormis.",
    effets: [{"k":"soin","v":"1d8 par heure, alliés à 9 m"},{"k":"protection","v":"réveille les endormis"}],
    elements: ["radiant"], tags: ["oiseau","musique"], droits: "MCC", visuel: {"teinte":"#facc15"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","soin","protection"]}
  },
  {
    id: "obj-0244", nom: "Ménagerie de Terre Cuite", rarete: "C", type: "merveilleux", forme: "figurine",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : une figurine devient une bête d'argile de 30 cm, 1 h (porte 1 kg, fait diversion)",
    description: "Une boîte de figurines d'argile : bœuf, chat, renard, hibou. Une fois par jour, l'une d'elles s'anime pour une heure, assez forte pour porter un paquet ou assez vive pour distraire un garde.",
    effets: [{"k":"invocation","v":"bête d'argile 1 h"}],
    elements: ["terre"], tags: ["compagnon"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"etoiles","variante":"bete"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0245", nom: "Ampoule du Sang Ardent", rarete: "PC", type: "merveilleux", forme: "fiole",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "ensorceleur",
    resume: "1/jour : en lançant un sort, subir 1d6 nécrotiques pour ajouter +1d6 à ses dégâts",
    description: "Une ampoule de cristal rouge où pulse une goutte de sang qui n'est pas tout à fait le vôtre. Les ensorceleurs y puisent un surcroît de puissance, au prix d'un peu de leur propre vie.",
    effets: [{"k":"degats","v":"bonus au sort, 1/jour","n":"1d6"},{"k":"malediction","v":"coût 1d6 nécrotiques"}],
    elements: ["necrotique"], tags: ["ensorceleur","sang"], droits: "MCC", visuel: {"teinte":"#dc2626","motif":"gouttes","variante":"ampoule"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0246", nom: "Gourde de Fer des Geôliers", rarete: "L", type: "merveilleux", forme: "vase",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Enferme une créature venue d'un autre monde à 18 m (Sag DD 18). Relâchée, elle vous sert 1 h puis part. Une seule prisonnière à la fois",
    description: "Une gourde de fer froid, bouchée d'un sceau de plomb. Les geôliers des mondes s'en servaient pour ramener les fugitifs. Parfois, quelque chose cogne encore contre la paroi.",
    effets: [{"k":"controle","v":"emprisonne un être extraplanaire, Sag DD 18"},{"k":"invocation","v":"prisonnière au service 1 h"}],
    elements: ["force"], tags: ["prison","planaire"], droits: "MCC", visuel: {"teinte":"#6b7280","variante":"carafe"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0247", nom: "Fléau de Nyrkhalé", rarete: "L", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Fléau +3 à cinq chaînes : +1d6 feu, froid, foudre, acide et poison (un par chaîne, au choix). 1/aube : souffle des cinq gueules, cône 18 m, 12d6",
    description: "Nyrkhalé, la reine-dragon aux écailles de toutes les couleurs, offrit ce fléau à son champion. Chaque chaîne porte un élément différent, et ensemble elles crachent un souffle que rien ne contient.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"degats","v":"élément au choix 1d6"},{"k":"degats","v":"souffle 12d6, cône 18 m"}],
    elements: ["feu","froid","foudre","acide","poison"], tags: ["dragon","nyrkhale"], droits: "MCC", visuel: {"teinte":"#e11d48","variante":"fleau"},
    quete: {"slot":"main","ecole":null,"traits":["feu","froid","foudre"]}
  },
  {
    id: "obj-0248", nom: "Fléau de la Peste Grise", rarete: "R", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "+1 attaque et dégâts ; 3 charges/aube : sur un coup, Constitution DD 14 ou 1d6 nécrotiques à chacun de ses tours (sauvegarde en fin de tour)",
    description: "Les têtes de ce fléau sont rongées d'une moisissure grise qui ne meurt jamais. Le coup lui-même n'est qu'un début : la pourriture s'installe dans la plaie et continue de ronger.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"degats","v":"nécrotique continu, Constitution DD 14","n":"1d6"}],
    elements: ["necrotique","poison"], tags: ["maladie"], droits: "MCC", visuel: {"teinte":"#a3a3a3","motif":"champignons","variante":"fleau"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0249", nom: "Trait du Retour Sage", rarete: "C", type: "arme", forme: "fleche",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Si elle est perdue, la flèche revient dans votre carquois à l'aube",
    description: "Une flèche à l'empennage gris marquée d'une rune de retour. Perdue dans un fourré, plantée dans un ennemi ou tombée dans un ravin, elle reparaît chaque matin dans le carquois de son archer.",
    effets: [{"k":"utilitaire","v":"revient à l'aube"}],
    elements: [], tags: ["archer"], droits: "MCC", visuel: {"teinte":"#a7f3d0","motif":"plumes","variante":"fleche"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0250", nom: "Flèche du Nom Gravé", rarete: "TR", type: "arme", forme: "fleche",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Gravez une espèce sur la flèche : contre elle, +5d10 perforant (Con DD 16 pour moitié). Usage unique : elle s'éteint après avoir touché",
    description: "Une flèche noire au fût lisse, prête à recevoir un nom. Celui qu'on y grave devient sa seule cible : elle ne vit que pour ce coup, et retombe ensuite comme une simple baguette.",
    effets: [{"k":"degats","v":"perforant 5d10 contre l'espèce gravée"}],
    elements: [], tags: ["consommable","traque"], droits: "MCC", visuel: {"teinte":"#1f2937","motif":"crane","variante":"fleche"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0251", nom: "Pipeau des Gouttières", rarete: "PC", type: "merveilleux", forme: "instrument",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: true,
    resume: "3 charges : appelle 1d4 chats des toits (300 m) qui chassent la vermine ou font diversion 1 h",
    description: "Un pipeau de fer-blanc cabossé, cher aux gamins des bas quartiers. Sa mélodie grinçante attire les chats errants, qui vident une cave de ses rats ou sèment le chaos dans une cuisine au bon moment.",
    effets: [{"k":"invocation","v":"1d4 chats, 1 h"}],
    elements: [], tags: ["animaux","ville"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"notes","variante":"flute"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0252", nom: "Flûte du Vent des Tombes", rarete: "PC", type: "merveilleux", forme: "instrument",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: false,
    resume: "3 charges : les créatures choisies à 9 m (Sagesse DD 13) ont un désavantage à leur prochaine attaque",
    description: "Taillée dans un os poli, elle siffle comme le vent entre les pierres tombales. Ceux qui l'entendent sentent un frisson leur courir dans le dos, assez pour trembler au moment de frapper.",
    effets: [{"k":"controle","v":"désavantage prochaine attaque, 9 m, Sag DD 13"}],
    elements: ["necrotique"], tags: ["peur","musique"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"crane","variante":"flute"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0253", nom: "Tour-Dé d'Orvane", rarete: "R", type: "merveilleux", forme: "tour",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : un dé de pierre devient une tour de 6 × 6 m sur 9 m (2 étages, porte au mot de passe) ; les créatures présentes sont repoussées sans dégât",
    description: "Orvane, bâtisseuse des marches de l'Est, ne voyageait jamais sans ce petit dé gris. Posé au sol avec le mot juste, il pousse en une tour solide où toute une compagnie passe la nuit à l'abri.",
    effets: [{"k":"protection","v":"tour de pierre, murs 80 PV"},{"k":"utilitaire","v":"abri pour une compagnie"}],
    elements: ["terre"], tags: ["construction","voyage"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"rouages"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0254", nom: "Fouet de la Salamandre", rarete: "R", type: "arme", forme: "fouet",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+1, allonge 4,5 m ; 1/jour : lasso de feu, 2d6 feu et la cible ne peut s'éloigner à plus de 4,5 m de vous jusqu'à la fin de son tour",
    description: "Une lanière de peau de salamandre qui ne se consume pas. Elle claque en laissant des étincelles et, une fois par jour, s'embrase pour enlacer sa cible dans une boucle brûlante.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"degats","v":"feu","n":"2d6"},{"k":"controle","v":"attaché par le lasso 1 tour"}],
    elements: ["feu"], tags: ["fouet"], droits: "MCC", visuel: {"teinte":"#ea580c","motif":"flammes"},
    quete: {"slot":"main","ecole":null,"traits":["feu","controle"]}
  },
  {
    id: "obj-0255", nom: "Fouet du Pêcheur d'Hommes", rarete: "R", type: "arme", forme: "fouet",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 ; au lieu d'infliger des dégâts, saisit une arme ou un objet tenu (Force DD 14 ou lâché et ramené dans votre main)",
    description: "Un batelier des Sept Rivières en tirait ses passagers tombés à l'eau. Les brigands ont vite appris qu'il savait aussi leur arracher la lame des mains d'un claquement sec.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"controle","v":"désarme, Force DD 14"}],
    elements: [], tags: ["fouet","desarmement"], droits: "MCC", visuel: {"teinte":"#a16207","motif":"vagues"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0256", nom: "Éclat du Ciel Vide", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "ensorceleur",
    resume: "Focaliseur ; 3 charges/aube : après avoir lancé un sort de niveau 1 ou plus, vol de 6 m jusqu'à la fin du tour",
    description: "Une pierre noire où brillent des points d'argent, tombée d'un ciel sans étoiles. Les ensorceleurs qui la portent sentent la magie les soulever : chaque sort lancé leur donne un instant d'apesanteur.",
    effets: [{"k":"deplacement","v":"vol 6 m après un sort","n":6}],
    elements: ["force"], tags: ["etoiles","focaliseur"], droits: "MCC", visuel: {"teinte":"#a5b4fc","motif":"etoiles","variante":"perle"},
    quete: {"slot":"besace","ecole":null,"traits":["vol"]}
  },
  {
    id: "obj-0257", nom: "Éclat des Quatre Vents", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "ensorceleur",
    resume: "Focaliseur ; 3 charges/aube, après un sort de niveau 1+ : Rafale (un allié à 3 m, +3 m de vitesse), Braise (+1d6 feu à une cible) ou Givre (vitesse -3 m)",
    description: "Un cristal où tourbillonnent quatre couleurs, prélevé au cœur d'une tempête élémentaire. L'ensorceleur qui y fait passer sa magie en garde un souffle de vent, une étincelle ou une pincée de givre.",
    effets: [{"k":"deplacement","v":"allié +3 m","n":3},{"k":"degats","v":"feu","n":"1d6"},{"k":"controle","v":"vitesse -3 m"}],
    elements: ["air","feu","froid"], tags: ["focaliseur","elementaire"], droits: "MCC", visuel: {"teinte":"#5eead4","motif":"spirale","variante":"coussin"},
    quete: {"slot":"besace","ecole":null,"traits":["feu","froid","controle","vitesse"]}
  },
  {
    id: "obj-0258", nom: "Éclat des Cieux Ordonnés", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "ensorceleur",
    resume: "Focaliseur ; 3 charges/aube, après un sort de niveau 1+ : un allié touché gagne +1 CA, ou un ennemi touché perd sa réaction, jusqu'à votre prochain tour",
    description: "Une gemme parfaitement taillée, aux facettes alignées comme les rouages d'une horloge céleste. Elle imprime à la magie un ordre implacable : un bouclier pour l'ami, des chaînes pour l'ennemi.",
    effets: [{"k":"bonus_ca","v":"allié, 1 tour","n":1},{"k":"controle","v":"pas de réaction 1 tour"}],
    elements: ["radiant"], tags: ["focaliseur"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"rouages","variante":"ovale"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","controle"]}
  },
  {
    id: "obj-0259", nom: "Éclat du Bois-Rêvant", rarete: "PC", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "ensorceleur",
    resume: "1/jour : en lançant un sort, gagner 1d4+2 PV temporaires et un effet féerique inoffensif (fleurs, papillons, rires)",
    description: "Un éclat de cristal vert ramassé à la lisière du Bois-Rêvant, ce pays de brumes où dansent les esprits des fleurs. Il rend la magie de son porteur un peu fantasque — et un peu protectrice.",
    effets: [{"k":"protection","v":"PV temporaires 1d4+2, 1/jour"},{"k":"utilitaire","v":"effet féerique cosmétique"}],
    elements: [], tags: ["fee","ensorceleur"], droits: "MCC", visuel: {"teinte":"#4ade80","motif":"fleurs","variante":"goutte"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0260", nom: "Éclat du Val-Cendré", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "ensorceleur",
    resume: "Focaliseur ; 3 charges/aube, après un sort de niveau 1+ : une cible du sort, voilée de cendre, ne voit pas au-delà de 9 m pendant 1 tour",
    description: "Une pierre grise et tiède, ramassée dans le Val-Cendré, ce reflet triste du monde où tout a la couleur des braises éteintes. Elle laisse dans le sillage des sorts une poussière qui brouille la vue.",
    effets: [{"k":"controle","v":"vue limitée à 9 m, 1 tour"}],
    elements: ["ombre","necrotique"], tags: ["focaliseur","val-cendre"], droits: "MCC", visuel: {"teinte":"#9ca3af","motif":"fumee","variante":"goutte"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre","controle"]}
  },
  {
    id: "obj-0261", nom: "Éclat de l'Outre-Ciel", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "ensorceleur",
    resume: "Focaliseur ; 3 charges/aube, après un sort de niveau 1+ : une cible du sort subit 2d4 psychiques et perd sa réaction (Sagesse, DD de vos sorts)",
    description: "Une gemme d'un violet impossible, venue de l'Outre-Ciel, ce lieu qui n'existe qu'au-delà des étoiles. Quand on la tient longtemps, on entend des voix qui comptent à rebours dans une langue inconnue.",
    effets: [{"k":"degats","v":"psychique","n":"2d4"},{"k":"controle","v":"pas de réaction"}],
    elements: ["psychique"], tags: ["focaliseur","outre-ciel"], droits: "MCC", visuel: {"teinte":"#c084fc","motif":"yeux","variante":"oeil"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0262", nom: "Fronde des Petits Bergers", rarete: "C", type: "arme", forme: "fronde",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 dégâts contre les créatures de taille Grande ou plus",
    description: "Les bergers des hauts plateaux s'en servent pour éloigner les ogres et les ours. Les pierres qu'elle lance frappent plus fort à mesure que la cible est grande.",
    effets: [{"k":"bonus_degats","v":"contre Grande taille ou plus","n":1}],
    elements: [], tags: ["berger"], droits: "MCC", visuel: {"teinte":"#d6d3d1","motif":"etoiles"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0263", nom: "Poings du Wyrm Cogneur", rarete: "TR", type: "merveilleux", forme: "gants",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Coups de poing +1d8 force. Résistance à l'élément du wyrm (au choix à l'harmonisation). 1/aube : coup allongé à 6 m qui renverse (For DD 15)",
    description: "Des gantelets à écailles, dont les jointures sont des crocs. Ils frappent avec le poids d'une queue de dragon, et une fois par jour, le coup part bien plus loin que le bras.",
    effets: [{"k":"degats","v":"force 1d8"},{"k":"resistance","v":"élément choisi"},{"k":"controle","v":"renversé à 6 m, For DD 15"}],
    elements: ["force"], tags: ["dragon","pugilat"], droits: "MCC", visuel: {"teinte":"#ea580c","motif":"flammes","variante":"gantelet"},
    quete: {"slot":"besace","ecole":null,"traits":["protection","controle"]}
  },
  {
    id: "obj-0264", nom: "Gantelets du Fendeur de Bûches", rarete: "PC", type: "merveilleux", forme: "gants",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+2 aux tests et sauvegardes de Force ; +1 dégâts avec une arme de corps à corps tenue à deux mains",
    description: "Des gantelets de cuir épais renforcés de plaques de fer, hérités d'un bûcheron des forêts du nord qu'on disait capable d'abattre un chêne en trois coups. Ils prêtent à leur porteur un peu de ce bras légendaire.",
    effets: [{"k":"bonus","v":"tests et sauvegardes de Force","n":2},{"k":"bonus_degats","v":"arme à deux mains","n":1}],
    elements: [], tags: ["force"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"rouages","variante":"gantelet"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0265", nom: "Mitaines de l'Ombre-Doigts", rarete: "PC", type: "merveilleux", forme: "gants",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+3 Escamotage ; un objet de 500 g max tenu en main devient invisible",
    description: "Des mitaines noires qui laissent les doigts libres. Ce qu'on tient dans leur paume — une bourse, une clé, une lettre — devient invisible tant que la main reste fermée dessus.",
    effets: [{"k":"bonus","v":"Escamotage","n":3},{"k":"invisibilite","v":"objet tenu (500 g max)"}],
    elements: ["ombre"], tags: ["voleur"], droits: "MCC", visuel: {"teinte":"#475569","motif":"yeux","variante":"mitaine"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre","discretion"]}
  },
  {
    id: "obj-0266", nom: "Gants à Ventouses de Rainette", rarete: "PC", type: "merveilleux", forme: "gants",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Escalade 6 m, même sur parois lisses ou mouillées ; +2 Athlétisme pour nager",
    description: "Taillés dans une peau verte et souple, leurs bouts de doigts collent à la pierre polie comme au verre mouillé. Dans l'eau, ils s'élargissent en palmes discrètes.",
    effets: [{"k":"deplacement","v":"escalade","n":6},{"k":"bonus","v":"Athlétisme (nage)","n":2}],
    elements: ["eau"], tags: ["exploration"], droits: "MCC", visuel: {"teinte":"#4ade80","motif":"gouttes","variante":"bandes"},
    quete: {"slot":"besace","ecole":null,"traits":["eau","nage","escalade"]}
  },
  {
    id: "obj-0267", nom: "Gants du Fauconnier", rarete: "PC", type: "merveilleux", forme: "gants",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+2 CA contre les projectiles tant que vous avez une main libre",
    description: "Des gants épais de fauconnier, tannés par les serres. Ils ont appris à saisir l'oiseau au vol, et leur porteur dévie d'un revers les flèches et les pierres qui le visent.",
    effets: [{"k":"bonus_ca","v":"contre les projectiles, main libre","n":2}],
    elements: [], tags: ["defense"], droits: "MCC", visuel: {"teinte":"#d97706","motif":"plumes","variante":"gantelet"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0268", nom: "Lame du Rempart Mouvant", rarete: "L", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Épée +3. Au début de votre tour, transférez tout ou partie de ce bonus à votre CA jusqu'au tour suivant",
    description: "Une épée large et sobre, dont la garde forme un petit écu. Son porteur choisit à chaque instant : frapper fort, ou devenir un mur. Les meilleurs maîtres d'armes la font changer d'avis à chaque respiration.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"bonus_ca","v":"bonus transférable","n":3}],
    elements: [], tags: ["protection"], droits: "MCC", visuel: {"teinte":"#93c5fd"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0269", nom: "Larme de Phare", rarete: "PC", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: false,
    resume: "Lumière à volonté (6 m) ; 5 charges : 1 charge = rayon de 9 m qui révèle les créatures invisibles jusqu'à votre prochain tour",
    description: "Taillée dans le cristal d'un phare effondré, elle garde sa lueur de veilleuse pour les navires perdus. Sur commande, elle projette un rayon blanc qui dessine la silhouette des choses que l'œil ne voit pas.",
    effets: [{"k":"utilitaire","v":"lumière 6 m"},{"k":"detection","v":"révèle l'invisible, ligne 9 m"}],
    elements: ["radiant"], tags: ["lumiere"], droits: "MCC", visuel: {"teinte":"#f8fafc","motif":"etoiles","variante":"goutte"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","detection"]}
  },
  {
    id: "obj-0270", nom: "Œil de Lynx Taillé", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: true,
    resume: "3 charges : voir les créatures invisibles à 18 m pendant 10 min (1) ; percer une illusion visible et voir ce qu'elle cache (2)",
    description: "Une gemme fendue d'une pupille verticale, comme l'œil d'un lynx. Portée devant l'œil, elle révèle ce qui se cache dans l'air et fait tomber les masques des illusions.",
    effets: [{"k":"vision","v":"créatures invisibles, 10 min","n":18},{"k":"detection","v":"perce une illusion"}],
    elements: [], tags: ["vigilance"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"yeux","variante":"oeil"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0271", nom: "Pierre de l'Hôte Généreux", rarete: "C", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : conte une histoire qui endort les enfants et calme les bêtes domestiques ; +2 Dressage 1 h",
    description: "Une pierre ronde et tiède qui parle d'une voix de grand-mère. Elle raconte une histoire qui berce les enfants et apaise les chevaux nerveux ; les aubergistes la gardent près de l'âtre.",
    effets: [{"k":"bonus","v":"Dressage, 1 h","n":2},{"k":"controle","v":"endort les enfants, calme les bêtes"}],
    elements: [], tags: ["conte","foyer"], droits: "MCC", visuel: {"teinte":"#fdba74","motif":"notes","variante":"coussin"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0272", nom: "Graine d'Orage Captif", rarete: "PC", type: "merveilleux", forme: "gemme",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Usage unique : brisée, libère un petit esprit élémentaire 10 min qui accomplit une tâche simple (porter, creuser, éteindre, souffler) ; ne combat pas",
    description: "Une gemme trouble où tourne un minuscule tourbillon. Brisée, elle relâche un esprit des éléments à peine plus grand qu'un chat, serviable mais pacifique, qui disparaît sa besogne faite.",
    effets: [{"k":"invocation","v":"esprit élémentaire serviable 10 min"}],
    elements: ["air","terre","feu","eau"], tags: ["elementaire","consommable"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"eclairs","variante":"coussin"},
    quete: {"slot":"besace","ecole":null,"traits":["feu","eau"]}
  },
  {
    id: "obj-0273", nom: "Rubis Tisse-Sort", rarete: "L", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":4,"recharge":"aube","recup":"1d4"}, harmonisation: "lanceur de sorts",
    resume: "Stocke un sort de niveau 5 max (rechargé à l'aube). 4 charges : lancer un sort sans composantes matérielles (1) ; doubler sa durée (2)",
    description: "Un rubis où l'on voit tourner un fil de lumière rouge, comme un rouet. Il tisse les sorts de son porteur, garde le plus précieux en réserve et allonge la trame des autres.",
    effets: [{"k":"stockage","v":"un sort (niv. 5 max)"},{"k":"utilitaire","v":"sort sans composantes"},{"k":"utilitaire","v":"durée doublée"}],
    elements: ["feu"], tags: ["savoir"], droits: "MCC", visuel: {"teinte":"#dc2626"},
    quete: {"slot":"besace","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0274", nom: "Luciole de Verre", rarete: "PC", type: "merveilleux", forme: "orbe",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Lumière qui vous suit à 3 m ; 1/jour : s'envole éclairer un point jusqu'à 30 m pendant 10 min",
    description: "Une petite sphère de verre où vit une lumière douce. Elle flotte derrière son propriétaire comme un animal familier et peut, une fois par jour, partir éclairer le fond d'une crevasse ou le haut d'une tour.",
    effets: [{"k":"utilitaire","v":"lumière qui suit"},{"k":"utilitaire","v":"éclaireur lumineux 30 m, 1/jour"}],
    elements: ["radiant"], tags: ["lumiere"], droits: "MCC", visuel: {"teinte":"#fef08a","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0275", nom: "Colosse de Tharmen", rarete: "A", type: "merveilleux", forme: "figurine",
    usage: "charges", charges: {"max":1,"recharge":"semaine"}, harmonisation: true,
    resume: "Figurine de fer. 1/semaine : devient un colosse de 6 m pour 8 h (CA 20, 250 PV, poings 4d10) ; sans ordre, il garde le lieu et frappe tout intrus",
    description: "Tharmen, seigneur de guerre des géants, fit sculpter un gardien à sa propre ressemblance, puis le fit réduire à la taille d'une main pour l'emporter partout. Posée au sol, la figurine grandit dans un fracas de rouages et se dresse, plus haute qu'une maison, prête à défendre son maître.",
    effets: [{"k":"invocation","v":"colosse de fer 6 m, 8 h"},{"k":"degats","v":"poings 4d10"},{"k":"protection","v":"garde le lieu sans ordre"}],
    elements: ["force","terre"], tags: ["artefact","construct","geant","tharmen"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"rouages"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0276", nom: "Serre du Dernier Hiver", rarete: "TR", type: "arme", forme: "serpe",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Arme +1. Sur 19-20 : 5d6 nécrotique de plus (Con DD 15 pour moitié) ; une créature tuée ne peut être relevée en mort-vivant",
    description: "Une faucille noire en forme de griffe, froide comme une tombe. Elle frappe rarement fort, mais quand elle mord vraiment, la vie s'échappe d'un coup, sans retour possible.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"degats","v":"nécrotique 5d6 sur 19-20"}],
    elements: ["necrotique"], tags: ["mort"], droits: "MCC", visuel: {"teinte":"#4b5563","motif":"crane"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0277", nom: "Gantelets de la Taupe Reine", rarete: "R", type: "merveilleux", forme: "gants",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Creuser 3 m/round dans la terre meuble ; griffes 1d6 tranchants ; perception des vibrations à 3 m ; 1/jour : s'enfouir et gagner 1d10 PV temporaires",
    description: "Des gants de cuir épais terminés par cinq griffes de fer. Ils fendent la terre comme de l'eau, sentent les pas qui approchent, et offrent à leur porteur un terrier où reprendre son souffle.",
    effets: [{"k":"deplacement","v":"creusement","n":3},{"k":"degats","v":"griffes, tranchant","n":"1d6"},{"k":"detection","v":"vibrations","n":3},{"k":"protection","v":"PV temporaires, 1/jour","n":"1d10"}],
    elements: ["terre"], tags: ["souterrain"], droits: "MCC", visuel: {"teinte":"#78716c","motif":"champignons"},
    quete: {"slot":"besace","ecole":null,"traits":["detection","protection"]}
  },
  {
    id: "obj-0278", nom: "Grimoire aux Marges Annotées", rarete: "PC", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "mage",
    resume: "Focaliseur de mage ; 1/jour : préparer un sort de niveau 1 supplémentaire jusqu'à l'aube",
    description: "Un grimoire d'occasion dont les marges sont couvertes des notes d'un ancien élève brillant. En les relisant, son nouveau propriétaire trouve chaque jour une astuce pour garder un sort de plus en tête.",
    effets: [{"k":"utilitaire","v":"focaliseur de mage"},{"k":"sort","v":"1 sort niv. 1 préparé en plus, 1/jour"}],
    elements: [], tags: ["academie","mage"], droits: "MCC", visuel: {"teinte":"#818cf8","motif":"plumes"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0279", nom: "Carnet Scellé du Chiffreur", rarete: "C", type: "merveilleux", forme: "livre",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Lisible uniquement par son propriétaire",
    description: "Ses pages semblent couvertes de gribouillis pour tout autre que son propriétaire, qui y lit ses notes en clair. Les espions d'Ashnard ne s'en séparent jamais.",
    effets: [{"k":"protection","v":"texte illisible pour les autres"}],
    elements: [], tags: ["secret","espionnage"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"cle"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0280", nom: "Hache du Dernier Carré", rarete: "C", type: "arme", forme: "hache",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Quand un allié à 3 m tombe à 0 PV : +1d6 à votre prochaine attaque avec la hache",
    description: "Une lourde hache à deux mains, forgée pour ceux qui tiennent la ligne quand tout s'effondre. Quand un compagnon tombe à côté de son porteur, la lame se fait plus lourde et plus terrible.",
    effets: [{"k":"degats","v":"prochaine attaque après la chute d'un allié","n":"1d6"}],
    elements: [], tags: ["guerre"], droits: "MCC", visuel: {"teinte":"#ef4444","motif":"flammes"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0281", nom: "Hache des Rois de Forge-Monts", rarete: "A", type: "arme", forme: "hache",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "Hache +2 lançable, revient. Tranche un membre sur 20. 1/aube : élémentaire de pierre, ou traverser la roche. Non-nain : se change en nain en 9 jours",
    description: "Les rois de Forge-Monts se la transmettent depuis la première mine. Elle connaît chaque veine de la montagne : son porteur entend la pierre, voit dans le noir, ne craint plus le poison. Mais elle n'aime que les nains, et façonne patiemment ceux qui ne le sont pas jusqu'à leur ressembler.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"utilitaire","v":"lancée, revient en main"},{"k":"degats","v":"tranche un membre sur un 20"},{"k":"invocation","v":"élémentaire de pierre, 1/aube"},{"k":"deplacement","v":"traverser la roche, 1/aube"},{"k":"immunite","v":"poison (nain lié)"},{"k":"malediction","v":"non-nain : devient nain en 9 jours"}],
    elements: ["terre"], tags: ["artefact","nain","forge-monts"], droits: "MCC", visuel: {"teinte":"#f59e0b","motif":"runes"},
    quete: {"slot":"main","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0282", nom: "Hache de la Rage Rouge", rarete: "R", type: "arme", forme: "hache",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+1 ; à la moitié de vos PV ou moins, +1d6 dégâts ; maudite : tant qu'un ennemi est visible, reculer exige Sagesse DD 13",
    description: "La hache d'un chef de clan qui ne savait pas battre en retraite. Plus son porteur saigne, plus elle frappe fort, mais elle refuse de le laisser tourner le dos au combat.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"degats","v":"à moitié PV ou moins","n":"1d6"},{"k":"malediction","v":"ne peut reculer, Sagesse DD 13"}],
    elements: [], tags: ["maudit","rage"], droits: "MCC", visuel: {"teinte":"#dc2626","motif":"flammes"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0283", nom: "Harnois du Serment Partagé", rarete: "C", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour (réaction) : prendre à votre place les dégâts d'une attaque visant un allié adjacent",
    description: "Forgé pour des frères d'armes qui avaient juré de mourir l'un pour l'autre. Une fois par jour, son porteur peut s'interposer d'un geste et encaisser le coup destiné à son voisin.",
    effets: [{"k":"protection","v":"intercepte une attaque sur un allié adjacent"}],
    elements: [], tags: ["chevalier","protection"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"etoiles","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0284", nom: "Harnois du Voile Pâle", rarete: "L", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+3 CA (lourde). 1/aube : passer dans le monde des voiles pendant 10 min (traverser murs, invisible aux vivants ordinaires)",
    description: "Une armure blanche, presque translucide, comme taillée dans du brouillard figé. Son porteur peut glisser d'un pas dans le monde des voiles, où les murs ne sont plus qu'une brume.",
    effets: [{"k":"bonus_ca","n":3},{"k":"deplacement","v":"monde des voiles 10 min"}],
    elements: ["ombre"], tags: ["planaire"], droits: "MCC", visuel: {"teinte":"#e2e8f0"},
    quete: {"slot":"armure","ecole":null,"traits":["ombre"]}
  },
  {
    id: "obj-0285", nom: "Harnois des Forge-Monts", rarete: "TR", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+2 CA (lourde). Impossible de vous renverser ; les poussées et tirages magiques ou non vous déplacent de 1,5 m au plus",
    description: "Les forgerons des Forge-Monts martèlent ces plaques au rythme des chants de mine. Celui qui les porte devient aussi difficile à faire bouger qu'un rocher planté dans la montagne.",
    effets: [{"k":"bonus_ca","n":2},{"k":"protection","v":"impossible à renverser"},{"k":"protection","v":"déplacement forcé 1,5 m max"}],
    elements: ["terre"], tags: ["forge-monts","nain"], droits: "MCC", visuel: {"teinte":"#78716c","motif":"rouages","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0286", nom: "Harpe de Caspel", rarete: "L", type: "merveilleux", forme: "instrument",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "Douée de parole. 3/aube : festin qui nourrit 12 personnes et les guérit (2d10 PV, immunité à la peur 24 h) ; apaiser une foule (Sag DD 17)",
    description: "Caspel, le ménestrel légendaire, ne s'en séparait jamais. La harpe parle encore de lui, chante ses airs et fait apparaître, à chaque veillée, une table qui ne se vide jamais.",
    effets: [{"k":"soin","v":"festin 2d10, 12 personnes"},{"k":"immunite","v":"peur, 24 h"},{"k":"controle","v":"apaise une foule, Sag DD 17"}],
    elements: [], tags: ["caspel","sentient","musique"], droits: "MCC", visuel: {"teinte":"#fbbf24","variante":"luth"},
    quete: {"slot":"besace","ecole":null,"traits":["soin","protection","controle"]}
  },
  {
    id: "obj-0287", nom: "Besace à Trois Bouches de Maître Pévrel", rarete: "R", type: "merveilleux", forme: "sac",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Trois poches : 30 kg ; garde-manger 10 kg (tout reste frais) ; liquides gardés chauds ou froids ; poids constant 2 kg ; l'objet voulu remonte en haut",
    description: "Maître Pévrel détestait chercher ses affaires. Sa besace à trois rabats remonte d'elle-même l'objet qu'on lui réclame, garde le pain croustillant et la soupe chaude, et ne pèse jamais plus lourd qu'un manteau.",
    effets: [{"k":"stockage","v":"30 kg + 10 kg + liquides"},{"k":"utilitaire","v":"conservation des vivres"}],
    elements: [], tags: ["voyage","rangement"], droits: "MCC", visuel: {"teinte":"#a16207","motif":"cle","variante":"besace"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0288", nom: "Heaume du Truchement", rarete: "PC", type: "merveilleux", forme: "casque",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: false,
    resume: "3 charges : comprendre et parler une langue entendue pendant 1 h",
    description: "Un heaume de diplomate aux oreillettes ouvragées en forme de conques. Il saisit une langue au vol et la prête à son porteur, assez pour comprendre et répondre pendant une heure de pourparlers.",
    effets: [{"k":"communication","v":"comprendre et parler une langue 1 h"}],
    elements: ["psychique"], tags: ["diplomatie"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"notes"},
    quete: {"slot":"besace","ecole":null,"traits":["communication"]}
  },
  {
    id: "obj-0289", nom: "Heaume d'Os de Val-Cendré", rarete: "TR", type: "merveilleux", forme: "casque",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Résistance au froid et au nécrotique. 1/aube : appeler un esprit de cendre qui combat à vos côtés 1 h (concentration)",
    description: "Un casque taillé dans un crâne trop grand pour être humain, venu des brumes de Val-Cendré. Le froid des morts ne le traverse pas, et un esprit gris répond à son appel.",
    effets: [{"k":"resistance","v":"froid, nécrotique"},{"k":"invocation","v":"esprit de cendre 1 h"}],
    elements: ["necrotique","froid"], tags: ["val-cendre","mort"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"crane"},
    quete: {"slot":"besace","ecole":null,"traits":["froid","protection"]}
  },
  {
    id: "obj-0290", nom: "Heaume des Mille Promesses", rarete: "A", type: "merveilleux", forme: "casque",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: true,
    resume: "Avantage Perspicacité et Tromperie. 5 charges : changer de taille (1), voir les fils du destin (2), éclat de prophétie 5d6, DEX DD 17 (2)",
    description: "Ghorvald, le père de tous les géants, offrit ce heaume au fils qui n'avait encore rien accompli. Ses huit faces montrent chacune un avenir possible. Le porteur y lit les mensonges des autres et le sien, et le heaume lui souffle ce qu'il pourrait devenir s'il osait.",
    effets: [{"k":"bonus","v":"Perspicacité et Tromperie (avantage)"},{"k":"sort","v":"agrandissement ou rapetissement"},{"k":"detection","v":"fils du destin"},{"k":"degats","v":"éclat de prophétie 5d6, DEX DD 17"}],
    elements: ["psychique","radiant"], tags: ["artefact","geant","ghorvald","divination"], droits: "MCC", visuel: {"teinte":"#c084fc","motif":"facettes"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","detection"]}
  },
  {
    id: "obj-0291", nom: "Heaume des Échos Muets", rarete: "PC", type: "merveilleux", forme: "casque",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges : lien télépathique avec une créature consentante à 18 m pendant 10 min",
    description: "Un heaume au front gravé de deux spirales qui se répondent. Celui qui le porte peut tisser, trois fois par jour, un lien de pensée silencieux avec un compagnon proche, le temps d'une embuscade ou d'une négociation.",
    effets: [{"k":"communication","v":"télépathie 18 m, 10 min"}],
    elements: ["psychique"], tags: ["esprit"], droits: "MCC", visuel: {"teinte":"#c084fc","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":["communication"]}
  },
  {
    id: "obj-0292", nom: "Heaume du Retour au Foyer", rarete: "R", type: "merveilleux", forme: "casque",
    usage: "charges", charges: {"max":1,"recharge":"semaine"}, harmonisation: true,
    resume: "1/semaine : vous et 6 créatures consentantes à 3 m êtes ramenés au foyer lié (un lieu où le heaume a passé une nuit)",
    description: "Un casque de voyageur bosselé, dont le cimier figure une petite maison. Il retient le premier lieu où son porteur a dormi en paix et, quand tout va mal, le ramène chez lui avec ses compagnons.",
    effets: [{"k":"deplacement","v":"retour au foyer, 7 créatures"}],
    elements: ["force"], tags: ["voyage","teleportation"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0293", nom: "Heaume au Regard de Loup", rarete: "C", type: "merveilleux", forme: "casque",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Vision dans le noir 6 m ; les fentes luisent d'une lueur ambrée",
    description: "Un heaume fermé dont les fentes brillent d'une lueur ambrée de bête nocturne. Derrière elles, son porteur distingue les formes dans l'obscurité comme un loup en maraude.",
    effets: [{"k":"vision","v":"dans le noir","n":6}],
    elements: [], tags: ["nuit"], droits: "MCC", visuel: {"teinte":"#f59e0b","motif":"yeux"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","vision_nuit"]}
  },
  {
    id: "obj-0294", nom: "Casque aux Joyaux Ardents", rarete: "TR", type: "merveilleux", forme: "casque",
    usage: "charges", charges: {"max":10,"recharge":"jamais"}, harmonisation: true,
    resume: "10 joyaux (un par usage) : rayon brûlant 6d6 feu (1), jour en pleine nuit 1 h (1), mur de feu (2). Résistance au feu ; votre arme gagne +1d4 feu",
    description: "Un casque d'acier serti de pierres rouges qui brûlent de l'intérieur. Chacune est un sort en réserve : on la fait éclater et elle se consume pour de bon, jusqu'à ce que le casque soit nu.",
    effets: [{"k":"degats","v":"feu 6d6"},{"k":"utilitaire","v":"lumière du jour 1 h"},{"k":"protection","v":"mur de feu"},{"k":"resistance","v":"feu"},{"k":"degats","v":"arme +1d4 feu"}],
    elements: ["feu","radiant"], tags: ["gemmes"], droits: "MCC", visuel: {"teinte":"#f87171","motif":"flammes"},
    quete: {"slot":"besace","ecole":null,"traits":["feu","lumiere","protection"]}
  },
  {
    id: "obj-0295", nom: "Herminette de Ghorvald", rarete: "A", type: "arme", forme: "hache",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Arme +2 à deux mains, 2d12 tranchants. 1/aube : remodeler 30 m de terrain (collines, fossés, murs) ou façonner un objet fini d'un bloc de matière",
    description: "L'outil avec lequel Ghorvald, le père des géants, aurait taillé les vallées. La lame d'adze est assez large pour fendre un tronc d'un seul coup, et ceux qui la manient sentent le sol obéir sous leurs pieds comme de l'argile fraîche.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"degats","v":"2d12 tranchants"},{"k":"utilitaire","v":"remodeler le terrain, 30 m"},{"k":"utilitaire","v":"façonner un objet fini"}],
    elements: ["terre"], tags: ["artefact","geant","ghorvald"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"terre"},
    quete: {"slot":"deux_mains","ecole":null,"traits":["force_brute"]}
  },
  {
    id: "obj-0296", nom: "Graisse de l'Armurier", rarete: "TR", type: "potion", forme: "onguent",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Étalée en 1 min sur une arme ou 10 munitions : +2 aux attaques et +2d4 aux dégâts pendant 1 h",
    description: "Un pot de graisse noire à l'odeur de fer chaud. Les armuriers de la capitale la réservent à leurs meilleurs clients : une lame qui en reçoit devient, pour une heure, une arme de légende.",
    effets: [{"k":"bonus_attaque","v":"1 h","n":2},{"k":"degats","v":"2d4, 1 h"}],
    elements: [], tags: ["consommable","arme"], droits: "MCC", visuel: {"teinte":"#57534e","motif":"gouttes"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0297", nom: "Graisse d'Anguille", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Appliquée (1 min) : +5 pour échapper à une étreinte ou des liens, 1 h ; ou versée : sol glissant 3 m, 1 min (Dex DD 12 ou à terre)",
    description: "Un flacon d'huile verdâtre qui sent la vase et la rivière. Enduit sur la peau, il fait glisser hors de toute prise ; répandu au sol, il transforme un couloir en patinoire.",
    effets: [{"k":"bonus","v":"échapper aux étreintes et liens","n":5},{"k":"controle","v":"sol glissant 3 m, Dex DD 12"}],
    elements: ["eau"], tags: ["consommable","evasion"], droits: "MCC", visuel: {"teinte":"#84cc16","motif":"gouttes","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["eau","controle"]}
  },
  {
    id: "obj-0298", nom: "Onguent du Passe-Muraille", rarete: "R", type: "potion", forme: "onguent",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "1 dose : pendant 10 min, traverser murs et objets comme un terrain difficile ; finir son tour dedans inflige 1d10 force",
    description: "Un baume gris qui sent la craie et la pierre mouillée. Étalé sur la peau, il rend son porteur aussi perméable que la brume : les murs l'accueillent, mais n'aiment pas qu'il s'attarde.",
    effets: [{"k":"deplacement","v":"traverse les murs, 10 min"},{"k":"malediction","v":"1d10 force si on reste dedans"}],
    elements: ["force"], tags: ["consommable","infiltration"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"fumee"},
    quete: {"slot":"besace","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0299", nom: "Luth des Ombres Chinoises", rarete: "C", type: "merveilleux", forme: "instrument",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "En jouant : projette des scènes d'ombres sur un mur à 6 m",
    description: "Les conteurs ambulants en jouent à la tombée de la nuit. À chaque accord, des silhouettes d'ombre se dessinent sur le mur le plus proche et miment l'histoire chantée : héros, dragons, amants et traîtres.",
    effets: [{"k":"utilitaire","v":"théâtre d'ombres 6 m"}],
    elements: ["ombre"], tags: ["musique","spectacle"], droits: "MCC", visuel: {"teinte":"#c4b5fd","motif":"notes","variante":"luth"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre"]}
  },
  {
    id: "obj-0300", nom: "Flûte du Vent Porteur", rarete: "C", type: "merveilleux", forme: "instrument",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges : une mélodie de 3 notes porte jusqu'à 150 m le nom d'une créature connue et la direction d'où elle vient",
    description: "Une flûte de roseau qui confie ses notes au vent. La créature à qui elles sont destinées entend son nom murmuré, et sait d'instinct de quelle direction vient l'appel.",
    effets: [{"k":"communication","v":"appel à 150 m"}],
    elements: ["air"], tags: ["musique","message"], droits: "MCC", visuel: {"teinte":"#a5f3fc","motif":"notes","variante":"flute"},
    quete: {"slot":"besace","ecole":null,"traits":["communication"]}
  },
  {
    id: "obj-0301", nom: "Cistre des Maîtres Chanteurs", rarete: "PC", type: "merveilleux", forme: "instrument",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "barde",
    resume: "+1 Représentation ; 1/jour : une chanson donne 1d6 PV temporaires à 3 alliés",
    description: "Un cistre à dix cordes, transmis de maître à élève dans la guilde des chanteurs d'Ashnard. Une fois par jour, sa ballade de marche redonne du cœur à trois compagnons fatigués.",
    effets: [{"k":"bonus","v":"Représentation","n":1},{"k":"protection","v":"PV temporaires 1d6 × 3 alliés"}],
    elements: [], tags: ["musique","barde"], droits: "MCC", visuel: {"teinte":"#f472b6","motif":"notes","variante":"luth"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0302", nom: "Jambières du Coureur Hurleur", rarete: "R", type: "merveilleux", forme: "bottes",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges/aube : action bonus, vitesse +6 m pendant 1 min ; maudites : elles hurlent quand vous courez, désavantage en Discrétion",
    description: "Un coureur de légende y enferma son cri de victoire. Elles donnent des ailes aux jambes, mais à chaque foulée elles poussent un hurlement de triomphe que tout le voisinage entend.",
    effets: [{"k":"deplacement","v":"vitesse +6 m, 1 min","n":6},{"k":"malediction","v":"désavantage en Discrétion"}],
    elements: ["tonnerre"], tags: ["maudit","vitesse"], droits: "MCC", visuel: {"teinte":"#fb7185","motif":"notes","variante":"longue"},
    quete: {"slot":"besace","ecole":null,"traits":["foudre","discretion","vitesse"]}
  },
  {
    id: "obj-0303", nom: "Bassin des Ondines", rarete: "R", type: "merveilleux", forme: "brasier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/aube : rempli d'eau, appelle un esprit de l'eau allié pendant 1 h (élémentaire de l'eau)",
    description: "Une large coupe de bronze bleui, ornée de poissons et de coquillages. Remplie d'eau claire, elle se met à frémir, et un être liquide en sort pour servir celui qui l'a appelé.",
    effets: [{"k":"invocation","v":"esprit de l'eau 1 h"}],
    elements: ["eau"], tags: ["elementaire"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"vagues","variante":"jatte"},
    quete: {"slot":"besace","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0304", nom: "Javeline du Ciel Fendu", rarete: "PC", type: "arme", forme: "lance",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour (lancée) : +3d6 foudre à la cible et 1d6 à une créature à 3 m d'elle",
    description: "Sa pointe est un éclat de pierre frappée par la foudre. Une fois par jour, lancée avec un cri, elle part en éclair et l'arc de l'impact saute sur un second ennemi.",
    effets: [{"k":"degats","v":"foudre sur la cible, 1/jour","n":"3d6"},{"k":"degats","v":"foudre, 2e cible à 3 m","n":"1d6"}],
    elements: ["foudre"], tags: ["orage"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"eclairs"},
    quete: {"slot":"main","ecole":null,"traits":["foudre"]}
  },
  {
    id: "obj-0305", nom: "Lame de Quartz Chantant", rarete: "R", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "+1d6 radiants ; lumière sur 6 m ; 3 charges/aube (réaction) : la lame renvoie un rayon magique, +2 CA ou +2 à la sauvegarde contre ce sort",
    description: "Taillée d'un seul bloc de quartz, cette lame chante doucement quand la lumière la traverse. Face aux sortilèges lancés comme des flèches, elle vibre et dévie les rayons.",
    effets: [{"k":"degats","v":"radiant","n":"1d6"},{"k":"utilitaire","v":"lumière 6 m"},{"k":"protection","v":"+2 contre un sort, réaction"}],
    elements: ["radiant"], tags: ["cristal"], droits: "MCC", visuel: {"teinte":"#e0f2fe","motif":"notes"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","protection"]}
  },
  {
    id: "obj-0306", nom: "Épée du Rire Fêlé", rarete: "TR", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "Épée +2. 2/aube : semer la confusion chez une cible touchée, elle attaque sa voisine (Sag DD 15) ; ou gagner avantage contre une cible",
    description: "Une épée de bouffon, au pommeau en grelot, qui ricane tout bas pendant les combats. Ceux qu'elle blesse perdent un instant la raison et frappent l'ami qui se tient à côté.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"controle","v":"confusion, Sag DD 15"},{"k":"bonus_attaque","v":"avantage 1 cible"}],
    elements: ["psychique"], tags: ["folie"], droits: "MCC", visuel: {"teinte":"#e879f9","motif":"spirale"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0307", nom: "Lame de la Bonne Étoile", rarete: "L", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":3,"recharge":"jamais"}, harmonisation: true,
    resume: "Épée +2, +2 aux sauvegardes. 1/aube : relancer un dé. 3 vœux en réserve (un par semaine au plus) ; vide, elle reste une lame +2",
    description: "Une épée dont le pommeau porte une étoile d'or à sept branches. Ceux qui la portent ont une chance insolente, et dans les moments désespérés, elle exauce un vœu, une fois, pas davantage.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_save","n":2},{"k":"utilitaire","v":"relance 1/aube"},{"k":"sort","v":"vœu, 3 au total"}],
    elements: ["radiant"], tags: ["chance"], droits: "MCC", visuel: {"teinte":"#fde047"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0308", nom: "Lame Boit-Sang", rarete: "TR", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Épée +1 ; +2 dégâts quand vous êtes blessé. 1/aube : sacrifiez 2d6 PV pour ajouter le double en dégâts nécrotiques à un coup",
    description: "Une épée rouge foncé, dont la garde porte des pointes qui piquent la main. Elle se nourrit de son porteur : plus il saigne, plus elle frappe fort, au risque de le vider.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","v":"si blessé","n":2},{"k":"degats","v":"nécrotique, double des PV sacrifiés"}],
    elements: ["necrotique"], tags: ["sang","maudit"], droits: "MCC", visuel: {"teinte":"#991b1b","motif":"gouttes"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0309", nom: "Lame des Sept Lunes", rarete: "L", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: "elfe ou ami des elfes",
    resume: "Épée +1 par rune (1 à 7, une par ancien porteur), avec un don par rune (lueur, garde, vitesse…). Douée d'esprit, elle choisit son porteur",
    description: "Une épée elfique dont la lame garde une rune pour chacun de ceux qui l'ont portée. Chacun lui a laissé un don ; elle se souvient de tous, et juge longuement le prochain avant de lui obéir.",
    effets: [{"k":"bonus_attaque","v":"+1 par rune"},{"k":"bonus_degats","v":"+1 par rune"},{"k":"utilitaire","v":"un don par rune"}],
    elements: ["radiant"], tags: ["elfe","sentient"], droits: "MCC", visuel: {"teinte":"#c7d2fe"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0310", nom: "Lance du Ciel Écaillé", rarete: "L", type: "arme", forme: "lance",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Lance +3, +2d8 force. Vol à 9 m quand vous chargez. 1/aube : plongée du dragon, 6d10 force et la cible est clouée au sol (For DD 17)",
    description: "Une lance de cavalier dont la pointe est une écaille de dragon. Elle porte son maître dans les airs au moment de la charge, et retombe sur l'ennemi comme un wyrm sur sa proie.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"degats","v":"force 2d8"},{"k":"deplacement","v":"vol pendant la charge","n":9},{"k":"degats","v":"force 6d10, entravé"}],
    elements: ["force"], tags: ["dragon"], droits: "MCC", visuel: {"teinte":"#60a5fa"},
    quete: {"slot":"main","ecole":null,"traits":["vol"]}
  },
  {
    id: "obj-0311", nom: "Lanterne du Veilleur Patient", rarete: "PC", type: "merveilleux", forme: "lanterne",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Brûle 24 h sur un plein ; 1/jour : 10 min, révèle les traces de pas des dernières 24 h à 9 m",
    description: "Une lanterne de garde au volet réglable, si économe qu'un seul plein dure une journée entière. Une fois par jour, sa lumière bleuit et fait apparaître sur le sol les pas de ceux qui sont passés là.",
    effets: [{"k":"utilitaire","v":"autonomie 24 h"},{"k":"detection","v":"traces de pas 24 h, 9 m"}],
    elements: ["radiant"], tags: ["lumiere","pistage"], droits: "MCC", visuel: {"teinte":"#93c5fd","motif":"yeux"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","detection"]}
  },
  {
    id: "obj-0312", nom: "Codex de la Nuit Écrite", rarete: "A", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Après 60 h d'étude : +2 à une caractéristique, −2 à une autre. 1/aube : domination (SAG DD 17). Corrompt ; disparaît sans acte cruel en 9 jours",
    description: "Personne ne sait qui écrivit ces pages d'encre noire, mais chaque mot y est vivant et cruel. Le lecteur y trouve des vérités qui rendent fort et une langue, le Verbe-Nuit, qui brûle la bouche et l'esprit. Le livre réclame des actes : s'il n'en voit pas, il s'en va trouver un lecteur plus docile.",
    effets: [{"k":"bonus_carac","v":"au choix (max 22)","n":2},{"k":"malediction","v":"−2 à une autre caractéristique"},{"k":"controle","v":"ordre de l'Ombre, SAG DD 17"},{"k":"degats","v":"Verbe-Nuit : 3d6 psychiques autour, 1d10 à soi"},{"k":"malediction","v":"corrompt le lecteur ; l'âme est réclamée à sa mort"}],
    elements: ["ombre","psychique"], tags: ["artefact","maudit","livre"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"encre"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre","controle"]}
  },
  {
    id: "obj-0313", nom: "Codex de l'Aube Écrite", rarete: "A", type: "merveilleux", forme: "livre",
    usage: "permanent", charges: null, harmonisation: "créature bonne",
    resume: "Après 60 h d'étude : SAG +2 (max 22). Vos sorts de soin et de protection montent d'un niveau. Halo 6 m : démons et morts-vivants ont désavantage contre vous",
    description: "Le jumeau lumineux du Codex de la Nuit, écrit dit-on par les disciples de Solenn. Ses lettres d'or ne se lisent qu'au cœur pur ; un lecteur malveillant y brûle comme un papier sec. Le porteur marche entouré d'une lueur douce qui rassure les siens et fait reculer les ombres.",
    effets: [{"k":"bonus_carac","v":"SAG (max 22)","n":2},{"k":"sort","v":"soins et protections +1 niveau"},{"k":"protection","v":"démons et morts-vivants : désavantage contre vous"},{"k":"bonus","v":"Persuasion (avantage)"},{"k":"degats","v":"lecteur malveillant : 20d6 radiants"}],
    elements: ["radiant"], tags: ["artefact","sacre","solenn","livre"], droits: "MCC", visuel: {"teinte":"#fde047","motif":"lumiere"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","protection"]}
  },
  {
    id: "obj-0314", nom: "Bille-Piège de Ferlan", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/aube : lancée à 18 m, elle s'enfonce au sol ; la 1re créature qui marche dans 1,5 m est enserrée de cercles de fer (Dextérité DD 15, évasion Force DD 15)",
    description: "Ferlan, chasseur de primes, posait ces billes de fer sur les chemins de fuite. Elles disparaissent dans la terre et attendent, puis se déploient en anneaux qui se referment sur les chevilles.",
    effets: [{"k":"controle","v":"piège, entravé, Dextérité DD 15"}],
    elements: [], tags: ["piege","chasse"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"rouages","variante":"perle"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0315", nom: "Grimoire de la Chair Muette", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "3 charges/aube : apprendre comment est mort un cadavre et ce qu'il a vu en dernier (1) ; un allié prend l'aspect d'un mort-vivant 1 h, les morts l'ignorent (2)",
    description: "Relié de cuir gris et fermé par un ruban noir, ce grimoire de nécromancien ne relève pas les morts : il les écoute. Ses formules lisent les derniers instants d'un cadavre et rendent les vivants invisibles aux yeux des revenants.",
    effets: [{"k":"detection","v":"derniers instants d'un cadavre"},{"k":"protection","v":"ignoré des morts-vivants 1 h"}],
    elements: ["necrotique"], tags: ["savoir","mort"], droits: "MCC", visuel: {"teinte":"#64748b","motif":"crane"},
    quete: {"slot":"besace","ecole":null,"traits":["detection","protection"]}
  },
  {
    id: "obj-0316", nom: "Bésicles du Hibou", rarete: "PC", type: "merveilleux", forme: "lunettes",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Vision dans le noir 12 m ; désavantage à la Perception en lumière vive",
    description: "Des verres ronds et ambrés comme les yeux d'un hibou. Ils percent la nuit, mais le grand soleil fait cligner leur porteur comme un oiseau tiré de son sommeil.",
    effets: [{"k":"vision","v":"dans le noir","n":12},{"k":"malediction","v":"désavantage Perception en lumière vive"}],
    elements: [], tags: ["nuit"], droits: "MCC", visuel: {"teinte":"#f59e0b","motif":"lune"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","vision_nuit"]}
  },
  {
    id: "obj-0317", nom: "Bésicles de l'Orage Captif", rarete: "C", type: "merveilleux", forme: "lunettes",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : étincelle sur une créature à 3 m, attaque de sort, 1d4 foudre",
    description: "Leurs verres sont traversés de minuscules éclairs prisonniers. En plissant les yeux, le porteur peut libérer une étincelle qui pique la créature la plus proche.",
    effets: [{"k":"degats","v":"foudre, 3 m","n":"1d4"}],
    elements: ["foudre"], tags: ["orage"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"eclairs"},
    quete: {"slot":"besace","ecole":null,"traits":["foudre"]}
  },
  {
    id: "obj-0318", nom: "Lyre du Rafistoleur", rarete: "R", type: "merveilleux", forme: "instrument",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "barde",
    resume: "10 min de musique réparent un objet brisé ; 1/jour : arme ou armure incassable 24 h ; après un repos court : alliés +1d6 PV temporaires",
    description: "Un luthier ambulant raccommodait chaudrons, harnais et cœurs brisés au son de cette petite lyre. Ses accords recollent les morceaux, durcissent l'acier et redonnent du courage aux voyageurs.",
    effets: [{"k":"utilitaire","v":"répare un objet"},{"k":"protection","v":"objet incassable 24 h"},{"k":"protection","v":"PV temporaires après repos court","n":"1d6"}],
    elements: [], tags: ["musique","artisan"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"notes","variante":"luth"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0319", nom: "Mailles du Génie de Braise", rarete: "L", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+3 CA (mailles). Immunité au feu. Vous marchez sur la lave et parlez la langue des flammes",
    description: "Une cotte aux anneaux de cuivre rouge, toujours chaude au toucher. Elle fut tissée par les génies de braise pour un mortel qu'ils estimaient : le feu ne la reconnaît plus comme une ennemie.",
    effets: [{"k":"bonus_ca","n":3},{"k":"immunite","v":"feu"},{"k":"deplacement","v":"marche sur la lave"},{"k":"communication","v":"langue des flammes"}],
    elements: ["feu"], tags: ["genie"], droits: "MCC", visuel: {"teinte":"#ea580c","variante":"mailles"},
    quete: {"slot":"armure","ecole":null,"traits":["feu","protection","communication"]}
  },
  {
    id: "obj-0320", nom: "Cotte en Fil de Lune", rarete: "R", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 CA ; légère comme une chemise : aucune maîtrise requise, aucun désavantage en Discrétion, on peut dormir avec sans fatigue",
    description: "Ses mailles sont si fines qu'elles coulent entre les doigts comme de l'eau. Tissée au clair de lune par des forgerons-orfèvres, elle protège comme une vraie cotte et pèse moins qu'un manteau.",
    effets: [{"k":"bonus_ca","n":1},{"k":"utilitaire","v":"aucune maîtrise ni désavantage"}],
    elements: [], tags: ["legere","lune"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"lune"},
    quete: {"slot":"armure","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0321", nom: "Mantelet des Feuilles Errantes", rarete: "PC", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "druide ou rôdeur",
    resume: "Focaliseur druidique ; 1/jour : devenir un tas de feuilles indiscernable 1 min tant que vous ne bougez pas",
    description: "Un mantelet cousu de vraies feuilles qui ne fanent jamais. Il sert de focaliseur aux gardiens de la nature et peut, une fois par jour, faire de son porteur un simple amas de feuilles mortes.",
    effets: [{"k":"utilitaire","v":"focaliseur druidique"},{"k":"invisibilite","v":"camouflage en feuilles 1 min"}],
    elements: ["terre"], tags: ["nature","discretion"], droits: "MCC", visuel: {"teinte":"#ca8a04","motif":"lierre"},
    quete: {"slot":"cape","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0322", nom: "Pèlerine des Neiges Hurlantes", rarete: "TR", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Résistance au froid. Un ennemi qui vous frappe au contact subit 1d8 froid. 1/aube : tempête de neige rayon 9 m, 10 min (terrain difficile, vision réduite)",
    description: "Une cape blanche bordée de fourrure, toujours couverte de flocons. Le vent du nord tourne autour de son porteur, mord ceux qui l'approchent et peut se lever en blizzard.",
    effets: [{"k":"resistance","v":"froid"},{"k":"degats","v":"froid 1d8 en riposte"},{"k":"controle","v":"tempête de neige rayon 9 m"}],
    elements: ["froid","air"], tags: ["hiver"], droits: "MCC", visuel: {"teinte":"#f1f5f9","motif":"etoiles"},
    quete: {"slot":"cape","ecole":null,"traits":["froid","protection","controle"]}
  },
  {
    id: "obj-0323", nom: "Mante des Contresorts", rarete: "R", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+2 aux sauvegardes contre les sorts ; 1/jour (réaction) : résistance aux dégâts d'un sort",
    description: "Une cape bleu nuit brodée de cercles et de signes barrés. Les sortilèges glissent sur son tissu comme la pluie sur une toile cirée, et une fois par jour elle en boit la plus grande part.",
    effets: [{"k":"bonus_save","v":"contre les sorts","n":2},{"k":"resistance","v":"dégâts d'un sort, 1/jour"}],
    elements: ["force"], tags: ["antimagie"], droits: "MCC", visuel: {"teinte":"#3b82f6","motif":"etoiles"},
    quete: {"slot":"cape","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0324", nom: "Pèlerine du Passe-Lune", rarete: "R", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "+2 Escamotage ; doublure sans fond pour 10 objets de 1 kg au plus ; 1/jour : vous laissez un leurre de tissu immobile pendant 1 min et filez",
    description: "Une pèlerine grise aux poches innombrables. Les pickpockets d'Ashnard y glissent tout ce qu'ils empruntent et, quand la garde les serre de trop près, ils lui laissent… une pèlerine vide sur un mannequin de chiffon.",
    effets: [{"k":"bonus","v":"Escamotage","n":2},{"k":"stockage","v":"10 petits objets"},{"k":"utilitaire","v":"leurre 1 min, 1/jour"}],
    elements: [], tags: ["voleur"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"lune"},
    quete: {"slot":"cape","ecole":null,"traits":[]}
  },
  {
    id: "obj-0325", nom: "Carnet du Lutteur", rarete: "TR", type: "merveilleux", forme: "livre",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Suivre ses exercices 40 h sur 7 jours : Force +2 (maximum 22). Puis le carnet se vide pour 80 ans",
    description: "Un carnet couvert de dessins de postures, griffonné par un lutteur de foire devenu légende. Ses exercices font mal, mais au bout d'une semaine, le corps n'est plus le même.",
    effets: [{"k":"bonus_carac","v":"Force (max 22)","n":2}],
    elements: [], tags: ["savoir","entrainement"], droits: "MCC", visuel: {"teinte":"#dc2626","motif":"rouages"},
    quete: {"slot":"besace","ecole":null,"traits":["force_brute"]}
  },
  {
    id: "obj-0326", nom: "Carnet du Coureur des Cols", rarete: "TR", type: "merveilleux", forme: "livre",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Suivre son régime 40 h sur 7 jours : Constitution +2 (maximum 22). Puis le carnet se vide pour 80 ans",
    description: "Le journal d'un messager des montagnes, avec ses recettes de bouillon, ses marches dans la neige et ses bains glacés. Celui qui le suit en ressort aussi solide qu'un chêne.",
    effets: [{"k":"bonus_carac","v":"Constitution (max 22)","n":2}],
    elements: [], tags: ["savoir","entrainement"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"lierre"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0327", nom: "Carnet de l'Acrobate", rarete: "TR", type: "merveilleux", forme: "livre",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Suivre ses figures 40 h sur 7 jours : Dextérité +2 (maximum 22). Puis le carnet se vide pour 80 ans",
    description: "Les notes d'une funambule de cirque, illustrées de petits bonshommes en équilibre. Ses exercices rendent les mains vives et les pieds sûrs, même sur une corde au-dessus du vide.",
    effets: [{"k":"bonus_carac","v":"Dextérité (max 22)","n":2}],
    elements: [], tags: ["savoir","entrainement"], droits: "MCC", visuel: {"teinte":"#22c55e","motif":"plumes"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0328", nom: "Codex du Façonneur de Gardiens", rarete: "TR", type: "merveilleux", forme: "livre",
    usage: "permanent", charges: null, harmonisation: "lanceur de sorts de haut niveau",
    resume: "Plans pour bâtir un gardien d'argile, de bronze ou de pierre (d6), en 30 à 100 jours et 40 000 à 90 000 po ; lecteur non qualifié : 5d6 psychique",
    description: "Un épais codex de plans, de calculs et de schémas de rouages. Il explique comment animer un gardien de matière, mais punit d'un violent mal de tête ceux qui n'ont pas la science pour le lire.",
    effets: [{"k":"invocation","v":"construire un gardien"},{"k":"malediction","v":"psychique 5d6 si non qualifié"}],
    elements: ["psychique"], tags: ["savoir","construction"], droits: "MCC", visuel: {"teinte":"#a16207","motif":"rouages"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0329", nom: "Palimpseste du Faussaire", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "Copie à l'identique un document vu 1 min ; 3 charges/aube : une illusion que vous créez impose -2 aux tests pour la percer",
    description: "Ses pages grattées et regrattées gardent l'ombre de mille écrits. Il reproduit sceaux, signatures et lettres de crédit, et donne aux illusions de son lecteur une crédibilité de faussaire.",
    effets: [{"k":"utilitaire","v":"copie de document"},{"k":"bonus_dd","v":"illusions","n":2}],
    elements: ["psychique"], tags: ["illusion","faussaire"], droits: "MCC", visuel: {"teinte":"#d6b98c","motif":"yeux"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0330", nom: "Marteau du Cercle de Runes", rarete: "TR", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "Marteau +1. 3 charges : tracer un cercle de runes de 6 m pendant 1 min ; vos alliés dedans gagnent +2 aux attaques et dégâts (1 par cercle)",
    description: "Un marteau dont la tête est couverte de runes gravées en spirale. Frappé au sol, il fait jaillir un cercle lumineux où chaque allié sent son bras guidé par les anciens forgerons.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"bonus_attaque","v":"alliés dans le cercle, 1 min","n":2}],
    elements: ["radiant"], tags: ["runes"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"rayons","variante":"marteau"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0331", nom: "Marteau-Retour des Forge-Monts", rarete: "TR", type: "arme", forme: "masse",
    usage: "permanent", charges: null, harmonisation: "nain ou forgeron des Forge-Monts",
    resume: "Marteau +2, lançable (9/27 m), revient en main. Lancé : +1d10 dégâts (2d10 contre une créature très grande ou plus)",
    description: "Les mineurs des Forge-Monts le lancent contre les géants qui descendent des sommets. Il frappe comme une avalanche, puis remonte tout seul dans la main qui l'a jeté.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"degats","v":"lancé 1d10 (2d10 contre les grands)"},{"k":"utilitaire","v":"revient en main"}],
    elements: ["terre"], tags: ["forge-monts","nain","lancer"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"rouages","variante":"marteau"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0332", nom: "Masse-Orage des Pourfendeurs", rarete: "L", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":5,"recharge":"aube","recup":"1d4+1"}, harmonisation: true,
    resume: "Maillet +2. Force portée à 23. Sur 20 contre un géant : il tombe (Con DD 17). 5 charges : lancer avec un coup de tonnerre qui étourdit (1)",
    description: "Le maillet des pourfendeurs de géants, au manche cerclé de nœuds de foudre. Il rend son porteur aussi fort qu'un ogre, et part en sifflant pour éclater contre l'ennemi comme un orage.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_carac","v":"Force 23"},{"k":"degats","v":"géant abattu sur 20, Con DD 17"},{"k":"controle","v":"étourdi par le tonnerre"}],
    elements: ["tonnerre","foudre"], tags: ["geants"], droits: "MCC", visuel: {"teinte":"#facc15","variante":"marteau"},
    quete: {"slot":"main","ecole":null,"traits":["foudre","controle","force_brute"]}
  },
  {
    id: "obj-0333", nom: "Masque du Fou Sacré", rarete: "L", type: "merveilleux", forme: "masque",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "+2 aux sauvegardes contre les charmes. 2/aube : bond de 9 m dans un éclat de rire ; ou changer votre 1 naturel en 20",
    description: "Un masque de bouffon mi-blanc mi-noir, au sourire figé. Le fou sacré qui le portait se moquait des rois et de la mort : il sautait d'un bout à l'autre de la salle et transformait chaque échec en triomphe.",
    effets: [{"k":"bonus_save","v":"contre les charmes","n":2},{"k":"deplacement","v":"bond 9 m"},{"k":"utilitaire","v":"1 naturel changé en 20"}],
    elements: ["psychique"], tags: ["folie","chance"], droits: "MCC", visuel: {"teinte":"#f0abfc"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0334", nom: "Masse de l'Ultime Rite", rarete: "R", type: "arme", forme: "masse",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+1d8 radiants contre morts-vivants et fiélons ; une telle cible à 20 PV ou moins après le coup : Sagesse DD 14 ou elle fuit, effrayée, 1 min",
    description: "Les exorcistes la portent au bout d'une chaîne bénite. Ses coups brûlent ce qui n'a rien à faire parmi les vivants, et les créatures affaiblies fuient devant son éclat.",
    effets: [{"k":"degats","v":"radiant contre morts-vivants et fiélons","n":"1d8"},{"k":"controle","v":"fuite 1 min, Sagesse DD 14"}],
    elements: ["radiant"], tags: ["exorcisme"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"etoiles"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","controle"]}
  },
  {
    id: "obj-0335", nom: "Marteau Brise-Rouages", rarete: "R", type: "arme", forme: "masse",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 ; +1d8 contre les créatures artificielles et les objets ; dégâts doublés contre les portes et murs",
    description: "Un lourd marteau de forgeron aux faces striées. Il connaît le point faible de chaque mécanisme et de chaque pierre : les automates s'effondrent, les portes cèdent.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"degats","v":"contre artificiels et objets","n":"1d8"}],
    elements: ["force"], tags: ["siege"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"rouages","variante":"marteau"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0336", nom: "Masse du Glas", rarete: "R", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: true,
    resume: "3 charges : le coup sonne le glas, les ennemis à 6 m ont le désavantage à leur prochaine attaque et ne regagnent pas de PV jusqu'à votre prochain tour",
    description: "Sa tête est une cloche de bronze fondue avec celle d'une chapelle en ruine. Quand elle frappe, le son du glas roule sur le champ de bataille et glace le sang des ennemis.",
    effets: [{"k":"controle","v":"désavantage à la prochaine attaque, 6 m"},{"k":"malediction","v":"pas de récupération de PV"}],
    elements: ["tonnerre"], tags: ["cloche"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"notes"},
    quete: {"slot":"main","ecole":null,"traits":["foudre","controle"]}
  },
  {
    id: "obj-0337", nom: "Médaillon de l'Écho Intérieur", rarete: "PC", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: true,
    resume: "3 charges : savoir si une créature qui vous parle croit ce qu'elle dit (Sagesse DD 12 pour bloquer)",
    description: "Un médaillon d'argent dont le couvercle cache un petit miroir. Ouvert pendant une conversation, il renvoie à son porteur l'écho de la conviction de son interlocuteur : sincère ou non.",
    effets: [{"k":"detection","v":"sincérité d'un interlocuteur, Sag DD 12"}],
    elements: ["psychique"], tags: ["esprit","justice"], droits: "MCC", visuel: {"teinte":"#c4b5fd","motif":"yeux","variante":"disque"},
    quete: {"slot":"amulette","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0338", nom: "Main de Bois-de-Fer", rarete: "C", type: "merveilleux", forme: "gants",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Remplace une main perdue ; 1/jour : se détache et rampe 3 m pour saisir un objet",
    description: "Sculptée dans un bois dur comme le métal par un luthier devenu guérisseur. Elle remplace une main perdue aussi bien que la vraie, et peut même se détacher pour aller chercher ce qui a roulé hors de portée.",
    effets: [{"k":"utilitaire","v":"main de remplacement"},{"k":"utilitaire","v":"saisie à distance 3 m, 1/jour"}],
    elements: [], tags: ["prothese"], droits: "MCC", visuel: {"teinte":"#a16207","motif":"lierre","variante":"gantelet"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0339", nom: "Fers du Geôlier des Plans", rarete: "R", type: "merveilleux", forme: "cadenas",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Sur une créature neutralisée : ni téléportation, ni passage éthéré, ni changement de forme, ni sorts à gestes ; évasion Force DD 25, 1 essai/semaine",
    description: "Des menottes d'un métal bleu sombre qui bourdonne doucement. Elles verrouillent leur prisonnier dans son corps et dans ce monde : aucun tour de magie ne l'en fera sortir.",
    effets: [{"k":"controle","v":"bloque téléportation et changement de forme"}],
    elements: ["force"], tags: ["prison"], droits: "MCC", visuel: {"teinte":"#1d4ed8","motif":"cle"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0340", nom: "Psyché des Âmes Captives", rarete: "TR", type: "merveilleux", forme: "miroir",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Accroché et activé : toute créature à 9 m qui s'y voit est aspirée dans l'une de ses 8 alcôves (Cha DD 16). Briser le miroir libère tout le monde",
    description: "Un grand miroir au cadre noir, dans lequel bougent parfois des silhouettes qui ne sont pas les vôtres. Chaque reflet capturé reste prisonnier derrière la glace, à frapper doucement.",
    effets: [{"k":"controle","v":"emprisonne dans 8 alcôves, Cha DD 16","n":9}],
    elements: ["psychique"], tags: ["prison","piege"], droits: "MCC", visuel: {"teinte":"#c4b5fd","motif":"yeux"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0341", nom: "Mortier et Pilon de Grand-Mère Krevna", rarete: "A", type: "merveilleux", forme: "mortier",
    usage: "charges", charges: {"max":10,"recharge":"aube"}, harmonisation: true,
    resume: "Pilon = bâton +2, 10 charges (2 max par coup, +1d10 force chacune). Le mortier vole (24 m) et broie 3d10. 1 voyage/semaine jusqu'à 1 000 km",
    description: "Grand-Mère Krevna, la sorcière des forêts noires, ne marche jamais : elle file à travers le ciel dans ce mortier de chêne cerclé de fer, ramant avec son pilon. Le mortier écrase ce qu'on y jette, os ou pierre, et le pilon cogne comme un tronc d'arbre. Ils ne se quittent jamais longtemps.",
    effets: [{"k":"bonus_attaque","v":"pilon","n":2},{"k":"degats","v":"force +1d10 par charge"},{"k":"deplacement","v":"vol du mortier, 24 m"},{"k":"degats","v":"broyage 3d10"},{"k":"deplacement","v":"voyage de 1 000 km, 1/semaine"}],
    elements: ["force"], tags: ["artefact","sorciere","krevna"], droits: "MCC", visuel: {"teinte":"#84cc16","motif":"chene"},
    quete: {"slot":"deux_mains","ecole":null,"traits":["vol","force_brute"]}
  },
  {
    id: "obj-0342", nom: "Pointes de Compagnon (+1)", rarete: "PC", type: "arme", forme: "fleche",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 attaque ; la munition plantée éclaire 1,5 m pendant 1 h",
    description: "Des pointes forgées sous la pleine lune, d'un acier qui garde une lueur pâle. Elles visent juste et, une fois plantées, balisent la nuit comme de petites bougies.",
    effets: [{"k":"bonus_attaque","v":"munition","n":1},{"k":"utilitaire","v":"lueur 1,5 m, 1 h"}],
    elements: ["radiant"], tags: ["munition","serie-forge"], droits: "MCC", visuel: {"teinte":"#e0e7ff","motif":"lune","variante":"fleche"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0343", nom: "Carreaux du Sang Flairé", rarete: "TR", type: "arme", forme: "fleche",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Lot de 6. Contre une créature blessée : avantage et +1d8 perforant ; le carreau contourne les abris partiels pour l'atteindre",
    description: "Des carreaux à pointe rouge qui frémissent dans le carquois quand l'odeur du sang monte. Une fois tirés, ils filent vers la plaie la plus proche, en tournant autour des obstacles.",
    effets: [{"k":"bonus_attaque","v":"avantage contre un blessé"},{"k":"degats","v":"perforant 1d8"},{"k":"utilitaire","v":"ignore les abris partiels"}],
    elements: [], tags: ["consommable","traque"], droits: "MCC", visuel: {"teinte":"#b91c1c","motif":"gouttes","variante":"carreau"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0344", nom: "Carreaux Lestés", rarete: "C", type: "arme", forme: "fleche",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "La cible touchée recule de 1,5 m",
    description: "Des carreaux d'arbalète à la pointe de plomb gravée d'une rune de poids. Ils frappent comme un coup d'épaule et repoussent leur cible d'un pas.",
    effets: [{"k":"controle","v":"repousse de 1,5 m"}],
    elements: [], tags: ["munition"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"etoiles","variante":"carreau"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0345", nom: "Flèches à Plume de Faucon", rarete: "C", type: "arme", forme: "fleche",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Portée longue augmentée de 50 %",
    description: "Empennées de vraies plumes de faucon pèlerin, elles filent plus loin que toutes les autres et ne perdent leur élan qu'au bout d'une longue course.",
    effets: [{"k":"utilitaire","v":"portée longue +50 %"}],
    elements: ["air"], tags: ["munition","archer"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"plumes","variante":"faisceau"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0346", nom: "Avale-Âme", rarete: "L", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: "porteur de cœur libre",
    resume: "Épée à deux mains +3. Douée d'esprit. Tuer une créature : PV temporaires égaux à la moitié de ses PV max pendant 12 h. Elle a faim tous les 3 jours",
    description: "Une grande épée noire qui murmure sans cesse, polie et affamée. Elle offre la vie de ses victimes à son porteur, mais si elle reste trop longtemps sans manger, c'est lui qu'elle commence à regarder.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"protection","v":"PV temporaires sur un mort"},{"k":"malediction","v":"faim tous les 3 jours"}],
    elements: ["necrotique"], tags: ["sentient","maudit"], droits: "MCC", visuel: {"teinte":"#9333ea"},
    quete: {"slot":"main","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0347", nom: "Œil de Verre du Cartographe", rarete: "C", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Remplace un œil perdu ; 1/jour : reproduit sur papier le plan exact d'une pièce vue",
    description: "Un œil de verre au regard bleu pâle, taillé pour un cartographe borgne. Il voit comme un œil vivant et, une fois par jour, guide la main de son porteur pour tracer le plan exact d'un lieu observé.",
    effets: [{"k":"vision","v":"œil de remplacement"},{"k":"utilitaire","v":"plan exact d'une pièce, 1/jour"}],
    elements: [], tags: ["prothese","cartographie"], droits: "MCC", visuel: {"teinte":"#7dd3fc","motif":"yeux","variante":"oeil"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0348", nom: "Œil et Main d'Ulthaar", rarete: "A", type: "merveilleux", forme: "relique",
    usage: "charges", charges: {"max":7,"recharge":"aube","recup":"1d4+3"}, harmonisation: true,
    resume: "Œil : vision lointaine, regard qui désintègre. Main : FOR 20, toucher glacé, saut d'ombre. 7 charges. Les deux liés : 1 vœu/lune. Coûte un œil et une main",
    description: "Ulthaar, la liche qui gardait tous les secrets, laissa derrière lui un œil et une main desséchés. Pour s'en servir, il faut s'arracher les siens. L'œil voit au travers des murs et des mensonges ; la main frappe avec une force de pierre. Chaque usage rapproche le porteur de la liche, qui attend son retour.",
    effets: [{"k":"vision","v":"clairvoyance, voit l'invisible"},{"k":"degats","v":"regard désintégrant"},{"k":"bonus_carac","v":"FOR 20"},{"k":"degats","v":"toucher glacé 4d8"},{"k":"deplacement","v":"saut d'ombre, 30 m"},{"k":"sort","v":"vœu, 1/lune (les deux liés)"},{"k":"malediction","v":"mutilation ; 1 chance sur 20 par sort de perdre son âme"}],
    elements: ["necrotique","froid"], tags: ["artefact","maudit","ulthaar"], droits: "MCC", visuel: {"teinte":"#4ade80","motif":"oeil"},
    quete: {"slot":"besace","ecole":null,"traits":["froid"]}
  },
  {
    id: "obj-0349", nom: "Galet du Retour au Foyer", rarete: "C", type: "merveilleux", forme: "orbe",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Indique la direction du dernier lieu où vous avez dormi",
    description: "Un galet de rivière poli, posé sur un petit socle de bois. Il roule toujours vers le dernier endroit où son propriétaire a passé la nuit : impossible de perdre le chemin du campement.",
    effets: [{"k":"detection","v":"direction du dernier lieu de repos"}],
    elements: [], tags: ["voyage"], droits: "MCC", visuel: {"teinte":"#86efac","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0350", nom: "Orbe d'Ombrak", rarete: "L", type: "merveilleux", forme: "orbe",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "+2 aux sauvegardes de Constitution, vision dans le noir 30 m. 3/aube : lancer un sort sans composantes matérielles ; sentir la pierre à 18 m",
    description: "Ombrak le géant de pierre l'a trouvé au cœur d'une montagne, et l'a gardé mille ans dans sa main. L'orbe a la patience des rochers : il fortifie le corps et laisse voir dans la plus noire des galeries.",
    effets: [{"k":"bonus_save","v":"Constitution","n":2},{"k":"vision","v":"dans le noir","n":30},{"k":"utilitaire","v":"sort sans composantes"},{"k":"detection","v":"pierre et passages","n":18}],
    elements: ["terre"], tags: ["geants","ombrak"], droits: "MCC", visuel: {"teinte":"#a8a29e"},
    quete: {"slot":"besace","ecole":null,"traits":["detection","vision_nuit"]}
  },
  {
    id: "obj-0351", nom: "Orbe des Wyrms Captifs", rarete: "A", type: "merveilleux", forme: "orbe",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1d4+2"}, harmonisation: true,
    resume: "Appel des dragons à 50 km (pas forcément amicaux). 6 charges : soins (2), clarté du jour (1), garde contre la mort (2), vision lointaine (2). Lien : CHA DD 16",
    description: "Les anciens mages qui défirent Nyrkhalé emprisonnèrent l'essence d'un grand dragon dans cette sphère de cristal fumé. Elle appelle tous ses semblables à des lieues à la ronde : ils viennent, furieux ou soumis. Celui qui la tient doit lutter contre la volonté du wyrm prisonnier, qui veut être libre.",
    effets: [{"k":"controle","v":"appel des dragons, 50 km"},{"k":"soin","v":"soins"},{"k":"sort","v":"clarté du jour"},{"k":"protection","v":"garde contre la mort"},{"k":"vision","v":"vision lointaine"},{"k":"malediction","v":"lien : CHA DD 16 ou charmé par le wyrm"}],
    elements: ["feu","froid","foudre","acide","poison"], tags: ["artefact","dragon","nyrkhale"], droits: "MCC", visuel: {"teinte":"#fb7185","motif":"wyrm"},
    quete: {"slot":"besace","ecole":null,"traits":["feu","lumiere","soin","controle"]}
  },
  {
    id: "obj-0352", nom: "Sablier Sans Fond", rarete: "C", type: "merveilleux", forme: "outil",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Mesure exactement toute durée annoncée jusqu'à 1 h et tinte à la fin",
    description: "Son sable ne s'épuise jamais. On lui annonce une durée, de quelques secondes à une heure, et il tinte au moment exact. Les alchimistes et les sentinelles le préfèrent à toutes les clepsydres.",
    effets: [{"k":"utilitaire","v":"minuteur exact 1 h"}],
    elements: [], tags: ["temps","alchimie"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"etoiles","variante":"sablier"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0353", nom: "Clé-Marteau de l'Artificier", rarete: "PC", type: "merveilleux", forme: "cle",
    usage: "permanent", charges: null, harmonisation: "artificier",
    resume: "Se change en n'importe quel outil d'artisan ; +1 aux tests faits avec lui",
    description: "Une grosse clé de laiton couverte de rouages, qui se déplie en marteau, en pince, en scie ou en burin selon le besoin. Les artificiers d'Ashnard ne s'encombrent plus de caisses à outils.",
    effets: [{"k":"utilitaire","v":"outil d'artisan au choix"},{"k":"bonus","v":"tests d'outil","n":1}],
    elements: [], tags: ["artisan","horlogerie"], droits: "MCC", visuel: {"teinte":"#d4af37","motif":"rouages"},
    quete: {"slot":"besace","ecole":null,"traits":["deverrouillage"]}
  },
  {
    id: "obj-0354", nom: "Parchemin du Cercle de Sel", rarete: "R", type: "parchemin", forme: "rouleau",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "10 min, cercle de 3 m : fées, fiélons, morts-vivants ou élémentaires (au choix) n'entrent pas sans Charisme DD 14 et ont le désavantage contre vous",
    description: "Un parchemin saupoudré de sel gris. Lu à voix haute, il fait couler le sel en un cercle parfait autour du lecteur, une frontière que certaines créatures ne franchissent qu'au prix d'un grand effort.",
    effets: [{"k":"protection","v":"cercle 3 m contre un type, Charisme DD 14"}],
    elements: ["radiant"], tags: ["consommable","protection"], droits: "MCC", visuel: {"teinte":"#f1f5f9","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","protection"]}
  },
  {
    id: "obj-0355", nom: "Rouleau de Formule Scellée", rarete: "PC", type: "parchemin", forme: "rouleau",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Usage unique : contient un sort de niveau 1 (choisi à la découverte), lançable par tout lanceur de sorts, DD 12",
    description: "Un parchemin roulé sous un sceau de cire. Il contient une formule complète, prête à l'emploi : il suffit à un lanceur de sorts de la lire à voix haute pour qu'elle s'accomplisse et que l'encre s'efface.",
    effets: [{"k":"sort","v":"niveau 1 au choix, DD 12"}],
    elements: [], tags: ["consommable","academie"], droits: "MCC", visuel: {"teinte":"#fde68a","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0356", nom: "Eau de Cédrat Rassurante", rarete: "C", type: "merveilleux", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "1 h : les bêtes non hostiles restent calmes ; +2 Dressage",
    description: "Un parfum vif d'agrume et d'herbe coupée. Les palefreniers en mettent une goutte au poignet avant d'approcher un cheval rétif : les bêtes y reconnaissent une odeur amie et se laissent approcher.",
    effets: [{"k":"bonus","v":"Dressage, 1 h","n":2},{"k":"controle","v":"calme les bêtes non hostiles"}],
    elements: [], tags: ["parfum","animaux"], droits: "MCC", visuel: {"teinte":"#fde047","motif":"fleurs"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0357", nom: "Gaule du Patient", rarete: "C", type: "merveilleux", forme: "baton",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Plantée près de l'eau, pêche seule : 1 poisson par heure, 3 par jour",
    description: "Une longue gaule de noisetier qui n'a besoin de personne. Plantée sur la berge, elle lance sa ligne, attend, ferre et ramène le poisson pendant que son propriétaire fait la sieste.",
    effets: [{"k":"utilitaire","v":"pêche automatique, 3 poissons/jour"}],
    elements: ["eau"], tags: ["voyage","nourriture"], droits: "MCC", visuel: {"teinte":"#5eead4","motif":"vagues","variante":"perche"},
    quete: {"slot":"besace","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0358", nom: "Perche-Échelle", rarete: "C", type: "merveilleux", forme: "baton",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Perche de 3 m qui se déplie en échelle rigide de 3 m",
    description: "Une perche de frêne sans rien de remarquable, jusqu'à ce qu'on prononce son mot : ses fibres s'écartent en barreaux et elle devient une échelle solide, prête à franchir un mur ou un fossé.",
    effets: [{"k":"utilitaire","v":"échelle de 3 m"}],
    elements: [], tags: ["exploration"], droits: "MCC", visuel: {"teinte":"#d6b98c","motif":"rouages","variante":"perche"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0359", nom: "Perle-Bulle du Verrier", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Lancée à 18 m, devient une bulle de force de 3 m de rayon pendant 1 min : rien n'y entre, ceux qui sont dedans peuvent sortir (la bulle éclate)",
    description: "Un maître verrier a soufflé cette perle dans un verre plus dur que l'acier. Lancée, elle enfle en une sphère irisée où le groupe peut s'abriter d'une pluie de flèches ou d'une charge furieuse.",
    effets: [{"k":"protection","v":"bulle de force 3 m, 1 min"}],
    elements: ["force"], tags: ["consommable","verre"], droits: "MCC", visuel: {"teinte":"#a5f3fc","motif":"vagues","variante":"perle"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0360", nom: "Perle de Marée Basse", rarete: "PC", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "lanceur",
    resume: "1/jour : récupérer un emplacement de sort de niveau 1, ou +1d4 dégâts à un sort mineur",
    description: "Une perle grise ramassée à marée basse, quand la mer rend ce qu'elle a pris. Elle rend à son porteur un peu de la magie qu'il a dépensée, comme la mer qui remonte doucement.",
    effets: [{"k":"utilitaire","v":"récupère 1 emplacement niv. 1"},{"k":"degats","v":"ou bonus à un sort mineur","n":"1d4"}],
    elements: ["eau"], tags: ["lanceur"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"vagues","variante":"perle"},
    quete: {"slot":"besace","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0361", nom: "Perle de Rosée", rarete: "C", type: "merveilleux", forme: "gemme",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Plongée dans un liquide, se trouble s'il est empoisonné",
    description: "Une perle claire comme une goutte du matin. Les goûteurs des cours d'Ashnard la laissent tomber dans les coupes : si elle se voile de gris, mieux vaut ne pas boire.",
    effets: [{"k":"detection","v":"poison dans un liquide"}],
    elements: ["poison"], tags: ["securite"], droits: "MCC", visuel: {"teinte":"#e0f2fe","motif":"gouttes","variante":"perle"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0362", nom: "Graine de Pain-Lune", rarete: "C", type: "merveilleux", forme: "gemme",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Plantée et arrosée : en 1 h, un champignon comestible qui nourrit 2 personnes pour 1 jour",
    description: "Une graine ronde et argentée qui ne germe qu'au clair de lune — ou presque. Arrosée, elle donne en une heure un gros champignon nacré au goût de pain chaud, de quoi nourrir deux voyageurs une journée.",
    effets: [{"k":"utilitaire","v":"nourriture pour 2 personnes, 1 jour"}],
    elements: ["terre"], tags: ["nourriture","voyage"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"champignons","variante":"goutte"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0363", nom: "Philtre des Cœurs Indulgents", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "1 h : la première créature vue vous regarde avec bienveillance (+3 Persuasion avec elle), sans être charmée",
    description: "Un sirop rosé au goût de fraise des bois. Il ne force aucun cœur : il adoucit seulement le premier regard qu'on pose sur le buveur, comme on pardonne plus vite à un vieil ami.",
    effets: [{"k":"bonus","v":"Persuasion avec une créature, 1 h","n":3}],
    elements: [], tags: ["social","consommable"], droits: "MCC", visuel: {"teinte":"#f9a8d4","motif":"fleurs","variante":"ampoule"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0364", nom: "Pic des Sculpteurs de Roc", rarete: "TR", type: "arme", forme: "masse",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "Pic +1. Traverse la pierre comme de la terre meuble. 3/aube : un coup force la cible à se changer peu à peu en pierre (Con DD 15, 2 échecs = statue 1 h)",
    description: "L'outil des tailleurs de cavernes des Forge-Monts, à la pointe de granit noir. Il creuse la roche sans effort, et son coup peut alourdir un ennemi jusqu'à le figer en statue.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"utilitaire","v":"creuse la pierre"},{"k":"controle","v":"pétrification, Con DD 15"}],
    elements: ["terre"], tags: ["forge-monts","pierre"], droits: "MCC", visuel: {"teinte":"#57534e","motif":"rouages","variante":"marteau"},
    quete: {"slot":"main","ecole":null,"traits":["controle","force_brute"]}
  },
  {
    id: "obj-0365", nom: "Galet des Colosses", rarete: "R", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/aube : posé au sol, il appelle un esprit de pierre allié pendant 1 h (élémentaire de la terre)",
    description: "Un galet lourd et lisse, couvert de lichen doré, qui ne roule jamais. Posé à terre avec respect, il fait remonter du sol une silhouette massive de roc et d'argile, prête à obéir.",
    effets: [{"k":"invocation","v":"esprit de pierre 1 h"}],
    elements: ["terre"], tags: ["elementaire"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"champignons","variante":"ovale"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0366", nom: "Pierre Errante de Sélvane", rarete: "C", type: "merveilleux", forme: "gemme",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Orbite autour de la tête : lumière faible 1,5 m, +1 aux tests d'Histoire",
    description: "Une petite pierre lisse qui tourne autour de la tête de son porteur comme une lune minuscule. Les fidèles de Sélvane, déesse du savoir, disent qu'elle souffle à l'oreille les choses oubliées.",
    effets: [{"k":"bonus","v":"Histoire","n":1},{"k":"utilitaire","v":"lumière faible 1,5 m"}],
    elements: ["radiant"], tags: ["savoir","orbite"], droits: "MCC", visuel: {"teinte":"#c4b5fd","motif":"etoiles","variante":"ovale"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0367", nom: "Galet de la Bonne Étoile", rarete: "PC", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges : +1d4 à un test de caractéristique, après le jet",
    description: "Un galet blanc marqué d'une étoile naturelle, trouvé dans le lit d'un torrent. On le frotte du pouce avant un pari risqué, et la chance tourne un peu plus souvent du bon côté.",
    effets: [{"k":"bonus","v":"test de caractéristique, après le jet","n":"1d4"}],
    elements: [], tags: ["chance"], droits: "MCC", visuel: {"teinte":"#f8fafc","motif":"etoiles","variante":"ovale"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0368", nom: "Coquillages Jumeaux", rarete: "PC", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Paire ; 1/jour : 1 min de conversation chuchotée entre les deux porteurs, quelle que soit la distance (même plan)",
    description: "Deux coquillages nacrés pêchés dans la même huître. Portés à l'oreille, ils murmurent ce que dit l'autre, d'un bout à l'autre du royaume, le temps d'une courte confidence.",
    effets: [{"k":"communication","v":"1 min à distance illimitée, 1/jour"}],
    elements: ["eau"], tags: ["message","paire"], droits: "MCC", visuel: {"teinte":"#fbcfe8","motif":"vagues","variante":"goutte"},
    quete: {"slot":"besace","ecole":null,"traits":["eau","communication"]}
  },
  {
    id: "obj-0369", nom: "Craies des Sept Runes", rarete: "R", type: "merveilleux", forme: "baguette",
    usage: "charges", charges: {"max":5,"recharge":"jamais"}, harmonisation: false,
    resume: "5 craies : une rune tracée agit 8 h (Vigie : vision dans le noir 18 m ; Souffle : respirer sous l'eau ; Pas : ignore le terrain difficile…)",
    description: "Des bâtons de craie colorée, chacun marqué d'un signe différent. Une rune tracée sur un bras ou au-dessus d'une porte garde sa magie toute une nuit, puis s'efface comme de la poussière.",
    effets: [{"k":"vision","v":"Vigie, 8 h","n":18},{"k":"utilitaire","v":"Souffle : respiration aquatique"},{"k":"deplacement","v":"Pas : ignore le terrain difficile"}],
    elements: [], tags: ["runes","consommable"], droits: "MCC", visuel: {"teinte":"#f9a8d4","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":["nage"]}
  },
  {
    id: "obj-0370", nom: "Couleurs Vives de Tessaline", rarete: "TR", type: "merveilleux", forme: "pot",
    usage: "charges", charges: {"max":3,"recharge":"jamais"}, harmonisation: false,
    resume: "3 pots : ce que vous peignez (jusqu'à 9 × 9 m) devient réel, sans valeur marchande ni magie : porte, pont, arbre, mur… 10 min par pot",
    description: "Tessaline, peintre errante, laissait derrière elle des portes qui s'ouvraient vraiment. Ses pots de couleur donnent corps à chaque trait : une échelle peinte supporte le poids d'un homme.",
    effets: [{"k":"utilitaire","v":"peinture qui devient réelle, 9 × 9 m"}],
    elements: [], tags: ["art","consommable"], droits: "MCC", visuel: {"teinte":"#f472b6","motif":"fleurs"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0371", nom: "Pipe du Conteur", rarete: "C", type: "merveilleux", forme: "pipe",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "La fumée forme des mots lisibles pendant 1 min",
    description: "Les vieux conteurs d'Ashnard ne parlent pas toujours : parfois ils écrivent dans l'air. La fumée de cette pipe dessine lettres et phrases qui flottent une minute avant de se dissiper.",
    effets: [{"k":"communication","v":"message de fumée 1 min"}],
    elements: ["air"], tags: ["conte"], droits: "MCC", visuel: {"teinte":"#d4d4d8","motif":"fumee"},
    quete: {"slot":"besace","ecole":null,"traits":["communication"]}
  },
  {
    id: "obj-0372", nom: "Plume du Secret Vert", rarete: "PC", type: "merveilleux", forme: "plume",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Ce qu'elle écrit n'est lisible que par le destinataire nommé en tête de page",
    description: "Une plume d'oie teinte d'un vert profond, dont l'encre semble toujours fraîche. Les mots qu'elle trace restent un griffonnage pour tous, sauf pour la personne dont le nom ouvre la lettre.",
    effets: [{"k":"protection","v":"écrit lisible par un seul destinataire"}],
    elements: [], tags: ["secret","message"], droits: "MCC", visuel: {"teinte":"#10b981","motif":"cle"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0373", nom: "Plumes-Jetons d'Orsolde", rarete: "R", type: "merveilleux", forme: "plume",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Usage unique, tirée au d6 : ancre (bloque un bateau), oiseau messager, éventail (vent arrière), pont de 9 m (1 h), chêne, échelle de 12 m (1 h)",
    description: "Orsolde la colporteuse vendait ces plumes peintes une à une, sans jamais dire laquelle était laquelle. Jetée au vent, chacune devient l'objet qu'elle représente, juste le temps d'en avoir besoin.",
    effets: [{"k":"utilitaire","v":"objet aléatoire à usage unique"}],
    elements: ["air"], tags: ["consommable","hasard"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"plumes"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0374", nom: "Jardinière Bavarde", rarete: "C", type: "merveilleux", forme: "pot",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Après 7 jours, la plante répète les paroles entendues près d'elle dans la dernière heure",
    description: "Un pot de terre cuite orné de feuilles en relief. La plante qu'on y cultive finit par écouter : au bout d'une semaine, elle sait répéter ce qui s'est dit dans la pièce l'heure précédente.",
    effets: [{"k":"detection","v":"répète les conversations de la dernière heure"}],
    elements: [], tags: ["espionnage","nature"], droits: "MCC", visuel: {"teinte":"#4ade80","motif":"lierre"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0375", nom: "Élixir du Grand Pas", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "10 min : vitesse +3 m et allonge +1,5 m",
    description: "Une potion couleur de paille qui fait craquer les articulations. Pendant dix minutes, les jambes et les bras du buveur s'étirent d'une bonne paume : il court plus vite et frappe de plus loin.",
    effets: [{"k":"deplacement","v":"vitesse +3 m","n":3},{"k":"utilitaire","v":"allonge +1,5 m"}],
    elements: [], tags: ["consommable"], droits: "MCC", visuel: {"teinte":"#fde047","motif":"spirale","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["vitesse"]}
  },
  {
    id: "obj-0376", nom: "Infusion de Miel Sauvage", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "1 h : les bêtes sauvages non affamées ne vous attaquent pas les premières ; +2 Dressage",
    description: "Une infusion dorée au miel de ruche sauvage et au thym. Les bêtes de la forêt reconnaissent sur le buveur une odeur de clairière tranquille et passent leur chemin sans le défier.",
    effets: [{"k":"protection","v":"bêtes sauvages pacifiques, 1 h"},{"k":"bonus","v":"Dressage","n":2}],
    elements: [], tags: ["animaux","consommable"], droits: "MCC", visuel: {"teinte":"#f59e0b","motif":"fleurs","variante":"ampoule"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0377", nom: "Élixir de Pas-de-Lierre", rarete: "C", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Escalade 6 m, accroché sans les mains, 30 min",
    description: "Un sirop vert sombre où dort une vrille de lierre vivante. Bu d'un trait, il fait pousser sous les paumes et les semelles de fins crampons végétaux : pendant une demi-heure, on peut gravir un mur et y rester suspendu, les deux mains libres. Les vrilles se dessèchent ensuite et tombent en poussière parfumée.",
    effets: [{"k":"deplacement","v":"escalade","n":6},{"k":"utilitaire","v":"reste accroché sans les mains"}],
    elements: ["terre"], tags: ["consommable","exploration","nature"], droits: "MCC", visuel: {"teinte":"#4ade80","motif":"lierre"},
    quete: {"slot":"besace","ecole":null,"traits":["escalade"]}
  },
  {
    id: "obj-0378", nom: "Élixir du Cœur Vaillant", rarete: "R", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 1 h : 8 PV temporaires, immunité à l'effroi et +1 aux jets d'attaque",
    description: "Un breuvage rouge sang, chaud comme un feu de camp. Les jeunes recrues d'Ashnard le boivent avant leur première bataille : il réchauffe les veines et chasse les tremblements.",
    effets: [{"k":"protection","v":"PV temporaires","n":8},{"k":"immunite","v":"effroi, 1 h"},{"k":"bonus_attaque","v":"1 h","n":1}],
    elements: [], tags: ["potion","consommable","courage"], droits: "MCC", visuel: {"teinte":"#ef4444","motif":"flammes","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0379", nom: "Élixir de Brume-Voile", rarete: "TR", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 1 h : invisible avec votre équipement ; une attaque ou un sort vous rend visible 1 tour puis vous redevenez invisible",
    description: "Un liquide si clair qu'on croit la fiole vide. Une fois bu, le corps se fond dans l'air, et même un coup porté ne trahit son buveur qu'un instant avant qu'il ne disparaisse à nouveau.",
    effets: [{"k":"invisibilite","v":"1 h, se rétablit après une attaque"}],
    elements: ["air"], tags: ["potion","consommable","infiltration"], droits: "MCC", visuel: {"teinte":"#e0f2fe","motif":"voiles","variante":"ampoule"},
    quete: {"slot":"besace","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0380", nom: "Potion de Peau de Pierre", rarete: "R", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 1 min : résistance aux dégâts contondants, perforants et tranchants ; vitesse -3 m",
    description: "Une potion épaisse, grise comme du mortier, au goût de cailloux. La peau de celui qui la boit se couvre d'écailles de granit : les lames rebondissent, mais chaque pas pèse son poids.",
    effets: [{"k":"resistance","v":"contondant, perforant, tranchant, 1 min"},{"k":"malediction","v":"vitesse -3 m"}],
    elements: ["terre"], tags: ["potion","consommable"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"rouages","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["protection"]}
  },
  {
    id: "obj-0381", nom: "Infusion de l'Œil Lointain", rarete: "R", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 10 min : voir et entendre depuis un point invisible placé dans un lieu connu à 1,5 km au plus",
    description: "Une infusion de bleuet et de plume de faucon. En la buvant, on ferme les yeux… et on les rouvre ailleurs, dans une pièce connue, comme si on y flottait en silence.",
    effets: [{"k":"vision","v":"point de vue distant, 1,5 km"}],
    elements: ["psychique"], tags: ["potion","consommable","espionnage"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"yeux","variante":"ampoule"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0382", nom: "Sirop de Petite Taille", rarete: "R", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 1 h : taille d'une souris (Très petite), avantage en Discrétion, vous ne pouvez pas attaquer ; fin à volonté (action)",
    description: "Un sirop sucré à la fraise des bois. Une gorgée, et le monde grandit autour de vous : les trous de serrure deviennent des portes et les gardes ne voient plus qu'une ombre entre leurs bottes.",
    effets: [{"k":"utilitaire","v":"taille d'une souris, 1 h"},{"k":"bonus","v":"Discrétion"}],
    elements: [], tags: ["potion","consommable","infiltration"], droits: "MCC", visuel: {"teinte":"#f472b6","motif":"fleurs","variante":"ampoule"},
    quete: {"slot":"besace","ecole":null,"traits":["discretion"]}
  },
  {
    id: "obj-0383", nom: "Bouillon de Montagnard", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "1 h : +2 Force (max 22) et charge portée ×2",
    description: "Un bouillon épais de racines et d'os à moelle, servi bouillant dans les refuges des cols. Il chauffe les muscles comme une journée de grand air et donne la force de porter le double.",
    effets: [{"k":"bonus_carac","v":"Force (max 22), 1 h","n":2},{"k":"utilitaire","v":"charge ×2"}],
    elements: [], tags: ["force","consommable"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"rouages","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["force_brute"]}
  },
  {
    id: "obj-0384", nom: "Fiole de Brume Vive", rarete: "R", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 10 min : devenir un brouillard de 3 m qui gêne la vue, vitesse 6 m, insensible aux armes mais incapable d'agir ; fin à volonté",
    description: "Le contenu de cette fiole ressemble à un nuage enfermé. Avalé, il dissout son buveur en une brume dense qui glisse sous les portes et aveugle ceux qu'elle enveloppe.",
    effets: [{"k":"protection","v":"insensible aux armes, 10 min"},{"k":"controle","v":"brouillard 3 m"},{"k":"deplacement","v":"brume","n":6}],
    elements: ["air"], tags: ["potion","consommable"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"fumee","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["protection","controle"]}
  },
  {
    id: "obj-0385", nom: "Tisane de Cicatrice Close", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Soigne 3d6+3 PV et met fin aux saignements et dégâts persistants",
    description: "Une tisane rouge sombre à l'arnica et à la prêle. Elle referme les plaies en tirant doucement sur leurs bords, et les saignements cessent comme une source tarie.",
    effets: [{"k":"soin","v":"PV","n":"3d6+3"},{"k":"soin","v":"fin des dégâts persistants"}],
    elements: [], tags: ["soin","consommable"], droits: "MCC", visuel: {"teinte":"#ef4444","motif":"gouttes"},
    quete: {"slot":"besace","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0386", nom: "Thé des Murmures Intérieurs", rarete: "R", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 10 min : chaque tour, entendre les pensées de surface d'une créature à 9 m (Intelligence DD 13 pour bloquer) ; avantage en Intuition",
    description: "Un thé noir infusé avec une feuille de saule-murmure. Les voix des autres viennent alors chuchoter à l'oreille du buveur, comme s'ils parlaient tout haut sans le savoir.",
    effets: [{"k":"detection","v":"pensées de surface, Intelligence DD 13","n":9},{"k":"bonus","v":"Intuition"}],
    elements: ["psychique"], tags: ["potion","consommable","esprit"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0387", nom: "Élixir du Sang de Wyrm", rarete: "L", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 1 h : vous devenez un dragon adulte (taille, vol, griffes, souffle d'élément choisi 10d6, une fois). Vous gardez votre esprit",
    description: "Un élixir épais, d'un rouge doré, qui bat comme un cœur dans la fiole. Celui qui l'avale sent sa peau se couvrir d'écailles et ses épaules s'ouvrir en ailes : pour une heure, il est un dragon.",
    effets: [{"k":"utilitaire","v":"forme de dragon adulte, 1 h"},{"k":"deplacement","v":"vol"},{"k":"degats","v":"souffle 10d6"}],
    elements: ["feu"], tags: ["dragon","potion","consommable"], droits: "MCC", visuel: {"teinte":"#b91c1c","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["feu","vol"]}
  },
  {
    id: "obj-0388", nom: "Fiole du Faux Remède", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Maudite : ressemble à un soin ; le buveur subit 2d6 poison et est empoisonné 1 h (Con DD 12 : moitié, pas d'empoisonnement)",
    description: "Elle a la couleur, l'odeur et même l'étiquette d'un remède de guérisseur. Seul un goût de fer au fond de la gorge trahit la ruse, trop tard pour celui qui l'a bue.",
    effets: [{"k":"degats","v":"poison","n":"2d6"},{"k":"malediction","v":"empoisonné 1 h, Con DD 12"}],
    elements: ["poison"], tags: ["maudit","consommable"], droits: "MCC", visuel: {"teinte":"#ef4444","motif":"crane"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0389", nom: "Décoction de l'Écorce", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "1 h : réduit de 3 tous les dégâts de feu subis",
    description: "Brassée à partir de l'écorce des arbres qui ont survécu aux grands incendies, elle laisse sur la peau une pellicule rugueuse qui supporte la flamme mieux que la chair.",
    effets: [{"k":"resistance","v":"feu −3, 1 h","n":3}],
    elements: ["feu"], tags: ["protection","consommable"], droits: "MCC", visuel: {"teinte":"#92400e","motif":"flammes","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["feu","protection"]}
  },
  {
    id: "obj-0390", nom: "Sirop de Branchies", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "30 min : respirer sous l'eau et y voir clairement",
    description: "Un sirop salé et légèrement pétillant. Pendant une demi-heure, de fines fentes s'ouvrent derrière les oreilles du buveur et ses yeux s'accommodent à la pénombre des profondeurs.",
    effets: [{"k":"utilitaire","v":"respiration aquatique 30 min"},{"k":"vision","v":"sous l'eau"}],
    elements: ["eau"], tags: ["eau","consommable"], droits: "MCC", visuel: {"teinte":"#06b6d4","motif":"vagues","variante":"ampoule"},
    quete: {"slot":"besace","ecole":null,"traits":["eau","nage"]}
  },
  {
    id: "obj-0391", nom: "Gnôle du Cracheur de Feu", rarete: "PC", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "2 fois dans les 10 min (action bonus) : cône de feu de 4,5 m, 2d6 feu (Dex DD 12 : moitié)",
    description: "L'eau-de-vie des forains d'Ashnard, qui brûle autant la gorge que l'air devant soi. Après une gorgée, deux souffles de flammes sont prêts à jaillir.",
    effets: [{"k":"degats","v":"feu, cône 4,5 m","n":"2d6"}],
    elements: ["feu"], tags: ["spectacle","consommable"], droits: "MCC", visuel: {"teinte":"#f97316","motif":"flammes","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["feu"]}
  },
  {
    id: "obj-0392", nom: "Tonique des Grands Chemins", rarete: "TR", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Efface toute fatigue, guérit poisons et maladies. Pendant 24 h, chaque repos court rend 2d8 PV de plus",
    description: "Le remède favori de Dame Hessaline, la guérisseuse des routes du sud. Amer et doré, il chasse la fièvre, la faiblesse et le poison, et donne au corps une seconde jeunesse le temps d'un jour.",
    effets: [{"k":"soin","v":"fatigue, poison, maladie"},{"k":"soin","v":"repos court +2d8, 24 h"}],
    elements: [], tags: ["potion","consommable","hessaline"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"lierre","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0393", nom: "Philtre de l'Éclair Vivant", rarete: "TR", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 1 min : vitesse doublée, +2 CA, une action de plus par tour (attaque, course ou esquive). Ensuite, -3 m de vitesse 1 h",
    description: "Un liquide argenté qui crépite comme un orage dans la fiole. Le monde ralentit autour du buveur : il frappe deux fois, court partout, puis paie ce sprint par une heure de jambes lourdes.",
    effets: [{"k":"deplacement","v":"vitesse doublée, 1 min"},{"k":"bonus_ca","v":"1 min","n":2},{"k":"utilitaire","v":"action supplémentaire"},{"k":"malediction","v":"vitesse -3 m, 1 h"}],
    elements: ["foudre"], tags: ["potion","consommable","vitesse"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"eclairs"},
    quete: {"slot":"besace","ecole":null,"traits":["foudre","vitesse"]}
  },
  {
    id: "obj-0394", nom: "Potion des Ailes d'Écume", rarete: "TR", type: "potion", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pendant 1 h : vol à 12 m. Dix minutes avant la fin, des plumes tombent pour prévenir ; ensuite, descente lente sans dégât",
    description: "Une potion mousseuse et blanche, qui pétille comme l'écume des falaises. Des ailes de lumière poussent dans le dos du buveur, et perdent leurs plumes une à une avant de s'éteindre.",
    effets: [{"k":"deplacement","v":"vol 1 h","n":12},{"k":"protection","v":"descente lente à la fin"}],
    elements: ["air"], tags: ["potion","consommable","vol"], droits: "MCC", visuel: {"teinte":"#f8fafc","motif":"plumes","variante":"flacon"},
    quete: {"slot":"besace","ecole":null,"traits":["vol","protection"]}
  },
  {
    id: "obj-0395", nom: "Poivre de Chahut", rarete: "PC", type: "merveilleux", forme: "sac",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Usage unique : zone de 3 m, Con DD 12 ou désavantage aux attaques et tests pendant 1 round (éternuements)",
    description: "Un sachet de poivre gris moulu avec de la poussière de fée. Lancé au visage d'un groupe, il déclenche une crise d'éternuements qui ruine toute coordination.",
    effets: [{"k":"controle","v":"désavantage 1 round, zone 3 m, Con DD 12"}],
    elements: [], tags: ["farce","consommable"], droits: "MCC", visuel: {"teinte":"#a8a29e","motif":"fumee","variante":"bourse"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0396", nom: "Marionnette Sentinelle", rarete: "C", type: "merveilleux", forme: "figurine",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Posée près d'une porte : couine et vous tire la manche si quelqu'un entre pendant votre sommeil",
    description: "Une petite marionnette de bois aux yeux de verre. On l'assoit près de la porte avant de dormir ; si quelqu'un entre, elle couine et vient tirer son propriétaire par la manche.",
    effets: [{"k":"detection","v":"alarme de chambre"}],
    elements: [], tags: ["veille","jouet"], droits: "MCC", visuel: {"teinte":"#fca5a5","motif":"yeux","variante":"pantin"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0397", nom: "Cendre d'Effacement", rarete: "PC", type: "merveilleux", forme: "sac",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Usage unique : vous devenez invisible 1 min (fin si vous attaquez ou lancez un sort)",
    description: "Une pincée de cendre grise prise au foyer d'un ermite qui voulait être oublié. Frottée sur le front, elle efface son porteur du regard des autres pendant une minute.",
    effets: [{"k":"invisibilite","v":"soi, 1 min"}],
    elements: ["ombre"], tags: ["discretion","consommable"], droits: "MCC", visuel: {"teinte":"#9ca3af","motif":"fumee","variante":"bourse"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre","discretion"]}
  },
  {
    id: "obj-0398", nom: "Sel d'Assèchement", rarete: "PC", type: "merveilleux", forme: "sac",
    usage: "charges", charges: {"max":4,"recharge":"jamais"}, harmonisation: false,
    resume: "4 pincées : assèche jusqu'à 200 L d'eau en un galet de sel ; jeté sur une créature d'eau ou de boue : 2d6 dégâts",
    description: "Un sel gris et grossier ramassé dans les marais salants morts. Une pincée suffit à boire un tonneau entier, et les créatures faites d'eau le craignent comme le feu.",
    effets: [{"k":"utilitaire","v":"assèche 200 L"},{"k":"degats","v":"contre créatures d'eau ou de boue","n":"2d6"}],
    elements: ["eau"], tags: ["utilitaire"], droits: "MCC", visuel: {"teinte":"#e5e7eb","motif":"gouttes","variante":"bourse"},
    quete: {"slot":"besace","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0399", nom: "Grimoire du Vil Plomb", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "3 charges/aube : change la matière d'un objet non tenu de 1 kg au plus pendant 1 h (bois en pierre, fer en verre, corde en chaîne…)",
    description: "Un alchimiste d'Ashnard y consigna ses expériences ratées : jamais d'or, mais une foule de transmutations utiles. Son lecteur change une serrure en verre ou une corde en chaîne, le temps d'une heure.",
    effets: [{"k":"utilitaire","v":"transmute un objet de 1 kg, 1 h"}],
    elements: [], tags: ["alchimie","savoir"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"rouages"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0400", nom: "Nappe du Puits Sans Fond", rarete: "L", type: "merveilleux", forme: "tapis",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "Dépliée au sol ou au mur : un puits de 2 m vers un autre monde (choisi par le MJ), ouvert dans les deux sens. Repliable ; 1/aube",
    description: "Une nappe noire semée de petites étoiles, qu'on croirait faite pour un banquet. Déployée, elle n'est plus qu'un trou ouvert sur un ciel inconnu ; ce qui en sort n'est pas toujours prévu.",
    effets: [{"k":"deplacement","v":"passage vers un autre monde"}],
    elements: ["force"], tags: ["planaire"], droits: "MCC", visuel: {"teinte":"#4c1d95"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0401", nom: "Tapis de la Cave Roulée", rarete: "R", type: "merveilleux", forme: "rouleau",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Déroulé au sol : une cave de 3 × 3 × 2 m avec trappe ; roulé, il emporte son contenu (pas plus de 1 min d'air pour un être vivant)",
    description: "Un petit tapis brun qu'on prendrait pour une serpillière. Déroulé sur un sol, il ouvre une cave sèche et fraîche ; roulé sous le bras, il emporte la cave et tout ce qu'on y a rangé.",
    effets: [{"k":"stockage","v":"cave de 3 × 3 × 2 m"},{"k":"utilitaire","v":"abri portatif"}],
    elements: ["force"], tags: ["rangement"], droits: "MCC", visuel: {"teinte":"#92400e","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0402", nom: "Verres de l'Œillade", rarete: "PC", type: "merveilleux", forme: "lunettes",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3 charges : un humanoïde à 9 m qui croise votre regard oublie votre visage dès que vous sortez de sa vue (Sag DD 13)",
    description: "Des lunettes aux verres légèrement teintés de mauve. Un clin d'œil derrière eux, et la personne qu'on regarde ne saura plus dire, un instant plus tard, à quoi ressemblait celui qu'elle a croisé.",
    effets: [{"k":"controle","v":"oubli du visage, Sag DD 13"}],
    elements: ["psychique"], tags: ["discretion","espionnage"], droits: "MCC", visuel: {"teinte":"#c084fc","motif":"yeux"},
    quete: {"slot":"besace","ecole":null,"traits":["discretion","controle"]}
  },
  {
    id: "obj-0403", nom: "Manteau de la Nuit Semée", rarete: "TR", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":5,"recharge":"crepuscule","recup":"1d4+1"}, harmonisation: true,
    resume: "+1 aux sauvegardes. 5 étoiles brodées : en décrocher une lance 1d4+1 traits de force de 1d4+1 (1) ; 1/aube : passer en esprit au-delà des étoiles",
    description: "Une robe bleu nuit où brillent de petites étoiles cousues. On peut les arracher et les lancer comme des traits ; elles repoussent au crépuscule, et le tissu ouvre parfois un passage vers Outre-Ciel.",
    effets: [{"k":"bonus_save","n":1},{"k":"degats","v":"force, 1d4+1 traits"},{"k":"deplacement","v":"voyage vers Outre-Ciel"}],
    elements: ["force"], tags: ["astral","outre-ciel"], droits: "MCC", visuel: {"teinte":"#312e81","motif":"etoiles"},
    quete: {"slot":"cape","ecole":null,"traits":[]}
  },
  {
    id: "obj-0404", nom: "Manteau aux Poches Cousues", rarete: "PC", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "6 poches de 2 kg sans poids ; 1/jour : une poche vide fournit un objet ordinaire d'aventurier (≤ 1 po) qui disparaît au crépuscule",
    description: "Un long manteau de colporteur aux six poches cousues de fil d'argent. Ce qu'on y range ne pèse rien, et chaque jour l'une d'elles offre l'objet qui manquait : une craie, une ficelle, une bougie, un crochet…",
    effets: [{"k":"stockage","v":"6 poches × 2 kg sans poids"},{"k":"utilitaire","v":"objet ordinaire temporaire, 1/jour"}],
    elements: [], tags: ["voyage","pratique"], droits: "MCC", visuel: {"teinte":"#a16207","motif":"cle"},
    quete: {"slot":"cape","ecole":null,"traits":[]}
  },
  {
    id: "obj-0405", nom: "Toge du Haut Conseil", rarete: "L", type: "merveilleux", forme: "cape",
    usage: "permanent", charges: null, harmonisation: "ensorceleur, magicien ou occultiste",
    resume: "Sans armure : CA 15 + Dex. Avantage aux sauvegardes contre la magie. +2 au DD et à l'attaque de vos sorts",
    description: "La toge des membres du Haut Conseil des mages d'Ashnard, brodée de leurs couleurs. Elle protège comme une armure et donne au moindre sort de son porteur un poids que nul n'ose ignorer.",
    effets: [{"k":"bonus_ca","v":"CA 15 + Dex"},{"k":"bonus_save","v":"avantage contre la magie"},{"k":"bonus_dd","v":"sorts","n":2}],
    elements: ["force"], tags: ["archimage"], droits: "MCC", visuel: {"teinte":"#7c3aed"},
    quete: {"slot":"cape","ecole":null,"traits":[]}
  },
  {
    id: "obj-0406", nom: "Robe aux Cent Yeux Brodés", rarete: "R", type: "merveilleux", forme: "cape",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Impossible à surprendre ; avantage en Perception (vue) ; voir l'invisible à 9 m ; désavantage aux sauvegardes contre l'aveuglement par la lumière",
    description: "Une robe de soie couverte d'yeux brodés au fil d'or, qui s'ouvrent et se ferment au hasard. Rien n'échappe à son porteur, devant ni derrière, mais un éclair de lumière l'éblouit cent fois plus fort.",
    effets: [{"k":"vision","v":"voir l'invisible","n":9},{"k":"bonus","v":"Perception (vue)"},{"k":"malediction","v":"sensible à la lumière vive"}],
    elements: [], tags: ["vigilance"], droits: "MCC", visuel: {"teinte":"#facc15","motif":"yeux"},
    quete: {"slot":"cape","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0407", nom: "Robe des Sept Éclats", rarete: "TR", type: "merveilleux", forme: "cape",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: true,
    resume: "3 charges : la robe flamboie de 7 couleurs jusqu'à votre prochain tour ; les attaquants ont désavantage et ceux à 6 m sont éblouis (Sag DD 15)",
    description: "Une robe de soie qui semble grise jusqu'à ce qu'on la secoue : alors elle éclate en toutes les couleurs de l'arc-en-ciel. Personne ne peut fixer son porteur sans plisser les yeux.",
    effets: [{"k":"protection","v":"attaquants désavantagés"},{"k":"controle","v":"éblouis, Sag DD 15","n":6}],
    elements: ["radiant"], tags: ["lumiere"], droits: "MCC", visuel: {"teinte":"#f0abfc","motif":"rayons"},
    quete: {"slot":"cape","ecole":null,"traits":["lumiere","protection","controle"]}
  },
  {
    id: "obj-0408", nom: "Grenat de la Garde-Arcane", rarete: "C", type: "merveilleux", forme: "gemme",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "lanceur",
    resume: "Fixé à une armure ; 1/jour, en lançant un sort : +1 CA jusqu'à votre prochain tour",
    description: "Les mages de guerre d'Ashnard le sertissent sur leur armure. Quand ils lancent un sort au cœur de la mêlée, la pierre s'illumine et dresse un bref voile protecteur.",
    effets: [{"k":"bonus_ca","v":"1/jour en lançant un sort","n":1}],
    elements: ["force"], tags: ["mage","protection"], droits: "MCC", visuel: {"teinte":"#e11d48","motif":"etoiles","variante":"coussin"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0409", nom: "Besace du Montreur de Bêtes", rarete: "PC", type: "merveilleux", forme: "sac",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : en sortir une petite bête de bois animée 1 h (flair, garde ou portage), qui ne combat pas",
    description: "La besace d'un montreur de foire, pleine de jouets de bois sculpté. Une fois par jour, on y plonge la main et on en tire un chien, un furet ou une chèvre de bois qui s'anime et rend service jusqu'à la fin de l'heure.",
    effets: [{"k":"invocation","v":"petite bête de bois utilitaire 1 h"}],
    elements: [], tags: ["compagnon"], droits: "MCC", visuel: {"teinte":"#d97706","motif":"etoiles","variante":"besace"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0410", nom: "Sachet des Graines Folles", rarete: "R", type: "merveilleux", forme: "sac",
    usage: "charges", charges: {"max":6,"recharge":"jamais"}, harmonisation: false,
    resume: "6 graines : plantée et arrosée, une graine donne au d10 un prodige (arbre fruitier, baies soignantes, champignon explosif, maison-citrouille…)",
    description: "Un sachet de toile rempli de graines toutes différentes. Personne ne sait ce qui va pousser : un pommier en une minute, des baies qui soignent, ou une citrouille assez grande pour y dormir.",
    effets: [{"k":"utilitaire","v":"prodige aléatoire (table d10)"}],
    elements: ["terre"], tags: ["hasard","nature"], droits: "MCC", visuel: {"teinte":"#84cc16","motif":"lierre","variante":"bourse"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0411", nom: "Besace à la Bouche Affamée", rarete: "TR", type: "merveilleux", forme: "sac",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Ce qu'on y glisse disparaît en bas d'un estomac magique. Une main plongée a 1 chance sur 3 d'être happée (For DD 15). Chaque aube, il digère tout",
    description: "Une besace de cuir épais, chaude et qui gargouille. Une bête invisible y vit : elle avale tout ce qu'on lui donne, et parfois un bras trop curieux, avant de tout digérer à l'aube.",
    effets: [{"k":"stockage","v":"détruit le contenu à l'aube"},{"k":"malediction","v":"happe une main, For DD 15"}],
    elements: [], tags: ["maudit","piege"], droits: "MCC", visuel: {"teinte":"#7c2d12","motif":"crane","variante":"besace"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0412", nom: "Besace de la Cave Profonde", rarete: "PC", type: "merveilleux", forme: "sac",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Contient 100 kg (1 m³) et pèse toujours 3 kg ; recrache toute créature vivante",
    description: "Une besace de cuir qui ouvre sur une petite cave fraîche et sombre, bien plus grande que le sac. On y range vivres, trésors et outils ; mais aucun être vivant n'y tient : le sac le recrache aussitôt.",
    effets: [{"k":"stockage","v":"100 kg, 1 m³, poids fixe 3 kg"}],
    elements: [], tags: ["voyage","stockage"], droits: "MCC", visuel: {"teinte":"#78716c","motif":"cle","variante":"besace"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0413", nom: "Liane de Ronces", rarete: "C", type: "arme", forme: "fouet",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Fouet : une cible de taille Petite ou moins touchée est entravée (Force DD 10 pour se libérer)",
    description: "Une liane de ronce séchée et tressée, dure comme du cuir. Elle s'enroule autour des petites créatures qu'elle touche et les retient jusqu'à ce qu'elles s'arrachent à ses épines.",
    effets: [{"k":"controle","v":"entrave les Petites créatures"}],
    elements: ["terre"], tags: ["nature"], droits: "MCC", visuel: {"teinte":"#65a30d","motif":"lierre"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0414", nom: "Scarabée de l'Âme Gardée", rarete: "L", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":10,"recharge":"jamais"}, harmonisation: true,
    resume: "Avantage aux sauvegardes contre les sorts. 10 charges : changer un échec contre la mort ou les morts-vivants en réussite (réaction). Vide : poussière",
    description: "Un scarabée de lapis et d'or, dont les élytres s'ouvrent quand la mort approche. Il étend ses ailes devant l'âme de son porteur, jusqu'au jour où il n'a plus de forces et tombe en poussière bleue.",
    effets: [{"k":"bonus_save","v":"avantage contre les sorts"},{"k":"protection","v":"échec contre la mort annulé"}],
    elements: ["radiant"], tags: ["protection"], droits: "MCC", visuel: {"teinte":"#2563eb","variante":"broche"},
    quete: {"slot":"amulette","ecole":null,"traits":["lumiere","protection"]}
  },
  {
    id: "obj-0415", nom: "Chevalière du Bon Présage", rarete: "C", type: "anneau", forme: "anneau",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Le sceau imprimé sur une lettre indique au destinataire si elle a été ouverte en route",
    description: "Une chevalière d'argent au sceau d'une étoile à huit branches. La cire marquée de son empreinte verdit si un curieux l'a brisée puis recollée : les messagers malhonnêtes la redoutent.",
    effets: [{"k":"detection","v":"lettre ouverte en route"}],
    elements: [], tags: ["message","securite"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"etoiles"},
    quete: {"slot":"anneau","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0416", nom: "Sceptre Boit-Sorts", rarete: "TR", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":30,"recharge":"jamais"}, harmonisation: true,
    resume: "Réaction : absorber un sort qui ne vise que vous (gardé en charges = son niveau, 30 max). Rend un emplacement de même niveau (5 max)",
    description: "Un sceptre au bout creux comme une gorge ouverte. Les sorts qui le visent y sont avalés, et sa réserve sert ensuite à nourrir ceux de son porteur. Plein, il ne boit plus jamais.",
    effets: [{"k":"protection","v":"absorbe un sort qui vous vise"},{"k":"stockage","v":"niveaux de sort, 30 max"},{"k":"utilitaire","v":"rend un emplacement de sort"}],
    elements: ["force"], tags: ["anti-magie"], droits: "MCC", visuel: {"teinte":"#6366f1","motif":"spirale","variante":"globe"},
    quete: {"slot":"main","ecole":null,"traits":["protection","anti_magie"]}
  },
  {
    id: "obj-0417", nom: "Sceptre aux Six Formes", rarete: "L", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "Masse +3 qui devient épée, hache, lance, échelle, bélier ou boussole. 3/aube : drain 5d6 (Con DD 17), paralysie 1 min (For DD 17), terreur 9 m",
    description: "Le sceptre des anciens souverains, couvert de boutons de gemme. Chaque bouton change sa forme : arme, outil ou guide. Et dans les mains d'un vrai seigneur, il fait plier les genoux d'une armée.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"utilitaire","v":"6 formes"},{"k":"degats","v":"drain 5d6, Con DD 17"},{"k":"controle","v":"paralysie, terreur"}],
    elements: ["necrotique"], tags: ["noblesse","commandement"], droits: "MCC", visuel: {"teinte":"#facc15","variante":"globe"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0418", nom: "Sceptre du Retour à l'Aube", rarete: "L", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":6,"recharge":"aube","recup":"1"}, harmonisation: "clerc, druide ou paladin",
    resume: "6 charges : soigner 70 PV et guérir les maladies (1) ; ramener à la vie un mort récent (6). À 0 charge : 1 chance sur 20 qu'il s'efface",
    description: "Un sceptre d'or blanc dont la tête est un soleil levant. Il rend la santé à ceux qui souffrent et, une fois tous ses rayons dépensés, rappelle une âme au moment où l'aube touche son corps.",
    effets: [{"k":"soin","v":"70 PV, maladies"},{"k":"soin","v":"retour à la vie"}],
    elements: ["radiant"], tags: ["soin","resurrection"], droits: "MCC", visuel: {"teinte":"#fef08a","variante":"sceau"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","soin"]}
  },
  {
    id: "obj-0419", nom: "Sceptre du Jardin Clos", rarete: "TR", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":1,"recharge":"decade"}, harmonisation: false,
    resume: "Emmène jusqu'à 100 créatures dans un jardin caché hors du monde, pour 100 jours divisés par leur nombre ; 1 dé de vie rendu par heure ; tous les 10 jours",
    description: "Un sceptre de bois fleuri dont la tête est une petite porte de jardin. Tournée, elle conduit tout un village dans un clos paisible où l'on se soigne avant de revenir là d'où l'on est parti.",
    effets: [{"k":"deplacement","v":"refuge pour 100 créatures"},{"k":"soin","v":"1 dé de vie par heure"}],
    elements: ["force"], tags: ["refuge","planaire"], droits: "MCC", visuel: {"teinte":"#86efac","motif":"fleurs","variante":"sceau"},
    quete: {"slot":"main","ecole":null,"traits":["soin"]}
  },
  {
    id: "obj-0420", nom: "Sceptre du Bon Roi", rarete: "R", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "1/aube : les créatures de votre choix à 18 m, Sagesse DD 14, ne peuvent pas vous attaquer et doivent vous écouter pendant 1 min",
    description: "Le sceptre d'un roi qui préférait parler à combattre. Levé bien haut, il impose le silence et le respect : même les plus hostiles baissent les armes, le temps d'entendre ce que son porteur a à dire.",
    effets: [{"k":"controle","v":"trêve forcée 1 min, Sagesse DD 14"}],
    elements: ["psychique"], tags: ["royaute","parole"], droits: "MCC", visuel: {"teinte":"#fcd34d","motif":"etoiles","variante":"globe"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0421", nom: "Sceptre du Guet Sans Sommeil", rarete: "TR", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Avantage en Perception et à l'initiative. À volonté : sentir la magie, le poison, l'invisible. 1/aube : aura de 9 m, +1 CA et sauvegardes aux alliés 10 min",
    description: "Le sceptre des capitaines de nuit d'Ashnard, surmonté d'un œil de verre qui ne se ferme jamais. Rien n'approche sans qu'il le voie, et son aura garde éveillés tous ceux qui veillent avec lui.",
    effets: [{"k":"bonus","v":"Perception, initiative"},{"k":"detection","v":"magie, poison, invisible"},{"k":"bonus_ca","v":"alliés, 9 m, 10 min","n":1},{"k":"bonus_save","v":"alliés","n":1}],
    elements: [], tags: ["vigilance"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"yeux","variante":"globe"},
    quete: {"slot":"main","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0422", nom: "Sceptre des Braises Damnées", rarete: "TR", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "Résistance au feu et au nécrotique. 2/aube (réaction) : renvoyer 3d10 feu à qui vous blesse ; ou maximiser les dés d'un sort de feu",
    description: "Un sceptre de fer rouge aux pointes tordues, qui fume quand on le serre. Il répond à chaque blessure par une gerbe de flammes noires, et ses sorts de feu brûlent toujours au plus fort.",
    effets: [{"k":"resistance","v":"feu, nécrotique"},{"k":"degats","v":"feu 3d10 en riposte"},{"k":"bonus_degats","v":"sort de feu maximisé"}],
    elements: ["feu","necrotique"], tags: ["fielon"], droits: "MCC", visuel: {"teinte":"#dc2626","motif":"flammes"},
    quete: {"slot":"main","ecole":null,"traits":["feu","protection"]}
  },
  {
    id: "obj-0423", nom: "Sceptre du Serment Noir", rarete: "PC", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "pactisant",
    resume: "+1 au DD des sorts de pactisant ; 1/jour : un sort de pactisant inflige +1d6 nécrotiques",
    description: "Un court sceptre d'ébène coiffé d'un sceau de cire noire qui ne fond jamais. Il rappelle à son porteur les termes de son pacte — et à ses ennemis, la puissance de celui qui l'a signé.",
    effets: [{"k":"bonus_dd","v":"sorts de pactisant","n":1},{"k":"degats","v":"nécrotique, 1/jour","n":"1d6"}],
    elements: ["necrotique"], tags: ["pacte"], droits: "MCC", visuel: {"teinte":"#7c3aed","motif":"crane"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0424", nom: "Sceptre du Clou d'Ancrage", rarete: "PC", type: "sceptre", forme: "sceptre",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: false,
    resume: "1/jour : planté (action), il reste fixe dans l'air 10 min et supporte 500 kg",
    description: "Un sceptre de fer brut à la tête en forme de clou de charpentier. Une fois par jour, on le plante dans le vide et il y reste, aussi solide qu'une poutre, le temps d'y accrocher une corde ou d'y bloquer une porte.",
    effets: [{"k":"utilitaire","v":"point fixe 500 kg, 10 min"}],
    elements: [], tags: ["exploration"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"cle","variante":"sceau"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0425", nom: "Sceptre des Algues Liantes", rarete: "R", type: "sceptre", forme: "sceptre",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Arme : 2 lanières d'algue, allonge 3 m, 1d6 contondants chacune ; si les deux touchent : vitesse 0 jusqu'à la fin de son tour (Force DD 14)",
    description: "Un sceptre de corail d'où pendent deux longues lanières d'algue vivante. Elles fouettent, s'enroulent et collent leurs victimes au sol comme le varech retient les noyés.",
    effets: [{"k":"degats","v":"contondant, 2 lanières","n":"1d6"},{"k":"controle","v":"vitesse 0, Force DD 14"}],
    elements: ["eau"], tags: ["mer"], droits: "MCC", visuel: {"teinte":"#2dd4bf","motif":"vagues","variante":"sceau"},
    quete: {"slot":"main","ecole":null,"traits":["eau","controle"]}
  },
  {
    id: "obj-0426", nom: "Selle des Longues Étapes", rarete: "PC", type: "merveilleux", forme: "selle",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Monture : +3 m de vitesse et 4 h de voyage en plus sans fatigue ; cavalier : +2 pour rester en selle",
    description: "Une selle de voyage au cuir patiné par mille lieues. Elle allège le pas de la monture, repousse sa fatigue, et garde le cavalier bien assis quand le cheval se cabre.",
    effets: [{"k":"deplacement","v":"monture +3 m","n":3},{"k":"utilitaire","v":"+4 h de voyage sans fatigue"},{"k":"bonus","v":"rester en selle","n":2}],
    elements: [], tags: ["monture","voyage"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":["vitesse"]}
  },
  {
    id: "obj-0427", nom: "Faucille du Jardin d'Argent", rarete: "PC", type: "arme", forme: "serpe",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "druide ou rôdeur",
    resume: "+1 attaque ; 1/jour : une plante coupée avec elle devient un remède qui soigne 1d6 PV",
    description: "Une faucille d'argent poli dont le fil ne s'émousse jamais. Elle sert d'arme aux gardiens des bois, et ce qu'elle récolte avec respect garde un peu de sa magie de guérison.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"soin","v":"remède végétal, 1/jour","n":"1d6"}],
    elements: ["radiant"], tags: ["nature","soin"], droits: "MCC", visuel: {"teinte":"#e2e8f0","motif":"lune"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","soin"]}
  },
  {
    id: "obj-0428", nom: "Eau des Liens Défaits", rarete: "L", type: "merveilleux", forme: "fiole",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "1d4+1 doses : dissout toute colle, ciment, chaîne magique ou toile sur 30 × 30 cm (action). Seule à défaire la Résine des Éternels Liens",
    description: "Une eau claire qui sent le citron et la pluie. Elle défait tout ce qui tient ensemble : la colle, le mortier, les nœuds, même les liens tissés par la magie. Personne n'a encore réussi à la garder longtemps.",
    effets: [{"k":"utilitaire","v":"dissout liens et colles"}],
    elements: ["eau"], tags: ["alchimie","consommable"], droits: "MCC", visuel: {"teinte":"#67e8f9","variante":"ampoule"},
    quete: {"slot":"besace","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0429", nom: "Globe du Vide Noir", rarete: "L", type: "merveilleux", forme: "orbe",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Un trou rond de 60 cm qui efface ce qu'il touche (5d10 force, Dex DD 15). On le déplace par la pensée à 18 m (Arcanes DD 23) ; raté : il vient vers vous",
    description: "Une sphère de néant absolu, plus noire que la nuit. Elle ne réfléchit rien, ne fait aucun bruit, et tout ce qui la touche cesse d'exister. Seul un esprit très sûr de lui ose la guider.",
    effets: [{"k":"degats","v":"force 5d10, efface"},{"k":"controle","v":"déplacement mental, Arcanes DD 23","n":18}],
    elements: ["force"], tags: ["neant","dangereux"], droits: "MCC", visuel: {"teinte":"#8b5cf6"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0430", nom: "Orbe-Geôle des Exilés", rarete: "R", type: "merveilleux", forme: "orbe",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Avantage contre le bannissement ; 1/jour : une fée, un fiélon, un céleste ou un élémentaire à 9 m est enfermé dans l'orbe 1 min (Charisme DD 15)",
    description: "Une sphère de cristal laiteux cerclée de fer. Les créatures venues d'autres mondes s'y retrouvent prisonnières, tournant comme des poissons dans un bocal, le temps de régler leur cas.",
    effets: [{"k":"controle","v":"emprisonne un extraplanaire 1 min, Charisme DD 15"},{"k":"bonus_save","v":"contre le bannissement"}],
    elements: ["force"], tags: ["prison"], droits: "MCC", visuel: {"teinte":"#c4b5fd","motif":"cle"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0431", nom: "Homard d'Acier de Brizolet", rarete: "L", type: "merveilleux", forme: "bateau",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Tonneau de 250 kg qui devient un homard mécanique pilotable (2 passagers, 9 m, plongée 300 m, 12 h d'air, pinces de 2d8). 10 leviers",
    description: "Maître Brizolet, inventeur un peu fou, voulait visiter le fond des mers sans se mouiller. Il en sortit ce tonneau à leviers, qui se déplie en homard de fer et marche au fond de l'océan.",
    effets: [{"k":"deplacement","v":"nage et marche sous l'eau","n":9},{"k":"protection","v":"coque blindée"},{"k":"degats","v":"pinces 2d8"}],
    elements: ["eau"], tags: ["mecanique","brizolet"], droits: "MCC", visuel: {"teinte":"#ef4444"},
    quete: {"slot":"besace","ecole":null,"traits":["eau","nage","protection"]}
  },
  {
    id: "obj-0432", nom: "Talisman du Maître du Vide", rarete: "L", type: "merveilleux", forme: "amulette",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "Doublez votre bonus pour guider un Globe du Vide Noir, et déplacez-le de 6 m de plus par action. Il ne revient jamais vers vous",
    description: "Un talisman d'obsidienne percé d'un trou parfaitement rond. Il est le seul à tenir en laisse le Globe du Vide Noir ; son porteur le promène comme un chien bien dressé.",
    effets: [{"k":"controle","v":"maîtrise du Globe du Vide Noir"},{"k":"protection","v":"le globe ne vient pas vers vous"}],
    elements: ["force"], tags: ["neant"], droits: "MCC", visuel: {"teinte":"#a78bfa","variante":"disque"},
    quete: {"slot":"amulette","ecole":null,"traits":["protection","controle"]}
  },
  {
    id: "obj-0433", nom: "Talisman de l'Aube Pure", rarete: "L", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":6,"recharge":"jamais"}, harmonisation: "cœur bon",
    resume: "Brûle de 6d6 radiant les cœurs mauvais qui le touchent. +2 à vos sorts divins. 6 charges : ouvrir sous un être mauvais une faille de lumière (Sag DD 20)",
    description: "Un talisman d'or blanc où brille une aube éternelle. Il refuse les mains mauvaises et peut, à la demande d'un juste, ouvrir sous les pieds du mal une crevasse de lumière qui l'emporte.",
    effets: [{"k":"degats","v":"radiant 6d6 aux mauvais"},{"k":"bonus_dd","v":"sorts divins","n":2},{"k":"controle","v":"faille de lumière, Sag DD 20"}],
    elements: ["radiant"], tags: ["bien","foi"], droits: "MCC", visuel: {"teinte":"#fef9c3","variante":"hexa"},
    quete: {"slot":"amulette","ecole":null,"traits":["lumiere","controle"]}
  },
  {
    id: "obj-0434", nom: "Talisman de la Nuit Totale", rarete: "L", type: "merveilleux", forme: "amulette",
    usage: "charges", charges: {"max":6,"recharge":"jamais"}, harmonisation: "cœur mauvais",
    resume: "Brûle de 6d6 nécrotique les cœurs bons qui le touchent. +2 à vos sorts divins. 6 charges : ouvrir sous un être bon une faille d'ombre (Sag DD 20)",
    description: "Le jumeau maudit de l'Aube Pure, une pierre noire où s'éteignent les lumières. Il sert ceux qui ont choisi les ténèbres et ouvre, sous les justes, un gouffre d'où rien ne remonte.",
    effets: [{"k":"degats","v":"nécrotique 6d6 aux bons"},{"k":"bonus_dd","v":"sorts divins","n":2},{"k":"controle","v":"faille d'ombre, Sag DD 20"}],
    elements: ["necrotique","ombre"], tags: ["mal","maudit"], droits: "MCC", visuel: {"teinte":"#7c3aed","variante":"hexa"},
    quete: {"slot":"amulette","ecole":null,"traits":["ombre","controle"]}
  },
  {
    id: "obj-0435", nom: "Tambourin des Marches Forcées", rarete: "PC", type: "merveilleux", forme: "tambour",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "barde",
    resume: "1/jour : les alliés à 9 m gagnent +3 m de vitesse pendant 1 min",
    description: "Un tambourin de régiment, peau tendue et cerclage de laiton. Battu au pas de charge, il donne des ailes aux jambes de toute une troupe pendant une minute.",
    effets: [{"k":"deplacement","v":"alliés à 9 m, 1 min","n":3}],
    elements: [], tags: ["musique","barde","soutien"], droits: "MCC", visuel: {"teinte":"#f87171","motif":"notes"},
    quete: {"slot":"besace","ecole":null,"traits":["vitesse"]}
  },
  {
    id: "obj-0436", nom: "Natte des Caravaniers", rarete: "TR", type: "merveilleux", forme: "tapis",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Tapis qui vole sur un mot (à 9 m) : taille au d4, de 1 passager à 18 m de vitesse jusqu'à 4 passagers à 9 m ; surchargé, vitesse divisée par deux",
    description: "Une natte tressée aux couleurs du désert, usée par des siècles de voyages. Elle se soulève sur un mot et file au-dessus des dunes, plus ou moins vite selon ce qu'elle porte.",
    effets: [{"k":"deplacement","v":"vol, 9 à 18 m selon taille"}],
    elements: ["air"], tags: ["vol","voyage"], droits: "MCC", visuel: {"teinte":"#d97706","motif":"spirale"},
    quete: {"slot":"besace","ecole":null,"traits":["vol"]}
  },
  {
    id: "obj-0437", nom: "Arcane des Sept Voiles", rarete: "A", type: "merveilleux", forme: "carte",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: true,
    resume: "1 tirage/aube parmi 7 voiles (bienfait ou fardeau jusqu'à l'aube) ; Lecture 2/aube : révèle le désir ou la peur d'une créature ; impossible à abandonner",
    description: "Sept cartes d'os peintes par Mère Ondrée, la diseuse des routes, qui y cacha une part de sa voix. À chaque aube, le porteur tire un voile : il y gagne la parole de tous les peuples, l'œil qui voit la magie, le sens des choses perdues… ou s'y fait voler un souvenir. Posée devant quelqu'un, une carte dévoile ce qu'il désire ou redoute le plus. Qui tente de s'en défaire la retrouve au matin, au fond de sa besace.",
    effets: [{"k":"utilitaire","v":"Tirage du jour : 1 voile au hasard parmi 7"},{"k":"communication","v":"Voile du Verbe : comprendre toutes les langues"},{"k":"detection","v":"Voile du Prodige : magie à 9 m"},{"k":"detection","v":"Voile du Chemin : direction d'un objet perdu"},{"k":"bonus_ca","v":"Voile du Rempart","n":1},{"k":"malediction","v":"Voile du Gouffre : perte d'un souvenir"},{"k":"detection","v":"Lecture : désir ou peur d'une créature"},{"k":"malediction","v":"revient toujours à son porteur"}],
    elements: ["ombre","psychique"], tags: ["artefact","maudit","divination","quete"], droits: "MCC", visuel: {"teinte":"#fda4af","motif":"voiles"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre","detection","communication"]}
  },
  {
    id: "obj-0438", nom: "Tatouage de Mailles d'Encre", rarete: "PC", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Sans armure : +1 CA ; 1/jour (réaction) : +3 CA contre une attaque",
    description: "Un réseau d'anneaux entrelacés dessiné sur les épaules et le dos. Sans armure, l'encre se durcit sous les coups, et une fois par jour elle se soulève en véritables mailles au moment de l'impact.",
    effets: [{"k":"bonus_ca","v":"sans armure","n":1},{"k":"bonus_ca","v":"réaction, 1/jour","n":3}],
    elements: [], tags: ["protection","moine"], droits: "MCC", visuel: {"teinte":"#334155","motif":"etoiles","variante":"plume"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0439", nom: "Marque du Bouclier Buvard", rarete: "TR", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Résistance à un élément choisi à l'encrage. 1/aube (réaction) : immunité à ce type jusqu'à votre prochain tour et soin égal à la moitié des dégâts évités",
    description: "Un tatouage en forme d'écu, dont l'encre change de couleur selon l'élément qu'il garde. Il boit l'énergie qui frappe son porteur, et la lui rend en chaleur et en forces neuves.",
    effets: [{"k":"resistance","v":"élément choisi"},{"k":"immunite","v":"élément choisi, 1 tour"},{"k":"soin","v":"moitié des dégâts évités"}],
    elements: [], tags: ["tatouage"], droits: "MCC", visuel: {"teinte":"#38bdf8","motif":"rayons","variante":"plume"},
    quete: {"slot":"besace","ecole":null,"traits":["soin","protection"]}
  },
  {
    id: "obj-0440", nom: "Marque de la Source Tenace", rarete: "TR", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Résistance au nécrotique. 1/aube : quand vous tombez à 0 PV, revenez à 2d6 PV et gagnez avantage à votre prochaine attaque",
    description: "Une fontaine tatouée sur le cœur, dont l'eau semble couler quand on respire. Au moment de tomber, elle déborde et rend au corps assez de vie pour se relever et frapper.",
    effets: [{"k":"resistance","v":"nécrotique"},{"k":"soin","v":"relevé à 2d6 PV"}],
    elements: ["eau","radiant"], tags: ["tatouage","soin"], droits: "MCC", visuel: {"teinte":"#5eead4","motif":"gouttes","variante":"plume"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","eau","soin","protection"]}
  },
  {
    id: "obj-0441", nom: "Marque du Pas Fantôme", rarete: "TR", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "3/aube (action bonus) : jusqu'à votre prochain tour, vous traversez murs et créatures et résistez aux dégâts non magiques",
    description: "Une trace de pas tatouée sur la cheville, à moitié effacée. Le porteur devient l'espace d'un souffle aussi léger qu'un spectre, et passe à travers portes et gardes sans un bruit.",
    effets: [{"k":"deplacement","v":"traverse murs et créatures"},{"k":"resistance","v":"dégâts non magiques, 1 tour"}],
    elements: ["ombre"], tags: ["tatouage","spectre"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"voiles","variante":"lezard"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre","protection"]}
  },
  {
    id: "obj-0442", nom: "Marque de la Rage Rouge", rarete: "L", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":8,"recharge":"aube","recup":"1d6+2"}, harmonisation: true,
    resume: "8 charges : +3d6 nécrotique à un coup et récupérer autant de PV (1) ; réaction, imposer le désavantage à une attaque contre vous (1)",
    description: "Un tatouage rouge sombre qui court de l'épaule au poignet comme une coulée de sang. Il s'embrase en plein combat : chaque blessure infligée nourrit son porteur, et sa fureur fait trembler les assaillants.",
    effets: [{"k":"degats","v":"nécrotique 3d6"},{"k":"soin","v":"autant que les dégâts"},{"k":"protection","v":"désavantage à une attaque"}],
    elements: ["necrotique"], tags: ["tatouage","sang"], droits: "MCC", visuel: {"teinte":"#b91c1c","variante":"lezard"},
    quete: {"slot":"besace","ecole":null,"traits":["soin","protection"]}
  },
  {
    id: "obj-0443", nom: "Tatouage du Val-Cendré", rarete: "R", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "Vision dans le noir 18 m ; +2 Discrétion dans la pénombre ; 1/jour (réaction) : votre corps devient cendre, résistance à tous les dégâts d'une attaque",
    description: "Un tatouage gris pâle, à l'encre mêlée de cendres du Val-Cendré. Il assombrit le regard de son porteur, l'aide à se fondre dans la nuit, et le change en poussière quand un coup mortel arrive.",
    effets: [{"k":"vision","v":"dans le noir","n":18},{"k":"bonus","v":"Discrétion (pénombre)","n":2},{"k":"resistance","v":"tous les dégâts d'une attaque, 1/jour"}],
    elements: ["ombre"], tags: ["tatouage","val-cendre"], droits: "MCC", visuel: {"teinte":"#9ca3af","motif":"fumee","variante":"plume"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre","vision_nuit","discretion","protection"]}
  },
  {
    id: "obj-0444", nom: "Tatouage du Copiste", rarete: "C", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "1/jour : recopie parfaitement une page lue en 1 min",
    description: "Une plume d'encre tatouée sur le poignet. Une fois par jour, elle guide la main de son porteur pour reproduire, trait pour trait, une page entière lue un instant plus tôt.",
    effets: [{"k":"utilitaire","v":"copie exacte d'une page, 1/jour"}],
    elements: [], tags: ["scribe"], droits: "MCC", visuel: {"teinte":"#1e3a8a","motif":"plumes","variante":"plume"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0445", nom: "Tatouage des Crocs de Loup", rarete: "PC", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "1/jour : un loup d'encre jaillit du bras et mord une cible à 1,5 m, 2d6 perforants",
    description: "Une tête de loup tatouée sur l'avant-bras, gueule entrouverte. Une fois par jour, au cœur de la mêlée, elle bondit hors de la peau, mord, puis rentre se coucher sous l'épiderme.",
    effets: [{"k":"degats","v":"perforant, 1,5 m, 1/jour","n":"2d6"}],
    elements: [], tags: ["combat"], droits: "MCC", visuel: {"teinte":"#64748b","motif":"crane","variante":"lezard"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0446", nom: "Tatouage du Lierre Noueux", rarete: "PC", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "1/jour : un lierre d'encre jaillit jusqu'à 6 m, Force DD 13 ou la cible est entravée 1 min (répète la sauvegarde à chaque tour)",
    description: "Une tige de lierre tatouée qui s'enroule autour du poignet. Lancée d'un geste, elle file vers sa cible, s'enroule autour d'elle et la retient comme une haie vivante.",
    effets: [{"k":"controle","v":"entrave 6 m, Force DD 13"}],
    elements: ["terre"], tags: ["nature","controle"], droits: "MCC", visuel: {"teinte":"#16a34a","motif":"lierre","variante":"plume"},
    quete: {"slot":"besace","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0447", nom: "Tatouage du Lézard d'Encre", rarete: "C", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "1/jour : le tatouage devient un lézard d'encre qui explore 10 min ; vous voyez par ses yeux",
    description: "Un petit lézard dessiné sur l'avant-bras, qui change de place quand on ne le regarde pas. Une fois par jour, il se détache de la peau et file explorer recoins et fissures, offrant ses yeux à son hôte.",
    effets: [{"k":"vision","v":"voir par le lézard 10 min"},{"k":"invocation","v":"lézard d'encre"}],
    elements: ["ombre"], tags: ["espionnage"], droits: "MCC", visuel: {"teinte":"#10b981","motif":"yeux","variante":"lezard"},
    quete: {"slot":"besace","ecole":null,"traits":["ombre"]}
  },
  {
    id: "obj-0448", nom: "Tatouage du Mot Gravé", rarete: "PC", type: "merveilleux", forme: "tatouage",
    usage: "charges", charges: {"max":3,"recharge":"jamais"}, harmonisation: false,
    resume: "3 utilisations : lance un sort mineur choisi à la gravure, puis s'efface",
    description: "Un seul mot de pouvoir tatoué à l'encre d'argent, d'ordinaire au creux de la paume. Il se prononce trois fois — et à chaque fois une lettre s'efface, jusqu'à ce que la peau redevienne nue.",
    effets: [{"k":"sort","v":"sort mineur, 3 fois"}],
    elements: [], tags: ["consommable"], droits: "MCC", visuel: {"teinte":"#e5e7eb","motif":"etoiles","variante":"plume"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0449", nom: "Grimoire à la Langue Liée", rarete: "L", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: "magicien",
    resume: "Grimoire et focaliseur. 1/aube (action bonus) : lancer un sort écrit dedans sans emplacement ni paroles. Il murmure à son lecteur, parfois mal",
    description: "Un grimoire relié de cuir sombre, fermé par une langue de bronze. Il prête sa voix aux sorts de son maître, mais il a ses opinions, et ses conseils murmurés ne sont pas toujours bienveillants.",
    effets: [{"k":"stockage","v":"grimoire"},{"k":"sort","v":"sort gratuit 1/aube"},{"k":"malediction","v":"murmures douteux"}],
    elements: ["psychique"], tags: ["sentient","savoir"], droits: "MCC", visuel: {"teinte":"#9f1239"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0450", nom: "Carnet de l'Orateur", rarete: "TR", type: "merveilleux", forme: "livre",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Pratiquer ses discours 40 h sur 7 jours : Charisme +2 (maximum 22). Puis le carnet se vide pour 80 ans",
    description: "Les brouillons d'un tribun célèbre, raturés, annotés, pleins de traits d'esprit. À force de les répéter, la voix se pose, le regard s'affermit, et l'on finit par captiver une salle entière.",
    effets: [{"k":"bonus_carac","v":"Charisme (max 22)","n":2}],
    elements: [], tags: ["savoir","entrainement"], droits: "MCC", visuel: {"teinte":"#e879f9","motif":"notes"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0451", nom: "Carnet de l'Ermite", rarete: "TR", type: "merveilleux", forme: "livre",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Méditer ses pages 40 h sur 7 jours : Sagesse +2 (maximum 22). Puis le carnet se vide pour 80 ans",
    description: "Le journal d'un ermite des hauts plateaux, plein de silences, d'observations d'oiseaux et de pensées simples. Le suivre apprend à écouter le monde mieux que les autres.",
    effets: [{"k":"bonus_carac","v":"Sagesse (max 22)","n":2}],
    elements: [], tags: ["savoir","entrainement"], droits: "MCC", visuel: {"teinte":"#a3e635","motif":"lune"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0452", nom: "Carnet de l'Érudit", rarete: "TR", type: "merveilleux", forme: "livre",
    usage: "consommable", charges: null, harmonisation: false,
    resume: "Résoudre ses énigmes 40 h sur 7 jours : Intelligence +2 (maximum 22). Puis le carnet se vide pour 80 ans",
    description: "Un carnet d'énigmes, de calculs et de cartes célestes laissé par un érudit de Sélvane. Chaque page résolue aiguise l'esprit, jusqu'à voir des liens que personne n'avait remarqués.",
    effets: [{"k":"bonus_carac","v":"Intelligence (max 22)","n":2}],
    elements: [], tags: ["savoir","entrainement","selvane"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0453", nom: "Traité des Foudres Brèves", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "3 charges/aube : quand un de vos sorts inflige des dégâts, +1d8 tonnerre à une cible, repoussée de 3 m",
    description: "Un mince traité de mage de guerre, aux pages roussies par les détonations. Ses notes en marge enseignent comment ajouter un coup de tonnerre au bout de chaque sortilège.",
    effets: [{"k":"degats","v":"tonnerre","n":"1d8"},{"k":"controle","v":"recul 3 m"}],
    elements: ["tonnerre"], tags: ["savoir","guerre"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"eclairs"},
    quete: {"slot":"besace","ecole":null,"traits":["foudre","controle"]}
  },
  {
    id: "obj-0454", nom: "Longue-Vue des Mondes Lointains", rarete: "L", type: "merveilleux", forme: "lunette",
    usage: "charges", charges: {"max":1,"recharge":"semaine"}, harmonisation: true,
    resume: "Voir clair à 15 km. 1/semaine : après 1 h de visée, emporter jusqu'à 9 compagnons vers un monde aperçu dans le ciel (Arcanes DD 16)",
    description: "Une longue-vue de cuivre et de verre étoilé. Braquée sur la nuit, elle montre des mondes que personne n'a jamais vus ; avec de la patience, elle peut y emmener son observateur et ses amis.",
    effets: [{"k":"vision","v":"jusqu'à 15 km"},{"k":"deplacement","v":"voyage vers un monde lointain, 10 personnes"}],
    elements: ["force"], tags: ["astral","voyage"], droits: "MCC", visuel: {"teinte":"#38bdf8"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0455", nom: "Fourche du Pêcheur Ami", rarete: "PC", type: "arme", forme: "trident",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: true,
    resume: "3 charges : les poissons et bêtes aquatiques à 9 m comprennent un ordre simple pendant 10 min (Sag DD 12)",
    description: "Un trident de pêcheur au manche orné d'écailles d'argent. Plongé dans l'eau, il fait entendre aux bêtes du fond une prière simple : guide-moi, éloigne-toi, rapporte-moi ceci.",
    effets: [{"k":"communication","v":"ordre simple aux bêtes aquatiques, Sag DD 12"}],
    elements: ["eau"], tags: ["eau","animaux"], droits: "MCC", visuel: {"teinte":"#2dd4bf","motif":"vagues"},
    quete: {"slot":"main","ecole":null,"traits":["eau","communication"]}
  },
  {
    id: "obj-0456", nom: "Fourche des Reflux", rarete: "TR", type: "arme", forme: "trident",
    usage: "charges", charges: {"max":3,"recharge":"aube","recup":"1d3"}, harmonisation: true,
    resume: "+1 attaque et dégâts, +1d4 froid ; Reflux : attire la cible touchée de 3 m ; 3 charges : Voile d'écume (brume 6 m, 1 min)",
    description: "Forgée dans le bronze d'une cloche engloutie, elle sonne faiblement à chaque marée. Ses dents glacées mordent comme l'eau d'hiver, et chaque coup ramène l'adversaire vers son porteur, telle la vague qui se retire. Plantée dans le sol, elle exhale une brume d'écume salée où seul son maître voit clair.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"bonus_degats","n":1},{"k":"degats","v":"froid","n":"1d4"},{"k":"controle","v":"Reflux : attire la cible de 3 m"},{"k":"vision","v":"Voile d'écume : brume 6 m, 1 min, le porteur y voit"}],
    elements: ["eau","froid"], tags: ["eau","marin"], droits: "MCC", visuel: {"teinte":"#22d3ee","motif":"vagues"},
    quete: {"slot":"main","ecole":null,"traits":["froid","eau","controle"]}
  },
  {
    id: "obj-0457", nom: "Lame Brise-Écaille", rarete: "R", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 ; contre les dragons : +2d8 dégâts et ignore leurs résistances ; avantage aux sauvegardes contre la peur des dragons",
    description: "Forgée avec une écaille de dragon fondue dans l'acier, cette épée longue connaît la chair de ses cousins. Elle passe entre les écailles comme dans du beurre et rend le cœur de son porteur aussi froid que le sien.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"degats","v":"contre les dragons","n":"2d8"},{"k":"bonus_save","v":"contre la peur des dragons"}],
    elements: [], tags: ["dragon","tueuse"], droits: "MCC", visuel: {"teinte":"#16a34a","motif":"flammes"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0458", nom: "Hache Fauche-Colosse", rarete: "R", type: "arme", forme: "hache",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 ; contre les créatures Grandes ou plus : +1d8 dégâts et leur vitesse est divisée par deux jusqu'à la fin de leur prochain tour",
    description: "Une hache à long manche, faite pour frapper bas. Les bûcherons des Hautes-Terres l'utilisaient contre les trolls et les géants : on vise le jarret, et le colosse boite.",
    effets: [{"k":"bonus_attaque","n":1},{"k":"degats","v":"contre Grandes créatures et plus","n":"1d8"},{"k":"controle","v":"vitesse divisée par deux"}],
    elements: [], tags: ["geant","tueuse"], droits: "MCC", visuel: {"teinte":"#b45309","motif":"spirale"},
    quete: {"slot":"main","ecole":null,"traits":["controle"]}
  },
  {
    id: "obj-0459", nom: "Serment d'Aube", rarete: "L", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: "paladin",
    resume: "+2 attaque et dégâts ; +2d8 radiant contre fiélons et morts-vivants ; aura 4 m : +2 aux sauvegardes contre la magie",
    description: "Sa lame garde la lueur pâle de l'instant où le soleil franchit l'horizon. Les créatures nées des abîmes ou relevées de la tombe sentent la brûlure de l'aube à chaque coup. Tant qu'elle est tirée, ceux qui se tiennent près du paladin résistent mieux aux sortilèges ; chez les plus grands champions, ce cercle double de rayon.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"degats","v":"radiant contre fiélons et morts-vivants","n":"2d8"},{"k":"protection","v":"aura 4 m : +2 aux sauvegardes contre la magie (8 m au niveau 15)"}],
    elements: ["radiant"], tags: ["sacre","lumiere","paladin"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"rayons"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","protection"]}
  },
  {
    id: "obj-0460", nom: "Psautier du Bouclier", rarete: "R", type: "merveilleux", forme: "livre",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur de sorts",
    resume: "3 charges/aube (réaction) : une créature à 9 m gagne +3 CA contre une attaque ; 1/jour : un verset donne 2d4 PV temporaires aux alliés à 3 m",
    description: "Un psautier usé par les doigts de générations de gardiens de temple. Ses versets, murmurés au bon moment, dressent une protection invisible devant un ami ou réchauffent le courage de tout un groupe.",
    effets: [{"k":"protection","v":"+3 CA en réaction"},{"k":"protection","v":"PV temporaires, 3 m","n":"2d4"}],
    elements: ["radiant"], tags: ["priere","savoir"], droits: "MCC", visuel: {"teinte":"#93c5fd","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","protection"]}
  },
  {
    id: "obj-0461", nom: "Tunique du Voyageur Sec", rarete: "C", type: "merveilleux", forme: "cape",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Ne garde jamais l'humidité : sèche en 1 minute",
    description: "Trempée par une averse ou une traversée de gué, elle s'égoutte et sèche en une minute, sans jamais garder ni boue ni odeur de mouillé. Les messagers à cheval ne jurent que par elle.",
    effets: [{"k":"utilitaire","v":"séchage en 1 min"}],
    elements: ["eau"], tags: ["voyage","pratique"], droits: "MCC", visuel: {"teinte":"#7dd3fc","motif":"gouttes"},
    quete: {"slot":"cape","ecole":null,"traits":["eau"]}
  },
  {
    id: "obj-0462", nom: "Lame aux Neuf Soupirs", rarete: "TR", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":9,"recharge":"jamais","recup":"1d8+1"}, harmonisation: true,
    resume: "Épée +2. Sur un critique contre une créature à moins de 80 PV, elle peut l'abattre net (Con DD 16) ; chaque vie prise éteint une charge",
    description: "Une épée fine, dont la lame porte neuf petites encoches. À chaque coup fatal, l'une d'elles se referme dans un soupir ; quand il n'en reste plus, l'épée n'est plus qu'une belle arme.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"degats","v":"mort instantanée sur critique, Con DD 16"}],
    elements: ["necrotique"], tags: ["mort"], droits: "MCC", visuel: {"teinte":"#94a3b8","motif":"lune"},
    quete: {"slot":"main","ecole":null,"traits":[]}
  },
  {
    id: "obj-0463", nom: "Monocle du Guetteur", rarete: "PC", type: "merveilleux", forme: "lunettes",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+2 Perception visuelle ; 1/jour : 1 min, voir à 1,5 km aussi nettement qu'à 15 m",
    description: "Un monocle cerclé de bronze, à la chaîne terminée par une plume de faucon. Il aiguise le regard de son porteur et, une fois par jour, rapproche l'horizon comme une longue-vue.",
    effets: [{"k":"bonus","v":"Perception (vue)","n":2},{"k":"vision","v":"longue-vue 1,5 km, 1 min"}],
    elements: [], tags: ["eclaireur"], droits: "MCC", visuel: {"teinte":"#fbbf24","motif":"yeux"},
    quete: {"slot":"besace","ecole":null,"traits":[]}
  },
  {
    id: "obj-0464", nom: "Loupe du Joaillier", rarete: "PC", type: "merveilleux", forme: "lunettes",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+2 Investigation sur ce qui est à 30 cm ; repère d'un coup d'œil les faux bijoux et la fausse monnaie",
    description: "Des lunettes de joaillier aux verres épais comme des culs de bouteille. Rien n'échappe à leur grossissement : un défaut dans une gemme, une pièce rognée, une signature imitée.",
    effets: [{"k":"bonus","v":"Investigation à 30 cm","n":2},{"k":"detection","v":"faux bijoux et fausse monnaie"}],
    elements: [], tags: ["commerce"], droits: "MCC", visuel: {"teinte":"#a5f3fc","motif":"etoiles"},
    quete: {"slot":"besace","ecole":null,"traits":["detection"]}
  },
  {
    id: "obj-0465", nom: "Lame d'Apprenti (+0)", rarete: "C", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Arme magique (+0) : ne s'émousse jamais ; si on vous la vole, vous sentez sa direction pendant 1 h",
    description: "La première lame qu'un apprenti forge seul, sans que le maître ne touche le marteau. Elle ne frappe pas plus fort qu'une autre, mais elle reconnaît déjà la main qui l'a tenue.",
    effets: [{"k":"utilitaire","v":"arme magique, inusable"},{"k":"detection","v":"direction de l'arme volée, 1 h"}],
    elements: [], tags: ["fidele","serie-forge"], droits: "MCC", visuel: {"teinte":"#a1a1aa","motif":"cle"},
    quete: {"slot":"main","ecole":null,"traits":["detection"],"stats":{"atq":0}}
  },
  {
    id: "obj-0466", nom: "Lame de Maître (+2)", rarete: "R", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+2 attaque et dégâts ; volée, elle vous indique sa direction et sa distance",
    description: "Le chef-d'œuvre qui fait d'un compagnon un maître : une lame si équilibrée qu'elle semble ne rien peser. Elle sait toujours où est son porteur, et le lui fait savoir.",
    effets: [{"k":"bonus_attaque","n":2},{"k":"bonus_degats","n":2},{"k":"detection","v":"direction et distance de l'arme volée"}],
    elements: [], tags: ["fidele","serie-forge"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"cle"},
    quete: {"slot":"main","ecole":null,"traits":["detection"],"stats":{"atq":2}}
  },
  {
    id: "obj-0467", nom: "Lame de Grand Maître (+3)", rarete: "TR", type: "arme", forme: "epee",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+3 attaque et dégâts ; 1/jour : rappeler la lame dans votre main depuis n'importe où sur le même plan",
    description: "Il n'existe qu'une poignée de grands maîtres-forgerons en Ashnard, et chacun signe ses lames d'une rune cachée. Celle-ci revient d'elle-même à son porteur, à travers les murs s'il le faut.",
    effets: [{"k":"bonus_attaque","n":3},{"k":"bonus_degats","n":3},{"k":"utilitaire","v":"rappel en main, 1/jour"}],
    elements: ["force"], tags: ["fidele","serie-forge"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"cle"},
    quete: {"slot":"main","ecole":null,"traits":[],"stats":{"atq":3}}
  },
  {
    id: "obj-0468", nom: "Lame du Maître des Maîtres (+4)", rarete: "L", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+4 attaque et dégâts ; critique sur 19-20 ; 1/aube : rappel en main, même à travers les plans",
    description: "On dit que le Maître des Maîtres n'a forgé que sept lames dans sa vie, et qu'il les entend toutes chanter. Celle-ci tranche la pierre comme du lard et revient à son porteur d'un monde à l'autre.",
    effets: [{"k":"bonus_attaque","n":4},{"k":"bonus_degats","n":4},{"k":"utilitaire","v":"critique sur 19-20"},{"k":"utilitaire","v":"rappel en main, tous plans, 1/aube"}],
    elements: ["force"], tags: ["fidele","serie-forge"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"cle"},
    quete: {"slot":"main","ecole":null,"traits":[],"stats":{"atq":4}}
  },
  {
    id: "obj-0469", nom: "Lame Primordiale (+5)", rarete: "A", type: "arme", forme: "epee",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "+5 attaque et dégâts ; critique sur 18-20 ; 3/aube : un coup qui ignore résistances et protections magiques",
    description: "Forgée, dit la légende, dans le premier feu du monde, avant que les forgerons n'aient des noms. Toutes les autres lames de la série en sont des copies imparfaites, et elle le sait.",
    effets: [{"k":"bonus_attaque","n":5},{"k":"bonus_degats","n":5},{"k":"utilitaire","v":"critique sur 18-20"},{"k":"degats","v":"coup qui ignore résistances, 3/aube"}],
    elements: ["force","radiant"], tags: ["fidele","serie-forge","artefact"], droits: "MCC", visuel: {"teinte":"#f43f5e","motif":"cle"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere"],"stats":{"atq":5}}
  },
  {
    id: "obj-0470", nom: "Brigandine de Compagnon (+1)", rarete: "PC", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+1 CA ; +1 de plus contre la première attaque de chaque combat",
    description: "Une brigandine de voyage, rivetée de laiton, comme en portent les compagnons sur les routes. Elle réagit vite au premier coup, et garde ensuite une vigilance tranquille.",
    effets: [{"k":"bonus_ca","n":1},{"k":"bonus_ca","v":"contre la 1re attaque du combat","n":1}],
    elements: [], tags: ["forge","serie-forge"], droits: "MCC", visuel: {"teinte":"#cbd5e1","motif":"etoiles","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":[],"stats":{"def":1}}
  },
  {
    id: "obj-0471", nom: "Brigandine de Maître (+2)", rarete: "R", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+2 CA ; la première attaque de chaque combat contre vous a désavantage",
    description: "Chaque plaque est posée à la main et bénie d'un mot de garde. Le premier ennemi qui vous frappe hésite, comme si l'armure le regardait.",
    effets: [{"k":"bonus_ca","n":2},{"k":"protection","v":"désavantage sur la 1re attaque du combat"}],
    elements: [], tags: ["forge","serie-forge"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"etoiles","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"],"stats":{"def":2}}
  },
  {
    id: "obj-0472", nom: "Brigandine de Grand Maître (+3)", rarete: "TR", type: "armure", forme: "armure",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+3 CA ; la première attaque de chaque combat contre vous rate automatiquement",
    description: "Les grands maîtres la forgent en un hiver entier, et la trempent dans l'eau de neige. Le premier coup glisse dessus sans jamais mordre.",
    effets: [{"k":"bonus_ca","n":3},{"k":"protection","v":"1re attaque du combat ratée"}],
    elements: ["froid"], tags: ["forge","serie-forge"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"etoiles","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["froid","protection"],"stats":{"def":3}}
  },
  {
    id: "obj-0473", nom: "Brigandine du Maître des Maîtres (+4)", rarete: "L", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+4 CA ; 1re attaque du combat ratée ; 1/aube (réaction) : réduire de moitié les dégâts d'un coup",
    description: "Une armure qui semble légère comme un manteau et ne pèse rien dans l'eau. Son forgeron y a enfermé la patience de cent apprentis.",
    effets: [{"k":"bonus_ca","n":4},{"k":"protection","v":"1re attaque du combat ratée"},{"k":"protection","v":"dégâts d'un coup divisés par 2, 1/aube"}],
    elements: ["force"], tags: ["forge","serie-forge"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"etoiles","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["protection"],"stats":{"def":4}}
  },
  {
    id: "obj-0474", nom: "Brigandine Primordiale (+5)", rarete: "A", type: "armure", forme: "armure",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "+5 CA ; 1re attaque du combat ratée ; 3/aube : annuler un coup critique contre vous",
    description: "Les plaques de cette armure ont été martelées sur l'enclume même du premier feu. Aucune lame forgée après elle n'a jamais réussi à la traverser d'un coup fatal.",
    effets: [{"k":"bonus_ca","n":5},{"k":"protection","v":"1re attaque du combat ratée"},{"k":"protection","v":"critique annulé, 3/aube"}],
    elements: ["force","radiant"], tags: ["forge","serie-forge","artefact"], droits: "MCC", visuel: {"teinte":"#f43f5e","motif":"etoiles","variante":"lamelles"},
    quete: {"slot":"armure","ecole":null,"traits":["lumiere","protection"],"stats":{"def":5}}
  },
  {
    id: "obj-0475", nom: "Baguette de Duel d'Apprenti (+0)", rarete: "C", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":1,"recharge":"semaine"}, harmonisation: "lanceur",
    resume: "Focaliseur (+0). 1/semaine : relancer un 1 sur un jet d'attaque de sort",
    description: "La baguette d'exercice que l'Académie confie à ses élèves pour leurs premiers duels. Elle ne frappe pas plus fort, mais elle pardonne une maladresse de temps en temps.",
    effets: [{"k":"utilitaire","v":"focaliseur"},{"k":"utilitaire","v":"relance d'un 1, 1/semaine"}],
    elements: ["force"], tags: ["academie","duel","serie-forge"], droits: "MCC", visuel: {"teinte":"#a1a1aa","motif":"etoiles","variante":"etoile"},
    quete: {"slot":"main","ecole":null,"traits":[],"stats":{"atq":0}}
  },
  {
    id: "obj-0476", nom: "Baguette de Duel de Maître (+2)", rarete: "R", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":2,"recharge":"aube"}, harmonisation: "lanceur",
    resume: "+2 aux attaques de sort ; 2/jour : relancer un 1 ou un 2 sur un jet d'attaque de sort",
    description: "Les maîtres de duel de l'Académie la portent à la ceinture comme un insigne. Sa pointe d'onyx corrige la trajectoire des sorts avant même qu'ils ne partent.",
    effets: [{"k":"bonus_attaque","v":"sorts","n":2},{"k":"utilitaire","v":"relance d'un 1 ou 2, 2/jour"}],
    elements: ["force"], tags: ["academie","duel","serie-forge"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"etoiles","variante":"etoile"},
    quete: {"slot":"main","ecole":null,"traits":[],"stats":{"atq":2}}
  },
  {
    id: "obj-0477", nom: "Baguette de Duel de Grand Maître (+3)", rarete: "TR", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur",
    resume: "+3 aux attaques de sort et +1 au DD de vos sorts ; 3/jour : relancer un jet d'attaque de sort raté",
    description: "Seuls les grands maîtres de duel en possèdent une, et ils ne la prêtent jamais. Elle fait de chaque sort un coup d'escrime : précis, rapide, et cruel pour qui baisse sa garde.",
    effets: [{"k":"bonus_attaque","v":"sorts","n":3},{"k":"bonus_dd","v":"sorts","n":1},{"k":"utilitaire","v":"relance d'un jet raté, 3/jour"}],
    elements: ["force"], tags: ["academie","duel","serie-forge"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"etoiles","variante":"etoile"},
    quete: {"slot":"main","ecole":null,"traits":[],"stats":{"atq":3}}
  },
  {
    id: "obj-0478", nom: "Baguette de Duel du Maître des Maîtres (+4)", rarete: "L", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: "lanceur",
    resume: "+4 aux attaques de sort et +2 au DD ; 3/jour : relancer un jet raté ; 1/jour : contrer un sort qui vous vise",
    description: "La baguette du duelliste qui n'a jamais perdu. Elle devine le sort adverse au premier mot, et le défait avant qu'il ne soit fini.",
    effets: [{"k":"bonus_attaque","v":"sorts","n":4},{"k":"bonus_dd","v":"sorts","n":2},{"k":"utilitaire","v":"relance d'un jet raté, 3/jour"},{"k":"protection","v":"contre un sort qui vous vise, 1/jour"}],
    elements: ["force","psychique"], tags: ["academie","duel","serie-forge"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"etoiles","variante":"etoile"},
    quete: {"slot":"main","ecole":null,"traits":["protection"],"stats":{"atq":4}}
  },
  {
    id: "obj-0479", nom: "Baguette de Duel Primordiale (+5)", rarete: "A", type: "baguette", forme: "baguette",
    usage: "charges", charges: {"max":5,"recharge":"aube"}, harmonisation: "lanceur",
    resume: "+5 aux attaques de sort et +3 au DD ; 5 charges/aube : relancer n'importe quel jet, ou renvoyer un sort à son lanceur (3)",
    description: "On raconte qu'elle servit au tout premier duel de magie, et que les deux mages s'en servirent à tour de rôle. Elle n'appartient à personne : elle choisit le plus rapide.",
    effets: [{"k":"bonus_attaque","v":"sorts","n":5},{"k":"bonus_dd","v":"sorts","n":3},{"k":"utilitaire","v":"relance de n'importe quel jet (1)"},{"k":"protection","v":"renvoi d'un sort (3)"}],
    elements: ["force","radiant"], tags: ["academie","duel","serie-forge","artefact"], droits: "MCC", visuel: {"teinte":"#f43f5e","motif":"etoiles","variante":"etoile"},
    quete: {"slot":"main","ecole":null,"traits":["lumiere","protection"],"stats":{"atq":5}}
  },
  {
    id: "obj-0480", nom: "Targe d'Apprenti (+0)", rarete: "C", type: "armure", forme: "bouclier",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Bouclier magique (+0) : +1 CA contre les attaques à distance",
    description: "Une petite targe ronde, cerclée de fer, que les apprentis peignent à leurs couleurs. Sa rune unique ne sert qu'à une chose : attirer les flèches vers le bois.",
    effets: [{"k":"bonus_ca","v":"contre les attaques à distance","n":1}],
    elements: [], tags: ["bouclier","defense","serie-forge"], droits: "MCC", visuel: {"teinte":"#a1a1aa","motif":"etoiles","variante":"croix"},
    quete: {"slot":"main_g","ecole":null,"traits":[],"stats":{"def":0}}
  },
  {
    id: "obj-0481", nom: "Targe de Maître (+2)", rarete: "R", type: "armure", forme: "bouclier",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+2 CA ; +3 contre les attaques à distance ; réaction : protéger un allié adjacent d'une flèche",
    description: "La targe des maîtres d'armes qui escortent les caravanes. Elle bondit d'elle-même devant le compagnon visé, et la flèche s'y plante en vibrant.",
    effets: [{"k":"bonus_ca","n":2},{"k":"bonus_ca","v":"contre les attaques à distance","n":3},{"k":"protection","v":"allié adjacent, réaction"}],
    elements: [], tags: ["bouclier","defense","serie-forge"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"etoiles","variante":"croix"},
    quete: {"slot":"main_g","ecole":null,"traits":["protection"],"stats":{"def":2}}
  },
  {
    id: "obj-0482", nom: "Targe de Grand Maître (+3)", rarete: "TR", type: "armure", forme: "bouclier",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+3 CA ; vous ne pouvez pas être pris pour cible par une attaque à distance que vous voyez venir",
    description: "Les grands maîtres disent qu'une flèche est une question posée au bouclier. Celle-ci répond toujours non.",
    effets: [{"k":"bonus_ca","n":3},{"k":"protection","v":"attaques à distance vues : impossibles"}],
    elements: ["force"], tags: ["bouclier","defense","serie-forge"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"etoiles","variante":"croix"},
    quete: {"slot":"main_g","ecole":null,"traits":["protection"],"stats":{"def":3}}
  },
  {
    id: "obj-0483", nom: "Targe du Maître des Maîtres (+4)", rarete: "L", type: "armure", forme: "bouclier",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+4 CA ; immunité aux projectiles non magiques ; 1/aube : renvoyer un projectile magique à son tireur",
    description: "Les flèches s'arrêtent net à un pouce de son bois, puis tombent comme des feuilles mortes. Celles qui portent de la magie, elle les renvoie poliment à leur expéditeur.",
    effets: [{"k":"bonus_ca","n":4},{"k":"immunite","v":"projectiles non magiques"},{"k":"protection","v":"renvoi d'un projectile magique, 1/aube"}],
    elements: ["force"], tags: ["bouclier","defense","serie-forge"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"etoiles","variante":"croix"},
    quete: {"slot":"main_g","ecole":null,"traits":["protection"],"stats":{"def":4}}
  },
  {
    id: "obj-0484", nom: "Targe Primordiale (+5)", rarete: "A", type: "armure", forme: "bouclier",
    usage: "charges", charges: {"max":3,"recharge":"aube"}, harmonisation: true,
    resume: "+5 CA ; immunité aux projectiles ; 3/aube : dôme de 3 m qui arrête tous les projectiles pendant 1 min",
    description: "Le premier bouclier jamais porté, dit-on, taillé dans l'écorce d'un arbre qui poussait avant les dieux. Sous sa protection, la pluie elle-même hésite à tomber.",
    effets: [{"k":"bonus_ca","n":5},{"k":"immunite","v":"projectiles"},{"k":"protection","v":"dôme anti-projectiles 3 m, 3/aube"}],
    elements: ["force","radiant"], tags: ["bouclier","defense","serie-forge","artefact"], droits: "MCC", visuel: {"teinte":"#f43f5e","motif":"etoiles","variante":"croix"},
    quete: {"slot":"main_g","ecole":null,"traits":["lumiere","protection"],"stats":{"def":5}}
  },
  {
    id: "obj-0485", nom: "Pointes d'Apprenti (+0)", rarete: "C", type: "arme", forme: "fleche",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "Munitions magiques (+0) ; plantées, elles brillent faiblement 10 min",
    description: "Des pointes forgées par les apprentis pour s'entraîner à la trempe. Leur acier garde une lueur timide, juste assez pour retrouver ses flèches dans l'herbe.",
    effets: [{"k":"utilitaire","v":"munitions magiques"},{"k":"utilitaire","v":"lueur faible, 10 min"}],
    elements: ["radiant"], tags: ["munition","serie-forge"], droits: "MCC", visuel: {"teinte":"#a1a1aa","motif":"lune","variante":"fleche"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0486", nom: "Pointes de Maître (+2)", rarete: "R", type: "arme", forme: "fleche",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+2 attaque et dégâts ; plantées, elles éclairent 6 m et révèlent les créatures invisibles proches",
    description: "L'acier de lune des maîtres brûle d'une lumière franche. Planté dans un mur, il dessine aussi la silhouette de ce qui voulait rester caché.",
    effets: [{"k":"bonus_attaque","v":"munition","n":2},{"k":"bonus_degats","n":2},{"k":"detection","v":"créatures invisibles à 3 m"}],
    elements: ["radiant"], tags: ["munition","serie-forge"], droits: "MCC", visuel: {"teinte":"#60a5fa","motif":"lune","variante":"fleche"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","detection"]}
  },
  {
    id: "obj-0487", nom: "Pointes de Grand Maître (+3)", rarete: "TR", type: "arme", forme: "fleche",
    usage: "permanent", charges: null, harmonisation: false,
    resume: "+3 attaque et dégâts, +1d6 radiants ; plantées, elles éclairent 9 m comme en plein jour",
    description: "Chaque pointe est trempée trois nuits de suite sous la lune. Elle frappe en éclair et laisse derrière elle une petite aube qui dure une heure.",
    effets: [{"k":"bonus_attaque","v":"munition","n":3},{"k":"bonus_degats","n":3},{"k":"degats","v":"radiant 1d6"},{"k":"vision","v":"lumière du jour 9 m"}],
    elements: ["radiant"], tags: ["munition","serie-forge"], droits: "MCC", visuel: {"teinte":"#a78bfa","motif":"lune","variante":"fleche"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  },
  {
    id: "obj-0488", nom: "Pointes du Maître des Maîtres (+4)", rarete: "L", type: "arme", forme: "fleche",
    usage: "permanent", charges: null, harmonisation: true,
    resume: "+4 attaque et dégâts, +2d6 radiants ; la cible touchée brille 1 min (pas d'invisibilité, attaques contre elle avec avantage)",
    description: "Le Maître des Maîtres ne forgeait que dix pointes par an, une à chaque pleine lune. Qui en reçoit une ne peut plus se cacher nulle part.",
    effets: [{"k":"bonus_attaque","v":"munition","n":4},{"k":"bonus_degats","n":4},{"k":"degats","v":"radiant 2d6"},{"k":"controle","v":"cible marquée 1 min"}],
    elements: ["radiant"], tags: ["munition","serie-forge"], droits: "MCC", visuel: {"teinte":"#fb923c","motif":"lune","variante":"fleche"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere","controle"]}
  },
  {
    id: "obj-0489", nom: "Pointes Primordiales (+5)", rarete: "A", type: "arme", forme: "fleche",
    usage: "charges", charges: {"max":1,"recharge":"aube"}, harmonisation: true,
    resume: "+5 attaque et dégâts, +3d6 radiants ; 1/aube : un tir qui devient un rayon de lune de 30 m (8d6 radiants)",
    description: "Elles auraient été taillées dans un éclat tombé du ciel la première nuit du monde. Tirées vers le haut, elles ne retombent jamais : elles rejoignent la lumière d'où elles viennent.",
    effets: [{"k":"bonus_attaque","v":"munition","n":5},{"k":"bonus_degats","n":5},{"k":"degats","v":"radiant 3d6"},{"k":"degats","v":"rayon de lune 30 m, 8d6, 1/aube"}],
    elements: ["radiant"], tags: ["munition","serie-forge","artefact"], droits: "MCC", visuel: {"teinte":"#f43f5e","motif":"lune","variante":"fleche"},
    quete: {"slot":"besace","ecole":null,"traits":["lumiere"]}
  }
];

// <ALIAS> — généré par scripts/objets/build-alias.js, ne pas éditer à la main.
// Ancien identifiant d'inventaire (slug) → id stable. Clé = empreinte FNV-1a 32 bits du slug, en base 36 (objetDeSlug fait le calcul).
const OBJETS_ALIAS = {
  "1kt34si": "obj-0001",
  "1ry5x2": "obj-0002",
  "1cjpy8v": "obj-0003",
  "1vykqmv": "obj-0004",
  "9prziu": "obj-0005",
  "2gobph": "obj-0006",
  "nkle4k": "obj-0007",
  "1bgsnpb": "obj-0008",
  "10fwfp": "obj-0009",
  "2y5334": "obj-0010",
  "u5mnyt": "obj-0011",
  "1fzeg5c": "obj-0012",
  "s5dufe": "obj-0013",
  "jc7jgd": "obj-0014",
  "qusm7c": "obj-0015",
  "x2bpzk": "obj-0016",
  "1qgc131": "obj-0017",
  "142r7qy": "obj-0018",
  "1lulam1": "obj-0019",
  "sdsgui": "obj-0020",
  "14ldmbl": "obj-0021",
  "7ue3zx": "obj-0022",
  "9pye04": "obj-0023",
  "1rw45dq": "obj-0024",
  "vbpxm7": "obj-0025",
  "16qwc09": "obj-0026",
  "1eftfw9": "obj-0027",
  "17zpdel": "obj-0028",
  "1qp8hbq": "obj-0029",
  "10mol0b": "obj-0030",
  "lspltj": "obj-0031",
  "1pywjp8": "obj-0032",
  "1l4wclr": "obj-0033",
  "m3p0o": "obj-0034",
  "1ufq7lq": "obj-0035",
  "buamtk": "obj-0036",
  "1f8zhcf": "obj-0037",
  "1luoji5": "obj-0038",
  "1orqyrf": "obj-0039",
  "1uzh077": "obj-0040",
  "m66u4d": "obj-0041",
  "t768hm": "obj-0042",
  "1isenfl": "obj-0043",
  "1h3rvh0": "obj-0044",
  "1o4vtf4": "obj-0045",
  "13pql45": "obj-0046",
  "1mnbiv8": "obj-0047",
  "1tkesjo": "obj-0048",
  "1g9cq5m": "obj-0049",
  "8kivfg": "obj-0050",
  "bc9ucm": "obj-0051",
  "1g4quar": "obj-0052",
  "16epy7e": "obj-0053",
  "i1c5gs": "obj-0054",
  "17rsfbd": "obj-0055",
  "112793p": "obj-0056",
  "1frp41m": "obj-0057",
  "2s1mf2": "obj-0058",
  "rs834q": "obj-0059",
  "5e1xiu": "obj-0060",
  "14nlevb": "obj-0061",
  "6srlr0": "obj-0062",
  "15xh55b": "obj-0063",
  "1vvvy8k": "obj-0064",
  "1jzgchk": "obj-0065",
  "lpygjy": "obj-0066",
  "eayyjo": "obj-0067",
  "g7edy4": "obj-0068",
  "ank9tt": "obj-0069",
  "1ix4dxs": "obj-0070",
  "1w8q70g": "obj-0071",
  "13rb61w": "obj-0072",
  "1co18dt": "obj-0073",
  "1nse9yu": "obj-0074",
  "1vq65sl": "obj-0075",
  "9ao0lr": "obj-0076",
  "1xh7j7s": "obj-0077",
  "vs6lhg": "obj-0078",
  "ixurx6": "obj-0079",
  "n64frw": "obj-0080",
  "iq1me0": "obj-0081",
  "oppzpz": "obj-0082",
  "nkbebf": "obj-0083",
  "fdkk0x": "obj-0084",
  "1s3f0wa": "obj-0085",
  "bhlxlr": "obj-0086",
  "1j7683i": "obj-0087",
  "1ryewjk": "obj-0088",
  "dyr2rm": "obj-0089",
  "1jtmljv": "obj-0090",
  "7q1uw6": "obj-0091",
  "1lyj92a": "obj-0092",
  "6t450u": "obj-0093",
  "n05cb6": "obj-0094",
  "boht5z": "obj-0095",
  "1ejcw0e": "obj-0096",
  "1yenbxd": "obj-0097",
  "nupnhn": "obj-0098",
  "1ndq65l": "obj-0099",
  "193xcn2": "obj-0100",
  "5njxnx": "obj-0101",
  "1kw3ro1": "obj-0102",
  "1sysogx": "obj-0103",
  "1ljmlkw": "obj-0104",
  "1avucpb": "obj-0105",
  "1xxo0ov": "obj-0106",
  "9683op": "obj-0107",
  "19kars": "obj-0108",
  "1yc8hv6": "obj-0109",
  "toiaic": "obj-0110",
  "cj64ww": "obj-0111",
  "50gzrp": "obj-0112",
  "lpmp72": "obj-0113",
  "1g8cti8": "obj-0114",
  "1cgcrpq": "obj-0115",
  "ekb0is": "obj-0116",
  "189p3wk": "obj-0117",
  "x8tqbo": "obj-0118",
  "19rbhiv": "obj-0119",
  "1kio7vi": "obj-0120",
  "loqsmf": "obj-0121",
  "1ud54x9": "obj-0122",
  "1al6y0z": "obj-0123",
  "1nbqeqs": "obj-0124",
  "107hthj": "obj-0125",
  "9u3x8y": "obj-0126",
  "11uaxcr": "obj-0127",
  "2nxgv": "obj-0128",
  "mqaowf": "obj-0129",
  "1o95ifj": "obj-0130",
  "lhmp5c": "obj-0131",
  "6rduqy": "obj-0132",
  "1b9qzpj": "obj-0133",
  "1lgxc6g": "obj-0134",
  "1ji3h3y": "obj-0135",
  "i4la5a": "obj-0136",
  "2rxgh1": "obj-0137",
  "1g23zve": "obj-0138",
  "1do4fgu": "obj-0139",
  "17ps26x": "obj-0140",
  "1mabyey": "obj-0141",
  "1x6jsk5": "obj-0142",
  "2t5igb": "obj-0143",
  "r7ist0": "obj-0144",
  "v0959l": "obj-0145",
  "rdvz49": "obj-0146",
  "1vbamll": "obj-0147",
  "itg4pi": "obj-0148",
  "mpm9wk": "obj-0149",
  "3vmesx": "obj-0150",
  "1b5c5el": "obj-0151",
  "yrr91x": "obj-0152",
  "5kl2nt": "obj-0153",
  "hoyoew": "obj-0154",
  "9a7cki": "obj-0155",
  "cyly2a": "obj-0156",
  "q7m7j0": "obj-0157",
  "1oiakn6": "obj-0158",
  "1pgnqti": "obj-0159",
  "1c42kim": "obj-0160",
  "xw2amn": "obj-0161",
  "5ttbtu": "obj-0162",
  "1mr8uvf": "obj-0163",
  "1faseyn": "obj-0164",
  "mbqd22": "obj-0165",
  "ddpqsp": "obj-0166",
  "nnxymw": "obj-0167",
  "1j2rzx3": "obj-0168",
  "7aclb8": "obj-0169",
  "1r8fs21": "obj-0170",
  "1cwwbb1": "obj-0171",
  "dvxntm": "obj-0172",
  "1zr9rz": "obj-0173",
  "192yknu": "obj-0174",
  "14hlyay": "obj-0175",
  "29i4b7": "obj-0176",
  "1qg3esq": "obj-0177",
  "ia4d4f": "obj-0178",
  "zm643h": "obj-0179",
  "dx567q": "obj-0180",
  "snpiq": "obj-0181",
  "zxamb8": "obj-0182",
  "2z02ks": "obj-0183",
  "12ljkck": "obj-0184",
  "18iujkm": "obj-0185",
  "15df31p": "obj-0186",
  "6spjan": "obj-0187",
  "gtv6w3": "obj-0188",
  "fnoh07": "obj-0189",
  "j42v3x": "obj-0190",
  "zwalmy": "obj-0191",
  "17s68td": "obj-0192",
  "1suy00d": "obj-0193",
  "1pdjh96": "obj-0194",
  "5lytk4": "obj-0195",
  "huchuz": "obj-0196",
  "gkoy9n": "obj-0197",
  "1m9pty0": "obj-0198",
  "jvwvut": "obj-0199",
  "n1znwq": "obj-0200",
  "i8ltxu": "obj-0201",
  "1t8bx29": "obj-0202",
  "1wo5ite": "obj-0203",
  "vfn0mp": "obj-0204",
  "au7n6h": "obj-0205",
  "14rz0cx": "obj-0206",
  "l5amuq": "obj-0207",
  "1avq2pi": "obj-0208",
  "1269py0": "obj-0209",
  "flvjcl": "obj-0210",
  "nom4zl": "obj-0211",
  "1jk6l9t": "obj-0212",
  "oasjgh": "obj-0213",
  "1214ucy": "obj-0214",
  "14qd1wa": "obj-0215",
  "zt9kdh": "obj-0216",
  "1m84jf5": "obj-0217",
  "syg0as": "obj-0218",
  "zwsb5r": "obj-0219",
  "7l8ipm": "obj-0220",
  "1n1o26y": "obj-0221",
  "k6gsey": "obj-0222",
  "1jvibhp": "obj-0223",
  "r40bkm": "obj-0224",
  "10w8aky": "obj-0225",
  "1g4fupk": "obj-0226",
  "1uzfee2": "obj-0227",
  "4dh515": "obj-0228",
  "pp0dmi": "obj-0229",
  "1ag9ver": "obj-0230",
  "rosg79": "obj-0231",
  "89yn2i": "obj-0232",
  "j5961j": "obj-0233",
  "a402x5": "obj-0234",
  "1402bh0": "obj-0235",
  "1b1prid": "obj-0236",
  "1meddj8": "obj-0237",
  "1nx18m": "obj-0238",
  "xie8ba": "obj-0239",
  "1rtpkim": "obj-0240",
  "1bp6si6": "obj-0241",
  "1xkewkx": "obj-0242",
  "skblbh": "obj-0243",
  "1j4x2nr": "obj-0244",
  "1tke979": "obj-0245",
  "txoe00": "obj-0246",
  "hb4feb": "obj-0247",
  "1dl7ggx": "obj-0248",
  "gn8d4u": "obj-0249",
  "upy1gq": "obj-0250",
  "pzb326": "obj-0251",
  "1kyqbjb": "obj-0252",
  "ygrxg5": "obj-0253",
  "mz7cs7": "obj-0254",
  "c8iipt": "obj-0255",
  "10r64af": "obj-0256",
  "bkj7b1": "obj-0257",
  "m2ciu6": "obj-0258",
  "ff4syq": "obj-0259",
  "1h1ae6y": "obj-0260",
  "1nvru19": "obj-0261",
  "xk6rov": "obj-0262",
  "q3otg3": "obj-0263",
  "j7asg1": "obj-0264",
  "un5vpy": "obj-0265",
  "1q7jnqo": "obj-0266",
  "3pdeba": "obj-0267",
  "vtwmo4": "obj-0268",
  "17jdugt": "obj-0269",
  "d3nvqh": "obj-0270",
  "1vw32w": "obj-0271",
  "1nw0ejw": "obj-0272",
  "1e4mjq2": "obj-0273",
  "1n6cqdl": "obj-0274",
  "akyh4v": "obj-0275",
  "ykbi65": "obj-0276",
  "1vrp4nd": "obj-0277",
  "16sv2ng": "obj-0278",
  "1f1j9z5": "obj-0279",
  "12y4sih": "obj-0280",
  "yf759": "obj-0281",
  "1w4dcc": "obj-0282",
  "157biu2": "obj-0283",
  "w3oacl": "obj-0284",
  "v6kc24": "obj-0285",
  "1trb9cg": "obj-0286",
  "ukc0fs": "obj-0287",
  "166xlv0": "obj-0288",
  "6b5g3m": "obj-0289",
  "1khzldk": "obj-0290",
  "vhmjlg": "obj-0291",
  "w0958j": "obj-0292",
  "27zuql": "obj-0293",
  "14s4yks": "obj-0294",
  "1bnh68z": "obj-0295",
  "dkkt7n": "obj-0296",
  "12iceb4": "obj-0297",
  "1p3jmqt": "obj-0298",
  "ece6n3": "obj-0299",
  "1nghm30": "obj-0300",
  "vth30v": "obj-0301",
  "1turplu": "obj-0302",
  "11xs8ct": "obj-0303",
  "3obiij": "obj-0304",
  "rb5lij": "obj-0305",
  "1to02d7": "obj-0306",
  "1ufk8a5": "obj-0307",
  "t49x1j": "obj-0308",
  "l6kgwq": "obj-0309",
  "n6goes": "obj-0310",
  "1dob7d0": "obj-0311",
  "93vbmo": "obj-0312",
  "1djde9": "obj-0313",
  "9acjb0": "obj-0314",
  "2uu65": "obj-0315",
  "1ctnw7k": "obj-0316",
  "38taav": "obj-0317",
  "15cm3n7": "obj-0318",
  "g15u75": "obj-0319",
  "17b5tzj": "obj-0320",
  "mf88pa": "obj-0321",
  "e9mg7t": "obj-0322",
  "1f8el37": "obj-0323",
  "1y8pj0a": "obj-0324",
  "12k3byw": "obj-0325",
  "i74dui": "obj-0326",
  "1suwbx7": "obj-0327",
  "mh4se8": "obj-0328",
  "x6z297": "obj-0329",
  "14q81k2": "obj-0330",
  "1moveov": "obj-0331",
  "xvk96u": "obj-0332",
  "vxb20d": "obj-0333",
  "14hrcnv": "obj-0334",
  "1u5zjb0": "obj-0335",
  "1pnn44u": "obj-0336",
  "avbag5": "obj-0337",
  "xgjckg": "obj-0338",
  "1pj7ufo": "obj-0339",
  "4vt9k1": "obj-0340",
  "a3xns": "obj-0341",
  "1cr6iyk": "obj-0342",
  "ddlnwi": "obj-0343",
  "9k4qji": "obj-0344",
  "ikd6yp": "obj-0345",
  "eo0m90": "obj-0346",
  "1wuw4cn": "obj-0347",
  "utv1d2": "obj-0348",
  "1nr6i3m": "obj-0349",
  "u5ge2r": "obj-0350",
  "ejuluh": "obj-0351",
  "lgar9w": "obj-0352",
  "2q02s3": "obj-0353",
  "1151yee": "obj-0354",
  "1qba3r1": "obj-0355",
  "1nuftc7": "obj-0356",
  "1bn741f": "obj-0357",
  "lciw7a": "obj-0358",
  "gldup3": "obj-0359",
  "f8lyb0": "obj-0360",
  "lbe82e": "obj-0361",
  "3s77hm": "obj-0362",
  "18t8b9h": "obj-0363",
  "fpqrlx": "obj-0364",
  "1wn32oe": "obj-0365",
  "xfir2k": "obj-0366",
  "qtzwmp": "obj-0367",
  "4o4xrc": "obj-0368",
  "14ly8un": "obj-0369",
  "1187efa": "obj-0370",
  "sm97w5": "obj-0371",
  "ho5yky": "obj-0372",
  "1mlrzjf": "obj-0373",
  "1o5tnnb": "obj-0374",
  "1f5tx1l": "obj-0375",
  "1u4gvqg": "obj-0376",
  "dc5zj6": "obj-0377",
  "121s0zo": "obj-0378",
  "vpqja9": "obj-0379",
  "vldded": "obj-0380",
  "nj7a2v": "obj-0381",
  "1979wnb": "obj-0382",
  "ud7ld4": "obj-0383",
  "swsvfr": "obj-0384",
  "lw9zjb": "obj-0385",
  "3ga8um": "obj-0386",
  "1m405pk": "obj-0387",
  "1a8x1s9": "obj-0388",
  "1v3i5so": "obj-0389",
  "fy8a8c": "obj-0390",
  "e6vfk1": "obj-0391",
  "15lfvvv": "obj-0392",
  "azm0ok": "obj-0393",
  "nk4kpu": "obj-0394",
  "lhs519": "obj-0395",
  "1uzj442": "obj-0396",
  "ivz49v": "obj-0397",
  "x1ymw2": "obj-0398",
  "6e6njz": "obj-0399",
  "va7fii": "obj-0400",
  "1obt9uw": "obj-0401",
  "jpvcz8": "obj-0402",
  "c3mzqa": "obj-0403",
  "25uhe5": "obj-0404",
  "szn5os": "obj-0405",
  "yovwkm": "obj-0406",
  "1x41lw2": "obj-0407",
  "tul0ti": "obj-0408",
  "157oxav": "obj-0409",
  "mpz0rw": "obj-0410",
  "s6fae7": "obj-0411",
  "qk6a6c": "obj-0412",
  "gpp945": "obj-0413",
  "sy8kqd": "obj-0414",
  "1wbeodj": "obj-0415",
  "1p44nnc": "obj-0416",
  "n2wg29": "obj-0417",
  "1du5sqf": "obj-0418",
  "1q6txb6": "obj-0419",
  "15h9jxx": "obj-0420",
  "74k5xk": "obj-0421",
  "1dap8aw": "obj-0422",
  "3f6hse": "obj-0423",
  "1rs88yy": "obj-0424",
  "1jwpij9": "obj-0425",
  "1hw01ky": "obj-0426",
  "1ry7rlj": "obj-0427",
  "ckcw8y": "obj-0428",
  "10nedtk": "obj-0429",
  "1unkc2w": "obj-0430",
  "tfhne4": "obj-0431",
  "tgasw0": "obj-0432",
  "1hog0dm": "obj-0433",
  "wua6xi": "obj-0434",
  "31h2i5": "obj-0435",
  "1qctn73": "obj-0436",
  "16u7tfx": "obj-0437",
  "6neqdm": "obj-0438",
  "88rt72": "obj-0439",
  "f7uxw1": "obj-0440",
  "134cgqo": "obj-0441",
  "1rncewd": "obj-0442",
  "1qm4h3m": "obj-0443",
  "4hj8yx": "obj-0444",
  "1nq0y7b": "obj-0445",
  "172xt0b": "obj-0446",
  "1riwfdt": "obj-0447",
  "1kfg9ek": "obj-0448",
  "16ducgy": "obj-0449",
  "hp3bks": "obj-0450",
  "39kea7": "obj-0451",
  "1s6t2zx": "obj-0452",
  "1okimud": "obj-0453",
  "iay1ok": "obj-0454",
  "1ifqp3h": "obj-0455",
  "ve20np": "obj-0456",
  "1ns5cip": "obj-0457",
  "1drvkjt": "obj-0458",
  "4llho0": "obj-0459",
  "dobkn4": "obj-0460",
  "xwyx4h": "obj-0461",
  "re2ghc": "obj-0462",
  "1t9ppjg": "obj-0463",
  "rk8mgq": "obj-0464"
};
function objetDeSlug(s) { let h = 0x811c9dc5; s = String(s || ''); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return OBJETS_ALIAS[h.toString(36)] || null; }
// </ALIAS>

if (typeof module !== 'undefined') module.exports = { OBJETS, OBJETS_META, OBJETS_ALIAS, objetDeSlug };
