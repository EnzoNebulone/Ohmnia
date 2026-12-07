/** Section 1.10 du livre : marquages déroutants et composants minuscules, puis exercices de fin de chapitre. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const S110: Lecon[] = [
  {
    ref: "1.10",
    section: 10,
    title: "Marquages déroutants et composants CMS",
    minutes: 12,
    goal: "Lire les marquages des condensateurs, résistances et circuits intégrés sans tomber dans leurs pièges, et connaître les contraintes des composants montés en surface.",
    ecrans: [
      notion("Une joyeuse confusion", [
        "Sur l'établi, les marquages des composants sont un vrai casse-tête. Les **condensateurs** sont les pires : ils indiquent rarement l'**unité**, alors qu'ils couvrent **12 ordres de grandeur** (du picofarad au farad), et les céramiques CMS ne portent **aucun marquage**.",
        "Pire, deux conventions cohabitent : « 470 » peut vouloir dire **470 pF** (valeur entière) ou **47 × 10⁰ = 47 pF** (notation à exposant). Le livre montre deux condensateurs marqués « 470K » : l'un fait 47 pF, l'autre 470 pF. Et le **K** n'est pas « kilo » : c'est la **tolérance de 10 %**.",
      ]),
      notion("Le code à trois chiffres", [
        "La convention la plus répandue aujourd'hui : **deux chiffres significatifs puis le nombre de zéros**. Pour les condensateurs, l'unité est le **picofarad** : 104 = 10 suivi de 4 zéros = 100 000 pF = **100 nF**.",
        "Même code pour les **résistances CMS**, en ohms : 472 = **4,7 kΩ**. Les résistances à 1 % utilisent **quatre chiffres** : 1002 = 100 suivi de 2 zéros = **10 kΩ**.",
        "La lettre **R** sert de virgule : 4R7 = **4,7 Ω**. Les bobines CMS se lisent en **µH** : 2R2 = 2,2 µH. Lettres de tolérance : F = 1 %, G = 2 %, J = 5 %, K = 10 %, M = 20 %.",
      ], { schema: "cms" }),
      calcul("Un condensateur porte « 223 ». Quelle valeur, en farads ?", 22e-9, "F",
        "22 suivi de 3 zéros, en pF.",
        ["22 000 pF.", "= **22 nF**."]),
      notion("Le piège du code de date", [
        "Un circuit intégré porte une référence (UA7812, un régulateur +12 V) et un **code de date** à quatre chiffres, année puis semaine : **7924** = 24ᵉ semaine de 1979.",
        "Problème : « 7924 » est aussi une référence valide, celle d'un **régulateur −24 V** ! Même piège pour une résistance marquée d'un code qui peut se lire 7,32 kΩ à 1 % ou 85,0 kΩ à 5 %.",
        "Et plus les composants rétrécissent, moins il y a de place : les fabricants inventent un **code court** propre à chaque boîtier. Un même amplificateur opérationnel s'appelle « A78A », « A77 » ou simplement « A » selon le boîtier. Il faut la **fiche technique**.",
      ]),
      labo("Décode les marquages", "marquage", "Trouve la bonne valeur pour **5 marquages d'affilée**.", { but: "serie" }),
      notion("Les CMS : la joie et la peine", [
        "Les composants montés en surface (**CMS**, SMT en anglais) sont excellents électriquement : **faible inductance**, compacts. Mais ils sont presque impossibles à câbler sur une plaque d'essai, contrairement aux composants **traversants** (résistances à pattes axiales, circuits en boîtier **DIP**).",
        "Le plus petit format, « **01005** » (0402 en métrique), mesure **0,4 × 0,2 mm** : à peine plus épais qu'un cheveu, impossible à distinguer de la poussière. Les boîtiers les plus denses n'ont même plus de pattes, juste des **billes** dessous (BGA), qui exigent un four de refusion.",
        "Astuce : de petits **adaptateurs** transforment un circuit CMS en faux boîtier DIP. Et presque tout existe en CMS : connecteurs, interrupteurs, ajustables, bobines, quartz, fusibles…",
      ]),
      calcul("Une résistance 01005 mesure 0,4 mm × 0,2 mm. Combien en faut-il, côte à côte dans le sens de la longueur, pour couvrir 1 cm ?", 25, "",
        "1 cm = 10 mm.",
        ["10 / 0,4 = **25** résistances."]),
      piege("Toujours mesurer en cas de doute", [
        "Un condensateur sans marquage, une référence ambiguë : **mesure-le** (multimètre avec capacimètre, pont RLC) ou garde-le dans son sachet étiqueté. Ne range jamais des CMS en vrac.",
      ]),
      qcm("Un condensateur céramique est marqué « 471K ». Que vaut-il ?", ["471 kF", "470 kΩ", "470 pF à 10 %", "47 pF à 1 %"], 2,
        "47 suivi d'un zéro = 470 pF ; K = tolérance 10 %."),
      bilan(
        "Code à 3 chiffres : **2 chiffres + nombre de zéros** ; pF pour les condensateurs, Ω pour les résistances, µH pour les bobines.",
        "**R** = virgule ; lettre finale = **tolérance** (K = 10 %), pas un multiplicateur.",
        "Méfie-toi des **codes de date** qui ressemblent à des références.",
        "**CMS** : excellents électriquement, pénibles à prototyper (01005 = 0,4 × 0,2 mm).",
      ),
    ],
  },
  {
    ref: "1.10 B",
    section: 10,
    title: "Exercices de fin de chapitre",
    minutes: 18,
    goal: "Réinvestir tout le chapitre sur les exercices supplémentaires du livre : Norton, filtres audio, filtre passe-bande et sonde ×10.",
    ecrans: [
      notion("La revue du chapitre, de A à H", [
        "Le livre résume le chapitre en huit points : **tension et courant** (lois des nœuds et des mailles) ; **signaux** ; **résistances** et loi d'Ohm ; **diviseurs** et **Thévenin** ; **condensateurs** et constante de temps RC ; **bobines** et transformateurs ; **impédance** et réactance, filtres ; **diodes** et redresseurs.",
        "Ces exercices les mobilisent tous. Prends ton temps : c'est l'épreuve finale du niveau.",
      ]),
      exemple("Exercice 1.37 : l'équivalent de Norton", "Un diviseur 10 kΩ / 10 kΩ sur une pile de 10 V. Trouve son équivalent de Norton (une source de courant en parallèle avec une résistance), puis vérifie avec une charge de 5 kΩ.", [
        "Thévenin d'abord : V_Th = 10 × 10k / 20k = **5 V** ; R_Th = 10k ∥ 10k = **5 kΩ**.",
        "Norton : courant de court-circuit **I_N = V_Th / R_Th = 1 mA**, en parallèle avec **R_N = 5 kΩ**.",
        "Charge de 5 kΩ : elle est en parallèle avec R_N, soit 2,5 kΩ ; tension = 1 mA × 2,5 kΩ = **2,5 V**.",
        "Avec le vrai circuit : 10k en bas ∥ 5k = 3,33 kΩ ; V = 10 × 3,33 / 13,33 = **2,5 V**. Même résultat.",
      ], { schema: "thevenin" }),
      calcul("Même circuit, chargé cette fois par 10 kΩ. Quelle tension de sortie (avec Norton) ?", 1e-3 * (1 / (1 / 5000 + 1 / 10000)), "V",
        "V = I_N × (R_N ∥ R_charge).",
        ["5k ∥ 10k = 3,33 kΩ.", "V = 1 mA × 3,33 kΩ = **3,33 V**."], { tol: 0.02 }),
      exemple("Exercice 1.39 : le filtre anti-ronflement", "Concevoir un filtre « anti-rumble » pour l'audio : il laisse passer au-dessus de 20 Hz (point à −3 dB à 10 Hz). Source parfaite, charge d'au moins 10 kΩ.", [
        "Il faut un **passe-haut** RC.",
        "La charge (10 kΩ minimum) ne doit pas perturber le filtre : son pire cas vaut R, donc **R ≤ 1 kΩ** (facteur 10).",
        "C = 1 / (2π × 10 × 1 000) ≈ **16 µF**.",
      ], { schema: "passe-haut" }),
      calcul("Exercice 1.40 : filtre « anti-crachotement » (passe-bas à −3 dB à 10 kHz), mêmes source et charge. Avec R = 1 kΩ, quelle capacité ?", 1 / (2 * Math.PI * 1e4 * 1000), "F",
        "C = 1 / (2π f R).",
        ["C = 1 / (2π × 10 000 × 1 000).", "C ≈ **15,9 nF** (on prendra 15 nF)."], { tol: 0.05 }),
      qcm("Exercice 1.41 : on veut une réponse qui vaut 0,5 aux basses fréquences et monte à 1 aux hautes (« accentuation des aigus »). Quel circuit ?", ["Un passe-bas RC", "Un diviseur R/R dont la résistance du haut est shuntée par un condensateur", "Un circuit LC série", "Une diode et un RC"], 1,
        "En basse fréquence, le condensateur est ouvert : diviseur par 2. En haute fréquence, il court-circuite la résistance du haut : gain 1."),
      exemple("Exercice 1.42 : un passe-bande RC", "Concevoir un passe-bande de f1 à f2, en évitant que le second étage charge le premier.", [
        "Un **passe-haut** (coude f1) suivi d'un **passe-bas** (coude f2), avec f1 ≪ f2.",
        "Le second étage doit avoir une impédance **10 fois plus grande** que le premier : si R1 = 1 kΩ, alors R2 = 10 kΩ.",
        "C1 = 1/(2π f1 R1) et C2 = 1/(2π f2 R2). C'est exactement l'exercice 1.24 (100 Hz à 10 kHz : 1k et 1,6 µF, puis 10k et 1,6 nF).",
      ]),
      notion("Exercice 1.44 : la sonde ×10", [
        "Un oscilloscope a une entrée de **1 MΩ en parallèle avec 20 pF** ; le câble de la sonde ajoute **100 pF**. On veut une sonde qui divise par **10 à toutes les fréquences**, continu compris, et qui charge **10 fois moins** le circuit mesuré.",
        "En continu : un diviseur résistif, **9 MΩ** dans la pointe et 1 MΩ dans le scope.",
        "Aux hautes fréquences, ce sont les **capacités** qui divisent. Pour le même rapport, il faut **Rp·Cp = Rs·Cs** : Cp = 1 MΩ × 120 pF / 9 MΩ ≈ **13,3 pF** en parallèle sur les 9 MΩ. C'est la sonde **compensée**.",
      ]),
      labo("Compense la sonde", "sonde", "Règle le condensateur de la pointe pour que le carré de 1 kHz soit **parfaitement net**.", {
        but: "compense",
        texte: ["Les vraies sondes ont une petite vis pour ce réglage, et chaque oscilloscope fournit un signal carré pour le faire."],
      }),
      calcul("Vue du circuit mesuré, quelle capacité présente la sonde compensée (13,3 pF en série avec 120 pF) ?", 1 / (1 / 13.33e-12 + 1 / 120e-12), "F",
        "Condensateurs en série : 1/C = 1/C1 + 1/C2.",
        ["1/C = 1/13,3 + 1/120 pF⁻¹.", "C ≈ **12 pF**, en parallèle avec **10 MΩ**.", "Sans sonde ×10, le circuit verrait 1 MΩ et 120 pF : dix fois pire."], { tol: 0.04 }),
      radio("Niveau 1 terminé : ta radio est prête", [
        "Alimentation, voyant, accord LC, détecteur à diode et RC, façade : tous les modules passifs de ta radio AM sont en place, et tu sais les mesurer avec une sonde ×10 bien réglée.",
        "Prochaine étape au **niveau 2** : les **transistors**, pour construire l'**amplificateur audio** qui fera enfin chanter le haut-parleur.",
      ], { schema: "radio-plan" }),
      bilan(
        "**Norton** : I_N = V_Th / R_Th, en parallèle avec R_Th.",
        "Filtres audio : anti-ronflement (passe-haut 10 Hz) et anti-crachotement (passe-bas 10 kHz), **R ≤ charge / 10**.",
        "Passe-bande : passe-haut puis passe-bas, impédances **×10** d'un étage à l'autre.",
        "Sonde ×10 compensée : **Rp·Cp = Rs·Cs** (9 MΩ et 13,3 pF).",
      ),
    ],
  },
];
