/** Section 10 · Mesurer et dépanner : les appareils qui perturbent, la sonde ×10, et la révision par la panne. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

const TAU = 2 * Math.PI;

export const MESURE: Lecon[] = [
  {
    ref: "10A",
    section: 10,
    title: "Le multimètre change ce qu'il mesure",
    minutes: 13,
    goal: "Savoir ce qu'un voltmètre et un ampèremètre ajoutent au circuit, estimer l'erreur qu'ils causent, et choisir le bon appareil.",
    ecrans: [
      notion("Le voltmètre est une résistance", [
        "Un voltmètre se branche **en parallèle**. Il n'est pas infini : un multimètre numérique présente typiquement **10 MΩ** ; un vieux contrôleur à aiguille, quelques dizaines de kΩ par volt de calibre.",
        "Branché sur un point à forte impédance, il forme avec le circuit un **pont diviseur** et lit **moins** que la vraie tension.",
        "Avec Thévenin, l'erreur se calcule en une ligne : le voltmètre lit Eth × Rv / (Rth + Rv).",
      ], { schema: "voltmetre" }),
      calcul("Un pont 470 kΩ / 470 kΩ sur 9 V. Un multimètre de 10 MΩ mesure le milieu. Que lit-il ?", 4.5 * 10e6 / (10e6 + 235e3), "V",
        "Thévenin du pont : 4,5 V et 235 kΩ.",
        ["Lecture = 4,5 × 10 / (10 + 0,235).", "≈ **4,40 V** au lieu de 4,5 V : 2,3 % d'erreur."], { tol: 0.01 }),
      labo("Mesure 5 V à moins de 1 % près", "voltmetre", "Le pont est fait de deux **100 kΩ** sur 10 V. Choisis l'appareil qui lit le point milieu avec **moins de 1 %** d'erreur.", { but: "precis" }),
      notion("L'ampèremètre est une petite résistance", [
        "Un ampèremètre se branche **en série**. Il mesure la chute de tension sur un petit **shunt** interne : il « vole » donc un peu de tension au circuit.",
        "Sur un calibre de 200 mA, le shunt fait souvent autour de **1 Ω** ; sur un calibre µA, plusieurs centaines d'ohms. Dans un circuit sous 3 V, ça compte.",
        "Erreur fatale : brancher un ampèremètre **en parallèle** sur une source. C'est un quasi court-circuit ; le fusible interne saute, au mieux.",
      ], { schema: "amperemetre" }),
      calcul("Une LED et sa résistance de 100 Ω sous 3 V tirent normalement 10 mA. On insère un ampèremètre de 5 Ω. Que lit-il, environ ?", 1 / 105, "A",
        "La LED garde environ 2 V : la résistance et l'ampèremètre se partagent le reste.",
        ["Reste 3 − 2 = 1 V pour 100 + 5 Ω.", "I ≈ 1 / 105 ≈ **9,5 mA** : 5 % de moins que sans appareil."], { tol: 0.03 }),
      radio("La jauge de pile de la façade", [
        "Le club a récupéré un petit **indicateur à aiguille** pour la façade de la radio : il dévie à fond pour **200 µA**, et son cadre a une résistance de **500 Ω**.",
        "On veut en faire une **jauge de pile** : aiguille en bout de course pour 10 V, de quoi lire la pile de 9 V au premier coup d'œil.",
      ]),
      calcul("Quelle résistance mettre en série avec l'indicateur pour qu'il dévie à fond sous 10 V ?", 10 / 200e-6 - 500, "Ω",
        "À pleine échelle, 200 µA traversent l'ensemble : la résistance totale vaut 10 V / 200 µA.",
        ["Total : 10 / 0,0002 = 50 kΩ.", "Série : 50 kΩ − 500 Ω = **49,5 kΩ** (47 kΩ + 2,7 kΩ, par exemple)."], { tol: 0.03 }),
      qcm("Branchée en permanence, combien la jauge coûte-t-elle à la pile de 9 V ?", ["Environ 180 µA, négligeable devant les 25 mA de la radio", "25 mA, autant que la radio", "Rien du tout", "Environ 2 mA"], 0,
        "9 V / 50 kΩ = 180 µA : moins de 1 % de la consommation de la radio. On peut quand même la brancher derrière l'interrupteur de marche."),
      piege("Ohmmètre hors tension", [
        "Un ohmmètre envoie son propre petit courant dans le composant. Toute autre tension présente fausse la mesure, voire abîme l'appareil.",
        "On coupe l'alimentation, on décharge les gros condensateurs, et on lève idéalement une patte du composant : sinon on mesure aussi ce qui est branché en parallèle.",
      ]),
      bilan(
        "**Voltmètre** en parallèle, résistance finie : il lit Eth·Rv/(Rth + Rv).",
        "**Ampèremètre** en série, petit shunt : il vole un peu de tension. Jamais en parallèle sur une source.",
        "Indicateur à aiguille : une **résistance série** en fait un voltmètre (jauge de pile : 49,5 kΩ pour 10 V).",
        "Ohmmètre : **hors tension**, composant isolé si possible.",
      ),
    ],
  },
  {
    ref: "10B",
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
    ref: "10C",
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
