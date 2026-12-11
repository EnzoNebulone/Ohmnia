/** Section 9 · L'alimentation régulée : un 12 V propre pour l'ampli. */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const ALIMENTATION_2: Lecon[] = [
  {
    ref: "2.9A",
    section: 9,
    title: "Une zener pour alimenter l'ampli ?",
    minutes: 8,
    goal: "Calculer la résistance série d'une zener chargée de fournir seule le courant de l'ampli.",
    ecrans: [
      rappel([
        "Une **zener** garde sa tension Uz tant qu'un petit courant la traverse. La résistance série prend le reste : **I = (U − Uz) / R** (niveau 1, leçon 6I).",
        "Une tension redressée et lissée garde une **ondulation** (niveau 1, leçon 6G).",
      ]),
      radio("Le module « Alimentation »", [
        "L'ampli demande **12 V** propres, quel que soit le volume. Le club dispose d'un adaptateur secteur qui donne entre **16 et 19 V**, avec de l'ondulation.",
        "L'ampli tire jusqu'à **0,4 A** quand il joue fort, et presque rien en silence.",
      ]),
      notion("Première idée : une zener de 12 V", [
        "Une résistance série, une zener de 12 V, et l'ampli branché aux bornes de la zener.",
        "La résistance doit laisser passer le courant de l'ampli **plus** le petit courant qui maintient la zener : 10 mA ici.",
        "Et cela dans le **pire cas** : quand l'entrée est au plus bas, car c'est là que la résistance laisse passer le moins.",
      ], { formule: "R = (Umin − Uz) / (Icharge + Izener)" }),
      exemple("Un petit montage", "Entrée de 15 V au plus bas, zener de 9 V, charge de 0,1 A, 10 mA pour la zener.", [
        "Tension sur R : 15 − 9 = 6 V.",
        "Courant : 0,1 + 0,01 = 0,11 A.",
        "R = 6 / 0,11 ≈ **55 Ω**.",
      ]),
      calcul("Ampli du club : entrée de 16 V au plus bas, zener de 12 V, charge de 0,4 A, 10 mA pour la zener. Quelle résistance série ?", 4 / 0.41, "Ω",
        "R = (16 − 12) / (0,4 + 0,01).",
        ["Tension sur R : 4 V. Courant : 0,41 A.", "R = 4 / 0,41 ≈ **9,8 Ω**."], { tol: 0.03 }),
      qcm("Pourquoi calcule-t-on la résistance avec l'entrée la plus basse ?", [
        "C'est là que la résistance laisse passer le moins de courant : il doit en rester assez",
        "C'est là que la zener chauffe le plus",
        "Pour protéger l'adaptateur",
        "Par habitude",
      ], 0, "Si le courant suffit au plus bas, il suffira partout ailleurs."),
      radio("Dans l'ampli", [
        "9,8 Ω : le calcul tombe juste. Le club câble la zener, branche l'ampli, et tout fonctionne. Puis quelqu'un coupe la musique.",
      ]),
      fin("Que devient le courant de la résistance quand l'ampli n'en veut plus ?",
        "Zener seule : **R = (Umin − Uz) / (Icharge + Izener)**.",
        "On calcule à l'entrée la plus basse et à la charge la plus forte.",
        "Ici : 9,8 Ω.",
      ),
    ],
  },
  {
    ref: "2.9B",
    section: 9,
    title: "La zener qui cuit en silence",
    minutes: 7,
    goal: "Calculer la puissance que dissipe une zener quand la charge ne prend plus de courant.",
    ecrans: [
      rappel([
        "La résistance série a été calculée pour fournir 0,41 A : R = 9,8 Ω (leçon 2.9A).",
        "Puissance : **P = U × I** (niveau 1, leçon 2D).",
      ]),
      radio("Une odeur de chaud", [
        "La musique est coupée depuis une minute. La zener fume.",
      ]),
      notion("La résistance ne sait pas que l'ampli se tait", [
        "La résistance série laisse passer un courant fixé par la tension à ses bornes. Elle ne « sait » pas ce que fait l'ampli.",
        "Quand l'ampli ne prend plus rien, **tout ce courant passe dans la zener**.",
        "Et le pire cas s'est inversé : c'est maintenant quand l'entrée est **au plus haut** que le courant est le plus fort.",
      ]),
      exemple("Le petit montage, en silence", "R = 55 Ω, zener de 9 V, entrée montée à 18 V, charge débranchée.", [
        "I = (18 − 9) / 55 ≈ 0,16 A.",
        "Tout passe dans la zener : P = 9 × 0,16 ≈ **1,5 W**.",
      ]),
      calcul("Ampli du club, en silence : entrée à 19 V, R = 9,8 Ω, zener de 12 V. Quel courant traverse la zener ?", 7 / 9.8, "A",
        "I = (19 − 12) / 9,8.",
        ["I = 7 / 9,8 ≈ **0,71 A**."], { tol: 0.03 }),
      calcul("Quelle puissance cette zener de 12 V dissipe-t-elle avec 0,71 A ?", 12 * 0.71, "W",
        "P = U × I.",
        ["P = 12 × 0,71 ≈ **8,5 W**.", "Une zener courante supporte 0,5 à 1,3 W."], { tol: 0.03 }),
      qcm("Quand la zener seule chauffe-t-elle le plus ?", [
        "Ampli silencieux et entrée au plus haut",
        "Ampli à fond et entrée au plus bas",
        "Ampli à fond et entrée au plus haut",
        "Elle chauffe toujours autant",
      ], 0, "Elle absorbe tout ce que la charge ne prend pas."),
      radio("Dans l'ampli", [
        "8,5 W dans une zener : impossible. Il faudrait que la zener donne seulement l'exemple de la tension, et qu'un autre composant fournisse le courant.",
      ]),
      fin("Qui peut fournir le courant à la place de la zener ?",
        "En silence, **tout** le courant de la résistance passe dans la zener.",
        "Pire cas : charge nulle, entrée au plus haut.",
        "Ici 8,5 W : la zener seule ne convient pas.",
      ),
    ],
  },
  {
    ref: "2.9C",
    section: 9,
    title: "Le ballast : la zener commande, le transistor fournit",
    minutes: 8,
    goal: "Reconnaître un régulateur à zener et transistor ballast, et calculer sa tension de sortie.",
    ecrans: [
      rappel([
        "Suiveur : **VE = VB − 0,65 V**, et la base demande β fois moins de courant que l'émetteur (leçons 2.3B et 2.3C).",
        "Un **Darlington** multiplie les gains : β de 1 000 et plus (leçon 2.7G).",
      ]),
      radio("Soulager la zener", [
        "Le suiveur sait recopier une tension en fournissant beaucoup de courant. Si la zener tient sa base, c'est lui qui alimentera l'ampli.",
      ]),
      notion("Le montage", [
        "La zener et sa résistance fixent la tension de la **base** d'un transistor monté en suiveur.",
        "Le collecteur va à l'entrée, l'émetteur à la sortie. Le courant de l'ampli traverse le transistor, pas la zener.",
        "Ce transistor s'appelle le **ballast**. La zener ne fournit plus que son courant de base.",
      ], { schema: "bjt-regul" }),
      notion("La tension de sortie", [
        "Comme pour tout suiveur : **Us = Ubase − 0,65 V**. Avec une zener de 12 V, la sortie serait à 11,35 V.",
        "Le club prend un **Darlington** comme ballast, pour son grand β. Il perd deux jonctions : 1,3 V.",
        "Pour retrouver 12 V, on ajoute **deux diodes en série** avec la zener : la base monte à 13,3 V, la sortie à **12 V**.",
      ], { formule: "Us = Ubase − 0,65" }),
      exemple("Une alimentation de 5 V environ", "Zener de 5,6 V, ballast à un seul transistor, sans diode.", [
        "Us = 5,6 − 0,65 = **4,95 V**.",
      ]),
      calcul("Zener de 9,1 V, ballast à un seul transistor, sans diode. Quelle tension de sortie ?", 8.45, "V",
        "Us = Uz − 0,65.",
        ["Us = 9,1 − 0,65 = **8,45 V**."]),
      calcul("Le Darlington a un β de 1 000 et l'ampli tire 0,4 A. Quel courant de base la zener doit-elle laisser au ballast ?", 0.0004, "A",
        "IB = I / β.",
        ["IB = 0,4 / 1 000 = 0,000 4 A, soit **0,4 mA**."]),
      qcm("Dans un régulateur à ballast, quel est le rôle de la zener ?", [
        "Donner la tension de référence à la base",
        "Fournir le courant de l'ampli",
        "Protéger contre les courts-circuits",
        "Filtrer l'ondulation",
      ], 0, "Elle commande ; le ballast fournit."),
      radio("Dans l'ampli", [
        "La zener ne fournit plus que 0,4 mA au lieu de 0,4 A : mille fois moins.",
      ]),
      fin("Il reste à recalculer la résistance série, bien plus grande.",
        "**Ballast** : un suiveur dont la base est tenue par la zener.",
        "**Us = Ubase − 0,65 V** (1,3 V pour un Darlington) ; des diodes en série avec la zener rattrapent l'écart.",
        "La zener ne fournit que le courant de base : I / β.",
      ),
    ],
  },
  {
    ref: "2.9D",
    section: 9,
    title: "Calculer le régulateur",
    minutes: 8,
    goal: "Calculer la résistance série d'un régulateur à ballast et vérifier que la zener ne chauffe plus.",
    ecrans: [
      rappel([
        "La base du ballast est à **13,3 V** (zener de 12 V et deux diodes) et demande **0,4 mA** au maximum (leçon 2.9C).",
        "Zener : on calcule la résistance à l'entrée la plus basse (leçon 2.9A).",
      ]),
      radio("Une nouvelle résistance", [
        "La résistance ne nourrit plus que la zener et la base du ballast. Elle peut être bien plus grande que 9,8 Ω.",
      ]),
      notion("Même formule, autres chiffres", [
        "**R = (Umin − Ubase) / (IB + Izener)**.",
        "On garde 5 mA dans la zener : assez pour qu'elle tienne bien sa tension.",
      ], { formule: "R = (Umin − Ubase) / (IB + Izener)" }),
      exemple("Une alimentation de 9 V", "Entrée de 14 V au plus bas, base à 9,75 V, IB = 1 mA, 5 mA dans la zener.", [
        "Tension sur R : 14 − 9,75 = 4,25 V.",
        "Courant : 0,001 + 0,005 = 0,006 A.",
        "R = 4,25 / 0,006 ≈ 708 Ω : on monte **680 Ω**.",
      ]),
      calcul("Ampli du club : entrée de 16 V au plus bas, base à 13,3 V, IB = 0,4 mA, 5 mA dans la zener. Quelle résistance ?", 2.7 / 0.0054, "Ω",
        "R = (16 − 13,3) / (0,000 4 + 0,005).",
        ["Tension sur R : 2,7 V. Courant : 0,005 4 A.", "R = 2,7 / 0,005 4 = **500 Ω** : on monte 470 Ω."], { tol: 0.03 }),
      calcul("En silence, entrée à 19 V : quel courant traverse maintenant la zener ? (R = 470 Ω, base à 13,3 V)", 5.7 / 470, "A",
        "I = (19 − 13,3) / 470.",
        ["I = 5,7 / 470 ≈ 0,012 A, soit **12 mA**.", "Soit 0,15 W dans la zener, au lieu de 8,5 W."], { tol: 0.04 }),
      labo("Le pire cas de la zener", "regulateur", "Mets l'entrée à **16 V ou moins** et la charge à **0,4 A ou plus** : la zener garde-t-elle du courant ?", {
        but: "bas",
        texte: ["La sortie reste à 12 V tant que la zener est traversée par un courant.", "C'est à l'entrée la plus basse et à la charge la plus forte qu'il lui en reste le moins."],
      }),
      radio("Dans l'ampli", [
        "470 Ω, une zener de 12 V, deux diodes, un Darlington : la zener reste froide, que l'ampli joue ou se taise.",
      ]),
      fin("La zener est sauvée. Mais la chaleur n'a pas disparu : où est-elle passée ?",
        "**R = (Umin − Ubase) / (IB + Izener)** : 500 Ω, on monte 470 Ω.",
        "La zener ne voit plus que 12 mA au pire : 0,15 W.",
      ),
    ],
  },
  {
    ref: "2.9E",
    section: 9,
    title: "La chaleur du ballast",
    minutes: 8,
    goal: "Calculer la puissance dissipée par le ballast et le rendement d'un régulateur.",
    ecrans: [
      rappel([
        "Un transistor dissipe **P = VCE × IC** (leçon 2.1G).",
        "**Rendement** = puissance utile / puissance prise à l'alimentation (leçon 2.7A).",
        "Un **radiateur** évacue la chaleur (niveau 1, leçon 6H).",
      ]),
      radio("Un transistor brûlant", [
        "La zener est froide. Le ballast, lui, est trop chaud pour y laisser le doigt quand l'ampli joue fort.",
      ]),
      notion("Le ballast porte la différence", [
        "L'entrée est à 16 ou 19 V, la sortie à 12 V. La différence se retrouve **aux bornes du ballast**.",
        "Il est traversé par tout le courant de l'ampli. Il dissipe donc **P = (Ue − Us) × I**.",
      ], { formule: "P = (Ue − Us) × I" }),
      exemple("Entrée au plus bas", "Ue = 16 V, Us = 12 V, I = 0,4 A.", [
        "P = (16 − 12) × 0,4 = **1,6 W**.",
      ]),
      calcul("Entrée au plus haut : Ue = 19 V, Us = 12 V, I = 0,4 A. Quelle puissance dans le ballast ?", 2.8, "W",
        "P = (19 − 12) × 0,4.",
        ["P = 7 × 0,4 = **2,8 W** : radiateur obligatoire."]),
      labo("Trouver le pire cas du ballast", "regulateur", "Cherche les réglages où le ballast chauffe le plus, la sortie restant à 12 V.", {
        but: "regule",
        texte: ["Pour la zener, le pire était l'entrée basse. Pour le ballast, c'est l'inverse."],
      }),
      notion("Le rendement d'un régulateur", [
        "Le même courant entre et sort. Le rendement vaut donc simplement **Us / Ue**.",
        "À 19 V d'entrée : 12 / 19 = 63 %. Plus l'entrée est haute, plus on gaspille.",
      ]),
      qcm("Pour moins chauffer le ballast, que choisit-on ?", [
        "Un adaptateur dont la tension dépasse la sortie de quelques volts seulement",
        "Un adaptateur de 30 V",
        "Une zener plus grosse",
        "Une résistance série plus petite",
      ], 0, "P = (Ue − Us) × I : il faut réduire l'écart, en gardant la marge nécessaire."),
      radio("Dans l'ampli", [
        "2,8 W au pire : le Darlington reçoit un radiateur. La chaleur n'a pas disparu, elle a changé de composant, vers un composant fait pour cela.",
      ]),
      fin("L'ampli est alimenté. Mais on entend un léger ronflement.",
        "Ballast : **P = (Ue − Us) × I**, au pire 2,8 W ici.",
        "Pire cas : entrée au plus haut, charge au plus fort.",
        "Rendement d'un régulateur : Us / Ue.",
      ),
    ],
  },
  {
    ref: "2.9F",
    section: 9,
    title: "Chasser le ronflement",
    minutes: 8,
    goal: "Réduire l'ondulation en sortie du régulateur en filtrant la tension de la zener.",
    ecrans: [
      rappel([
        "La **réactance** d'un condensateur : **Xc = 1 / (6,28 × f × C)** (niveau 1, leçon 8A).",
        "Après un pont de diodes, l'ondulation est à **100 Hz** (niveau 1, leçon 6G).",
        "Le ballast est un suiveur : sa sortie recopie sa base (leçon 2.9C).",
      ]),
      radio("Un ronflement à 100 Hz", [
        "Volume à zéro, on entend encore un ronflement grave dans le haut-parleur. Il vient de l'adaptateur, dont la tension ondule.",
      ]),
      notion("Par où passe l'ondulation", [
        "L'ondulation de l'entrée traverse la résistance de 470 Ω. La zener en arrête la plus grande part, pas tout.",
        "Ce qui reste sur la base est **recopié en sortie** par le ballast.",
      ]),
      notion("Filtrer la base", [
        "On place un condensateur **en parallèle sur la zener**. Avec la résistance de 470 Ω, il forme un passe-bas.",
        "C'est facile ici : la base ne demande que quelques milliampères. Il reste de l'ondulation environ la fraction **Xc / R**.",
      ], { formule: "reste ≈ Xc / R" }),
      exemple("Avec 47 µF", "R = 470 Ω, C = 47 µF, f = 100 Hz.", [
        "Xc = 1 / (6,28 × 100 × 0,000 047) ≈ 34 Ω.",
        "Reste ≈ 34 / 470 ≈ 0,072, soit **7,2 %**.",
      ]),
      calcul("Avec 100 µF : quelle est la réactance du condensateur à 100 Hz ?", 1 / (6.28 * 100 * 100e-6), "Ω",
        "Xc = 1 / (6,28 × 100 × 0,000 1).",
        ["6,28 × 100 × 0,000 1 = 0,062 8.", "Xc = 1 / 0,062 8 ≈ **15,9 Ω**."], { tol: 0.03 }),
      calcul("Quel pourcentage de l'ondulation reste-t-il alors ? (Xc = 15,9 Ω, R = 470 Ω)", 100 * 15.9 / 470, "%",
        "Reste ≈ Xc / R, puis multiplie par 100.",
        ["15,9 / 470 ≈ 0,034.", "Il reste **3,4 %** de l'ondulation."], { tol: 0.04 }),
      piege("Un démarrage en douceur", [
        "Ce condensateur doit se charger à travers 470 Ω : la sortie met un quart de seconde environ à monter à la mise sous tension.",
        "Pour un ampli, c'est plutôt une qualité : moins de « ploc ».",
      ]),
      radio("Dans l'ampli", [
        "100 µF sur la zener : le ronflement disparaît derrière la musique.",
      ]),
      fin("Dernier danger : un fil du haut-parleur qui touche la masse.",
        "Le ballast recopie sa base : il faut une base propre.",
        "Un condensateur sur la zener : reste ≈ **Xc / R**.",
        "100 µF face à 470 Ω : 3,4 % de l'ondulation.",
      ),
    ],
  },
  {
    ref: "2.9G",
    section: 9,
    title: "Survivre au court-circuit",
    minutes: 8,
    goal: "Ajouter une limitation de courant au régulateur avec une résistance de mesure et un petit transistor.",
    ecrans: [
      rappel([
        "Un transistor commence à conduire quand sa base dépasse son émetteur de **0,65 V** (leçon 2.1E).",
        "Loi d'Ohm : U = R × I (niveau 1, leçon 2C).",
      ]),
      radio("Un fil qui touche", [
        "En branchant le haut-parleur, un fil touche la masse. La sortie est en court-circuit : le ballast voudrait fournir des ampères. Il claque en une seconde.",
      ]),
      notion("Mesurer le courant avec une résistance", [
        "On place une petite résistance **Rs** en série avec la sortie. Le courant y crée une tension **Rs × I**.",
        "Un petit NPN a sa base d'un côté de Rs et son émetteur de l'autre. Tant que Rs × I reste sous 0,65 V, il est bloqué et ne fait rien.",
      ], { schema: "bjt-limite" }),
      notion("Le mot exact : la limitation de courant", [
        "Quand Rs × I atteint **0,65 V**, le petit NPN conduit. Son collecteur **détourne le courant de base** du ballast.",
        "Privé de base, le ballast ne peut pas fournir davantage. Le courant plafonne : c'est la **limitation de courant**.",
        "**Ilimite = 0,65 / Rs**.",
      ], { formule: "Ilimite = 0,65 / Rs" }),
      exemple("Une limite large", "Rs = 0,47 Ω.", [
        "Ilimite = 0,65 / 0,47 ≈ **1,4 A**.",
      ]),
      calcul("On veut limiter à 0,6 A environ. Quelle résistance Rs ?", 0.65 / 0.6, "Ω",
        "Rs = 0,65 / Ilimite.",
        ["Rs = 0,65 / 0,6 ≈ **1,1 Ω** : avec 1 Ω, la limite est à 0,65 A."], { tol: 0.03 }),
      calcul("Sortie en court-circuit, entrée à 19 V, courant limité à 0,65 A. Combien le ballast dissipe-t-il ?", 19 * 0.65, "W",
        "Le ballast porte presque toute l'entrée : P = 19 × 0,65.",
        ["P = 19 × 0,65 ≈ **12,4 W**.", "La limitation sauve le ballast quelques instants, pas indéfiniment."], { tol: 0.03 }),
      qcm("Pourquoi la limite vaut-elle 0,65 V / Rs ?", [
        "0,65 V est la tension où le transistor de protection se met à conduire",
        "C'est la tension de la zener",
        "C'est la tension perdue dans le ballast",
        "C'est la tension du haut-parleur",
      ], 0, "En dessous, le transistor de protection est bloqué."),
      radio("Dans l'ampli", [
        "Rs = 1 Ω et un BC547 : le courant ne dépasse plus 0,65 A. Pour un court-circuit qui dure, un fusible prendra le relais.",
      ]),
      fin("Toutes les pièces de l'alimentation sont là : il reste à l'assembler.",
        "**Limitation de courant** : Rs et un petit NPN qui détourne la base du ballast.",
        "**Ilimite = 0,65 / Rs** : 1 Ω donne 0,65 A.",
        "En court-circuit, le ballast dissipe beaucoup : il faut aussi un fusible.",
      ),
    ],
  },
  {
    ref: "2.9H",
    section: 9,
    title: "Projet : l'alimentation de l'ampli",
    minutes: 10,
    goal: "Assembler le régulateur complet et vérifier ses chiffres : tension en charge, temps de démarrage, protections.",
    ecrans: [
      rappel([
        "Régulateur à ballast : zener de 12 V et deux diodes, 470 Ω, Darlington sur radiateur (leçons 2.9C à 2.9E).",
        "100 µF sur la zener contre le ronflement (leçon 2.9F) ; Rs = 1 Ω pour limiter à 0,65 A (leçon 2.9G).",
        "Constante de temps : **τ = R × C** (niveau 1, leçon 5H).",
      ]),
      radio("Le module « Alimentation »", [
        "Le club assemble le tout : référence filtrée, ballast, limitation, et un fusible sur l'entrée.",
      ], { schema: "bjt-limite" }),
      notion("Ce que coûte Rs", [
        "Rs est en série avec la sortie : elle retire **Rs × I** à la tension fournie à l'ampli.",
        "C'est le prix de la protection. On le vérifie à pleine charge.",
      ]),
      exemple("À mi-charge", "Rs = 1 Ω, I = 0,2 A.", [
        "Tension perdue : 1 × 0,2 = 0,2 V.",
        "L'ampli reçoit 12 − 0,2 = **11,8 V**.",
      ]),
      calcul("À pleine charge, I = 0,4 A et Rs = 1 Ω. Quelle tension l'ampli reçoit-il ?", 11.6, "V",
        "12 − Rs × I.",
        ["Tension perdue : 0,4 V.", "L'ampli reçoit **11,6 V** : acceptable, les crêtes perdent à peine."]),
      calcul("Le condensateur de 100 µF se charge à travers 470 Ω. Quelle est la constante de temps ?", 0.047, "s",
        "τ = R × C = 470 × 0,000 1.",
        ["τ = **0,047 s**.", "Après 5 τ, environ un quart de seconde, la sortie est établie : un démarrage en douceur."], { tol: 0.03 }),
      notion("Le fusible", [
        "La limitation tient le ballast quelques secondes en court-circuit, à 12 W. Au-delà, il surchauffe.",
        "Un **fusible** de 1 A sur l'entrée coupe si le défaut dure. Un fusible réarmable évite de le remplacer.",
      ]),
      qcm("L'ampli ronfle à 100 Hz, plus fort quand le volume monte. Que vérifie-t-on d'abord ?", [
        "Le condensateur sur la zener, et l'ondulation à l'entrée du régulateur",
        "La valeur de Rf",
        "Le relais anti-ploc",
        "Le brochage du transistor du tampon",
      ], 0, "Un ronflement à 100 Hz vient presque toujours de l'alimentation redressée."),
      radio("Module « Alimentation » terminé", [
        "12 V régulés, 0,4 A, ronflement filtré, court-circuit toléré, fusible en dernier recours.",
        "Tous les modules de l'ampli sont construits.",
      ]),
      fin("La section 10 met l'ampli sous tension et le contrôle, module par module.",
        "Référence : zener 12 V + deux diodes, 470 Ω, 100 µF. Ballast Darlington sur radiateur.",
        "Rs = 1 Ω : limite à 0,65 A, 0,4 V perdus à pleine charge.",
        "Démarrage en un quart de seconde ; fusible de 1 A sur l'entrée.",
      ),
    ],
  },
];
