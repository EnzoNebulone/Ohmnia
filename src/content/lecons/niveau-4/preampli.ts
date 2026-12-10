/** Section 2 · Le préampli micro : non inverseur, inverseur et suiveur. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const PREAMPLI_4: Lecon[] = [
  {
    ref: "4.2A",
    section: 2,
    title: "Le non inverseur du micro",
    minutes: 10,
    goal: "Calculer le gain d'un amplificateur non inverseur et l'appliquer au préampli du micro.",
    ecrans: [
      radio("Un micro trop discret", [
        "Le micro dynamique du studio donne environ **20 mV** crête quand on parle normalement. Le mélangeur attend un niveau d'environ **1 V**.",
        "Il faut un gain d'une cinquantaine, sans charger le micro.",
      ]),
      notion("Le montage", [
        "Le signal arrive sur l'entrée **+**. La sortie revient sur **−** par Rf, et R1 relie − à la masse.",
        "Règle 1 : V− = Ve. Règle 2 : le même courant traverse Rf et R1, qui forment un **pont diviseur** de la sortie. D'où Ve = Vs × R1 / (R1 + Rf).",
      ], { schema: "aop-noninv", formule: "G = 1 + Rf / R1" }),
      calcul("Rf = 47 kΩ, R1 = 1 kΩ. Gain ?", 48, "",
        "1 + Rf / R1.",
        ["1 + 47.", "G = **48**."]),
      calcul("Avec ce gain, quelle crête en sortie pour 20 mV de micro ?", 0.96, "V",
        "Multiplie l'entrée par le gain.",
        ["20 mV × 48.", "Vs ≈ **0,96 V** : le niveau voulu par le mélangeur."]),
      labo("Le bon niveau", "aop-gain", "Mode non inverseur. Choisis Rf et R1 pour que le micro (20 mV) sorte autour de 1 V crête.", { but: "micro", texte: ["Sortie entre 0,9 et 1,1 V crête, en non inverseur."] }),
      qcm("Le gain d'un non inverseur peut-il valoir moins de 1 ?", ["Non, il vaut au moins 1", "Oui, si Rf < R1", "Oui, si R1 est nulle", "Seulement en alternatif"], 0,
        "1 + Rf / R1 ≥ 1 : pour atténuer, on met un pont avant."),
      bilan(
        "Non inverseur : **G = 1 + Rf / R1**, sortie en phase.",
        "L'entrée + ne charge pas la source.",
        "Micro de 20 mV × 48 ≈ 1 V.",
      ),
    ],
  },
  {
    ref: "4.2B",
    section: 2,
    title: "L'inverseur et la masse virtuelle",
    minutes: 10,
    goal: "Calculer un amplificateur inverseur, comprendre la masse virtuelle et la résistance d'entrée qu'elle impose.",
    ecrans: [
      notion("Le montage", [
        "L'entrée **+** est à la masse. Le signal passe par R1 vers l'entrée **−**, et Rf revient de la sortie.",
        "Règle 1 : V− = V+ = 0. L'entrée − est une **masse virtuelle** : elle reste à 0 V sans être reliée à la masse.",
      ], { schema: "aop-inverseur", formule: "G = −Rf / R1" }),
      exemple("D'où vient le gain", "Ve = 0,1 V, R1 = 10 kΩ, Rf = 100 kΩ.", [
        "Le courant dans R1 vaut Ve / R1 = 10 µA, puisque l'autre bout est à 0 V.",
        "Règle 2 : ce courant ne rentre pas dans l'AOP, il traverse Rf.",
        "La sortie descend de 10 µA × 100 kΩ = 1 V : **Vs = −1 V**, gain −10.",
      ]),
      calcul("R1 = 2,2 kΩ, Rf = 22 kΩ, Ve = 0,3 V. Vs ?", -3, "V",
        "−Rf / R1 × Ve.",
        ["Gain = −10.", "Vs = **−3 V**."]),
      notion("La résistance d'entrée", [
        "Vue de la source, l'entrée de l'inverseur est R1 reliée à une masse (virtuelle) : sa résistance d'entrée vaut **R1**, pas plus.",
        "Avec R1 = 1 kΩ, un micro de 600 Ω perdrait plus d'un tiers de son signal : on préfère le **non inverseur** pour un micro.",
      ]),
      labo("Gain −10", "aop-gain", "Mode inverseur. Obtiens un gain de −10 et observe la sortie inversée.", { but: "inverse" }),
      qcm("Inverseur, R1 = 10 kΩ. Résistance d'entrée ?", ["10 kΩ", "Infinie", "Rf", "Zéro"], 0,
        "La source voit R1 jusqu'à la masse virtuelle."),
      bilan(
        "Inverseur : **G = −Rf / R1**, sortie en opposition.",
        "L'entrée − est une **masse virtuelle**.",
        "Résistance d'entrée = **R1**.",
      ),
    ],
  },
  {
    ref: "4.2C",
    section: 2,
    title: "Le suiveur, tampon du studio",
    minutes: 8,
    goal: "Utiliser un suiveur pour séparer deux modules, et savoir quand il est indispensable.",
    ecrans: [
      notion("Gain 1, mais pas inutile", [
        "Le suiveur recopie sa tension d'entrée avec une résistance de sortie presque nulle. Il **isole** ce qui est avant de ce qui est après.",
        "Dans le studio, il protège un réglage délicat (un pont, un potentiomètre) de la charge qui le suit.",
      ], { schema: "aop-suiveur" }),
      exemple("Le potentiomètre de volume chargé", "Un potentiomètre de 10 kΩ au milieu de sa course, puis une entrée de 10 kΩ.", [
        "Sans charge, le curseur donne la moitié du signal.",
        "La charge de 10 kΩ en parallèle sur la moitié basse (5 kΩ) donne 3,3 kΩ : on obtient **0,4** du signal au lieu de 0,5.",
        "Avec un suiveur entre les deux, on retrouve exactement **0,5**.",
      ]),
      calcul("Pont 10 kΩ / 10 kΩ sous 1 V, chargé par 10 kΩ. Tension au milieu ?", 1 * 5000 / 15000, "V",
        "Bas du pont : 10 kΩ ∥ 10 kΩ = 5 kΩ.",
        ["1 × 5 k / (10 k + 5 k).", "≈ **0,33 V** au lieu de 0,5 V."], { tol: 0.02 }),
      piege("Le suiveur et la capacité", [
        "Un suiveur est le montage le plus exigeant en stabilité (toute la sortie revient sur l'entrée). Devant un long câble, il peut sonner.",
        "On le retrouvera à la section 10.",
      ]),
      qcm("À quoi sert un suiveur entre deux modules ?", ["Empêcher le second de charger le premier", "Doubler la tension", "Inverser le signal", "Filtrer les aigus"], 0,
        "Grande résistance d'entrée, petite résistance de sortie."),
      bilan(
        "Suiveur : **Vs = Ve**, tampon d'impédance.",
        "Il protège un pont ou un potentiomètre de sa charge.",
        "C'est aussi le montage le plus sensible à l'instabilité.",
      ),
    ],
  },
  {
    ref: "4.2D",
    section: 2,
    title: "Liaisons et gain en continu",
    minutes: 10,
    goal: "Placer les condensateurs de liaison d'un préampli et limiter son gain en continu pour éviter d'amplifier les décalages.",
    ecrans: [
      notion("Ne pas amplifier le continu", [
        "Le micro n'a pas de continu utile, mais l'AOP a un petit **décalage** d'entrée (quelques mV). Avec un gain de 48, il deviendrait 100 à 200 mV en sortie.",
        "On met un condensateur en série avec R1 : en continu, R1 « disparaît » et le gain retombe à **1** ; en audio, le condensateur est un court-circuit.",
      ], { schema: "aop-micro" }),
      calcul("R1 = 1 kΩ en série avec C. Quelle C pour que la coupure basse soit à 20 Hz ?", 1 / (2 * Math.PI * 1000 * 20), "F",
        "f = 1 / (2π R1 C).",
        ["C = 1 / (2π × 1 000 × 20).", "C ≈ **8 µF** : on prend 10 µF, ou 100 µF pour être large."], { tol: 0.03 }),
      calcul("Liaison d'entrée : 1 µF et 100 kΩ vers la masse. Fréquence de coupure ?", 1 / (2 * Math.PI * 100000 * 1e-6), "Hz",
        "f = 1 / (2π R C).",
        ["1 / (6,28 × 0,1).", "f ≈ **1,6 Hz**, bien sous la voix."], { tol: 0.03 }),
      notion("Pourquoi la 100 kΩ d'entrée", [
        "L'entrée + doit avoir un chemin continu vers la masse, sinon son minuscule courant charge le condensateur de liaison et la sortie dérive jusqu'au rail.",
        "La 100 kΩ donne ce chemin sans charger le micro.",
      ]),
      qcm("Décalage de 3 mV, gain 48 en continu. Erreur en sortie ?", ["144 mV", "3 mV", "48 mV", "0,06 mV"], 0,
        "3 mV × 48. Avec le condensateur sous R1, on retombe à 3 mV."),
      exemple("Le préampli complet", "Micro → 1 µF → entrée +, 100 kΩ à la masse ; Rf = 47 kΩ ; R1 = 1 kΩ en série avec 100 µF.", [
        "Gain audio : 48 ; gain continu : 1.",
        "Coupures basses : 1,6 Hz à l'entrée, 1,6 Hz dans la boucle.",
        "Sortie : environ 1 V crête, centrée sur 0 V.",
      ]),
      bilan(
        "Un condensateur sous R1 : **gain 1 en continu**, gain plein en audio.",
        "Chaque liaison est un passe-haut : **f = 1 / (2π R C)**.",
        "L'entrée + garde un chemin continu vers la masse.",
      ),
    ],
  },
];
