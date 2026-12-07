import type { Fiche } from "../niveau-1/cours";
import { att, chk, ex, f, li, p, sch, tip } from "../niveau-1/fiches/kit";

/** 3.4 Les FET en commutation · 3.5 Les MOSFET de puissance · 3.6 Les MOSFET en linéaire. */
export const S34: Fiche[] = [
  {
    chapitre: 4, title: "L'interrupteur analogique", minutes: 8,
    goal: "Faire passer ou bloquer un signal avec un FET, dans les deux sens.",
    blocs: [
      p("Le canal d'un FET est **symétrique** : drain et source peuvent échanger leurs rôles. En région ohmique, il conduit le courant **dans les deux sens** comme une simple résistance. On peut donc s'en servir pour **laisser passer ou couper un signal alternatif** : c'est un **interrupteur analogique**."),
      sch("fet-analog"),
      li(
        "**Fermé** : la grille doit être plus haute que **le signal + Vth** sur toute son excursion (MOSFET N).",
        "**Ouvert** : la grille doit être plus basse que le signal le plus négatif, pour que VGS reste sous le seuil.",
        "Les circuits intégrés **CMOS** (4066, DG411…) mettent un MOSFET N et un P **en parallèle** : quand l'un conduit mal (signal proche du + ou du −), l'autre prend le relais. RON reste faible sur toute la plage.",
      ),
      att("Limites : RON n'est pas nulle (10 à 100 Ω), elle varie un peu avec le signal (distorsion), et les capacités de grille injectent une petite **charge** à chaque commutation (pic de tension, « charge injection »)."),
      ex("Multiplexeur", "Quatre FET relient quatre entrées à une même sortie", "Une seule grille commandée à la fois", "On choisit électroniquement le signal à mesurer : c'est le principe d'un multiplexeur analogique"),
      chk("Pourquoi un FET peut-il servir d'interrupteur pour un signal alternatif ?", ["Son canal conduit dans les deux sens", "Il redresse le signal", "Il a une diode interne", "Il amplifie"], 0, "Drain et source sont interchangeables."),
      chk("Pourquoi les interrupteurs CMOS associent un N et un P ?", ["Pour garder une faible résistance sur toute la plage du signal", "Pour doubler la tension", "Pour faire un oscillateur", "Pour réduire le prix"], 0, "Chacun couvre la zone où l'autre conduit mal."),
      tip("Un MOSFET de puissance a une **diode interne** entre source et drain : il ne bloque le courant que dans un sens. Pour un vrai interrupteur bidirectionnel, on met **deux MOSFET tête-bêche** (sources reliées)."),
    ],
    retenir: ["Canal symétrique : deux sens.", "Grille > signal + Vth pour fermer.", "CMOS : N et P en parallèle."],
  },
  {
    chapitre: 4, title: "Échantillonner et mémoriser", minutes: 6,
    goal: "Comprendre l'échantillonneur-bloqueur et la grille comme mémoire.",
    blocs: [
      p("Un interrupteur analogique suivi d'un **condensateur** et d'un **suiveur à FET** forme un **échantillonneur-bloqueur** : quand l'interrupteur est fermé, le condensateur suit le signal ; quand on l'ouvre, il **garde** la dernière valeur, car rien ne le décharge : ni l'interrupteur ouvert, ni la grille du suiveur."),
      li(
        "C'est l'étage d'entrée de tout **convertisseur analogique-numérique** : il fige la tension le temps de la mesurer.",
        "Les fuites (quelques pA) font **dériver** lentement la tension mémorisée : quelques mV par seconde avec 1 nF.",
        "La même idée explique qu'une **grille de MOSFET laissée en l'air** garde sa charge : le transistor peut rester passant tout seul après qu'on a touché la grille.",
      ),
      f("dV/dt = I fuite / C", "1 pA dans 1 nF : 1 mV/s"),
      chk("Pourquoi la tension reste-t-elle mémorisée sur le condensateur ?", ["Ni l'interrupteur ouvert ni la grille du suiveur ne le déchargent", "Le condensateur est une pile", "Le FET le recharge", "Le signal continue d'arriver"], 0, "Les impédances sont gigantesques."),
      chk("Fuite de 10 pA sur 1 nF : dérive ?", ["10 mV/s", "1 mV/s", "10 V/s", "0,1 mV/s"], 0, "10 pA / 1 nF."),
      tip("Les **mémoires flash** reposent sur le même principe : une grille totalement isolée garde sa charge pendant des années."),
    ],
    retenir: ["Interrupteur + C + suiveur FET = mémoire analogique.", "Dérive = I fuite / C.", "Grille flottante : elle garde sa charge."],
  },
  {
    chapitre: 4, title: "L'interrupteur côté bas", minutes: 8,
    goal: "Commander une charge avec un MOSFET N entre la charge et la masse.",
    blocs: [
      p("Le montage le plus utilisé de tout le chapitre : la charge (LED, lampe, moteur, relais) est reliée au **+**, et un **MOSFET N** la relie à la **masse** quand on le commande. La source est à la masse, donc VGS = la tension de commande : simple."),
      sch("fet-inter"),
      li(
        "**Résistance de grille RG** (22 à 220 Ω) : limite le pic de courant qui charge la capacité de grille et évite les oscillations.",
        "**Résistance de tirage RGS** (10 à 100 kΩ) entre grille et source : garde le MOSFET **bloqué** quand la commande est absente ou en haute impédance (microcontrôleur au démarrage).",
        "**Tension de commande** : elle doit dépasser largement Vth. Un MOSFET « standard » veut **10 V** de VGS pour atteindre son RDS(on) nominal ; un MOSFET **« niveau logique »** (IRLZ44N, AO3400…) se contente de 4,5 V voire 2,5 V.",
      ),
      f("VDS = ID × RDS(on)   ·   P = ID² × RDS(on)", "pertes du MOSFET passant"),
      ex("Bande de LED 12 V, 2 A", "IRLZ44N commandé en 5 V : RDS(on) ≈ 0,035 Ω", "VDS = 2 × 0,035 = 70 mV", "P = 2² × 0,035 = 0,14 W : pas besoin de radiateur", "Le même montage avec un bipolaire perdrait 0,2 V × 2 A = 0,4 W, plus 20 mA de base"),
      chk("Pourquoi une résistance de 100 kΩ entre grille et source ?", ["Bloquer le MOSFET quand la commande flotte", "Limiter le courant de drain", "Augmenter la vitesse", "Faire un pont diviseur pour la LED"], 0, "Une grille en l'air garde n'importe quelle charge."),
      chk("Un MOSFET standard (Vth 2–4 V) commandé par un Arduino 3,3 V…", ["Risque de mal conduire et de chauffer", "Fonctionne parfaitement", "Se bloque définitivement", "Inverse la charge"], 0, "Il faut un modèle « niveau logique »."),
      tip("Lis la fiche technique : RDS(on) est toujours donné **pour un VGS précis** (« RDS(on) = 22 mΩ @ VGS = 10 V »). C'est ce VGS qu'il faut fournir."),
    ],
    retenir: ["MOSFET N côté bas : source à la masse.", "RG série + RGS de tirage.", "Commande logique : MOSFET « logic level »."],
  },
  {
    chapitre: 4, title: "L'interrupteur côté haut", minutes: 8,
    goal: "Couper le + d'une charge avec un MOSFET P et le commander depuis une logique.",
    blocs: [
      p("Parfois la charge doit rester reliée à la masse (châssis, capteur, module entier) et c'est le **+** qu'il faut couper. On utilise alors un **MOSFET P** dont la **source est au +**. Il conduit quand sa grille est **plus basse** que sa source d'au moins |Vth|."),
      sch("fet-high-side"),
      li(
        "Grille tirée au + par une résistance : VGS = 0, le MOSFET P est **bloqué**.",
        "Grille tirée vers la masse : VGS = −VDD, il est **passant**.",
        "Depuis un microcontrôleur 3,3 V, on ne peut pas tirer la grille jusqu'au +12 V : on intercale un **petit NPN ou MOSFET N** qui tire la grille vers la masse. La résistance de rappel ramène la grille au + quand il est bloqué.",
      ),
      att("**VGS maximum** : ±20 V pour la plupart des MOSFET. Avec une alimentation de 24 V, tirer la grille à la masse détruirait l'oxyde : on limite VGS par un pont diviseur ou une diode Zener de 12 V."),
      ex("Coupure d'un module 12 V", "IRF9540 (P), source au +12 V", "Grille : 10 kΩ vers +12 V et 2N7000 vers la masse", "Microcontrôleur à 1 : 2N7000 conduit, grille à 0 V, VGS = −12 V, module alimenté"),
      chk("Un MOSFET P côté haut conduit quand sa grille est…", ["Plus basse que la source d'au moins |Vth|", "Au même potentiel que la source", "Plus haute que la source", "En l'air"], 0, "Pour un canal P, VGS doit être négatif."),
      chk("Pourquoi ajouter un petit transistor N devant la grille du P ?", ["La logique 3,3 V ne peut pas ramener la grille au +12 V", "Pour augmenter RDS(on)", "Pour faire une source de courant", "Pour inverser le moteur"], 0, "Le N tire la grille vers 0, la résistance la ramène au +."),
      tip("Pour de gros courants, on préfère un **MOSFET N côté haut** (meilleur RDS(on)) avec un **driver bootstrap** qui fabrique une tension de grille au-dessus du + : c'est le cas des ponts en H de puissance."),
    ],
    retenir: ["MOSFET P : source au +.", "Grille au + = bloqué, grille à 0 = passant.", "|VGS| max ≈ 20 V."],
  },
  {
    chapitre: 4, title: "La logique CMOS", minutes: 8,
    goal: "Construire une porte logique avec deux MOSFET complémentaires.",
    blocs: [
      p("Mets un **MOSFET P** en haut (source au +) et un **MOSFET N** en bas (source à la masse), grilles reliées ensemble, drains reliés ensemble : tu as un **inverseur CMOS**. Entrée haute : le N conduit, le P est bloqué, la sortie est à 0. Entrée basse : l'inverse, la sortie est au +."),
      sch("fet-cmos"),
      li(
        "Au repos, **un seul** des deux transistors conduit : aucun courant ne traverse l'inverseur. **Consommation statique ≈ 0.**",
        "La consommation n'apparaît qu'**aux commutations** : il faut charger les capacités de la ligne suivante, et pendant un bref instant les deux transistors conduisent ensemble.",
        "Avec des N en série et des P en parallèle, on obtient un **NON-ET** ; l'inverse donne un **NON-OU**. Toute la logique numérique se construit ainsi.",
      ),
      f("P ≈ C × V² × f", "puissance dynamique d'une porte CMOS"),
      att("Une entrée CMOS **laissée en l'air** flotte vers le milieu : les deux transistors conduisent à moitié, la porte chauffe et oscille. Toute entrée inutilisée doit être reliée au + ou à la masse."),
      chk("Entrée de l'inverseur CMOS à 0 V : la sortie vaut…", ["VDD", "0 V", "VDD / 2", "Elle flotte"], 0, "Le P conduit et relie la sortie au +."),
      chk("Pourquoi la logique CMOS consomme-t-elle si peu au repos ?", ["Un seul transistor conduit à la fois", "Les MOSFET sont froids", "Le courant passe par la grille", "La tension est faible"], 0, "Pas de chemin entre + et masse."),
      tip("Doubler la fréquence d'un processeur double sa consommation ; baisser sa tension de 30 % la divise par deux (V²). C'est pour ça que les puces modernes tournent sous 1 V."),
    ],
    retenir: ["P en haut, N en bas, grilles et drains reliés.", "Pas de consommation au repos.", "Jamais d'entrée CMOS en l'air."],
  },
  {
    chapitre: 4, title: "Hacher pour doser : la MLI", minutes: 7,
    goal: "Régler une puissance en commutant vite plutôt qu'en dissipant.",
    blocs: [
      p("Pour régler la luminosité d'une LED ou la vitesse d'un moteur, on pourrait faire travailler un transistor en linéaire : il chaufferait en absorbant la tension en trop. Bien mieux : on le fait **commuter** très vite entre bloqué et passant. La charge reçoit des impulsions dont **la moyenne** dépend du **rapport cyclique**. C'est la **modulation de largeur d'impulsion** (MLI, *PWM*)."),
      sch("fet-pwm"),
      f("V moyenne = rapport cyclique × VDD", "30 % de 12 V = 3,6 V"),
      li(
        "Bloqué : courant nul, pas de pertes. Passant : tension minuscule, pertes faibles. Le MOSFET ne chauffe **que pendant les transitions**.",
        "Fréquence : 200 Hz à 1 kHz pour des LED (au-dessus du papillotement), 20 kHz et plus pour un moteur (au-dessus de l'audible).",
        "Une charge **inductive** (moteur, relais) a besoin d'une **diode de roue libre** : à chaque blocage, le courant de la bobine doit pouvoir continuer à circuler.",
      ),
      ex("Comparer avec un réglage linéaire", "Moteur 12 V, 1 A, réglé à mi-vitesse (6 V)", "Linéaire : le transistor absorbe 6 V × 1 A = 6 W", "MLI à 50 % avec RDS(on) = 0,05 Ω : ≈ 0,05 W + pertes de commutation", "Plus de 100 fois moins de chaleur"),
      chk("Rapport cyclique de 25 % sous 12 V : tension moyenne ?", ["3 V", "6 V", "9 V", "12 V"], 0, "0,25 × 12."),
      chk("Pourquoi la MLI chauffe-t-elle si peu le MOSFET ?", ["Il est toujours bloqué ou passant, jamais entre les deux longtemps", "Il ne voit pas de courant", "La fréquence le refroidit", "La charge absorbe tout"], 0, "Pertes = V × I, et l'un des deux est toujours presque nul."),
      tip("Une LED commandée en MLI change de **luminosité perçue** sans changer de couleur, contrairement à une LED dont on réduit le courant continu."),
    ],
    retenir: ["Moyenne = rapport cyclique × VDD.", "Commuter, pas dissiper.", "Diode de roue libre pour les bobines."],
  },
];

