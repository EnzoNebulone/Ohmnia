/** Section 4 · Le préampli d'antenne : l'amplificateur source commune. */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const PREAMPLI_3: Lecon[] = [
  {
    ref: "3.4A",
    section: 4,
    title: "FET contre bipolaire : qui amplifie le mieux ?",
    minutes: 8,
    goal: "Comparer la pente d'un JFET à celle d'un transistor bipolaire au même courant.",
    ecrans: [
      rappel([
        "La **pente** gm d'un FET : de combien de mA son courant change quand sa grille bouge d'un volt (leçon 3.2G).",
        "Un bipolaire cache dans son émetteur une petite résistance **re = 25 / IC**, avec IC en mA et re en ohms (niveau 2, leçon 2.5C).",
        "L'antenne active délivre 9,8 mV pour 10 mV captés (leçon 3.2I).",
      ]),
      radio("Il manque du gain", [
        "L'antenne active ne perd plus de signal, mais elle n'en gagne pas non plus. La radio fonctionnerait mieux avec un signal cinq ou six fois plus fort. Il faut un étage qui amplifie.",
      ]),
      notion("La pente d'un bipolaire", [
        "Un bipolaire a lui aussi une pente : c'est simplement **1 / re**.",
        "À 1 mA, re = 25 Ω. La pente vaut 1 / 25 = 0,04 A/V, soit **40 mA/V**.",
        "En pratique : **pente du bipolaire = 40 × IC**, avec IC en mA et la pente en mA/V.",
      ], { formule: "pente du bipolaire = 40 × IC" }),
      exemple("Un bipolaire à 2 mA", "IC = 2 mA.", [
        "Pente = 40 × 2 = **80 mA/V**.",
      ]),
      calcul("Un bipolaire travaille à 0,5 mA. Quelle est sa pente, en mA/V ?", 20, "mA/V",
        "Pente = 40 × IC.",
        ["40 × 0,5 = **20 mA/V**."]),
      notion("Et le JFET ?", [
        "Au même courant de 1 mA, le J113 de l'établi a une pente d'environ **3 mA/V**.",
        "C'est treize fois moins que le bipolaire. À résistance de charge égale, il amplifiera treize fois moins.",
      ]),
      calcul("À 1 mA : bipolaire 40 mA/V, JFET 3 mA/V. Combien de fois la pente du bipolaire est-elle plus grande ?", 40 / 3, "×",
        "40 / 3.",
        ["40 / 3 ≈ **13**."], { tol: 0.04 }),
      notion("Alors pourquoi un FET ?", [
        "Parce que sa grille **ne prend rien**. Pour l'antenne, c'est ce qui compte le plus.",
        "Un bipolaire aurait plus de gain, mais sa base chargerait l'étage précédent. On accepte donc un gain modeste.",
      ]),
      qcm("À courant égal, quel transistor amplifie le plus fort ?", [
        "Le bipolaire : sa pente est dix à vingt fois plus grande",
        "Le JFET",
        "Ils se valent",
        "Cela dépend de la couleur du boîtier",
      ], 0, "Le FET se rattrape par son entrée, qui ne consomme rien."),
      radio("Dans la radio nomade", [
        "Le club garde un JFET pour le préampli : un gain de 6 lui suffit, et il veut un étage qui ne charge rien.",
      ]),
      fin("Comment transformer cette pente en gain de tension ?",
        "Pente d'un bipolaire : **40 × IC** (mA/V), soit 1 / re.",
        "Pente d'un JFET à 1 mA : environ 3 mA/V, treize fois moins.",
        "Le FET amplifie moins, mais son entrée ne prend rien.",
      ),
    ],
  },
  {
    ref: "3.4B",
    section: 4,
    title: "L'ampli source commune",
    minutes: 8,
    goal: "Reconnaître un ampli source commune et calculer son gain à partir de la pente et de la résistance de drain.",
    ecrans: [
      rappel([
        "Émetteur commun : la résistance de collecteur transforme les variations de courant en variations de tension, et la sortie est inversée (niveau 2, leçons 2.5A et 2.5B).",
        "La pente gm, en mA/V (leçon 3.2G).",
      ]),
      radio("Le cousin de l'émetteur commun", [
        "Au niveau 2, le préampli de l'ampli était un émetteur commun. Le club refait le même montage avec un JFET.",
      ]),
      notion("Le montage", [
        "Une résistance **RD** relie le drain au +12 V. La source va à la masse. Le signal entre par la grille, et la sortie se prend sur le **drain**.",
        "C'est l'**ampli source commune**.",
        "Quand la grille monte, le courant augmente, la tension sur RD augmente, et le drain **descend** : la sortie est inversée.",
      ], { schema: "fet-ampli" }),
      notion("Le gain", [
        "La grille bouge de 1 V : le courant change de gm milliampères. Ce courant traverse RD et y crée gm × RD volts.",
        "Avec gm en mA/V et RD en kΩ : **gain = gm × RD**.",
      ], { formule: "gain = gm × RD" }),
      exemple("Un premier étage", "gm = 2 mA/V, RD = 3,3 kΩ.", [
        "Gain = 2 × 3,3 = **6,6**.",
        "Un signal de 10 mV sur la grille donne 66 mV sur le drain, inversé.",
      ]),
      calcul("gm = 3 mA/V, RD = 4,7 kΩ. Quel gain ?", 14.1, "×",
        "Gain = gm × RD.",
        ["3 × 4,7 ≈ **14**."], { tol: 0.03 }),
      qcm("La grille d'un ampli source commune monte de quelques millivolts. Que fait le drain ?", [
        "Il descend",
        "Il monte",
        "Il ne bouge pas",
        "Il passe à 12 V",
      ], 0, "Plus de courant, donc plus de tension perdue dans RD."),
      radio("Dans la radio nomade", [
        "Avec 4,7 kΩ, le J113 donnerait un gain de 14. Mais ce chiffre repose entièrement sur la pente du JFET… qui change d'un exemplaire à l'autre.",
      ]),
      fin("Comment obtenir un gain qui ne dépende pas du JFET ?",
        "**Source commune** : RD sur le drain, sortie sur le drain, inversée.",
        "**Gain = gm × RD** (gm en mA/V, RD en kΩ).",
      ),
    ],
  },
  {
    ref: "3.4C",
    section: 4,
    title: "Un gain qui ne dépend plus du JFET",
    minutes: 9,
    goal: "Stabiliser le gain d'un ampli source commune avec une résistance de source non découplée.",
    ecrans: [
      rappel([
        "Au niveau 2, une résistance d'émetteur non découplée fixait le gain : gain = RC / (RE + re) (niveau 2, leçons 2.5D et 2.5G).",
        "La pente d'un JFET varie d'un exemplaire à l'autre, comme IDSS et Vp (leçon 3.2E).",
        "Gain d'un ampli source commune : gm × RD (leçon 3.4B).",
      ]),
      radio("14 pour l'un, 10 pour l'autre", [
        "Deux préamplis identiques, deux JFET du même sachet : l'un amplifie 14 fois, l'autre 10. Le club veut le même gain partout.",
      ]),
      notion("La même parade qu'au niveau 2", [
        "On laisse une résistance **RS** entre la source et la masse, **sans** condensateur de découplage.",
        "Quand le courant augmente, la source monte : cela réduit la tension entre grille et source, et freine la hausse. C'est une contre-réaction.",
        "Le gain devient **RD / (RS + 1 / gm)**. Le terme 1 / gm joue le rôle de re : quelques centaines d'ohms.",
      ], { formule: "gain = RD / (RS + 1 / gm)" }),
      exemple("Avec 1 kΩ dans la source", "RD = 4,7 kΩ, RS = 1 kΩ, gm = 3 mA/V.", [
        "1 / gm = 1 / 3 ≈ 0,33 kΩ.",
        "Gain = 4,7 / (1 + 0,33) = 4,7 / 1,33.",
        "Gain ≈ **3,5**.",
      ]),
      calcul("RD = 4,7 kΩ, RS = 0,47 kΩ non découplée, gm = 3 mA/V. Quel gain ?", 4.7 / (0.47 + 1 / 3), "×",
        "1 / gm ≈ 0,33 kΩ ; gain = 4,7 / (0,47 + 0,33).",
        ["4,7 / 0,8 ≈ **5,9**."], { tol: 0.03 }),
      calcul("Même montage avec un JFET plus faible : gm = 2,4 mA/V, soit 1 / gm ≈ 0,42 kΩ. Quel gain ?", 4.7 / (0.47 + 1 / 2.4), "×",
        "Gain = 4,7 / (0,47 + 0,42).",
        ["4,7 / 0,89 ≈ **5,3** : 10 % d'écart seulement, au lieu de 25 % sans RS."], { tol: 0.03 }),
      labo("Un gain qui ne dépend pas du JFET", "fet-sc", "Deux JFET de la même référence, l'un fort, l'autre faible. Choisis RD et la part non découplée de RS pour que leurs gains restent à **12 %** l'un de l'autre, avec un gain d'au moins 5.", {
        but: "stable",
        texte: ["Plus RS est grande, plus les deux gains se rapprochent… et plus ils baissent.", "Il faut monter RD pour compenser."],
      }),
      qcm("On découple entièrement RS par un condensateur. Que gagne-t-on, que perd-on ?", [
        "Plus de gain, mais il dépend davantage du JFET",
        "Moins de gain, mais plus stable",
        "Rien ne change",
        "La sortie n'est plus inversée",
      ], 0, "Sans contre-réaction, le gain vaut gm × RD : fort, et aussi variable que la pente."),
      radio("Dans la radio nomade", [
        "470 Ω non découplés : un gain de 6 environ, à 10 % près d'un JFET à l'autre.",
      ]),
      fin("Il reste à placer correctement le point de repos de l'étage.",
        "RS non découplée : **gain = RD / (RS + 1 / gm)**.",
        "Le gain baisse, mais dépend bien moins du JFET.",
        "4,7 kΩ et 470 Ω : un gain de 6 environ.",
      ),
    ],
  },
  {
    ref: "3.4D",
    section: 4,
    title: "Placer le point de repos",
    minutes: 9,
    goal: "Choisir RS et RD pour que le drain d'un ampli à JFET se trouve, au repos, près du milieu de l'alimentation.",
    ecrans: [
      rappel([
        "Le **point de repos** : les tensions de l'étage sans signal (niveau 2, leçon 2.3F). On place la sortie vers le milieu de l'alimentation, pour qu'elle puisse monter et descendre (niveau 2, leçon 2.5E).",
        "Autopolarisation : RS fixe le courant, RS = |VGS| / ID (leçon 3.3C).",
        "Collecteur d'un étage de gain : VC = Ualim − RC × IC (niveau 2, leçon 2.5A).",
      ]),
      radio("Régler le repos", [
        "Le drain porte le signal de sortie. S'il est trop près de 12 V ou de la masse au repos, le signal sera écrêté d'un côté.",
      ]),
      notion("La recette", [
        "**La grille** est tenue à 0 V par 1 MΩ, comme pour le suiveur.",
        "**RS** fixe le courant de repos, par autopolarisation.",
        "**RD** place le drain : **VD = Ualim − ID × RD**. On vise un peu au-dessus de la moitié de l'alimentation.",
      ], { schema: "fet-sc-pont", formule: "VD = Ualim − ID × RD" }),
      exemple("Le préampli du club", "J113 moyen : IDSS = 5 mA, Vp = −1,5 V. On vise 1 mA et un drain vers 7 V, sur 12 V.", [
        "RS : √(1 / 5) ≈ 0,447 ; VGS = −1,5 × (1 − 0,447) ≈ −0,83 V ; RS = 0,83 / 0,001 ≈ 830 Ω. On monte **820 Ω**.",
        "RD : il doit perdre 12 − 7 = 5 V avec 1 mA, soit 5 kΩ. On monte **4,7 kΩ**.",
        "Drain au repos : 12 − 4,7 = **7,3 V**.",
      ]),
      calcul("On mesure un courant de repos de 1,2 mA, avec RD = 4,7 kΩ sur 12 V. À quelle tension est le drain ?", 12 - 1.2 * 4.7, "V",
        "VD = 12 − 0,001 2 × 4 700.",
        ["Tension sur RD : 5,64 V.", "VD = 12 − 5,64 = **6,36 V**."], { tol: 0.02 }),
      notion("Et le gain dans tout cela ?", [
        "Pour le repos, il faut 820 Ω dans la source. Pour un gain de 6, il n'en faut que 470 Ω non découplés.",
        "Comme au niveau 2, on coupe RS **en deux morceaux** : 470 Ω, puis 330 Ω découplés par un condensateur. Le continu voit 800 Ω, le signal 470 Ω.",
      ]),
      qcm("Le drain d'un préampli à JFET est à 11,8 V sur 12 V. Que se passe-t-il ?", [
        "Le JFET ne laisse presque rien passer : le signal sera écrêté vers le haut",
        "Tout va bien",
        "Le JFET est en court-circuit",
        "Le gain a doublé",
      ], 0, "RD ne porte que 0,2 V : il n'y a plus de marge pour monter."),
      radio("Dans la radio nomade", [
        "1 MΩ sur la grille, 470 Ω + 330 Ω sous la source, 4,7 kΩ sur le drain : le drain repose vers 7 V.",
      ]),
      fin("Avec un J113 moyen. Et avec les autres ?",
        "Grille à 0 V par 1 MΩ, **RS** pour le courant, **RD** pour le drain.",
        "**VD = Ualim − ID × RD** : on vise un peu au-dessus de la moitié.",
        "RS en deux morceaux : l'ensemble pour le repos, la part non découplée pour le gain.",
      ),
    ],
  },
  {
    ref: "3.4E",
    section: 4,
    title: "Vérifier avec les JFET extrêmes",
    minutes: 7,
    goal: "Vérifier qu'un ampli à JFET garde un point de repos acceptable avec l'exemplaire le plus faible et le plus fort.",
    ecrans: [
      rappel([
        "VD = Ualim − ID × RD (leçon 3.4D).",
        "Dispersion : un J113 peut avoir un IDSS de 3 à 9 mA (leçon 3.2E).",
        "RS réduit l'effet de la dispersion, sans l'effacer (leçon 3.3D).",
      ]),
      radio("Le préampli d'un autre membre", [
        "Un membre du club reproduit le préampli. Son drain repose à 4 V au lieu de 7. A-t-il fait une erreur ?",
      ]),
      notion("Le courant de repos change avec l'exemplaire", [
        "Avec les mêmes 800 Ω sous la source, un JFET faible (IDSS = 3 mA, Vp = −1 V) s'équilibre à environ **0,65 mA**. Un JFET fort (9 mA, −2,5 V) s'équilibre à environ **1,7 mA**.",
        "Le drain ne repose donc pas à la même tension. Il faut vérifier qu'il reste, dans les deux cas, assez loin de 12 V et de la masse.",
      ]),
      exemple("Le JFET faible", "ID = 0,65 mA, RD = 4,7 kΩ, sur 12 V.", [
        "Tension sur RD : 0,65 × 4,7 ≈ 3,1 V.",
        "VD = 12 − 3,1 = **8,9 V**. Il reste 3 V de marge vers le haut.",
      ]),
      calcul("Le JFET fort : ID = 1,7 mA, RD = 4,7 kΩ, sur 12 V. À quelle tension repose le drain ?", 12 - 1.7 * 4.7, "V",
        "VD = 12 − 1,7 × 4,7.",
        ["Tension sur RD : 8 V.", "VD = 12 − 8 = **4 V**. Il reste de la marge vers le bas : l'étage fonctionne."], { tol: 0.03 }),
      notion("Ce que l'on retient", [
        "Le point de repos bouge beaucoup, de 4 V à 9 V. Mais le signal, ici, ne fait que quelques dizaines de millivolts : il a toute la place qu'il veut.",
        "Pour un signal de plusieurs volts, il faudrait trier les JFET ou ajuster RS.",
      ]),
      piege("Avec un MOSFET, c'est pire", [
        "Le seuil d'un MOSFET varie de 1 à 3 V, et son courant grimpe très vite au-delà. Une grille fixée à une tension choisie donnerait un courant de repos qui va de presque rien à beaucoup trop.",
        "On s'en sort comme au niveau 2 : une **grande** résistance sous la source, et une grille placée plus haut par un pont. La dispersion du seuil ne pèse plus alors que pour une petite part.",
      ]),
      qcm("Un drain à 4 V au lieu de 7 V, avec un signal de 60 mV : faut-il corriger ?", [
        "Non : le drain reste loin de la masse et du 12 V, le signal passe sans écrêter",
        "Oui : l'étage est en panne",
        "Oui : le JFET va griller",
        "Oui : le gain est nul",
      ], 0, "Le membre du club a simplement un JFET plus généreux."),
      radio("Dans la radio nomade", [
        "De 4 V à 9 V selon le JFET : le préampli fonctionne avec tous les exemplaires du sachet.",
      ]),
      fin("Dernier obstacle : les fréquences élevées de la radio.",
        "On vérifie toujours le repos avec les exemplaires **extrêmes**.",
        "JFET faible : 8,9 V. JFET fort : 4 V. Les deux conviennent pour un petit signal.",
      ),
    ],
  },
  {
    ref: "3.4F",
    section: 4,
    title: "L'effet Miller revient",
    minutes: 8,
    goal: "Calculer la capacité que présente la grille d'un ampli source commune, et ce qu'elle ferait au signal du fouet.",
    ecrans: [
      rappel([
        "**Effet Miller** : une capacité entre l'entrée et la sortie d'un étage de gain G paraît (1 + G) fois plus grande (niveau 2, leçon 2.8G).",
        "Une résistance suivie d'un condensateur vers la masse forme un **passe-bas** : fc = 1 / (6,28 × R × C) (niveau 1, leçon 8C).",
        "Le fouet se comporte comme une source derrière 20 kΩ (leçon 3.2A).",
      ]),
      radio("Et si l'on se passait du suiveur ?", [
        "Le préampli a une grille, lui aussi. Pourquoi ne pas y brancher directement le fouet, et économiser les deux JFET du suiveur ?",
      ]),
      notion("Une capacité entre grille et drain", [
        "Tout FET a une petite capacité entre sa grille et son drain, notée **Cgd** : 2 à 5 pF.",
        "Dans un ampli source commune, le drain bouge G fois plus que la grille, en sens inverse. Vue de la grille, Cgd paraît donc **(1 + G) fois plus grande**.",
      ], { formule: "C vue par la grille = Cgd × (1 + G)" }),
      exemple("Un gain de 14", "Cgd = 3 pF, gain de 14.", [
        "C = 3 × (1 + 14) = **45 pF**.",
        "Bien plus que les 8 pF du fouet lui-même.",
      ]),
      calcul("Préampli du club : Cgd = 3 pF, gain de 6. Quelle capacité voit le fouet, en picofarads ?", 21, "pF",
        "C = 3 × (1 + 6).",
        ["3 × 7 = **21 pF**."]),
      notion("Un passe-bas imprévu", [
        "Les 20 kΩ du fouet, suivis de 21 pF vers la masse : c'est un passe-bas.",
        "Sa fréquence de coupure : 1 / (6,28 × 20 000 × 0,000 000 000 021) ≈ **380 kHz**.",
        "Les ondes moyennes vont de 500 kHz à 1,6 MHz : toute la bande serait affaiblie, et le haut presque perdu.",
      ]),
      qcm("Pourquoi ne pas faire un seul étage de gain 50, directement sur le fouet ?", [
        "L'effet Miller multiplierait Cgd par 51 : les fréquences de la radio seraient coupées",
        "Un FET ne peut pas dépasser un gain de 10",
        "La batterie ne le permet pas",
        "La sortie serait inversée",
      ], 0, "Plus le gain est grand, plus la grille présente une grosse capacité."),
      radio("Dans la radio nomade", [
        "Brancher le fouet sur le préampli couperait la radio à 380 kHz. Le suiveur n'est donc pas un luxe.",
      ]),
      fin("Pourquoi le suiveur, lui, échappe-t-il à l'effet Miller ?",
        "**Cgd** : 2 à 5 pF entre grille et drain.",
        "Vue de la grille : **Cgd × (1 + G)**, soit 21 pF pour un gain de 6.",
        "Derrière les 20 kΩ du fouet : coupure à 380 kHz.",
      ),
    ],
  },
  {
    ref: "3.4G",
    section: 4,
    title: "D'abord le suiveur, ensuite le gain",
    minutes: 7,
    goal: "Comprendre pourquoi on place un suiveur avant l'étage de gain, et vérifier que la bande de la radio passe.",
    ecrans: [
      rappel([
        "Vue de la grille, Cgd paraît (1 + G) fois plus grande : 21 pF pour le préampli (leçon 3.4F).",
        "Le suiveur à deux JFET a une résistance de sortie d'environ **300 Ω** (leçon 3.2I).",
        "fc = 1 / (6,28 × R × C) (niveau 1, leçon 8C).",
      ]),
      radio("Deux étages, chacun son rôle", [
        "Le club garde donc le suiveur devant le préampli. Reste à comprendre pourquoi cela règle le problème.",
      ]),
      notion("Le suiveur n'a presque pas d'effet Miller", [
        "Dans un suiveur, le drain est relié au +12 V : il **ne bouge pas**. La capacité Cgd n'est donc pas multipliée.",
        "Le fouet ne voit que quelques picofarads, et les 10 MΩ de la résistance de grille.",
      ]),
      notion("Le préampli est attaqué par 300 Ω", [
        "Les 21 pF du préampli existent toujours. Mais ils sont maintenant derrière les **300 Ω** de la sortie du suiveur, et non derrière les 20 kΩ du fouet.",
        "Le passe-bas est repoussé très haut.",
      ]),
      exemple("Avec 1 kΩ", "Source de 1 kΩ, 21 pF.", [
        "fc = 1 / (6,28 × 1 000 × 0,000 000 000 021).",
        "fc ≈ 7 600 000 Hz, soit **7,6 MHz**.",
      ]),
      calcul("Avec les 300 Ω du suiveur et 21 pF : quelle fréquence de coupure, en hertz ?", 1 / (6.28 * 300 * 21e-12), "Hz",
        "fc = 1 / (6,28 × 300 × 0,000 000 000 021).",
        ["6,28 × 300 × 0,000 000 000 021 ≈ 0,000 000 04.", "fc ≈ **25 000 000 Hz**, soit 25 MHz : quinze fois au-dessus des ondes moyennes."], { tol: 0.05 }),
      qcm("Dans une chaîne d'antenne active, dans quel ordre place-t-on les étages ?", [
        "Le suiveur d'abord, l'étage de gain ensuite",
        "L'étage de gain d'abord, le suiveur ensuite",
        "Peu importe",
        "Deux étages de gain, sans suiveur",
      ], 0, "Le suiveur protège le fouet de la capacité du préampli."),
      radio("Dans la radio nomade", [
        "Fouet, suiveur, préampli : la coupure passe de 380 kHz à 25 MHz. Toute la bande des ondes moyennes est préservée.",
      ]),
      fin("Il reste à assembler le préampli et à faire les comptes.",
        "Suiveur : drain fixe, donc **pas d'effet Miller**.",
        "Le préampli est attaqué par 300 Ω au lieu de 20 kΩ : coupure à **25 MHz**.",
        "Ordre : suiveur, puis gain.",
      ),
    ],
  },
  {
    ref: "3.4H",
    section: 4,
    title: "Projet : le préampli d'antenne",
    minutes: 9,
    goal: "Assembler le préampli derrière le suiveur et chiffrer le signal obtenu et l'autonomie restante.",
    ecrans: [
      rappel([
        "Préampli : RD = 4,7 kΩ, RS = 470 Ω non découplés + 330 Ω découplés, grille tenue par 1 MΩ. Gain d'environ 6 (leçons 3.4C et 3.4D).",
        "Le suiveur délivre 9,8 mV pour 10 mV captés par le fouet (leçon 3.2I).",
        "La radio nomade consomme 87 mA avec l'antenne active et le voyant : 23 h (leçon 3.3G).",
      ]),
      radio("Le module « Préampli d'antenne »", [
        "Fouet, suiveur à deux JFET, puis l'ampli source commune. Un condensateur de liaison relie la sortie du suiveur à la grille du préampli.",
      ], { schema: "fet-sc-pont" }),
      exemple("Le signal en sortie", "Le suiveur délivre 9,8 mV. Gain du préampli : 5,9.", [
        "9,8 × 5,9 ≈ **58 mV**.",
        "Branché seul sur l'entrée de la radio, le fouet ne donnait que 0,9 mV : soixante fois moins.",
      ]),
      calcul("Le préampli consomme 1 mA de plus. La radio passe de 87 à 88 mA. Quelle autonomie avec 2 000 mAh ?", 2000 / 88, "h",
        "2 000 / 88.",
        ["2 000 / 88 ≈ **22,7 h**."], { tol: 0.03 }),
      notion("Les contrôles au multimètre", [
        "Grille : 0 V. Source : entre 0,5 et 1,4 V selon le JFET.",
        "Drain : entre 4 et 9 V. En dehors, on vérifie RS, RD et le sens du JFET.",
      ]),
      calcul("On mesure 0,8 V sur la source, au-dessus des 800 Ω. Quel est le courant de repos ?", 0.001, "A",
        "I = U / R.",
        ["I = 0,8 / 800 = 0,001 A, soit **1 mA** : exactement la valeur visée."]),
      qcm("Le drain est à 12 V et la source à 0 V. Quelle est la cause la plus probable ?", [
        "Aucun courant ne passe : JFET monté à l'envers ou coupé",
        "Le gain est trop fort",
        "La batterie est trop chargée",
        "Le fouet est trop long",
      ], 0, "Pas de tension sur RD ni sur RS : aucun courant de repos."),
      radio("Module « Préampli d'antenne » terminé", [
        "58 mV là où le fouet seul donnait 0,9 mV, pour 6 mA en tout. Il reste près de 23 heures d'écoute.",
      ]),
      fin("La section 5 ajoute un sélecteur : antenne ou entrée auxiliaire.",
        "Chaîne : fouet, suiveur, source commune de gain 6.",
        "10 mV captés donnent 58 mV en sortie.",
        "Contrôles : grille 0 V, source vers 0,8 V, drain entre 4 et 9 V.",
      ),
    ],
  },
];
