/**
 * Section 9 · La radio complète : ce qu'émet une station, l'accord, la détection et l'écoute.
 * Une seule idée neuve par leçon ; la section assemble les modules des sections 1 à 8.
 */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

const TAU = 2 * Math.PI;

export const RECEPTEUR: Lecon[] = [
  {
    ref: "9A",
    section: 9,
    title: "Ce que l'antenne reçoit",
    minutes: 8,
    goal: "Comprendre ce qu'est une onde radio et pourquoi une station émet un signal de fréquence élevée.",
    ecrans: [
      rappel([
        "L'**antenne** est le fil qui capte les stations (leçon 3B).",
        "Un **signal** est une tension qui varie dans le temps ; sa **fréquence** se compte en hertz (leçons 4A et 4B).",
      ]),
      radio("Tout est prêt, ou presque", [
        "Alimentation, détecteur, self d'antenne, circuit d'accord, filtres : tous les modules sont sur la table. Cette section les relie pour faire parler la radio.",
        "Avant d'assembler, une question que l'on a repoussée depuis le début : qu'est-ce qui arrive, exactement, dans le fil d'antenne ?",
      ], { schema: "am-recepteur" }),
      notion("Une image : les ronds dans l'eau", [
        "Agite un bâton dans une mare : des ronds s'éloignent dans toutes les directions. Un bouchon posé plus loin se met à danser au même rythme que le bâton.",
        "Rien n'a voyagé du bâton au bouchon, sinon le mouvement lui-même.",
      ]),
      notion("Le mot exact : l'onde radio", [
        "Une station fait aller et venir un courant dans sa grande antenne. Ce courant crée autour de lui une **onde radio**, qui s'éloigne à la vitesse de la lumière.",
        "En passant sur ton fil d'antenne, l'onde y fait naître une toute petite tension, qui varie au même rythme que le courant de la station.",
        "Ton antenne est le bouchon : elle danse au rythme de l'émetteur.",
      ]),
      notion("Pourquoi une fréquence élevée", [
        "Les sons vont de 100 Hz à quelques kilohertz. À ces fréquences, une antenne efficace mesurerait des dizaines de kilomètres.",
        "Autre problème : si toutes les stations émettaient directement leurs sons, elles se mélangeraient sans espoir de les séparer.",
        "Chaque station émet donc une sinusoïde de fréquence **élevée**, à elle seule : 612 kHz pour l'une, 1 MHz pour l'autre. C'est cette fréquence que ton circuit d'accord choisit.",
      ]),
      notion("Le mot exact : la porteuse", [
        "Cette sinusoïde rapide s'appelle la **porteuse** : elle porte le son, comme un camion porte un colis.",
        "Seule, une porteuse est muette : c'est une sinusoïde parfaitement régulière, bien trop rapide pour être entendue.",
        "Les stations que reçoit ta radio ont des porteuses comprises entre **540 kHz et 1 600 kHz**.",
      ]),
      exemple("Comparer les rythmes", "Une porteuse à 1 MHz transporte un son de 1 kHz.", [
        "Période de la porteuse : 1 / 1 000 000 = 1 µs.",
        "Période du son : 1 / 1 000 = 1 ms.",
        "1 ms / 1 µs = **1 000** : la porteuse fait mille allers-retours pendant une seule période du son.",
      ]),
      calcul("Porteuse à 900 kHz, son le plus aigu à 4,5 kHz. Combien de périodes de porteuse dans une période de ce son ?", 200, "",
        "Divise la fréquence de la porteuse par celle du son.",
        ["900 000 / 4 500 = **200**."]),
      qcm("Que capte ton antenne quand une station émet sa porteuse sans aucun son ?", [
        "Rien du tout",
        "Une petite sinusoïde régulière, à la fréquence de la station",
        "Un sifflement audible",
        "Une tension continue",
      ], 1, "La porteuse est là, régulière et inaudible. Le son, lui, doit encore être déposé dessus."),
      radio("Des microvolts", [
        "La tension captée par ton fil d'antenne est minuscule : quelques millivolts pour une station proche, des microvolts pour une station lointaine.",
        "C'est pour cela que chaque perte compte dans les étages d'entrée de la radio.",
      ]),
      fin("Une porteuse régulière ne dit rien. Comment la station y dépose-t-elle le son ?",
        "Une station émet une **onde radio** ; elle fait naître une petite tension dans l'antenne.",
        "Chaque station a sa **porteuse** : une sinusoïde de fréquence élevée, entre 540 et 1 600 kHz.",
        "La porteuse est bien plus rapide que le son qu'elle transporte.",
      ),
    ],
  },
  {
    ref: "9B",
    section: 9,
    title: "Déposer le son sur la porteuse",
    minutes: 9,
    goal: "Comprendre comment une station fait varier l'amplitude de sa porteuse au rythme du son, et ce qu'est le taux de modulation.",
    ecrans: [
      rappel([
        "La **porteuse** d'une station est une sinusoïde rapide et régulière (leçon 9A).",
        "L'**enveloppe** d'un signal est le contour qui relie ses crêtes (leçon 6K).",
      ]),
      radio("Le chaînon manquant", [
        "Ton détecteur sait suivre une enveloppe. Encore faut-il que la station ait donné à sa porteuse une enveloppe qui ressemble au son.",
      ]),
      notion("Une image : la lampe de poche", [
        "La nuit, tu peux envoyer un message à un ami éloigné avec une lampe de poche : tu fais varier sa lumière, plus forte, plus faible.",
        "La lumière voyage ; le message est dans ses **variations d'intensité**.",
      ]),
      notion("Le mot exact : la modulation d'amplitude", [
        "La station fait varier l'**amplitude** de sa porteuse au rythme du son : crêtes plus hautes quand le son monte, plus basses quand il descend.",
        "Modifier une porteuse pour lui faire transporter un message s'appelle la **modulation**. Ici, c'est l'amplitude qui change : on parle de **modulation d'amplitude**, abrégée **AM**.",
        "L'enveloppe de la porteuse modulée a exactement la forme du son. Ton détecteur n'a plus qu'à la suivre.",
      ], { schema: "am-signal" }),
      notion("Le taux de modulation", [
        "Le **taux de modulation** dit de combien l'amplitude s'écarte de sa valeur de repos, en pourcentage.",
        "À 50 %, une porteuse de 2 V de crête varie entre 1 V et 3 V. À 100 %, entre 0 V et 4 V.",
        "Crête la plus haute : **A × (1 + taux)**. Crête la plus basse : **A × (1 − taux)**, avec le taux écrit en nombre (50 % = 0,5).",
      ], { formule: "crêtes entre A × (1 − taux) et A × (1 + taux)" }),
      exemple("Lire une porteuse modulée", "Porteuse de 2 V de crête, modulée à 50 %.", [
        "Le taux vaut 0,5.",
        "Crête la plus haute : 2 × (1 + 0,5) = **3 V**.",
        "Crête la plus basse : 2 × (1 − 0,5) = **1 V**.",
      ]),
      calcul("Une porteuse de 4 V de crête est modulée à 60 %. Quelle est sa crête la plus haute ?", 6.4, "V",
        "A × (1 + taux), avec un taux de 0,6.",
        ["4 × 1,6 = **6,4 V**.", "La plus basse vaut 4 × 0,4 = 1,6 V."]),
      labo("Regarde la porteuse modulée", "am", "Observe le **signal reçu** et fais varier le taux de modulation. Passe ensuite par la diode, puis règle le détecteur pour retrouver l'enveloppe.", {
        but: "detecte",
        texte: ["L'enveloppe du haut dessine le son.", "Pousse le taux au-delà de 100 % et regarde ce qui arrive à l'enveloppe."],
      }),
      piege("Au-delà de 100 %", [
        "Si la station pousse le taux au-delà de 100 %, la crête basse voudrait devenir négative : l'enveloppe se replie et ne ressemble plus au son.",
        "C'est la **surmodulation**. Le son détecté est déformé, et aucun réglage du récepteur ne peut le réparer.",
      ]),
      qcm("Une porteuse modulée à 0 % transporte :", [
        "Un son très fort",
        "Aucun son : son amplitude ne varie pas",
        "Un son aigu",
        "Un son grave",
      ], 1, "Sans variation d'amplitude, l'enveloppe est plate : il n'y a rien à détecter."),
      radio("Le détecteur a son travail", [
        "La porteuse modulée arrive sur ta diode ; le condensateur et la résistance suivent l'enveloppe. Le son réapparaît.",
      ]),
      fin("Moduler une porteuse a une conséquence : la station n'occupe plus une seule fréquence, mais une petite largeur.",
        "**Modulation d'amplitude (AM)** : l'amplitude de la porteuse suit le son.",
        "L'**enveloppe** de la porteuse modulée est le son.",
        "**Taux de modulation** : crêtes entre A × (1 − taux) et A × (1 + taux). Au-delà de 100 %, **surmodulation**.",
      ),
    ],
  },
  {
    ref: "9C",
    section: 9,
    title: "La place d'une station",
    minutes: 7,
    goal: "Savoir quelle largeur occupe une station et pourquoi les stations sont espacées de 9 kHz.",
    ecrans: [
      rappel([
        "Une station **module** sa porteuse au rythme du son (leçon 9B).",
        "La **largeur de bande** d'un circuit d'accord est la largeur de son pic (leçon 8H).",
      ]),
      radio("Combien de stations sur le cadran ?", [
        "Le cadran de ta radio va de 540 à 1 600 kHz. Combien de stations peuvent s'y ranger sans se marcher dessus ?",
        "Cela dépend de la place que prend chacune.",
      ]),
      notion("Une station déborde de sa porteuse", [
        "Une porteuse seule occupe une seule fréquence. Dès qu'elle est modulée par un son, deux fréquences nouvelles apparaissent, de part et d'autre.",
        "Pour une porteuse **fp** et un son de fréquence **fs** : une à **fp − fs**, l'autre à **fp + fs**.",
        "Avec tous les sons d'une émission, cela forme deux bandes collées à la porteuse : les **bandes latérales**.",
      ]),
      exemple("La largeur d'une station", "Porteuse à 1 000 kHz, sons jusqu'à 4,5 kHz.", [
        "Fréquence la plus basse occupée : 1 000 − 4,5 = 995,5 kHz.",
        "Fréquence la plus haute : 1 000 + 4,5 = 1 004,5 kHz.",
        "Largeur : 1 004,5 − 995,5 = **9 kHz**, soit deux fois le son le plus aigu.",
      ]),
      calcul("Une station émet à 1 080 kHz avec des sons jusqu'à 4,5 kHz. Quelle est la plus haute fréquence qu'elle occupe ?", 1084.5e3, "Hz",
        "Porteuse plus son le plus aigu.",
        ["1 080 + 4,5 = **1 084,5 kHz**."]),
      notion("Un rang tous les 9 kHz", [
        "Pour que les stations ne se recouvrent pas, on les range à intervalles réguliers : en Europe, **tous les 9 kHz**.",
        "C'est aussi la raison pour laquelle les stations AM limitent leurs sons à 4,5 kHz : le son est moins riche qu'un disque, mais chacun reste à sa place.",
      ]),
      calcul("Une station veut transmettre des sons jusqu'à 3 kHz. Quelle largeur occupe-t-elle ?", 6000, "Hz",
        "Deux fois le son le plus aigu.",
        ["2 × 3 = **6 kHz**."]),
      qcm("Pour recevoir une station correctement, le pic de ton circuit d'accord doit être :", [
        "Le plus étroit possible",
        "Large d'environ 9 kHz : assez pour toute la station, pas assez pour la voisine",
        "Large de 100 kHz",
        "Sa largeur n'a pas d'importance",
      ], 1, "Plus étroit, il couperait les sons aigus de la station ; plus large, il laisserait entrer la voisine."),
      radio("Une centaine de places", [
        "Entre 540 et 1 600 kHz, à 9 kHz par station, le cadran offre près de 120 places. Ton circuit d'accord doit en désigner une.",
      ]),
      fin("Passons à la pratique : régler le circuit d'accord sur une station précise.",
        "Une porteuse modulée occupe de **fp − fs** à **fp + fs** : ce sont les **bandes latérales**.",
        "Largeur d'une station : **deux fois** le son le plus aigu, soit 9 kHz.",
        "Les stations sont rangées tous les **9 kHz**.",
      ),
    ],
  },
  {
    ref: "9D",
    section: 9,
    title: "Accorder la radio sur une station",
    minutes: 9,
    goal: "Calculer la capacité qui accorde la radio sur une station donnée, et comprendre ce qui limite sa capacité à séparer les stations.",
    ecrans: [
      rappel([
        "Self de 240 µH et condensateur variable de 30 à 365 pF : la radio couvre de 538 kHz à 1,88 MHz (leçon 8I).",
        "**Q = f0 / largeur de bande** ; ce qu'on branche sur le circuit élargit le pic (leçon 8H).",
      ]),
      radio("Radio Labo, 1 MHz", [
        "Le club émet sa propre station d'essai, **Radio Labo**, sur 1 MHz. C'est elle que ta radio doit recevoir en premier.",
        "Où faut-il arrêter le bouton d'accord ?",
      ], { schema: "lc-accord" }),
      notion("Retourner la formule", [
        "La formule de la résonance donne f0 à partir de L et C. Ici, on connaît f0 et L, et on cherche C.",
        "En la retournant : **C = 1 / ((6,28 × f0)² × L)**.",
        "Le petit ² demande de multiplier le nombre par lui-même.",
      ], { formule: "C = 1 / ((6,28 × f0)² × L)" }),
      exemple("Accorder sur 900 kHz", "Self de 240 µH. Quelle capacité pour 900 kHz ?", [
        "6,28 × 900 000 ≈ 5 650 000.",
        "Au carré : ≈ 31 900 000 000 000.",
        "Fois L : 31 900 000 000 000 × 0,000 24 ≈ 7 660 000 000.",
        "C = 1 / 7 660 000 000 ≈ 0,000 000 000 13 F, soit **130 pF**.",
      ]),
      calcul("Self de 240 µH. Quelle capacité, en picofarads, accorde la radio sur Radio Labo, à 1 MHz ?", 1e12 / ((TAU * 1e6) ** 2 * 240e-6), "pF",
        "C = 1 / ((6,28 × f0)² × L).",
        ["6,28 × 1 000 000 = 6 280 000 ; au carré ≈ 39 400 000 000 000.", "Fois 0,000 24 ≈ 9 470 000 000.", "C = 1 / 9 470 000 000 ≈ **106 pF**."], { tol: 0.03 }),
      labo("Trouve Radio Labo", "poste", "Tourne le condensateur variable jusqu'à capter **Radio Labo** (1 MHz), les mains loin du poste.", {
        but: "labo",
        texte: ["Les points marquent les stations présentes.", "Le pic doit venir se poser sur celle que tu veux."],
      }),
      notion("Le mot exact : la sélectivité", [
        "La **sélectivité** d'une radio est sa capacité à isoler une station de ses voisines. Elle dépend directement du facteur de qualité du circuit d'accord.",
        "Dans une radio simple, l'antenne et le détecteur sont branchés sur le circuit d'accord : ils lui prennent de l'énergie, et son Q tombe vers 20.",
      ]),
      calcul("Le circuit d'accord a un Q de 20 à 1 MHz. Quelle est sa largeur de bande ?", 50e3, "Hz",
        "Largeur de bande = f0 / Q.",
        ["1 000 000 / 20 = **50 kHz** : plusieurs stations voisines passent encore un peu."]),
      notion("L'astuce de la prise", [
        "Pour moins charger le circuit, on ne branche pas l'antenne et le détecteur au sommet de la self, mais sur une **prise** : un fil soudé à quelques spires du côté de la masse.",
        "Le circuit perd moins d'énergie, son Q remonte, et les stations se séparent mieux. Le prix : un signal un peu plus faible.",
      ]),
      qcm("Ta radio reçoit deux stations à la fois. Que peux-tu essayer ?", [
        "Brancher le détecteur sur une prise plus proche de la masse",
        "Ajouter une résistance en parallèle sur le circuit d'accord",
        "Rallonger le fil d'antenne branché au sommet de la self",
        "Inverser la diode",
      ], 0, "Une prise basse charge moins le circuit : le Q remonte et le pic se resserre. Les autres propositions l'élargissent ou n'y changent rien."),
      radio("Module « Accord » réglé", [
        "Vers 106 pF, Radio Labo sort du souffle. Ta radio sait choisir une station.",
      ]),
      fin("La station est choisie. Il reste à en tirer le son et à l'amener à l'oreille.",
        "Pour accorder sur f0 : **C = 1 / ((6,28 × f0)² × L)**. Radio Labo : 106 pF.",
        "**Sélectivité** : capacité à isoler une station ; elle suit le facteur de qualité.",
        "Antenne et détecteur chargent le circuit ; une **prise** sur la self limite la perte.",
      ),
    ],
  },
  {
    ref: "9E",
    section: 9,
    title: "Du détecteur à l'oreille",
    minutes: 9,
    goal: "Choisir comment écouter le son sorti du détecteur : écouteur à haute impédance, transformateur ou amplificateur.",
    ecrans: [
      rappel([
        "Le **détecteur** (diode, condensateur, résistance) suit l'enveloppe et rend le son (leçon 6K).",
        "Une charge trop gourmande fait chuter la tension d'une source qui a une forte résistance interne (leçon 2K).",
      ]),
      radio("On n'entend rien", [
        "Tu branches sur le détecteur les écouteurs de ton téléphone. Silence complet.",
        "Le détecteur fonctionne pourtant. Ce sont les écouteurs qui ne conviennent pas.",
      ]),
      notion("Un détecteur n'a presque rien à donner", [
        "Le son sort du détecteur à travers une résistance de plusieurs dizaines de kilo-ohms, avec quelques dizaines de millivolts au mieux.",
        "Un écouteur de téléphone a une impédance de **32 Ω**. Branché là, il forme un pont diviseur écrasant : presque toute la tension est perdue avant lui.",
      ]),
      exemple("Mesurer la perte", "Détecteur de 22 kΩ de résistance de sortie, écouteur de 32 Ω.", [
        "C'est un pont : 22 kΩ en haut, 32 Ω en bas.",
        "Part de la tension sur l'écouteur : 32 / (22 000 + 32) ≈ 0,0015.",
        "Il reste **0,15 %** du son. Inaudible.",
      ]),
      notion("Première solution : l'écouteur à haute impédance", [
        "Les radios sans pile utilisent un écouteur spécial, dit **à haute impédance** : plusieurs dizaines de kilo-ohms.",
        "Il ne prélève presque rien et se contente de l'infime énergie captée par l'antenne.",
      ]),
      calcul("Détecteur de 22 kΩ de résistance de sortie, écouteur à haute impédance de 22 kΩ. Quelle part de la tension arrive à l'écouteur ?", 0.5, "",
        "Pont diviseur : écouteur / (sortie + écouteur).",
        ["22 / (22 + 22) = **0,5** : la moitié, contre 0,15 % avec l'écouteur de 32 Ω."]),
      notion("Deuxième solution : le transformateur", [
        "Un transformateur abaisseur divise la tension par son rapport de spires **n**, et multiplie le courant par n (leçon 6A).",
        "Vu du primaire, l'écouteur branché au secondaire paraît donc avoir une impédance **n × n fois plus grande**.",
        "Avec un rapport de 25, un écouteur de 32 Ω est vu comme 32 × 625 = 20 kΩ : le détecteur le supporte.",
      ], { formule: "impédance vue = n² × impédance branchée", sous: "n : rapport de spires du transformateur" }),
      calcul("Un écouteur de 32 Ω est branché derrière un transformateur de rapport 20. Quelle impédance voit le détecteur ?", 12800, "Ω",
        "n² × impédance branchée.",
        ["20 × 20 = 400.", "400 × 32 = **12,8 kΩ**."]),
      notion("Troisième solution : l'amplificateur", [
        "Ta radio a une alimentation : elle peut se permettre un **amplificateur**, qui redonne de la force au son.",
        "Le son quitte le détecteur par un condensateur de **liaison**, qui retire le continu laissé par la diode. Il traverse le potentiomètre de **volume**, puis l'amplificateur, qui a une grande résistance d'entrée.",
        "L'intérieur de l'amplificateur est le sujet du niveau 2.",
      ]),
      qcm("Pourquoi un condensateur de liaison entre le détecteur et le volume ?", [
        "Pour accorder la station",
        "Pour retirer le continu : l'enveloppe détectée est toujours positive",
        "Pour redresser le signal",
        "Pour augmenter le volume",
      ], 1, "Le détecteur rend le son posé sur une tension continue. La liaison ne laisse passer que les variations : le son."),
      radio("Module « Écoute »", [
        "Liaison, volume, amplificateur, haut-parleur : le son de Radio Labo remplit l'atelier.",
      ]),
      fin("La radio fonctionne, tant qu'on ne s'en approche pas trop.",
        "Un détecteur fournit très peu : un écouteur de 32 Ω branché directement l'étouffe.",
        "Solutions : écouteur **à haute impédance**, **transformateur** (impédance vue = n² × impédance branchée), ou **amplificateur**.",
        "Vers l'amplificateur : condensateur de liaison, puis volume.",
      ),
    ],
  },
  {
    ref: "9F",
    section: 9,
    title: "La main qui dérègle la radio",
    minutes: 8,
    goal: "Comprendre pourquoi une main, un outil ou un couvercle déplacent la station, et savoir s'en protéger.",
    ecrans: [
      rappel([
        "Deux conducteurs séparés par un isolant forment un **condensateur** (leçon 5A).",
        "La résonance dépend de L × C : plus de capacité, fréquence plus basse (leçon 8G).",
      ]),
      radio("La station qui s'enfuit", [
        "Ta radio est réglée sur Radio Labo. Tu approches la main pour monter le volume, et une autre station prend sa place.",
        "Tu retires la main : Radio Labo revient.",
      ]),
      notion("Ton corps est une armature", [
        "Ton corps est conducteur. Ta main, près du circuit d'accord, forme avec lui un petit condensateur : l'air est l'isolant.",
        "Ce condensateur de quelques dizaines de picofarads vient **s'ajouter** au condensateur variable. La résonance descend.",
        "Tout ce qui s'approche du circuit d'accord en fait partie : un doigt, un tournevis, une plaque de métal.",
      ]),
      notion("Chiffrer le glissement", [
        "La fréquence varie comme l'inverse de la racine carrée de la capacité.",
        "**Nouvelle fréquence = ancienne × √(ancienne capacité / nouvelle capacité)**.",
      ], { formule: "f nouvelle = f ancienne × √(C ancienne / C nouvelle)" }),
      exemple("Un tournevis près du circuit", "Accord sur 1 MHz avec 106 pF. Un tournevis ajoute 10 pF.", [
        "Nouvelle capacité : 106 + 10 = 116 pF.",
        "106 / 116 ≈ 0,914 ; racine carrée ≈ 0,956.",
        "Nouvelle fréquence : 1 MHz × 0,956 ≈ **956 kHz**. La radio a glissé de 44 kHz, soit cinq stations.",
      ]),
      calcul("Accord sur 1 MHz avec 106 pF. Ta main ajoute 25 pF. Nouvelle fréquence d'accord ?", 1e6 * Math.sqrt(106 / 131), "Hz",
        "f nouvelle = f ancienne × √(C ancienne / C nouvelle).",
        ["Nouvelle capacité : 131 pF. 106 / 131 ≈ 0,809.", "Racine carrée ≈ 0,90.", "1 MHz × 0,90 ≈ **900 kHz** : tu tombes sur Radio Ondine."], { tol: 0.02 }),
      labo("Pose la main sur le poste", "poste", "Accorde sur Radio Labo, puis **pose la main** près du condensateur variable. Quelle station entends-tu ?", {
        but: "main",
        texte: ["Regarde le pic glisser vers la gauche.", "Essaie aussi le couvercle métallique."],
      }),
      notion("Les parades", [
        "On **éloigne** le circuit d'accord de la façade, et l'on commande le condensateur par un axe relié à la masse, avec un bouton en plastique.",
        "On entoure le circuit d'une boîte métallique reliée à la masse : un **blindage**. La main ne « voit » plus que la boîte, et sa capacité ne change plus rien.",
      ]),
      piege("Régler boîtier ouvert", [
        "Le couvercle métallique de la radio, une fois fermé, se retrouve tout près de la self : il ajoute lui aussi quelques picofarads.",
        "Un cadran gradué couvercle ouvert sera donc faux une fois la radio refermée. On fait le réglage final **couvercle en place**, avec un tournevis isolant passé par un trou.",
      ]),
      qcm("Le cadran de ta radio est juste boîtier ouvert, et faux boîtier fermé. Pourquoi ?", [
        "La pile faiblit quand on ferme",
        "Le couvercle métallique ajoute de la capacité au circuit d'accord",
        "La diode chauffe",
        "L'antenne est débranchée",
      ], 1, "Le couvercle s'approche du circuit d'accord et forme un petit condensateur avec lui."),
      radio("Une radio stable", [
        "Circuit d'accord au fond du boîtier, axe à la masse, réglage final couvercle fermé : Radio Labo ne bouge plus quand tu approches la main.",
      ]),
      fin("Tous les modules sont en place. Il reste à suivre le signal d'un bout à l'autre.",
        "Une main, un outil, un couvercle ajoutent de la **capacité** au circuit d'accord : la station glisse vers le bas.",
        "**f nouvelle = f ancienne × √(C ancienne / C nouvelle)**.",
        "Parades : éloigner, relier l'axe à la masse, **blinder**, régler couvercle fermé.",
      ),
    ],
  },
  {
    ref: "9G",
    section: 9,
    title: "Projet : la radio de bout en bout",
    minutes: 9,
    goal: "Suivre le signal de l'antenne au haut-parleur, et savoir ce que fait chaque module de la radio.",
    ecrans: [
      rappel([
        "Circuit d'accord (8I), détecteur (6K), filtre passe-bas (8C), liaison et volume (9E), alimentation (section 6).",
        "Une porteuse modulée transporte le son dans son enveloppe (leçon 9B).",
      ]),
      radio("Le grand assemblage", [
        "Tous les modules sont câblés. Avant de fermer le boîtier, on suit le signal étage par étage, comme le fera plus tard un dépanneur.",
      ], { schema: "am-recepteur" }),
      notion("Étage 1 : l'antenne et l'accord", [
        "**L'antenne** capte toutes les stations à la fois : des dizaines de porteuses modulées, de quelques millivolts chacune.",
        "**Le circuit d'accord** (self de 240 µH et condensateur variable) n'en laisse qu'une : celle dont la porteuse tombe sur sa résonance.",
        "À sa sortie : une seule porteuse modulée, par exemple 1 MHz.",
      ]),
      notion("Étage 2 : le détecteur et le filtre", [
        "**La diode** ne garde que les alternances positives. **Le condensateur et la résistance** du détecteur suivent l'enveloppe.",
        "**Le filtre passe-bas** efface ce qui reste de la porteuse et les sifflements au-dessus de 5 kHz.",
        "À sa sortie : le son, posé sur une tension continue.",
      ]),
      notion("Étage 3 : la liaison, le volume et l'amplificateur", [
        "**Le condensateur de liaison** retire le continu. **Le potentiomètre de volume**, monté en pont diviseur, en prélève une part réglable.",
        "**L'amplificateur** lui redonne de la force et l'envoie au haut-parleur.",
        "**L'alimentation** (transformateur, pont de diodes, réservoir, régulateur) fournit le 9 V propre à l'ensemble.",
      ]),
      exemple("Suivre les ordres de grandeur", "Radio Labo arrive avec 0,5 V de crête sur le circuit d'accord, modulée à 50 %.", [
        "Les crêtes de la porteuse varient entre 0,5 × 0,5 = 0,25 V et 0,5 × 1,5 = 0,75 V.",
        "La diode au germanium retire son seuil de 0,2 V : l'enveloppe détectée va de 0,05 V à 0,55 V.",
        "Le son a donc 0,5 V de crête à crête. Le volume à mi-course en garde la moitié : **0,25 V** vers l'amplificateur.",
      ]),
      calcul("Porteuse de 0,8 V de crête modulée à 50 %. Entre la crête la plus basse et la plus haute, quel est l'écart ?", 0.8, "V",
        "Calcule les deux crêtes, puis leur différence.",
        ["Haute : 0,8 × 1,5 = 1,2 V. Basse : 0,8 × 0,5 = 0,4 V.", "Écart : 1,2 − 0,4 = **0,8 V**."]),
      qcm("On entend deux stations à la fois. Quel étage est en cause ?", [
        "Le détecteur",
        "Le circuit d'accord : son pic est trop large",
        "Le condensateur de liaison",
        "L'alimentation",
      ], 1, "Séparer les stations est le travail du circuit d'accord. Tout ce qui suit traite ce qu'il a laissé passer."),
      qcm("Le son est là, mais accompagné d'un sifflement aigu. Quel étage vérifier d'abord ?", [
        "L'antenne",
        "Le filtre passe-bas derrière le détecteur",
        "Le transformateur d'alimentation",
        "Le potentiomètre de volume",
      ], 1, "Le passe-bas doit effacer ce qui dépasse 5 kHz. S'il manque ou coupe trop haut, le sifflement passe."),
      qcm("Le son est fort mais accompagné d'un ronflement grave à 100 Hz. D'où vient-il ?", [
        "Du circuit d'accord",
        "De l'alimentation : l'ondulation du condensateur réservoir",
        "De la diode de détection",
        "De l'antenne",
      ], 1, "Après un pont de diodes, l'ondulation est à 100 Hz. Un réservoir trop petit ou un régulateur en défaut la laisse passer."),
      radio("Ta radio reçoit !", [
        "Antenne, accord, détecteur, filtre, liaison, volume, amplificateur, alimentation : la chaîne est complète et Radio Labo se fait entendre.",
        "Il reste le contrôle final et le dépannage : c'est la section 10.",
      ]),
      fin("La section 10 t'apprend à mesurer et à dépanner cette radio comme au club.",
        "Antenne et accord : **une** porteuse modulée parmi toutes.",
        "Détecteur et passe-bas : l'**enveloppe**, donc le son.",
        "Liaison, volume, amplificateur : le son, propre et fort, jusqu'au haut-parleur.",
      ),
    ],
  },
];