export const S35: Fiche[] = [
  {
    chapitre: 5, title: "Lire une fiche technique de MOSFET", minutes: 8,
    goal: "Choisir un MOSFET de puissance à partir de ses paramètres clés.",
    blocs: [
      p("Un MOSFET de puissance est fait de milliers de petites cellules en parallèle. Il commute des dizaines d'ampères, mais il faut savoir lire ses limites. Sur la première page d'une fiche technique, cinq lignes comptent."),
      li(
        "**VDS(max)** : la tension que le MOSFET bloque. Prends une marge de 1,5 à 2 (un MOSFET 60 V pour un circuit 24 V).",
        "**ID(max)** : souvent donné à 25 °C de boîtier avec un radiateur parfait. En pratique, compte le tiers ou la moitié.",
        "**RDS(on)** à un VGS donné : fixe les pertes en conduction. Elle **augmente avec la température** (×1,5 à 100 °C).",
        "**VGS(th)** : le seuil, où le MOSFET conduit à peine 250 µA. Ce n'est **pas** la tension pour bien conduire.",
        "**Qg** (charge de grille) : la quantité de charge à fournir pour commuter. Elle fixe la vitesse et le driver nécessaire.",
      ),
      sch("fet-rdson"),
      ex("Choisir pour 5 A sous 12 V", "Candidat A : RDS(on) = 0,5 Ω → P = 25 × 0,5 = 12,5 W, radiateur obligatoire", "Candidat B : RDS(on) = 0,05 Ω → P = 1,25 W, TO-220 nu tiède", "Candidat C : 0,01 Ω → 0,25 W, froid"),
      att("Une RDS(on) qui **augmente avec la température** est une bonne chose : quand plusieurs MOSFET sont en parallèle, celui qui chauffe conduit moins et le courant se répartit. Pas d'emballement comme avec les bipolaires… **sauf** en régime linéaire (voir 3.6)."),
      chk("Que donne RDS(on) = 0,1 Ω à 3 A ?", ["0,9 W", "0,3 W", "9 W", "30 W"], 0, "P = I² R = 9 × 0,1."),
      chk("VGS(th) = 2 V. À VGS = 2 V, le MOSFET…", ["Commence tout juste à conduire", "Conduit pleinement", "Est détruit", "Est en court-circuit"], 0, "Le seuil est défini à un courant minuscule."),
      tip("Un MOSFET qui grille se met le plus souvent en **court-circuit** drain-source : la charge reste allumée en permanence. C'est un symptôme typique."),
    ],
    retenir: ["Marge sur VDS.", "P = I² × RDS(on).", "VGS(th) ≠ tension de commande."],
  },
  {
    chapitre: 5, title: "Commander la grille", minutes: 8,
    goal: "Comprendre la capacité de grille et dimensionner la commande.",
    blocs: [
      p("Vue de la commande, la grille d'un MOSFET est un **condensateur** de quelques nanofarads. Pour faire passer le MOSFET de bloqué à passant, il faut y amener une charge **Qg** (10 à 100 nC pour un MOSFET de puissance). Pendant la charge, le MOSFET traverse la zone linéaire et **chauffe**."),
      sch("fet-grille"),
      f("t ≈ Qg / I grille", "50 nC avec 20 mA : 2,5 µs · avec 1 A : 50 ns"),
      li(
        "Une broche de microcontrôleur fournit 10 à 20 mA : suffisant pour quelques kHz, trop lent pour 100 kHz.",
        "Un **driver de grille** (TC4420, IR2110…) fournit 1 à 4 A crête et commute en quelques dizaines de ns.",
        "Le **plateau de Miller** : pendant la commutation, la tension de grille stagne un moment, car la capacité grille-drain doit se décharger avec la chute de VDS. C'est là que se font les pertes.",
      ),
      att("Ne **touche jamais** la grille d'un MOSFET non soudé avec les doigts : l'oxyde claque à quelques dizaines de volts et l'électricité statique en fait des milliers. Bracelet antistatique ou au moins toucher une masse avant."),
      ex("Pertes de commutation", "VDD = 24 V, I = 5 A, transition de 1 µs, 20 kHz", "Énergie par transition ≈ ½ × 24 × 5 × 1 µs = 60 µJ", "Deux transitions par période : 120 µJ × 20 000 = 2,4 W", "Avec un driver (100 ns) : 0,24 W"),
      chk("Pourquoi un MOSFET mal commandé chauffe-t-il en MLI ?", ["Il passe trop de temps dans la zone linéaire à chaque commutation", "Sa grille consomme en permanence", "Sa diode interne conduit", "Il est en blocage"], 0, "Commutation lente = pertes de commutation."),
      chk("Qg = 40 nC, courant de grille 0,4 A. Temps de commutation ?", ["100 ns", "10 ns", "1 µs", "16 ns"], 0, "40 nC / 0,4 A."),
      tip("Sur un montage de puissance, le chemin grille-source doit être **court** : une boucle longue forme une inductance qui fait osciller la grille. D'où la RG de 10 à 47 Ω au plus près de la grille."),
    ],
    retenir: ["Grille = condensateur, Qg.", "Plus de courant de grille = commutation rapide.", "Électricité statique : danger."],
  },
  {
    chapitre: 5, title: "Ponts en H et charges inductives", minutes: 8,
    goal: "Inverser le sens d'un moteur avec quatre MOSFET sans court-circuit.",
    blocs: [
      p("Pour faire tourner un moteur **dans les deux sens**, on le place au milieu d'un **pont en H** : quatre interrupteurs, deux en haut, deux en bas. Fermer haut gauche + bas droite fait passer le courant dans un sens ; haut droite + bas gauche dans l'autre."),
      sch("fet-pont-h"),
      li(
        "En version simple : deux **MOSFET P** en haut, deux **N** en bas. Les ponts de puissance utilisent quatre N avec un driver bootstrap.",
        "**Interdit absolu** : fermer le haut et le bas **du même côté**. C'est un court-circuit franc de l'alimentation (*shoot-through*). Les drivers insèrent un **temps mort** entre la coupure d'un transistor et l'allumage de l'autre.",
        "Fermer les deux du bas ensemble court-circuite le moteur : il **freine** (freinage dynamique).",
      ),
      att("Chaque MOSFET a une **diode interne** (diode de structure) entre source et drain. Dans un pont en H, ce sont elles qui assurent la **roue libre** du moteur pendant les temps morts. Dans un montage à un seul MOSFET, il faut ajouter une diode aux bornes de la charge."),
      chk("Quelle combinaison est interdite dans un pont en H ?", ["Haut et bas du même côté fermés", "Haut gauche et bas droite", "Les deux du bas", "Tout ouvert"], 0, "Court-circuit de l'alimentation."),
      chk("Les deux MOSFET du bas fermés, moteur en marche : que se passe-t-il ?", ["Le moteur est freiné", "Il accélère", "Il s'inverse", "Le pont grille"], 0, "Le moteur débite dans un court-circuit et ralentit vite."),
      tip("Les modules L298N très répandus utilisent des bipolaires (2 V de chute !) ; les modules à MOSFET (TB6612, DRV8833) chauffent beaucoup moins."),
    ],
    retenir: ["Diagonales = un sens chacune.", "Jamais haut + bas du même côté.", "Diodes de structure = roue libre."],
  },
  {
    chapitre: 5, title: "Protéger avec un MOSFET", minutes: 6,
    goal: "Utiliser un MOSFET comme diode idéale contre l'inversion de polarité.",
    blocs: [
      p("Une diode en série protège un circuit d'une pile branchée à l'envers, mais elle perd 0,6 V et chauffe. Un **MOSFET P** câblé astucieusement fait mieux : sa grille est reliée à la masse, sa **source côté circuit**, son drain côté pile."),
      sch("fet-protection"),
      li(
        "Pile dans le bon sens : la diode interne conduit d'abord, la source monte, VGS devient fortement négatif, le MOSFET **se met en conduction** et court-circuite sa propre diode. Chute : I × RDS(on), quelques millivolts.",
        "Pile à l'envers : la source reste à 0, VGS = 0, la diode interne est bloquée : **rien ne passe**.",
        "Variante côté masse avec un MOSFET N. Les contrôleurs de « diode idéale » (LTC4359…) généralisent l'idée.",
      ),
      ex("Comparaison à 2 A", "Diode Schottky : 0,4 V × 2 A = 0,8 W perdus", "MOSFET P de 30 mΩ : 0,06 V et 0,12 W", "Sur une pile de 6 V, la diode volait 7 % de la tension"),
      chk("Pourquoi le MOSFET de protection ne conduit-il pas si la pile est inversée ?", ["VGS reste nul et la diode interne est bloquée", "La grille est grillée", "Il chauffe trop", "La pile ne débite pas"], 0, "Ni le canal ni la diode ne laissent passer."),
      chk("Avantage principal par rapport à une diode série ?", ["Une chute de tension bien plus faible", "Il est plus petit", "Il est moins cher", "Il protège contre la foudre"], 0, "Quelques mV au lieu de 0,3 à 0,7 V."),
      tip("Attention au sens : c'est le seul montage courant où le courant d'un MOSFET P circule **du drain vers la source**. Le canal le permet, puisqu'il est symétrique."),
    ],
    retenir: ["MOSFET P série, grille à la masse.", "Bonne pile : conduit ; pile inversée : bloque.", "Chute = I × RDS(on)."],
  },
];

