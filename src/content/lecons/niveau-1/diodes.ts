/** Section 6 · Diodes et alimentation (avec la leçon 6A sur le transformateur), plus la leçon 7C : couper une bobine. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const DIODES: Lecon[] = [
  {
    ref: "6B",
    section: 6,
    title: "La diode, clapet anti-retour",
    minutes: 12,
    goal: "Lire la caractéristique d'une diode, retenir ses chiffres clés, et choisir la bonne famille.",
    ecrans: [
      notion("Un sens interdit", [
        "Une **diode** laisse passer le courant de l'**anode** vers la **cathode** (repérée par un anneau), et le bloque dans l'autre sens. C'est le clapet anti-retour de l'électronique.",
        "C'est notre premier composant **non linéaire** : sa résistance apparente change énormément selon le sens et la tension.",
      ], { schema: "diode-carac" }),
      notion("La caractéristique", [
        "En **direct**, presque rien ne passe jusqu'à environ **0,5 V** pour une diode au silicium ; ensuite le courant grimpe très vite. Dans la plage d'usage courante (quelques mA à quelques centaines de mA), elle a **0,6 à 0,8 V** à ses bornes.",
        "En **inverse**, seul un minuscule courant de fuite passe… jusqu'à la tension de **claquage**, où la diode conduit brutalement (souvent en se détruisant, sauf pour les zeners, faites pour ça).",
        "Modèle d'atelier : une diode passante est une **chute fixe de 0,6–0,7 V** ; une diode bloquée est un **circuit ouvert**.",
      ]),
      labo("Trouve 10 mA", "diode", "Diode en direct avec une résistance en série : règle l'alimentation et R pour faire passer **10 mA**. Regarde la tension de la diode.", { but: "10mA" }),
      calcul("Pile de 9 V, résistance de 1,5 kΩ, diode silicium en direct. Courant, environ ?", (9 - 0.65) / 1500, "A",
        "La diode prend environ 0,65 V ; la résistance a le reste.",
        ["U(R) ≈ 9 − 0,65 = 8,35 V.", "I ≈ 8,35 / 1 500 ≈ **5,6 mA**."], { tol: 0.04 }),
      piege("Ce que la diode n'a pas", [
        "Une diode n'a **pas de résistance** fixe : U/I change tout le long de la courbe. Ne lui applique pas la loi d'Ohm.",
        "Elle n'a pas non plus d'équivalent de Thévenin unique : tout dépend du point de fonctionnement. On raisonne avec la chute de 0,6–0,7 V, ou avec sa **résistance dynamique** autour d'un point (leçon sur la zener).",
      ]),
      notion("Les familles", [
        "**Signal** (1N4148) : rapide, petits courants (≤ 200 mA), faible capacité.",
        "**Redressement** (1N4001 à 1N4007) : 1 A, de 50 à 1 000 V en inverse, lente. **Schottky** (1N5817, BAT85) : chute plus faible (0,2–0,4 V) et très rapide, mais plus de fuite.",
        "**Germanium** (OA90, 1N34A) : seuil vers 0,2–0,3 V, la vieille diode des postes à galène. **Zener** : faite pour travailler en inverse. **LED** : émet de la lumière, chute de 1,8 à 3,4 V selon la couleur.",
      ]),
      qcm("Ton alimentation secteur redresse 9 V efficaces sous 0,3 A. Quelle diode ?", ["1N4148", "1N4002", "Une LED", "Une zener 9,1 V"], 1,
        "Diode de redressement 1 A, 100 V : large marge en courant et en tension inverse."),
      qcm("Pourquoi les postes à diode utilisent-ils une diode au germanium ou Schottky plutôt qu'au silicium ?", [
        "Elle est plus solide",
        "Son seuil plus bas laisse passer les signaux très faibles de l'antenne",
        "Elle est moins chère",
        "Elle émet de la lumière",
      ], 1, "Avec quelques dizaines de millivolts d'antenne, une diode silicium (seuil 0,5 V) resterait bloquée."),
      bilan(
        "Anode → cathode (anneau) : sens passant. Sens inverse : bloqué jusqu'au claquage.",
        "Silicium passant : **0,6–0,7 V**. Modèle : chute fixe ou circuit ouvert.",
        "Ni résistance ni Thévenin unique.",
        "Familles : signal, redressement, **Schottky**, germanium, zener, LED.",
      ),
    ],
  },
  {
    ref: "6C",
    section: 6,
    title: "Redresser et lisser",
    minutes: 14,
    goal: "Transformer l'alternatif en continu : simple alternance, pont de diodes, condensateur réservoir et calcul de l'ondulation.",
    ecrans: [
      notion("Le simple alternance", [
        "Une diode en série avec la charge ne laisse passer que les **alternances positives**. La sortie ne va jamais en négatif, mais elle retombe à zéro la moitié du temps.",
        "Chaque crête est diminuée de la chute de la diode, environ 0,7 V.",
      ], { schema: "redresseur" }),
      notion("Le pont de diodes", [
        "Quatre diodes en **pont** aiguillent le courant pour que **les deux alternances** sortent dans le même sens. On parle de redressement **double alternance**.",
        "Le courant traverse **deux diodes** à chaque instant : la crête de sortie perd environ **1,4 V**.",
        "Les ponts existent tout faits, en un seul boîtier à quatre pattes (deux « ~ », un « + », un « − »).",
      ], { schema: "pont" }),
      notion("Le condensateur réservoir", [
        "Pour obtenir du continu, on place un gros condensateur en sortie. Il se charge à chaque crête, puis **alimente seul** la charge jusqu'à la crête suivante, en se vidant un peu.",
        "La sortie présente alors une petite **ondulation** en dents de scie. En pratique, on vise une ondulation de quelques pour cent de la tension continue.",
      ], { schema: "lissage" }),
      exemple("Estimer l'ondulation", "Comment trouver l'ondulation crête à crête ΔU pour un courant de charge I ?", [
        "Entre deux recharges, le condensateur fournit seul le courant I. Sa tension baisse à la vitesse I/C (on l'a vu en section 5).",
        "En double alternance sur le secteur 50 Hz, les recharges reviennent toutes les **10 ms** (100 fois par seconde). En simple alternance, toutes les 20 ms.",
        "Si l'ondulation est petite, le condensateur se vide pendant presque toute cette durée : **ΔU ≈ I / (f_recharge × C)**.",
        "Cette estimation est un peu pessimiste, ce qui joue en faveur de la sécurité.",
      ]),
      calcul("Pont redresseur sur le secteur 50 Hz, 60 mA de charge, condensateur de 2 200 µF. Ondulation crête à crête ?", 0.06 / (100 * 2200e-6), "V",
        "ΔU ≈ I / (100 × C) en double alternance.",
        ["ΔU ≈ 0,06 / (100 × 0,0022).", "ΔU ≈ **0,27 V**."], { tol: 0.03 }),
      calcul("Même alimentation, mais en simple alternance. Ondulation ?", 0.06 / (50 * 2200e-6), "V",
        "Les recharges sont deux fois plus espacées.",
        ["ΔU ≈ 0,06 / (50 × 0,0022) ≈ **0,55 V** : le double."], { tol: 0.03 }),
      labo("L'alimentation de la radio", "redresseur", "En **pont**, avec au moins **50 mA** de charge, obtiens un minimum **d'au moins 9,5 V** et une ondulation **d'au plus 0,5 V**.", {
        but: "alim-radio",
        texte: ["Commence par le secondaire : sa crête, moins 1,4 V, doit rester au-dessus de 9,5 V même au creux de l'ondulation."],
      }),
      piege("La tension inverse et le pic à l'allumage", [
        "En simple alternance avec réservoir, la diode bloquée voit jusqu'à **deux fois la crête** en inverse : choisis-la avec de la marge.",
        "À la mise sous tension, le condensateur vide appelle un fort **courant de pointe** : les diodes et le fusible doivent le supporter (d'où les fusibles temporisés).",
      ]),
      radio("Module « Alimentation »", [
        "Le transformateur 230 V → 9 V, un pont de diodes et un réservoir de 2 200 µF : l'alimentation secteur de la radio tient.",
        "Il reste à rendre la tension **stable** quand le secteur ou la consommation bougent : c'est le rôle d'un régulateur (leçons suivantes).",
      ]),
      bilan(
        "Simple alternance : une diode, la moitié du signal. **Pont** : les deux alternances, 2 chutes de diode.",
        "Le **réservoir** se recharge aux crêtes et alimente entre deux.",
        "**ΔU ≈ I / (f·C)**, avec f = 100 Hz en pont sur le 50 Hz, 50 Hz en simple alternance.",
      ),
    ],
  },
  {
    ref: "6D",
    section: 6,
    title: "Ponts, doubleurs et régulateurs",
    minutes: 12,
    goal: "Comparer les montages redresseurs (point milieu, symétrique, multiplicateurs) et comprendre pourquoi on finit presque toujours par un régulateur.",
    ecrans: [
      notion("Le point milieu", [
        "Un transformateur à **point milieu** a un secondaire coupé en deux moitiés égales. Deux diodes suffisent alors pour un redressement double alternance.",
        "Chaque moitié ne travaille qu'une alternance sur deux : à puissance égale, le cuivre du transformateur est moins bien utilisé qu'avec un pont.",
      ]),
      notion("Alimentation symétrique", [
        "Avec le point milieu comme masse et un pont, on obtient **deux tensions** : +U et −U. C'est l'alimentation typique des amplificateurs opérationnels (niveau 4).",
      ]),
      notion("Les multiplicateurs", [
        "Des diodes et des condensateurs bien arrangés **empilent** les crêtes : un **doubleur** donne environ 2 × la crête, un tripleur 3 ×… sans transformateur plus gros.",
        "Le prix à payer : la tension s'effondre dès qu'on tire du courant. On les réserve aux faibles consommations (polarisation, tubes, haute tension d'un détecteur).",
      ]),
      calcul("Un doubleur est alimenté par un secondaire de 6 V efficaces. Tension continue à vide, en négligeant les diodes ?", 2 * 6 * Math.SQRT2, "V",
        "Deux fois la crête.",
        ["Crête : 6 × 1,414 ≈ 8,5 V.", "Doublée : ≈ **17 V**."], { tol: 0.02 }),
      notion("Pourquoi un régulateur", [
        "Une alimentation redressée et lissée **n'est pas stable** : sa tension suit le secteur (±10 %), baisse quand la charge tire plus (résistance du transformateur, ondulation) et garde son ondulation.",
        "Un **régulateur** placé derrière maintient une tension fixe, à condition de recevoir un peu plus que sa sortie : c'est la **chute minimale** (souvent 2 V pour un 78xx, quelques centaines de mV pour un modèle « LDO »).",
        "Les modèles à trois pattes (7805 pour +5 V, 7809 pour +9 V, 7912 pour −12 V…) coûtent quelques centimes et sont protégés contre les courts-circuits et la surchauffe.",
      ]),
      qcm("Pourquoi une alimentation non régulée baisse-t-elle quand on tire plus de courant ?", [
        "À cause de la couleur des fils",
        "Résistance des enroulements, chute des diodes et ondulation plus forte : chaque élément « coûte » de la tension",
        "Parce que le secteur baisse",
        "Elle ne baisse pas",
      ], 1, "C'est l'équivalent de Thévenin de l'alimentation : sa résistance de sortie n'est pas nulle."),
      calcul("Un régulateur 9 V a une chute minimale de 2 V. L'alimentation non régulée a une ondulation de 0,5 V crête à crête. Quel doit être, au moins, le creux de l'ondulation ?", 11, "V",
        "Le régulateur doit tenir même au point le plus bas.",
        ["9 + 2 = **11 V** au creux de l'ondulation, pas en moyenne."]),
      piege("La puissance du régulateur linéaire", [
        "Un régulateur linéaire **brûle** la différence : (Uentrée − Usortie) × I. Avec 15 V en entrée, 5 V en sortie et 0,5 A, il dissipe 5 W : il lui faut un radiateur.",
        "C'est pour ça qu'on garde l'entrée **juste au-dessus** du minimum, ou qu'on passe à un régulateur à découpage.",
      ]),
      bilan(
        "**Point milieu** : 2 diodes ; **symétrique** : +U et −U ; **multiplicateurs** : haute tension, faible courant.",
        "Une alimentation brute dérive avec le secteur et la charge : on ajoute un **régulateur**.",
        "Respecte la **chute minimale** au creux de l'ondulation ; le linéaire dissipe **(Ue − Us) × I**.",
      ),
    ],
  },
  {
    ref: "6E",
    section: 6,
    title: "La zener et la résistance dynamique",
    minutes: 13,
    goal: "Faire une tension de référence avec une zener, et utiliser la pente d'une caractéristique (résistance dynamique) pour prévoir sa stabilité.",
    ecrans: [
      notion("La diode qui travaille à l'envers", [
        "Une **zener** est conçue pour claquer en inverse à une tension précise, **Uz**, sans s'abîmer. Au-delà, sa tension ne bouge presque plus, quel que soit le courant.",
        "Montée en inverse avec une résistance série, elle fait une **référence de tension** simple : la résistance absorbe la différence, la zener garde Uz.",
      ], { schema: "zener" }),
      calcul("La pile de la radio (9 V) alimente une zener de 5,6 V à travers 330 Ω, sans charge. Courant dans la zener ?", (9 - 5.6) / 330, "A",
        "La résistance voit la pile moins Uz.",
        ["U(R) = 9 − 5,6 = 3,4 V.", "I = 3,4 / 330 ≈ **10,3 mA**."], { tol: 0.03 }),
      notion("La résistance dynamique", [
        "Sur une caractéristique courbe, on peut regarder la **pente** autour du point de fonctionnement : **rd = ΔU / ΔI**. C'est la **résistance dynamique** (ou petit signal).",
        "Elle ne vaut que pour de **petites variations** autour du point choisi. Pour une zener, rd vaut typiquement quelques ohms à quelques dizaines d'ohms.",
        "Pour une diode ordinaire, rd ≈ **26 mV / I** à température ambiante : 26 Ω à 1 mA, 2,6 Ω à 10 mA.",
      ], { formule: "rd = ΔU / ΔI" }),
      notion("Le régulateur zener vu comme un diviseur", [
        "Pour les variations, la zener se comporte comme une petite résistance rd. Avec la résistance série R, cela forme un **pont diviseur** pour les variations de l'entrée.",
        "Une variation ΔUe à l'entrée devient **ΔUs ≈ ΔUe × rd / (R + rd)** en sortie.",
        "Plus R est grande devant rd, mieux la sortie est stable… mais moins il reste de courant pour la charge et la zener quand la pile est basse.",
      ]),
      calcul("Pile de 7 V (usée) à 9,6 V (neuve), zener 5,6 V. On veut au plus 20 mA dans la zener pile neuve, sans charge. Quelle résistance série, environ (en négligeant rd) ?", 200, "Ω",
        "Calcule au pire cas : la pile neuve.",
        ["U(R) = 9,6 − 5,6 = 4 V.", "R = 4 / 0,02 = **200 Ω**."], { tol: 0.07 }),
      labo("Dimensionne le régulateur 5,6 V", "zener", "La pile varie de 7 à 9,6 V. Règle R pour que la zener (rd = 12 Ω) reçoive **20 mA** quand la pile est neuve.", { but: "20mA" }),
      calcul("Avec R = 188 Ω et rd = 12 Ω, la pile passe de 7 à 9,6 V. De combien bouge la sortie ?", 2.6 * 12 / 200, "V",
        "Le diviseur des variations : rd / (R + rd).",
        ["ΔUe = 2,6 V.", "ΔUs ≈ 2,6 × 12 / 200 ≈ **0,16 V**, contre 2,6 V sans régulateur."], { tol: 0.03 }),
      piege("La zener se vide quand on tire trop", [
        "La charge prend son courant **dans** le même R. Pile usée (7 V), R = 188 Ω : il n'arrive que (7 − 5,6) / 188 ≈ 7,4 mA. Si le préampli en demande 10, la zener se **bloque** et la tension s'effondre.",
        "Règle : vérifier les deux pires cas, **pile basse + charge maximale** (la zener doit garder quelques mA) et **pile haute + charge nulle** (elle ne doit pas chauffer).",
      ]),
      bilan(
        "Zener en **inverse** + résistance série = **référence** Uz.",
        "**rd = ΔU/ΔI** : la pente autour du point de fonctionnement ; diode : rd ≈ 26 mV / I.",
        "Variations : **ΔUs ≈ ΔUe × rd / (R + rd)**.",
        "Vérifier pile basse + charge max, et pile haute + charge nulle.",
      ),
    ],
  },
  {
    ref: "6F",
    section: 6,
    title: "La diode au service du signal",
    minutes: 14,
    goal: "Utiliser des diodes pour combiner deux alimentations, écrêter, limiter, restaurer le continu et détecter l'enveloppe d'un signal.",
    ecrans: [
      notion("Pile ou secteur, sans inverseur", [
        "Ta radio a deux entrées d'alimentation : l'adaptateur secteur (10 V) et la pile (9 V). Relie chacune par une diode au même rail : la **plus haute** alimente la radio, l'autre diode est bloquée.",
        "Adaptateur débranché : le rail retombe, la diode de la pile conduit, et la radio continue de jouer sans coupure. Aucune source ne débite dans l'autre : la pile ne « recharge » jamais rien.",
        "Chaque diode coûte sa chute : avec des **Schottky** (0,3 V au lieu de 0,7 V), la pile garde plus de marge avant le décrochage.",
      ]),
      calcul("Sur pile, la radio décroche sous 7 V au rail. La pile usée descend à 7,5 V. Avec une diode silicium (0,7 V) puis une Schottky (0,3 V), combien de volts de marge reste-t-il avec la Schottky ?", 7.5 - 0.3 - 7, "V",
        "Rail = pile − chute de la diode ; marge = rail − 7 V.",
        ["Silicium : 7,5 − 0,7 = 6,8 V, la radio a déjà décroché.", "Schottky : 7,5 − 0,3 = 7,2 V, soit **0,2 V** de marge : la Schottky fait gagner des heures d'écoute."], { tol: 0.05 }),
      notion("L'écrêteur", [
        "Une diode reliée à une tension de référence **coupe** tout ce qui dépasse cette référence plus 0,6 V. Le reste du signal passe inchangé (à travers une résistance série).",
        "Deux diodes tête-bêche vers la masse forment un **limiteur** à ±0,6 V : elles protègent une entrée sensible contre les surtensions.",
      ]),
      labo("Compare les écrêteurs", "ecreteur", "Essaie **les quatre** montages sur un triangle de grande amplitude, et compare les sorties.", { but: "tous" }),
      piege("La résistance série n'est pas décorative", [
        "Sans résistance devant elles, les diodes d'un écrêteur court-circuitent la source dès qu'elles conduisent : un courant énorme, une diode qui grille, une source qui souffre.",
        "C'est la résistance série qui encaisse la différence entre le signal et le niveau d'écrêtage. Dimensionne-la avec le **pire** signal possible, pas le signal normal.",
      ]),
      exemple("Protéger l'entrée de l'ampli", "L'entrée de l'ampli de la radio ne doit jamais dépasser ±1 V. Le signal peut, par accident, atteindre ±12 V. Que faire ?", [
        "Une résistance série de 1 kΩ limite le courant de défaut : (12 − 0,6) / 1 000 ≈ 11 mA au pire.",
        "Deux diodes 1N4148 tête-bêche entre l'entrée et la masse : elles conduisent au-delà de ±0,6 V environ.",
        "Le signal normal (quelques dizaines de millivolts) passe sans être touché ; les surtensions sont coupées net.",
        "On vérifie que 11 mA reste bien dans les possibilités des diodes : largement.",
      ]),
      notion("Restaurer le continu", [
        "Un signal passé par un condensateur de liaison oscille autour de zéro. Une diode placée après le condensateur **recale** ses creux (ou ses sommets) sur la masse : c'est la **restauration de continu** (ou « clamp »).",
        "C'est aussi la première moitié d'un doubleur de tension.",
      ]),
      notion("Le détecteur d'enveloppe", [
        "Une diode suivie d'un condensateur, avec une résistance en parallèle : le condensateur se charge à chaque crête et se vide doucement entre deux. La sortie suit l'**enveloppe**, le contour des crêtes.",
        "C'est exactement un redresseur avec réservoir… mais pour un signal radio au lieu du secteur. La constante de temps RC doit être longue devant la porteuse et courte devant le son.",
      ]),
      qcm("Ta diode signal a 0,62 V à ses bornes à 20 °C. À 70 °C, au même courant ?", ["0,72 V", "Environ 0,52 V", "0,62 V", "1,2 V"], 1,
        "La tension directe baisse d'environ 2 mV par degré : 50 °C × 2 mV = 0,1 V de moins. On s'en sert comme thermomètre."),
      radio("Module « Détecteur »", [
        "La diode de ta radio est un **détecteur d'enveloppe** : elle garde les alternances d'un côté, le condensateur suit les crêtes, et il reste le son.",
        "Ce module et l'alimentation forment le module de la section 6. Le choix exact de R et C viendra en section 9, quand tu connaîtras la porteuse.",
      ]),
      bilan(
        "**OU à diodes** : la plus haute source alimente ; la radio passe du secteur à la pile sans coupure.",
        "**Écrêteur** et **limiteur** : couper ce qui dépasse ; une référence molle écrête mal.",
        "**Restauration de continu** : recaler un signal sur la masse.",
        "**Détecteur d'enveloppe** : diode + RC, le cœur du récepteur AM.",
      ),
    ],
  },
  {
    ref: "7C",
    section: 7,
    title: "Couper une bobine sans étincelle",
    minutes: 11,
    goal: "Comprendre la surtension à l'ouverture d'une bobine et la neutraliser avec une diode de roue libre, une résistance ou un réseau RC.",
    ecrans: [
      notion("Le courant d'une bobine ne s'arrête pas d'un coup", [
        "Une bobine de relais parcourue par un courant stocke de l'énergie (½LI²). Ouvre le contact : U = L·dI/dt, et un courant qui tombe à zéro en un instant demanderait une tension **infinie**.",
        "En pratique, la tension grimpe à des centaines de volts jusqu'à ce que **quelque chose** conduise : un arc dans le contact, ou le claquage du transistor qui commandait la bobine.",
      ], { schema: "roue-libre" }),
      labo("Protège l'interrupteur", "roue-libre", "Ouvre l'interrupteur sans protection pour voir le pic, puis protège-le avec une **diode de roue libre**.", { but: "protege" }),
      notion("La diode de roue libre", [
        "Une diode **en inverse** aux bornes de la bobine ne fait rien en marche normale. À l'ouverture, elle offre au courant un chemin pour continuer à tourner dans la bobine, et l'énergie se dissipe doucement.",
        "La tension ne dépasse plus l'alimentation que de 0,7 V. Le prix : le relais **décolle plus lentement**, car le courant décroît au rythme L/R.",
      ]),
      calcul("Relais 9 V, bobine de 180 Ω. Quel courant initial la diode de roue libre doit-elle accepter ?", 0.05, "A",
        "Au moment de l'ouverture, elle reprend le courant qui circulait dans la bobine.",
        ["I = 9 / 180 = **50 mA** : une 1N4148 suffit."]),
      calcul("Pour décoller plus vite, on met plutôt une résistance aux bornes de la bobine. Le transistor de commande tient 40 V sous 9 V d'alimentation. Quelle résistance au plus, avec 50 mA ?", 620, "Ω",
        "À l'ouverture, les 50 mA traversent la résistance ; le transistor voit l'alimentation plus cette tension.",
        ["Tension permise sur la résistance : 40 − 9 = 31 V.", "R ≤ 31 / 0,05 = **620 Ω**."]),
      notion("En alternatif : le réseau RC", [
        "Sur une bobine alimentée en alternatif (moteur, transformateur), une diode court-circuiterait une alternance sur deux. On place à la place un **réseau RC série** (snubber) aux bornes du contact ou de la bobine.",
        "Le condensateur absorbe le pic, la résistance amortit les oscillations et limite le courant à la fermeture.",
      ]),
      qcm("La diode de roue libre d'un relais se monte :", [
        "En série avec la bobine, dans le sens passant",
        "En parallèle sur la bobine, en inverse par rapport à l'alimentation",
        "En parallèle sur le contact",
        "Entre la bobine et la masse, dans le sens passant",
      ], 1, "Elle ne conduit pas en marche normale ; elle prend le relais du courant à l'ouverture."),
      bilan(
        "Ouvrir une bobine produit une **surtension** (U = L·dI/dt).",
        "**Diode de roue libre** en inverse aux bornes : pic limité, mais décollage plus lent.",
        "Résistance : décollage plus rapide, pic **= I × R** à vérifier.",
        "En alternatif : **réseau RC** (snubber).",
      ),
    ],
  },
];
