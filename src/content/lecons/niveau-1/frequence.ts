/**
 * Section 8 · Fréquence : la réactance, les filtres et la résonance, pour nettoyer le son et choisir une station.
 * Une seule idée neuve par leçon ; ni nombres complexes ni logarithmes.
 */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

const TAU = 2 * Math.PI;

export const FREQUENCE: Lecon[] = [
  {
    ref: "8A",
    section: 8,
    title: "Le condensateur face à la fréquence",
    minutes: 9,
    goal: "Comprendre pourquoi un condensateur laisse mieux passer les signaux rapides, et chiffrer son opposition en ohms.",
    ecrans: [
      rappel([
        "Un **condensateur** bloque le continu et laisse passer les variations (leçon 5E).",
        "La **fréquence** d'un signal est son nombre de périodes par seconde, en hertz (leçon 4B).",
      ]),
      radio("Trier par fréquence", [
        "Dans la radio, tout est mélangé : le 50 Hz du secteur, le son (de 100 Hz à 5 kHz), les stations (autour de 1 MHz).",
        "Pour garder ce qui est utile et écarter le reste, il faut des pièces qui ne traitent pas toutes les fréquences de la même façon.",
        "Le condensateur en est une. « Bloque le continu, laisse passer les variations » : il est temps de mettre un chiffre sur cette phrase.",
      ]),
      notion("Une image : la porte battante", [
        "Imagine une porte battante de cuisine de restaurant. Pousse-la lentement, d'un seul côté : elle finit par résister et ne laisse rien passer.",
        "Fais des allers-retours rapides : elle bat sans cesse et ne gêne presque plus.",
        "Un condensateur traité par un signal lent a le temps de se remplir, et il s'oppose. Par un signal rapide, il n'a jamais le temps : il ne gêne presque pas.",
      ]),
      notion("Le mot exact : la réactance", [
        "L'opposition d'un condensateur à un signal sinusoïdal se chiffre **en ohms**, comme une résistance. On l'appelle sa **réactance**, notée **Xc**.",
        "Elle dépend de la fréquence : **Xc = 1 / (6,28 × f × C)**, avec f en hertz et C en farads.",
        "Le nombre 6,28 est fixe : c'est deux fois le nombre π du cercle. Tu le retrouveras dans toute la section.",
        "Comme pour une résistance, **I = U / Xc**, avec des valeurs efficaces.",
      ], { formule: "Xc = 1 / (6,28 × f × C)", sous: "f en hertz · C en farads · Xc en ohms" }),
      exemple("La même pièce, deux fréquences", "Un condensateur de 1 µF, à 50 Hz puis à 5 kHz.", [
        "À 50 Hz : 6,28 × 50 × 0,000 001 = 0,000 314. Xc = 1 / 0,000 314 ≈ **3,2 kΩ**.",
        "À 5 kHz, la fréquence est 100 fois plus grande : Xc est 100 fois plus petite, soit **32 Ω**.",
        "Le même condensateur gêne beaucoup le ronflement du secteur et presque pas les sons aigus.",
      ]),
      calcul("Quelle est la réactance d'un condensateur de 100 nF à 1 kHz ?", 1 / (TAU * 1e3 * 100e-9), "Ω",
        "Xc = 1 / (6,28 × f × C), avec C = 0,000 000 1 F.",
        ["6,28 × 1 000 × 0,000 000 1 = 0,000 628.", "Xc = 1 / 0,000 628 ≈ **1,59 kΩ**."], { tol: 0.02 }),
      qcm("On double la fréquence du signal. La réactance du condensateur :", [
        "Double",
        "Est divisée par deux",
        "Ne change pas",
        "Est divisée par quatre",
      ], 1, "La fréquence est en bas de la fraction : deux fois plus de fréquence, deux fois moins de réactance."),
      notion("Les deux extrêmes", [
        "**Fréquence très basse** (et continu) : réactance énorme. Le condensateur se comporte comme un **interrupteur ouvert**.",
        "**Fréquence très haute** : réactance minuscule. Il se comporte comme un **fil**.",
        "Ce réflexe suffit souvent à comprendre un schéma sans aucun calcul.",
      ]),
      calcul("Un condensateur de liaison de 1 µF reçoit 0,5 V efficace à 200 Hz. Quel courant le traverse ?", 0.5 * TAU * 200 * 1e-6, "A",
        "Calcule Xc, puis I = U / Xc.",
        ["Xc = 1 / (6,28 × 200 × 0,000 001) ≈ 796 Ω.", "I = 0,5 / 796 ≈ **0,63 mA**."], { tol: 0.03 }),
      piege("Une réactance n'est pas une résistance", [
        "La réactance se compte en ohms, mais un condensateur idéal **ne chauffe pas** : il prend de l'énergie pendant un quart de période et la rend au quart suivant.",
        "Autre différence : sa valeur change avec la fréquence. Une résistance de 1 kΩ fait 1 kΩ à toutes les fréquences.",
      ]),
      radio("Un premier tri", [
        "Dans la radio, un condensateur de 100 nF oppose 32 kΩ au ronflement de 50 Hz et seulement 1,6 Ω à une station à 1 MHz. Il sait déjà faire la différence.",
      ]),
      fin("La bobine fait exactement l'inverse.",
        "**Réactance** d'un condensateur : **Xc = 1 / (6,28 × f × C)**, en ohms.",
        "Elle **baisse** quand la fréquence monte.",
        "Continu : interrupteur ouvert. Haute fréquence : fil.",
      ),
    ],
  },
  {
    ref: "8B",
    section: 8,
    title: "La bobine face à la fréquence",
    minutes: 8,
    goal: "Chiffrer l'opposition d'une bobine à un signal selon sa fréquence, et connaître le mot « impédance ».",
    ecrans: [
      rappel([
        "Une **bobine** s'oppose aux changements de courant ; en courant constant, c'est un fil (leçon 7A).",
        "La **réactance** d'un condensateur baisse quand la fréquence monte (leçon 8A).",
      ]),
      radio("L'autre moitié du tri", [
        "Un signal rapide, c'est un courant qui change sans arrêt de sens. Exactement ce qu'une bobine déteste.",
        "Ta self d'antenne de 240 µH laisse donc passer le continu sans broncher, mais résiste aux fréquences élevées.",
      ]),
      notion("La réactance d'une bobine", [
        "L'opposition d'une bobine se chiffre aussi en ohms : c'est sa réactance, notée **XL**.",
        "**XL = 6,28 × f × L**, avec f en hertz et L en henrys.",
        "Cette fois la fréquence est en haut : la réactance **monte** avec la fréquence.",
      ], { formule: "XL = 6,28 × f × L", sous: "f en hertz · L en henrys · XL en ohms" }),
      exemple("Une bobine à deux fréquences", "Une bobine de 10 mH, à 1 kHz puis à 100 kHz.", [
        "À 1 kHz : XL = 6,28 × 1 000 × 0,01 = **62,8 Ω**.",
        "À 100 kHz, la fréquence est 100 fois plus grande : XL aussi, soit **6,28 kΩ**.",
      ]),
      calcul("Quelle est la réactance de ta self d'antenne de 240 µH à 1 MHz ?", TAU * 1e6 * 240e-6, "Ω",
        "XL = 6,28 × f × L, avec L = 0,000 24 H.",
        ["6,28 × 1 000 000 = 6 280 000.", "6 280 000 × 0,000 24 ≈ **1,51 kΩ**."], { tol: 0.02 }),
      notion("Le miroir, encore", [
        "**Condensateur** : ouvert en continu, fil en haute fréquence. Sa réactance baisse quand f monte.",
        "**Bobine** : fil en continu, ouverte en haute fréquence. Sa réactance monte quand f monte.",
      ], { schema: "reactance" }),
      qcm("Une bobine est en série avec un haut-parleur. Quels sons atteignent le haut-parleur le plus facilement ?", [
        "Les aigus",
        "Les graves : la réactance de la bobine est faible aux basses fréquences",
        "Tous de la même façon",
        "Aucun",
      ], 1, "La bobine résiste aux fréquences élevées : elle laisse passer les graves et freine les aigus."),
      notion("Le mot exact : l'impédance", [
        "Résistance, réactance d'un condensateur, réactance d'une bobine : trois façons de s'opposer au courant, toutes en ohms.",
        "Le mot général qui les couvre toutes est l'**impédance**, notée **Z**.",
        "Quand on lit « impédance d'entrée de 47 kΩ », on comprend : vu du signal, cette entrée s'oppose comme le feraient 47 kΩ.",
      ]),
      calcul("Une bobine de 100 mH est branchée sur du 50 Hz. Quelle est sa réactance ?", TAU * 50 * 0.1, "Ω",
        "XL = 6,28 × f × L.",
        ["6,28 × 50 × 0,1 = **31,4 Ω**."], { tol: 0.02 }),
      radio("Deux réactances qui se croisent", [
        "À 1 MHz, ta self de 240 µH oppose environ 1,5 kΩ. Un condensateur de 100 pF, à la même fréquence, oppose 1,6 kΩ.",
        "Presque la même valeur. Ce n'est pas un hasard, et toute la fin de la section repose là-dessus.",
      ]),
      fin("Associons d'abord une résistance et un condensateur : c'est le filtre le plus simple.",
        "Réactance d'une bobine : **XL = 6,28 × f × L**. Elle **monte** avec la fréquence.",
        "Bobine : fil en continu, ouverte en haute fréquence.",
        "**Impédance Z** : le mot général pour toute opposition au courant, en ohms.",
      ),
    ],
  },
  {
    ref: "8C",
    section: 8,
    title: "Le filtre passe-bas",
    minutes: 10,
    goal: "Reconnaître un filtre passe-bas, comprendre comment il agit et calculer sa fréquence de coupure.",
    ecrans: [
      rappel([
        "Un **pont diviseur** partage la tension entre deux résistances ; la sortie se prend sur celle du bas (leçon 2I).",
        "La réactance d'un condensateur, en ohms, baisse quand la fréquence monte (leçon 8A).",
      ]),
      radio("Un sifflement derrière le détecteur", [
        "À la sortie du détecteur de la section 6, le son est là. Mais il reste, mêlé à lui, des sifflements aigus et un peu du signal rapide de la station.",
        "Il faudrait une pièce qui laisse passer les sons, jusqu'à 5 kHz environ, et retienne tout ce qui est plus rapide.",
      ]),
      notion("Une image : la passoire", [
        "Une passoire laisse passer l'eau et retient les pâtes. Elle trie selon la taille.",
        "En électronique, on trie selon la **fréquence**. Le montage qui fait ce tri s'appelle un **filtre**.",
      ]),
      notion("Un pont diviseur qui change avec la fréquence", [
        "Prends un pont diviseur et remplace la résistance du bas par un condensateur.",
        "**Aux basses fréquences**, le condensateur a une réactance énorme : presque toute la tension reste sur lui, donc à la sortie. Le signal passe.",
        "**Aux hautes fréquences**, sa réactance s'effondre : il se comporte comme un fil vers la masse. La sortie tombe presque à zéro.",
        "Ce filtre laisse passer le bas et retient le haut : c'est un **passe-bas**.",
      ], { schema: "passe-bas" }),
      notion("Le mot exact : la fréquence de coupure", [
        "La frontière entre « passe » et « ne passe plus » est la fréquence où la réactance du condensateur **égale la résistance**.",
        "On l'appelle la **fréquence de coupure**, notée **fc** : **fc = 1 / (6,28 × R × C)**.",
        "À cette fréquence, la sortie vaut **0,7 fois** l'entrée. En décibels : **−3 dB**.",
        "La frontière n'est pas un mur : le filtre atténue en douceur, de plus en plus à mesure que la fréquence monte.",
      ], { formule: "fc = 1 / (6,28 × R × C)", sous: "à fc : sortie = 0,7 × entrée, soit −3 dB" }),
      exemple("Calculer une coupure", "Passe-bas avec R = 1 kΩ et C = 100 nF.", [
        "R × C = 1 000 × 0,000 000 1 = 0,000 1.",
        "6,28 × 0,000 1 = 0,000 628.",
        "fc = 1 / 0,000 628 ≈ **1,6 kHz**.",
      ]),
      calcul("Passe-bas avec R = 4,7 kΩ et C = 10 nF. Fréquence de coupure ?", 1 / (TAU * 4700 * 10e-9), "Hz",
        "fc = 1 / (6,28 × R × C).",
        ["R × C = 4 700 × 0,000 000 01 = 0,000 047.", "6,28 × 0,000 047 ≈ 0,000 295.", "fc ≈ **3,4 kHz**."], { tol: 0.02 }),
      labo("Place la coupure à 1 kHz", "filtre-rc", "Choisis R et C pour une coupure à **1 kHz** (à 5 % près).", {
        but: "fc1k",
        texte: ["Plusieurs couples conviennent : seul le produit R × C compte.", "Promène ensuite le curseur de fréquence et regarde la sortie s'effacer."],
      }),
      qcm("Tu veux abaisser la fréquence de coupure d'un passe-bas. Que fais-tu ?", [
        "Je diminue R",
        "J'augmente R ou C",
        "Je diminue C",
        "J'augmente la tension d'entrée",
      ], 1, "R et C sont en bas de la fraction : plus leur produit est grand, plus la coupure est basse."),
      piege("Pourquoi 0,7 et pas la moitié ?", [
        "Avec deux résistances égales, un pont donne la moitié. Ici, résistance et réactance sont égales, et la sortie vaut pourtant 0,7.",
        "La raison : les tensions sur R et sur C ne passent pas par leur crête **au même instant**. Elles ne s'additionnent donc pas comme deux nombres. La leçon facultative de fin de section le montre.",
      ]),
      radio("Le filtre de la radio", [
        "Avec R = 10 kΩ et C = 3,3 nF, la coupure tombe vers **4,8 kHz** : juste au-dessus des sons utiles d'une station.",
      ]),
      fin("Que reste-t-il exactement d'un signal bien plus rapide que la coupure ?",
        "Un **filtre** trie les signaux selon leur fréquence.",
        "**Passe-bas** : R, puis C vers la masse. Les basses fréquences passent.",
        "**Fréquence de coupure** : **fc = 1 / (6,28 × R × C)**. La sortie y vaut 0,7 fois l'entrée (−3 dB).",
      ),
    ],
  },
  {
    ref: "8D",
    section: 8,
    title: "Loin de la coupure",
    minutes: 8,
    goal: "Prévoir de tête ce qu'un passe-bas laisse d'un signal situé bien au-dessus ou bien en dessous de sa coupure.",
    ecrans: [
      rappel([
        "Un **passe-bas** a une fréquence de coupure fc = 1 / (6,28 × R × C) ; la sortie y vaut 0,7 fois l'entrée (leçon 8C).",
        "En décibels : diviser par 2 = **−6 dB**, diviser par 10 = **−20 dB** (leçon 4F).",
      ]),
      radio("Assez pour la station ?", [
        "Le filtre de la radio coupe vers 5 kHz. Le signal de la station, lui, est à 1 MHz.",
        "Qu'en reste-t-il après le filtre : la moitié, un dixième, presque rien ?",
      ]),
      notion("Bien en dessous : rien ne change", [
        "Pour un signal dix fois plus lent que la coupure, le condensateur est presque un interrupteur ouvert.",
        "La sortie vaut pratiquement l'entrée. Le filtre est invisible.",
      ]),
      notion("Bien au-dessus : une règle très simple", [
        "Au-dessus de la coupure, chaque fois que la fréquence **double**, la sortie est **divisée par 2**.",
        "Chaque fois que la fréquence est **multipliée par 10**, la sortie est **divisée par 10**.",
        "D'où la règle : **sortie ≈ entrée × fc / f**. Elle est juste dès que f dépasse trois ou quatre fois fc.",
      ], { formule: "sortie ≈ entrée × fc / f", sous: "valable bien au-dessus de la coupure" }),
      exemple("Appliquer la règle", "Un passe-bas coupe à 1 kHz. On lui envoie 2 V à 20 kHz.", [
        "20 kHz, c'est 20 fois la coupure.",
        "La sortie est divisée par 20 : 2 / 20 = **0,1 V**.",
      ]),
      calcul("Le filtre de la radio coupe à 5 kHz. Par combien divise-t-il le signal de la station, à 1 MHz ?", 200, "",
        "Combien de fois 1 MHz dépasse-t-il 5 kHz ?",
        ["1 000 000 / 5 000 = 200.", "Le signal de la station est divisé par **200**."], { tol: 0.02 }),
      notion("Les mots du métier", [
        "Multiplier une fréquence par 10, c'est monter d'une **décade**. La doubler, c'est monter d'une **octave**, comme en musique.",
        "On dit donc qu'un passe-bas simple descend de **20 dB par décade**, ou de **6 dB par octave**.",
      ]),
      calcul("Un passe-bas coupe à 3 kHz. Quel est son gain, en décibels, à 30 kHz ?", -20, "dB",
        "30 kHz, c'est une décade au-dessus de la coupure.",
        ["Dix fois la coupure : sortie divisée par 10.", "Diviser par 10, c'est **−20 dB**."], { tol: 0.03 }),
      labo("Une décade au-dessus", "filtre-rc", "En passe-bas, place le curseur de fréquence **10 fois au-dessus de la coupure**, puis lis le gain.", {
        but: "decade",
        texte: ["Tu dois lire environ −20 dB.", "Essaie aussi 2 fois au-dessus : environ −6 dB."],
      }),
      qcm("Un passe-bas coupe à 500 Hz. Que devient un son de 50 Hz ?", [
        "Il est divisé par 10",
        "Il passe pratiquement intact",
        "Il est supprimé",
        "Il est amplifié",
      ], 1, "50 Hz est une décade en dessous de la coupure : le filtre n'y touche presque pas."),
      radio("Verdict", [
        "Le signal de la station ressort 200 fois plus faible, et les sons passent intacts. Le sifflement a disparu.",
      ]),
      fin("En échangeant la place de R et de C, le filtre fait le tri inverse.",
        "Bien en dessous de fc : le passe-bas ne change rien.",
        "Bien au-dessus : **sortie ≈ entrée × fc / f**.",
        "Soit **−20 dB par décade** (fréquence × 10), ou −6 dB par octave (fréquence × 2).",
      ),
    ],
  },
  {
    ref: "8E",
    section: 8,
    title: "Le passe-haut et le condensateur de liaison",
    minutes: 9,
    goal: "Reconnaître un filtre passe-haut et choisir un condensateur de liaison qui ne coupe pas les sons graves.",
    ecrans: [
      rappel([
        "Un **condensateur de liaison** relie deux étages en bloquant le continu (leçon 5E).",
        "Un passe-bas a sa coupure à **fc = 1 / (6,28 × R × C)** (leçon 8C).",
      ]),
      radio("Un son sans graves", [
        "Au club, une radio sonne « nasillard » : les voix sont là, mais sans aucune basse.",
        "Le coupable est un condensateur de liaison trop petit. Pour comprendre, il faut voir ce condensateur comme un filtre.",
      ]),
      notion("Le mot exact : le passe-haut", [
        "Échange les deux pièces du passe-bas : le **condensateur en série**, la **résistance vers la masse**.",
        "**Aux basses fréquences**, le condensateur a une réactance énorme : il retient le signal. Rien n'arrive à la sortie.",
        "**Aux hautes fréquences**, il se comporte comme un fil : tout passe.",
        "C'est un **passe-haut**. Sa fréquence de coupure se calcule avec la même formule.",
      ], { schema: "passe-haut", formule: "fc = 1 / (6,28 × R × C)" }),
      notion("La liaison est un passe-haut", [
        "Un condensateur de liaison n'est jamais seul : il débouche sur l'entrée de l'étage suivant, qui a une **résistance d'entrée**.",
        "Condensateur en série, résistance vers la masse : c'est un passe-haut, qu'on le veuille ou non.",
        "Il bloque le continu, comme prévu. Mais si sa coupure est trop haute, il retient aussi les sons graves.",
      ]),
      exemple("Vérifier une liaison", "Liaison de 1 µF vers une entrée de 22 kΩ.", [
        "R × C = 22 000 × 0,000 001 = 0,022.",
        "6,28 × 0,022 ≈ 0,138.",
        "fc = 1 / 0,138 ≈ **7 Hz**. Les sons commencent vers 100 Hz : aucun n'est touché.",
      ]),
      calcul("Liaison de 10 nF vers une entrée de 22 kΩ. Fréquence de coupure ?", 1 / (TAU * 22e3 * 10e-9), "Hz",
        "fc = 1 / (6,28 × R × C).",
        ["R × C = 22 000 × 0,000 000 01 = 0,000 22.", "6,28 × 0,000 22 ≈ 0,001 38.", "fc ≈ **720 Hz** : toutes les basses sont perdues."], { tol: 0.03 }),
      notion("La règle du club", [
        "On place la coupure d'une liaison **dix fois plus bas** que le son le plus grave à transmettre.",
        "Pour des sons à partir de 100 Hz : coupure vers 10 Hz ou moins.",
        "Un condensateur plus gros ne nuit pas : il abaisse simplement la coupure.",
      ]),
      labo("Choisis le condensateur de liaison", "filtre-rc", "En **passe-haut**, avec **R = 10 kΩ**, choisis C pour une coupure entre **3 et 5,5 Hz**.", {
        but: "liaison",
        texte: ["Le filtre est déjà en passe-haut avec 10 kΩ.", "Il faut un condensateur de quelques microfarads."],
      }),
      qcm("Une radio manque de graves. Sa liaison est de 10 nF vers 22 kΩ. Que fais-tu ?", [
        "Je remplace le condensateur par un 1 µF",
        "Je remplace le condensateur par un 1 nF",
        "Je diminue la résistance d'entrée",
        "Je retire le condensateur",
      ], 0, "Cent fois plus de capacité : la coupure descend de 720 Hz à 7 Hz. Retirer le condensateur laisserait passer le continu."),
      radio("Panne réparée", [
        "Un 1 µF à la place du 10 nF, et la radio du club retrouve ses basses.",
        "Les condensateurs de liaison de ta radio sont calculés de la même façon.",
      ]),
      fin("Un filtre ne vit jamais seul : ce qui le précède et ce qui le suit déplacent sa coupure.",
        "**Passe-haut** : C en série, R vers la masse. Même formule de coupure.",
        "Un condensateur de liaison forme un passe-haut avec la résistance d'entrée qui suit.",
        "Règle : coupure **dix fois sous** la fréquence la plus basse à transmettre.",
      ),
    ],
  },
  {
    ref: "8F",
    section: 8,
    title: "Ce qui entoure un filtre",
    minutes: 8,
    goal: "Tenir compte de l'étage qui précède un filtre et de celui qui le suit, et appliquer la règle du facteur 10.",
    ecrans: [
      rappel([
        "Un pont diviseur **chargé** donne moins que prévu ; la charge doit être dix fois plus grande que les résistances du pont (leçon 2J).",
        "Une source réelle a une **résistance interne** (leçon 2K).",
      ]),
      radio("Un filtre qui ne coupe pas où il faut", [
        "Sur le papier, le filtre de la radio coupe à 4,8 kHz. Monté derrière le préampli, il coupe plus bas, et le son paraît un peu étouffé.",
        "Le calcul n'était pas faux. Il avait seulement oublié les voisins du filtre.",
      ]),
      notion("L'étage d'avant s'ajoute à R", [
        "L'étage qui envoie le signal a une résistance de sortie. Elle se trouve **en série** avec la résistance du filtre.",
        "Vue du condensateur, la résistance totale est donc **R + résistance de sortie**. La coupure descend.",
      ]),
      exemple("Recalculer avec la source", "Filtre de 10 kΩ et 3,3 nF, derrière un préampli de 1 kΩ de résistance de sortie.", [
        "Résistance totale : 10 kΩ + 1 kΩ = **11 kΩ**.",
        "R × C = 11 000 × 0,000 000 003 3 ≈ 0,000 036 3.",
        "fc = 1 / (6,28 × 0,000 036 3) ≈ **4,4 kHz** au lieu de 4,8 kHz.",
      ]),
      calcul("Filtre de 4,7 kΩ et 10 nF, derrière un étage de 2,2 kΩ de résistance de sortie. Fréquence de coupure réelle ?", 1 / (TAU * 6900 * 10e-9), "Hz",
        "Ajoute d'abord la résistance de sortie à R.",
        ["R totale = 4,7 + 2,2 = 6,9 kΩ.", "R × C = 6 900 × 0,000 000 01 = 0,000 069.", "fc = 1 / (6,28 × 0,000 069) ≈ **2,3 kHz**."], { tol: 0.03 }),
      notion("L'étage d'après charge la sortie", [
        "L'étage qui reçoit le signal a une résistance d'entrée. Elle se trouve **en parallèle** sur le condensateur.",
        "Elle forme un pont diviseur avec R : même pour les sons les plus graves, la sortie n'est plus égale à l'entrée.",
      ]),
      exemple("Mesurer la perte", "Filtre de 10 kΩ, suivi d'un étage de 100 kΩ de résistance d'entrée. Que reste-t-il d'un son grave ?", [
        "Pour un son grave, le condensateur ne compte pas : il reste un pont 10 kΩ / 100 kΩ.",
        "Sortie = entrée × 100 / (10 + 100) ≈ **0,91 × entrée**.",
        "Moins de 10 % de perte : acceptable.",
      ]),
      notion("La règle du facteur 10", [
        "Pour qu'un filtre se comporte comme sur le papier :",
        "l'étage d'avant a une résistance de sortie **dix fois plus petite** que R ;",
        "l'étage d'après a une résistance d'entrée **dix fois plus grande** que R.",
        "Sinon, on les compte dans le calcul, comme dans les deux exemples.",
      ]),
      qcm("Un filtre utilise R = 10 kΩ. Quel étage peut le suivre sans le fausser ?", [
        "Une entrée de 1 kΩ",
        "Une entrée de 10 kΩ",
        "Une entrée de 100 kΩ ou plus",
        "Un écouteur de 32 Ω",
      ], 2, "Dix fois plus que la résistance du filtre : la charge compte pour moins de 10 %."),
      piege("Deux filtres identiques à la suite", [
        "Brancher deux filtres identiques l'un derrière l'autre ne donne pas un filtre « deux fois meilleur » propre : le second charge le premier.",
        "On donne au second une résistance dix fois plus grande, avec un condensateur dix fois plus petit pour garder la même coupure.",
      ]),
      radio("Le filtre corrigé", [
        "Dans ta radio, le filtre compte le préampli : on a choisi le condensateur pour que la coupure réelle tombe bien vers 5 kHz.",
      ]),
      fin("Le son est propre. Reste le problème du début de la section 7 : choisir une station. Il faut réunir bobine et condensateur.",
        "L'étage d'avant **s'ajoute** à R : la coupure descend.",
        "L'étage d'après est **en parallèle** sur la sortie : le niveau baisse.",
        "Règle du **facteur 10** : avant, dix fois plus petit ; après, dix fois plus grand.",
      ),
    ],
  },
  {
    ref: "8G",
    section: 8,
    title: "La résonance",
    minutes: 10,
    goal: "Comprendre ce qui se passe quand on associe une bobine et un condensateur, et calculer leur fréquence de résonance.",
    ecrans: [
      rappel([
        "La réactance d'un condensateur **baisse** quand la fréquence monte ; celle d'une bobine **monte** (leçons 8A et 8B).",
        "Un condensateur stocke de l'énergie dans sa charge, une bobine dans son champ magnétique (leçons 5G et 7D).",
      ]),
      radio("Une station parmi cent", [
        "Les stations sont rangées tous les 9 kHz, autour de 1 MHz. Un filtre à résistance et condensateur est bien trop doux pour en isoler une seule.",
        "Il faut un montage qui réagisse très fort à **une** fréquence, et presque pas aux autres.",
      ]),
      notion("Une image : la balançoire", [
        "Une balançoire a son rythme à elle. Pousse-la à ce rythme, même doucement : elle monte très haut.",
        "Pousse-la à n'importe quel autre rythme : elle bouge à peine, même en forçant.",
        "Ce rythme propre, où une petite poussée produit un grand mouvement, s'appelle la **résonance**.",
      ]),
      notion("Bobine et condensateur ensemble", [
        "Branche une bobine et un condensateur l'un sur l'autre. Le condensateur chargé se vide dans la bobine ; le courant de la bobine, par inertie, recharge le condensateur dans l'autre sens ; et ainsi de suite.",
        "L'énergie fait des allers-retours entre les deux, à un rythme fixé par L et C. C'est la balançoire de l'électronique.",
        "Ce rythme est la fréquence où les deux réactances sont **égales** : XL = Xc.",
      ], { schema: "lc-resonance" }),
      notion("Le mot exact : la fréquence de résonance", [
        "La **fréquence de résonance** se note **f0** : **f0 = 1 / (6,28 × √(L × C))**.",
        "Le signe **√** est la **racine carrée** : le nombre qui, multiplié par lui-même, redonne celui de départ. √9 = 3, car 3 × 3 = 9. Ta calculatrice a une touche √.",
        "Plus L ou C est grand, plus la résonance est basse : une balançoire aux longues cordes bat plus lentement.",
      ], { formule: "f0 = 1 / (6,28 × √(L × C))", sous: "L en henrys · C en farads · f0 en hertz" }),
      exemple("Calculer une résonance", "Ta self de 240 µH avec un condensateur de 100 pF.", [
        "L × C = 0,000 24 × 0,000 000 000 1 = 0,000 000 000 000 024.",
        "Sa racine carrée : ≈ 0,000 000 155.",
        "6,28 × 0,000 000 155 ≈ 0,000 000 973.",
        "f0 = 1 / 0,000 000 973 ≈ **1,03 MHz**.",
      ]),
      calcul("Ta self de 240 µH avec un condensateur de 150 pF. Fréquence de résonance ?", 1 / (TAU * Math.sqrt(240e-6 * 150e-12)), "Hz",
        "f0 = 1 / (6,28 × √(L × C)).",
        ["L × C = 0,000 24 × 0,000 000 000 15 = 0,000 000 000 000 036.", "Racine carrée : ≈ 0,000 000 19.", "f0 = 1 / (6,28 × 0,000 000 19) ≈ **839 kHz**."], { tol: 0.02 }),
      labo("Accorde sur 1 MHz", "lc", "Règle L et C pour une résonance à **1 MHz** (à 1 % près).", {
        but: "1MHz",
        texte: ["La courbe montre ce que le montage laisse à chaque fréquence.", "Le pic se déplace quand tu changes L ou C."],
      }),
      notion("En parallèle : le circuit bouchon", [
        "Monte la bobine et le condensateur **en parallèle**, entre le fil du signal et la masse.",
        "Loin de la résonance, l'un des deux a toujours une faible réactance : le signal fuit vers la masse, par la bobine s'il est lent, par le condensateur s'il est rapide.",
        "À la résonance, l'énergie tourne entre les deux et plus rien ne fuit : l'ensemble a une impédance **très grande**. On l'appelle un **circuit bouchon**. Seule cette fréquence reste sur le fil.",
      ]),
      qcm("On remplace le condensateur d'un circuit bouchon par un plus gros. La fréquence de résonance :", [
        "Monte",
        "Baisse",
        "Ne change pas",
        "Double",
      ], 1, "L × C grandit, sa racine aussi, et elle est en bas de la fraction : f0 baisse."),
      radio("Le tri est possible", [
        "Avec ta self de 240 µH et une centaine de picofarads, le circuit bouchon de la radio ne garde que les signaux proches de 1 MHz.",
      ]),
      fin("« Proches de 1 MHz », c'est encore vague. Avec quelle finesse ce montage sépare-t-il deux stations voisines ?",
        "Bobine et condensateur échangent leur énergie à un rythme propre : la **résonance**.",
        "**f0 = 1 / (6,28 × √(L × C))**. C'est la fréquence où XL = Xc.",
        "En parallèle, c'est un **circuit bouchon** : impédance très grande à f0, faible ailleurs.",
      ),
    ],
  },
  {
    ref: "8H",
    section: 8,
    title: "La finesse du pic",
    minutes: 8,
    goal: "Mesurer la finesse d'une résonance par son facteur de qualité et savoir ce qui l'améliore ou la dégrade.",
    ecrans: [
      rappel([
        "Un **circuit bouchon** ne garde que les signaux proches de sa fréquence de résonance f0 (leçon 8G).",
        "Le fil d'une bobine a une **résistance** qui fait perdre un peu de signal (leçon 7G).",
      ]),
      radio("Deux stations à la fois", [
        "Ta radio est réglée sur une station, mais on entend en fond sa voisine, 9 kHz plus loin.",
        "Le pic de résonance est trop large : il laisse passer les deux. Il faut un moyen de dire sa finesse.",
      ]),
      notion("Une image : la cloche et la casserole", [
        "Frappe une cloche : elle sonne longtemps, sur une note très précise.",
        "Frappe une casserole : un « clong » bref, sans note nette. Son énergie se perd tout de suite.",
        "Moins un objet perd d'énergie à chaque aller-retour, plus sa résonance est nette.",
      ]),
      notion("Le mot exact : le facteur de qualité", [
        "On mesure la largeur du pic entre les deux fréquences où la sortie vaut 0,7 fois le maximum (−3 dB). C'est la **largeur de bande**.",
        "Le **facteur de qualité**, noté **Q**, compare la fréquence de résonance à cette largeur : **Q = f0 / largeur de bande**.",
        "Grand Q : pic étroit, tri fin. Petit Q : pic large, tri grossier.",
      ], { formule: "Q = f0 / largeur de bande" }),
      exemple("Lire un facteur de qualité", "Un circuit résonne à 1 MHz. Son pic est large de 20 kHz.", [
        "Q = f0 / largeur = 1 000 000 / 20 000.",
        "Q = **50**.",
      ]),
      calcul("Un circuit bouchon résonne à 800 kHz avec Q = 32. Quelle est sa largeur de bande ?", 25e3, "Hz",
        "Largeur de bande = f0 / Q.",
        ["800 000 / 32 = **25 kHz**."]),
      notion("Ce qui élargit le pic", [
        "Tout ce qui fait perdre de l'énergie : la résistance du fil de la bobine, et tout ce qu'on branche sur le circuit (l'antenne, le détecteur, l'écouteur).",
        "Plus ce qu'on branche a une **grande** résistance, moins il prélève d'énergie, et plus le pic reste fin.",
      ]),
      labo("Affine le pic : Q = 50", "lc", "Règle la **résistance en amont**, par laquelle le signal arrive, pour obtenir **Q ≈ 50**. Regarde le pic se resserrer.", {
        but: "Q50",
        texte: ["Une grande résistance prélève peu d'énergie.", "Compare la largeur du pic à Q = 5 et à Q = 50."],
      }),
      qcm("Deux stations sont séparées de 9 kHz, vers 900 kHz. Quel facteur de qualité faut-il au moins pour un pic large de 9 kHz ?", [
        "9",
        "100",
        "900",
        "10",
      ], 1, "Q = f0 / largeur = 900 000 / 9 000 = 100."),
      piege("Trop fin, c'est trop aussi", [
        "Une station occupe elle-même une petite largeur, environ 9 kHz : c'est là que loge le son.",
        "Un pic beaucoup plus étroit couperait les aigus de la station choisie. On vise un pic de la largeur d'une station, pas plus fin.",
      ]),
      radio("Soigner le circuit d'accord", [
        "Pour un bon Q, la self de la radio est bobinée en fil pas trop fin, et le détecteur est branché de façon à prélever peu d'énergie.",
      ]),
      fin("Il ne manque que le bouton pour passer d'une station à l'autre.",
        "**Largeur de bande** : largeur du pic à −3 dB.",
        "**Facteur de qualité : Q = f0 / largeur de bande**. Grand Q, pic fin.",
        "Les pertes (fil de la bobine, étages branchés dessus) élargissent le pic.",
      ),
    ],
  },
  {
    ref: "8I",
    section: 8,
    title: "Projet : le circuit d'accord de la radio",
    minutes: 9,
    goal: "Calculer la plage de stations que couvre la radio avec sa self et un condensateur variable.",
    ecrans: [
      rappel([
        "**f0 = 1 / (6,28 × √(L × C))** : changer C déplace la résonance (leçon 8G).",
        "Ta self d'antenne fait **240 µH** (leçon 7G).",
      ]),
      radio("Le cahier des charges", [
        "Les stations à recevoir s'étalent de **540 kHz à 1 600 kHz**.",
        "La self est fixe. Pour passer d'une station à l'autre, c'est le condensateur qui doit changer, en tournant un bouton.",
      ]),
      notion("Le condensateur variable", [
        "Un **condensateur variable** a deux jeux de lames métalliques : l'un fixe, l'autre qui tourne avec le bouton.",
        "Lames entièrement engagées : les armatures se font face sur une grande surface, la capacité est maximale. Lames sorties : capacité minimale.",
        "Celui de la radio va de **30 pF à 365 pF**.",
      ], { schema: "lc-accord" }),
      exemple("Le bas de la bande", "Self de 240 µH, condensateur au maximum : 365 pF.", [
        "L × C = 0,000 24 × 0,000 000 000 365 ≈ 0,000 000 000 000 087 6.",
        "Racine carrée : ≈ 0,000 000 296.",
        "f0 = 1 / (6,28 × 0,000 000 296) ≈ **538 kHz**. Le bas de la bande est couvert.",
      ]),
      calcul("Même self de 240 µH, condensateur au minimum : 30 pF. Fréquence de résonance ?", 1 / (TAU * Math.sqrt(240e-6 * 30e-12)), "Hz",
        "f0 = 1 / (6,28 × √(L × C)).",
        ["L × C = 0,000 24 × 0,000 000 000 03 = 0,000 000 000 000 007 2.", "Racine carrée : ≈ 0,000 000 084 9.", "f0 ≈ **1,88 MHz** : le haut de la bande est couvert, avec de la marge."], { tol: 0.02 }),
      notion("Un raccourci : la règle du quart", [
        "La capacité est sous une racine carrée. Pour **doubler** la fréquence, il faut donc diviser la capacité par **quatre**.",
        "À l'inverse : quatre fois plus de capacité, fréquence divisée par deux.",
      ]),
      exemple("Utiliser le raccourci", "Le circuit résonne à 1 MHz avec 105 pF. Quelle capacité pour 500 kHz ?", [
        "500 kHz, c'est la moitié de 1 MHz.",
        "Fréquence divisée par 2 : capacité multipliée par 4.",
        "C = 105 × 4 = **420 pF**.",
      ]),
      calcul("Le circuit résonne à 600 kHz avec 300 pF. Quelle capacité, en picofarads, pour 1 200 kHz ?", 75, "pF",
        "Fréquence doublée : capacité divisée par 4.",
        ["300 / 4 = **75 pF**."]),
      labo("Descends en bas de la bande", "lc", "Garde **L = 240 µH** et règle C pour amener la résonance vers **540 kHz** (entre 525 et 555 kHz).", {
        but: "540k",
        texte: ["C'est le condensateur variable presque entièrement engagé.", "Regarde aussi où tombe le pic avec 30 pF."],
      }),
      qcm("Tu tournes le bouton d'accord pour engager les lames du condensateur. La radio se déplace vers :", [
        "Les stations de fréquence plus élevée",
        "Les stations de fréquence plus basse",
        "Aucune autre station",
        "Un son plus fort",
      ], 1, "Lames engagées : capacité plus grande, donc résonance plus basse."),
      piege("La main qui dérègle", [
        "Approcher la main du circuit d'accord ajoute quelques picofarads entre lui et ton corps : la station glisse.",
        "C'est pourquoi le condensateur variable a un axe relié à la masse, et un bouton en plastique.",
      ]),
      radio("Module « Accord et filtres »", [
        "Ta self de 240 µH et le condensateur variable de 30 à 365 pF forment le circuit d'accord : le bouton balaie toute la bande, de 538 kHz à 1,88 MHz.",
        "Derrière le détecteur, le passe-bas nettoie le son. Le module de la section 8 est prêt.",
      ]),
      fin("La section 9 assemble tout : antenne, accord, détecteur, écouteur. La radio va parler.",
        "**Condensateur variable** : 30 à 365 pF, réglé par le bouton d'accord.",
        "Avec 240 µH, la radio couvre de **538 kHz à 1,88 MHz**.",
        "Pour doubler la fréquence, on divise la capacité par **quatre**.",
      ),
    ],
  },
  {
    ref: "8J",
    section: 8,
    plus: true,
    title: "Pour aller plus loin : résistance et réactance ensemble",
    minutes: 8,
    goal: "Comprendre pourquoi résistance et réactance ne s'additionnent pas simplement, et ce que cela change pour la puissance.",
    ecrans: [
      rappel([
        "À la coupure d'un filtre, résistance et réactance sont égales, et la sortie vaut pourtant **0,7** fois l'entrée (leçon 8C).",
        "Deux signaux peuvent être **décalés** dans le temps : c'est leur différence de phase (leçon 4D). Cette leçon est **facultative**.",
      ]),
      radio("Le mystère du 0,7", [
        "Deux résistances égales donnent la moitié. Une résistance et une réactance égales donnent 0,7. D'où vient l'écart ?",
      ]),
      notion("Un quart de période de décalage", [
        "Dans une résistance, tension et courant montent et descendent ensemble.",
        "Dans un condensateur, la tension est en retard d'**un quart de période** sur le courant : quand le courant est à sa crête, la tension passe par zéro.",
        "Dans un montage en série, le courant est le même partout. Les tensions sur R et sur C n'atteignent donc **jamais leur crête au même instant**.",
      ]),
      notion("Le triangle", [
        "Pour additionner deux grandeurs décalées d'un quart de période, on les dessine comme les deux côtés d'un **triangle rectangle**. Le total est le grand côté.",
        "Pour une résistance R en série avec une réactance X : **Z = √(R² + X²)**.",
        "Avec R = X : Z = R × √2 ≈ 1,41 × R. Chaque pièce porte donc 1 / 1,41 = **0,7** de la tension totale. Le mystère est levé.",
      ], { formule: "Z = √(R² + X²)", sous: "résistance et réactance en série" }),
      exemple("Le triangle 3, 4, 5", "Une résistance de 3 kΩ en série avec une réactance de 4 kΩ.", [
        "R² = 9, X² = 16 (en comptant en kilo-ohms).",
        "Somme : 25. Racine carrée : 5.",
        "Z = **5 kΩ**, et non 7 kΩ.",
      ]),
      calcul("Une résistance de 2,2 kΩ en série avec un condensateur dont la réactance vaut 1,59 kΩ. Impédance totale ?", Math.hypot(2200, 1590), "Ω",
        "Z = √(R² + X²).",
        ["2,2² = 4,84 ; 1,59² ≈ 2,53.", "Somme : 7,37. Racine carrée ≈ 2,71.", "Z ≈ **2,71 kΩ**."], { tol: 0.02 }),
      labo("Trouve les côtés égaux", "phaseur", "Règle le rapport entre réactance et résistance pour que l'angle vaille **45°**, puis lis les tensions.", {
        but: "45",
        texte: ["À 45°, les deux côtés sont égaux : tu es à la fréquence de coupure.", "Chaque tension vaut alors 0,7 fois l'entrée."],
      }),
      notion("Côté puissance", [
        "Ce décalage a une conséquence : un condensateur ou une bobine idéale **ne consomme rien** en moyenne. L'énergie prise pendant un quart de période est rendue au suivant.",
        "Dans un montage mixte, seule la partie résistance chauffe : **P = R × I²**.",
        "Pour un appareil réel, on écrit **P = U × I × facteur de puissance**. Ce facteur vaut 1 pour une résistance pure, 0 pour une réactance pure.",
      ]),
      calcul("Un moteur de ventilateur tire 0,4 A sous 230 V, avec un facteur de puissance de 0,7. Quelle puissance consomme-t-il vraiment ?", 230 * 0.4 * 0.7, "W",
        "P = U × I × facteur de puissance.",
        ["230 × 0,4 = 92.", "92 × 0,7 ≈ **64 W**."], { tol: 0.02 }),
      qcm("Une résistance de 1 kΩ en série avec une réactance de 1 kΩ. L'impédance totale vaut :", [
        "2 kΩ",
        "Environ 1,41 kΩ",
        "1 kΩ",
        "500 Ω",
      ], 1, "√(1² + 1²) = √2 ≈ 1,41 : on n'additionne pas directement résistance et réactance."),
      radio("Dans la radio", [
        "C'est ce triangle qui explique le 0,7 de tous tes filtres, et la largeur de bande mesurée à 0,7 fois le maximum.",
      ]),
      fin("La section 9 assemble la radio complète.",
        "Résistance et réactance en série : **Z = √(R² + X²)**, pas R + X.",
        "À la coupure, R = X : chaque tension vaut 0,7 fois l'entrée.",
        "Une réactance pure ne consomme rien ; **P = U × I × facteur de puissance**.",
      ),
    ],
  },
];
