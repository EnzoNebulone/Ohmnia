/**
 * Chapitres 2 à 8 du parcours Fondamentaux.
 * Progression inspirée des grands classiques : Lessons in Electric Circuits (T. Kuphaldt),
 * Make: Electronics (C. Platt), Practical Electronics for Inventors (P. Scherz),
 * et du référentiel du bac pro MELEC pour le vocabulaire et les gestes métier.
 */
import type { Fiche, QuizQuestion } from "./cours";

export const FICHES_PLUS: Fiche[] = [
  // ——— 2. Lire un schéma et câbler ———
  {
    chapitre: 2,
    title: "Symboles et schéma",
    minutes: 3,
    goal: "Lire un schéma électrique simple et le relier au montage réel.",
    blocs: [
      { kind: "p", text: "Un schéma ne montre pas où sont les pièces : il montre **qui est relié à qui**. Deux traits qui se croisent sans point ne sont pas reliés ; un **point** marque une connexion." },
      {
        kind: "liste",
        items: [
          "**Pile ou source continue** : un trait long (le +) et un trait court (le −).",
          "**Résistance** : un rectangle (norme européenne) ou un zigzag (norme américaine).",
          "**LED** : un triangle pointé vers un trait, avec deux flèches qui sortent. Le courant va dans le sens du triangle.",
          "**Interrupteur** : un trait qui se lève. **Masse** ou 0 V : trois traits horizontaux de plus en plus courts.",
        ],
      },
      { kind: "p", text: "Les schémas se lisent en général **du + en haut vers le − en bas** et de gauche à droite. On repère chaque composant par une lettre et un numéro : R1, D1, C1." },
      { kind: "attention", text: "Avant de câbler, numérote les nœuds du schéma (les points de même potentiel). Sur la breadboard, chaque nœud deviendra une bande de contact." },
    ],
    retenir: ["Un schéma décrit les liaisons, pas la position des pièces.", "Un point = une connexion ; un croisement sans point = pas de liaison."],
  },
  {
    chapitre: 2,
    title: "La breadboard",
    minutes: 3,
    goal: "Savoir quels trous sont reliés pour câbler sans souder.",
    blocs: [
      { kind: "p", text: "La breadboard (plaque d'essai) contient des lamelles métalliques qui pincent les pattes. On câble, on teste, on modifie, sans soudure." },
      {
        kind: "liste",
        items: [
          "Dans la zone centrale, les **5 trous d'une demi-colonne** (a à e, ou f à j) sont reliés entre eux.",
          "La **rainure centrale** sépare les deux moitiés : on y pose les circuits intégrés à cheval.",
          "Les **rails** le long des bords (ligne rouge +, ligne bleue −) courent sur toute la longueur. Sur certaines plaques, ils sont coupés au milieu.",
        ],
      },
      { kind: "exemple", title: "Poser une résistance", steps: ["Patte 1 en b3, patte 2 en b8 : deux bandes différentes, la résistance est bien en circuit.", "Patte 1 en b3, patte 2 en d3 : même bande, la résistance est **court-circuitée**."] },
      { kind: "attention", text: "Les rails du haut et du bas ne sont pas reliés entre eux. Pour alimenter les deux, on pose deux fils de liaison." },
    ],
    retenir: ["5 trous d'une demi-colonne = un seul nœud.", "Jamais les deux pattes d'un composant dans la même bande."],
  },
  {
    chapitre: 2,
    title: "Fils, sections et embouts",
    minutes: 4,
    goal: "Préparer un fil proprement : dénuder, torsader, sertir, contrôler.",
    blocs: [
      { kind: "p", text: "La **section** d'un fil (en mm²) fixe le courant qu'il supporte sans chauffer. En électronique, on utilise souvent 0,25 à 0,5 mm² ; en installation domestique, 1,5 mm² pour l'éclairage et 2,5 mm² pour les prises." },
      { kind: "p", text: "Un fil **souple** est fait de nombreux brins fins. Serré tel quel dans une borne à vis, il s'écrase, des brins s'échappent et le contact se dégrade. On le termine donc par un **embout de câblage**." },
      {
        kind: "exemple",
        title: "Poser un embout",
        steps: [
          "Choisir l'encoche de la pince à dénuder qui correspond à la section du fil.",
          "Dénuder à la longueur de la partie métallique de l'embout (souvent 8 mm).",
          "Torsader légèrement les brins pour qu'ils entrent tous.",
          "Enfiler l'embout de la **même section** jusqu'à ce que l'isolant touche la collerette.",
          "Sertir avec une **pince à embouts** (empreinte carrée ou trapézoïdale), pas avec une pince plate.",
          "**Contrôler** : tirer franchement. Aucun brin ne dépasse, l'embout ne bouge pas.",
        ],
      },
      { kind: "attention", text: "Un sertissage raté chauffe : la résistance de contact augmente et dissipe de la puissance (P = R × I²). C'est une cause classique d'échauffement dans les tableaux." },
    ],
    retenir: ["Encoche, embout et fil : même section.", "On dénude à la longueur de l'embout.", "Tout sertissage se contrôle à la traction."],
  },
  // ——— 3. Mesurer au multimètre ———
  {
    chapitre: 3,
    title: "Mesurer une tension",
    minutes: 3,
    goal: "Utiliser le voltmètre sans risque et interpréter le signe.",
    blocs: [
      { kind: "p", text: "Le voltmètre se branche **en parallèle**, aux deux points dont on veut la différence de potentiel. Il ne perturbe presque pas le circuit : sa résistance interne est très grande (environ 10 MΩ)." },
      {
        kind: "liste",
        items: [
          "Cordon noir dans la borne **COM**, rouge dans la borne **V**.",
          "Sélecteur sur **V⎓** (continu) ou **V~** (alternatif).",
          "Sonde noire sur la référence (souvent le −), sonde rouge sur le point à mesurer.",
        ],
      },
      { kind: "exemple", title: "Lire le signe", steps: ["Rouge sur le +, noire sur le − d'une pile 9 V : l'écran affiche **9,0 V**.", "Sondes inversées : **−9,0 V**. Rien n'est cassé, c'est juste le sens."] },
      { kind: "attention", text: "Pour mesurer une tension, le circuit doit être **sous tension**. Hors tension, tu liras 0 V partout." },
    ],
    retenir: ["Voltmètre en parallèle, circuit sous tension.", "Un signe moins indique seulement des sondes inversées."],
  },
  {
    chapitre: 3,
    title: "Mesurer un courant",
    minutes: 3,
    goal: "Insérer l'ampèremètre en série sans faire fondre son fusible.",
    blocs: [
      { kind: "p", text: "L'ampèremètre mesure ce qui le **traverse**. Il faut donc **ouvrir le circuit** et le faire passer par l'appareil : il se branche **en série**." },
      { kind: "p", text: "À l'intérieur, c'est presque un fil (quelques centièmes d'ohm). Posé aux bornes d'une pile ou d'un composant, il crée un **court-circuit** : le courant explose et le fusible interne fond. C'est l'erreur la plus courante." },
      {
        kind: "exemple",
        title: "Mesurer le courant d'une LED",
        steps: ["Couper l'alimentation.", "Retirer le fil qui relie la cathode au −.", "Cordon rouge dans la borne **mA**, sélecteur sur **mA**.", "Sonde rouge côté LED, sonde noire côté −.", "Remettre sous tension et lire."],
      },
      { kind: "attention", text: "Commence toujours par le calibre le plus élevé (10 A) si tu ne connais pas l'ordre de grandeur, puis descends." },
    ],
    retenir: ["Ampèremètre en série, jamais en parallèle.", "On ouvre le circuit pour l'insérer."],
  },
  {
    chapitre: 3,
    title: "Résistance et continuité",
    minutes: 3,
    goal: "Vérifier un composant ou une liaison, toujours hors tension.",
    blocs: [
      { kind: "p", text: "L'ohmmètre envoie lui-même un petit courant et en déduit la résistance. Le circuit doit donc être **hors tension**, sinon la mesure est fausse et l'appareil peut souffrir." },
      {
        kind: "liste",
        items: [
          "**OL** (over limit) : résistance trop grande pour le calibre, souvent un circuit ouvert.",
          "Le mode **continuité** bipe quand la résistance est très faible : idéal pour vérifier un fil, une piste ou un fusible.",
          "Une résistance encore soudée se mesure en parallèle avec le reste du circuit : lève une patte pour une mesure juste.",
        ],
      },
      { kind: "attention", text: "Sur les installations, on vérifie aussi la **catégorie** du multimètre (CAT II, III, IV) : elle indique sur quel réseau il peut être utilisé sans danger. Elle sera détaillée au niveau 2." },
    ],
    retenir: ["Ohmmètre et continuité : hors tension.", "OL = circuit ouvert ou résistance très grande."],
  },
  // ——— 4. Circuits série et parallèle ———
  {
    chapitre: 4,
    title: "Le circuit série",
    minutes: 3,
    goal: "Calculer courant et tensions dans des composants en série.",
    blocs: [
      { kind: "p", text: "Des composants sont **en série** quand ils sont traversés l'un après l'autre par le **même courant**. Il n'y a qu'un seul chemin." },
      { kind: "formule", text: "Req = R1 + R2 + …", legende: "les résistances en série s'additionnent" },
      { kind: "p", text: "La tension de la source se **partage** entre les composants, proportionnellement à leur résistance." },
      { kind: "exemple", title: "1 kΩ et 2 kΩ en série sur 9 V", steps: ["Req = 1 000 + 2 000 = 3 000 Ω", "I = 9 / 3 000 = 3 mA, identique partout", "U1 = 1 000 × 0,003 = 3 V ; U2 = 2 000 × 0,003 = **6 V**", "Contrôle : 3 + 6 = 9 V"] },
      { kind: "attention", text: "Si un seul composant en série est coupé, plus rien ne circule : c'est le principe des vieilles guirlandes qui s'éteignaient entièrement." },
    ],
    retenir: ["Série : même courant, tensions qui s'additionnent.", "Req = somme des résistances."],
  },
  {
    chapitre: 4,
    title: "Le circuit parallèle",
    minutes: 3,
    goal: "Calculer les courants dans des branches en parallèle.",
    blocs: [
      { kind: "p", text: "Des composants sont **en parallèle** quand ils sont branchés entre les **deux mêmes nœuds**. Ils ont tous la **même tension** ; le courant se partage entre les branches." },
      { kind: "formule", text: "1/Req = 1/R1 + 1/R2", legende: "pour deux résistances : Req = R1 × R2 / (R1 + R2)" },
      { kind: "exemple", title: "1 kΩ et 1 kΩ en parallèle sur 9 V", steps: ["Req = 1 000 × 1 000 / 2 000 = **500 Ω**", "Chaque branche : I = 9 / 1 000 = 9 mA", "Courant total : 18 mA = 9 / 500"] },
      { kind: "p", text: "Ajouter une branche en parallèle **diminue** la résistance équivalente et **augmente** le courant total demandé à la source. C'est pour ça qu'une prise multiple trop chargée chauffe." },
    ],
    retenir: ["Parallèle : même tension, courants qui s'additionnent.", "Req est toujours plus petite que la plus petite des résistances."],
  },
  {
    chapitre: 4,
    title: "Les lois de Kirchhoff",
    minutes: 3,
    goal: "Vérifier n'importe quel circuit avec deux règles simples.",
    blocs: [
      { kind: "p", text: "**Loi des nœuds** : la somme des courants qui entrent dans un nœud égale la somme de ceux qui en sortent. Rien ne se perd, rien ne s'accumule." },
      { kind: "p", text: "**Loi des mailles** : en faisant le tour d'une boucle fermée, la somme des tensions (comptées avec leur signe) est nulle. La tension fournie par la source est entièrement « consommée » par les composants." },
      { kind: "exemple", title: "Vérifier un montage LED", steps: ["Source 9 V, LED rouge 2 V, résistance 470 Ω", "Loi des mailles : UR = 9 − 2 = 7 V", "I = 7 / 470 ≈ 14,9 mA, le même dans la LED et la résistance"] },
    ],
    retenir: ["Nœud : ce qui entre = ce qui sort.", "Maille : la somme des tensions fait zéro."],
  },
  // ——— 5. Diviseur de tension ———
  {
    chapitre: 5,
    title: "Le pont diviseur",
    minutes: 3,
    goal: "Fabriquer une tension plus petite à partir d'une source.",
    blocs: [
      { kind: "p", text: "Deux résistances en série forment un **pont diviseur**. Au point milieu, on récupère une fraction de la tension d'entrée." },
      { kind: "formule", text: "Vs = Ve × R2 / (R1 + R2)", legende: "R2 est la résistance côté masse" },
      { kind: "exemple", title: "Obtenir environ 3 V depuis 9 V", steps: ["On veut Vs / Ve = 1/3, donc R1 = 2 × R2", "Avec la série E12 : R1 = 6,8 kΩ, R2 = 3,3 kΩ", "Vs = 9 × 3,3 / 10,1 ≈ **2,94 V**", "Courant du pont : 9 / 10 100 ≈ 0,9 mA"] },
      { kind: "attention", text: "Un pont diviseur ne sert pas à alimenter un appareil qui consomme : dès qu'on tire du courant au point milieu, la tension chute. Il sert à fournir une **référence** ou à lire un capteur." },
    ],
    retenir: ["Vs = Ve × R2 / (R1 + R2).", "Prendre des kΩ pour limiter la consommation.", "Un pont n'est pas une alimentation."],
  },
  {
    chapitre: 5,
    title: "Le potentiomètre",
    minutes: 2,
    goal: "Comprendre le diviseur réglable.",
    blocs: [
      { kind: "p", text: "Un potentiomètre est une piste résistive avec un **curseur** mobile. Ses trois broches forment un pont diviseur dont on règle le rapport en tournant l'axe." },
      { kind: "liste", items: ["Broches extrêmes : la piste entière (par exemple 10 kΩ).", "Broche du milieu : le curseur, qui donne une tension entre 0 et Ve.", "Monté avec deux broches seulement, il devient une résistance variable (rhéostat)."] },
      { kind: "p", text: "On les trouve partout où l'on règle quelque chose : volume, seuil d'un thermostat, consigne d'un variateur." },
    ],
    retenir: ["Potentiomètre = pont diviseur réglable.", "Curseur au milieu = tension de sortie."],
  },
  // ——— 6. Énergie et sources ———
  {
    chapitre: 6,
    title: "Énergie et autonomie",
    minutes: 3,
    goal: "Estimer combien de temps une pile alimente un montage.",
    blocs: [
      { kind: "p", text: "La **puissance** (W) est un débit d'énergie. L'**énergie** (Wh, ou joules) est ce qu'on consomme sur une durée : E = P × t. 1 Wh = 3 600 J." },
      { kind: "p", text: "La **capacité** d'une pile ou d'une batterie se donne souvent en **mAh** : le courant qu'elle peut fournir pendant une heure." },
      { kind: "formule", text: "t ≈ capacité / I", legende: "en heures, si la capacité est en mAh et I en mA" },
      { kind: "exemple", title: "Veilleuse sur pile 9 V", steps: ["Pile alcaline 9 V : environ 500 mAh", "LED à 8 mA : t ≈ 500 / 8 ≈ 62 h", "Soit environ 2 nuits et demie de 24 h, ou 6 nuits de 10 h"] },
      { kind: "attention", text: "La capacité réelle baisse quand le courant augmente et quand il fait froid. Garde une marge de 20 à 30 %." },
    ],
    retenir: ["E = P × t.", "Autonomie ≈ mAh / mA."],
  },
  {
    chapitre: 6,
    title: "Résistance interne et association de piles",
    minutes: 3,
    goal: "Comprendre pourquoi la tension baisse quand on tire du courant.",
    blocs: [
      { kind: "p", text: "Une vraie source se comporte comme une source parfaite suivie d'une petite **résistance interne** r. Plus on tire de courant, plus la tension disponible baisse : U = E − r × I." },
      { kind: "exemple", title: "Pile 9 V, r = 1,5 Ω", steps: ["À 15 mA : U = 9 − 1,5 × 0,015 ≈ 8,98 V", "En court-circuit : I = 9 / 1,5 = 6 A, la pile chauffe dangereusement"] },
      { kind: "liste", items: ["Piles **en série** : les tensions s'additionnent (2 × 1,5 V = 3 V), la capacité reste la même.", "Piles **en parallèle** : même tension, capacités qui s'additionnent. À éviter avec des piles d'états de charge différents."] },
    ],
    retenir: ["U = E − r × I.", "Série : plus de volts. Parallèle : plus d'autonomie."],
  },
  // ——— 7. Le condensateur ———
  {
    chapitre: 7,
    title: "Stocker des charges",
    minutes: 3,
    goal: "Savoir ce qu'est un condensateur et le brancher dans le bon sens.",
    blocs: [
      { kind: "p", text: "Un condensateur est fait de deux armatures séparées par un isolant. Il **stocke des charges** et les restitue. Sa capacité C se mesure en **farads** ; en pratique en µF, nF ou pF." },
      { kind: "formule", text: "Q = C × U", legende: "charge stockée, en coulombs" },
      { kind: "liste", items: ["**Céramique** : petites valeurs, sans polarité, idéal en découplage (100 nF près de chaque circuit intégré).", "**Électrolytique** : grosses valeurs, **polarisé**. La bande marquée « − » va côté −.", "Une tension de service est inscrite dessus : ne jamais la dépasser."] },
      { kind: "attention", text: "Un électrolytique monté à l'envers ou en surtension peut gonfler, voire éclater. Un gros condensateur peut rester chargé après coupure : décharge-le avant de le manipuler." },
    ],
    retenir: ["Q = C × U.", "Électrolytique : polarisé, respecter le sens et la tension."],
  },
  {
    chapitre: 7,
    title: "Charge RC et constante de temps",
    minutes: 3,
    goal: "Prévoir la durée de charge d'un condensateur à travers une résistance.",
    blocs: [
      { kind: "p", text: "À travers une résistance, un condensateur ne se charge pas instantanément : la tension monte vite au début, puis de plus en plus lentement." },
      { kind: "formule", text: "τ = R × C", legende: "en secondes, avec R en ohms et C en farads" },
      { kind: "liste", items: ["Après **1 τ** : 63 % de la tension finale.", "Après **3 τ** : 95 %.", "Après **5 τ** : on considère la charge terminée (99 %)."] },
      { kind: "exemple", title: "10 kΩ et 100 µF", steps: ["τ = 10 000 × 0,0001 = **1 s**", "Charge pratiquement complète après 5 s"] },
      { kind: "p", text: "C'est le principe des temporisations simples, du filtrage d'une alimentation et de l'anti-rebond d'un bouton poussoir." },
    ],
    retenir: ["τ = R × C.", "63 % à 1 τ, terminé à 5 τ."],
  },
  // ——— 8. Dépanner avec méthode ———
  {
    chapitre: 8,
    title: "Circuit ouvert ou court-circuit",
    minutes: 3,
    goal: "Reconnaître les deux pannes de base à leurs symptômes.",
    blocs: [
      {
        kind: "liste",
        items: [
          "**Circuit ouvert** : un chemin est coupé (fil débranché, soudure sèche, patte dans la mauvaise bande). Le courant est nul dans la branche ; toute la tension se retrouve **aux bornes de la coupure**.",
          "**Court-circuit** : deux points qui ne devraient pas l'être sont reliés. Le courant monte, la tension entre ces points tombe à **0 V**, quelque chose chauffe.",
        ],
      },
      { kind: "exemple", title: "Le réflexe du voltmètre", steps: ["LED éteinte, alimentation présente.", "Tension aux bornes de la LED : 0 V → elle n'est pas alimentée, la coupure est en amont ou en aval.", "Tension aux bornes d'une liaison : 9 V → c'est elle qui est ouverte."] },
    ],
    retenir: ["Ouvert : courant nul, toute la tension sur la coupure.", "Court-circuit : tension nulle, courant élevé."],
  },
  {
    chapitre: 8,
    title: "La méthode de recherche",
    minutes: 3,
    goal: "Trouver une panne vite, sans démonter au hasard.",
    blocs: [
      {
        kind: "exemple",
        title: "Les étapes",
        steps: [
          "**Observer** : qu'est-ce qui marche, qu'est-ce qui ne marche pas ? Odeur, chaleur, LED, bruit.",
          "**Vérifier l'alimentation** à l'entrée du montage. Une bonne part des pannes s'arrête là.",
          "**Suivre la tension** de proche en proche depuis le +, sonde noire fixe sur le −.",
          "**Couper en deux** : mesurer au milieu du chemin pour savoir de quel côté est la panne, puis recommencer sur la moitié fautive.",
          "**Réparer, puis re-mesurer** pour confirmer.",
        ],
      },
      { kind: "attention", text: "Ne remplace pas un composant « pour voir » avant d'avoir une mesure qui l'accuse. Sinon, tu risques de masquer la vraie cause, qui recommencera." },
    ],
    retenir: ["Observer, alimenter, suivre, couper en deux, confirmer.", "Une mesure avant chaque remplacement."],
  },
];

