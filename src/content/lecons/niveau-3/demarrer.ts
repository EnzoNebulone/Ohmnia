/** Section 1 · Démarrer : la radio part sur batterie, et le transistor commandé en tension. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const DEMARRER_3: Lecon[] = [
  {
    ref: "3.1A",
    section: 1,
    title: "La radio part en balade",
    minutes: 9,
    goal: "Voir le plan de la radio nomade et comprendre pourquoi, sur batterie, chaque milliampère de commande compte.",
    ecrans: [
      radio("Le projet du niveau", [
        "Ta radio capte et ton ampli la fait sonner, mais tout est branché au secteur. Au niveau 3, tu la rends **nomade** : une batterie de **12 V** (dix éléments NiMH de 2 000 mAh) et des modules qui économisent chaque milliampère.",
        "Antenne active, voyant de station, sélecteur de source, éclairage du cadran, interrupteur général, bouton marche/veille, accord motorisé et chargeur : **chaque module repose sur un transistor à effet de champ**, le FET.",
      ], { schema: "nomade-plan" }),
      notion("Ce qui coûte sur une batterie", [
        "Au niveau 2, un transistor bipolaire commandait le relais ou la sourdine. Pour le saturer, il fallait lui donner un courant de base d'environ **IC / 10**, **en permanence**.",
        "Sur le secteur, personne ne compte ces milliampères. Sur une batterie, ils se paient en heures d'écoute.",
        "Le FET se commande par une **tension** : une fois sa grille chargée, il ne demande **plus aucun courant**.",
      ]),
      calcul("La radio et l'ampli consomment 80 mA en moyenne. Combien d'heures tient la batterie de 2 000 mAh ?", 25, "h",
        "Autonomie = capacité / courant.",
        ["2 000 mAh / 80 mA.", "Autonomie ≈ **25 h**."]),
      calcul("L'éclairage du cadran (150 mA) est commandé par un bipolaire à IB = IC / 10, pris sur la batterie en plus des 80 mA. Combien d'heures reste-t-il ? (sans compter l'éclairage lui-même)", 2000 / 95, "h",
        "Le courant de base s'ajoute : 80 + 15 mA.",
        ["IB = 150 / 10 = 15 mA.", "2 000 / 95 ≈ **21 h** : quatre heures perdues pour la seule commande."], { tol: 0.03 }),
      qcm("Pourquoi le FET convient-il mieux pour commander un module sur batterie ?", ["Il supporte plus de tension", "Sa grille ne consomme pas de courant continu", "Il est toujours moins cher", "Il ne chauffe jamais"], 1,
        "Une fois la grille chargée, la commande ne coûte plus rien : seul le module consomme."),
      notion("Ce que tu vas construire", [
        "Section 2 et 4 : une **antenne active** qui ne charge pas le fouet. Section 3 : un **voyant de station** au courant fixe. Section 5 : un **sélecteur** entre antenne et entrée auxiliaire.",
        "Sections 6 à 9 : l'**éclairage du cadran**, l'**interrupteur général** protégé contre la pile à l'envers, le **bouton marche/veille** et l'**accord motorisé**.",
        "Section 10 : le **chargeur** à courant constant, et le contrôle final de la radio nomade.",
      ]),
      bilan(
        "La radio nomade tourne sur une batterie de **12 V, 2 000 mAh**.",
        "Autonomie = **capacité / courant** : chaque mA de commande compte.",
        "Le FET se commande en **tension** : sa grille ne consomme rien en continu.",
      ),
    ],
  },
  {
    ref: "3.1B",
    section: 1,
    title: "Une vanne commandée en tension",
    minutes: 10,
    goal: "Comprendre le MOSFET à canal N : grille, drain, source, seuil, et pourquoi sa grille ne consomme rien.",
    ecrans: [
      notion("Trois électrodes", [
        "La **grille** (G) commande. Le courant principal passe du **drain** (D) vers la **source** (S) dans un **canal**.",
        "Dans un MOSFET, la grille est séparée du canal par une couche d'oxyde isolante, plus fine qu'un millième de cheveu. Aucun courant continu ne la traverse.",
        "Tout se joue sur la tension **VGS**, mesurée entre la grille et **la source** (pas la masse).",
      ], { schema: "fet-familles", formule: "IG ≈ 0 · ID = IS" }),
      notion("Le seuil", [
        "Le MOSFET courant est à **enrichissement** : à VGS = 0, il n'y a pas de canal, il est **bloqué**.",
        "Au-delà d'une tension de **seuil** VGS(th), de 1 à 3 V selon le modèle, la grille attire assez de porteurs pour créer le canal, et le courant monte vite.",
        "Le 2N7000, petit MOSFET de l'établi, a un seuil vers **2 V**.",
      ], { schema: "fet-courbe" }),
      labo("Ouvre la vanne", "fet-loi", "Monte VGS doucement : repère le seuil, puis la tension où le MOSFET est grand ouvert et ne laisse presque plus de tension entre drain et source.", { but: "ouvert", texte: ["Ouvre le MOSFET jusqu'à ce que VDS descende sous 0,3 V."] }),
      piege("La grille qui flotte", [
        "La grille est un petit **condensateur** : elle garde la charge qu'on lui a donnée. Laissée en l'air, elle ramasse n'importe quelle tension parasite, et le MOSFET peut rester à moitié ouvert… et chauffer.",
        "Règle : **une résistance de 100 kΩ entre grille et source** pour le tenir bloqué quand rien ne le commande.",
      ]),
      calcul("La grille d'un 2N7000 se comporte comme 60 pF. Quelle charge faut-il lui apporter pour la monter à 5 V ?", 60e-12 * 5, "C",
        "Q = C × V.",
        ["Q = 60 pF × 5 V.", "Q = **300 pC** : un courant ne circule que pendant la charge."]),
      qcm("On mesure 0,4 µA dans la grille d'un MOSFET au repos. C'est…", ["Normal, il conduit", "Anormal : la grille est probablement abîmée", "Le courant de seuil", "Le courant de drain divisé par β"], 1,
        "Une grille saine fuit de l'ordre du nanoampère, voire moins. Un courant mesurable signale un oxyde percé."),
      bilan(
        "G commande, le courant passe de D vers S.",
        "Tout dépend de **VGS**, compté par rapport à la source.",
        "MOSFET à enrichissement : **bloqué à VGS = 0**, passant au-delà du seuil VGS(th).",
        "Grille = condensateur : **pas de courant continu**, mais une résistance de rappel obligatoire.",
      ),
    ],
  },
  {
    ref: "3.1C",
    section: 1,
    title: "La famille des FET",
    minutes: 9,
    goal: "Distinguer MOSFET et JFET, canal N et canal P, et savoir lequel conduit sans tension de grille.",
    ecrans: [
      notion("Deux questions pour les classer", [
        "**Comment la grille est isolée ?** Par une couche d'oxyde (MOSFET), ou par une jonction PN polarisée en inverse (JFET).",
        "**Quel canal ?** Canal N : le courant va du drain vers la source et la commande est positive. Canal P : tout s'inverse, comme pour le PNP.",
      ], { schema: "fet-familles" }),
      notion("Le JFET conduit déjà au repos", [
        "Un JFET canal N **conduit à VGS = 0** : son canal existe déjà. On le resserre en rendant la grille **négative** par rapport à la source.",
        "À la tension de **pincement** VP (souvent entre −0,5 et −5 V), le canal est fermé. À VGS = 0, il laisse passer son courant maximal, **IDSS**.",
        "On dit que le JFET est à **appauvrissement**, le MOSFET courant à **enrichissement**.",
      ]),
      qcm("Un MOSFET N, grille reliée à la source. Il est…", ["Bloqué", "Passant à IDSS", "En court-circuit", "Polarisé en direct"], 0,
        "Sans tension de grille, pas de canal dans un MOSFET à enrichissement."),
      qcm("Un JFET N, grille reliée à la source. Il est…", ["Passant, il laisse passer IDSS", "Bloqué", "Détruit", "Saturé en tension"], 0,
        "Le canal du JFET existe dès VGS = 0."),
      piege("La grille d'un JFET est une diode", [
        "Entre la grille et le canal d'un JFET N, il y a une jonction PN. Si la grille monte à plus de 0,5 V au-dessus de la source, elle **conduit** comme une diode et l'entrée perd sa grande impédance.",
        "Un JFET N se commande donc toujours avec **VGS entre VP et 0**.",
      ]),
      qcm("Lequel choisir pour l'antenne active, qui ne doit pas charger le fouet et doit conduire sans polarisation compliquée ?", ["Un JFET N", "Un MOSFET P de puissance", "Un relais", "Un NPN de puissance"], 0,
        "Le JFET a une entrée à très haute impédance et conduit dès VGS = 0 : la grille peut rester à la masse."),
      qcm("Pour couper le + de la batterie, avec la source reliée au +, on prend…", ["Un MOSFET P", "Un JFET N", "Un MOSFET N, source au +", "Un JFET P"], 0,
        "Côté +, comme pour le PNP, c'est le canal P qui commute : sa grille tirée vers le bas l'ouvre."),
      bilan(
        "**MOSFET** : grille isolée par oxyde, bloqué à VGS = 0 (enrichissement).",
        "**JFET** : grille = jonction, passant à VGS = 0 (IDSS), bloqué à VP.",
        "Canal P = canal N inversé, comme PNP et NPN.",
      ),
    ],
  },
  {
    ref: "3.1D",
    section: 1,
    title: "Robinet ou résistance : les deux régimes",
    minutes: 11,
    goal: "Lire les régions ohmique et de saturation d'un FET, et utiliser la loi quadratique.",
    ecrans: [
      notion("La loi du FET", [
        "Au-dessus du seuil, quand le drain a assez de marge, le courant ne dépend presque que de la **tension d'excès** VGS − Vth, et il croît comme son **carré**.",
        "K dépend de la taille du transistor : quelques mA/V² pour un petit FET, plusieurs A/V² pour un MOSFET de puissance.",
      ], { formule: "ID = K × (VGS − Vth)²", sous: "en saturation" }),
      calcul("MOSFET : Vth = 1,8 V, K = 0,15 A/V², VGS = 3,3 V, en saturation. Courant de drain ?", 0.15 * 1.5 * 1.5, "A",
        "La tension d'excès vaut 3,3 − 1,8.",
        ["VGS − Vth = 1,5 V.", "ID = 0,15 × 1,5² = **0,34 A**."], { tol: 0.03 }),
      notion("Deux régions", [
        "**Saturation** : VDS > VGS − Vth. Le canal est pincé côté drain, ID ne dépend presque plus de VDS. Le FET est une **source de courant** commandée par la grille : c'est le régime des amplis et des sources de courant.",
        "**Ohmique** : VDS petit. Le canal se comporte comme une **résistance** RDS, d'autant plus faible que la grille est haute. C'est le régime de l'**interrupteur fermé**.",
      ], { schema: "fet-regions" }),
      piege("Le mot « saturation » change de sens", [
        "Un bipolaire **saturé** est un interrupteur fermé. Un FET **saturé** est une source de courant !",
        "L'équivalent du bipolaire saturé, pour un FET, est la **région ohmique**. Garde ce piège en tête en lisant une fiche technique.",
      ]),
      calcul("En région ohmique, à petit VDS, RDS ≈ 1 / (2K × (VGS − Vth)). Avec K = 0,15 A/V² et VGS − Vth = 1,5 V, combien vaut RDS ?", 1 / (2 * 0.15 * 1.5), "Ω",
        "2 × 0,15 × 1,5 = 0,45.",
        ["RDS ≈ 1 / 0,45.", "RDS ≈ **2,2 Ω**."], { tol: 0.03 }),
      exemple("Interrupteur ou source de courant ?", "MOSFET K = 0,15 A/V², Vth = 1,8 V, VGS = 3,3 V. Une charge de 120 Ω est reliée au 12 V.", [
        "En saturation, il laisserait passer 0,34 A : la charge porterait 0,34 × 120 = 40 V. Impossible sous 12 V.",
        "Le courant est donc limité par la charge : environ 12 / 122 ≈ **98 mA**, et VDS ≈ 98 mA × 2,2 Ω ≈ **0,2 V**.",
        "VDS est bien inférieur à VGS − Vth = 1,5 V : le MOSFET est en **région ohmique**, c'est un interrupteur fermé.",
      ]),
      qcm("Un MOSFET passant avec VDS = 0,1 V et un gros courant travaille…", ["En région ohmique", "En saturation", "Bloqué", "En avalanche"], 0,
        "VDS est petit devant VGS − Vth : le canal se comporte comme une résistance."),
      bilan(
        "En saturation : **ID = K (VGS − Vth)²**, le FET est une source de courant.",
        "En région ohmique : une résistance **RDS** commandée par VGS ; c'est l'interrupteur fermé.",
        "« Saturé » n'a pas le même sens pour un FET et pour un bipolaire.",
      ),
    ],
  },
];
