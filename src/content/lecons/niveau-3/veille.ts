/** Section 8 · Le bouton marche/veille : la logique CMOS. */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const VEILLE_3: Lecon[] = [
  {
    ref: "3.8A",
    section: 8,
    title: "Une veille qui vide la batterie",
    minutes: 8,
    goal: "Chiffrer ce que consomme un inverseur logique à résistance, et comprendre pourquoi il ne convient pas à un circuit toujours alimenté.",
    ecrans: [
      rappel([
        "L'**inverseur logique** : un MOSFET N et une résistance vers le +. Grille HAUTE, sortie BASSE (leçon 3.5D).",
        "L'interrupteur général se commande par un signal de 0 ou 5 V. Éteinte, la radio ne consomme rien (leçon 3.7C).",
        "Autonomie = réserve / courant (leçon 3.1A).",
      ]),
      radio("Un bouton qui doit rester éveillé", [
        "Le club veut un seul bouton en façade : un appui allume la radio, un autre la met en veille.",
        "Il faut donc un petit circuit qui surveille ce bouton **même quand la radio dort**. Il restera branché sur la batterie des semaines entières.",
      ]),
      notion("Ce que coûte un inverseur à résistance", [
        "Quand sa sortie est BASSE, le MOSFET conduit : la résistance se retrouve entre le + et la masse. Un courant la traverse **en permanence**.",
        "Quand sa sortie est HAUTE, le MOSFET est bloqué : il ne passe rien.",
      ]),
      exemple("Un seul inverseur", "Alimentation de 5 V, résistance de 10 kΩ, sortie BASSE.", [
        "I = 5 / 10 000 = 0,000 5 A.",
        "Soit **0,5 mA**, tant que la sortie reste BASSE.",
      ]),
      calcul("Le circuit de veille compte vingt inverseurs de ce type. Dix ont leur sortie BASSE. Quel courant consomment-ils ensemble, en ampères ?", 0.005, "A",
        "10 × 0,000 5.",
        ["10 × 0,000 5 = **0,005 A**, soit 5 mA."]),
      calcul("Avec 5 mA en permanence, en combien d'heures la batterie de 2 000 mAh est-elle vide ?", 400, "h",
        "2 000 / 5.",
        ["2 000 / 5 = **400 h**, soit dix-sept jours : la radio rangée dans un tiroir est à plat en deux semaines et demie."]),
      qcm("Pourquoi ne pas simplement augmenter les résistances ?", [
        "Le courant baisse, mais les sorties deviennent lentes et sensibles aux parasites",
        "C'est interdit",
        "Les MOSFET ne conduiraient plus",
        "La batterie se chargerait",
      ], 0, "Une forte résistance met longtemps à charger les grilles qu'elle commande."),
      radio("Dans la radio nomade", [
        "Dix-sept jours de veille : inacceptable. Il faut des circuits logiques qui ne consomment rien quand ils ne font rien.",
      ]),
      fin("Et si l'on remplaçait la résistance par un second MOSFET ?",
        "Un inverseur à résistance consomme tant que sa sortie est BASSE.",
        "Dix sorties BASSES sur 10 kΩ : 5 mA, batterie vide en 400 h.",
        "Un circuit de veille doit consommer presque rien au repos.",
      ),
    ],
  },
  {
    ref: "3.8B",
    section: 8,
    title: "L'inverseur à deux MOSFET",
    minutes: 8,
    goal: "Comprendre comment un MOSFET P et un MOSFET N forment un inverseur qui ne consomme rien au repos.",
    ecrans: [
      rappel([
        "MOSFET N, source à la masse : passant quand sa grille est HAUTE (leçon 3.1D).",
        "MOSFET P, source au + : passant quand sa grille est BASSE (leçon 3.7A).",
        "Inverseur à résistance : il consomme quand sa sortie est BASSE (leçon 3.8A).",
      ]),
      radio("Remplacer la résistance", [
        "La résistance a un défaut : elle conduit tout le temps. Il faudrait à sa place un composant qui se coupe quand le MOSFET N conduit.",
      ]),
      notion("Le montage", [
        "En haut, un MOSFET **P**, source au +5 V. En bas, un MOSFET **N**, source à la masse.",
        "Leurs deux grilles sont reliées : c'est l'**entrée**. Leurs deux drains sont reliés : c'est la **sortie**.",
        "Cette famille de circuits, à MOSFET N et P complémentaires, s'appelle le **CMOS**.",
      ], { schema: "fet-cmos" }),
      exemple("Les deux états", "Alimentation de 5 V.", [
        "Entrée à 0 V : le N a VGS = 0, il est bloqué. Le P a VGS = 0 − 5 = −5 V, il conduit. **Sortie à 5 V.**",
        "Entrée à 5 V : le N a VGS = 5 V, il conduit. Le P a VGS = 5 − 5 = 0, il est bloqué. **Sortie à 0 V.**",
        "La sortie est toujours le contraire de l'entrée : c'est bien un inverseur.",
      ]),
      notion("Rien ne passe au repos", [
        "Dans chacun des deux états, **l'un des deux MOSFET est bloqué**. Il n'existe aucun chemin entre le + et la masse.",
        "Et les grilles ne prennent rien. Au repos, un inverseur CMOS ne consomme que des fuites : quelques milliardièmes d'ampère.",
      ]),
      calcul("Entrée à 5 V, alimentation de 5 V. Que vaut VGS pour le MOSFET P ?", 0, "V",
        "VGS = tension de grille − tension de source.",
        ["VGS = 5 − 5 = **0 V** : le P est bloqué."]),
      qcm("La sortie d'un inverseur CMOS est HAUTE. Par où est-elle reliée au + ?", [
        "Par le MOSFET P, qui conduit",
        "Par le MOSFET N",
        "Par une résistance",
        "Par la grille",
      ], 0, "Sortie HAUTE : le P conduit, le N est bloqué."),
      radio("Dans la radio nomade", [
        "Vingt inverseurs CMOS au repos : moins d'un microampère en tout, au lieu de 5 mA.",
      ]),
      fin("Si rien ne passe au repos, quand un circuit CMOS consomme-t-il ?",
        "Inverseur **CMOS** : un P vers le +, un N vers la masse, grilles réunies.",
        "Au repos, l'un des deux est toujours bloqué.",
        "Consommation au repos : presque nulle.",
      ),
    ],
  },
  {
    ref: "3.8C",
    section: 8,
    title: "Le courant des transitions",
    minutes: 7,
    goal: "Observer qu'un inverseur CMOS ne consomme que pendant qu'il change d'état, et en tirer deux règles d'usage.",
    ecrans: [
      rappel([
        "Inverseur CMOS : au repos, l'un des deux MOSFET est bloqué (leçon 3.8B).",
        "Un MOSFET commence à conduire quand sa grille dépasse le seuil (leçon 3.1D).",
        "Une grille en l'air capte les tensions parasites (leçon 3.1E).",
      ]),
      radio("Entre 0 et 5 V", [
        "L'entrée ne saute pas de 0 à 5 V en un instant. Elle passe par 1 V, 2 V, 2,5 V… Que font les deux MOSFET pendant ce temps ?",
      ]),
      notion("Les deux conduisent un peu", [
        "Vers le milieu, à 2,5 V, le N a déjà dépassé son seuil, et le P aussi. Les deux sont entrouverts.",
        "Pendant cet instant, un courant traverse la paire, du + vers la masse.",
        "Il disparaît dès que l'entrée a fini de monter.",
      ]),
      labo("L'inverseur CMOS", "cmos", "Fais monter lentement l'entrée de 0 à 5 V. Trouve la tension d'entrée où le courant qui traverse la paire est **le plus fort**.", {
        but: "pointe",
        texte: ["Regarde quel MOSFET conduit, et la tension de sortie.", "Aux deux extrémités, le courant est nul."],
      }),
      notion("Deux règles", [
        "**Des fronts rapides** : plus l'entrée traverse vite la zone du milieu, moins le circuit consomme.",
        "**Jamais d'entrée en l'air** : une entrée non reliée flotte vers le milieu. Les deux MOSFET restent entrouverts, le circuit consomme et sa sortie hésite.",
      ]),
      qcm("À quel moment un inverseur CMOS consomme-t-il le plus ?", [
        "Pendant la transition, quand son entrée est vers la moitié de l'alimentation",
        "Quand son entrée est à 0 V",
        "Quand son entrée est à 5 V",
        "Il consomme autant tout le temps",
      ], 0, "Au milieu, les deux MOSFET sont entrouverts."),
      qcm("Une entrée d'un circuit CMOS ne sert pas. Qu'en fait-on ?", [
        "On la relie au + ou à la masse",
        "On la laisse en l'air",
        "On la relie à la sortie",
        "On la coupe",
      ], 0, "Une entrée en l'air flotte et fait consommer."),
      radio("Dans la radio nomade", [
        "Toutes les entrées du circuit de veille sont reliées à quelque chose, par un fil ou par une résistance de rappel.",
      ]),
      fin("Un inverseur n'a qu'une entrée. Comment décider à partir de deux signaux ?",
        "Un circuit CMOS ne consomme que **pendant les transitions**.",
        "Des fronts rapides, pour traverser vite la zone du milieu.",
        "Jamais d'entrée en l'air.",
      ),
    ],
  },
  {
    ref: "3.8D",
    section: 8,
    title: "Deux entrées : la porte NON-ET",
    minutes: 8,
    goal: "Lire le montage d'une porte NON-ET à quatre MOSFET et trouver sa sortie pour chaque combinaison d'entrées.",
    ecrans: [
      rappel([
        "Un **niveau logique** vaut HAUT ou BAS. On les note aussi 1 et 0 (niveau 1, leçon 4I).",
        "Des contacts en série réalisent un **ET** : il faut qu'ils soient tous fermés. En parallèle, un **OU** : un seul suffit. Une table de vérité liste tous les cas (niveau 1, leçon 3B).",
        "Inverseur CMOS : le P relie la sortie au +, le N la relie à la masse (leçon 3.8B).",
      ]),
      radio("Deux conditions", [
        "Le club veut que le cadran ne s'allume que si la radio est en marche **et** que le bouton d'éclairage est enfoncé. Il faut un circuit à deux entrées.",
      ]),
      notion("Le mot exact : la porte logique", [
        "Un circuit dont la sortie dépend de l'état de ses entrées s'appelle une **porte logique**. L'inverseur est la plus simple : on l'appelle aussi porte NON.",
        "La porte **NON-ET** a deux entrées, A et B. Sa sortie est à 0 **seulement si A et B sont toutes deux à 1**.",
      ]),
      notion("Quatre MOSFET", [
        "Vers la masse : deux N **en série**. La sortie ne descend que si les deux conduisent, donc si A = 1 et B = 1.",
        "Vers le + : deux P **en parallèle**. Il suffit qu'un seul conduise pour monter la sortie, donc que A ou B soit à 0.",
      ], { schema: "cmos-nand" }),
      exemple("A = 1, B = 0", "Porte NON-ET.", [
        "Le N commandé par B est bloqué : le chemin vers la masse est coupé.",
        "Le P commandé par B conduit : il relie la sortie au +.",
        "**Sortie = 1.**",
      ]),
      qcm("Porte NON-ET, A = 1 et B = 1. Que vaut la sortie ?", [
        "0 : les deux N conduisent, les deux P sont bloqués",
        "1",
        "La moitié de l'alimentation",
        "Elle hésite",
      ], 0, "C'est la seule combinaison qui donne 0."),
      qcm("Porte NON-ET, A = 0 et B = 0. Que vaut la sortie ?", [
        "1 : les deux P conduisent, aucun N ne conduit",
        "0",
        "Elle dépend de la batterie",
        "La porte consomme",
      ], 0, "Dès qu'une entrée est à 0, la sortie est à 1."),
      radio("Dans la radio nomade", [
        "Une porte NON-ET suivie d'un inverseur : le cadran ne s'allume que si « marche » et « éclairage » sont tous deux à 1.",
      ]),
      fin("Il existe une porte sœur, construite à l'envers.",
        "**Porte logique** : sa sortie dépend de l'état de ses entrées.",
        "**NON-ET** : sortie à 0 seulement si A = 1 et B = 1.",
        "Deux N en série vers la masse, deux P en parallèle vers le +.",
      ),
    ],
  },
  {
    ref: "3.8E",
    section: 8,
    title: "La porte NON-OU, et les autres",
    minutes: 7,
    goal: "Reconnaître une porte NON-OU, et savoir fabriquer un inverseur avec une porte NON-ET.",
    ecrans: [
      rappel([
        "Porte NON-ET : deux N en série, deux P en parallèle. Sortie à 0 seulement si A = 1 et B = 1 (leçon 3.8D).",
        "Au repos, une porte CMOS ne consomme rien (leçon 3.8B).",
      ]),
      radio("Une alarme pour la batterie", [
        "Le club veut couper l'ampli si la batterie est trop faible **ou** si la radio est en veille. Une seule de ces deux raisons doit suffire.",
      ]),
      notion("La porte NON-OU", [
        "On échange les rôles : deux N **en parallèle** vers la masse, deux P **en série** vers le +.",
        "Il suffit qu'une entrée soit à 1 pour qu'un N conduise et tire la sortie à 0.",
        "La sortie de la porte **NON-OU** n'est à 1 que si **A et B sont toutes deux à 0**.",
      ]),
      exemple("A = 0, B = 1", "Porte NON-OU.", [
        "Le N commandé par B conduit : la sortie est reliée à la masse.",
        "Le P commandé par B est bloqué : le chemin vers le + est coupé.",
        "**Sortie = 0.**",
      ]),
      qcm("Porte NON-OU, A = 0 et B = 0. Que vaut la sortie ?", [
        "1 : aucun N ne conduit, les deux P en série conduisent",
        "0",
        "Elle hésite",
        "La moitié de l'alimentation",
      ], 0, "C'est la seule combinaison qui donne 1."),
      notion("Un inverseur avec une NON-ET", [
        "Un boîtier contient en général quatre portes NON-ET. S'il en reste une, on relie ses deux entrées ensemble.",
        "A = B = 0 : sortie 1. A = B = 1 : sortie 0. C'est un **inverseur**.",
        "Avec des portes NON-ET seules, on peut fabriquer toutes les autres portes.",
      ]),
      qcm("Dans une porte NON-OU, comment sont montés les deux MOSFET P ?", [
        "En série : il faut que les deux conduisent pour monter la sortie",
        "En parallèle",
        "Il n'y en a pas",
        "Ils sont remplacés par des résistances",
      ], 0, "La sortie ne monte que si A = 0 et B = 0."),
      radio("Dans la radio nomade", [
        "« Batterie faible » ou « veille » : une porte NON-OU met la commande de l'ampli à 0 dès que l'une des deux passe à 1.",
      ]),
      fin("Ces portes ne consomment rien au repos. Et quand elles travaillent ?",
        "**NON-OU** : sortie à 1 seulement si A = 0 et B = 0.",
        "Deux N en parallèle, deux P en série : le miroir de la NON-ET.",
        "Une NON-ET aux entrées reliées est un inverseur.",
      ),
    ],
  },
  {
    ref: "3.8F",
    section: 8,
    title: "Ce que consomme une logique qui travaille",
    minutes: 9,
    goal: "Calculer la puissance d'une logique CMOS qui bascule, et repérer ce qui consomme vraiment dans un circuit de veille.",
    ecrans: [
      rappel([
        "Une grille est un petit condensateur : à chaque basculement, il faut la charger ou la vider (leçon 3.1E).",
        "Un circuit CMOS ne consomme que pendant les transitions (leçon 3.8C).",
        "Un **régulateur** fournit une tension fixe à partir d'une tension plus haute (niveau 1, leçon 6H).",
      ]),
      radio("Combien pour la logique ?", [
        "Le circuit de veille fait clignoter très lentement un repère sur le cadran, et surveille le bouton. Ses portes basculent quelques milliers de fois par seconde.",
      ]),
      notion("La règle", [
        "Chaque sortie charge puis vide les grilles et les fils qui la suivent : une capacité C. Plus elle bascule souvent, plus elle consomme.",
        "**P = C × U × U × f**. Avec C en nanofarads et f en kilohertz, P est en microwatts.",
        "La tension compte deux fois : c'est elle qui pèse le plus.",
      ], { formule: "P = C × U × U × f" }),
      exemple("Une petite logique", "C = 0,1 nF en tout, U = 5 V, f = 1 kHz.", [
        "U × U = 25.",
        "P = 0,1 × 25 × 1 = **2,5 µW**.",
      ]),
      calcul("C = 0,05 nF, U = 5 V, f = 10 kHz. Quelle puissance, en microwatts ?", 12.5, "µW",
        "P = 0,05 × 25 × 10.",
        ["0,05 × 25 × 10 = **12,5 µW** : dix mille fois moins qu'une LED."]),
      calcul("La même logique sous 12 V au lieu de 5 V : U × U passe de 25 à 144. Combien de fois plus de puissance ?", 144 / 25, "×",
        "144 / 25.",
        ["144 / 25 ≈ **5,8** : d'où une logique alimentée en 5 V plutôt qu'en 12 V."], { tol: 0.03 }),
      piege("Le régulateur gourmand", [
        "Pour fabriquer ce 5 V à partir de la batterie, il faut un régulateur. Un modèle ordinaire consomme pour lui-même **3 mA**, jour et nuit : mille fois plus que la logique.",
        "Pour un circuit de veille, on choisit un régulateur qui ne prend que quelques **microampères**.",
      ]),
      qcm("Pour réduire la consommation d'une logique CMOS, quel est le levier le plus efficace ?", [
        "Baisser sa tension d'alimentation",
        "Ajouter des résistances de rappel",
        "Augmenter la fréquence",
        "Prendre de plus gros MOSFET",
      ], 0, "La tension compte deux fois dans la règle."),
      radio("Dans la radio nomade", [
        "Logique en 5 V, à quelques kilohertz, derrière un régulateur à 2 µA : la veille se compte en microampères.",
      ]),
      fin("Il reste à retenir si la radio est en marche ou en veille.",
        "**P = C × U × U × f** : la tension compte deux fois.",
        "Tension basse, fréquence basse : presque rien.",
        "En veille, c'est souvent le régulateur qui consomme le plus.",
      ),
    ],
  },
  {
    ref: "3.8G",
    section: 8,
    title: "Retenir un état : la bascule",
    minutes: 8,
    goal: "Comprendre comment deux inverseurs en boucle gardent un état en mémoire, et ce que fait une bascule à chaque appui.",
    ecrans: [
      rappel([
        "La **réaction positive** : une boucle où la sortie renforce l'écart au lieu de le corriger (niveau 2, leçon 2.8F).",
        "Inverseur CMOS : la sortie est le contraire de l'entrée (leçon 3.8B).",
      ]),
      radio("Un bouton qui ne reste pas enfoncé", [
        "Le bouton de façade est un poussoir : il ne fait contact que pendant qu'on appuie. Une fois relâché, quelque chose doit se souvenir que la radio est en marche.",
      ]),
      notion("Deux inverseurs en boucle", [
        "On relie la sortie d'un inverseur à l'entrée d'un second, puis la sortie du second à l'entrée du premier.",
        "Si le premier sort 1, le second sort 0… ce qui confirme le 1 du premier. La boucle se **verrouille**.",
        "Elle se verrouille tout aussi bien dans l'autre sens. Elle a donc deux états stables : c'est une **mémoire** d'un seul chiffre.",
      ]),
      notion("Le mot exact : la bascule", [
        "Un circuit construit autour de cette boucle, et qui change d'état sur commande, s'appelle une **bascule**.",
        "Celle du club a une entrée et une sortie. À chaque fois que son entrée passe de 0 à 1, sa sortie **change d'état**, puis le garde.",
      ]),
      exemple("Trois appuis", "Au départ, la sortie est à 0 : veille.", [
        "Premier appui : la sortie passe à 1. **Marche.**",
        "Deuxième appui : elle repasse à 0. **Veille.**",
        "Troisième appui : 1 de nouveau. **Marche.**",
      ]),
      qcm("La radio est en veille. On appuie cinq fois sur le bouton. Dans quel état est-elle ?", [
        "En marche : un nombre impair d'appuis inverse l'état",
        "En veille",
        "Cela dépend de la batterie",
        "La bascule est bloquée",
      ], 0, "Marche, veille, marche, veille, marche."),
      qcm("Pourquoi deux inverseurs en boucle gardent-ils leur état ?", [
        "Chacun confirme l'état de l'autre : c'est une réaction positive",
        "Ils contiennent un condensateur",
        "Ils sont alimentés en 12 V",
        "Leurs grilles consomment du courant",
      ], 0, "La boucle se verrouille dans l'un de ses deux états."),
      radio("Dans la radio nomade", [
        "La sortie de la bascule commande le 2N7000 de l'interrupteur général : 1, la radio s'allume ; 0, elle dort.",
      ]),
      fin("Mais un bouton mécanique réserve une mauvaise surprise.",
        "Deux inverseurs en boucle : une **mémoire** à deux états.",
        "**Bascule** : sa sortie change d'état à chaque appui, puis le garde.",
        "Sa sortie commande l'interrupteur général.",
      ),
    ],
  },
  {
    ref: "3.8H",
    section: 8,
    title: "Les rebonds du bouton",
    minutes: 8,
    goal: "Filtrer les rebonds d'un bouton mécanique avec une résistance, un condensateur et une porte à hystérésis.",
    ecrans: [
      rappel([
        "Constante de temps : **τ = R × C** (niveau 1, leçon 5H).",
        "La bascule change d'état chaque fois que son entrée passe de 0 à 1 (leçon 3.8G).",
        "Un circuit CMOS aime les fronts rapides (leçon 3.8C).",
      ]),
      radio("Un appui, et rien ne se passe", [
        "Premier essai : une fois sur deux, la radio ne réagit pas à l'appui. Ou bien elle s'allume et s'éteint aussitôt.",
      ]),
      notion("Le mot exact : les rebonds", [
        "Les contacts d'un bouton ne se ferment pas proprement : ils **rebondissent** l'un sur l'autre pendant 2 à 5 millisecondes.",
        "La bascule, très rapide, voit plusieurs appuis au lieu d'un. Si elle en voit un nombre pair, elle revient à son état de départ.",
      ]),
      notion("Le filtre", [
        "Entre le bouton et la bascule, on place une résistance et un condensateur. La tension du condensateur ne peut pas suivre les rebonds : elle change lentement, d'un seul mouvement.",
        "Il faut une constante de temps **plus longue** que les rebonds.",
      ]),
      exemple("Un filtre trop court", "R = 10 kΩ, C = 100 nF.", [
        "τ = 10 000 × 0,000 000 1 = 0,001 s.",
        "Soit **1 ms** : plus court que les rebonds, il les laisse passer.",
      ]),
      calcul("Le club retient R = 47 kΩ et C = 220 nF (0,000 000 22 F). Quelle constante de temps, en secondes ?", 47000 * 220e-9, "s",
        "τ = 47 000 × 0,000 000 22.",
        ["τ ≈ **0,01 s**, soit 10 ms : deux à cinq fois la durée des rebonds."], { tol: 0.05 }),
      notion("Une porte qui tranche : l'hystérésis", [
        "La tension filtrée change lentement : la porte qui suit resterait longtemps dans la zone du milieu.",
        "On utilise donc une porte spéciale, dite **à hystérésis**. Elle bascule franchement quand l'entrée dépasse un seuil, et ne revient pas en arrière pour une petite hésitation.",
        "À sa sortie : un front unique, bien raide.",
      ]),
      qcm("Sans filtre, on appuie une fois et la radio reste en veille. Pourquoi ?", [
        "La bascule a vu un nombre pair de fronts",
        "Le bouton est cassé",
        "La batterie est vide",
        "Le MOSFET P est à l'envers",
      ], 0, "Deux, quatre ou six rebonds : elle revient à son état de départ."),
      radio("Dans la radio nomade", [
        "47 kΩ, 220 nF et une porte à hystérésis : un appui, un seul front, un seul changement d'état.",
      ]),
      fin("Tout est prêt pour assembler le bouton marche/veille.",
        "Un bouton **rebondit** pendant 2 à 5 ms.",
        "Filtre R-C de 10 ms, puis une porte à **hystérésis**.",
        "Un appui donne alors un seul front.",
      ),
    ],
  },
  {
    ref: "3.8I",
    section: 8,
    title: "Projet : le bouton marche/veille",
    minutes: 8,
    goal: "Assembler le circuit de veille et chiffrer la consommation de la radio endormie.",
    ecrans: [
      rappel([
        "Filtre de 10 ms et porte à hystérésis, puis la bascule (leçons 3.8G et 3.8H).",
        "La sortie de la bascule commande le 2N7000 de l'interrupteur général (leçon 3.7C).",
        "Logique CMOS en 5 V, régulateur à 2 µA (leçon 3.8F).",
        "En marche, la radio consomme 93 mA (leçon 3.5J).",
      ]),
      radio("Le module « Marche/veille »", [
        "Le bouton, le filtre, la bascule, puis l'interrupteur général. En veille, seuls le régulateur, le filtre et la bascule restent alimentés, directement sur la batterie.",
      ], { schema: "bascule-veille" }),
      exemple("Le bilan de la veille", "Régulateur : 2 µA. Logique au repos : 1 µA. Fuites des MOSFET et des condensateurs : 12 µA.", [
        "Total : 2 + 1 + 12 = **15 µA**.",
        "Soit 0,015 mA.",
      ]),
      calcul("En marche : 93 mA. En veille : 0,015 mA. Combien de fois moins ?", 93 / 0.015, "×",
        "93 / 0,015.",
        ["93 / 0,015 = **6 200 fois** moins."], { tol: 0.03 }),
      calcul("Avec 0,015 mA, en combien d'heures la batterie de 2 000 mAh serait-elle vidée par la veille seule ?", 2000 / 0.015, "h",
        "2 000 / 0,015.",
        ["2 000 / 0,015 ≈ **133 000 h**, soit quinze ans. La batterie se videra d'elle-même bien avant."], { tol: 0.03 }),
      notion("Les contrôles au multimètre", [
        "En veille : 5 V en sortie du régulateur, 0 V en sortie de la bascule, 0 V sur la ligne de la radio.",
        "Après un appui : 5 V en sortie de la bascule, 12 V sur la ligne de la radio. Après un second appui : retour à 0 V.",
      ]),
      qcm("En veille, on mesure 3 mA pris à la batterie au lieu de 15 µA. Que soupçonne-t-on d'abord ?", [
        "Le régulateur : un modèle ordinaire à la place du modèle économe",
        "Le fouet",
        "Le cadran",
        "Le haut-parleur",
      ], 0, "3 mA, c'est le courant de repos d'un régulateur ordinaire."),
      radio("Module « Marche/veille » terminé", [
        "Un seul bouton, sans rebond. Endormie, la radio ne prend que 15 µA : elle peut attendre des mois dans son sac.",
      ]),
      fin("La section 9 motorise la recherche des stations.",
        "Bouton, filtre, bascule, interrupteur général.",
        "Veille : 15 µA, six mille fois moins qu'en marche.",
        "Contrôles : 5 V au régulateur, sortie de la bascule à 0 ou 5 V.",
      ),
    ],
  },
];
