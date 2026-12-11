/** Section 1 · Démarrer : la radio part sur batterie, et le transistor commandé en tension. */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const DEMARRER_3: Lecon[] = [
  {
    ref: "3.1A",
    section: 1,
    title: "La radio part en balade",
    minutes: 7,
    goal: "Découvrir le plan de la radio nomade et calculer son autonomie sur batterie.",
    ecrans: [
      rappel([
        "La réserve d'une pile se compte en **mAh** : **autonomie = réserve / courant** (niveau 1, leçon 2D).",
        "Au niveau 2, tu as construit l'ampli de la radio, alimenté par un adaptateur secteur.",
      ]),
      radio("Le projet du niveau", [
        "Ta radio capte et ton ampli la fait sonner, mais tout est branché au secteur. Au niveau 3, tu la rends **nomade** : elle fonctionnera sur une batterie de **12 V**.",
        "La batterie est faite de dix éléments rechargeables. Sa réserve : **2 000 mAh**.",
      ], { schema: "nomade-plan" }),
      notion("Sur batterie, tout se compte", [
        "Sur le secteur, personne ne compte les milliampères : la prise en donne autant qu'on veut.",
        "Une batterie, elle, contient une réserve fixe. Chaque milliampère consommé raccourcit l'écoute.",
      ]),
      exemple("Une lampe de camping", "Batterie de 2 000 mAh, lampe qui consomme 100 mA.", [
        "Autonomie = 2 000 / 100.",
        "La lampe éclaire **20 h**.",
      ]),
      calcul("La radio et son ampli consomment 80 mA en moyenne. Combien d'heures tient la batterie de 2 000 mAh ?", 25, "h",
        "Autonomie = réserve / courant.",
        ["2 000 / 80 = **25 h**."]),
      notion("Ce que tu vas construire", [
        "Une **antenne active**, un **voyant de marche**, un **sélecteur de source**, l'**éclairage du cadran**, un **interrupteur général**, un bouton **marche/veille**, un **accord motorisé** et un **chargeur**.",
        "Un module par section, comme pour la radio et l'ampli. Tous reposent sur un nouveau composant, que la section 1 présente.",
      ]),
      qcm("La radio nomade consomme 100 mA au lieu de 80 mA. Que devient son autonomie ?", [
        "Elle tombe à 20 h",
        "Elle monte à 30 h",
        "Elle reste à 25 h",
        "Elle tombe à 2 h",
      ], 0, "2 000 / 100 = 20 h : vingt milliampères de plus coûtent cinq heures."),
      radio("Dans la radio nomade", [
        "25 heures d'écoute : c'est le budget. Chaque module ajouté devra justifier ce qu'il consomme.",
      ]),
      fin("Les transistors du niveau 2 conviennent-ils à une radio sur batterie ?",
        "La radio nomade tourne sur une batterie de **12 V, 2 000 mAh**.",
        "**Autonomie = réserve / courant** : 25 h à 80 mA.",
        "Chaque milliampère compte.",
      ),
    ],
  },
  {
    ref: "3.1B",
    section: 1,
    title: "Ce que coûte une commande",
    minutes: 7,
    goal: "Chiffrer ce que le courant de base d'un transistor bipolaire coûte en autonomie, et découvrir l'idée du FET.",
    ecrans: [
      rappel([
        "Pour saturer franchement un transistor, on lui donne **IB = IC / 10** (niveau 2, leçon 2.2B).",
        "Autonomie = réserve / courant : 25 h à 80 mA (leçon 3.1A).",
      ]),
      radio("Éclairer le cadran", [
        "Le club veut éclairer le cadran de la radio : 150 mA de LED, allumées par un transistor. Avec un NPN du niveau 2, il faut lui fournir un courant de base tant que le cadran est allumé.",
      ]),
      notion("Un courant qui ne sert qu'à commander", [
        "Le courant de base n'éclaire rien : il sert seulement à tenir le transistor fermé.",
        "Il est pris sur la batterie **en permanence**, tant que la charge est allumée.",
      ]),
      exemple("Commander un relais de 50 mA", "IB = IC / 10. La radio consomme déjà 80 mA.", [
        "IB = 50 / 10 = 5 mA.",
        "La radio passe de 80 à 85 mA, sans compter le relais lui-même.",
        "Autonomie : 2 000 / 85 ≈ **23,5 h**. Une heure et demie perdue pour la commande seule.",
      ]),
      calcul("Cadran de 150 mA commandé par un NPN à IB = IC / 10. La radio consomme 80 mA. Quelle autonomie, sans compter les LED elles-mêmes ?", 2000 / 95, "h",
        "IB = 150 / 10, à ajouter aux 80 mA.",
        ["IB = 15 mA. Total : 95 mA.", "2 000 / 95 ≈ **21 h** : quatre heures perdues pour la seule commande."], { tol: 0.03 }),
      notion("L'idée : commander par une tension", [
        "Il existe une autre famille de transistors, que l'on commande par une **tension** et non par un courant.",
        "On les appelle **transistors à effet de champ**, en abrégé **FET**. Une fois la tension de commande établie, ils ne demandent **plus aucun courant**.",
        "Les transistors du niveau 2, eux, s'appellent des transistors **bipolaires**.",
      ]),
      qcm("Pourquoi un FET convient-il mieux qu'un bipolaire pour commander un module sur batterie ?", [
        "Sa commande ne consomme aucun courant en continu",
        "Il supporte toujours plus de tension",
        "Il ne chauffe jamais",
        "Il est plus gros",
      ], 0, "Seul le module consomme : la commande ne coûte plus rien."),
      radio("Dans la radio nomade", [
        "Avec un FET, le cadran s'allumera sans coûter un milliampère de commande. Tous les modules du niveau en profiteront.",
      ]),
      fin("À quoi ressemble un FET, et comment le commande-t-on ?",
        "Un bipolaire saturé prend **IC / 10** de commande, en permanence.",
        "Sur batterie, ce courant se paie en heures d'écoute.",
        "Le **FET** se commande par une tension, sans courant continu.",
      ),
    ],
  },
  {
    ref: "3.1C",
    section: 1,
    title: "Le MOSFET : grille, drain, source",
    minutes: 8,
    goal: "Nommer les trois pattes d'un MOSFET et savoir quelle tension le commande.",
    ecrans: [
      rappel([
        "Un transistor bipolaire a trois pattes : base, collecteur, émetteur. La base commande (niveau 2, leçon 2.1C).",
        "Le FET se commande par une tension, sans courant continu (leçon 3.1B).",
      ]),
      radio("Un nouveau composant sur l'établi", [
        "Le club ouvre un sachet de **2N7000**. Même petit boîtier noir à trois pattes qu'un BC547. À l'intérieur, tout est différent.",
      ]),
      notion("L'image : un robinet à poignée sans effort", [
        "Imagine un robinet dont la poignée, une fois tournée, reste en place toute seule. Aucun effort pour le maintenir ouvert.",
        "Le FET le plus courant fonctionne ainsi. Il s'appelle le **MOSFET**.",
      ]),
      notion("Les trois pattes", [
        "La **grille** (G) est la poignée : c'est elle qui commande.",
        "Le courant principal entre par le **drain** (D) et ressort par la **source** (S). Entre les deux, il emprunte un passage appelé le **canal**.",
        "Grille, drain, source : les cousins de la base, du collecteur et de l'émetteur.",
      ], { schema: "mosfet-symbole" }),
      notion("Une grille isolée", [
        "Dans un MOSFET, la grille est séparée du canal par une couche isolante extrêmement fine. Aucun courant continu ne peut la traverser.",
        "C'est la **tension** de la grille qui agit à travers l'isolant, comme un aimant agit à travers une feuille de papier.",
        "Tout le courant qui entre par le drain ressort par la source.",
      ], { formule: "courant de grille = 0" }),
      notion("La tension qui commande : VGS", [
        "La tension de commande se mesure entre la **grille** et la **source**. On la note **VGS**.",
        "Attention : par rapport à la source, pas par rapport à la masse. Quand la source est à la masse, c'est la même chose. Sinon, non.",
      ]),
      exemple("Lire VGS", "Grille à 5 V, source à la masse (0 V).", [
        "VGS = 5 − 0 = **5 V**.",
      ]),
      calcul("Grille à 9 V, source à 4 V. Que vaut VGS ?", 5, "V",
        "VGS = tension de grille − tension de source.",
        ["VGS = 9 − 4 = **5 V**."]),
      qcm("Par quelle patte d'un MOSFET le courant de commande passe-t-il en continu ?", [
        "Aucune : la grille est isolée",
        "La grille",
        "Le drain",
        "La source",
      ], 0, "La grille agit par sa tension, à travers un isolant."),
      radio("Dans la radio nomade", [
        "Grille côté commande, drain côté charge, source à la masse : le 2N7000 se câble comme un NPN, sans la résistance de base calculée au dixième du courant.",
      ]),
      fin("À partir de quelle tension le MOSFET s'ouvre-t-il ?",
        "**MOSFET** : grille (commande), drain et source (courant principal), reliés par le **canal**.",
        "La grille est isolée : aucun courant continu.",
        "La commande est **VGS**, mesurée par rapport à la source.",
      ),
    ],
  },
  {
    ref: "3.1D",
    section: 1,
    title: "Le seuil : quand le MOSFET s'ouvre",
    minutes: 8,
    goal: "Savoir qu'un MOSFET reste bloqué sous sa tension de seuil et s'ouvre franchement bien au-dessus.",
    ecrans: [
      rappel([
        "La commande d'un MOSFET est **VGS**, la tension entre grille et source (leçon 3.1C).",
        "Un transistor bipolaire commence à conduire à 0,65 V entre base et émetteur (niveau 2, leçon 2.1E).",
      ]),
      radio("Une sortie de 3,3 V suffira-t-elle ?", [
        "La commande du cadran viendra d'un circuit qui sort 0 V ou 5 V. Le club veut savoir si cela suffit à ouvrir le 2N7000.",
      ]),
      notion("Bloqué à 0 V", [
        "À VGS = 0, le canal n'existe pas : aucun courant ne passe du drain à la source. Le MOSFET est **bloqué**.",
        "Il faut monter la grille pour créer le canal. On dit que ce MOSFET est à **enrichissement** : la tension de grille enrichit le canal.",
      ]),
      notion("Le mot exact : la tension de seuil", [
        "Le canal apparaît à partir d'une tension appelée **tension de seuil**, notée **Vth** (ou VGS(th) dans les fiches techniques).",
        "Pour le 2N7000, elle vaut environ **2 V**. C'est l'équivalent des 0,65 V du bipolaire, en plus haut et en moins précis : de 1 à 3 V selon les exemplaires.",
        "Juste au-dessus du seuil, le MOSFET laisse à peine passer quelques milliampères. Pour l'ouvrir en grand, il faut dépasser le seuil de plusieurs volts.",
      ], { schema: "mosfet-seuil" }),
      exemple("La marge au-dessus du seuil", "Seuil de 2 V, grille à 5 V, source à la masse.", [
        "VGS − Vth = 5 − 2.",
        "La grille dépasse le seuil de **3 V** : le MOSFET est grand ouvert.",
      ]),
      calcul("Seuil de 2 V, grille à 3,3 V, source à la masse. De combien la grille dépasse-t-elle le seuil ?", 1.3, "V",
        "VGS − Vth.",
        ["3,3 − 2 = **1,3 V** : le MOSFET conduit, mais pas en grand."]),
      labo("Trouver le seuil", "fet-loi", "Monte la tension de grille très doucement, jusqu'à faire passer un tout petit courant : **moins de 20 mA**.", {
        but: "seuil",
        texte: ["La charge de 120 Ω est reliée au 12 V.", "Repère la tension où le courant commence à passer."],
      }),
      qcm("Un MOSFET a un seuil de 2 V. Sa grille est à 1,5 V, sa source à la masse. Que fait-il ?", [
        "Il est bloqué",
        "Il conduit un peu",
        "Il est grand ouvert",
        "Il est détruit",
      ], 0, "Sous le seuil, pas de canal."),
      radio("Dans la radio nomade", [
        "5 V sur la grille, seuil à 2 V : trois volts de marge. Le 2N7000 s'ouvrira franchement.",
      ]),
      fin("Si la grille ne consomme rien, que se passe-t-il quand on la laisse en l'air ?",
        "MOSFET à **enrichissement** : bloqué à VGS = 0.",
        "Il s'ouvre au-delà de la **tension de seuil** Vth : environ 2 V pour le 2N7000.",
        "Pour l'ouvrir en grand, il faut dépasser le seuil de plusieurs volts.",
      ),
    ],
  },
  {
    ref: "3.1E",
    section: 1,
    title: "La grille, un petit condensateur",
    minutes: 7,
    goal: "Comprendre pourquoi une grille garde sa tension, et pourquoi il faut toujours une résistance de rappel.",
    ecrans: [
      rappel([
        "Un condensateur garde sa tension tant que rien ne le vide (niveau 1, leçon 5A).",
        "Une **résistance de rappel** ramène une commande à un niveau sûr quand rien ne la pilote (niveau 2, leçon 2.2G).",
        "La grille d'un MOSFET est isolée (leçon 3.1C).",
      ]),
      radio("Un cadran qui s'allume tout seul", [
        "Le club débranche le fil de commande du 2N7000. Les LED du cadran restent allumées. Puis elles faiblissent, se rallument quand on approche la main…",
      ]),
      notion("Une grille garde sa charge", [
        "Une grille, un isolant, un canal : c'est la structure d'un **condensateur**. Un tout petit : quelques dizaines de picofarads.",
        "Comme tout condensateur, la grille garde la tension qu'on lui a donnée. Si on débranche la commande, le MOSFET reste dans l'état où il était.",
        "Pire : une grille en l'air ramasse les tensions parasites des alentours. Le MOSFET peut rester à moitié ouvert, et chauffer.",
      ]),
      notion("La règle : une résistance de rappel", [
        "On relie toujours la grille à la source par une résistance de **100 kΩ** environ.",
        "Quand rien ne commande, elle vide la grille : VGS retombe à 0 V, le MOSFET se bloque.",
        "Quand la commande est là, cette résistance ne lui prend presque rien.",
      ]),
      exemple("Ce que coûte la résistance de rappel", "Commande à 5 V, rappel de 100 kΩ.", [
        "I = 5 / 100 000 = 0,000 05 A.",
        "Soit **50 µA** : trois cents fois moins que les 15 mA de base du NPN.",
      ]),
      calcul("Commande à 12 V, résistance de rappel de 100 kΩ. Quel courant la commande doit-elle fournir en continu ?", 0.00012, "A",
        "I = U / R.",
        ["I = 12 / 100 000 = 0,000 12 A, soit **120 µA**."]),
      piege("Une grille fragile", [
        "L'isolant de la grille est si fin qu'une décharge d'électricité statique peut le percer. Le MOSFET est alors détruit.",
        "Avant de toucher un MOSFET, on se décharge en touchant une partie métallique reliée à la terre. Et on ne dépasse jamais la tension de grille maximale de la fiche technique, souvent 20 V.",
      ]),
      qcm("Un MOSFET reste allumé après qu'on a débranché sa commande. Que manque-t-il ?", [
        "Une résistance de rappel entre grille et source",
        "Une résistance de base",
        "Une diode de roue libre",
        "Un radiateur",
      ], 0, "Sans elle, la grille garde sa charge."),
      radio("Dans la radio nomade", [
        "100 kΩ entre grille et source : le cadran s'éteint dès que la commande disparaît, pour 50 µA.",
      ]),
      fin("Il existe un autre FET, qui conduit sans aucune tension de grille.",
        "La grille est un petit **condensateur** : elle garde sa charge.",
        "Toujours une **résistance de rappel** (100 kΩ) entre grille et source.",
        "L'isolant de la grille craint l'électricité statique.",
      ),
    ],
  },
  {
    ref: "3.1F",
    section: 1,
    title: "Le JFET : il conduit au repos",
    minutes: 8,
    goal: "Savoir qu'un JFET conduit sans tension de grille et se ferme quand sa grille devient négative.",
    ecrans: [
      rappel([
        "Une diode polarisée en inverse ne laisse passer aucun courant (niveau 1, leçon 6B).",
        "Le MOSFET est bloqué à VGS = 0 et s'ouvre au-dessus de son seuil (leçon 3.1D).",
      ]),
      radio("Un transistor pour l'antenne", [
        "Le signal de l'antenne est minuscule et fragile. Il faut un transistor qui ne lui prenne aucun courant, et qui fonctionne sans montage compliqué autour de sa grille.",
      ]),
      notion("Un FET dont le canal existe déjà", [
        "Le **JFET** est le plus ancien des FET. Son canal existe **dès la fabrication** : à VGS = 0, il conduit.",
        "Le courant qu'il laisse passer ainsi, grille reliée à la source, est noté **IDSS**. Quelques milliampères pour un petit JFET.",
      ]),
      notion("On le ferme au lieu de l'ouvrir", [
        "Pour réduire le courant, on rend la grille **négative** par rapport à la source. Le canal se resserre.",
        "À une tension appelée **tension de pincement**, notée **Vp**, le canal est fermé : plus aucun courant. Elle vaut entre −0,5 et −5 V selon les modèles.",
        "On dit que le JFET est à **appauvrissement** : la tension de grille appauvrit le canal.",
      ], { schema: "fet-courbe" }),
      exemple("Où en est ce JFET ?", "IDSS = 5 mA, Vp = −1,5 V.", [
        "VGS = 0 V : il laisse passer **5 mA**, son maximum.",
        "VGS = −1,5 V : il est **bloqué**.",
        "Entre les deux : un courant intermédiaire.",
      ]),
      calcul("Un JFET a sa source à 1 V et sa grille à la masse (0 V). Que vaut VGS ?", -1, "V",
        "VGS = tension de grille − tension de source.",
        ["VGS = 0 − 1 = **−1 V** : la grille est négative par rapport à la source, sans aucune alimentation négative."]),
      piege("La grille d'un JFET est une diode", [
        "Dans un JFET, la grille n'est pas isolée par une couche : elle forme une **diode** avec le canal, que l'on garde en inverse.",
        "Si la grille monte à plus de 0,5 V au-dessus de la source, cette diode conduit : la grille se met à prendre du courant.",
        "Un JFET se commande donc toujours avec VGS **entre Vp et 0**.",
      ]),
      qcm("Un JFET a sa grille reliée à sa source. Que fait-il ?", [
        "Il conduit : il laisse passer IDSS",
        "Il est bloqué",
        "Il est détruit",
        "Il attend d'atteindre son seuil",
      ], 0, "Le canal du JFET existe dès VGS = 0."),
      radio("Dans la radio nomade", [
        "Grille à la masse, et le JFET conduit déjà : idéal pour l'antenne, dont le signal n'aura qu'à faire varier légèrement la grille.",
      ]),
      fin("MOSFET et JFET existent chacun en deux versions.",
        "**JFET** : il conduit à VGS = 0 et laisse passer **IDSS**.",
        "On le ferme avec une grille négative ; à la **tension de pincement** Vp, il est bloqué.",
        "Sa grille est une diode : jamais plus de 0,5 V au-dessus de la source.",
      ),
    ],
  },
  {
    ref: "3.1G",
    section: 1,
    title: "Canal N, canal P",
    minutes: 7,
    goal: "Distinguer les FET à canal N et à canal P, et choisir lequel placer du côté du + ou de la masse.",
    ecrans: [
      rappel([
        "Le **PNP** est le miroir du NPN : il se place du côté du + et conduit quand sa base est tirée vers le bas (niveau 2, leçon 2.2G).",
        "MOSFET : bloqué à VGS = 0. JFET : passant à VGS = 0 (leçons 3.1D et 3.1F).",
      ]),
      radio("Couper le + de la batterie", [
        "L'interrupteur général devra couper le fil **+** de la batterie. Comme avec les bipolaires, il existe pour cela une version miroir du FET.",
      ]),
      notion("Deux canaux", [
        "Les FET vus jusqu'ici sont à **canal N** : la commande est positive, le courant va du drain vers la source. Ce sont les cousins du NPN.",
        "Les FET à **canal P** sont leurs miroirs : toutes les tensions s'inversent. Ce sont les cousins du PNP.",
        "Sur le symbole, la flèche pointe vers l'intérieur pour un canal N, vers l'extérieur pour un canal P.",
      ], { schema: "fet-familles" }),
      notion("Le MOSFET P, du côté du +", [
        "Un MOSFET à canal P a sa **source reliée au +**. Il est bloqué quand sa grille est au même niveau que sa source.",
        "Il s'ouvre quand on tire sa grille **vers le bas**, de plusieurs volts sous la source : VGS est alors négative.",
      ]),
      exemple("Un MOSFET P sur 12 V", "Source au +12 V, seuil de −2 V.", [
        "Grille à 12 V : VGS = 12 − 12 = 0 V. **Bloqué.**",
        "Grille à 0 V : VGS = 0 − 12 = −12 V. **Grand ouvert.**",
      ]),
      calcul("MOSFET P : source à 12 V, grille à 7 V. Que vaut VGS ?", -5, "V",
        "VGS = tension de grille − tension de source.",
        ["VGS = 7 − 12 = **−5 V** : assez pour ouvrir un MOSFET P dont le seuil est à −2 V."]),
      qcm("Pour couper le fil + de la batterie, source reliée au +, quel FET prend-on ?", [
        "Un MOSFET à canal P",
        "Un MOSFET à canal N",
        "Un JFET à canal N",
        "N'importe lequel",
      ], 0, "Côté +, comme pour le PNP, c'est le canal P qui commute."),
      qcm("Pour commander une charge reliée au + par son fil de masse, quel FET prend-on ?", [
        "Un MOSFET à canal N, source à la masse",
        "Un MOSFET à canal P, source à la masse",
        "Un JFET à canal P",
        "Aucun FET ne convient",
      ], 0, "Côté masse, le canal N se commande directement par une tension positive."),
      radio("Dans la radio nomade", [
        "Canal N du côté de la masse pour le cadran, canal P du côté du + pour l'interrupteur général.",
      ]),
      fin("Un MOSFET ouvert : que reste-t-il entre son drain et sa source ?",
        "**Canal N** : commande positive, cousin du NPN, côté masse.",
        "**Canal P** : tout s'inverse, cousin du PNP, côté +.",
        "MOSFET P : source au +, grille tirée vers le bas pour l'ouvrir.",
      ),
    ],
  },
  {
    ref: "3.1H",
    section: 1,
    title: "Grand ouvert : une petite résistance",
    minutes: 8,
    goal: "Traiter un MOSFET grand ouvert comme une petite résistance, et calculer ce qu'il perd en tension et en chaleur.",
    ecrans: [
      rappel([
        "Un bipolaire saturé garde environ 0,1 V entre collecteur et émetteur (niveau 2, leçon 2.1G).",
        "Loi d'Ohm : U = R × I. Puissance dans une résistance : **P = R × I²** (niveau 1, leçons 2C et 2E).",
        "Un MOSFET s'ouvre en grand quand sa grille dépasse le seuil de plusieurs volts (leçon 3.1D).",
      ]),
      radio("Combien de volts perdus ?", [
        "Le cadran consomme 150 mA à travers le MOSFET. Le club veut savoir ce que le transistor retire aux LED, et s'il va chauffer.",
      ]),
      notion("Le mot exact : la région ohmique", [
        "Grand ouvert, le canal d'un MOSFET se comporte comme une simple **résistance**, de faible valeur. On la note **RDS**.",
        "On dit que le MOSFET travaille dans sa **région ohmique**. C'est le régime de l'interrupteur fermé.",
        "RDS est donnée par la fiche technique, pour une tension de grille précise : environ 2 Ω pour un 2N7000 à 5 V, quelques centièmes d'ohm pour un MOSFET de puissance.",
      ], { formule: "VDS = RDS × ID" }),
      exemple("Un 2N7000 et 100 mA", "RDS = 2 Ω, courant de 100 mA.", [
        "VDS = 2 × 0,1 = **0,2 V** perdus dans le MOSFET.",
        "P = 2 × 0,1² = 2 × 0,01 = **0,02 W** : il reste froid.",
      ]),
      calcul("Cadran de 150 mA à travers un 2N7000 de RDS = 2 Ω. Quelle tension le MOSFET garde-t-il ?", 0.3, "V",
        "VDS = RDS × ID.",
        ["VDS = 2 × 0,15 = **0,3 V**."]),
      calcul("Quelle puissance ce MOSFET dissipe-t-il ? (RDS = 2 Ω, 150 mA)", 0.045, "W",
        "P = RDS × ID².",
        ["0,15² = 0,022 5.", "P = 2 × 0,022 5 = **0,045 W**."], { tol: 0.03 }),
      labo("Ouvrir en grand", "fet-loi", "Monte la tension de grille jusqu'à ce que le MOSFET ne garde plus que **0,3 V** entre drain et source.", {
        but: "ouvert",
        texte: ["Regarde la puissance dissipée par le MOSFET pendant que tu montes la grille.", "Elle passe par un maximum, puis s'effondre quand il est grand ouvert."],
      }),
      qcm("Pour perdre moins de tension dans un MOSFET utilisé en interrupteur, que choisit-on ?", [
        "Un MOSFET de RDS plus faible, avec une grille bien au-dessus du seuil",
        "Un MOSFET de RDS plus grande",
        "Une grille juste au seuil",
        "Une résistance de rappel plus petite",
      ], 0, "VDS = RDS × ID : il faut la plus petite résistance possible."),
      radio("Dans la radio nomade", [
        "0,3 V perdus et 45 mW : le 2N7000 suffit pour le cadran. Pour l'interrupteur général et le moteur, il faudra des MOSFET à RDS bien plus faible.",
      ]),
      fin("Et quand le MOSFET n'est qu'à moitié ouvert ?",
        "Grand ouvert, un MOSFET est une petite résistance : **RDS**.",
        "**VDS = RDS × ID**, **P = RDS × ID²**.",
        "C'est la **région ohmique** : l'interrupteur fermé.",
      ),
    ],
  },
  {
    ref: "3.1I",
    section: 1,
    title: "À moitié ouvert : un courant fixé par la grille",
    minutes: 9,
    goal: "Calculer le courant d'un FET en saturation, et ne pas confondre ce mot avec la saturation d'un bipolaire.",
    ecrans: [
      rappel([
        "Une **source de courant** impose son courant, quelle que soit la tension à ses bornes (niveau 2, leçon 2.4B).",
        "Mettre un nombre **au carré**, c'est le multiplier par lui-même (niveau 1, leçon 7F).",
        "Grand ouvert, le MOSFET est une petite résistance RDS (leçon 3.1H).",
      ]),
      radio("Entre bloqué et grand ouvert", [
        "Dans le labo, en montant doucement la grille, le courant ne passait pas d'un coup de 0 à 100 mA. Entre les deux, c'est la grille qui décidait du courant.",
      ]),
      notion("La loi du FET", [
        "Tant que le drain garde assez de tension, le courant ne dépend que de ce dont la grille **dépasse le seuil** : VGS − Vth.",
        "Il grandit comme le **carré** de ce dépassement : **ID = K × (VGS − Vth)²**.",
        "K dépend de la taille du transistor : 0,2 A/V² pour le petit MOSFET du labo.",
      ], { formule: "ID = K × (VGS − Vth)²" }),
      exemple("Un demi-volt au-dessus du seuil", "K = 0,2 A/V², Vth = 2 V, VGS = 2,5 V.", [
        "VGS − Vth = 0,5 V.",
        "0,5² = 0,25.",
        "ID = 0,2 × 0,25 = 0,05 A, soit **50 mA**.",
      ]),
      calcul("Même MOSFET (K = 0,2 A/V², Vth = 2 V), avec VGS = 2,3 V. Quel courant de drain ?", 0.018, "A",
        "VGS − Vth = 0,3 V, à mettre au carré.",
        ["0,3² = 0,09.", "ID = 0,2 × 0,09 = 0,018 A, soit **18 mA**."], { tol: 0.03 }),
      notion("Le mot exact, et son piège", [
        "Dans ce régime, le FET impose son courant, quelle que soit la tension du drain : c'est une **source de courant** commandée par la grille.",
        "On dit qu'il est en **saturation**. Attention : le mot n'a pas le même sens qu'au niveau 2 !",
        "Un bipolaire **saturé** est un interrupteur fermé. Un FET **en saturation** est une source de courant. L'interrupteur fermé, pour un FET, c'est la région ohmique.",
      ], { schema: "fet-regions" }),
      exemple("Saturation ou région ohmique ?", "Même MOSFET, VGS = 5 V, charge de 120 Ω sur 12 V.", [
        "La loi donnerait ID = 0,2 × 3² = 1,8 A.",
        "Impossible : la charge ne laisse passer que 12 / 120 = 0,1 A.",
        "C'est donc la charge qui fixe le courant. Le MOSFET est grand ouvert : **région ohmique**.",
      ]),
      labo("Une source de courant", "fet-loi", "Règle la grille pour que le MOSFET soit **en saturation** et laisse passer au moins 20 mA.", {
        but: "sature",
        texte: ["Le labo affiche le régime : bloqué, saturation ou ohmique.", "En saturation, c'est la grille qui fixe le courant, pas la charge."],
      }),
      qcm("Un MOSFET conduit 2 A avec seulement 0,1 V entre drain et source. Dans quel régime travaille-t-il ?", [
        "Région ohmique : c'est un interrupteur fermé",
        "Saturation",
        "Bloqué",
        "On ne peut pas savoir",
      ], 0, "Presque pas de tension à ses bornes : il se comporte comme une petite résistance."),
      radio("Dans la radio nomade", [
        "Les interrupteurs de la radio travailleront en région ohmique. L'antenne active, le voyant et le chargeur utiliseront la saturation.",
      ]),
      fin("Il reste à choisir un FET pour chaque module.",
        "En saturation : **ID = K × (VGS − Vth)²**, le FET est une source de courant.",
        "« Saturé » n'a pas le même sens pour un FET et pour un bipolaire.",
        "Interrupteur fermé = région ohmique.",
      ),
    ],
  },
  {
    ref: "3.1J",
    section: 1,
    title: "Projet : un FET pour chaque module",
    minutes: 8,
    goal: "Choisir le type de FET et son régime pour chaque module de la radio nomade.",
    ecrans: [
      rappel([
        "MOSFET : bloqué à 0 V, s'ouvre au-dessus du seuil. JFET : conduit à 0 V, se ferme avec une grille négative (leçons 3.1D et 3.1F).",
        "Canal N côté masse, canal P côté + (leçon 3.1G).",
        "Région ohmique : interrupteur fermé. Saturation : source de courant (leçons 3.1H et 3.1I).",
      ]),
      radio("Le plan de la radio nomade", [
        "Huit modules, quatre sortes de FET. Avant de sortir le fer à souder, le club remplit le plan : quel transistor, dans quel régime, pour chaque module.",
      ], { schema: "nomade-plan" }),
      notion("Trois questions", [
        "**Faut-il que le module conduise sans commande ?** Oui : un JFET. Non : un MOSFET.",
        "**Le transistor est-il du côté du + ou de la masse ?** Côté + : canal P. Côté masse : canal N.",
        "**Interrupteur ou réglage fin ?** Interrupteur : région ohmique, grille bien au-dessus du seuil. Courant réglé : saturation.",
      ]),
      exemple("Le cadran éclairé", "150 mA de LED, à allumer et éteindre. La commande sort 0 ou 5 V.", [
        "Bloqué sans commande : un **MOSFET**.",
        "Placé entre les LED et la masse : **canal N**.",
        "Allumé ou éteint : **région ohmique**. Un 2N7000 perd 0,3 V.",
      ]),
      calcul("Interrupteur général : un MOSFET P de RDS = 0,05 Ω laisse passer 0,5 A. Quelle tension perd-il ?", 0.025, "V",
        "VDS = RDS × ID.",
        ["0,05 × 0,5 = 0,025 V, soit **25 mV** : la batterie ne s'en aperçoit pas."]),
      qcm("L'antenne active doit conduire dès la mise sous tension, sans prendre de courant à l'antenne. Quel FET ?", [
        "Un JFET à canal N",
        "Un MOSFET P de puissance",
        "Un MOSFET N en région ohmique",
        "Un bipolaire NPN",
      ], 0, "Le JFET conduit à VGS = 0 : la grille peut simplement rester à la masse."),
      qcm("Le voyant de marche doit recevoir le même courant quand la batterie passe de 14 V à 10 V. Quel régime ?", [
        "La saturation : le FET impose le courant",
        "La région ohmique",
        "Le blocage",
        "Peu importe",
      ], 0, "En saturation, le courant ne dépend presque pas de la tension du drain."),
      qcm("L'accord motorisé commute 1 A dans les deux sens. Quels FET ?", [
        "Des MOSFET N et P de puissance, en région ohmique",
        "Des JFET en saturation",
        "Un seul 2N7000",
        "Des JFET à canal P",
      ], 0, "Des interrupteurs à très faible RDS, côté + et côté masse."),
      radio("Module « Plan » terminé", [
        "JFET pour l'antenne et le voyant, petits MOSFET N pour le cadran, MOSFET P pour l'interrupteur général, MOSFET de puissance pour le moteur et le chargeur.",
        "Le plan est rempli. Place au premier module : l'antenne.",
      ]),
      fin("La section 2 construit l'antenne active, avec un JFET.",
        "JFET : conduit sans commande. MOSFET : bloqué sans commande.",
        "Canal N côté masse, canal P côté +.",
        "Région ohmique pour commuter, saturation pour régler un courant.",
      ),
    ],
  },
];
