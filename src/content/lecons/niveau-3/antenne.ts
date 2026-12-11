/** Section 2 · L'antenne active : un suiveur à JFET qui ne charge pas le fouet. */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const ANTENNE_3: Lecon[] = [
  {
    ref: "3.2A",
    section: 2,
    title: "Un fouet à la place du grand fil",
    minutes: 7,
    goal: "Comprendre qu'une petite antenne se comporte comme une source placée derrière un minuscule condensateur.",
    ecrans: [
      rappel([
        "La **réactance** d'un condensateur : **Xc = 1 / (6,28 × f × C)**, en ohms (niveau 1, leçon 8A).",
        "La radio du niveau 1 captait les ondes moyennes, autour de 1 MHz, sur un long fil d'antenne (niveau 1, leçon 9A).",
      ]),
      radio("Sans le grand fil", [
        "À la maison, la radio captait sur un long fil tendu dans le jardin. En balade, il ne reste qu'une petite antenne télescopique de 50 cm, que l'on appelle un **fouet**.",
        "Branché à la place du grand fil, le fouet ne donne presque rien. Pourquoi ?",
      ]),
      notion("Une source derrière un tout petit condensateur", [
        "Un fouet de 50 cm capte bien une tension. Mais il la délivre comme à travers un **condensateur minuscule** : environ **8 pF**.",
        "Tout ce que l'on branche derrière doit se contenter de ce qui traverse ces 8 pF.",
        "Pour savoir ce que cela représente, on calcule leur réactance à la fréquence reçue.",
      ]),
      exemple("Un fouet plus long", "Un fouet de 1 m vaut environ 15 pF. Fréquence reçue : 1 MHz.", [
        "Xc = 1 / (6,28 × 1 000 000 × 0,000 000 000 015).",
        "6,28 × 1 000 000 × 0,000 000 000 015 ≈ 0,000 094.",
        "Xc ≈ 10 600 Ω, soit **10,6 kΩ**.",
      ]),
      calcul("Fouet de la radio nomade : 8 pF, à 1 MHz. Quelle est sa réactance ?", 1 / (6.28 * 1e6 * 8e-12), "Ω",
        "Xc = 1 / (6,28 × 1 000 000 × 0,000 000 000 008).",
        ["6,28 × 1 000 000 × 0,000 000 000 008 ≈ 0,000 05.", "Xc ≈ 20 000 Ω, soit **20 kΩ**."], { tol: 0.04 }),
      qcm("On raccourcit le fouet : il ne vaut plus que 4 pF. Que devient sa réactance ?", [
        "Elle double : environ 40 kΩ",
        "Elle est divisée par deux",
        "Elle ne change pas",
        "Elle tombe à zéro",
      ], 0, "Un condensateur plus petit s'oppose davantage au signal."),
      radio("Dans la radio nomade", [
        "Le fouet se comporte comme une source placée derrière 20 kΩ. C'est beaucoup : tout dépend maintenant de ce que l'on branche derrière.",
      ]),
      fin("Que reste-t-il du signal, selon ce que l'on branche derrière le fouet ?",
        "Un fouet court = une source derrière **quelques picofarads**.",
        "8 pF à 1 MHz : une réactance de **20 kΩ**.",
        "Plus le fouet est court, plus cette réactance est grande.",
      ),
    ],
  },
  {
    ref: "3.2B",
    section: 2,
    title: "Le diviseur caché",
    minutes: 7,
    goal: "Calculer la part du signal du fouet qui arrive à l'étage suivant, selon sa résistance d'entrée.",
    ecrans: [
      rappel([
        "Pont diviseur : la sortie garde la fraction **R2 / (R1 + R2)** de l'entrée (niveau 1, leçon 2I).",
        "Le fouet se comporte comme une source derrière 20 kΩ (leçon 3.2A).",
        "Le suiveur à pont de base du niveau 2 présente environ 54 kΩ à sa source (niveau 2, leçon 2.3G).",
      ]),
      radio("Un signal qui fond", [
        "Le club branche le fouet sur l'entrée de la radio, qui présente environ 2 kΩ. Le signal mesuré est dix fois plus faible que prévu.",
      ]),
      notion("Un pont diviseur que personne n'a dessiné", [
        "Les 20 kΩ du fouet et la **résistance d'entrée** de l'étage suivant forment un pont diviseur.",
        "L'étage ne reçoit que la fraction **Rentrée / (20 kΩ + Rentrée)** du signal capté. C'est une approximation, suffisante pour choisir.",
      ], { formule: "part reçue ≈ Rentrée / (Xc + Rentrée)" }),
      exemple("Une entrée de 2 kΩ", "Fouet : 20 kΩ. Entrée de la radio : 2 kΩ.", [
        "Part reçue = 2 / (20 + 2) = 2 / 22.",
        "Soit **9 %** : plus des neuf dixièmes du signal sont perdus.",
      ]),
      calcul("Avec le suiveur du niveau 2, qui présente 54 kΩ : quelle part du signal reçoit-il, en pour cent ?", 100 * 54 / 74, "%",
        "54 / (20 + 54), puis multiplie par 100.",
        ["54 / 74 ≈ 0,73.", "Part reçue ≈ **73 %** : mieux, mais un quart du signal manque encore."], { tol: 0.03 }),
      calcul("Avec une entrée de 10 MΩ, soit 10 000 kΩ : quelle part, en pour cent ?", 100 * 10000 / 10020, "%",
        "10 000 / (20 + 10 000), puis multiplie par 100.",
        ["10 000 / 10 020 ≈ 0,998.", "Part reçue ≈ **99,8 %** : tout le signal est là."], { tol: 0.005 }),
      notion("Il faut une entrée qui ne prend rien", [
        "Pour garder le signal du fouet, l'étage d'entrée doit présenter **bien plus** que 20 kΩ : on vise le mégohm.",
        "La grille d'un FET ne prend aucun courant continu. C'est exactement le composant qu'il faut.",
      ]),
      qcm("Quel étage d'entrée garde le plus de signal du fouet ?", [
        "Un FET dont la grille est tenue par 10 MΩ",
        "Un suiveur à transistor bipolaire, pont de 10 kΩ",
        "Une résistance de 1 kΩ vers la masse",
        "Le circuit accordé du niveau 1, branché en direct",
      ], 0, "Seule la résistance de 10 MΩ charge le fouet."),
      radio("Dans la radio nomade", [
        "Le fouet ira sur la grille d'un JFET. Un étage placé ainsi au pied de l'antenne, pour ne rien lui prendre, forme une **antenne active**.",
      ]),
      fin("La grille ne prend rien. Peut-on la laisser reliée au fouet, sans rien d'autre ?",
        "Le fouet et l'entrée forment un **diviseur** : part reçue ≈ Rentrée / (Xc + Rentrée).",
        "2 kΩ : 9 %. 54 kΩ : 73 %. 10 MΩ : 99,8 %.",
        "**Antenne active** : un étage à très haute résistance d'entrée, au pied de l'antenne.",
      ),
    ],
  },
  {
    ref: "3.2C",
    section: 2,
    title: "Tenir la grille : 10 MΩ vers la masse",
    minutes: 7,
    goal: "Savoir pourquoi la grille a besoin d'une résistance vers la masse, et vérifier qu'elle ne coupe pas le signal.",
    ecrans: [
      rappel([
        "Une grille laissée en l'air garde sa charge et ramasse les parasites : il lui faut une **résistance de rappel** (leçon 3.1E).",
        "Un condensateur en série suivi d'une résistance forme un **passe-haut** : fc = 1 / (6,28 × R × C) (niveau 1, leçon 8E).",
      ]),
      radio("Une grille au bout d'un condensateur", [
        "Le fouet se comporte comme un condensateur : il ne laisse passer aucun courant continu. Reliée à lui seul, la grille est en l'air.",
      ]),
      notion("Un chemin continu pour la grille", [
        "On relie la grille à la masse par une très grande résistance : **10 MΩ**.",
        "En continu, elle fixe la grille à **0 V**. Pour le signal, elle ne prend presque rien : c'est elle, la résistance d'entrée de 10 MΩ de la leçon précédente.",
      ]),
      notion("Un passe-haut à surveiller", [
        "Les 8 pF du fouet, puis 10 MΩ vers la masse : c'est un passe-haut. Il faut vérifier que sa fréquence de coupure est très en dessous des ondes moyennes.",
      ], { formule: "fc = 1 / (6,28 × R × C)" }),
      exemple("Avec 1 MΩ seulement", "R = 1 MΩ, C = 8 pF.", [
        "fc = 1 / (6,28 × 1 000 000 × 0,000 000 000 008).",
        "fc ≈ 20 000 Hz, soit **20 kHz**.",
        "C'est cinquante fois moins que 1 MHz : cela passerait déjà.",
      ]),
      calcul("Avec 10 MΩ et 8 pF : quelle fréquence de coupure ?", 1 / (6.28 * 10e6 * 8e-12), "Hz",
        "fc = 1 / (6,28 × 10 000 000 × 0,000 000 000 008).",
        ["6,28 × 10 000 000 × 0,000 000 000 008 ≈ 0,000 5.", "fc ≈ **2 000 Hz** : cinq cents fois sous les ondes moyennes. Tout passe."], { tol: 0.04 }),
      qcm("Pourquoi ne pas relier le fouet à la grille sans aucune résistance vers la masse ?", [
        "La grille n'aurait aucun chemin continu : sa tension dériverait",
        "Le fouet chaufferait",
        "Le signal serait trop fort",
        "La batterie se viderait",
      ], 0, "Le fouet ne laisse passer aucun courant continu : il faut la résistance pour fixer la grille."),
      radio("Dans la radio nomade", [
        "10 MΩ entre la grille et la masse : la grille est tenue à 0 V, et le fouet ne perd que 0,2 % de son signal.",
      ]),
      fin("La grille est tenue à 0 V. Quel courant le JFET laisse-t-il alors passer ?",
        "La grille a besoin d'un **chemin continu** : 10 MΩ vers la masse.",
        "Avec les 8 pF du fouet : passe-haut à **2 kHz**, sans effet à 1 MHz.",
      ),
    ],
  },
  {
    ref: "3.2D",
    section: 2,
    title: "La loi du JFET",
    minutes: 8,
    goal: "Calculer le courant d'un JFET à partir de IDSS, de Vp et de sa tension de grille.",
    ecrans: [
      rappel([
        "Un JFET laisse passer **IDSS** à VGS = 0, et se bloque à la **tension de pincement** Vp, négative (leçon 3.1F).",
        "La loi du MOSFET : le courant grandit comme un **carré** (leçon 3.1I).",
      ]),
      radio("Combien de milliampères ?", [
        "Le JFET de l'établi est un **J113**. Sa fiche annonce IDSS = 5 mA et Vp = −1,5 V environ. Le club veut prévoir son courant pour une tension de grille donnée.",
      ]),
      notion("Entre 0 et Vp : une courbe", [
        "À VGS = 0, le courant vaut IDSS. À VGS = Vp, il vaut zéro. Entre les deux, il suit une courbe, la même qu'au MOSFET.",
        "**ID = IDSS × (1 − VGS / Vp)²**.",
        "On calcule d'abord VGS / Vp : deux nombres négatifs, donc un résultat **positif**, entre 0 et 1.",
      ], { schema: "fet-courbe", formule: "ID = IDSS × (1 − VGS / Vp)²" }),
      exemple("À mi-chemin du pincement", "IDSS = 8 mA, Vp = −2 V, VGS = −1 V.", [
        "VGS / Vp = −1 / −2 = 0,5.",
        "1 − 0,5 = 0,5 ; au carré : 0,25.",
        "ID = 8 × 0,25 = **2 mA**. À mi-chemin en tension, il ne reste qu'un quart du courant.",
      ]),
      calcul("Même JFET (IDSS = 8 mA, Vp = −2 V), avec VGS = −0,5 V. Quel courant ?", 0.0045, "A",
        "VGS / Vp = 0,25 ; 1 − 0,25 = 0,75, à mettre au carré.",
        ["0,75² ≈ 0,56.", "ID = 8 × 0,56 = 4,5 mA, soit **0,004 5 A**."], { tol: 0.03 }),
      calcul("J113 : IDSS = 5 mA, Vp = −1,5 V, VGS = −0,75 V. Quel courant ?", 0.00125, "A",
        "VGS / Vp = 0,5.",
        ["1 − 0,5 = 0,5 ; au carré : 0,25.", "ID = 5 × 0,25 = 1,25 mA, soit **0,001 25 A**."], { tol: 0.03 }),
      qcm("La grille d'un JFET passe de −0,5 V à −1 V. Que fait son courant ?", [
        "Il diminue : le canal se resserre",
        "Il augmente",
        "Il ne change pas",
        "Il s'inverse",
      ], 0, "Plus la grille est négative, plus on approche du pincement."),
      radio("Dans la radio nomade", [
        "Avec une grille à −0,75 V par rapport à sa source, le J113 laisse passer 1,25 mA. En théorie.",
      ]),
      fin("En théorie seulement : deux J113 ne se ressemblent jamais.",
        "**ID = IDSS × (1 − VGS / Vp)²**, pour VGS entre Vp et 0.",
        "À mi-chemin du pincement : un quart de IDSS.",
      ),
    ],
  },
  {
    ref: "3.2E",
    section: 2,
    title: "Deux JFET jamais pareils",
    minutes: 7,
    goal: "Savoir que IDSS et Vp varient beaucoup d'un exemplaire à l'autre, et ce que cela impose aux montages.",
    ecrans: [
      rappel([
        "**ID = IDSS × (1 − VGS / Vp)²** (leçon 3.2D).",
        "Le seuil d'un MOSFET varie de 1 à 3 V selon les exemplaires (leçon 3.1D). Le VBE d'un bipolaire, lui, vaut toujours 0,65 V environ (niveau 2, leçon 2.1E).",
      ]),
      radio("Deux radios, deux résultats", [
        "Le club monte deux antennes actives identiques. Sur l'une, le JFET laisse passer 0,5 mA. Sur l'autre, 5 mA. Mêmes pièces, même référence.",
      ]),
      notion("Le mot exact : la dispersion", [
        "D'un exemplaire à l'autre d'une même référence, IDSS peut aller **du simple au quintuple**, et Vp de −0,5 à −3 V.",
        "Cette variation entre pièces « identiques » s'appelle la **dispersion**. C'est la grande faiblesse des FET.",
      ]),
      exemple("Deux JFET, la même tension de grille", "JFET A : IDSS = 3 mA, Vp = −1 V. JFET B : IDSS = 9 mA, Vp = −2,5 V. Tous deux à VGS = −0,6 V.", [
        "A : 1 − 0,6 / 1 = 0,4 ; au carré 0,16 ; ID = 3 × 0,16 = **0,48 mA**.",
        "B : 1 − 0,6 / 2,5 = 0,76 ; au carré 0,58 ; ID = 9 × 0,58 = **5,2 mA**.",
        "Dix fois plus de courant, pour deux pièces de la même boîte.",
      ]),
      calcul("Un troisième JFET : IDSS = 4 mA, Vp = −2 V, à VGS = −1 V. Quel courant ?", 0.001, "A",
        "VGS / Vp = 0,5.",
        ["1 − 0,5 = 0,5 ; au carré 0,25.", "ID = 4 × 0,25 = 1 mA, soit **0,001 A**."]),
      notion("La règle du concepteur", [
        "On ne conçoit **jamais** un montage qui compte sur une valeur précise de IDSS, de Vp ou du seuil.",
        "Les bons montages à FET s'arrangent pour fonctionner avec n'importe quel exemplaire. Les leçons suivantes en montrent deux.",
      ]),
      qcm("Deux JFET de même référence, à la même tension de grille, donnent 1,2 mA et 3,9 mA. Qu'en conclut-on ?", [
        "C'est normal : la dispersion est grande",
        "L'un des deux est grillé",
        "La mesure est fausse",
        "Ils ne sont pas de la même référence",
      ], 0, "IDSS et Vp varient beaucoup d'une pièce à l'autre."),
      radio("Dans la radio nomade", [
        "Fixer la grille à une tension choisie ne suffit pas. Il faut un montage qui trouve lui-même son point de repos.",
      ]),
      fin("Un montage peut-il régler seul le courant de son JFET ?",
        "**Dispersion** : IDSS du simple au quintuple, Vp de −0,5 à −3 V.",
        "Un bon montage à FET ne dépend pas de leur valeur exacte.",
      ),
    ],
  },
  {
    ref: "3.2F",
    section: 2,
    title: "Le suiveur de source",
    minutes: 8,
    goal: "Reconnaître un suiveur à JFET, et comprendre comment sa résistance de source règle seule le courant.",
    ecrans: [
      rappel([
        "Suiveur d'émetteur : l'émetteur recopie la base, 0,65 V plus bas, et fournit du courant (niveau 2, leçon 2.3B).",
        "VGS se mesure entre la grille et la **source** (leçon 3.1C).",
        "La contre-réaction : une hausse de la sortie réduit la commande (niveau 2, leçon 2.8A).",
      ]),
      radio("Recopier sans rien prendre", [
        "Derrière la grille, il faut un étage qui recopie le signal du fouet et sache l'envoyer dans un câble. Le suiveur faisait cela au niveau 2. Voici sa version à JFET.",
      ]),
      notion("Le montage", [
        "Le drain va au +12 V. Une résistance **RS** relie la source à la masse. Le signal entre par la grille et sort sur la **source**.",
        "C'est le **suiveur de source**. Quand la grille monte, le courant augmente, la tension sur RS monte : la source suit la grille.",
      ], { schema: "jfet-suiveur" }),
      notion("Il règle seul son courant", [
        "La grille est à 0 V. Le courant traverse RS : la source se trouve à **VS = ID × RS**, au-dessus de la masse.",
        "La grille est donc **négative par rapport à la source** : VGS = −VS. Sans aucune tension négative !",
        "Si le courant veut monter, VS monte, VGS devient plus négative, et le courant redescend. Le montage trouve seul son équilibre : c'est une **autopolarisation**.",
      ], { formule: "VS = ID × RS   et   VGS = −VS" }),
      exemple("Un J113 et 600 Ω", "On mesure 1,25 mA dans RS = 600 Ω.", [
        "VS = 0,001 25 × 600 = 0,75 V.",
        "VGS = **−0,75 V** : exactement la tension qui donne 1,25 mA à ce JFET (leçon 3.2D).",
      ]),
      calcul("Avec RS = 1 kΩ, on mesure 0,87 mA. À quelle tension se trouve la source ?", 0.87, "V",
        "VS = ID × RS.",
        ["VS = 0,000 87 × 1 000 = **0,87 V** ; la grille est à −0,87 V par rapport à elle."]),
      qcm("Dans un suiveur à JFET dont la grille est à 0 V, où se trouve la source au repos ?", [
        "Un peu au-dessus de 0 V",
        "À 0,65 V sous la grille",
        "À 12 V",
        "Exactement à 0 V",
      ], 0, "Un JFET conduit avec une grille négative par rapport à sa source : la source est donc plus haute."),
      radio("Dans la radio nomade", [
        "Avec RS, chaque exemplaire de J113 trouve son propre équilibre. La dispersion change un peu le courant, plus du simple au décuple.",
      ]),
      fin("Ce suiveur recopie-t-il vraiment tout le signal ?",
        "**Suiveur de source** : drain au +, RS sous la source, sortie sur la source.",
        "**VS = ID × RS**, et VGS = −VS.",
        "**Autopolarisation** : le montage règle seul son courant.",
      ),
    ],
  },
  {
    ref: "3.2G",
    section: 2,
    title: "Un suiveur qui perd du signal",
    minutes: 8,
    goal: "Calculer le gain et la résistance de sortie d'un suiveur de source à partir de la pente du JFET.",
    ecrans: [
      rappel([
        "Le suiveur d'émetteur a un gain très proche de 1 (niveau 2, leçon 2.3B).",
        "Suiveur de source : la sortie est prise sur RS (leçon 3.2F).",
      ]),
      radio("Un quart du signal manque", [
        "Le club mesure la sortie du suiveur à JFET : 73 % du signal de la grille. Le suiveur du niveau 2 faisait bien mieux.",
      ]),
      notion("Le mot exact : la pente", [
        "La **pente** d'un FET dit de combien de milliampères son courant change quand sa grille bouge d'un volt. On la note **gm**, en **mA/V**.",
        "Un petit JFET a une pente de 2 à 4 mA/V. C'est peu : un transistor bipolaire, au même courant, réagit dix fois plus fort.",
        "La pente se lit sur la fiche technique. Elle augmente avec le courant de repos.",
      ]),
      notion("Le gain du suiveur", [
        "Avec gm en mA/V et RS en kΩ : **gain = gm × RS / (1 + gm × RS)**.",
        "Le gain n'approche 1 que si le produit gm × RS est grand.",
      ], { formule: "gain = gm × RS / (1 + gm × RS)" }),
      exemple("Une pente de 2 mA/V", "gm = 2 mA/V, RS = 2 kΩ.", [
        "gm × RS = 2 × 2 = 4.",
        "Gain = 4 / (1 + 4) = **0,8**.",
      ]),
      calcul("Suiveur du club : gm = 2,8 mA/V, RS = 1 kΩ. Quel gain ?", 2.8 / 3.8, "",
        "gm × RS = 2,8.",
        ["Gain = 2,8 / 3,8 ≈ **0,74**."], { tol: 0.03 }),
      notion("La résistance de sortie", [
        "La sortie du suiveur se comporte comme une source derrière une résistance d'environ **1 / gm**.",
        "Avec gm en mA/V, le résultat est en kΩ.",
      ], { formule: "Rsortie ≈ 1 / gm" }),
      calcul("Avec gm = 2,8 mA/V, quelle résistance de sortie, en ohms ?", 1000 / 2.8, "Ω",
        "1 / 2,8 donne des kilo-ohms.",
        ["1 / 2,8 ≈ 0,36 kΩ, soit **360 Ω** : cinquante fois moins que les 20 kΩ du fouet."], { tol: 0.04 }),
      labo("Chercher un gain de 0,9", "jfet-suiveur", "Change la résistance de source jusqu'à obtenir un gain d'au moins **0,9**. Regarde ce que devient l'écart entre la source et la grille.", {
        but: "grand",
        texte: ["Une grande RS améliore le gain, mais réduit le courant, donc la pente.", "Et la source s'éloigne de la grille."],
      }),
      radio("Dans la radio nomade", [
        "Même avec 10 kΩ, le gain ne dépasse guère 0,9, et la sortie est décalée de plus d'un volt. Il faudrait une résistance énorme… qui laisserait passer du courant.",
      ]),
      fin("Qu'est-ce qui se comporte comme une résistance énorme, tout en laissant passer du courant ?",
        "**Pente** gm : en mA/V, quelques mA/V pour un JFET.",
        "**Gain = gm × RS / (1 + gm × RS)** : 0,74 avec 1 kΩ.",
        "**Rsortie ≈ 1 / gm** : quelques centaines d'ohms.",
      ),
    ],
  },
  {
    ref: "3.2H",
    section: 2,
    title: "Un second JFET à la place de RS",
    minutes: 8,
    goal: "Rendre le suiveur fidèle en remplaçant sa résistance de source par un JFET apparié monté en source de courant.",
    ecrans: [
      rappel([
        "Une **source de courant** impose son courant ; pour le signal, elle se comporte comme une résistance énorme (niveau 2, leçon 2.4B).",
        "Un JFET dont la grille est reliée à la source laisse passer IDSS (leçon 3.1F).",
        "Deux transistors **appariés** ont les mêmes caractéristiques (niveau 2, leçon 2.4G).",
      ]),
      radio("Une résistance énorme qui laisse passer 5 mA", [
        "Pour que le gain touche 1, il faudrait une RS immense. Une source de courant se comporte ainsi pour le signal, tout en laissant passer le courant de repos.",
      ]),
      notion("J2, la source de courant", [
        "On remplace RS par un second JFET, **J2**, dont la grille est reliée à sa propre source. Il impose son IDSS, quoi qu'il arrive au-dessus de lui.",
        "Pour le signal, J2 vaut une résistance de plusieurs dizaines de kilo-ohms : le produit gm × RS devient très grand, et le gain approche **1**.",
      ], { schema: "jfet-antenne" }),
      exemple("Pourquoi les deux JFET doivent être jumeaux", "J1 suit, J2 impose le courant. Les deux sont appariés, dans le même boîtier.", [
        "J2 a sa grille sur sa source : il fait passer **son** IDSS.",
        "Ce même courant traverse J1. Comme J1 a le même IDSS, il le laisse passer avec **VGS = 0**.",
        "Donc la source de J1 est à la même tension que sa grille : la sortie recopie l'entrée **sans décalage**.",
      ]),
      calcul("Pour le signal, J2 vaut 20 kΩ. Avec gm = 3,3 mA/V, quel est le gain du suiveur ?", 66 / 67, "",
        "gm × RS = 3,3 × 20.",
        ["gm × RS = 66.", "Gain = 66 / 67 ≈ **0,985**."], { tol: 0.01 }),
      labo("Le suiveur d'antenne", "jfet-suiveur", "Remplace la résistance de source par la source de courant. Trouve le réglage où le gain dépasse **0,98** et où la source reste à moins de 0,1 V de la grille.", {
        but: "fidele",
        texte: ["Compare avec le meilleur réglage obtenu avec une simple résistance."],
      }),
      qcm("On monte deux JFET non appariés : J2 a un IDSS deux fois plus petit que J1. Que fait J1 ?", [
        "Il prend une VGS négative pour réduire son courant : la sortie se décale au-dessus de la grille",
        "Il se bloque",
        "Il laisse passer le double",
        "Rien ne change",
      ], 0, "J1 doit laisser passer le courant de J2, plus petit que son propre IDSS."),
      radio("Dans la radio nomade", [
        "Deux JFET appariés dans un même boîtier : gain de 0,985, aucun décalage, et la dispersion n'y change rien puisque les deux pièces sont jumelles.",
      ]),
      fin("Il reste à assembler l'antenne active et à compter ce qu'elle consomme.",
        "Une **source de courant** à la place de RS : le gain approche 1.",
        "J2, grille à sa source, impose IDSS.",
        "J1 et J2 **appariés** : VGS = 0 pour J1, aucun décalage.",
      ),
    ],
  },
  {
    ref: "3.2I",
    section: 2,
    title: "Projet : l'antenne active",
    minutes: 9,
    goal: "Assembler l'antenne active, compter ce qu'elle coûte en autonomie et la protéger de l'électricité statique.",
    ecrans: [
      rappel([
        "Fouet de 8 pF, grille tenue par 10 MΩ : 99,8 % du signal arrive à la grille (leçons 3.2B et 3.2C).",
        "J1 suit, J2 impose IDSS = 5 mA : gain de 0,985, résistance de sortie d'environ 1 / gm (leçons 3.2G et 3.2H).",
        "Autonomie = réserve / courant : 25 h à 80 mA (leçon 3.1A).",
      ]),
      radio("Le module « Antenne active »", [
        "Le fouet attaque la grille de J1, tenue à la masse par 10 MΩ. J1 et J2 forment le suiveur, alimenté par la batterie de 12 V. La sortie part vers le reste de la radio.",
      ], { schema: "jfet-antenne" }),
      exemple("Ce que le câble reçoit", "Le fouet capte 10 mV. 99,8 % arrivent à la grille, puis le suiveur a un gain de 0,985.", [
        "À la grille : 10 × 0,998 ≈ 9,98 mV.",
        "En sortie : 9,98 × 0,985 ≈ **9,8 mV**, derrière 300 Ω seulement.",
        "Branché directement sur 2 kΩ, le fouet n'en donnait que 0,9 mV.",
      ]),
      calcul("L'antenne active consomme 5 mA, en plus des 80 mA de la radio. Quelle autonomie avec 2 000 mAh ?", 2000 / 85, "h",
        "Additionne les courants.",
        ["80 + 5 = 85 mA.", "2 000 / 85 ≈ **23,5 h**."], { tol: 0.03 }),
      calcul("Résistance de sortie du suiveur : avec gm = 3,3 mA/V, combien d'ohms ?", 1000 / 3.3, "Ω",
        "1 / gm donne des kilo-ohms.",
        ["1 / 3,3 ≈ 0,3 kΩ, soit **300 Ω**."], { tol: 0.04 }),
      piege("L'électricité statique", [
        "Un fouet dressé ramasse des charges : un doigt sec peut y apporter plusieurs milliers de volts.",
        "On protège la grille par une petite résistance en série et deux diodes, l'une vers le +, l'autre vers la masse : elles écoulent la décharge avant qu'elle n'atteigne le JFET.",
      ]),
      qcm("Pourquoi l'antenne active améliore-t-elle la réception, alors que son gain est inférieur à 1 ?", [
        "Elle ne prend rien au fouet et délivre le signal derrière 300 Ω au lieu de 20 kΩ",
        "Elle amplifie la tension dix fois",
        "Elle allonge le fouet",
        "Elle filtre les stations voisines",
      ], 0, "Elle ne gagne pas de tension : elle évite d'en perdre."),
      radio("Module « Antenne active » terminé", [
        "Fouet, 10 MΩ, deux J113 appariés, deux diodes de protection : le signal du fouet arrive intact, pour 5 mA et une heure et demie d'autonomie.",
      ]),
      fin("La section 3 utilise le même JFET pour un voyant dont l'éclat ne faiblit pas.",
        "Antenne active : fouet, **10 MΩ**, suiveur à deux JFET appariés.",
        "9,8 mV en sortie pour 10 mV captés, derrière 300 Ω.",
        "Coût : 5 mA, soit 23,5 h d'autonomie au lieu de 25.",
      ),
    ],
  },
];