export const S36: Fiche[] = [
  {
    chapitre: 6, title: "La source de courant de puissance", minutes: 7,
    goal: "Faire travailler un MOSFET en linéaire, régulé par sa source.",
    blocs: [
      p("Le MOSFET n'est pas seulement un interrupteur. Placé en saturation, il devient une **source de courant commandée** et peut dissiper volontairement de la puissance : charge électronique, régulateur, driver de LED de puissance."),
      p("Le montage le plus simple réutilise l'idée du suiveur : on fixe la grille à une tension VG, on met une résistance RS sous la source. La source se cale à VG − VGS, et le courant vaut (VG − VGS) / RS. Pour gommer l'incertitude de VGS, on pilote la grille avec un **amplificateur opérationnel** (niveau 4) qui maintient exactement VS = VG."),
      f("I = (VG − VGS) / RS", "VGS ≈ Vth + quelques centaines de mV"),
      ex("Puits de courant pour LED de 1 W", "VG = 3,3 V, VGS ≈ 2,3 V, RS = 3,3 Ω", "I ≈ 1 V / 3,3 Ω ≈ 300 mA", "Le MOSFET dissipe (VDD − VLED − VS) × I : radiateur si l'écart est grand"),
      att("En linéaire, la **puissance dissipée** est V × I, pas I² × RDS(on). Un MOSFET qui supporte 50 A en commutation peut griller à 2 A sous 20 V en linéaire."),
      chk("En régime linéaire, la puissance dissipée par le MOSFET vaut…", ["VDS × ID", "ID² × RDS(on)", "VGS × IG", "Zéro"], 0, "Il absorbe toute la tension qu'il ne laisse pas à la charge."),
      chk("VG = 5 V, VGS ≈ 2,5 V, RS = 10 Ω. Courant ?", ["≈ 250 mA", "500 mA", "25 mA", "2,5 A"], 0, "(5 − 2,5) / 10."),
      tip("Une « charge électronique » de laboratoire n'est rien d'autre qu'un gros MOSFET en linéaire sur un radiateur, piloté par un AOP."),
    ],
    retenir: ["Saturation = source de courant.", "I = (VG − VGS) / RS.", "P = VDS × ID en linéaire."],
  },
  {
    chapitre: 6, title: "Aire de sécurité et emballement", minutes: 7,
    goal: "Connaître le piège thermique des MOSFET en régime linéaire.",
    blocs: [
      p("En commutation, un MOSFET est sage. En linéaire, il cache un piège : à **faible courant**, son coefficient en température s'**inverse**. Quand une cellule chauffe, son seuil Vth baisse, elle conduit davantage… et chauffe encore. Le courant se concentre sur un point qui fond : c'est le **point chaud**, cousin de l'emballement thermique des bipolaires."),
      li(
        "La fiche technique donne l'**aire de sécurité** (SOA) : courbes ID en fonction de VDS pour différentes durées. En continu (DC), elle est bien plus petite que les valeurs « commutation ».",
        "Les MOSFET récents, optimisés pour la commutation, ont souvent une SOA en continu **médiocre**. Pour du linéaire, on choisit des références anciennes ou spécialisées (« linear MOSFET »).",
        "Pour répartir la chaleur, on met plusieurs MOSFET en parallèle, **chacun avec sa propre résistance de source**.",
      ),
      ex("Vérifier la SOA", "Charge électronique : 20 V × 3 A = 60 W", "SOA DC du MOSFET à 20 V : 2 A max", "Il faut deux MOSFET en parallèle avec RS chacun, et un gros radiateur"),
      chk("Pourquoi mettre une résistance de source sur chaque MOSFET en parallèle en linéaire ?", ["Pour répartir le courant entre eux", "Pour augmenter la vitesse", "Pour baisser RDS(on)", "Pour bloquer la diode interne"], 0, "Contre-réaction individuelle, comme les RE des bipolaires."),
      chk("Où lit-on les limites en régime linéaire ?", ["Dans le graphique de l'aire de sécurité (SOA)", "Dans RDS(on)", "Dans Qg", "Dans VGS(th)"], 0, "La courbe DC est celle qui compte."),
      tip("Un MOSFET en linéaire qui grille le fait en millisecondes. Ajoute une limitation de courant et teste d'abord à faible tension."),
    ],
    retenir: ["Linéaire : risque de point chaud.", "SOA en continu.", "RS individuelle en parallèle."],
  },
  {
    chapitre: 6, title: "FET ou bipolaire ?", minutes: 6,
    goal: "Choisir le bon transistor selon l'application.",
    blocs: [
      p("Après deux chapitres de transistors, une question pratique : lequel prendre ? Il n'y a pas de vainqueur, chaque famille a son terrain."),
      sch("fet-cmp-bjt"),
      li(
        "**Commutation de puissance** sous quelques dizaines de volts : MOSFET, sans hésiter (pas de courant de base, RDS(on) minuscule).",
        "**Entrée haute impédance**, capteurs, préamplis : JFET ou MOSFET.",
        "**Précision, appariement, faible tension de décalage, références** : bipolaire (VBE prévisible).",
        "**Gain élevé** par étage : bipolaire (gm plus grand).",
        "**Très hautes tensions** (> 600 V) : IGBT, un hybride MOSFET en entrée et bipolaire en sortie.",
      ),
      chk("Quel transistor pour commander une bande de LED 12 V, 3 A depuis un microcontrôleur ?", ["Un MOSFET N « niveau logique »", "Un JFET", "Un petit 2N3904", "Un PNP seul"], 0, "Commande en tension, pertes minimes."),
      chk("Pour une référence de tension stable, on préfère…", ["Le bipolaire", "Le MOSFET de puissance", "Le JFET", "L'IGBT"], 0, "VBE est connu et reproductible."),
      tip("Dans les amplificateurs opérationnels, on trouve souvent une **entrée JFET ou CMOS** (impédance) suivie d'étages **bipolaires** (gain) : le meilleur des deux mondes. C'est le sujet du niveau 4."),
    ],
    retenir: ["MOSFET : commutation, puissance.", "JFET : entrée, bruit.", "Bipolaire : précision, gain."],
  },
];
