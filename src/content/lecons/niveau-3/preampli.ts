/** Section 4 · Le préampli d'antenne : l'amplificateur source commune. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const PREAMPLI_3: Lecon[] = [
  {
    ref: "3.4A",
    section: 4,
    title: "La pente d'un FET",
    minutes: 9,
    goal: "Calculer la transconductance d'un FET et la comparer à celle d'un bipolaire au même courant.",
    ecrans: [
      notion("Transconductance", [
        "Un amplificateur transforme une petite variation de tension d'entrée en variation de courant, puis en tension sur une résistance. La **pente** gm mesure la première étape : combien de mA par volt de VGS.",
        "MOSFET : **gm = 2 ID / (VGS − Vth)**. JFET : **gm = 2 √(IDSS ID) / |VP|**.",
        "Bipolaire, pour comparer : **gm = IC / 25 mV**.",
      ], { formule: "gm = ΔID / ΔVGS" }),
      calcul("Un bipolaire conduit 1 mA. Quelle est sa transconductance ?", 1e-3 / 0.025, "S",
        "gm = IC / 25 mV.",
        ["1 mA / 25 mV.", "gm = **40 mS**."]),
      calcul("Le JFET de l'établi (IDSS = 5 mA, VP = −1,5 V) conduit aussi 1 mA. Sa transconductance ?", (2 * Math.sqrt(5e-3 * 1e-3)) / 1.5, "S",
        "√(5 mA × 1 mA) ≈ 2,24 mA.",
        ["gm = 2 × 2,24 mA / 1,5 V.", "gm ≈ **3 mS** : treize fois moins que le bipolaire."], { tol: 0.03 }),
      qcm("À courant égal, quel transistor amplifie le plus fort pour une même résistance de charge ?", ["Le bipolaire", "Le JFET", "Le MOSFET", "Ils se valent"], 0,
        "Sa transconductance est dix à vingt fois plus élevée au même courant."),
      notion("Alors pourquoi un FET ?", [
        "Parce que son **entrée** ne prend rien. Pour l'antenne, ce qui compte est de ne pas charger le fouet ; le gain, on le récupère ensuite.",
        "Et le FET supporte de grandes amplitudes sur la grille sans se déformer autant qu'un bipolaire, dont la jonction base-émetteur est très non linéaire.",
      ]),
      calcul("MOSFET : ID = 20 mA avec VGS − Vth = 0,8 V. Transconductance ?", (2 * 0.02) / 0.8, "S",
        "gm = 2 ID / (VGS − Vth).",
        ["gm = 2 × 20 mA / 0,8 V.", "gm = **50 mS**."]),
      bilan(
        "**gm** = pente de ID en fonction de VGS.",
        "JFET : **2 √(IDSS ID) / |VP|** ; MOSFET : **2 ID / (VGS − Vth)** ; bipolaire : **IC / 25 mV**.",
        "Au même courant, le FET a une pente bien plus faible, mais une entrée qui ne charge rien.",
      ),
    ],
  },
  {
    ref: "3.4B",
    section: 4,
    title: "L'ampli source commune",
    minutes: 11,
    goal: "Calculer le gain d'un ampli source commune avec et sans résistance de source non découplée.",
    ecrans: [
      notion("Le montage", [
        "Source à la masse (à travers RS), sortie prise sur le drain, chargé par **RD**. Une hausse de la grille fait monter ID, donc **baisser** le drain : la sortie est **inversée**.",
        "Si RS est **découplée** par un condensateur, le gain vaut **−gm RD**.",
      ], { schema: "fet-ampli", formule: "G = −gm × RD" }),
      calcul("gm = 3 mS, RD = 4,7 kΩ, RS découplée. Gain en valeur absolue ?", 3e-3 * 4700, "",
        "Multiplie gm par RD.",
        ["G = 3 mS × 4,7 kΩ.", "|G| ≈ **14**."], { tol: 0.03 }),
      notion("Une RS non découplée", [
        "Sans condensateur, RS renvoie une partie du signal contre la grille : c'est une contre-réaction locale. Le gain devient **RD / (RS + 1/gm)**.",
        "Il baisse, mais dépend beaucoup moins du gm de l'exemplaire, qui est mal connu.",
      ], { formule: "|G| = RD / (RS + 1/gm)" }),
      calcul("Même JFET (gm = 3 mS), RD = 4,7 kΩ, RS = 470 Ω non découplée. Gain ?", 4700 / (470 + 1000 / 3), "",
        "1 / gm ≈ 333 Ω.",
        ["G = 4 700 / (470 + 333).", "|G| ≈ **5,9**."], { tol: 0.03 }),
      labo("Un gain qui ne dépend pas du JFET", "fet-sc", "Deux JFET de la même référence, l'un fort, l'autre faible. Choisis RD et la part non découplée de RS pour que les deux donnent presque le même gain.", { but: "stable", texte: ["Les deux gains doivent rester à 12 % l'un de l'autre, avec un gain d'au moins 5."] }),
      qcm("On découple entièrement RS. Que gagne-t-on, que perd-on ?", ["Plus de gain, mais il dépend davantage du JFET", "Moins de gain, mais plus stable", "Rien ne change", "La sortie n'est plus inversée"], 0,
        "Sans contre-réaction locale, le gain vaut gm RD : fort, et aussi dispersé que gm."),
      bilan(
        "Source commune : sortie sur le drain, **inversée**.",
        "RS découplée : **|G| = gm RD**. RS non découplée : **|G| = RD / (RS + 1/gm)**.",
        "Une part de RS non découplée rend le gain **prévisible**.",
      ),
    ],
  },
  {
    ref: "3.4C",
    section: 4,
    title: "Polariser malgré la dispersion",
    minutes: 11,
    goal: "Placer le point de repos d'un ampli à JFET et vérifier qu'il reste correct avec des exemplaires très différents.",
    ecrans: [
      notion("La recette", [
        "Grille à la masse par **1 MΩ** (pas de courant de grille, donc pas de chute). RS fixe le courant de repos par autopolarisation. RD place le drain au repos, assez haut pour laisser le signal descendre.",
        "Un drain vers **la moitié de l'alimentation, un peu au-dessus**, laisse de la marge dans les deux sens.",
      ], { schema: "fet-sc-pont" }),
      exemple("Le préampli sur 12 V", "JFET typique : IDSS = 5 mA, VP = −1,5 V. On vise ID = 1 mA et un drain vers 7 V.", [
        "√(1 / 5) ≈ 0,447 ; VGS ≈ −1,5 × 0,553 ≈ −0,83 V ; **RS ≈ 820 Ω**.",
        "RD = (12 − 7) / 1 mA = 5 kΩ ; on prend **4,7 kΩ**, drain à 7,3 V.",
        "Pour le gain, on coupe RS en deux : 330 Ω non découplés et 470 Ω découplés.",
      ]),
      exemple("Et avec les exemplaires extrêmes ?", "Même montage, RS = 820 Ω, RD = 4,7 kΩ.", [
        "JFET faible (IDSS = 3 mA, VP = −1 V) : l'équilibre donne ≈ 0,65 mA, drain à **8,9 V**.",
        "JFET fort (IDSS = 9 mA, VP = −2,5 V) : ≈ 1,7 mA, drain à **3,9 V**.",
        "Le point de repos bouge beaucoup, mais le drain reste entre les rails : l'ampli fonctionne avec les deux.",
      ]),
      calcul("ID = 1,2 mA, RD = 4,7 kΩ, sur 12 V. Tension de drain au repos ?", 12 - 1.2e-3 * 4700, "V",
        "VD = VDD − ID × RD.",
        ["1,2 mA × 4,7 kΩ = 5,64 V.", "VD = 12 − 5,64 = **6,36 V**."]),
      piege("Le MOSFET en petit signal", [
        "Avec un MOSFET, le seuil varie de 1 à 3 V et la loi est très raide : une grille fixée par un pont donnerait un courant de repos qui va de presque rien à beaucoup trop.",
        "Il faut alors une **grande RS** et un pont de grille plus haut, pour que VGS ne soit qu'une petite partie de la tension de grille. C'est la même idée que la résistance d'émetteur du niveau 2.",
      ]),
      qcm("Le drain d'un préampli à JFET est à 11,8 V sur 12 V. Que se passe-t-il ?", ["Le JFET conduit presque rien : le signal sera écrêté vers le haut", "Tout va bien", "Le JFET est en court-circuit", "La grille conduit"], 0,
        "RD ne porte que 0,2 V : ID est minuscule, il n'y a plus de marge pour monter."),
      bilan(
        "Grille à la masse par **1 MΩ**, RS pour le courant, RD pour le drain.",
        "Vise un drain **un peu au-dessus de la moitié** de l'alimentation.",
        "Vérifie le point de repos avec les **exemplaires extrêmes**.",
      ),
    ],
  },
  {
    ref: "3.4D",
    section: 4,
    title: "Le préampli d'antenne",
    minutes: 10,
    goal: "Comprendre pourquoi le gain vient après le suiveur, et assembler le préampli de l'antenne active.",
    ecrans: [
      notion("Le condensateur qui grandit", [
        "Entre grille et drain, un FET a une petite capacité **Cgd**, de 2 à 5 pF. Dans un ampli source commune de gain G, le drain bouge G fois plus que la grille, en sens inverse.",
        "Vue de la grille, cette capacité paraît **(1 + G) fois plus grande** : c'est l'**effet Miller**.",
      ], { formule: "Centrée ≈ Cgd × (1 + G)" }),
      calcul("Cgd = 3 pF, gain de 6. Quelle capacité voit la grille ?", 3e-12 * 7, "F",
        "Multiplie par 1 + G.",
        ["3 pF × 7.", "**21 pF**."]),
      calcul("Branché directement sur le fouet (20 kΩ à 1 MHz), ces 21 pF forment un passe-bas. Fréquence de coupure ?", 1 / (2 * Math.PI * 20000 * 21e-12), "Hz",
        "f = 1 / (2π R C).",
        ["f = 1 / (2π × 20 000 × 21 × 10⁻¹²).", "f ≈ **380 kHz** : sous la bande des ondes moyennes. Le haut de la bande serait perdu."], { tol: 0.03 }),
      notion("D'abord le suiveur, ensuite le gain", [
        "Le suiveur à JFET n'a pas d'effet Miller (son drain ne bouge pas) : le fouet ne voit que quelques pF.",
        "Sa sortie, à environ **300 Ω**, attaque ensuite l'ampli source commune sans souffrir de ses 21 pF : la coupure monte à plus de 20 MHz.",
      ]),
      radio("Le module « préampli d'antenne »", [
        "Fouet → suiveur J1-J2 → ampli source commune (RD = 4,7 kΩ, 330 Ω non découplés) → sélecteur de source.",
        "Gain d'environ **6**, stable d'un JFET à l'autre, et un fouet qui ne voit qu'un étage à très haute impédance.",
      ], { schema: "fet-sc-pont" }),
      qcm("Pourquoi ne pas mettre directement un gain de 50 dans un seul étage ?", ["L'effet Miller multiplierait Cgd par 51 et couperait les hautes fréquences", "Un FET ne peut pas dépasser un gain de 10", "La batterie ne le permet pas", "Le gain serait inversé"], 0,
        "Plus le gain est grand, plus la grille voit une grosse capacité."),
      bilan(
        "**Effet Miller** : la grille voit **Cgd (1 + G)**.",
        "Le suiveur d'abord (pas de Miller), le gain ensuite.",
        "Préampli d'antenne : suiveur + source commune de gain ≈ 6.",
      ),
    ],
  },
];
