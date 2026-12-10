/** Mesure : le multimètre (leçon 4K, section 4), puis section 10 · la sonde ×10 et le dépannage. */
import { type Lecon, bilan, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

const TAU = 2 * Math.PI;

export const MESURE: Lecon[] = [
  {
    ref: "4K",
    section: 4,
    title: "Le multimètre change ce qu'il mesure",
    minutes: 12,
    goal: "Comprendre ce qu'un voltmètre et un ampèremètre ajoutent au montage, estimer l'erreur, et fabriquer la jauge de pile de la radio.",
    ecrans: [
      rappel([
        "Le **voltmètre** se pose sur deux points, **en parallèle** (leçon 1C). L'**ampèremètre** s'insère dans la boucle, **en série** (leçon 1D).",
        "Un pont diviseur sur lequel on branche une **charge** voit sa tension baisser. Règle du dix : la charge doit valoir au moins dix fois les résistances du pont (leçon 2J).",
      ]),
      radio("Une mesure qui ne tombe pas juste", [
        "Sur le plan de la radio, un pont de deux résistances de 100 kΩ, alimenté en 10 V, doit donner **5 V** en son milieu.",
        "Avec le vieux contrôleur à aiguille du club, tu lis **3,3 V**. Avec le multimètre numérique, **4,98 V**.",
        "Le montage n'a pas changé entre les deux mesures. C'est l'appareil qui fait la différence.",
      ]),
      notion("Une image : le thermomètre dans le dé à coudre", [
        "Plonge un gros thermomètre froid dans un dé à coudre d'eau chaude : il refroidit l'eau, et affiche une température trop basse.",
        "Dans une baignoire, le même thermomètre ne change rien.",
        "Mesurer, c'est toujours prélever un peu de ce que l'on mesure. Tout va bien tant que le prélèvement est petit devant le reste.",
      ]),
      notion("Le multimètre", [
        "Le **multimètre** réunit trois appareils dans un boîtier : un voltmètre, un ampèremètre et un **ohmmètre**, qui mesure les résistances.",
        "Un bouton choisit la fonction et le **calibre**, c'est-à-dire la plus grande valeur que l'appareil peut afficher dans cette position.",
        "En alternatif, il affiche la **valeur efficace** (leçon 4E).",
      ]),
      notion("Le voltmètre est une résistance", [
        "Pour mesurer, un voltmètre laisse passer un tout petit courant. Vu du montage, il se comporte comme une résistance : sa **résistance d'entrée**.",
        "Un multimètre numérique : environ **10 MΩ**. Un contrôleur à aiguille : souvent **100 kΩ** ou moins.",
        "Posé sur une résistance du montage, le voltmètre se retrouve **en parallèle** avec elle. C'est exactement un pont diviseur chargé.",
      ], { schema: "voltmetre" }),
      exemple("L'erreur du contrôleur à aiguille", "Pont de deux résistances de 100 kΩ sur 10 V. Le contrôleur à aiguille (100 kΩ) mesure la résistance du bas.", [
        "Le contrôleur est en parallèle avec la résistance du bas : deux résistances égales de 100 kΩ en parallèle valent **50 kΩ** (leçon 2G).",
        "Le pont est devenu 100 kΩ en haut, 50 kΩ en bas.",
        "Tension au milieu : 10 × 50 / (100 + 50) = **3,33 V**.",
        "L'appareil ne ment pas : il y a vraiment 3,33 V quand il est branché. Mais sans lui, il y a 5 V.",
      ]),
      calcul("Même pont (deux fois 100 kΩ sur 10 V), mesuré par un appareil de 400 kΩ de résistance d'entrée. Que lit-il ?", 10 * 80 / 180, "V",
        "100 kΩ en parallèle avec 400 kΩ : produit divisé par somme. Puis le pont diviseur.",
        ["Bas du pont : 100 × 400 / (100 + 400) = 80 kΩ.", "Lecture : 10 × 80 / (100 + 80) ≈ **4,44 V** au lieu de 5 V."], { tol: 0.02 }),
      notion("La règle pour mesurer juste", [
        "Plus la résistance d'entrée du voltmètre est grande devant celles du montage, plus l'erreur est petite.",
        "Dix fois plus grande : quelques pour cent d'erreur. **Cent fois** plus grande : moins de 1 %.",
        "Avec ses 10 MΩ, le multimètre numérique mesure sans souci des montages de quelques dizaines de kilo-ohms. Au-delà, on se méfie.",
      ]),
      labo("Mesure 5 V à moins de 1 % près", "voltmetre", "Le pont est fait de deux **100 kΩ** sur 10 V. Choisis l'appareil qui lit le point milieu avec **moins de 1 %** d'erreur.", {
        but: "precis",
        texte: ["Essaie les trois appareils et regarde l'erreur.", "Change ensuite les résistances du pont : le même appareil devient bon ou mauvais."],
      }),
      notion("L'ampèremètre est une petite résistance", [
        "L'ampèremètre, lui, est traversé par tout le courant. Il doit gêner le moins possible : sa résistance est **petite**, quelques ohms.",
        "Petite, mais pas nulle. Insérée en série, elle s'ajoute aux résistances du montage et **réduit un peu le courant** que l'on voulait mesurer.",
        "L'effet se voit surtout dans les montages à basse tension et à petites résistances.",
      ], { schema: "amperemetre" }),
      exemple("L'erreur de l'ampèremètre", "Une LED rouge (seuil 1,8 V) et sa résistance de 100 Ω, sous 3 V. On insère un ampèremètre de 5 Ω.", [
        "Sans appareil : il reste 3 − 1,8 = 1,2 V sur la résistance. I = 1,2 / 100 = **12 mA**.",
        "Avec l'appareil : les mêmes 1,2 V se répartissent sur 100 + 5 = 105 Ω.",
        "I = 1,2 / 105 ≈ **11,4 mA**. L'ampèremètre affiche 5 % de moins que le vrai courant.",
      ]),
      calcul("Une résistance de 20 Ω est branchée sur 2 V. On insère un ampèremètre de 5 Ω. Quel courant affiche-t-il ?", 2 / 25, "A",
        "L'ampèremètre s'ajoute en série à la résistance.",
        ["Résistance totale : 20 + 5 = 25 Ω.", "I = 2 / 25 = 0,08 A = **80 mA**, au lieu de 100 mA sans appareil."], { tol: 0.02 }),
      piege("Jamais un ampèremètre en parallèle", [
        "Un ampèremètre posé directement sur les bornes d'une pile, comme un voltmètre, est un fil de quelques ohms entre le + et le − : un **court-circuit**.",
        "Au mieux, son fusible interne saute. Avant chaque mesure, on vérifie la position du bouton **et** celle des cordons.",
      ]),
      radio("La jauge de pile de la façade", [
        "Le club a récupéré un petit **indicateur à aiguille** pour la façade : son aiguille va en bout de course pour **200 µA**, et il a une résistance de **500 Ω**.",
        "Seul, il ne supporte que 0,1 V. Avec une résistance en série bien choisie, il devient un voltmètre : la **jauge de pile** de la radio.",
      ]),
      exemple("Transformer l'indicateur en voltmètre", "On veut l'aiguille en bout de course pour 10 V. Quelle résistance mettre en série ?", [
        "En bout de course, **200 µA** traversent l'ensemble, sous **10 V**.",
        "Loi d'Ohm : résistance totale = 10 / 0,0002 = **50 kΩ**.",
        "L'indicateur en fait déjà 500 Ω. Il manque 50 000 − 500 = **49,5 kΩ**.",
        "Sous 9 V, l'aiguille s'arrêtera aux neuf dixièmes du cadran : pile neuve.",
      ]),
      calcul("Même indicateur (200 µA, 500 Ω). Quelle résistance en série pour que l'aiguille soit en bout de course à 15 V ?", 15 / 200e-6 - 500, "Ω",
        "Résistance totale = tension / courant, puis retire les 500 Ω de l'indicateur.",
        ["Total : 15 / 0,0002 = 75 kΩ.", "Série : 75 000 − 500 = **74,5 kΩ**."], { tol: 0.03 }),
      qcm("Branchée en permanence, que coûte la jauge (50 kΩ au total) à la pile de 9 V ?", [
        "Environ 180 µA, négligeable devant les 25 mA de la radio",
        "25 mA, autant que la radio",
        "Rien du tout",
        "Environ 2 A",
      ], 0, "9 V / 50 kΩ = 180 µA : moins de 1 % de ce que consomme la radio."),
      piege("L'ohmmètre, toujours hors tension", [
        "Pour mesurer une résistance, l'ohmmètre y envoie son propre petit courant. Toute autre tension présente fausse la mesure et peut abîmer l'appareil.",
        "On coupe donc l'alimentation avant de mesurer. Et l'on débranche une patte de la résistance : sinon on mesure aussi tout ce qui est en parallèle avec elle.",
      ]),
      radio("Module « Jauge de pile »", [
        "La façade reçoit sa jauge : l'indicateur à aiguille et sa résistance de 49,5 kΩ, branchés derrière l'interrupteur de marche.",
        "Tu sais désormais regarder un signal, le mesurer, et te méfier de l'appareil qui mesure.",
      ]),
      fin("La section 5 présente une pièce nouvelle, qui garde la tension en mémoire et réagit différemment selon la fréquence.",
        "**Voltmètre** : en parallèle, grande résistance d'entrée (10 MΩ en numérique). Il charge le montage comme un pont chargé.",
        "Pour moins de 1 % d'erreur : résistance d'entrée **cent fois** plus grande que celles du montage.",
        "**Ampèremètre** : en série, petite résistance qui réduit un peu le courant. Jamais en parallèle sur une source.",
        "Une résistance en série transforme un indicateur à aiguille en voltmètre. **Ohmmètre** : toujours hors tension.",
      ),
    ],
  },
  {
    ref: "10A",
    section: 10,
    title: "La sonde ×10 et l'oscilloscope",
    minutes: 12,
    goal: "Comprendre ce que l'oscilloscope ajoute au circuit, pourquoi la sonde ×10 réduit cette charge, et comment la compenser.",
    ecrans: [
      notion("L'entrée de l'oscilloscope", [
        "L'entrée d'un oscilloscope se modélise par **1 MΩ en parallèle avec quelques dizaines de pF**. Le modèle du club annonce **15 pF** ; son câble en ajoute **65 pF** : **80 pF** au total.",
        "À 1 MHz, 80 pF ne présentent que 2 kΩ : brancher une sonde ×1 sur le circuit d'accord de ta radio, c'est comme lui ajouter un gros condensateur. La station saute.",
      ], { schema: "oscillo-ecran" }),
      calcul("Réactance de 80 pF à 1 MHz ?", 1 / (TAU * 1e6 * 80e-12), "Ω",
        "Xc = 1/(2πfC).",
        ["Xc = 1 / (6,28 × 10⁶ × 8 × 10⁻¹¹) ≈ **1,99 kΩ**."], { tol: 0.02 }),
      notion("La sonde ×10", [
        "Une sonde ×10 place une résistance de **9 MΩ** dans sa pointe. Avec le 1 MΩ de l'oscilloscope, elle forme un diviseur par 10 : on perd un facteur 10 de sensibilité.",
        "En échange, le circuit voit **10 MΩ**… et surtout une capacité **beaucoup plus faible** : le petit condensateur de la pointe est **en série** avec la capacité de l'entrée.",
      ]),
      notion("La compensation", [
        "Pour que le diviseur par 10 soit le même à toutes les fréquences, il faut que les deux étages aient la **même constante de temps** : Rp·Cp = Rs·Cs, avec Rs·Cs ceux de l'entrée et du câble.",
        "Un petit condensateur **réglable** permet d'y arriver. On le règle sur le signal carré de calibration de l'oscilloscope : fronts arrondis, sous-compensé ; pointes, surcompensé ; carré net, c'est bon.",
      ]),
      calcul("Entrée et câble font 1 MΩ ∥ 80 pF ; la pointe a 9 MΩ. Quelle capacité Cp compense la sonde ?", 80e-12 / 9, "F",
        "Rp·Cp = Rs·Cs.",
        ["Cp = 1 MΩ × 80 pF / 9 MΩ.", "Cp ≈ **8,9 pF**."], { tol: 0.03 }),
      labo("Compense la sonde", "sonde", "Règle le condensateur de la pointe pour que le carré de 1 kHz soit **parfaitement net**.", { but: "compense" }),
      calcul("Vue du circuit mesuré, quelle capacité présente la sonde compensée (8,9 pF en série avec 80 pF) ?", 1 / (1 / 8.9e-12 + 1 / 80e-12), "F",
        "Deux condensateurs en série.",
        ["1/C = 1/8,9 + 1/80.", "C ≈ **8 pF** : dix fois moins qu'en ×1."], { tol: 0.03 }),
      piege("Le fil de masse de la sonde", [
        "La pince de masse de la sonde est un fil de 15 cm, donc une petite bobine. Sur des fronts rapides, elle fait « sonner » l'image : des oscillations qui n'existent pas dans le circuit.",
        "Pour les mesures rapides, on remplace la pince par le petit ressort de masse fourni avec la sonde, relié au plus près du point mesuré.",
      ]),
      bilan(
        "Entrée oscilloscope : **1 MΩ ∥ ~80 pF** avec le câble.",
        "Sonde ×10 : **10 MΩ** et environ **8 pF** vus du circuit, au prix d'un facteur 10.",
        "Compensation : **Rp·Cp = Rs·Cs**, réglée sur le carré de calibration.",
        "Masse **courte** pour les signaux rapides.",
      ),
    ],
  },
  {
    ref: "10B",
    section: 10,
    title: "Dépanner la radio : cas d'atelier",
    minutes: 16,
    goal: "Réinvestir tout le niveau sur de vraies pannes de la radio : alimentation, préampli, filtrage, accord et détection, une mesure à la fois.",
    ecrans: [
      notion("La méthode du club", [
        "**1. Observer** : qu'est-ce qui marche, qu'est-ce qui ne marche pas ? **2. Mesurer** les alimentations d'abord. **3. Suivre le signal** de module en module, de l'antenne au haut-parleur, jusqu'à l'étage où il disparaît.",
        "**4. Formuler une hypothèse** et la tester par une seule mesure. Changer trois composants au hasard n'est pas une méthode.",
      ]),
      qcm("La radio est muette. Le voyant de marche est éteint. Que mesures-tu en premier ?", [
        "La sortie du détecteur", "La tension de la pile, en charge", "La valeur du condensateur d'accord", "Le haut-parleur",
      ], 1, "Pas de voyant : on commence par l'alimentation, sous charge (une pile usée paraît bonne à vide)."),
      exemple("Cas 1 : le préampli muet", "Pile neuve, voyant allumé, mais aucun son. Le point milieu du pont de polarisation du préampli (6,8 kΩ en haut, 3,3 kΩ en bas, sur 9 V) devrait être à 2,94 V. Le multimètre lit 9 V.", [
        "9 V au point milieu : rien ne « descend » dans la résistance du haut, donc **aucun courant** ne traverse le pont.",
        "Deux suspects : la résistance du bas **coupée** (ou mal soudée), ou le condensateur de découplage… qui ne peut pas expliquer 9 V à lui seul.",
        "Mesure de contrôle : hors tension, l'ohmmètre sur la 3,3 kΩ, une patte levée. Il affiche « OL » : la résistance est coupée. On la remplace.",
      ]),
      calcul("Cas 2 : sur secteur, la radio ronfle. À l'oscilloscope, le réservoir montre 2 V d'ondulation crête à crête pour 50 mA, en pont sur le 50 Hz. Quelle capacité reste-t-il vraiment ?", 0.05 / (100 * 2), "F",
        "ΔU ≈ I / (100 × C), donc C ≈ I / (100 × ΔU).",
        ["C ≈ 0,05 / (100 × 2) = **250 µF**.", "Le condensateur est marqué 2 200 µF : il a perdu l'essentiel de sa capacité (un électrolytique asséché). On le remplace, et l'ondulation retombe vers 0,2 V."], { tol: 0.03 }),
      calcul("Cas 3 : le cadran est décalé. Le bouton pointe sur 1 000 kHz, mais on reçoit la station de 1 100 kHz. Avec 240 µH, quelle capacité totale a vraiment le circuit d'accord ?", 1 / ((TAU * 1.1e6) ** 2 * 240e-6), "F",
        "C = 1 / ((2πf)² × L), avec la fréquence réellement reçue.",
        ["(2π × 1,1 × 10⁶)² ≈ 4,78 × 10¹³.", "C ≈ 1 / (4,78 × 10¹³ × 240 × 10⁻⁶) ≈ **87 pF**, au lieu des 106 pF prévus : il manque environ 19 pF. Un ajustable de quelques dizaines de pF en parallèle remet le cadran juste."], { tol: 0.03 }),
      exemple("Cas 4 : le voyant qui faiblit", "Sur pile, le voyant de marche baisse d'intensité à chaque coup de basse, alors que la pile est neuve.", [
        "Pile neuve : sa résistance interne est faible. On mesure donc la tension **au rail de la radio**, pas aux bornes de la pile : elle plonge de 1,5 V sur les basses.",
        "La chute vient d'ailleurs : un **contact** de coupleur de pile oxydé, qui ajoute quelques ohms en série. Avec 200 mA de pointe, 5 Ω font 1 V.",
        "On nettoie ou on change le coupleur : la mesure au rail ne bouge plus que de quelques centièmes de volt.",
      ]),
      qcm("Cas 5 : le son est étouffé, les aigus ont disparu, mais la station est bien reçue. Quel module suspectes-tu ?", [
        "L'accord", "Le RC du détecteur : constante de temps trop longue", "La pile", "L'interrupteur de marche",
      ], 1, "Station bien reçue = accord correct. Aigus perdus après détection : τ trop grand (Cd trop gros ou Rd trop grande)."),
      radio("Niveau 1 terminé : ta radio est prête", [
        "Tu sais désormais **pourquoi** chaque composant de ta radio a sa valeur, et comment trouver celui qui flanche.",
        "Bats le boss de la section, puis assemble la radio complète pour la certification. Le niveau 2 t'attend avec les transistors.",
      ], { schema: "radio-plan" }),
      bilan(
        "Méthode : **observer, alimentation d'abord, suivre le signal, une hypothèse à la fois**.",
        "Une tension anormale **localise** la panne : 9 V au point milieu = aucun courant dans le pont.",
        "Une mesure **chiffre** le défaut : ondulation → capacité réelle ; fréquence reçue → capacité d'accord réelle.",
        "Mesure **au plus près** du circuit : contacts et connecteurs font aussi partie du montage.",
      ),
    ],
  },
];
