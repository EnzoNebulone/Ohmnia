/** Section 2 · L'antenne active : un suiveur à JFET qui ne charge pas le fouet. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const ANTENNE_3: Lecon[] = [
  {
    ref: "3.2A",
    section: 2,
    title: "Le fouet qui ne supporte rien",
    minutes: 9,
    goal: "Comprendre pourquoi une petite antenne fouet demande un étage d'entrée à très haute impédance.",
    ecrans: [
      radio("Sans le grand fil", [
        "À la maison, la radio du niveau 1 captait sur un long fil tendu dans le jardin. En balade, il ne reste qu'un **fouet télescopique de 50 cm**.",
        "Un fouet aussi court devant la longueur d'onde (plusieurs centaines de mètres en ondes moyennes) se comporte comme une **source derrière un tout petit condensateur**, de l'ordre de **8 pF**.",
      ]),
      calcul("Quelle impédance présente un condensateur de 8 pF à 1 MHz ?", 1 / (2 * Math.PI * 1e6 * 8e-12), "Ω",
        "Xc = 1 / (2π × f × C).",
        ["Xc = 1 / (2π × 10⁶ × 8 × 10⁻¹²).", "Xc ≈ **20 kΩ**."], { tol: 0.03 }),
      notion("Un diviseur caché", [
        "Cette réactance de 20 kΩ forme un **diviseur** avec ce que l'on branche derrière. Une entrée de 2 kΩ ne garde qu'environ **un dixième** du signal.",
        "Pour tout garder, l'étage qui suit le fouet doit présenter **bien plus** que 20 kΩ : au moins 1 MΩ.",
        "Le suiveur à bipolaire du niveau 2, avec son pont de base, plafonnait vers 50 kΩ. Il faut mieux.",
      ]),
      qcm("Quel étage d'entrée garde le plus de signal du fouet ?", ["Un suiveur à JFET, grille tenue par 10 MΩ", "Un suiveur à bipolaire avec un pont de 10 kΩ", "Une résistance de 1 kΩ vers la masse", "Le circuit accordé du niveau 1 en direct"], 0,
        "La grille d'un JFET ne consomme presque rien : seule la résistance de 10 MΩ charge le fouet."),
      calcul("La résistance de 10 MΩ et les 8 pF du fouet forment un passe-haut. Quelle est sa fréquence de coupure ?", 1 / (2 * Math.PI * 10e6 * 8e-12), "Hz",
        "f = 1 / (2π × R × C).",
        ["f = 1 / (2π × 10⁷ × 8 × 10⁻¹²).", "f ≈ **2 kHz** : très en dessous des ondes moyennes, tout passe."], { tol: 0.03 }),
      piege("La grille doit quand même voir la masse", [
        "On pourrait être tenté de relier le fouet directement à la grille, sans rien d'autre. Mais la grille a besoin d'un **chemin continu** vers sa tension de repos, sinon elle dérive au gré des charges électrostatiques.",
        "La résistance de 10 MΩ vers la masse donne ce chemin, sans charger le signal.",
      ]),
      bilan(
        "Un fouet court ≈ une source derrière **quelques pF**, soit **≈ 20 kΩ à 1 MHz**.",
        "L'étage qui suit doit présenter **bien plus** : on vise le mégohm.",
        "La grille garde un chemin continu : **10 MΩ vers la masse**.",
      ),
    ],
  },
  {
    ref: "3.2B",
    section: 2,
    title: "Le JFET : IDSS et pincement",
    minutes: 10,
    goal: "Calculer le courant d'un JFET avec sa loi, et mesurer combien ses paramètres varient d'un exemplaire à l'autre.",
    ecrans: [
      notion("La loi du JFET", [
        "Un JFET N conduit **IDSS** à VGS = 0. Plus la grille descend sous la source, plus le canal se resserre, jusqu'à **VP** où il est fermé.",
        "Entre les deux, le courant suit une parabole. Le JFET de l'établi (J113) a environ **IDSS = 5 mA** et **VP = −1,5 V**.",
      ], { schema: "fet-courbe", formule: "ID = IDSS × (1 − VGS / VP)²" }),
      calcul("JFET : IDSS = 8 mA, VP = −2 V. Courant à VGS = −0,5 V ?", 8e-3 * 0.75 * 0.75, "A",
        "1 − VGS / VP = 1 − 0,25.",
        ["1 − (−0,5) / (−2) = 0,75.", "ID = 8 mA × 0,75² = **4,5 mA**."]),
      calcul("Même JFET. Quel VGS donne 2 mA ? (réponse négative)", -1, "V",
        "Cherche d'abord (1 − VGS / VP) = √(ID / IDSS).",
        ["√(2 / 8) = 0,5, donc VGS / VP = 0,5.", "VGS = 0,5 × (−2) = **−1 V**."]),
      notion("La dispersion, grande faiblesse du FET", [
        "Une même référence de JFET annonce un IDSS qui peut aller **du simple au quintuple**, et un VP de −0,5 à −3 V. Un MOSFET a un seuil dispersé lui aussi, de 1 à 3 V.",
        "Le VBE du bipolaire, lui, vaut 0,65 V à quelques dizaines de millivolts près. Avec un FET, **on ne conçoit jamais un montage qui dépend d'une valeur précise** de IDSS, VP ou Vth.",
      ]),
      qcm("Deux JFET de la même référence, au même VGS = −0,8 V, donnent 1,2 mA et 3,9 mA. C'est…", ["Normal : la dispersion est grande", "Le signe que l'un est grillé", "Impossible", "Dû à la température seule"], 0,
        "D'un exemplaire à l'autre, IDSS et VP varient beaucoup : le courant aussi."),
      exemple("Deux JFET, une même grille", "JFET A : IDSS = 3 mA, VP = −1 V. JFET B : IDSS = 9 mA, VP = −2,5 V. Grille à −0,6 V.", [
        "A : 1 − 0,6 / 1 = 0,4 ; ID = 3 × 0,16 = **0,48 mA**.",
        "B : 1 − 0,6 / 2,5 = 0,76 ; ID = 9 × 0,58 = **5,2 mA**.",
        "Un facteur dix entre deux pièces « identiques » : il faudra des montages qui encaissent cette dispersion.",
      ]),
      bilan(
        "**ID = IDSS (1 − VGS / VP)²**, pour VGS entre VP et 0.",
        "IDSS et VP varient énormément d'un exemplaire à l'autre.",
        "Un bon montage à FET ne dépend pas de leur valeur exacte.",
      ),
    ],
  },
  {
    ref: "3.2C",
    section: 2,
    title: "Le suiveur de source",
    minutes: 11,
    goal: "Calculer la tension, le gain et l'impédance de sortie d'un suiveur à JFET.",
    ecrans: [
      notion("La source suit la grille", [
        "Drain au +, charge RS entre la source et la masse, signal sur la grille : c'est le **suiveur de source**, cousin du suiveur d'émetteur.",
        "La source se tient à **VG − VGS**. Pour un JFET N, VGS est négatif : la source se place **au-dessus** de la grille, de quelques centaines de millivolts.",
      ], { schema: "fet-suiveur", formule: "VS = VG − VGS" }),
      notion("Un gain un peu faible", [
        "La pente du FET, sa **transconductance** gm, dit de combien varie ID quand VGS bouge d'un volt. Pour un JFET : **gm = 2 √(IDSS × ID) / |VP|**.",
        "Le gain du suiveur vaut **gm RS / (1 + gm RS)** : proche de 1 seulement si gm RS est grand. Son impédance de sortie vaut environ **1 / gm**.",
      ], { formule: "G = gm RS / (1 + gm RS)" }),
      calcul("JFET : IDSS = 5 mA, VP = −1,5 V, au repos à ID = 1,25 mA. Transconductance gm ?", (2 * Math.sqrt(5e-3 * 1.25e-3)) / 1.5, "S",
        "√(5 mA × 1,25 mA) = 2,5 mA.",
        ["gm = 2 × 2,5 mA / 1,5 V.", "gm ≈ **3,3 mS**."], { tol: 0.03 }),
      calcul("Avec ce gm et RS = 1 kΩ, quel est le gain du suiveur ?", 3.333 / 4.333, "",
        "gm RS = 3,3.",
        ["G = 3,33 / (1 + 3,33).", "G ≈ **0,77** : on perd presque un quart du signal."], { tol: 0.03 }),
      labo("Le suiveur d'antenne", "jfet-suiveur", "Change la résistance de source, puis remplace-la par une source de courant. Regarde le gain et l'écart entre grille et source.", { but: "fidele", texte: ["Trouve le réglage où le gain dépasse 0,98 et où la source reste à moins de 0,1 V de la grille."] }),
      qcm("Un suiveur à JFET avec gm = 3,3 mS a une impédance de sortie d'environ…", ["300 Ω", "3,3 Ω", "3,3 kΩ", "10 MΩ"], 0,
        "Zout ≈ 1 / gm = 1 / 3,3 mS ≈ 300 Ω : bien plus que le suiveur d'émetteur, mais très loin des 20 kΩ du fouet."),
      bilan(
        "Suiveur de source : **VS = VG − VGS** ; avec un JFET N, VS est un peu au-dessus de VG.",
        "JFET : **gm = 2 √(IDSS ID) / |VP|**, quelques mS seulement.",
        "Gain = **gm RS / (1 + gm RS)**, impédance de sortie ≈ **1 / gm**.",
      ),
    ],
  },
  {
    ref: "3.2D",
    section: 2,
    title: "L'antenne active complète",
    minutes: 11,
    goal: "Rendre le suiveur fidèle et indépendant de la dispersion avec un second JFET apparié en source de courant.",
    ecrans: [
      notion("Une charge infinie", [
        "Le gain du suiveur vaut gm RS / (1 + gm RS). Pour qu'il touche 1, il faudrait une RS **énorme**… qui ne laisserait passer aucun courant.",
        "La solution : remplacer RS par une **source de courant**, dont la résistance vue par le signal est presque infinie. Un second JFET, grille reliée à sa propre source, fait exactement cela : il impose son IDSS.",
      ], { schema: "jfet-antenne" }),
      exemple("Pourquoi les deux JFET doivent être jumeaux", "J1 suit, J2 impose le courant. Tous deux sont dans le même boîtier double, appariés.", [
        "J2 a sa grille sur sa source : il fait passer **son** IDSS.",
        "Ce même courant traverse J1. Comme J1 a le même IDSS, il le fait passer avec **VGS1 = 0**.",
        "Donc **VS = VG** : la sortie recopie la grille sans décalage, et le gain est très proche de 1.",
      ]),
      qcm("On monte deux JFET non appariés : J2 a un IDSS deux fois plus petit que J1. Que fait J1 ?", ["Il prend un VGS négatif pour réduire son courant : la sortie se décale au-dessus de la grille", "Il sature et coupe le signal", "Il conduit le double", "Rien ne change"], 0,
        "J1 doit faire passer le courant de J2, plus petit que son IDSS : sa grille descend sous sa source, et VS = VG − VGS > VG."),
      radio("Le module « antenne active »", [
        "Le fouet attaque la grille de J1, tenue à la masse par **10 MΩ**. J1 et J2 forment le suiveur, alimenté par la batterie de 12 V.",
        "La sortie, à basse impédance, part vers le **sélecteur de source** (section 5), puis vers le circuit accordé de la radio. Section 4 : on y ajoutera un peu de gain.",
      ], { schema: "jfet-antenne" }),
      calcul("Le module consomme l'IDSS des JFET, 5 mA, en plus des 80 mA de la radio. Quelle autonomie avec 2 000 mAh ?", 2000 / 85, "h",
        "Additionne les courants.",
        ["80 + 5 = 85 mA.", "2 000 / 85 ≈ **23,5 h**."], { tol: 0.03 }),
      piege("L'électricité statique", [
        "Un fouet dressé ramasse des charges : un toucher de doigt sec peut porter plusieurs kilovolts. La jonction de grille d'un JFET encaisse mieux qu'un oxyde de MOSFET, mais pas indéfiniment.",
        "On ajoute souvent une petite résistance en série avec la grille et deux diodes vers les rails pour écouler les décharges.",
      ]),
      bilan(
        "Une **source de courant** en charge rend le suiveur presque parfait.",
        "Deux JFET **appariés** : J2 impose IDSS, J1 le passe à **VGS = 0**, donc **VS = VG**.",
        "Le module antenne active ne charge plus le fouet et nourrit le sélecteur.",
      ),
    ],
  },
];
