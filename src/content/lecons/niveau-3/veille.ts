/** Section 8 · Le bouton marche/veille : la logique CMOS. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const VEILLE_3: Lecon[] = [
  {
    ref: "3.8A",
    section: 8,
    title: "L'inverseur CMOS",
    minutes: 10,
    goal: "Comprendre la paire P-N de l'inverseur CMOS et pourquoi elle ne consomme rien au repos.",
    ecrans: [
      notion("Deux MOSFET complémentaires", [
        "Un **P** relie la sortie au +, un **N** la relie à la masse. Leurs grilles sont reliées ensemble : c'est l'entrée.",
        "Entrée basse : le P conduit, le N est bloqué, **sortie haute**. Entrée haute : l'inverse, **sortie basse**. C'est une porte NON.",
      ], { schema: "fet-cmos" }),
      notion("Zéro courant au repos", [
        "Dans les deux états stables, **l'un des deux MOSFET est bloqué** : aucun chemin entre le + et la masse. Et les grilles ne prennent rien.",
        "Une porte CMOS au repos consomme donc quelques **nanoampères** de fuite. C'est ce qui a permis les montres, les calculatrices… et la veille de la radio nomade.",
      ]),
      labo("L'inverseur", "cmos", "Fais monter lentement l'entrée de 0 au +. Regarde quel MOSFET conduit, la sortie, et le courant qui traverse la paire.", { but: "pointe", texte: ["Trouve la tension d'entrée où le courant traversant est le plus fort."] }),
      qcm("Où l'inverseur consomme-t-il le plus ?", ["Pendant la transition, quand les deux MOSFET conduisent un peu", "Entrée à 0", "Entrée au +", "Il consomme autant partout"], 0,
        "Vers la moitié de l'alimentation, les deux sont entrouverts : un courant traverse la paire."),
      qcm("Une sortie CMOS haute qui alimente une LED : d'où vient le courant ?", ["Du + à travers le P", "De la masse à travers le N", "De l'entrée", "De la grille"], 0,
        "Sortie haute : c'est le P qui la relie au +."),
      piege("Une entrée en l'air", [
        "Une entrée CMOS non reliée flotte vers le milieu : les deux MOSFET restent entrouverts, la porte **consomme** et sa sortie hésite.",
        "Toute entrée inutilisée se relie au + ou à la masse.",
      ]),
      bilan(
        "Inverseur CMOS = **P vers le +**, **N vers la masse**, grilles communes.",
        "Au repos, l'un des deux est bloqué : **consommation quasi nulle**.",
        "Le courant passe pendant les **transitions** ; jamais d'entrée en l'air.",
      ),
    ],
  },
  {
    ref: "3.8B",
    section: 8,
    title: "Des portes en série et en parallèle",
    minutes: 9,
    goal: "Construire les portes NON-ET et NON-OU avec quatre MOSFET, et lire leur table de vérité.",
    ecrans: [
      notion("La règle", [
        "Pour la porte NON-ET : deux **N en série** vers la masse (la sortie ne descend que si A **et** B conduisent), deux **P en parallèle** vers le + (un seul suffit pour la remonter).",
        "Pour la porte NON-OU : c'est l'inverse, N en parallèle et P en série.",
      ], { schema: "cmos-nand" }),
      qcm("Porte NON-ET, A = 1 et B = 0. Sortie ?", ["1", "0", "Indéfinie", "Elle oscille"], 0,
        "Le N de B est bloqué : la chaîne vers la masse est coupée. Le P de B conduit et tire la sortie au +."),
      qcm("Porte NON-ET, A = 1 et B = 1. Sortie ?", ["0", "1", "La moitié de VDD", "Elle consomme sans arrêt"], 0,
        "Les deux N conduisent, les deux P sont bloqués : sortie à la masse."),
      qcm("Pour une porte NON-OU à quatre MOSFET, les deux P sont…", ["En série", "En parallèle", "Absents", "Remplacés par une résistance"], 0,
        "La sortie ne doit monter que si A et B sont à 0 : il faut que les deux P conduisent, donc en série."),
      exemple("Une porte NON avec une NON-ET", "Il manque un inverseur sur la carte, mais il reste une porte NON-ET libre.", [
        "On relie ses deux entrées ensemble : A = B.",
        "A = B = 0 → sortie 1 ; A = B = 1 → sortie 0.",
        "C'est un **inverseur** : avec des NON-ET, on peut construire n'importe quelle fonction logique.",
      ]),
      bilan(
        "NON-ET : **N en série, P en parallèle**.",
        "NON-OU : **N en parallèle, P en série**.",
        "Une NON-ET entrées reliées = un **inverseur**.",
      ),
    ],
  },
  {
    ref: "3.8C",
    section: 8,
    title: "Ce que consomme la logique",
    minutes: 9,
    goal: "Calculer la consommation dynamique d'une logique CMOS et l'autonomie de la radio en veille.",
    ecrans: [
      notion("Charger des condensateurs", [
        "Chaque sortie CMOS charge les grilles et les pistes qui la suivent : une capacité C. À chaque basculement, elle la charge ou la décharge.",
        "La puissance moyenne vaut **C × V² × f** : elle croît avec la fréquence et avec le carré de la tension.",
      ], { formule: "P = C × V² × f" }),
      calcul("Une logique équivalente à 50 pF bascule à 10 kHz sous 3,3 V. Puissance ?", 50e-12 * 3.3 * 3.3 * 10000, "W",
        "P = C × V² × f.",
        ["50 pF × 10,9 × 10 000.", "P ≈ **5,4 µW**."], { tol: 0.03 }),
      calcul("La même logique sous 12 V au lieu de 3,3 V. Combien de fois plus de puissance ?", (12 / 3.3) ** 2, "",
        "La puissance suit le carré de la tension.",
        ["(12 / 3,3)².", "≈ **13 fois** plus : d'où la logique en 3,3 V."], { tol: 0.03 }),
      calcul("En veille, la logique de la radio tire 6 µA. Combien d'heures tiendrait la batterie de 2 000 mAh, sur cette seule consommation ?", 2000 / 0.006, "h",
        "2 000 mAh / 0,006 mA.",
        ["2 000 / 0,006.", "≈ **333 000 h**, près de 38 ans : c'est l'autodécharge de la batterie qui la videra avant."], { tol: 0.03 }),
      piege("Le petit régulateur gourmand", [
        "Pour fabriquer le 3,3 V de la logique, un régulateur ordinaire consomme à lui seul quelques **milliampères** à vide : mille fois plus que la logique.",
        "En veille, on choisit un régulateur dont le courant de repos est de l'ordre du **microampère**.",
      ]),
      qcm("Pourquoi la logique de veille tourne-t-elle au ralenti ?", ["Sa consommation est proportionnelle à la fréquence", "Les MOSFET grillent au-delà de 1 kHz", "La batterie l'exige", "Pour éviter les entrées en l'air"], 0,
        "P = C V² f : moins de basculements, moins de puissance."),
      bilan(
        "Consommation CMOS : **C × V² × f**.",
        "Tension basse et fréquence basse : quasi rien.",
        "En veille, le **régulateur** compte plus que la logique.",
      ),
    ],
  },
  {
    ref: "3.8D",
    section: 8,
    title: "Le bouton marche/veille",
    minutes: 11,
    goal: "Faire basculer la radio entre marche et veille avec un seul bouton, sans rebonds.",
    ecrans: [
      radio("Un seul bouton", [
        "Un appui : la radio s'allume. Un autre : elle passe en veille. Il faut **mémoriser** l'état : c'est le travail d'une **bascule** CMOS, qui change d'état à chaque front.",
        "Sa sortie commande le 2N7000 de l'interrupteur général (section 7).",
      ], { schema: "bascule-veille" }),
      notion("Les rebonds", [
        "Un bouton mécanique ne se ferme pas proprement : ses contacts **rebondissent** pendant quelques millisecondes, et la bascule verrait dix appuis au lieu d'un.",
        "On filtre avec un **RC** plus long que les rebonds, suivi d'une porte à **seuil franc**, à hystérésis, qui redonne un front net.",
      ]),
      calcul("Anti-rebond : 47 kΩ et 220 nF. Constante de temps ?", 47000 * 220e-9, "s",
        "τ = R × C.",
        ["47 kΩ × 220 nF.", "τ ≈ **10 ms** : plus long que les rebonds (2 à 5 ms)."], { tol: 0.03 }),
      exemple("Ce qui se passe à l'appui", "Le bouton relie le condensateur à la masse  ; la porte à hystérésis bascule quand la tension passe sous son seuil bas.", [
        "Les premiers contacts déchargent un peu le condensateur, les rebonds le laissent remonter à peine : la tension descend en dents de scie.",
        "Une fois le contact établi, elle franchit le seuil bas **une seule fois** : un seul front vers la bascule.",
        "La bascule change d'état : la radio s'allume (ou s'endort).",
      ]),
      qcm("Sans anti-rebond, on appuie une fois et la radio reste éteinte. Pourquoi ?", ["La bascule a vu un nombre pair de fronts", "Le bouton est cassé", "La logique n'a pas de courant", "Le P est monté à l'envers"], 0,
        "Deux, quatre ou six rebonds : la bascule revient à son état de départ."),
      calcul("Radio allumée : 80 mA. En veille : 15 µA en tout (logique, régulateur, fuites). Combien de fois moins ?", 80 / 0.015, "",
        "80 mA / 0,015 mA.",
        ["80 / 0,015.", "≈ **5 300 fois** moins : la veille ne vide plus la batterie."], { tol: 0.03 }),
      bilan(
        "Une **bascule** CMOS mémorise marche ou veille.",
        "Anti-rebond : **RC de ≈ 10 ms** + porte à seuil franc.",
        "En veille, la radio ne tire que **quelques µA**.",
      ),
    ],
  },
];
