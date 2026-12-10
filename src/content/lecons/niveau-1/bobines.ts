/**
 * Section 7 · Bobines : l'inertie du courant, la coupure sans étincelle et la self d'antenne de la radio.
 * Une seule idée neuve par leçon, en miroir de la section 5 (condensateurs).
 */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const BOBINES: Lecon[] = [
  {
    ref: "7A",
    section: 7,
    title: "La bobine : l'inertie du courant",
    minutes: 9,
    goal: "Comprendre ce qu'est une bobine et pourquoi le courant qui la traverse ne peut pas changer d'un coup.",
    ecrans: [
      rappel([
        "Un fil enroulé devient un aimant quand un courant le traverse : c'est l'**électroaimant** (leçon 3C), et l'**enroulement** du transformateur (leçon 6A).",
        "La tension d'un **condensateur** ne peut pas sauter : il faut du temps pour le remplir (leçon 5A).",
      ]),
      radio("Choisir une station", [
        "L'antenne capte toutes les stations à la fois. Le détecteur de la section 6 les rendrait toutes ensemble : une bouillie de voix.",
        "Pour en choisir une seule, la radio a besoin d'une pièce qui réagit à la fréquence **à l'inverse** du condensateur. Les deux, associées, feront le tri en section 8.",
        "Cette pièce, tu l'as déjà croisée deux fois sans la nommer.",
      ]),
      notion("Une image : la roue lourde", [
        "Pousse une lourde roue de moulin : elle ne démarre pas d'un coup. Il faut pousser un moment pour qu'elle prenne de la vitesse.",
        "Une fois lancée, elle ne s'arrête pas d'un coup non plus : elle continue sur son élan, et il faut la freiner longtemps.",
        "Elle s'oppose à tout **changement** de vitesse. C'est l'inertie.",
      ]),
      notion("Le mot exact : la bobine", [
        "Une **bobine** est un fil conducteur enroulé en spires, souvent autour d'un noyau. On l'appelle aussi une **self**.",
        "Quand un courant la traverse, elle s'entoure d'un **champ magnétique** : la zone d'influence d'un aimant, celle qui attire le fer.",
        "Créer ce champ demande de l'énergie ; le faire disparaître en rend. Voilà pourquoi le courant d'une bobine a de l'**inertie** : il ne peut ni s'établir ni s'arrêter d'un coup.",
      ], { schema: "bobine" }),
      notion("Le miroir du condensateur", [
        "**Condensateur** : sa **tension** ne peut pas sauter. Il s'oppose aux changements de tension.",
        "**Bobine** : son **courant** ne peut pas sauter. Elle s'oppose aux changements de courant.",
        "Tout ce que tu as appris en section 5 a son reflet ici, en échangeant les mots « tension » et « courant ».",
      ]),
      exemple("Suivre une bobine pas à pas", "Une bobine en série avec une lampe, branchée sur une pile.", [
        "**Au branchement** : le courant part de zéro. La bobine s'oppose à sa montée : la lampe s'allume **progressivement**.",
        "**Un peu plus tard** : le courant ne change plus. La bobine ne s'oppose plus à rien : elle se comporte comme un simple **fil**.",
        "**À la coupure** : le courant voudrait s'arrêter net. La bobine s'y oppose et tente de le maintenir. Tu verras bientôt avec quelle violence.",
      ]),
      qcm("Un courant constant traverse une bobine depuis longtemps. Comment se comporte-t-elle ?", [
        "Comme un interrupteur ouvert",
        "Comme un fil : elle ne s'oppose qu'aux changements",
        "Comme une pile",
        "Comme un condensateur",
      ], 1, "Sans changement de courant, la bobine ne fait rien : il ne reste que la petite résistance de son fil."),
      qcm("Un courant constant arrive sur un condensateur d'un côté, sur une bobine de l'autre. Lequel finit par bloquer ?", [
        "La bobine",
        "Le condensateur : une fois plein, plus rien ne passe",
        "Les deux",
        "Aucun",
      ], 1, "En continu, le condensateur bloque et la bobine laisse passer : ils sont bien le miroir l'un de l'autre."),
      piege("Une bobine n'est pas une résistance", [
        "Une résistance freine le courant en permanence et transforme l'énergie en chaleur.",
        "Une bobine idéale ne freine que les **changements**, et ne chauffe pas : elle stocke l'énergie dans son champ, puis la rend.",
      ]),
      radio("La pièce qui manquait", [
        "La radio aura une bobine à l'entrée, reliée à l'antenne. Avant de la fabriquer, il faut savoir dire sa taille.",
      ]),
      fin("Comme le seau du condensateur, la bobine a une taille, avec son nom et son unité.",
        "Une **bobine** (ou **self**) : un fil enroulé, qui s'entoure d'un **champ magnétique** quand un courant passe.",
        "Son **courant** ne peut pas sauter : elle s'oppose aux changements de courant.",
        "En courant constant, elle se comporte comme un **fil**.",
        "C'est le miroir du condensateur.",
      ),
    ],
  },
  {
    ref: "7B",
    section: 7,
    title: "L'inductance et le henry",
    minutes: 10,
    goal: "Dire la taille d'une bobine en henrys et calculer de combien monte son courant sous une tension donnée.",
    ecrans: [
      rappel([
        "Une **bobine** s'oppose aux changements de courant (leçon 7A).",
        "Condensateur à courant constant : la tension monte de **I × t / C** (leçon 5D). La règle de la bobine est son reflet.",
      ]),
      radio("« 240 µH » sur le plan", [
        "Sur le plan de la radio, la bobine d'antenne porte la valeur **240 µH**. Encore une unité nouvelle.",
        "Elle dit la « lourdeur » de la roue : à quel point la bobine résiste aux changements de courant.",
      ]),
      notion("Le mot exact : l'inductance", [
        "L'**inductance** d'une bobine dit à quel point elle s'oppose aux changements de courant. On la note **L**.",
        "Elle se mesure en **henrys**, notés **H**.",
        "Grande inductance : une roue très lourde, le courant change lentement. Petite inductance : une roue légère.",
        "En pratique : des **microhenrys** (µH) en radio, des **millihenrys** (mH) pour le son et les alimentations.",
      ]),
      notion("La règle de la bobine", [
        "Applique une tension constante **U** à une bobine : son courant monte **régulièrement**, en ligne droite.",
        "En une durée **t**, le courant gagne : **montée = U × t / L**.",
        "Plus la tension est forte, plus le courant monte vite. Plus l'inductance est grande, plus il monte lentement.",
      ], { formule: "montée du courant = U × t / L", sous: "U en volts · t en secondes · L en henrys" }),
      exemple("Calculer une montée de courant", "On applique 10 V à une bobine de 100 mH. De combien monte le courant en 1 ms ?", [
        "En unités de base : U = 10 V, t = 0,001 s, L = 0,1 H.",
        "U × t = 10 × 0,001 = 0,01.",
        "On divise par L : 0,01 / 0,1 = **0,1 A**, soit 100 mA.",
      ]),
      calcul("On applique 5 V à une bobine de 10 mH. De combien monte le courant en 1 ms ?", 0.5, "A",
        "Montée = U × t / L.",
        ["5 × 0,001 = 0,005.", "0,005 / 0,01 = **0,5 A**."]),
      notion("Lue à l'envers", [
        "Pour faire changer le courant d'une bobine, il **faut** une tension à ses bornes : **U = L × changement de courant / durée**.",
        "Courant qui ne change pas : aucune tension. Tu retrouves la bobine qui se comporte comme un fil.",
        "Courant qui change **très vite** : tension **très grande**. Garde cette phrase en tête pour la leçon sur la coupure.",
      ], { formule: "U = L × changement de courant / durée" }),
      exemple("Trouver la tension", "Le courant d'une bobine de 100 mH passe de 0 à 50 mA en 1 ms. Quelle tension a-t-il fallu ?", [
        "Changement de courant : 0,05 A. Durée : 0,001 s.",
        "U = 0,1 × 0,05 / 0,001.",
        "U = **5 V**.",
      ]),
      calcul("Le courant d'une bobine de 47 mH monte de 100 mA en 1 ms. Quelle tension y a-t-il à ses bornes ?", 4.7, "V",
        "U = L × changement de courant / durée.",
        ["0,047 × 0,1 = 0,0047.", "0,0047 / 0,001 = **4,7 V**."], { tol: 0.02 }),
      qcm("On applique la même tension à une bobine de 1 mH et à une bobine de 1 H. Dans laquelle le courant monte-t-il le plus vite ?", [
        "Dans la bobine de 1 H",
        "Dans la bobine de 1 mH : c'est la roue la plus légère",
        "À la même vitesse",
        "Dans aucune",
      ], 1, "Montée = U × t / L : mille fois moins d'inductance, montée mille fois plus rapide."),
      piege("Le courant ne monte pas sans fin", [
        "La règle dit que le courant monte en ligne droite tant que la tension reste appliquée. Dans un vrai montage, quelque chose finit toujours par le limiter.",
        "Le plus souvent, c'est une résistance : celle du fil de la bobine, ou celle que l'on a mise en série.",
      ]),
      radio("Deux ordres de grandeur", [
        "La bobine d'antenne de la radio : **240 µH**. L'enroulement d'un relais : environ **0,5 H**, deux mille fois plus.",
      ]),
      fin("Avec une résistance en série, le courant d'une bobine s'installe comme la tension d'un condensateur : avec une constante de temps.",
        "L'**inductance L** se mesure en **henrys** (H) : µH en radio, mH ailleurs.",
        "Sous une tension constante : **montée du courant = U × t / L**.",
        "À l'envers : **U = L × changement de courant / durée**. Changement rapide = grande tension.",
      ),
    ],
  },
  {
    ref: "7C",
    section: 7,
    title: "Bobine et résistance : la constante de temps",
    minutes: 9,
    goal: "Prévoir comment le courant s'installe dans une bobine en série avec une résistance, et calculer la constante de temps.",
    ecrans: [
      rappel([
        "Condensateur et résistance : **τ = R × C**, 63 % après 1 τ, terminé après 5 τ (leçons 5H et 5I).",
        "Sous une tension constante, le courant d'une bobine monte de **U × t / L** (leçon 7B).",
      ]),
      radio("Le relais qui prend son temps", [
        "Le relais de la radio ne colle pas à l'instant où on l'alimente : il lui faut quelques millisecondes.",
        "Son enroulement est une bobine, et le fil de cette bobine a une résistance. Les deux ensemble fixent un délai.",
      ]),
      notion("Ce qui se passe dans le circuit", [
        "**Au branchement**, le courant est nul. Toute la tension est sur la bobine : le courant monte vite.",
        "**Ensuite**, le courant grandit, et la résistance prend sa part de tension (U = R × I). Il en reste moins pour la bobine : la montée **ralentit**.",
        "**À la fin**, le courant ne change plus. La bobine est un fil, et le courant vaut simplement **U / R**.",
      ]),
      notion("La constante de temps d'une bobine", [
        "La courbe a exactement la forme de la charge d'un condensateur. Seule la formule de la constante de temps change :",
        "**τ = L / R**, en secondes, avec L en henrys et R en ohms.",
        "Attention au sens : ici, une **grande** résistance rend le montage **plus rapide**.",
      ], { formule: "τ = L / R", sous: "courant final = U / R · 63 % après 1 τ · terminé après 5 τ" }),
      exemple("Un courant qui s'installe", "Bobine de 100 mH, résistance de 100 Ω, sous 10 V.", [
        "Courant final : 10 / 100 = **100 mA**.",
        "τ = L / R = 0,1 / 100 = 0,001 s = **1 ms**.",
        "Après 1 ms : 63 % de 100 mA, soit **63 mA**.",
        "Après 5 ms : le courant est installé.",
      ]),
      calcul("Bobine de 100 mH avec une résistance totale de 220 Ω. Constante de temps ?", 0.1 / 220, "s",
        "τ = L / R.",
        ["τ = 0,1 / 220.", "τ ≈ 0,000 45 s = **0,45 ms**."], { tol: 0.02 }),
      labo("Trouve τ sur la courbe", "bobine", "Une bobine en série avec une résistance : place le curseur de temps à **t = L / R** et lis le courant.", {
        but: "tau",
        texte: ["À cet instant, le courant vaut 63 % du courant final.", "Augmente R : le courant final baisse, mais il s'installe plus vite."],
      }),
      notion("Le même tableau", [
        "Le tableau de la section 5 sert tel quel, en lisant « courant » au lieu de « tension » :",
        "**0,7 τ** : 50 %.   **1 τ** : 63 %.   **2 τ** : 86 %.   **2,3 τ** : 90 %.   **3 τ** : 95 %.   **5 τ** : 99 %.",
      ], { schema: "tau-table" }),
      calcul("Bobine de relais : 0,5 H et 250 Ω, sous 10 V. Quel courant après 4 ms ?", 0.04 * (1 - Math.exp(-2)), "A",
        "Calcule le courant final et τ, puis lis le tableau.",
        ["Courant final : 10 / 250 = 40 mA. τ = 0,5 / 250 = 2 ms.", "4 ms = 2 τ : 86 % de 40 mA ≈ **34 mA**."], { tol: 0.04 }),
      qcm("On double la résistance en série avec une bobine. Le courant s'installe :", [
        "Deux fois plus lentement",
        "Deux fois plus vite, vers une valeur deux fois plus petite",
        "À la même vitesse",
        "Jamais",
      ], 1, "τ = L / R est divisé par deux, et le courant final U / R aussi."),
      radio("Le délai du relais", [
        "Avec 0,5 H et 250 Ω, le relais de la radio met environ 2 ms à recevoir l'essentiel de son courant. Voilà son petit retard à l'allumage.",
        "Le vrai problème du relais n'est pas l'allumage. C'est l'extinction.",
      ]),
      fin("Laisser le courant s'installer est sans danger. L'interrompre d'un coup est une autre histoire.",
        "Bobine et résistance en série : le courant s'installe vers **U / R**.",
        "**τ = L / R**. Grande résistance = montage rapide.",
        "Même tableau que le condensateur : 63 % à 1 τ, terminé à 5 τ.",
      ),
    ],
  },
  {
    ref: "7D",
    section: 7,
    title: "Couper une bobine : la surtension",
    minutes: 9,
    goal: "Comprendre pourquoi interrompre le courant d'une bobine produit une tension très élevée, et en estimer la valeur.",
    ecrans: [
      rappel([
        "Pour changer le courant d'une bobine : **U = L × changement de courant / durée**. Changement rapide, grande tension (leçon 7B).",
        "Un interrupteur qui s'ouvre fait tomber le courant à zéro en un instant (leçon 3A).",
      ]),
      radio("Le composant grillé", [
        "Au club, le petit composant qui commandait le relais de la radio a grillé. Il était pourtant prévu pour 40 V, et la radio fonctionne sous 9 V.",
        "D'où sont venus les volts en trop ? De la bobine du relais, à l'instant précis où on l'a coupée.",
      ]),
      notion("Une image : le coup de bélier", [
        "Ferme d'un coup sec le robinet d'un long tuyau où l'eau coule vite : un grand « clac » résonne dans les murs.",
        "L'eau lancée ne peut pas s'arrêter net. Elle vient s'écraser contre le robinet fermé, et la pression monte brutalement.",
        "Les plombiers appellent cela un **coup de bélier**. Il peut faire éclater un tuyau.",
      ]),
      notion("Le mot exact : la surtension", [
        "Ouvre l'interrupteur d'une bobine parcourue par un courant : ce courant doit tomber à zéro en un temps très court.",
        "La règle est sans pitié : changement très rapide, tension **très grande**. C'est la **surtension** de coupure.",
        "Elle grimpe jusqu'à ce que quelque chose cède : une étincelle entre les contacts de l'interrupteur, ou la destruction du composant qui commandait la bobine.",
      ]),
      exemple("Estimer une surtension", "Une bobine de 10 mH est parcourue par 100 mA. On coupe : le courant tombe à zéro en 1 µs.", [
        "Changement de courant : 0,1 A. Durée : 0,000 001 s.",
        "U = L × changement / durée = 0,01 × 0,1 / 0,000 001.",
        "U = **1 000 V**, à partir d'une simple pile.",
      ]),
      calcul("Bobine de relais de 0,5 H parcourue par 40 mA. Le courant tombe à zéro en 100 µs. Surtension ?", 200, "V",
        "U = L × changement de courant / durée.",
        ["0,5 × 0,04 = 0,02.", "0,02 / 0,000 1 = **200 V**."]),
      labo("Regarde le pic", "roue-libre", "Ouvre l'interrupteur **sans protection** pour voir le pic de tension, puis essaie avec la **diode**.", {
        but: "protege",
        texte: ["Sans protection, la tension dépasse de très loin celle de la pile.", "La leçon suivante explique ce que fait la diode."],
      }),
      notion("L'énergie de la bobine", [
        "Cette violence a une source : l'énergie rangée dans le champ magnétique. Elle vaut **E = ½ × L × I²**, en joules.",
        "C'est le reflet de l'énergie du condensateur, ½ × C × U².",
        "À la coupure, cette énergie doit aller quelque part. Sans chemin prévu, elle part dans l'étincelle.",
      ], { formule: "E = ½ × L × I²" }),
      exemple("Calculer l'énergie", "Bobine de relais de 0,5 H parcourue par 40 mA.", [
        "I² = 0,04 × 0,04 = 0,0016.",
        "L × I² = 0,5 × 0,0016 = 0,0008.",
        "La moitié : E = **0,0004 J**, soit 0,4 mJ. Peu, mais libéré en un instant.",
      ]),
      qcm("Pourquoi une étincelle jaillit-elle quand on ouvre l'interrupteur d'un relais ?", [
        "La pile est trop forte",
        "Le courant de la bobine ne peut pas s'arrêter net : la tension monte jusqu'à faire sauter une étincelle",
        "L'interrupteur est défectueux",
        "Le relais est monté à l'envers",
      ], 1, "C'est la surtension de coupure : la bobine tente de maintenir son courant, à travers l'air s'il le faut."),
      radio("Le coupable", [
        "À chaque coupure, le relais de la radio envoyait 200 V sur un composant prévu pour 40 V. Il a tenu quelques jours, puis il a cédé.",
      ]),
      fin("Il suffit d'offrir au courant un chemin pour continuer à circuler. Une diode s'en charge.",
        "Couper le courant d'une bobine produit une **surtension** : U = L × changement de courant / durée.",
        "Elle provoque des étincelles et détruit les composants de commande.",
        "Énergie d'une bobine : **E = ½ × L × I²**.",
      ),
    ],
  },
  {
    ref: "7E",
    section: 7,
    title: "La diode de roue libre",
    minutes: 9,
    goal: "Protéger le composant qui commande une bobine avec une diode, la brancher dans le bon sens et connaître ses variantes.",
    ecrans: [
      rappel([
        "Couper une bobine produit une **surtension** : son courant cherche à continuer (leçon 7D).",
        "Une **diode** ne conduit que de l'anode vers la cathode ; bloquée, elle ne change rien au montage (leçon 6B).",
      ]),
      radio("Protéger la commande du relais", [
        "Il faut laisser au courant de la bobine un chemin pour s'éteindre en douceur, sans gêner le fonctionnement normal du relais.",
        "Une pièce qui ne fait rien en temps normal et n'intervient qu'au bon moment : c'est exactement le travail d'une diode (leçon 6J).",
      ]),
      notion("Une image : la roue libre du vélo", [
        "Sur un vélo, quand tu cesses de pédaler, la roue arrière continue de tourner toute seule : c'est la **roue libre**.",
        "Elle ne bloque pas le mouvement, elle le laisse s'éteindre tranquillement.",
      ]),
      notion("Le mot exact : la diode de roue libre", [
        "On branche une diode **en parallèle sur la bobine**, à l'envers par rapport à l'alimentation : **cathode vers le +**.",
        "**En marche normale**, sa cathode est plus haute que son anode : elle est bloquée, comme si elle n'existait pas.",
        "**À la coupure**, le courant de la bobine trouve un chemin : il boucle à travers la diode et s'éteint doucement. C'est la **diode de roue libre**.",
        "La tension ne dépasse plus celle de l'alimentation que de **0,7 V**.",
      ], { schema: "roue-libre" }),
      exemple("Quelle diode choisir ?", "Relais sous 9 V, enroulement de 180 Ω.", [
        "Courant du relais en marche : 9 / 180 = **50 mA**.",
        "À la coupure, la diode reprend exactement ce courant : 50 mA au départ.",
        "Une 1N4148 (200 mA) suffit largement.",
      ]),
      calcul("Relais sous 12 V, enroulement de 400 Ω. Quel courant la diode de roue libre reprend-elle à la coupure ?", 0.03, "A",
        "C'est le courant qui circulait dans la bobine.",
        ["I = 12 / 400 = 0,03 A = **30 mA**."]),
      qcm("La diode de roue libre d'un relais se monte :", [
        "En série avec la bobine, dans le sens passant",
        "En parallèle sur la bobine, cathode vers le +",
        "En parallèle sur la bobine, anode vers le +",
        "En parallèle sur l'interrupteur",
      ], 1, "Cathode vers le + : bloquée en marche normale, elle ne conduit qu'à la coupure."),
      piege("À l'envers, c'est un court-circuit", [
        "Montée dans l'autre sens, anode vers le +, la diode conduit **en permanence** : elle court-circuite l'alimentation à travers l'interrupteur.",
        "On vérifie toujours : l'anneau de la diode du côté du +.",
      ]),
      notion("Le prix : un relais plus lent à relâcher", [
        "Avec la diode, le courant s'éteint au rythme de **τ = L / R** : le relais met quelques millisecondes de plus à relâcher son contact.",
        "Pour aller plus vite, on remplace la diode par une **résistance** en parallèle sur la bobine. Le courant s'éteint plus vite, mais la surtension revient en partie : elle vaut **I × R**.",
      ]),
      exemple("La variante à résistance", "Relais sous 9 V, 50 mA. Le composant de commande tient 40 V. Quelle résistance au plus ?", [
        "Le composant voit l'alimentation plus la surtension : 9 V + I × R.",
        "Surtension permise : 40 − 9 = **31 V**.",
        "R = 31 / 0,05 = **620 Ω** au plus.",
      ]),
      calcul("Relais sous 12 V, 30 mA, protégé par une résistance de 470 Ω. Quelle surtension apparaît à la coupure ?", 14.1, "V",
        "Surtension = I × R.",
        ["0,03 × 470 = **14,1 V**.", "Le composant de commande voit donc 12 + 14,1 ≈ 26 V."], { tol: 0.02 }),
      radio("Module « Relais protégé »", [
        "Une 1N4148 en parallèle sur l'enroulement du relais, anneau vers le + : le composant de commande ne voit plus jamais que 9,7 V.",
        "C'est un réflexe à prendre : **toute bobine commandée par un composant reçoit sa diode de roue libre**.",
      ]),
      fin("Revenons à la bobine d'antenne. Qu'est-ce qui décide de son inductance ?",
        "**Diode de roue libre** : en parallèle sur la bobine, **cathode vers le +**.",
        "Bloquée en marche normale ; à la coupure, elle laisse le courant s'éteindre. Surtension limitée à 0,7 V.",
        "Variante : une résistance, plus rapide, avec une surtension de **I × R**.",
      ),
    ],
  },
  {
    ref: "7F",
    section: 7,
    title: "Ce qui fait l'inductance",
    minutes: 8,
    goal: "Savoir comment le nombre de spires et le noyau changent l'inductance d'une bobine, et associer deux bobines.",
    ecrans: [
      rappel([
        "L'**inductance L** se mesure en henrys ; la bobine d'antenne de la radio doit faire 240 µH (leçon 7B).",
        "Une bobine est faite de **spires** enroulées, souvent autour d'un **noyau** (leçons 6A et 7A).",
      ]),
      radio("Fabriquer sa bobine", [
        "Contrairement aux résistances et aux condensateurs, les bobines de radio se fabriquent souvent soi-même : un tube, du fil de cuivre verni, de la patience.",
        "Mais combien de tours faut-il ? Il faut d'abord savoir ce qui fait grandir l'inductance.",
      ]),
      notion("Les spires comptent au carré", [
        "Chaque spire ajoute son champ magnétique à celui des autres, **et** subit le champ de toutes les autres. L'effet est double.",
        "Résultat : l'inductance varie comme le **carré** du nombre de spires.",
        "Deux fois plus de spires, sur la même forme : inductance **quatre** fois plus grande. Trois fois plus : **neuf** fois.",
      ], { formule: "L varie comme N²", sous: "N : nombre de spires, à forme égale" }),
      exemple("Ajouter des spires", "Une bobine fait 50 µH avec 30 spires. On la refait avec 60 spires, sur la même forme.", [
        "Rapport des spires : 60 / 30 = **2**.",
        "On met ce rapport au carré : 2 × 2 = **4**.",
        "L = 50 × 4 = **200 µH**.",
      ]),
      calcul("Une bobine fait 50 µH avec 30 spires. Même forme, 45 spires : quelle inductance, en microhenrys ?", 112.5, "µH",
        "Rapport des spires, au carré, fois l'inductance de départ.",
        ["45 / 30 = 1,5 ; 1,5 × 1,5 = 2,25.", "50 × 2,25 = **112,5 µH**."], { tol: 0.02 }),
      notion("Le noyau", [
        "Glisse dans la bobine un barreau d'un matériau magnétique : il concentre le champ, et l'inductance est multipliée, parfois par cent.",
        "En radio, ce barreau est en **ferrite** : une céramique noire, magnétique, qui convient aux fréquences élevées. C'est le bâtonnet noir des postes de poche.",
        "Le fer du transformateur, lui, ne convient qu'aux basses fréquences comme le 50 Hz.",
      ]),
      notion("La forme", [
        "À nombre de spires égal, une bobine de **grand diamètre** a plus d'inductance.",
        "Des spires **serrées** en donnent plus que des spires écartées : on peut ajuster finement une bobine en resserrant ou en écartant ses spires.",
      ]),
      qcm("Tu as bobiné 180 µH au lieu des 240 µH voulus. Que fais-tu ?", [
        "Je retire des spires",
        "J'ajoute quelques spires",
        "J'écarte les spires",
        "Je prends du fil plus gros, sans changer le nombre de spires",
      ], 1, "L grandit comme le carré du nombre de spires : quelques tours de plus suffisent. Écarter les spires ferait encore baisser L."),
      notion("Associer deux bobines", [
        "Deux bobines **en série**, éloignées l'une de l'autre : leurs inductances **s'ajoutent**, comme des résistances.",
        "**En parallèle** : produit divisé par somme, comme des résistances aussi.",
        "Si elles sont proches, leurs champs se mélangent et le calcul ne tient plus : c'est le principe du transformateur.",
      ]),
      calcul("Deux bobines de 10 mH en série, éloignées l'une de l'autre. Inductance totale, en millihenrys ?", 20, "mH",
        "En série, les inductances s'ajoutent.",
        ["10 + 10 = **20 mH**."]),
      radio("Trois leviers pour la radio", [
        "Pour atteindre 240 µH, tu peux jouer sur le nombre de spires, le diamètre du tube et la présence d'un bâtonnet de ferrite.",
      ]),
      fin("Il ne reste qu'à sortir le fil et le tube : c'est le projet de la section.",
        "L'inductance varie comme le **carré** du nombre de spires.",
        "Un noyau de **ferrite** la multiplie ; un grand diamètre et des spires serrées l'augmentent.",
        "Bobines éloignées : en série elles s'ajoutent, comme des résistances.",
      ),
    ],
  },
  {
    ref: "7G",
    section: 7,
    title: "Projet : bobiner la self d'antenne",
    minutes: 10,
    goal: "Calculer le nombre de spires de la bobine d'antenne de la radio, la bobiner et l'ajuster à 240 µH.",
    ecrans: [
      rappel([
        "L'inductance varie comme le **carré** du nombre de spires ; elle dépend aussi du diamètre et de la longueur de la bobine (leçon 7F).",
        "La radio a besoin d'une bobine de **240 µH** (leçon 7B).",
      ]),
      radio("Le cahier des charges", [
        "Le club fournit un tube en carton de **3 cm de diamètre** et du fil de cuivre verni de 0,35 mm.",
        "Il faut **240 µH**, à quelques pour cent près, sur une seule couche de spires jointives.",
        "Bobiner au hasard puis mesurer prendrait la soirée. Les bobineurs ont une recette.",
      ]),
      notion("La recette du bobineur", [
        "Pour une bobine sans noyau, à une seule couche, une formule d'atelier donne l'inductance à quelques pour cent près :",
        "**L ≈ r² × N² / (22,9 × r + 25,4 × ℓ)**, avec L en microhenrys, **r** le rayon et **ℓ** la longueur de la bobine, tous deux en **centimètres**, et N le nombre de spires.",
        "On y retrouve le carré des spires, et le rayon qui fait grandir L.",
      ], { formule: "L ≈ r² × N² / (22,9 × r + 25,4 × ℓ)", sous: "L en µH · r et ℓ en cm" }),
      exemple("Vérifier une bobine", "Une bobine de 100 spires, de rayon 1,5 cm, longue de 4 cm. Quelle inductance ?", [
        "Haut de la fraction : 1,5 × 1,5 × 100 × 100 = **22 500**.",
        "Bas de la fraction : 22,9 × 1,5 + 25,4 × 4 = 34,4 + 101,6 = **136**.",
        "L ≈ 22 500 / 136 ≈ **165 µH**. Pas assez : il faut plus de spires.",
      ]),
      calcul("Même tube (r = 1,5 cm), 131 spires sur 5 cm de long. Inductance, en microhenrys ?", 1.5 ** 2 * 131 ** 2 / (22.9 * 1.5 + 25.4 * 5), "µH",
        "Haut : r² × N². Bas : 22,9 × r + 25,4 × ℓ.",
        ["Haut : 2,25 × 17 161 ≈ 38 600.", "Bas : 34,4 + 127 = 161,4.", "L ≈ 38 600 / 161,4 ≈ **239 µH**."], { tol: 0.03 }),
      notion("Vérifier que le fil tient sur le tube", [
        "131 spires de fil de 0,35 mm, serrées les unes contre les autres, occupent 131 × 0,35 mm ≈ **46 mm**.",
        "C'est cohérent avec les 5 cm de longueur prévus. Le calcul et la réalité s'accordent.",
      ]),
      labo("Bobine la self d'antenne", "wheeler", "La radio a besoin d'une bobine de **240 µH** (entre 230 et 250).", {
        but: "240",
        texte: ["Joue sur le nombre de spires, le diamètre et la longueur. Le rayon est la moitié du diamètre.", "Plusieurs bobines conviennent."],
      }),
      notion("Bobiner large, ajuster à la mesure", [
        "La recette donne la cible. Le fil, le tube et la main ne sont jamais parfaits.",
        "On bobine donc **quelques spires de trop**, on mesure, puis on retire des spires une à une jusqu'à la bonne valeur.",
        "Retirer une spire est facile. En rajouter une au milieu ne l'est pas.",
      ]),
      piege("La résistance du fil", [
        "131 spires de fil fin font plusieurs mètres de cuivre : la bobine a une résistance de quelques ohms.",
        "Cette résistance fait perdre un peu du signal de l'antenne. Un fil plus gros en perd moins, mais la bobine devient plus longue.",
      ]),
      qcm("Ta bobine mesure 262 µH au lieu de 240. Que fais-tu ?", [
        "Je retire quelques spires",
        "J'ajoute des spires",
        "Je resserre les spires",
        "Je change de tube",
      ], 0, "Trop d'inductance : on enlève des spires, une à une, en mesurant."),
      radio("Module « Bobine d'antenne »", [
        "Ta self de 240 µH est prête. Enroulée sur un bâtonnet de ferrite, elle capterait en plus elle-même les stations : c'est l'antenne intégrée des postes de poche.",
        "En section 8, associée à un condensateur réglable, elle choisira la station.",
      ]),
      fin("Bobine et condensateur réagissent à l'inverse l'un de l'autre quand la fréquence change. La section 8 en tire tout le réglage de la radio.",
        "Recette du bobineur : **L ≈ r² × N² / (22,9 × r + 25,4 × ℓ)**, en µH et en cm.",
        "Self de la radio : **240 µH**, environ 131 spires sur un tube de 3 cm.",
        "On bobine large, puis on retire des spires en mesurant.",
      ),
    ],
  },
  {
    ref: "7H",
    section: 7,
    plus: true,
    title: "Pour aller plus loin : ce que les bobines permettent",
    minutes: 7,
    goal: "Découvrir comment une bobine sert à élever ou abaisser une tension presque sans pertes, et comment on la protège en alternatif.",
    ecrans: [
      rappel([
        "Une bobine **stocke** de l'énergie dans son champ et la rend ; à la coupure, sa tension peut dépasser celle de l'alimentation (leçon 7D).",
        "Un **régulateur** abaisse une tension en transformant l'excédent en chaleur (leçon 6H). Cette leçon est **facultative**.",
      ]),
      radio("Un chargeur qui ne chauffe pas", [
        "Le chargeur de ton téléphone abaisse 230 V en 5 V dans un boîtier minuscule, presque sans chauffer. Aucun gros transformateur, aucun radiateur.",
        "Son secret : une petite bobine, et un interrupteur qui s'ouvre et se ferme des dizaines de milliers de fois par seconde.",
      ]),
      notion("Apprivoiser la surtension", [
        "La surtension de coupure n'est pas qu'un danger : c'est aussi un outil.",
        "On laisse le courant monter dans une bobine, puis on coupe. Au lieu de laisser l'énergie partir en étincelle, une diode la conduit vers un condensateur.",
        "Le condensateur se charge à une tension **plus haute** que celle de l'alimentation. C'est un **élévateur** de tension.",
      ]),
      notion("Le rôle du rapport cyclique", [
        "L'interrupteur est commandé par un signal carré. En changeant son **rapport cyclique** (leçon 4G), on règle la tension de sortie.",
        "Interrupteur fermé la moitié du temps : la sortie vaut environ le **double** de l'entrée.",
        "Comme la bobine rend ce qu'elle a stocké au lieu de le transformer en chaleur, il y a très peu de pertes.",
      ]),
      labo("Double une tension", "decoupage", "Avec l'**élévateur**, règle le rapport cyclique pour obtenir **le double** de la tension d'entrée.", {
        but: "boost2",
        texte: ["Essaie d'abord 50 %.", "Regarde ensuite ce que donne l'abaisseur."],
      }),
      notion("Abaisser sans chauffer", [
        "Le même principe, câblé autrement, **abaisse** une tension : l'interrupteur hache l'entrée, la bobine et un condensateur lissent le résultat.",
        "La sortie vaut l'entrée multipliée par le rapport cyclique, comme la valeur moyenne de la leçon 4G.",
        "Ces montages s'appellent des alimentations **à découpage**. Presque tous les appareils modernes en contiennent.",
      ]),
      qcm("Pourquoi une alimentation à découpage chauffe-t-elle moins qu'un régulateur ordinaire ?", [
        "Elle est plus grosse",
        "La bobine stocke l'énergie puis la rend, au lieu de transformer l'excédent en chaleur",
        "Elle fournit moins de courant",
        "Elle n'a pas de diode",
      ], 1, "Le régulateur ordinaire brûle la tension en trop ; la bobine, elle, la met de côté et la restitue."),
      notion("En alternatif : pas de diode", [
        "Une diode de roue libre ne convient pas à une bobine alimentée en alternatif : elle court-circuiterait une alternance sur deux.",
        "On la remplace par une **résistance et un condensateur en série**, placés en parallèle sur le contact. Le condensateur absorbe le pic, la résistance le calme.",
      ]),
      qcm("Pour protéger le contact qui commande un moteur alimenté en alternatif, on utilise :", [
        "Une diode de roue libre",
        "Une résistance et un condensateur en série, sur le contact",
        "Un fil",
        "Rien du tout",
      ], 1, "La diode conduirait une alternance sur deux. Le couple résistance et condensateur fonctionne dans les deux sens."),
      radio("Dans la radio", [
        "Ta radio garde son alimentation simple, à transformateur et régulateur : elle ne produit aucun parasite. Une alimentation à découpage, mal conçue, brouille les stations.",
      ]),
      fin("La section 8 réunit condensateur et bobine pour choisir une station parmi toutes.",
        "La surtension d'une bobine, dirigée par une diode vers un condensateur, **élève** une tension.",
        "Alimentations **à découpage** : la sortie se règle par le rapport cyclique, avec très peu de pertes.",
        "En alternatif, on protège un contact par une résistance et un condensateur en série.",
      ),
    ],
  },
];
