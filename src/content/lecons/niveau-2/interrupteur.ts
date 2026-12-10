/** Section 2 · L'interrupteur : la sourdine et le relais anti-ploc du haut-parleur. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const INTERRUPTEUR_2: Lecon[] = [
  {
    ref: "2.2A",
    section: 2,
    title: "Saturer franchement",
    minutes: 11,
    goal: "Dimensionner la résistance de base d'un transistor qui commute une charge, avec une marge qui couvre tous les β.",
    ecrans: [
      radio("Le module de la sourdine", [
        "L'ampli du club aura un bouton **sourdine** et un **relais** qui ne branche le haut-parleur qu'une fois l'ampli stabilisé. Leur bobine se commande en tout ou rien.",
        "La commande vient d'une petite carte logique en **5 V**, qui ne sait fournir que quelques milliampères. La bobine du relais, elle, en demande des dizaines. Un transistor fait le lien.",
      ]),
      notion("La méthode en trois temps", [
        "1. Le **courant de charge** : IC = Valim / Rcharge (le transistor saturé ne garde que 0,1 V, on le néglige).",
        "2. Le **courant de base** : au minimum IC / βmin. On prend **beaucoup plus**, environ **IC / 10**, pour saturer franchement quel que soit le transistor.",
        "3. La **résistance de base** : RB = (Vcommande − 0,65) / IB.",
      ], { schema: "bjt-inter" }),
      calcul("La bobine du relais fait 400 Ω sous 12 V. Quel courant demande-t-elle ?", 0.03, "A",
        "Loi d'Ohm sur la bobine.",
        ["IC = 12 / 400.", "IC = **30 mA**."]),
      calcul("Avec IB = IC / 10 et une commande de 5 V, quelle résistance de base faut-il ?", 1450, "Ω",
        "IB = 3 mA ; la jonction prend 0,65 V.",
        ["IB = 30 mA / 10 = 3 mA.", "RB = (5 − 0,65) / 0,003 ≈ **1,45 kΩ** : on monte une 1,5 kΩ."], { tol: 0.03 }),
      labo("Commuter le relais", "bjt-inter", "Choisis la résistance de base pour que le transistor sature franchement, sans gaspiller le courant de la carte logique.", { but: "sature", texte: ["Le transistor a un β inconnu entre 110 et 450. Vise un VCE sous 0,2 V même dans le pire cas, avec moins de 5 mA pris à la commande."] }),
      qcm("Pourquoi saturer franchement plutôt que viser juste IB = IC / β ?", ["Pour que tout transistor du sachet sature, et qu'il chauffe peu", "Pour amplifier le signal de commande", "Pour que le relais colle plus vite", "Parce que β vaut toujours 10"], 0,
        "En régime actif, VCE reste grand et le transistor chauffe. La marge sur IB couvre les transistors au β le plus faible."),
      piege("La résistance de base oubliée", [
        "Sans RB, la sortie 5 V voit directement une jonction : le courant n'est limité que par la sortie elle-même. Soit la sortie de la carte lâche, soit la jonction claque.",
        "Le symptôme typique : un relais qui colle une fois, puis plus jamais, et une carte logique qui chauffe.",
      ]),
      bilan(
        "IC = Valim / Rcharge, puis **IB ≈ IC / 10**, puis **RB = (Vcommande − 0,65) / IB**.",
        "Saturé, le transistor ne dissipe presque rien.",
        "Pas de base sans résistance.",
      ),
    ],
  },
  {
    ref: "2.2B",
    section: 2,
    title: "Les charges qui se rebiffent",
    minutes: 10,
    goal: "Protéger le transistor contre la surtension d'une bobine et l'appel de courant d'une lampe.",
    ecrans: [
      notion("La bobine refuse de s'arrêter", [
        "Une bobine s'oppose aux variations de son courant. Quand le transistor coupe, le courant de la bobine veut continuer : la tension au collecteur **grimpe** jusqu'à trouver un chemin.",
        "Ce chemin, c'est souvent le transistor lui-même, qui claque. La parade : une **diode de roue libre** en parallèle sur la bobine, cathode côté +. Le courant y tourne et s'éteint doucement.",
      ], { schema: "bjt-relais" }),
      calcul("Une bobine de 0,5 H porte 30 mA. Si le courant s'annulait en 1 µs, quelle tension apparaîtrait (U = L × ΔI / Δt) ?", 15000, "V",
        "Remplace dans U = L × ΔI / Δt.",
        ["U = 0,5 × 0,03 / 0,000001.", "U = **15 000 V** en théorie. En pratique, le transistor claque bien avant."], { tol: 0.02 }),
      qcm("Comment place-t-on la diode de roue libre ?", ["En série avec la bobine", "En parallèle sur la bobine, cathode côté +", "En parallèle sur la bobine, anode côté +", "Entre base et émetteur"], 1,
        "Polarisée en inverse au repos, elle ne conduit qu'au moment de la coupure, pour laisser le courant de la bobine tourner."),
      notion("La lampe à froid et la LED de puissance", [
        "Un filament **froid** a une résistance bien plus faible qu'à chaud : à l'allumage, une petite lampe tire jusqu'à **dix fois** son courant nominal. Le transistor doit le supporter.",
        "Une LED de puissance, elle, ne limite pas son courant : on garde la **résistance série** (ou une source de courant, section 4) même quand un transistor la commande.",
      ]),
      exemple("La retombée du relais", "Avec la diode, le relais met plus longtemps à lâcher. Pourquoi, et que faire si c'est gênant ?", [
        "La diode laisse le courant de la bobine décroître lentement, sous 0,7 V seulement : le champ magnétique s'éteint en douceur, le contact retombe avec retard.",
        "Pour accélérer, on ajoute une **zener** en série avec la diode : la tension de coupure monte à VZ + 0,7 V et le courant s'éteint plus vite.",
        "On choisit VZ pour que Valim + VZ + 0,7 reste sous la tension maximale du transistor.",
      ]),
      qcm("Le relais de 12 V est commuté par un transistor qui tient 45 V. Quelle zener maximale peut-on mettre en série avec la diode de roue libre ?", ["Environ 5 V", "Environ 30 V", "Environ 33 V", "Environ 45 V"], 1,
        "12 + VZ + 0,7 doit rester sous 45 V : VZ ≤ 32 V environ. Une zener de 30 V convient, avec un peu de marge."),
      bilan(
        "Toute bobine commutée a sa **diode de roue libre**, cathode au +.",
        "Une zener en série accélère la retombée, dans la limite de la tension du transistor.",
        "Lampe froide : jusqu'à 10 fois le courant nominal à l'allumage.",
      ),
    ],
  },
  {
    ref: "2.2C",
    section: 2,
    title: "Commuter le côté +",
    minutes: 10,
    goal: "Commander une charge reliée à la masse avec un PNP, et piloter ce PNP depuis une commande basse tension.",
    ecrans: [
      notion("Le PNP, émetteur au +", [
        "Parfois la charge doit rester reliée à la masse : on coupe alors son **+**. Le transistor se place entre l'alimentation et la charge : c'est un **PNP**, émetteur au +.",
        "Pour le saturer, on **tire sa base vers le bas** : un courant sort de la base. Pour le bloquer, on ramène la base au niveau de l'émetteur.",
      ], { schema: "bjt-pnp-haut" }),
      notion("Quand la commande est trop basse", [
        "La base d'un PNP alimenté en 12 V doit remonter **jusqu'à 12 V** pour le bloquer. Une sortie 5 V n'y arrive jamais : le PNP resterait toujours passant.",
        "On intercale un **petit NPN** : la sortie 5 V le commande, et c'est lui qui tire la base du PNP vers la masse.",
        "Une résistance entre base et émetteur du PNP le **bloque franchement** quand le NPN lâche.",
      ]),
      calcul("Le PNP doit fournir 200 mA à la charge. On vise IB = IC / 10. Quelle résistance mettre entre sa base et le collecteur du NPN, sur 12 V ?", 560, "Ω",
        "Entre +12 V et la masse : la jonction du PNP (0,7 V) et le NPN saturé (0,1 V).",
        ["IB = 200 / 10 = 20 mA.", "R = (12 − 0,7 − 0,1) / 0,02 = **560 Ω**."], { tol: 0.03 }),
      qcm("À quoi sert la résistance entre base et émetteur du PNP ?", ["À augmenter son gain", "À le bloquer franchement quand plus rien ne tire sa base", "À limiter le courant de charge", "À protéger la LED de la charge"], 1,
        "Sans elle, la base flotte et des fuites peuvent garder le PNP à moitié passant."),
      piege("Le PNP qui ne s'éteint jamais", [
        "Symptôme : la charge reste allumée, plus ou moins fort, même commande à 0. Cause classique : la base du PNP est commandée directement par une sortie 5 V alors que l'émetteur est à 12 V.",
        "La sortie à 5 V tire toujours la base 7 V sous l'émetteur : pour le PNP, c'est un ordre de conduire permanent.",
      ]),
      qcm("Pour couper l'alimentation d'un module relié à la masse, depuis une sortie 3,3 V, on monte…", ["Un NPN seul côté masse", "Un PNP côté +, piloté par un NPN", "Un PNP côté +, base reliée à la sortie 3,3 V", "Une diode en série"], 1,
        "Côté + il faut un PNP, et pour le bloquer depuis 3,3 V, un NPN intermédiaire."),
      bilan(
        "Côté + : un **PNP** émetteur au +, saturé en tirant sa base vers le bas.",
        "Une commande plus basse que l'alimentation passe par un **NPN intermédiaire**.",
        "Une résistance base-émetteur garde le PNP bloqué au repos.",
      ),
    ],
  },
  {
    ref: "2.2D",
    section: 2,
    title: "Projet : le relais anti-ploc",
    minutes: 12,
    goal: "Concevoir le retard qui ne branche le haut-parleur qu'une seconde après la mise sous tension, et le débranche aussitôt à l'arrêt.",
    ecrans: [
      radio("Le « ploc » de la mise en marche", [
        "À la mise sous tension, le condensateur de sortie de l'ampli se charge d'un coup : le haut-parleur fait **« ploc »**. C'est désagréable et, à force, mauvais pour la membrane.",
        "Le remède du club : un **relais** en série avec le haut-parleur, qui ne colle qu'environ **une seconde** après la mise en marche, quand tout est stabilisé.",
      ]),
      notion("Le circuit de retard", [
        "Un condensateur C se charge à travers R depuis le 12 V. Sa tension monte lentement, avec la constante de temps τ = R × C.",
        "Entre le condensateur et la base, une **zener** : tant que la tension de C n'a pas dépassé VZ + 0,65 V, aucun courant de base ne passe. Le seuil est **net**.",
        "Le transistor sature alors et colle le relais. Une **diode** décharge C dès qu'on coupe : le retard est prêt pour la prochaine fois.",
      ], { schema: "bjt-antiploc" }),
      exemple("Le temps de retard", "Le condensateur part de 0 et tend vers 12 V. Le transistor démarre au seuil Us = VZ + 0,65.", [
        "La tension de C suit u(t) = 12 × (1 − e^(−t/τ)).",
        "Elle atteint Us à l'instant **t = τ × ln(12 / (12 − Us))**.",
        "Avec une zener de 5,6 V : Us = 6,25 V, et ln(12 / 5,75) ≈ 0,74. Le retard vaut environ **0,74 τ**.",
      ]),
      calcul("R = 33 kΩ et C = 47 µF. Quel est le retard, avec le seuil à 6,25 V ?", 33000 * 47e-6 * Math.log(12 / 5.75), "s",
        "Calcule τ = R × C, puis multiplie par ln(12 / 5,75).",
        ["τ = 33 000 × 0,000047 ≈ 1,55 s.", "t = 1,55 × 0,736 ≈ **1,14 s**."], { tol: 0.04 }),
      qcm("Pourquoi une zener en série avec la base plutôt que la base reliée directement au condensateur ?", ["Pour que le relais colle franchement à un seuil net, et non peu à peu", "Pour protéger le relais", "Pour accélérer la charge de C", "Pour inverser la commande"], 0,
        "Sans zener, le transistor conduirait dès 0,65 V et passerait lentement par le régime actif : le relais vibrerait."),
      qcm("À l'arrêt, que se passe-t-il sans la diode de décharge ?", ["Rien, le circuit est déjà prêt", "C reste chargé : un arrêt-marche rapide recolle le relais aussitôt, avec un « ploc »", "La zener claque", "Le relais ne colle plus jamais"], 1,
        "La diode vide C dans l'alimentation qui retombe : le retard repart de zéro à chaque mise en marche."),
      bilan(
        "Retard = **τ × ln(12 / (12 − Us))**, avec Us = VZ + 0,65.",
        "33 kΩ et 47 µF avec une zener de 5,6 V : environ **1,1 s**.",
        "La zener donne un seuil net ; la diode remet le retard à zéro à l'arrêt.",
        "Avec la diode de roue libre de la bobine, le module sourdine et anti-ploc est complet.",
      ),
    ],
  },
];
