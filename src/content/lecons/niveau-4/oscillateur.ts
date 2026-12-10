/** Section 9 · L'oscillateur de test : intégrateur, trigger de Schmitt, oscillateur à relaxation, générateur triangle-carré. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const OSCILLATEUR_4: Lecon[] = [
  {
    ref: "4.9A",
    section: 9,
    title: "L'intégrateur",
    minutes: 10,
    goal: "Comprendre l'intégrateur à AOP : une entrée constante donne une rampe, et calculer sa pente.",
    ecrans: [
      radio("Le son de test", [
        "Avant chaque émission, le technicien envoie un **son de test à 1 kHz** dans toute la chaîne pour régler les niveaux. Le studio a besoin de son propre générateur.",
        "Première brique : un montage qui fabrique des **rampes**.",
      ]),
      notion("Le condensateur dans la boucle", [
        "Un inverseur dont Rf est remplacée par un condensateur. Le courant Ve / R arrive dans la masse virtuelle et ne peut aller que dans le condensateur, qui se charge **à courant constant**.",
        "La sortie descend donc en ligne droite : c'est une **rampe**.",
      ], { schema: "aop-integrateur", formule: "pente = −Ve / (R C)" }),
      calcul("R = 10 kΩ, C = 100 nF, Ve = 1 V. Pente de la sortie (en V/ms) ?", -1, "V/ms",
        "Ve / RC, avec RC = 1 ms.",
        ["1 V / 1 ms.", "**−1 V/ms** : la sortie descend d'1 V chaque milliseconde."]),
      calcul("Même montage, combien de temps pour descendre de 10 V ?", 10e-3, "s",
        "10 V à 1 V/ms.",
        ["10 / 1.", "**10 ms**, puis la sortie bute sur le rail."]),
      piege("L'intégrateur dérive", [
        "Le moindre décalage d'entrée est intégré lui aussi : sans précaution, la sortie finit toujours collée à un rail.",
        "Une grande résistance en parallèle sur C (par exemple 1 MΩ) limite le gain en continu. Dans un oscillateur, la boucle externe s'en charge.",
      ]),
      qcm("Un carré à l'entrée d'un intégrateur donne…", ["Un triangle", "Un sinus parfait", "Un carré plus grand", "Une tension continue"], 0,
        "Chaque palier du carré donne une rampe, montante puis descendante."),
      bilan(
        "Intégrateur : **C dans la boucle**, charge à courant constant.",
        "Pente : **−Ve / (R C)**.",
        "Seul, il dérive : il lui faut une limite en continu.",
      ),
    ],
  },
  {
    ref: "4.9B",
    section: 9,
    title: "Le trigger de Schmitt",
    minutes: 9,
    goal: "Calculer les deux seuils d'un trigger de Schmitt alimenté symétriquement.",
    ecrans: [
      notion("Le comparateur à mémoire", [
        "On a vu l'hystérésis à la section 1 pour le voyant. En faisant toute la réaction par un pont de la sortie vers l'entrée **+**, on obtient deux seuils **symétriques** autour de zéro.",
        "Sortie haute, le seuil est +β Vsat ; sortie basse, −β Vsat, avec **β = R1 / (R1 + R2)**, R1 allant à la masse.",
      ], { schema: "aop-schmitt", formule: "seuils = ±β × Vsat" }),
      calcul("Sortie ±10 V, pont de réaction R1 = 10 kΩ (vers la masse) et R2 = 10 kΩ (vers la sortie). Seuil haut ?", 5, "V",
        "β = 10 k / (10 k + 10 k).",
        ["β = 0,5.", "Seuil haut **+5 V** (et −5 V pour le bas)."]),
      calcul("Même sortie, R1 = 10 kΩ vers la masse et R2 = 40 kΩ vers la sortie. Seuil haut ?", 2, "V",
        "β = 10 / 50.",
        ["β = 0,2.", "Seuil haut **+2 V**."]),
      exemple("Pourquoi c'est une mémoire", "Sortie haute, seuils à ±2 V, entrée à 0 V.", [
        "L'entrée est sous le seuil haut (+2 V) mais au-dessus du bas : rien ne bascule, la sortie **reste haute**.",
        "Si la sortie avait été basse, elle resterait basse.",
        "À 0 V, l'état dépend du passé : c'est une mémoire d'un bit.",
      ]),
      qcm("Trigger inverseur (signal sur −, comme sur le schéma), seuils ±2 V, sortie haute. L'entrée monte de 0 à +3 V : la sortie…", ["Bascule en bas", "Reste haute", "Oscille", "Se fige à 0 V"], 0,
        "Sortie haute, le seuil actif est +2 V ; l'entrée le franchit, et comme elle arrive sur −, la sortie descend."),
      bilan(
        "Schmitt : réaction **positive** par un pont.",
        "Seuils **±β Vsat**.",
        "Entre les seuils, l'état est **mémorisé**.",
      ),
    ],
  },
  {
    ref: "4.9C",
    section: 9,
    title: "L'oscillateur à relaxation",
    minutes: 11,
    goal: "Assembler un trigger de Schmitt et un RC pour obtenir un carré, et calculer sa fréquence.",
    ecrans: [
      notion("Le trigger qui se poursuit", [
        "La sortie du trigger charge un condensateur par R. Quand la tension du condensateur atteint le seuil, la sortie bascule et la charge repart dans l'autre sens.",
        "La sortie est un **carré**, le condensateur fait des arcs d'exponentielle entre les deux seuils.",
      ], { schema: "aop-oscillateur" }),
      notion("La fréquence", [
        "Le condensateur va de −β Vsat à +β Vsat en visant +Vsat. Une demi-période vaut **R C ln((1 + β) / (1 − β))**.",
        "Avec R1 = R2 (β = 0,5), ln 3 ≈ 1,1 : période T ≈ **2,2 R C**.",
      ], { formule: "T = 2 R C ln((1 + β) / (1 − β))" }),
      calcul("R1 = R2, R = 10 kΩ, C = 47 nF. Fréquence ?", 1 / (2 * 10000 * 47e-9 * Math.log(3)), "Hz",
        "f = 1 / (2,2 R C).",
        ["2,2 × 10⁴ × 47·10⁻⁹ ≈ 1,03 ms.", "f ≈ **970 Hz** : presque le 1 kHz voulu."], { tol: 0.03 }),
      labo("Le son de test", "aop-oscillateur", "Choisis R, C et le pont de réaction pour obtenir 1 kHz à 5 % près.", { but: "1k" }),
      exemple("Un réglage commode", "Si l'on choisit le pont pour que (1 + β) / (1 − β) = e ≈ 2,72.", [
        "β ≈ 0,46 : par exemple R1 = 10 kΩ à la masse et R2 = 11,6 kΩ vers la sortie (en série E24 : 10 kΩ et 12 kΩ).",
        "Alors ln(...) = 1 et **T = 2 R C** exactement.",
        "Pour 1 kHz : R C = 0,5 ms, par exemple 10 kΩ et 50 nF.",
      ]),
      qcm("On double C. La fréquence…", ["Est divisée par deux", "Double", "Ne change pas", "Est divisée par quatre"], 0,
        "T est proportionnelle à R C."),
      bilan(
        "Relaxation : **Schmitt + RC**, sortie carrée.",
        "**T = 2 R C ln((1 + β)/(1 − β))** ; β = 0,5 → 2,2 R C.",
        "La fréquence se règle par R ou C.",
      ),
    ],
  },
  {
    ref: "4.9D",
    section: 9,
    title: "Le générateur triangle et carré",
    minutes: 11,
    goal: "Boucler un intégrateur et un trigger de Schmitt pour obtenir un triangle linéaire et un carré, et calculer la fréquence.",
    ecrans: [
      notion("Deux AOP qui se renvoient la balle", [
        "Le trigger de Schmitt donne un carré ±Vsat. L'intégrateur le transforme en **rampes** qui montent et descendent.",
        "Le triangle revient sur l'entrée du trigger : quand il touche un seuil, le carré bascule et la rampe repart dans l'autre sens.",
      ]),
      exemple("La fréquence", "Carré de ±10 V, seuils du trigger à ±5 V, intégrateur R = 10 kΩ, C = 25 nF.", [
        "Pente de la rampe : 10 V / (R C) = 10 / 0,25 ms = **40 V/ms**.",
        "Le triangle fait 10 V (de −5 à +5) en 10 / 40 = 0,25 ms : demi-période.",
        "T = 0,5 ms, f = **2 kHz**.",
      ]),
      calcul("Même montage, mais C = 50 nF. Fréquence ?", 1000, "Hz",
        "Pente divisée par 2, demi-période doublée.",
        ["Pente 20 V/ms, demi-période 0,5 ms.", "f = **1 kHz** : le son de test."]),
      notion("Pourquoi c'est mieux pour un générateur", [
        "Le triangle est **linéaire** (des droites, pas des arcs d'exponentielle), et son amplitude est fixée par les seuils : ±5 V, quelle que soit la fréquence.",
        "Un étage de diodes peut arrondir le triangle en un **sinus** honnête, pour le son de test.",
      ]),
      qcm("Pour régler la fréquence sans changer l'amplitude du triangle, on agit sur…", ["R ou C de l'intégrateur", "Les seuils du trigger", "Les rails", "Le nombre d'AOP"], 0,
        "Les seuils fixent l'amplitude, R C fixe la pente donc la fréquence."),
      piege("La vitesse de balayage", [
        "Le carré bascule d'un rail à l'autre : 20 V. Avec un LM358 (0,3 V/µs), chaque front dure **67 µs**, soit 13 % d'une période à 1 kHz.",
        "Pour un générateur, on prend un AOP rapide (TL071 : 1,5 µs).",
      ]),
      bilan(
        "Intégrateur + Schmitt : **triangle et carré**.",
        "Amplitude par les seuils, fréquence par **R C**.",
        "Un AOP **rapide** pour des fronts nets.",
      ),
    ],
  },
];
