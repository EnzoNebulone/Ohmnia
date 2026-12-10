/** Section 3 · Le voyant de marche : une source de courant à JFET, qui ignore l'état de la batterie. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const VOYANT_3: Lecon[] = [
  {
    ref: "3.3A",
    section: 3,
    title: "Un éclat qui ignore la batterie",
    minutes: 9,
    goal: "Voir pourquoi une LED sur résistance change d'éclat avec la batterie, et comment un JFET seul fixe son courant.",
    ecrans: [
      radio("Le voyant de marche", [
        "La batterie NiMH donne **14 V** en fin de charge et descend vers **9 V** avant d'être vide. Le voyant jaune de la façade doit garder **le même éclat** tout du long.",
        "Avec une simple résistance, ce n'est pas le cas.",
      ]),
      calcul("LED jaune (2 V) et 1 kΩ. Courant à 9 V ?", 7e-3, "A",
        "La résistance porte la batterie moins la LED.",
        ["(9 − 2) / 1 000.", "I = **7 mA**."]),
      calcul("Même montage à 14 V. Courant ?", 12e-3, "A",
        "Même calcul avec 14 V.",
        ["(14 − 2) / 1 000.", "I = **12 mA** : presque le double, le voyant change d'éclat."]),
      notion("Le JFET, régulateur à deux pattes", [
        "Relie la grille d'un JFET N à sa source : VGS = 0, il laisse passer **IDSS**, et tant qu'il garde assez de tension entre drain et source, ce courant **ne dépend presque pas** de cette tension.",
        "Mets-le en série avec la LED : elle reçoit IDSS, que la batterie soit à 9 ou à 14 V.",
      ], { schema: "jfet-diode-courant" }),
      calcul("Pour que le JFET (VP = −1,5 V) reste en saturation, il lui faut VDS ≥ |VP|. Avec la LED de 2 V, quelle tension de batterie minimale ?", 3.5, "V",
        "Additionne la LED et la marge du JFET.",
        ["2 V + 1,5 V.", "Au-dessus de **3,5 V**, le courant tient : la batterie à 9 V est très loin de cette limite."]),
      qcm("La batterie passe de 14 à 9 V. Avec le JFET, le courant de la LED…", ["Ne bouge presque pas", "Baisse d'un tiers", "Double", "S'annule"], 0,
        "En saturation, ID ne dépend presque plus de VDS : seul le JFET absorbe la différence."),
      bilan(
        "Sur une résistance, le courant suit la batterie.",
        "JFET grille à la source = **source de courant de IDSS**, à deux pattes.",
        "Il faut au moins **|VP|** entre drain et source pour qu'elle tienne.",
      ),
    ],
  },
  {
    ref: "3.3B",
    section: 3,
    title: "Régler le courant avec RS",
    minutes: 11,
    goal: "Choisir la résistance de source qui donne le courant voulu, en dessous de IDSS.",
    ecrans: [
      notion("L'autopolarisation", [
        "IDSS est souvent trop fort, et il varie d'un exemplaire à l'autre. On ajoute une résistance **RS** dans la source, la grille restant reliée au bas de RS.",
        "Le courant crée une chute ID × RS qui rend la grille **négative** par rapport à la source : **VGS = −ID × RS**. Le JFET se resserre jusqu'à l'équilibre.",
      ], { schema: "fet-source-courant", formule: "VGS = −ID × RS" }),
      exemple("Le voyant à 2 mA", "JFET de l'établi : IDSS = 5 mA, VP = −1,5 V. On veut ID = 2 mA.", [
        "Loi du JFET : 1 − VGS / VP = √(2 / 5) ≈ 0,632.",
        "VGS / VP = 0,368, donc VGS ≈ −0,55 V.",
        "RS = 0,55 V / 2 mA ≈ **276 Ω**. La valeur normalisée la plus proche : **270 Ω**.",
      ]),
      calcul("Même JFET, on veut 1 mA. Quelle RS ? (arrondis à l'ohm près)", (1.5 * (1 - Math.sqrt(0.2))) / 1e-3, "Ω",
        "Commence par √(1 / 5).",
        ["√0,2 ≈ 0,447 ; VGS = −1,5 × (1 − 0,447) ≈ −0,83 V.", "RS = 0,83 V / 1 mA ≈ **830 Ω** (820 Ω en série E12)."], { tol: 0.03 }),
      labo("Le voyant réglé", "jfet-source", "Choisis RS, puis fais varier la batterie de 9 à 14 V. Le courant doit rester dans la cible.", { but: "regle", texte: ["Règle le voyant entre 1,8 et 2,2 mA, et vérifie qu'il y reste quand la batterie bouge."] }),
      piege("RS ne rend pas le courant exact", [
        "RS réduit l'effet de la dispersion, sans l'effacer : avec un autre JFET (IDSS = 9 mA, VP = −2,5 V), la même RS de 270 Ω donnerait environ **3,5 mA**.",
        "Pour un voyant, c'est sans importance. Pour une mesure, on trie les JFET, ou on ajuste RS avec un potentiomètre.",
      ]),
      qcm("RS = 0 dans une source de courant à JFET. Le courant vaut…", ["IDSS", "Zéro", "VP / RS", "Infini"], 0,
        "Sans RS, VGS = 0 : c'est la définition de IDSS."),
      bilan(
        "**VGS = −ID × RS** : la source s'autopolarise.",
        "Méthode : √(ID / IDSS) → VGS → **RS = |VGS| / ID**.",
        "Le courant obtenu dépend encore de l'exemplaire, mais moins.",
      ),
    ],
  },
  {
    ref: "3.3C",
    section: 3,
    title: "Mesurer IDSS et VP",
    minutes: 9,
    goal: "Trouver au multimètre les deux paramètres d'un JFET inconnu, pour le trier ou calculer sa résistance de source.",
    ecrans: [
      notion("IDSS : la grille sur la source", [
        "Relie grille et source, mets l'ampèremètre en série dans le drain, et alimente sous 5 à 10 V (assez pour la saturation).",
        "Le courant lu est **IDSS**. Mesure vite : le JFET chauffe et son courant dérive un peu.",
      ]),
      notion("VP : une très grande RS", [
        "Mets une résistance de **1 MΩ** dans la source, grille au bas de la résistance. Le courant devient minuscule, donc le JFET est presque pincé.",
        "La tension aux bornes de RS est alors presque égale à **|VP|**. Il suffit de la lire au voltmètre.",
      ]),
      calcul("On lit 1,46 V sur la résistance de 1 MΩ. Quel courant traverse le JFET ?", 1.46e-6, "A",
        "I = U / R.",
        ["1,46 V / 1 MΩ.", "I ≈ **1,5 µA** : quasi pincé, donc VP ≈ −1,46 V."], { tol: 0.03 }),
      exemple("Trier quatre JFET", "On mesure IDSS = 4,1 / 5,3 / 7,8 / 5,1 mA et |VP| ≈ 1,3 / 1,6 / 2,3 / 1,5 V.", [
        "Les deux du milieu de la série (5,3 mA, 1,6 V et 5,1 mA, 1,5 V) sont les plus proches.",
        "Ce sont eux qu'on garde pour la paire J1-J2 de l'antenne active : ils passeront le même courant au même VGS.",
        "Les deux autres serviront de sources de courant simples, où l'écart ne gêne pas.",
      ]),
      calcul("Un JFET mesuré à IDSS = 6 mA et VP = −2 V doit fournir 1,5 mA. Quelle RS ?", (2 * (1 - 0.5)) / 1.5e-3, "Ω",
        "√(1,5 / 6) = 0,5.",
        ["VGS = −2 × (1 − 0,5) = −1 V.", "RS = 1 V / 1,5 mA ≈ **667 Ω** (680 Ω)."], { tol: 0.03 }),
      qcm("Pour mesurer IDSS, il faut absolument…", ["Que VDS dépasse |VP|", "Que la grille soit à +1 V", "Une résistance de 1 MΩ dans le drain", "Un courant de grille de 1 mA"], 0,
        "Sinon le JFET est en région ohmique et le courant dépend de VDS."),
      bilan(
        "**IDSS** : grille sur source, ampèremètre dans le drain, VDS de quelques volts.",
        "**VP** : RS = 1 MΩ, la tension sur RS ≈ |VP|.",
        "On trie les JFET pour former des paires appariées.",
      ),
    ],
  },
  {
    ref: "3.3D",
    section: 3,
    title: "Les limites de la source à JFET",
    minutes: 9,
    goal: "Connaître la tension minimale, la puissance et la dérive en température d'une source de courant à JFET.",
    ecrans: [
      notion("La marge minimale", [
        "Sous **VDS ≈ |VP|** (plus la chute dans RS), le JFET quitte la saturation et entre en région ohmique : le courant chute avec la tension.",
        "C'est la **compliance** de la source : la plage de tension sur la charge pour laquelle elle tient son courant.",
      ]),
      calcul("Voyant à 2 mA, batterie à 14 V, LED de 2 V, RS = 270 Ω. Puissance dissipée par le JFET ?", (14 - 2 - 0.54) * 2e-3, "W",
        "Le JFET porte la batterie moins la LED et RS (0,54 V).",
        ["VDS = 14 − 2 − 0,54 ≈ 11,5 V.", "P = 11,5 × 2 mA ≈ **23 mW**, sans souci pour un boîtier TO-92."], { tol: 0.03 }),
      notion("Et la température ?", [
        "Deux effets se contrarient : la mobilité des porteurs baisse quand le JFET chauffe (le courant diminue), et la tension de pincement bouge dans l'autre sens.",
        "Il existe un courant de repos où les deux s'équilibrent : la source y est presque insensible à la température. Pour un voyant, on ne le cherche pas ; pour un instrument, si.",
        "Le **courant de fuite** de grille, lui, **double à peu près tous les 10 °C**.",
      ]),
      calcul("Une grille fuit de 50 pA à 25 °C. Quelle fuite à 65 °C ?", 50e-12 * 16, "A",
        "40 °C de plus, c'est quatre doublements.",
        ["2⁴ = 16.", "50 pA × 16 = **800 pA**."]),
      radio("Le module « voyant de marche »", [
        "Une LED jaune, un JFET et une RS de 270 Ω, en série sur la batterie : le voyant brille pareil à 14 V et à 9 V, pour **2 mA** seulement.",
        "Avec une résistance, il aurait fallu choisir entre un voyant trop pâle en fin de batterie et un voyant qui gaspille en début.",
      ]),
      qcm("Le voyant baisse d'éclat quand la batterie tombe à 3 V. Pourquoi ?", ["Le JFET n'a plus assez de VDS : il est sorti de la saturation", "La LED a vieilli", "RS a changé de valeur", "Le JFET chauffe trop"], 0,
        "Sous 2 V de LED plus environ 1,5 V de marge, la source ne tient plus son courant."),
      bilan(
        "Compliance : il faut **VDS ≳ |VP|** pour que la source tienne.",
        "Puissance du JFET : **VDS × ID**.",
        "La fuite de grille **double tous les 10 °C**.",
      ),
    ],
  },
];