export const QUIZ_PLUS: QuizQuestion[] = [
  { chapitre: 2, question: "Sur un schéma, deux fils se croisent sans point. Sont-ils reliés ?", options: ["Oui", "Non", "Seulement en alternatif", "Ça dépend de la couleur"], answer: 1, explain: "Sans point de jonction, un croisement n'est pas une connexion." },
  { chapitre: 2, question: "Une résistance a ses pattes en b7 et e7. Que se passe-t-il ?", options: ["Elle fonctionne normalement", "Elle est court-circuitée", "Elle chauffe", "Elle double sa valeur"], answer: 1, explain: "b7 et e7 sont dans la même demi-colonne : ses deux pattes sont reliées." },
  { chapitre: 2, question: "Embout de 8 mm sur un fil de 0,5 mm². Comment dénuder ?", options: ["4 mm, encoche 1,5 mm²", "8 mm, encoche 0,5 mm²", "12 mm, encoche 0,5 mm²", "8 mm, encoche 1,5 mm²"], answer: 1, explain: "On dénude à la longueur de l'embout, avec l'encoche de la section du fil." },
  { chapitre: 3, question: "Comment branche-t-on un ampèremètre ?", options: ["En parallèle", "En série", "Entre + et − de la pile", "Hors tension"], answer: 1, explain: "Il doit être traversé par le courant : on ouvre le circuit et on l'insère en série." },
  { chapitre: 3, question: "L'ohmmètre affiche « OL » entre les deux bouts d'un fil. Le fil est…", options: ["Parfait", "Coupé", "En court-circuit", "Sous tension"], answer: 1, explain: "OL signifie résistance trop grande : il n'y a pas de continuité." },
  { chapitre: 3, question: "Pour mesurer une résistance dans un montage, il faut…", options: ["Être sous tension", "Couper l'alimentation", "Mettre le calibre A", "Inverser les sondes"], answer: 1, explain: "L'ohmmètre injecte son propre courant : le circuit doit être hors tension." },
  { chapitre: 4, question: "220 Ω et 330 Ω en série. Résistance équivalente ?", options: ["132 Ω", "550 Ω", "110 Ω", "726 Ω"], answer: 1, explain: "En série, on additionne : 220 + 330 = 550 Ω." },
  { chapitre: 4, question: "Deux résistances de 2,2 kΩ en parallèle. Résistance équivalente ?", options: ["4,4 kΩ", "2,2 kΩ", "1,1 kΩ", "0,5 kΩ"], answer: 2, explain: "Deux résistances égales en parallèle : la moitié, 1,1 kΩ." },
  { chapitre: 4, question: "Dans un nœud entrent 12 mA et 8 mA. Il sort une seule branche. Quel courant ?", options: ["4 mA", "20 mA", "96 mA", "10 mA"], answer: 1, explain: "Loi des nœuds : ce qui entre ressort, 12 + 8 = 20 mA." },
  { chapitre: 5, question: "Ve = 12 V, R1 = 10 kΩ, R2 = 10 kΩ. Tension au point milieu ?", options: ["12 V", "6 V", "4 V", "3 V"], answer: 1, explain: "Deux résistances égales : la moitié, 6 V." },
  { chapitre: 5, question: "Pourquoi ne pas alimenter un moteur avec un pont diviseur ?", options: ["Le moteur grille", "La tension chute dès qu'il consomme", "C'est interdit", "Le pont ne fonctionne qu'en alternatif"], answer: 1, explain: "Le courant tiré au point milieu fait chuter la tension : un pont fournit une référence, pas de la puissance." },
  { chapitre: 6, question: "Batterie de 2 000 mAh, montage à 100 mA. Autonomie théorique ?", options: ["2 h", "20 h", "200 h", "0,05 h"], answer: 1, explain: "2 000 / 100 = 20 h, avant marge de sécurité." },
  { chapitre: 6, question: "Quatre piles de 1,5 V en série donnent…", options: ["1,5 V", "6 V", "3 V", "0,375 V"], answer: 1, explain: "En série, les tensions s'additionnent : 4 × 1,5 = 6 V." },
  { chapitre: 7, question: "R = 1 kΩ, C = 470 µF. Constante de temps ?", options: ["0,47 s", "4,7 s", "47 ms", "470 s"], answer: 0, explain: "τ = 1 000 × 0,000 47 = 0,47 s." },
  { chapitre: 7, question: "Un condensateur électrolytique se monte…", options: ["Dans n'importe quel sens", "En respectant sa polarité", "Uniquement en alternatif", "Toujours en série"], answer: 1, explain: "Il est polarisé : la bande « − » va côté −." },
  { chapitre: 8, question: "LED éteinte. On mesure 9 V aux bornes d'un fil de liaison. Diagnostic ?", options: ["Le fil est en court-circuit", "Le fil est coupé ou mal enfoncé", "La pile est vide", "Tout est normal"], answer: 1, explain: "Un fil sain a 0 V à ses bornes. 9 V signifie qu'il est ouvert." },
  { chapitre: 8, question: "Première chose à vérifier sur un montage qui ne marche pas ?", options: ["Changer la LED", "L'alimentation", "Refaire tout le câblage", "Le multimètre"], answer: 1, explain: "Commence toujours par vérifier que le montage est bien alimenté." },
];
