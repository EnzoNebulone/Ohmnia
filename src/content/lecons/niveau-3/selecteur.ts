/** Section 5 · Le sélecteur de source : le FET interrupteur de signal et le FET résistance variable. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const SELECTEUR_3: Lecon[] = [
  {
    ref: "3.5A",
    section: 5,
    title: "Un interrupteur pour le signal",
    minutes: 10,
    goal: "Utiliser un MOSFET comme interrupteur analogique et savoir quelle plage de signal il laisse passer.",
    ecrans: [
      notion("Un canal qui conduit dans les deux sens", [
        "En région ohmique, le canal d'un MOSFET est une simple résistance : il laisse passer le signal **dans les deux sens**, alternances positives comme négatives.",
        "Grille tenue bien au-dessus du signal : interrupteur **fermé**, de résistance **RON**. Grille au plus bas : **ouvert**.",
      ], { schema: "fet-analog" }),
      notion("La condition", [
        "Le MOSFET N ne conduit bien que si **VGS dépasse le seuil avec de la marge**. Or ici, la source suit le signal : plus le signal monte, plus VGS diminue.",
        "Il faut donc une grille plus haute que le signal maximal **plus le seuil plus deux volts environ**, sinon RON grimpe et l'interrupteur s'ouvre de lui-même en haut du signal.",
      ]),
      calcul("Grille à 12 V, seuil de 2 V, et on garde 2 V de marge pour un RON faible. Jusqu'à quelle tension le signal passe-t-il correctement ?", 8, "V",
        "Retire le seuil et la marge à la tension de grille.",
        ["12 − 2 − 2.", "Le signal doit rester sous **8 V**."]),
      notion("La porte de transmission", [
        "Pour couvrir tout l'intervalle entre les rails, on met **un N et un P en parallèle**, grilles commandées en opposition. Le N conduit bien en bas, le P conduit bien en haut.",
        "C'est l'interrupteur analogique des circuits intégrés CMOS (les « 4066 » et leurs descendants).",
      ]),
      qcm("Pourquoi met-on un P en parallèle avec le N ?", ["Pour que l'interrupteur conduise aussi quand le signal est près du +", "Pour doubler le courant", "Pour inverser le signal", "Pour supprimer le seuil"], 0,
        "Le P a besoin d'une source haute par rapport à sa grille : il prend le relais du N en haut de la plage."),
      piege("Le signal qui sort des rails", [
        "Le canal est entouré de jonctions reliées aux rails. Si le signal dépasse le + ou descend sous la masse, ces jonctions conduisent : le signal passe **même interrupteur ouvert**, voire détruit la puce.",
        "Le signal de l'antenne est donc **centré** sur une tension de repos entre les rails, comme au niveau 2.",
      ]),
      bilan(
        "MOSFET en région ohmique = interrupteur analogique de résistance **RON**.",
        "Signal max ≈ **VG − Vth − marge**.",
        "Porte de transmission **N + P** : toute la plage entre les rails.",
      ),
    ],
  },
  {
    ref: "3.5B",
    section: 5,
    title: "Le sélecteur sans clic",
    minutes: 11,
    goal: "Choisir entre antenne et entrée auxiliaire avec deux interrupteurs analogiques, sans pertes ni bruit de commutation.",
    ecrans: [
      radio("Deux sources, une radio", [
        "La radio nomade peut écouter l'**antenne active** ou une **entrée auxiliaire** (un lecteur branché en façade). Deux interrupteurs analogiques, un seul fermé à la fois, choisissent la source.",
        "Une porte NON entre les deux commandes garantit qu'ils ne sont jamais fermés ensemble.",
      ], { schema: "fet-selecteur" }),
      calcul("RON = 120 Ω, entrée de l'étage suivant : 10 kΩ. Quelle part du signal arrive ?", 10000 / 10120, "",
        "Diviseur : 10 k / (10 k + 120).",
        ["10 000 / 10 120.", "≈ **0,988** : à peine plus de 1 % de perte."], { tol: 0.005 }),
      notion("L'injection de charge", [
        "Quand la grille bascule, sa capacité vers le canal pousse une petite **charge** Q dans le signal. Sur un condensateur C en aval, elle fait un saut **ΔV = Q / C**.",
        "Ce saut, amplifié par l'ampli, s'entend comme un **clic** à chaque commutation.",
      ], { formule: "ΔV = Q / C" }),
      calcul("L'interrupteur injecte 6 pC dans un condensateur de liaison de 2,2 nF. Quel saut de tension ?", 6e-12 / 2.2e-9, "V",
        "ΔV = Q / C.",
        ["6 pC / 2,2 nF.", "ΔV ≈ **2,7 mV** d'un coup : après l'ampli, un clic franc dans le haut-parleur."], { tol: 0.03 }),
      exemple("Commuter sans clic", "On ralentit la grille avec une résistance de 100 kΩ et un condensateur de 100 nF.", [
        "τ = 100 kΩ × 100 nF = **10 ms** : la grille monte en quelques dizaines de millisecondes.",
        "La charge injectée est la même, mais elle s'étale sur ce temps : le saut devient une rampe lente, sous les fréquences audibles du haut-parleur.",
        "Le changement de source se fait en **fondu**, comme la sourdine anti-ploc du niveau 2.",
      ]),
      qcm("Que se passe-t-il si les deux interrupteurs sont fermés en même temps ?", ["Les deux sources se court-circuitent l'une sur l'autre à travers 2 RON", "Rien, les signaux s'additionnent proprement", "La radio s'éteint", "Le FET passe en saturation"], 0,
        "Deux sorties de basse impédance reliées : on mélange mal et on charge les deux étages. D'où la porte NON."),
      bilan(
        "Deux interrupteurs analogiques **en opposition** = un sélecteur.",
        "Perte : diviseur **RON / charge**, souvent négligeable.",
        "Injection de charge **ΔV = Q / C** : on ralentit la grille pour commuter sans clic.",
      ),
    ],
  },
  {
    ref: "3.5C",
    section: 5,
    title: "Échantillonner et garder",
    minutes: 9,
    goal: "Mémoriser une tension sur un condensateur avec un interrupteur à FET, et calculer sa dérive.",
    ecrans: [
      notion("Le principe", [
        "Interrupteur fermé : le condensateur suit le signal. Interrupteur ouvert : il **garde** la dernière valeur. Un suiveur à entrée FET lit cette tension sans la décharger.",
        "C'est un **échantillonneur-bloqueur**. La radio nomade s'en sert pour figer l'indicateur de force du signal pendant qu'on lit la station.",
      ], { schema: "fet-echantillon" }),
      calcul("Une fuite totale de 2 nA décharge un condensateur de 10 nF. À quelle vitesse la tension dérive-t-elle ?", 2e-9 / 10e-9, "V/s",
        "dV/dt = I / C.",
        ["2 nA / 10 nF.", "**0,2 V/s** : trop pour tenir plusieurs secondes."]),
      calcul("Même fuite, condensateur de 1 µF. Dérive ?", 2e-9 / 1e-6, "V/s",
        "Même formule.",
        ["2 nA / 1 µF.", "**2 mV/s**."]),
      notion("Le compromis", [
        "Un gros condensateur dérive moins, mais il se charge plus lentement à travers RON : la constante de temps vaut **RON × C**.",
        "Il faut aussi une entrée de suiveur à FET : un suiveur bipolaire prendrait son courant de base sur le condensateur.",
      ]),
      calcul("RON = 150 Ω et C = 1 µF. Constante de temps de charge ?", 150e-6, "s",
        "τ = RON × C.",
        ["150 × 1 µF.", "τ = **150 µs** : il faut fermer l'interrupteur au moins 5τ, soit 0,75 ms."]),
      qcm("On remplace le suiveur à JFET par un suiveur à bipolaire qui prend 1 µA de base. La dérive sur 1 µF devient…", ["1 V/s", "2 mV/s", "0", "1 mV/s"], 0,
        "1 µA / 1 µF = 1 V/s : la base du bipolaire vide le condensateur."),
      bilan(
        "Fermé : C suit. Ouvert : C **garde**.",
        "Dérive **I / C** ; charge en **RON × C**.",
        "Lecture par une entrée **à FET**.",
      ),
    ],
  },
  {
    ref: "3.5D",
    section: 5,
    title: "Le FET résistance variable : la CAG",
    minutes: 11,
    goal: "Utiliser un JFET en région ohmique comme résistance commandée en tension pour régler automatiquement le niveau du signal.",
    ecrans: [
      radio("Les stations trop fortes", [
        "Près d'un émetteur, le préampli d'antenne sature : le son craque. Loin, il est trop faible. Il faut une **commande automatique de gain** (CAG) qui atténue d'elle-même les stations fortes.",
      ]),
      notion("Une résistance réglée par la grille", [
        "À tout petit VDS (moins de 100 mV), un JFET est en région ohmique : son canal est une résistance. Elle vaut **RDS0** à VGS = 0, et grandit quand la grille approche VP.",
        "Avec IDSS = 5 mA et VP = −1,5 V : **RDS0 = |VP| / (2 IDSS) = 150 Ω**.",
      ], { schema: "fet-vcr", formule: "RDS ≈ RDS0 / (1 − VGS / VP)" }),
      calcul("Même JFET, VGS = −0,75 V. Combien vaut RDS ?", 150 / 0.5, "Ω",
        "1 − (−0,75) / (−1,5) = 0,5.",
        ["RDS = 150 / 0,5.", "RDS = **300 Ω**."]),
      calcul("Ce JFET forme un atténuateur avec une résistance série de 10 kΩ. Quelle part du signal reste ?", 300 / 10300, "",
        "Diviseur : RDS / (R + RDS).",
        ["300 / 10 300.", "≈ **0,029**, soit environ 3 %."], { tol: 0.03 }),
      labo("La CAG", "fet-vcr", "Règle la grille pour atténuer le signal d'une station forte, puis compare la distorsion avec et sans la linéarisation.", { but: "attenue", texte: ["Ramène le signal à un dixième (entre 9 et 11 %), avec la linéarisation en service."] }),
      piege("La résistance qui n'est pas droite", [
        "Dès que le signal sur le canal dépasse quelques dizaines de millivolts, RDS change avec le signal lui-même : l'atténuateur **déforme**.",
        "Remède classique : renvoyer **la moitié de VDS** sur la grille, par deux résistances égales (470 kΩ). La non-linéarité se compense en grande partie.",
      ]),
      qcm("Dans la CAG, une station forte doit…", ["Rapprocher VGS de 0 pour que le JFET conduise davantage et atténue", "Rapprocher VGS de VP", "Couper l'alimentation du préampli", "Augmenter RD"], 0,
        "Le JFET est en dérivation : plus il conduit, plus il absorbe de signal."),
      bilan(
        "À petit VDS, le JFET est une résistance **RDS0 / (1 − VGS/VP)**.",
        "En dérivation derrière une résistance, il forme un **atténuateur commandé en tension**.",
        "Linéarisation : **la moitié de VDS sur la grille**.",
      ),
    ],
  },
];
