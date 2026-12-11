/** Section 3 · Le voyant de marche : une source de courant à JFET, qui ignore l'état de la batterie. */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const VOYANT_3: Lecon[] = [
  {
    ref: "3.3A",
    section: 3,
    title: "Un voyant qui pâlit avec la batterie",
    minutes: 7,
    goal: "Chiffrer de combien l'éclat d'une LED sur résistance change entre une batterie pleine et une batterie presque vide.",
    ecrans: [
      rappel([
        "LED et résistance : **I = (U − Uled) / R** (niveau 1, leçon 3D).",
        "Au niveau 2, un voyant faiblissait avec la tension : un transistor monté en source de courant l'a stabilisé (niveau 2, leçon 2.4A).",
      ]),
      radio("Le voyant de marche", [
        "La batterie donne **14 V** en fin de charge, puis descend lentement jusqu'à **9 V** avant d'être vide. Le voyant jaune de la façade doit garder le même éclat tout du long.",
      ]),
      notion("Avec une simple résistance", [
        "La LED jaune garde environ 2 V. La résistance prend tout le reste de la tension de la batterie.",
        "Quand la batterie baisse, la tension sur la résistance baisse, et le courant avec elle.",
      ]),
      exemple("Batterie presque vide", "LED jaune de 2 V, résistance de 1 kΩ, batterie à 9 V.", [
        "I = (9 − 2) / 1 000 = 0,007 A.",
        "Le voyant reçoit **7 mA**.",
      ]),
      calcul("Même montage, batterie pleine à 14 V. Quel courant dans la LED ?", 0.012, "A",
        "I = (14 − 2) / 1 000.",
        ["I = 12 / 1 000 = 0,012 A, soit **12 mA** : presque le double."]),
      notion("Deux défauts à la fois", [
        "Batterie pleine, le voyant brille trop et gaspille : 12 mA pour une simple lampe témoin.",
        "Batterie faible, il pâlit, juste au moment où l'on voudrait bien le voir.",
      ]),
      qcm("Pourquoi ne pas reprendre la source de courant à transistor du niveau 2 ?", [
        "Elle fonctionne, mais demande un transistor, des diodes et deux résistances : on peut faire plus simple",
        "Elle ne fonctionne pas sur batterie",
        "Elle n'accepte pas les LED jaunes",
        "Elle consomme 1 A",
      ], 0, "Avec un JFET, deux composants suffiront."),
      radio("Dans la radio nomade", [
        "De 12 mA à 7 mA : l'éclat suit la batterie. Le club cherche un montage qui tienne le courant, avec le moins de pièces possible.",
      ]),
      fin("Un JFET peut-il tenir le courant à lui tout seul ?",
        "Sur une résistance, le courant d'une LED **suit la batterie**.",
        "Ici : 12 mA à 14 V, 7 mA à 9 V.",
      ),
    ],
  },
  {
    ref: "3.3B",
    section: 3,
    title: "Le JFET seul : une source de courant à deux pattes",
    minutes: 8,
    goal: "Utiliser un JFET, grille reliée à la source, comme source de courant, et connaître la tension qu'il lui faut.",
    ecrans: [
      rappel([
        "Un JFET dont la grille est reliée à la source laisse passer **IDSS** (leçon 3.1F).",
        "En **saturation**, un FET impose son courant, quelle que soit la tension de son drain (leçon 3.1I).",
        "La **compliance** : la plage de tension où une source de courant tient son courant (niveau 1, leçon 2M).",
      ]),
      radio("Deux pattes seulement", [
        "On relie la grille du JFET à sa source. Il ne reste que deux fils : le drain et la source. On le place en série avec la LED, à la place de la résistance.",
      ], { schema: "jfet-voyant-simple" }),
      notion("Le JFET absorbe la différence", [
        "Grille à la source : VGS = 0. Le JFET laisse passer IDSS, ni plus ni moins.",
        "Si la batterie monte, c'est la tension entre drain et source qui monte. Le courant, lui, ne bouge presque pas.",
        "La LED reçoit le même courant à 14 V et à 9 V.",
      ]),
      notion("Il lui faut un minimum de tension", [
        "Le JFET ne reste en saturation que s'il garde assez de tension entre drain et source : au moins la valeur de sa tension de pincement, sans le signe.",
        "Pour un J113 : environ **1,5 V**. En dessous, il se comporte comme une résistance, et le courant chute.",
      ], { formule: "U minimale = Uled + 1,5 V" }),
      exemple("Une LED rouge", "LED rouge de 1,8 V, JFET qui demande 1,5 V.", [
        "U minimale = 1,8 + 1,5.",
        "Le courant tient au-dessus de **3,3 V**.",
      ]),
      calcul("LED jaune de 2 V, JFET qui demande 1,5 V. À partir de quelle tension de batterie le courant tient-il ?", 3.5, "V",
        "U minimale = Uled + 1,5.",
        ["2 + 1,5 = **3,5 V** : la batterie, même à 9 V, en est très loin."]),
      qcm("La batterie passe de 14 V à 9 V. Que fait le courant de la LED, avec le JFET ?", [
        "Il ne bouge presque pas",
        "Il baisse d'un tiers",
        "Il double",
        "Il s'annule",
      ], 0, "En saturation, c'est le JFET qui absorbe les 5 V de différence."),
      radio("Dans la radio nomade", [
        "Un J113 en série avec la LED : le voyant garde son éclat. Mais il reçoit IDSS, soit 5 mA : c'est plus qu'il n'en faut.",
      ]),
      fin("Comment obtenir moins que IDSS ?",
        "JFET, grille à la source : une **source de courant de IDSS**, à deux pattes.",
        "Il lui faut environ **1,5 V** entre drain et source pour tenir.",
        "U minimale = Uled + 1,5 V.",
      ),
    ],
  },
  {
    ref: "3.3C",
    section: 3,
    title: "Régler le courant avec RS",
    minutes: 9,
    goal: "Calculer la résistance de source qui donne à un JFET le courant voulu, en dessous de IDSS.",
    ecrans: [
      rappel([
        "**Autopolarisation** : une résistance RS sous la source rend la grille négative, VGS = −ID × RS (leçon 3.2F).",
        "Loi du JFET : **ID = IDSS × (1 − VGS / Vp)²** (leçon 3.2D).",
        "La **racine carrée** (√) défait un carré : √0,25 = 0,5 (niveau 1, leçon 8G).",
      ]),
      radio("2 mA suffisent", [
        "Une LED moderne se voit très bien à 2 mA. Le club veut réduire le courant du voyant de 5 à 2 mA.",
      ]),
      notion("Une résistance sous la source", [
        "On ajoute RS entre la source et le bas du montage, et on relie la grille **au bas de RS**.",
        "Le courant crée une tension sur RS, qui rend la grille négative par rapport à la source. Le JFET se resserre : le courant diminue.",
      ], { schema: "jfet-diode-courant" }),
      notion("La méthode en trois pas", [
        "**1.** On calcule √(ID / IDSS).",
        "**2.** On en tire la tension de grille : VGS = Vp × (1 − √(ID / IDSS)).",
        "**3.** RS doit créer cette tension avec le courant voulu : **RS = |VGS| / ID**, où |VGS| est VGS sans son signe.",
      ], { formule: "RS = |VGS| / ID" }),
      exemple("Un courant de 1,25 mA", "J113 : IDSS = 5 mA, Vp = −1,5 V. On veut 1,25 mA.", [
        "1,25 / 5 = 0,25 ; √0,25 = 0,5.",
        "VGS = −1,5 × (1 − 0,5) = −0,75 V.",
        "RS = 0,75 / 0,001 25 = **600 Ω**.",
      ]),
      calcul("Même J113. On veut 2 mA : √(2 / 5) ≈ 0,632. Quelle tension VGS faut-il ? (réponse négative)", -0.552, "V",
        "VGS = −1,5 × (1 − 0,632).",
        ["1 − 0,632 = 0,368.", "VGS = −1,5 × 0,368 ≈ **−0,55 V**."], { tol: 0.03 }),
      calcul("Quelle résistance RS crée 0,55 V avec 2 mA ?", 275, "Ω",
        "RS = 0,55 / 0,002.",
        ["RS = **275 Ω** : la valeur courante la plus proche est 270 Ω."], { tol: 0.03 }),
      qcm("Dans une source de courant à JFET, RS vaut 0 Ω. Que vaut le courant ?", [
        "IDSS",
        "Zéro",
        "Il est infini",
        "La moitié de IDSS",
      ], 0, "Sans RS, VGS = 0 : c'est la définition de IDSS."),
      radio("Dans la radio nomade", [
        "270 Ω sous la source : le voyant passe à 2 mA. Trois composants en tout, LED comprise.",
      ]),
      fin("Ce calcul vaut pour un J113 « moyen ». Et pour celui que l'on a vraiment en main ?",
        "RS sous la source, grille au bas de RS : le courant descend sous IDSS.",
        "Méthode : √(ID / IDSS), puis VGS, puis **RS = |VGS| / ID**.",
        "2 mA avec un J113 : 270 Ω.",
      ),
    ],
  },
  {
    ref: "3.3D",
    section: 3,
    title: "Régler sur l'établi",
    minutes: 7,
    goal: "Constater que RS réduit l'effet de la dispersion sans l'effacer, et régler un voyant par essais.",
    ecrans: [
      rappel([
        "**Dispersion** : IDSS et Vp varient beaucoup d'un JFET à l'autre (leçon 3.2E).",
        "RS = 270 Ω donne 2 mA avec un J113 moyen (leçon 3.3C).",
      ]),
      radio("Un second voyant, plus brillant", [
        "Le club monte un deuxième voyant, mêmes pièces. Il brille nettement plus fort : on y mesure 3,5 mA au lieu de 2.",
      ]),
      notion("RS aide, sans tout régler", [
        "Sans RS, deux JFET de 3 et 9 mA d'IDSS donnent 3 et 9 mA : un écart de 1 à 3.",
        "Avec RS, l'écart se resserre, car l'autopolarisation freine le plus fort des deux. Mais il ne disparaît pas.",
      ]),
      exemple("Le même 270 Ω, un autre JFET", "JFET fort : IDSS = 9 mA, Vp = −2,5 V. RS = 270 Ω. On mesure 3,5 mA.", [
        "VS = 0,003 5 × 270 ≈ 0,95 V, donc VGS ≈ −0,95 V.",
        "Vérification par la loi : 1 − 0,95 / 2,5 = 0,62 ; au carré 0,38 ; 9 × 0,38 ≈ **3,5 mA**.",
        "Le calcul et la mesure s'accordent : ce JFET est simplement plus généreux.",
      ]),
      calcul("Pour ramener ce JFET à 2 mA, il faut VGS ≈ −1,32 V. Quelle résistance RS ?", 660, "Ω",
        "RS = 1,32 / 0,002.",
        ["RS = **660 Ω** : on monte 680 Ω."], { tol: 0.03 }),
      labo("Le voyant réglé", "jfet-source", "Choisis RS pour que le courant reste entre **1,8 et 2,2 mA**, que la batterie soit à 9 V ou à 14 V.", {
        but: "regle",
        texte: ["Le trait pointillé montre ce que donnerait une simple résistance.", "Fais varier la batterie : la courbe du JFET reste presque plate."],
      }),
      qcm("Pour un simple voyant, un courant de 3,5 mA au lieu de 2 mA est-il grave ?", [
        "Non : l'éclat change peu, et il reste stable quand la batterie baisse",
        "Oui : la LED va griller",
        "Oui : le JFET va se bloquer",
        "Oui : la batterie se vide en une heure",
      ], 0, "Pour un voyant, on tolère. Pour un instrument de mesure, on règle ou on trie."),
      radio("Dans la radio nomade", [
        "Pour le voyant, le club garde 270 Ω sans se soucier de l'exemplaire. Pour l'antenne active, en revanche, il lui faut deux JFET vraiment jumeaux.",
      ]),
      fin("Comment connaître l'IDSS et le Vp d'un JFET que l'on a en main ?",
        "RS **réduit** l'effet de la dispersion, sans l'effacer.",
        "Même RS, autre JFET : 3,5 mA au lieu de 2.",
        "Pour un voyant, on tolère ; sinon on ajuste RS ou on trie.",
      ),
    ],
  },
  {
    ref: "3.3E",
    section: 3,
    title: "Mesurer IDSS et Vp",
    minutes: 8,
    goal: "Mesurer au multimètre les deux grandeurs d'un JFET inconnu, pour le trier ou calculer sa résistance de source.",
    ecrans: [
      rappel([
        "IDSS : le courant d'un JFET dont la grille est reliée à la source. Vp : la tension de grille qui le bloque (leçon 3.1F).",
        "Un ampèremètre se place en série, un voltmètre aux bornes (niveau 1, leçons 1D et 1E).",
      ]),
      radio("Un sachet de vingt J113", [
        "Pour l'antenne active, il faut deux JFET jumeaux. Le club va mesurer tout le sachet et former des paires.",
      ]),
      notion("Mesurer IDSS", [
        "On relie la grille à la source. On alimente le drain sous 9 V, à travers l'ampèremètre.",
        "Le courant lu est **IDSS**. On lit vite : le JFET chauffe un peu et son courant dérive.",
      ]),
      notion("Mesurer Vp", [
        "On place une résistance de **1 MΩ** sous la source, grille reliée au bas de la résistance.",
        "Avec une résistance aussi grande, le courant est minuscule : le JFET est presque bloqué.",
        "La tension aux bornes de la résistance est alors presque égale à Vp, sans le signe. On la lit au voltmètre.",
      ]),
      exemple("Vérifier que le JFET est presque bloqué", "On lit 1,46 V aux bornes de la résistance de 1 MΩ.", [
        "I = 1,46 / 1 000 000 ≈ 0,000 001 5 A, soit 1,5 µA.",
        "Trois mille fois moins que IDSS : le JFET est bien au bord du blocage. **Vp ≈ −1,46 V**.",
      ]),
      calcul("Un JFET mesuré à IDSS = 6 mA et Vp = −2 V doit fournir 1,5 mA : √(1,5 / 6) = 0,5. Quelle RS ?", 1 / 0.0015, "Ω",
        "VGS = −2 × (1 − 0,5), puis RS = |VGS| / ID.",
        ["VGS = −1 V.", "RS = 1 / 0,001 5 ≈ **667 Ω** : on monte 680 Ω."], { tol: 0.03 }),
      notion("Trier pour apparier", [
        "On note IDSS et Vp de chaque JFET, puis on réunit ceux dont les deux valeurs sont les plus proches.",
        "Sur quatre pièces mesurées à 4,1 / 5,3 / 7,8 / 5,1 mA, on garde la deuxième et la quatrième pour l'antenne active.",
      ]),
      qcm("Pour mesurer IDSS, quelle condition faut-il respecter ?", [
        "Garder quelques volts entre drain et source, pour rester en saturation",
        "Mettre la grille à +1 V",
        "Placer 1 MΩ dans le drain",
        "Faire passer 1 mA dans la grille",
      ], 0, "Avec trop peu de tension, le JFET se comporte comme une résistance et le courant lu est faux."),
      radio("Dans la radio nomade", [
        "Vingt JFET mesurés en un quart d'heure. Deux jumeaux partent vers l'antenne active, les autres feront d'excellents voyants.",
      ]),
      fin("Jusqu'où cette petite source de courant tient-elle ?",
        "**IDSS** : grille à la source, ampèremètre dans le drain.",
        "**Vp** : 1 MΩ sous la source, on lit la tension à ses bornes.",
        "On trie les JFET pour former des paires appariées.",
      ),
    ],
  },
  {
    ref: "3.3F",
    section: 3,
    title: "Les limites de la source à JFET",
    minutes: 8,
    goal: "Calculer la puissance dissipée par le JFET, et connaître l'effet de la chaleur sur sa grille.",
    ecrans: [
      rappel([
        "Un transistor dissipe la tension à ses bornes multipliée par son courant (niveau 2, leçon 2.1G).",
        "La source à JFET demande environ 1,5 V entre drain et source pour tenir (leçon 3.3B).",
        "Avec RS = 270 Ω et 2 mA, la tension sur RS vaut 0,54 V (leçon 3.3C).",
      ]),
      radio("Tient-il à 14 V ?", [
        "Batterie pleine, le JFET doit absorber une dizaine de volts. Le club vérifie qu'il ne chauffe pas.",
      ]),
      notion("La puissance du JFET", [
        "Le JFET porte la tension de la batterie, moins celle de la LED, moins celle de RS.",
        "Il dissipe **P = VDS × ID**. Un J113 en petit boîtier supporte environ 0,3 W.",
      ], { formule: "P = VDS × ID" }),
      exemple("Batterie à 9 V", "LED 2 V, RS 0,54 V, 2 mA.", [
        "VDS = 9 − 2 − 0,54 = 6,46 V.",
        "P = 6,46 × 0,002 ≈ **13 mW**.",
      ]),
      calcul("Batterie à 14 V, LED 2 V, RS 0,54 V, 2 mA. Quelle puissance dans le JFET ?", (14 - 2 - 0.54) * 0.002, "W",
        "VDS = 14 − 2 − 0,54, puis P = VDS × 0,002.",
        ["VDS = 11,46 V.", "P ≈ 0,023 W, soit **23 mW** : treize fois sous la limite."], { tol: 0.03 }),
      notion("Ce que change la chaleur", [
        "La grille d'un JFET laisse passer un minuscule **courant de fuite** : quelques picoampères.",
        "Il **double à peu près tous les 10 °C**. En plein soleil, il peut devenir gênant pour une antenne active, dont la grille est tenue par 10 MΩ.",
      ]),
      calcul("Une grille fuit de 50 pA à 25 °C. Combien à 65 °C, soit quatre doublements ?", 800, "pA",
        "Doubler quatre fois : × 2 × 2 × 2 × 2.",
        ["2 × 2 × 2 × 2 = 16.", "50 × 16 = **800 pA**."]),
      qcm("Le voyant pâlit quand la batterie tombe à 3 V. Pourquoi ?", [
        "Le JFET n'a plus assez de tension : il est sorti de la saturation",
        "La LED est usée",
        "RS a changé de valeur",
        "Le JFET chauffe trop",
      ], 0, "Il faut 2 V pour la LED, 0,54 V pour RS et environ 1,5 V pour le JFET."),
      radio("Dans la radio nomade", [
        "23 mW au pire, et une batterie qui ne descend jamais sous 9 V : le JFET travaille très loin de ses limites.",
      ]),
      fin("Il reste à assembler le voyant et à compter ce qu'il coûte.",
        "Puissance du JFET : **P = VDS × ID**, 23 mW au pire ici.",
        "Sous environ 4 V de batterie, la source ne tient plus.",
        "Le courant de fuite de la grille double tous les 10 °C.",
      ),
    ],
  },
  {
    ref: "3.3G",
    section: 3,
    title: "Projet : le voyant de marche",
    minutes: 8,
    goal: "Assembler le voyant à JFET et comparer son coût en autonomie à celui d'une simple résistance.",
    ecrans: [
      rappel([
        "Voyant : LED jaune, J113 et RS = 270 Ω en série, pour 2 mA (leçon 3.3C).",
        "La radio et l'antenne active consomment 85 mA : 23,5 h d'autonomie (leçon 3.2I).",
        "Avec une résistance de 1 kΩ, la LED recevait 12 mA batterie pleine (leçon 3.3A).",
      ]),
      radio("Le module « Voyant de marche »", [
        "Une LED jaune, un JFET, une résistance de 270 Ω, en série sur la batterie. Trois composants.",
      ], { schema: "jfet-diode-courant" }),
      exemple("Le coût du voyant à JFET", "Radio et antenne : 85 mA. Voyant : 2 mA.", [
        "Total : 87 mA.",
        "Autonomie : 2 000 / 87 ≈ **23 h**. Le voyant coûte une demi-heure.",
      ]),
      calcul("Avec la résistance de 1 kΩ et ses 12 mA, le total monte à 97 mA. Quelle autonomie ?", 2000 / 97, "h",
        "2 000 / 97.",
        ["2 000 / 97 ≈ **20,6 h** : près de trois heures perdues, pour un voyant qui pâlit."], { tol: 0.03 }),
      notion("Ce que l'on vérifie à la mise sous tension", [
        "On mesure la tension aux bornes de RS : **0,54 V** environ pour 2 mA.",
        "Puis on fait varier l'alimentation de 9 à 14 V : cette tension ne doit presque pas bouger.",
      ]),
      calcul("On mesure 0,62 V aux bornes de RS = 270 Ω. Quel courant traverse le voyant ?", 0.62 / 270, "A",
        "I = U / R.",
        ["I = 0,62 / 270 ≈ 0,002 3 A, soit **2,3 mA** : ce JFET est un peu plus généreux, sans gravité."], { tol: 0.03 }),
      qcm("Quel est l'avantage principal du JFET sur la résistance, pour ce voyant ?", [
        "Le même éclat de 14 V à 9 V, pour un courant six fois plus faible qu'à pleine batterie",
        "Un voyant plus lumineux",
        "Un montage sans LED",
        "Une batterie qui se recharge",
      ], 0, "Stable, et économe."),
      radio("Module « Voyant de marche » terminé", [
        "Le voyant brille pareil à 14 V et à 9 V, pour 2 mA seulement. Autonomie de la radio nomade : 23 h.",
      ]),
      fin("La section 4 donne du gain au signal de l'antenne.",
        "Voyant : LED, JFET, **270 Ω** : 2 mA de 9 à 14 V.",
        "Coût : une demi-heure d'autonomie, contre trois heures avec une résistance.",
        "Contrôle : 0,54 V aux bornes de RS.",
      ),
    ],
  },
];
