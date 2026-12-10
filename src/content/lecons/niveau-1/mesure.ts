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
      notion("Transformer un galvanomètre", [
        "Un vieil instrument à cadre mobile dévie à fond pour un petit courant (par exemple **100 µA**) avec une résistance interne **r** (par exemple 1 kΩ). Toute la mesure se ramène à lui.",
        "**Voltmètre** : une résistance série qui fait passer 100 µA pour la tension pleine échelle. **Ampèremètre** : un shunt en parallèle qui dévie le reste du courant.",
      ]),
      exemple("Un galvanomètre de 100 µA et 1 kΩ", "Quel shunt pour en faire un ampèremètre 0–500 mA ? Quelle résistance série pour un voltmètre 0–5 V ?", [
        "À pleine échelle, le cadre a 100 µA × 1 kΩ = **0,1 V** à ses bornes.",
        "Ampèremètre : le shunt prend 500 mA − 0,1 mA ≈ 499,9 mA sous 0,1 V. Shunt = 0,1 / 0,4999 ≈ **0,2 Ω**.",
        "Voltmètre : 5 V pour 100 µA font 50 kΩ au total. Résistance série = 50 kΩ − 1 kΩ = **49 kΩ**.",
        "Ce voltmètre « fait » 50 kΩ sur son calibre 5 V, soit 10 kΩ par volt : il chargerait beaucoup un pont de 100 kΩ.",
      ]),
      piege("Ohmmètre hors tension", [
        "Un ohmmètre envoie son propre petit courant dans le composant. Toute autre tension présente fausse la mesure, voire abîme l'appareil.",
        "On coupe l'alimentation, on décharge les gros condensateurs, et on lève idéalement une patte du composant : sinon on mesure aussi ce qui est branché en parallèle.",
      ]),
      bilan(
        "**Voltmètre** en parallèle, résistance finie : il lit Eth·Rv/(Rth + Rv).",
        "**Ampèremètre** en série, petit shunt : il vole un peu de tension. Jamais en parallèle sur une source.",
        "Galvanomètre : **shunt** pour mesurer un courant, **résistance série** pour une tension.",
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
        "L'entrée d'un oscilloscope se modélise par **1 MΩ en parallèle avec quelques dizaines de pF**. Ajoute le câble de la sonde : on arrive facilement à **100 pF** au total.",
        "À 1 MHz, 100 pF ne présentent que 1,6 kΩ : brancher une sonde ×1 sur le circuit d'accord de ta radio, c'est comme lui ajouter un gros condensateur. La station saute.",
      ], { schema: "oscillo-ecran" }),
      calcul("Réactance de 100 pF à 1 MHz ?", 1 / (TAU * 1e6 * 100e-12), "Ω",
        "Xc = 1/(2πfC).",
        ["Xc = 1 / (6,28 × 10⁶ × 10⁻¹⁰) ≈ **1,59 kΩ**."], { tol: 0.02 }),
      notion("La sonde ×10", [
        "Une sonde ×10 place une résistance de **9 MΩ** dans sa pointe. Avec le 1 MΩ de l'oscilloscope, elle forme un diviseur par 10 : on perd un facteur 10 de sensibilité.",
        "En échange, le circuit voit **10 MΩ**… et surtout une capacité **beaucoup plus faible** : le petit condensateur de la pointe est **en série** avec la capacité de l'entrée.",
      ]),
      notion("La compensation", [
        "Pour que le diviseur par 10 soit le même à toutes les fréquences, il faut que les deux étages aient la **même constante de temps** : Rp·Cp = Rs·Cs, avec Rs·Cs ceux de l'entrée et du câble.",
        "Un petit condensateur **réglable** permet d'y arriver. On le règle sur le signal carré de calibration de l'oscilloscope : fronts arrondis, sous-compensé ; pointes, surcompensé ; carré net, c'est bon.",
      ]),
      calcul("Entrée et câble font 1 MΩ ∥ 100 pF ; la pointe a 9 MΩ. Quelle capacité Cp compense la sonde ?", 100e-12 / 9, "F",
        "Rp·Cp = Rs·Cs.",
        ["Cp = 1 MΩ × 100 pF / 9 MΩ.", "Cp ≈ **11,1 pF**."], { tol: 0.03 }),
      labo("Compense la sonde", "sonde", "Règle le condensateur de la pointe pour que le carré de 1 kHz soit **parfaitement net**.", { but: "compense" }),
      calcul("Vue du circuit mesuré, quelle capacité présente la sonde compensée (11,1 pF en série avec 100 pF) ?", 1 / (1 / 11.1e-12 + 1 / 100e-12), "F",
        "Deux condensateurs en série.",
        ["1/C = 1/11,1 + 1/100.", "C ≈ **10 pF** : dix fois moins qu'en ×1."], { tol: 0.03 }),
      piege("Le fil de masse de la sonde", [
        "La pince de masse de la sonde est un fil de 15 cm, donc une petite bobine. Sur des fronts rapides, elle fait « sonner » l'image : des oscillations qui n'existent pas dans le circuit.",
        "Pour les mesures rapides, on remplace la pince par le petit ressort de masse fourni avec la sonde, relié au plus près du point mesuré.",
      ]),
      bilan(
        "Entrée oscilloscope : **1 MΩ ∥ ~100 pF** avec le câble.",
        "Sonde ×10 : **10 MΩ** et environ **10 pF** vus du circuit, au prix d'un facteur 10.",
        "Compensation : **Rp·Cp = Rs·Cs**, réglée sur le carré de calibration.",
        "Masse **courte** pour les signaux rapides.",
      ),
    ],
  },
  {
    ref: "10C",
    section: 10,
    title: "Dépanner la radio : problèmes de synthèse",
    minutes: 16,
    goal: "Réinvestir tout le niveau sur des pannes et des conceptions de la radio : Norton, filtres audio, passe-bande, alimentation, détection.",
    ecrans: [
      notion("La méthode du club", [
        "**1. Observer** : qu'est-ce qui marche, qu'est-ce qui ne marche pas ? **2. Mesurer** les alimentations d'abord. **3. Suivre le signal** de module en module, de l'antenne au haut-parleur, jusqu'à l'étage où il disparaît.",
        "**4. Formuler une hypothèse** et la tester par une seule mesure. Changer trois composants au hasard n'est pas une méthode.",
      ]),
      qcm("La radio est muette. Le voyant de marche est éteint. Que mesures-tu en premier ?", [
        "La sortie du détecteur", "La tension de la pile, en charge", "La valeur du condensateur d'accord", "Le haut-parleur",
      ], 1, "Pas de voyant : on commence par l'alimentation, sous charge (une pile usée paraît bonne à vide)."),
      exemple("L'équivalent de Norton du pont de volume", "Un pont 4,7 kΩ / 4,7 kΩ sur 9 V alimente le préampli. Trouve son équivalent de Norton, puis la tension sur une charge de 4,7 kΩ.", [
        "Thévenin d'abord : Eth = 4,5 V, Rth = 4,7k ∥ 4,7k = 2,35 kΩ.",
        "Norton : In = Eth / Rth = 4,5 / 2 350 ≈ **1,91 mA**, en parallèle avec 2,35 kΩ.",
        "Avec la charge : 2,35 kΩ ∥ 4,7 kΩ ≈ 1,57 kΩ ; U = 1,91 mA × 1,57 kΩ ≈ **3 V**.",
        "Vérification directe : 4,7k ∥ 4,7k = 2,35k en bas, 9 × 2,35 / 7,05 = 3 V. Les deux méthodes concordent.",
      ]),
      calcul("Le ronflement du secteur (100 Hz après redressement) passe dans l'ampli. On veut un passe-haut qui coupe à 300 Hz avec R = 10 kΩ. Quelle capacité ?", 1 / (TAU * 300 * 10e3), "F",
        "C = 1 / (2π·fc·R).",
        ["C = 1 / (6,28 × 300 × 10⁴) ≈ **53 nF** : 47 nF en E12 (coupure ≈ 340 Hz)."], { tol: 0.03 }),
      calcul("Pour adoucir les aigus, un passe-bas à 4 kHz avec C = 4,7 nF. Quelle résistance ?", 1 / (TAU * 4000 * 4.7e-9), "Ω",
        "R = 1 / (2π·fc·C).",
        ["R ≈ **8,5 kΩ** : 8,2 kΩ en E12."], { tol: 0.03 }),
      exemple("Un passe-bande audio en deux étages", "On enchaîne les deux filtres précédents pour garder la voix entre 300 Hz et 4 kHz, sans que le second charge le premier.", [
        "Premier étage (passe-haut) : 47 nF en série, 10 kΩ à la masse.",
        "Le second (passe-bas) doit être **10 fois plus léger** : R2 ≈ 100 kΩ, et C2 = 1 / (2π × 4 000 × 10⁵) ≈ 400 pF, soit **390 pF**.",
        "On vérifie qu'à 1 kHz les deux étages laissent passer l'essentiel ; à 100 Hz et à 20 kHz, le signal est nettement atténué.",
        "La charge suivante (l'ampli) doit à son tour être ≥ 1 MΩ, ou il faudra un tampon : on comprend pourquoi les transistors arrivent au niveau 2.",
      ]),
      calcul("L'alimentation secteur donne 11,5 V crête, 50 mA, après un pont et un réservoir de 1 000 µF. Ondulation crête à crête ?", 0.05 / (100 * 1000e-6), "V",
        "ΔU ≈ I / (100 × C).",
        ["ΔU ≈ 0,05 / 0,1 = **0,5 V** : un régulateur 9 V (chute 2 V) tient encore, de justesse."]),
      qcm("Le son est étouffé, les aigus ont disparu, mais la station est bien reçue. Quel module suspectes-tu ?", [
        "L'accord", "Le RC du détecteur : constante de temps trop longue", "La pile", "L'interrupteur de marche",
      ], 1, "Station bien reçue = accord correct. Aigus perdus après détection : τ trop grand (C2 trop gros ou R1 trop grande)."),
      radio("Niveau 1 terminé : ta radio est prête", [
        "Tu sais désormais **pourquoi** chaque composant de ta radio a sa valeur, et comment trouver celui qui flanche.",
        "Bats le boss de la section, puis assemble la radio complète pour la certification. Le niveau 2 t'attend avec les transistors.",
      ], { schema: "radio-plan" }),
      bilan(
        "Méthode : **observer, alimentation d'abord, suivre le signal, une hypothèse à la fois**.",
        "Norton : **In = Eth/Rth** en parallèle avec Rth.",
        "Filtres audio de la radio : passe-haut contre le ronflement, passe-bas contre le sifflement, second étage 10 fois plus léger.",
      ),
    ],
  },
];
