/** Section 1.6 du livre : diodes et circuits à diodes. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const S16: Lecon[] = [
  {
    ref: "1.6.1",
    section: 6,
    title: "La diode",
    minutes: 12,
    goal: "Lire la caractéristique d'une diode, connaître ses chiffres clés et ses familles, et savoir ce qu'elle n'a pas : ni résistance, ni équivalent de Thévenin.",
    ecrans: [
      notion("Le premier composant non linéaire", [
        "Résistances, condensateurs, bobines sont **linéaires** : doubler le signal appliqué double la réponse. Ils sont aussi **passifs** (contrairement aux transistors, **actifs**, qui commandent un flux de puissance) et à **deux bornes**.",
        "On fait une pause avec les RLC pour un nouveau venu, la **diode** : passive, à deux bornes, mais **non linéaire**. On peut en faire des choses très astucieuses.",
        "Comme le livre, on ne fera pas la physique des semi-conducteurs : on s'intéresse à ce que la diode **fait** dans un circuit.",
      ], { schema: "diode-carac" }),
      notion("La caractéristique V–I", [
        "Le symbole est une flèche : l'**anode** (A) côté flèche, la **cathode** (K) côté barre. La flèche montre le sens du **courant direct**.",
        "Avec **10 mA** dans le sens direct, l'anode est environ **0,6 V** au-dessus de la cathode : c'est la **chute directe**. En inverse, le courant est de l'ordre du **nanoampère** et ne compte presque jamais… jusqu'à la **tension de claquage** inverse (75 V pour une 1N4148), qu'on ne dépasse normalement jamais (sauf avec une zener).",
        "Souvent, les 0,5 à 0,8 V de chute directe importent peu : on traite la diode comme un **conducteur à sens unique** idéal.",
      ], { schema: "diode-carac" }),
      labo("Trouve 10 mA", "diode", "Diode en sens direct avec une résistance en série : règle l'alimentation et R pour faire passer **10 mA**. Regarde la tension de la diode.", {
        but: "10mA",
        texte: ["La droite bleue est la droite de charge : (Valim − V) / R. Le point de fonctionnement est l'intersection."],
      }),
      calcul("Pile de 9 V, résistance de 820 Ω, diode silicium en direct. Quel courant, environ ?", (9 - 0.65) / 820, "A",
        "Compte environ 0,6 à 0,7 V sur la diode, le reste sur la résistance.",
        ["V(R) ≈ 9 − 0,65 = 8,35 V.", "I ≈ 8,35 / 820 ≈ **10 mA**.", "Une erreur de 0,1 V sur la diode ne change presque rien."], { tol: 0.04 }),
      piege("Pas de résistance, pas de Thévenin", [
        "Deux choses à garder en tête : une diode **n'a pas de résistance** (elle ne suit pas la loi d'Ohm), et un circuit qui contient des diodes **n'a pas d'équivalent de Thévenin**.",
        "On peut parler de sa **résistance dynamique** autour d'un point de fonctionnement, comme pour la zener en 1.2.6, mais c'est une autre histoire.",
      ]),
      notion("Les familles de diodes", [
        "Des milliers de modèles se distinguent par le courant direct maximal, la capacité, la fuite, la tenue inverse, le temps de recouvrement. Quelques classiques du tableau du livre :",
        "**1N4148** : la diode signal universelle, 75 V, quelques pF. **1N4004 / 1N4007** : redressement 1 A, 400 à 1 000 V. **1N5406** : 3 A. **Schottky** (1N5819, 1N5822…) : chute directe plus **faible** (0,3 à 0,5 V) et pas de temps de recouvrement, mais **plus de capacité** et plus de fuite.",
      ]),
      qcm("Tu redresses du secteur abaissé à 12 V eff., 0,5 A. Quelle diode ?", ["1N4148", "1N4004", "Une zener 5,1 V", "Une LED"], 1,
        "1N4004 : 1 A, 400 V, faite pour le redressement. La 1N4148 est une diode signal de quelques centaines de mA."),
      bilan(
        "Diode : **non linéaire**, conduit d'anode vers cathode ; environ **0,6 V** de chute à 10 mA.",
        "En inverse : nanoampères, jusqu'au **claquage** (75 V pour une 1N4148).",
        "Ni résistance ni équivalent de Thévenin.",
        "1N4148 (signal), 1N400x (redressement), **Schottky** (chute faible, plus de capacité).",
      ),
    ],
  },
  {
    ref: "1.6.2",
    section: 6,
    title: "Redressement et filtrage",
    minutes: 16,
    goal: "Transformer l'alternatif en continu : redresseurs simple et double alternance, condensateur de filtrage, et calcul de l'ondulation.",
    ecrans: [
      notion("Le redresseur simple alternance", [
        "Un **redresseur** transforme l'alternatif en continu : c'est l'une des applications les plus simples et les plus importantes des diodes (qu'on appelle d'ailleurs aussi redresseurs).",
        "Le plus simple : une diode entre une source alternative (en général le secondaire d'un transformateur) et la charge. Si la sinusoïde est bien plus grande que 0,6 V, la charge ne reçoit que les **alternances positives**.",
        "On l'appelle **simple alternance** : la moitié de la sinusoïde est perdue.",
      ], { schema: "redresseur" }),
      notion("Le pont de diodes", [
        "Le **pont** de quatre diodes utilise **toute** la sinusoïde : les alternances négatives sont retournées. C'est le redressement **double alternance**.",
        "On voit de petits trous autour de zéro : à chaque instant, **deux diodes** sont en série avec l'entrée, soit environ **1,2 V** perdus. Pour une alimentation basse tension, il faut en tenir compte.",
        "Le pont s'achète tout fait, en un seul boîtier : de 1 A à 25 A et plus, de 100 à 1 000 V de tenue.",
      ], { schema: "pont" }),
      notion("Le condensateur de filtrage", [
        "Ces formes redressées ne sont « continues » que parce qu'elles ne changent pas de signe. Elles ont énormément d'**ondulation**.",
        "On ajoute un **gros condensateur** : il se charge à la **crête** pendant que les diodes conduisent, et sa charge (Q = CV) fournit le courant entre deux crêtes. Les diodes l'empêchent de se vider dans la source.",
        "Pense-le comme une **réserve d'énergie** (½ CV²). Il faut **RchargeC ≫ 1/f** : la décharge doit être bien plus lente que l'intervalle entre deux recharges.",
      ], { schema: "lissage" }),
      exemple("Calculer l'ondulation", "Comment estimer l'ondulation crête à crête ΔV pour un courant de charge I ?", [
        "Pour une petite ondulation, le courant de charge est presque constant. Le condensateur se décharge donc en **rampe** : I = C dV/dt donne ΔV = I × Δt / C.",
        "Δt est l'intervalle entre deux recharges : **1/f** en simple alternance, **1/(2f)** en double alternance.",
        "D'où **ΔV = I / (fC)** (simple) et **ΔV = I / (2fC)** (double). L'estimation est un peu pessimiste, car la recharge commence avant la fin de la demi-période : c'est du bon côté.",
        "Les auteurs le disent : ne retiens pas ces formules par cœur, **retrouve-les** à partir de I = C dV/dt.",
      ]),
      calcul("Pont redresseur sur le secteur 50 Hz, 100 mA de charge, 1 000 µF. Quelle ondulation crête à crête ?", 0.1 / (2 * 50 * 1000e-6), "V",
        "Double alternance : ΔV = I / (2fC).",
        ["Ondulation à 100 Hz : Δt = 10 ms.", "ΔV = 0,1 × 0,01 / 0,001 = **1 V** crête à crête."]),
      piege("Pourquoi pas la formule exacte ?", [
        "On pourrait calculer avec l'exponentielle exacte. Ce serait se tromper de combat, pour deux raisons.",
        "La décharge n'est exponentielle que si la charge est une résistance. Or la charge la plus courante, un **régulateur**, se comporte comme un **courant constant**.",
        "Et les condensateurs de filtrage ont des tolérances de **20 %** ou plus. On conçoit pour le **pire cas** : la rampe, qui surestime l'ondulation, est exactement ce qu'il faut.",
      ]),
      exemple("Exercice 1.20 du livre, en version 50 Hz", "Conçois un redresseur en pont qui donne 10 V continus, avec moins de 0,1 V d'ondulation crête à crête, sous 10 mA.", [
        "Ondulation à **100 Hz** (double alternance) : C = I / (2f ΔV) = 0,01 / (100 × 0,1) = **1 000 µF**.",
        "La tension doit rester **au-dessus de 10 V** au creux : la crête doit valoir au moins 10,1 V.",
        "Avec deux diodes de 0,6 V : crête du secondaire = 10,1 + 1,2 = 11,3 V.",
        "Secondaire efficace = 11,3 / 1,414 ≈ **8 V**. On prendra un transformateur de 9 V efficaces, pour la marge.",
      ]),
      labo("Construis cette alimentation", "redresseur", "En **pont**, à **10 mA**, obtiens un minimum **≥ 10 V** et une ondulation **≤ 0,1 V**.", {
        but: "ex120",
        texte: ["Commence par le condensateur, puis ajuste le secondaire."],
      }),
      radio("Atelier radio : l'alimentation secteur", [
        "Ton transformateur 230 V → 9 V eff. alimente un **pont** puis un condensateur. Crête : 9 × 1,414 − 1,2 ≈ **11,5 V**.",
        "La radio consomme 20 mA. Pour 0,2 V d'ondulation : C = 0,02 / (100 × 0,2) = **1 000 µF**. Le 5,1 V régulé du préampli (section 1.2) se branchera derrière.",
      ], { schema: "lissage" }),
      bilan(
        "**Simple alternance** : une diode, la moitié de la sinusoïde. **Pont** : double alternance, 2 × 0,6 V de chute.",
        "Un **gros condensateur** se charge à la crête et fournit le courant entre deux crêtes.",
        "Ondulation : **ΔV = I / (fC)** ou **I / (2fC)**, à retrouver depuis I = C dV/dt.",
        "Vcontinu ≈ **√2 × Veff** moins les chutes de diodes.",
      ),
    ],
  },
  {
    ref: "1.6.4",
    section: 6,
    title: "Montages redresseurs et régulateurs",
    minutes: 13,
    goal: "Comparer pont, point milieu, alimentation symétrique et multiplicateurs, et comprendre pourquoi on finit avec un régulateur.",
    ecrans: [
      notion("Le redresseur à point milieu", [
        "Avec un transformateur à **point milieu**, deux diodes suffisent pour une double alternance. La sortie vaut **la moitié** de ce que donnerait un pont sur tout le secondaire.",
        "Mais c'est **moins efficace** pour le transformateur : chaque moitié du secondaire ne travaille que la moitié du temps. Pendant qu'elle conduit, elle porte **deux fois** le courant : quatre fois l'échauffement I²R, la moitié du temps, donc **deux fois** plus de pertes en moyenne.",
        "Il faut alors un transformateur **1,4 fois** (√2) plus costaud en courant : plus cher, plus lourd.",
      ]),
      exemple("Exercice 1.21 : le fusible et le courant haché", "Un courant carré vaut 2 A la moitié du temps et 0 A l'autre moitié : sa moyenne est 1 A. Quel calibre minimal de fusible ?", [
        "Un fusible fond par **échauffement I²R** de son fil, moyenné sur beaucoup de cycles.",
        "Moyenne de I² : la moitié du temps 2² = 4, l'autre moitié 0 : moyenne **2 A²**.",
        "Le courant continu qui chauffe pareil vaut √2 ≈ **1,41 A** : c'est la valeur **efficace**.",
        "Il faut donc un fusible d'au moins 1,41 A, alors que la moyenne n'est que de 1 A : le courant haché chauffe plus.",
      ]),
      notion("Alimentation symétrique et multiplicateurs", [
        "Variante du point milieu : l'**alimentation symétrique**, qui donne **+V et −V** par rapport à la masse. Beaucoup de circuits en ont besoin (les amplificateurs opérationnels du niveau 4 !). Elle est efficace, car chaque enroulement sert pendant les deux alternances.",
        "Le **doubleur de tension** : deux redresseurs simple alternance en série, qui donnent **deux fois** la crête. On sait faire des tripleurs, quadrupleurs… jusqu'au générateur de **Cockcroft-Walton**, pour les très hautes tensions à très faible courant : accélérateurs de particules, ioniseurs, photocopieurs, tapettes à moustiques.",
      ]),
      calcul("Un doubleur est alimenté par un secondaire de 12 V efficaces. Quelle tension continue à vide, en négligeant les diodes ?", 2 * 12 * Math.SQRT2, "V",
        "Un doubleur donne deux fois la tension crête.",
        ["Crête : 12 × 1,414 ≈ 17 V.", "Doublée : **≈ 34 V**."], { tol: 0.02 }),
      notion("Pourquoi un régulateur", [
        "On peut réduire l'ondulation autant qu'on veut avec d'énormes condensateurs. Mais cette force brute a trois défauts.",
        "Les condensateurs deviennent **encombrants et chers**. Le courant ne passe que pendant un **très court instant** à chaque crête (l'**angle de conduction**) : plus d'échauffement I²R. Et même sans ondulation, la sortie **suit les variations du secteur** et **baisse avec le courant** de charge, à cause des résistances internes : l'alimentation a un RTh non nul.",
        "La bonne méthode : assez de capacité pour une ondulation modérée (environ 10 % du continu), puis un **régulateur** : un circuit à **contre-réaction** qui « regarde » la sortie et ajuste une résistance série commandée (un transistor) pour la garder constante.",
      ]),
      qcm("Pourquoi une alimentation non régulée « baisse » quand on tire plus de courant ?", ["À cause de la fréquence du secteur", "Parce qu'elle a une résistance interne (transformateur, diodes) : son RTh n'est pas nul", "Parce que le condensateur s'use", "Elle ne baisse pas"], 1,
        "Le transformateur et les diodes ont une résistance : c'est un diviseur avec la charge. Le régulateur corrige ça et ramène la résistance de sortie à quelques milliohms."),
      notion("Les régulateurs intégrés", [
        "Ces régulateurs **linéaires** sont l'alimentation quasi universelle des circuits électroniques. Ils existent en **circuits intégrés** à moins d'un euro.",
        "Une alimentation régulée se rend facilement **réglable** et **auto-protégée** (court-circuit, surchauffe), avec une résistance interne de quelques **milliohms**. Une variante répandue, le régulateur **à découpage**, utilise le même principe de contre-réaction (chapitre 9).",
      ]),
      bilan(
        "**Point milieu** : deux diodes, mais transformateur √2 fois plus gros qu'avec un pont.",
        "Courant haché : c'est la valeur **efficace** qui chauffe (2 A la moitié du temps → 1,41 A).",
        "**Symétrique** (±V), **doubleur** et multiplicateurs (Cockcroft-Walton).",
        "Filtrer modérément puis **réguler** : sortie stable, protégée, milliohms de résistance interne.",
      ),
    ],
  },
  {
    ref: "1.6.6",
    section: 6,
    title: "Applications des diodes",
    minutes: 16,
    goal: "Utiliser les diodes pour redresser un signal, faire un OU, écrêter, limiter, et même calculer un logarithme.",
    ecrans: [
      notion("Le redressement de signal", [
        "On utilise aussi une diode pour ne garder qu'**une polarité** d'un signal qui n'est pas une alimentation. Exemple : une impulsion à chaque front montant d'un carré. On **dérive** le carré (1.4.3), puis on **redresse** : seules les pointes positives passent.",
        "Toujours se rappeler les **0,6 V** de chute : ce montage ne donne rien pour un carré de moins de 0,6 V crête à crête. Remède possible : une diode **Schottky** (0,25 V).",
        "Autre astuce : une seconde diode D1, parcourue par un petit courant, fournit **0,6 V de polarisation** qui maintient D2 au bord de la conduction. Rien à régler, compensation presque parfaite, **même en température**. On reverra souvent ces compensations par paires appariées.",
      ]),
      notion("La porte OU à diodes : la pile de secours", [
        "Deux diodes dont les cathodes sont reliées laissent passer **la plus haute** des deux tensions, sans perturber l'autre.",
        "Application du livre : la **pile de sauvegarde** de l'horloge d'un ordinateur. Tant que le +5 V est là, il alimente l'horloge et la pile ne débite rien. On coupe : la pile prend le relais **sans interruption**.",
        "L'horloge consomme 0,25 µA ; une pile bouton CR2032 de 220 mAh tiendrait un million d'heures, un siècle !",
      ]),
      calcul("Vérifie : 220 mAh divisés par 0,25 µA, combien d'heures ?", 220e-3 / 0.25e-6, "h",
        "Capacité (A·h) / courant (A) = durée (h).",
        ["0,22 / 0,000 000 25 = **880 000 heures**.", "Environ un million d'heures, une centaine d'années : la pile mourra de vieillesse avant."], { tol: 0.03 }),
      notion("L'écrêteur", [
        "Pour **limiter** un signal : une résistance série puis une diode vers **+5 V**. La sortie ne dépasse pas **5,6 V** ; en dessous (négatif compris), la diode ne fait rien, tant qu'on ne dépasse pas sa tenue inverse.",
        "La résistance limite le courant pendant l'écrêtage, mais ajoute 1 kΩ de résistance de source au signal : un **compromis**.",
        "Toutes les entrées des circuits logiques CMOS ont des diodes d'écrêtage : sans elles, l'électricité statique les détruirait à la moindre manipulation.",
      ]),
      piege("Une référence molle écrête mal", [
        "Si le +5 V de l'écrêteur vient d'un **diviseur** (2k et 1k sur 15 V), la référence a une résistance de Thévenin de **667 Ω**. Quand la diode conduit, la sortie devient un diviseur entre la résistance série (1k) et ces 667 Ω : elle continue de monter.",
        "Il faut une source de référence **raide** (faible RTh). Solutions : un transistor ou un AOP, ou, pour les signaux variables seulement, un **condensateur de découplage** sur la résistance du bas : 15 µF ramènent le RTh sous 10 Ω au-dessus de 1 kHz.",
      ]),
      labo("Compare les écrêteurs", "ecreteur", "Essaie **les quatre** montages sur un triangle de grande amplitude, et compare les sorties.", {
        but: "tous",
        texte: ["Regarde surtout la différence entre le diviseur seul et le diviseur découplé."],
      }),
      notion("Restauration du continu et limiteur", [
        "**Restauration du continu** : un signal passé par un condensateur de liaison n'a plus de niveau continu fixé. Une diode vers la masse le recale, ce qui est crucial quand l'entrée suivante se comporte comme une diode (la base d'un transistor, au chapitre 2) ; sinon le signal s'évanouit à mesure que le condensateur se charge à la crête.",
        "Le **limiteur** : deux diodes tête-bêche vers la masse limitent la sortie à **±0,6 V**. Ça paraît minuscule, mais l'étage suivant est souvent un amplificateur à **fort gain** : avec un gain de 1 000 et ±15 V d'alimentation, son entrée doit de toute façon rester dans ±15 mV. On protège ainsi les entrées des amplificateurs.",
      ]),
      exemple("Exercice 1.22 : un écrêteur symétrique", "Conçois un écrêteur qui confine un signal entre −5,6 V et +5,6 V.", [
        "Une résistance série, comme avant.",
        "Une diode de la sortie vers **+5 V** (anode côté sortie) : la sortie ne dépasse pas +5,6 V.",
        "Une seconde diode de **−5 V** vers la sortie (cathode côté sortie) : la sortie ne descend pas sous −5,6 V.",
        "Les deux références doivent être **raides**.",
      ]),
      notion("La diode non linéaire : un convertisseur logarithmique", [
        "Le courant direct d'une diode est, à une température donnée, une **exponentielle** de sa tension. Donc la tension est proportionnelle au **logarithme** du courant : une diode donne une sortie ∝ log(Iin).",
        "Comme la tension reste vers 0,6 V, on fabrique Iin avec une résistance sur une tension d'entrée bien plus grande.",
        "La chute d'une diode silicium baisse d'environ **2 mV/°C**. Une seconde diode identique, à la même température, **compense** décalage et dérive. Avec de meilleures techniques, on fait des convertisseurs log précis à quelques % sur six décades.",
      ]),
      qcm("Ta diode signal est à 0,62 V à 20 °C. À 70 °C, au même courant ?", ["0,72 V", "Environ 0,52 V", "0,62 V", "1,2 V"], 1,
        "−2 mV/°C × 50 °C = −100 mV : environ 0,52 V."),
      radio("Atelier radio : la diode détectrice", [
        "Voici le cœur de ta radio : la **détection**. Une diode redresse la porteuse modulée, et le RC de 10 µs (section 1.4) garde l'**enveloppe**, c'est-à-dire le son.",
        "Problème : le signal d'antenne ne fait que quelques dizaines de mV, sous les 0,6 V d'une diode silicium. On choisit une diode à faible seuil (**Schottky** ou germanium), et on peut la **polariser** légèrement au bord de la conduction, comme la compensation du livre.",
      ], { schema: "am-recepteur" }),
      bilan(
        "Redressement de signal : attention aux **0,6 V** ; Schottky ou compensation par une seconde diode.",
        "**OU à diodes** : la plus haute tension passe ; pile de secours sans coupure.",
        "**Écrêteur** : diode vers une référence **raide** ; **limiteur** ±0,6 V ; **restauration du continu**.",
        "V diode ∝ **log(I)** ; dérive de **−2 mV/°C**.",
      ),
    ],
  },
  {
    ref: "1.6.7",
    section: 6,
    title: "Charges inductives et protection",
    minutes: 12,
    goal: "Comprendre la surtension à l'ouverture d'une bobine, et la neutraliser avec une diode de roue libre, une résistance ou un circuit RC.",
    ecrans: [
      notion("On ne coupe pas le courant d'une bobine", [
        "Que se passe-t-il quand on ouvre l'interrupteur qui alimente une bobine ? Avec V = L dI/dt, couper le courant **instantanément** demanderait une tension **infinie**.",
        "En réalité, la tension aux bornes de la bobine grimpe brutalement, et continue de grimper **jusqu'à forcer** le courant à passer quelque part. Sur un relais, l'extrémité libre peut monter à **1 000 V** avant que l'arc ne jaillisse dans l'interrupteur.",
        "Le contact s'use, des parasites arrosent les circuits voisins. Et si l'interrupteur est un **transistor**, dire que sa vie est raccourcie est un euphémisme : elle est terminée.",
      ], { schema: "roue-libre" }),
      labo("Protège l'interrupteur", "roue-libre", "Ouvre l'interrupteur sans protection pour voir le pic, puis protège-le avec une **diode de roue libre** et ouvre-le à nouveau.", {
        but: "protege",
        texte: ["Le relais : 0,1 H, 100 Ω, sur 12 V. L'interrupteur tient 60 V."],
      }),
      notion("La diode de roue libre", [
        "La meilleure solution, en général : une **diode aux bornes de la bobine**, montée en inverse. Interrupteur fermé, elle est bloquée.",
        "À l'ouverture, elle conduit : l'interrupteur ne voit que **l'alimentation plus 0,6 V**. Elle doit supporter le courant initial, égal à celui qui circulait dans la bobine ; une **1N4004** convient presque toujours.",
        "Seul défaut : le courant s'éteint **lentement**, car sa vitesse de décroissance est proportionnelle à la tension aux bornes de la bobine, ici minuscule.",
      ], { schema: "roue-libre" }),
      calcul("Relais de 12 V, bobine de 100 Ω. Quel courant initial la diode de roue libre doit-elle accepter ?", 0.12, "A",
        "Le courant qui circulait dans la bobine juste avant l'ouverture.",
        ["I = 12 / 100 = **120 mA**. Une 1N4004 (1 A) est largement suffisante."]),
      calcul("Pour couper plus vite, on met plutôt une résistance aux bornes de la bobine. Si l'interrupteur tient 60 V sous 12 V d'alimentation et 120 mA, quelle résistance maximale ?", 400, "Ω",
        "À l'ouverture, l'interrupteur voit Valim + I × R.",
        ["12 + 0,12 × R ≤ 60.", "R ≤ 48 / 0,12 = **400 Ω**."]),
      notion("En alternatif : le snubber", [
        "Pour une bobine alimentée en **alternatif** (transformateur, relais alternatif), la diode ne marche pas : elle conduirait une alternance sur deux, interrupteur fermé.",
        "On met un réseau **RC** (« snubber ») aux bornes : typiquement **100 Ω** en série avec **0,05 µF** pour de petites charges sur le secteur. Tout appareil secteur devrait en avoir un, puisque son transformateur est inductif. Le condensateur doit être de classe « X », prévu pour le secteur.",
        "Alternatives : la diode **TVS** bidirectionnelle et la **varistance** (MOV), qui se comportent comme des zeners bidirectionnelles, de 10 à 1 000 V, et absorbent des milliers d'ampères en impulsion. Une varistance avec son fusible sur l'entrée secteur protège aussi l'appareil des pics du réseau.",
      ]),
      notion("Intermède : la bobine, une amie", [
        "Ne garde pas l'idée que la bobine est à craindre. Charger un condensateur depuis une tension continue à travers une **résistance** perd **la moitié** de l'énergie en chaleur dans la résistance, quoi qu'on fasse.",
        "Avec une **bobine** à la place (et une diode série), aucune énergie n'est perdue, et en prime le condensateur se charge à **deux fois** la tension d'entrée ! La tension suit une demi-sinusoïde à la fréquence de résonance 1/(2π√LC), qu'on verra en 1.7.",
        "L'analogie du livre : des colis lâchés sur un tapis roulant sont accélérés par frottement avec 50 % de rendement. La bobine, c'est l'élan sans frottement.",
      ]),
      qcm("On charge un condensateur de 0 à 10 V à travers une résistance depuis une source de 10 V. Quelle part de l'énergie fournie par la source finit dans le condensateur ?", ["100 %", "50 %", "63 %", "Ça dépend de R"], 1,
        "Toujours 50 %, quelle que soit R : la moitié part en chaleur. La charge par bobine évite cette perte."),
      bilan(
        "Couper une bobine : la tension monte jusqu'à forcer le passage (centaines de volts).",
        "**Diode de roue libre** (1N4004) : interrupteur protégé à Valim + 0,6 V, mais extinction lente.",
        "Résistance ou zener pour couper plus vite ; **snubber RC**, TVS ou varistance en alternatif.",
        "La bobine permet aussi de charger un condensateur **sans perte**.",
      ),
    ],
  },
];
