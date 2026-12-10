/** Section 7 · Le correcteur de tonalité : filtres actifs du premier ordre, Sallen-Key, graves et aigus, filtre de voix. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const TONALITE_4: Lecon[] = [
  {
    ref: "4.7A",
    section: 7,
    title: "Des filtres qui ne se chargent pas",
    minutes: 10,
    goal: "Faire des filtres du premier ordre avec un AOP, pour que la charge suivante ne déplace plus la fréquence de coupure.",
    ecrans: [
      radio("La voix qui gronde", [
        "Près du micro, la voix de l'animateur **gronde** : trop de graves. Et le souffle du lecteur ajoute des aigus inutiles.",
        "Il faut des **filtres**, réglés et stables.",
      ]),
      notion("Le problème du RC seul", [
        "Un filtre RC passif voit sa coupure bouger quand on le charge, et deux RC en cascade se perturbent.",
        "Avec un AOP, on met le condensateur **dans la contre-réaction** : le filtre a une sortie à basse impédance, et sa coupure ne dépend plus de la suite.",
      ]),
      notion("Le passe-bas actif", [
        "Un inverseur dont la résistance de retour Rf est shuntée par un condensateur C : en basse fréquence, gain −Rf / R1 ; au-delà de **f = 1 / (2π Rf C)**, le condensateur court-circuite Rf et le gain baisse de 20 dB par décade.",
      ], { formule: "f = 1 / (2π Rf C)" }),
      calcul("Rf = 10 kΩ, on veut couper le souffle au-dessus de 10 kHz. Quelle C ?", 1 / (2 * Math.PI * 10000 * 10000), "F",
        "C = 1 / (2π Rf f).",
        ["1 / (6,28 × 10⁴ × 10⁴).", "C ≈ **1,6 nF** (1,5 nF normalisée)."], { tol: 0.03 }),
      calcul("Passe-haut : un condensateur en série avec R1 = 10 kΩ. Quelle C pour couper sous 100 Hz ?", 1 / (2 * Math.PI * 10000 * 100), "F",
        "Même formule avec R1.",
        ["1 / (6,28 × 10⁴ × 100).", "C ≈ **160 nF** (150 nF)."], { tol: 0.03 }),
      qcm("Un filtre actif du premier ordre descend de…", ["20 dB par décade", "40 dB par décade", "6 dB par décade", "Il ne descend pas"], 0,
        "Un seul condensateur, une seule pente : 20 dB par décade (6 dB par octave)."),
      bilan(
        "Le condensateur **dans la boucle** : filtre à sortie basse impédance.",
        "Coupure : **f = 1 / (2π R C)**.",
        "Premier ordre : **20 dB/décade**.",
      ),
    ],
  },
  {
    ref: "4.7B",
    section: 7,
    title: "Deux pôles : le Sallen-Key",
    minutes: 11,
    goal: "Réaliser un filtre du deuxième ordre avec un seul AOP, et choisir son facteur de qualité.",
    ecrans: [
      notion("Plus raide", [
        "Pour couper le ronflement (50 Hz) sans toucher la voix (dès 100 Hz), 20 dB par décade ne suffisent pas.",
        "Le **Sallen-Key** utilise deux résistances, deux condensateurs et un suiveur : pente de **40 dB par décade**.",
      ], { schema: "aop-sallen" }),
      notion("La forme de la courbe", [
        "Avec des résistances égales R, le choix des condensateurs fixe le facteur de qualité **Q**. Q = 0,707 donne la courbe la plus plate sans bosse : c'est le filtre de **Butterworth**.",
        "Plus de Q : une bosse avant la coupure. Moins : un coude plus mou.",
      ], { formule: "f = 1 / (2π R √(C1 C2))" }),
      calcul("Passe-bas Sallen-Key en suiveur, R = 10 kΩ, C1 = 22 nF, C2 = 11 nF. Fréquence de coupure ?", 1 / (2 * Math.PI * 10000 * Math.sqrt(22e-9 * 11e-9)), "Hz",
        "f = 1 / (2π R √(C1 C2)).",
        ["√(22 × 11) nF ≈ 15,6 nF.", "f ≈ **1 kHz**."], { tol: 0.03 }),
      exemple("Butterworth en suiveur", "Pour un Sallen-Key passe-bas en suiveur, avec R égales.", [
        "Q = ½ √(C1 / C2) : il faut **C1 = 2 C2** pour Q = 0,707.",
        "C1 est celui qui revient de la sortie, C2 celui qui va à la masse.",
        "Avec 22 nF et 11 nF (ou 10 nF), la réponse est plate jusqu'à la coupure.",
      ]),
      calcul("Une décade au-dessus de la coupure, combien un deuxième ordre a-t-il atténué ?", 40, "dB",
        "Deux pôles, 20 dB par décade chacun.",
        ["2 × 20.", "**40 dB** : le signal est divisé par 100."]),
      qcm("Un Sallen-Key avec C1 = C2 et R égales, en suiveur, donne…", ["Un coude plus mou que Butterworth (Q = 0,5)", "Une bosse", "Un filtre du premier ordre", "Un oscillateur"], 0,
        "Q = ½ √1 = 0,5, moins que 0,707."),
      bilan(
        "Sallen-Key : **deux pôles**, 40 dB/décade, un AOP.",
        "**Q = 0,707** : Butterworth, le plus plat.",
        "En suiveur, R égales : **C1 = 2 C2**.",
      ),
    ],
  },
  {
    ref: "4.7C",
    section: 7,
    title: "Le correcteur graves et aigus",
    minutes: 11,
    goal: "Comprendre comment deux potentiomètres dans la boucle d'un inverseur règlent séparément les graves et les aigus autour d'une réponse plate.",
    ecrans: [
      notion("Un réglage autour de zéro", [
        "Le correcteur du studio part d'une réponse **plate**, gain −1, et permet de remonter ou baisser les graves et les aigus de **±12 dB**.",
        "Les deux potentiomètres sont dans la boucle de l'inverseur : chacun déplace le rapport Rf / R1, mais seulement dans sa bande de fréquences.",
      ], { schema: "aop-baxandall" }),
      exemple("Comment les condensateurs trient", "Branche des graves : un potentiomètre shunté par des condensateurs de 22 nF ; branche des aigus : des condensateurs de 2,2 nF en série.", [
        "En graves, les 22 nF sont des circuits ouverts : le potentiomètre des graves fixe le gain ; les 2,2 nF bloquent la branche des aigus.",
        "En aigus, les 22 nF court-circuitent le potentiomètre des graves (sans effet) ; les 2,2 nF laissent passer : le potentiomètre des aigus agit.",
        "Au milieu (1 kHz), aucun ne domine : la voix reste à gain −1.",
      ]),
      labo("La voix au premier plan", "aop-tonalite", "Baisse les graves d'au moins 6 dB, monte les aigus d'au moins 3 dB, sans que la voix (1 kHz) bouge de plus de 2 dB.", { but: "voix" }),
      calcul("Graves à +12 dB. Par combien la tension des basses est-elle multipliée ?", 10 ** (12 / 20), "",
        "10 puissance (dB / 20).",
        ["10^0,6.", "≈ **4** : +12 dB, c'est la tension multipliée par 4."], { tol: 0.03 }),
      qcm("Les deux potentiomètres au milieu, la réponse est…", ["Plate, gain −1", "Un passe-bas", "Un passe-haut", "Nulle"], 0,
        "Chaque branche est symétrique au milieu de la course."),
      piege("Le potentiomètre logarithmique", [
        "Pour un réglage de tonalité, on prend des potentiomètres **linéaires**. Les potentiomètres logarithmiques sont pour le volume.",
        "Avec un log, tout le réglage serait tassé sur un bout de la course.",
      ]),
      bilan(
        "Correcteur : potentiomètres **dans la boucle** d'un inverseur.",
        "Les condensateurs **trient** les graves et les aigus.",
        "Au milieu : réponse plate ; **±12 dB** = ×4 ou ÷4.",
      ),
    ],
  },
  {
    ref: "4.7D",
    section: 7,
    title: "Le filtre de voix",
    minutes: 10,
    goal: "Assembler un passe-haut et un passe-bas pour ne garder que la bande utile de la voix, et choisir l'ordre des étages.",
    ecrans: [
      radio("Le canal du téléphone", [
        "La voix de l'auditeur au téléphone arrive avec du ronflement grave et du sifflement aigu. Le téléphone ne transmet de toute façon que **300 Hz à 3,4 kHz**.",
        "Le studio filtre cette bande pour la nettoyer.",
      ]),
      notion("Un passe-bande en deux étages", [
        "Un **passe-haut** à 300 Hz suivi d'un **passe-bas** à 3,4 kHz : ce qui reste, c'est la bande de la voix.",
        "Avec des AOP, chaque étage a une sortie basse impédance : on peut les enchaîner sans qu'ils se perturbent.",
      ]),
      calcul("Passe-haut du premier ordre, C = 100 nF. Quelle R pour 300 Hz ?", 1 / (2 * Math.PI * 300 * 100e-9), "Ω",
        "R = 1 / (2π f C).",
        ["1 / (6,28 × 300 × 10⁻⁷).", "R ≈ **5,3 kΩ** (5,6 kΩ normalisée)."], { tol: 0.03 }),
      calcul("Rapport entre les deux coupures, 3 400 / 300 ?", 3400 / 300, "",
        "Divise.",
        ["3 400 / 300.", "≈ **11** : un peu plus d'une décade de bande utile."], { tol: 0.03 }),
      exemple("Dans quel ordre ?", "Le ronflement arrive fort (1 V), la voix faible (50 mV).", [
        "Passe-haut **d'abord** : il retire le gros ronflement avant que l'étage suivant risque de saturer.",
        "Si l'on veut aussi du gain, on le met **après** le passe-haut, pour ne pas amplifier le ronflement.",
        "Règle générale : enlever le gros parasite au plus tôt.",
      ]),
      qcm("Un filtre de 300 Hz à 3,4 kHz est un…", ["Passe-bande", "Passe-bas", "Coupe-bande", "Passe-tout"], 0,
        "Il ne laisse passer qu'une bande."),
      bilan(
        "Passe-haut + passe-bas = **passe-bande**.",
        "Les étages à AOP s'enchaînent sans se gêner.",
        "Retirer le **gros parasite** en premier.",
      ),
    ],
  },
];
