/** Section 9 · La façade : interrupteurs, relais, voyants, potentiomètres, connecteurs et marquages des composants. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const FACADE: Lecon[] = [
  {
    ref: "9A",
    section: 9,
    title: "Interrupteurs et relais",
    minutes: 13,
    goal: "Reconnaître les types d'interrupteurs, câbler une logique ET / OU avec des contacts, et savoir quand utiliser un relais.",
    ecrans: [
      notion("Le vocabulaire des contacts", [
        "Un interrupteur se décrit par ses **pôles** (combien de circuits il commande en même temps) et ses **directions** (combien de positions chaque pôle peut relier).",
        "**SPST** : un pôle, une direction (marche/arrêt). **SPDT** : un pôle, deux directions (un inverseur). **DPDT** : deux inverseurs actionnés ensemble.",
        "Un **poussoir** ne reste fermé que tant qu'on appuie : **NO** (normalement ouvert) ou **NC** (normalement fermé).",
      ]),
      qcm("Un poussoir « NC » est :", [
        "Fermé au repos, ouvert quand on appuie", "Ouvert au repos, fermé quand on appuie", "Toujours fermé", "Un interrupteur sans contact",
      ], 0, "NC = normalement fermé : appuyer l'ouvre."),
      piege("Petits signaux : contacts dorés", [
        "Les contacts argentés, prévus pour des courants forts, se couvrent d'une fine couche d'oxyde. Un courant fort la perce à chaque manœuvre ; un signal de quelques millivolts, non.",
        "Pour commuter de l'audio ou des signaux faibles (comme l'antenne de la radio), on choisit des contacts **dorés**.",
      ]),
      notion("La logique des contacts", [
        "Des contacts **en série** : le courant ne passe que si **tous** sont fermés. C'est un **ET**.",
        "Des contacts **en parallèle** : il suffit d'**un** contact fermé. C'est un **OU**.",
        "Exemple : le voyant « PRÊT » du banc d'essai s'allume si l'**antenne** est branchée ET que l'alimentation est sur **secteur**, OU si l'on appuie sur le bouton **test** du voyant : les deux premiers contacts en série, le tout en parallèle avec le bouton test.",
      ]),
      labo("Dresse la table de vérité", "portiere", "Essaie les **8 combinaisons** des trois contacts et note quand le voyant s'allume.", { but: "table" }),
      qcm("Combien de combinaisons sur 8 allument le voyant « PRÊT » ?", ["3", "4", "5", "6"], 2,
        "Bouton test appuyé : 4 cas, quel que soit le reste. Bouton relâché : seulement antenne ET secteur, 1 cas. Total : 5."),
      notion("Le va-et-vient", [
        "Pour allumer et éteindre une lampe depuis **deux endroits**, on relie deux **inverseurs** (SPDT) par deux fils : chaque inverseur peut basculer l'état de la lampe, quelle que soit la position de l'autre.",
      ]),
      labo("Commande depuis l'établi et la porte", "va-et-vient", "Allume et éteins la lampe depuis **chacun** des deux inverseurs.", { but: "deux" }),
      notion("Les relais", [
        "Un **relais** est un interrupteur actionné par un **électroaimant** : un petit courant dans la bobine ferme (ou ouvre) des contacts capables de commuter beaucoup plus, et parfaitement **isolés** de la commande.",
        "Sa bobine est une inductance : elle a besoin d'une **diode de roue libre** (section 6). On trouve aussi des **relais statiques** (sans pièce mobile), silencieux et rapides, mais avec une petite chute de tension et une fuite.",
      ]),
      calcul("Un relais 5 V a une bobine de 125 Ω. Quel courant de commande demande-t-il ?", 0.04, "A",
        "I = U / R.",
        ["I = 5 / 125 = **40 mA**."]),
      radio("Module « Marche / arrêt »", [
        "La radio reçoit son interrupteur de marche (coupé côté + de la pile) et un inverseur **pile / secteur**. Le tout est groupé sur la façade.",
      ]),
      bilan(
        "SPST, SPDT, DPDT ; poussoirs **NO** et **NC**.",
        "Contacts **dorés** pour les petits signaux.",
        "**Série = ET**, **parallèle = OU** ; va-et-vient : deux inverseurs.",
        "**Relais** : commande isolée ; diode de roue libre sur la bobine.",
      ),
    ],
  },
  {
    ref: "9B",
    section: 9,
    title: "Voyants, potentiomètres et connecteurs",
    minutes: 13,
    goal: "Calculer la résistance d'un voyant à LED, utiliser correctement potentiomètres et ajustables, et choisir un connecteur fiable.",
    ecrans: [
      notion("Les voyants à LED", [
        "Une LED se commande en **courant** : sa tension directe dépend de sa couleur (rouge ≈ 1,8–2 V, vert ≈ 2–2,2 V, bleu ou blanc ≈ 3–3,4 V). Une résistance série fixe le courant : **R = (U − Uled) / I**.",
        "Pour un voyant, **2 à 10 mA** suffisent largement avec les LED modernes. Plus, c'est éblouissant et ça vide la pile.",
      ], { schema: "led-serie", formule: "R = (U − Uled) / I" }),
      calcul("Voyant vert (2,1 V) sur la pile de 9 V, à 4 mA. Quelle résistance ?", (9 - 2.1) / 0.004, "Ω",
        "La résistance prend la pile moins la LED.",
        ["R = (9 − 2,1) / 0,004 = 1 725 Ω.", "En E12 : **1,8 kΩ** (3,8 mA) ou 1,5 kΩ (4,6 mA)."], { tol: 0.05 }),
      labo("Allume tes voyants", "led", "Choisis une résistance pour qu'une LED **rouge** sur **5 V** reçoive entre **5 et 10 mA**.", { but: "rouge" }),
      labo("Le bleu sur 9 V", "led", "LED **bleue** (3,4 V) sur **9 V** : trouve une résistance qui donne entre 2 et 10 mA.", { but: "bleu" }),
      notion("Potentiomètres et ajustables", [
        "Un **potentiomètre** de façade (volume, tonalité) et un **ajustable** (réglé une fois au tournevis sur la carte) sont des diviseurs réglables (section 2).",
        "Monté en **résistance variable** (curseur relié à une extrémité), un potentiomètre peut descendre jusqu'à **0 Ω** en butée. Il faut toujours une résistance fixe en série si ce zéro est dangereux (une LED, par exemple).",
        "Leur piste est moins précise et moins stable qu'une résistance fixe : ±20 % est courant.",
      ], { schema: "potentiometre" }),
      piege("Façade ou intérieur ?", [
        "Un réglage que l'auditeur doit pouvoir changer (volume, tonalité) va sur la **façade**, avec un bouton.",
        "Un réglage qu'on fait **une fois** à la mise au point (étalonnage du cadran, seuil d'un voyant) va **à l'intérieur**, sur un ajustable réglé au tournevis : personne ne le dérègle par erreur.",
      ]),
      exemple("Volume : piste log ou linéaire ?", "Le club hésite entre un potentiomètre de volume linéaire (« B ») et logarithmique (« A »). Que donne chacun à mi-course ?", [
        "Linéaire, à mi-course : le curseur transmet **50 %** de la tension, soit −6 dB seulement. Presque toute la plage de volume utile se joue dans le premier quart de rotation.",
        "Logarithmique, à mi-course : environ **10 à 15 %** de la tension, soit −16 à −20 dB. La sensation de volume progresse régulièrement sur tout le tour.",
        "L'oreille juge le volume en décibels (section 3) : pour un volume, on prend une piste **A**. Pour un réglage technique (seuil, étalonnage), une piste **B**.",
      ]),
      notion("Les connecteurs, maillons faibles", [
        "Les pannes les plus courantes ne viennent pas des composants, mais des **liaisons** : connecteurs mal sertis, oxydés, desserrés par les vibrations.",
        "Règles du club : un connecteur **détrompé** (qui ne se branche que dans un sens) pour l'alimentation, des contacts adaptés au courant, et jamais de connecteur d'alimentation qui puisse se brancher sur une entrée de signal.",
      ]),
      qcm("Pourquoi les connecteurs d'alimentation sont-ils détrompés ?", [
        "Pour l'esthétique", "Pour qu'on ne puisse pas les brancher à l'envers ou au mauvais endroit", "Pour réduire leur résistance", "Pour qu'ils chauffent moins",
      ], 1, "Une inversion de polarité détruit souvent le montage en une fraction de seconde."),
      radio("Module « Façade »", [
        "Voyant de marche, bouton de volume, inverseur pile / secteur, prise d'écouteur et prise d'alimentation détrompée : la façade est complète.",
      ]),
      bilan(
        "Voyant : **R = (U − Uled) / I**, 2 à 10 mA.",
        "Potentiomètre en résistance variable : toujours une **fixe en série** si 0 Ω est dangereux.",
        "Volume : piste **log (A)** ; réglage fait une fois : **ajustable** à l'intérieur.",
        "Connecteurs **détrompés** pour l'alimentation.",
      ),
    ],
  },
  {
    ref: "9C",
    section: 9,
    title: "Lire les marquages et les CMS",
    minutes: 12,
    goal: "Décoder les marquages des résistances, condensateurs et circuits intégrés sans tomber dans leurs pièges, et connaître les contraintes des composants montés en surface.",
    ecrans: [
      notion("Le code à trois chiffres", [
        "Sur les petits condensateurs et les résistances CMS, la valeur s'écrit souvent avec **trois chiffres** : deux chiffres significatifs, puis le **nombre de zéros**.",
        "Pour un condensateur, l'unité est le **picofarad** : « 473 » = 47 suivi de 3 zéros = 47 000 pF = **47 nF**. Pour une résistance, l'ohm : « 562 » = **5,6 kΩ**.",
        "Une lettre peut suivre : la **tolérance** (J = 5 %, K = 10 %, M = 20 %). Ce n'est pas « kilo » !",
      ], { schema: "cms" }),
      calcul("Un condensateur porte « 682 ». Quelle valeur, en farads ?", 6.8e-9, "F",
        "68 suivi de 2 zéros, en pF.",
        ["6 800 pF = **6,8 nF**."]),
      qcm("Un condensateur céramique est marqué « 331K ». Que vaut-il ?", ["331 kF", "330 pF à 10 %", "330 kΩ", "33 pF à 1 %"], 1,
        "33 suivi d'un zéro = 330 pF ; K = tolérance de 10 %."),
      notion("Les autres écritures", [
        "La lettre remplace la virgule : **4R7** = 4,7 Ω ; **2n2** = 2,2 nF ; **0µ47** ou **µ47** = 0,47 µF.",
        "Les résistances à 1 % utilisent **quatre chiffres** (« 4701 » = 4,7 kΩ) ou un code sur deux chiffres et une lettre, qui renvoie à une table.",
        "Les anneaux de couleur restent la règle sur les résistances traversantes (section 2).",
      ]),
      notion("Les circuits intégrés et leur brochage", [
        "Un circuit intégré porte une **référence** (souvent précédée du préfixe du fabricant) et parfois un code de lot ou de fabrication sur une seconde ligne.",
        "Le marquage ne dit rien du **brochage** : la patte 1 se repère par un point ou une encoche, et la fonction de chaque patte se lit dans la **fiche technique**. Deux boîtiers identiques peuvent avoir des brochages très différents.",
      ]),
      labo("Décode les marquages", "marquage", "Trouve la bonne valeur pour **5 marquages d'affilée**.", { but: "serie" }),
      notion("Les CMS : petits, rapides, exigeants", [
        "Les composants montés en surface (**CMS**) se repèrent par leur taille en centièmes de pouce : une **0805** fait environ 2 × 1,25 mm, une **0603** 1,6 × 0,8 mm, une **0402** 1 × 0,5 mm.",
        "Ils permettent des cartes minuscules et rapides, mais beaucoup ne portent **aucun marquage** (les condensateurs céramiques, notamment), et leur puissance admissible est faible : 1/10 W pour une 0805.",
        "Pour un prototype à la main, 0805 et 1206 restent confortables à souder.",
      ]),
      calcul("Une résistance 0402 mesure 1 mm de long. Combien en faut-il, bout à bout, pour couvrir 2,5 cm ?", 25, "",
        "Tout en millimètres.",
        ["2,5 cm = 25 mm, soit **25** résistances."]),
      piege("Dans le doute, on mesure", [
        "Un condensateur CMS sans marquage, une résistance dont l'anneau a viré au soleil : ne devine pas. Le **multimètre** (en ohmmètre ou capacimètre) tranche en quelques secondes, hors circuit de préférence.",
      ]),
      bilan(
        "Trois chiffres : **deux significatifs + nombre de zéros** (pF pour les condensateurs).",
        "Lettre finale = **tolérance** (J, K, M), pas un multiplicateur.",
        "**4R7, 2n2** : la lettre remplace la virgule.",
        "Circuits intégrés : **patte 1** et fiche technique ; les CMS souvent sans marquage : on **mesure**.",
      ),
    ],
  },
];
