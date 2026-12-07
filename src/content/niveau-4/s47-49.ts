import type { Fiche } from "../niveau-1/cours";
import { att, chk, ex, f, li, p, sch, tip } from "../niveau-1/fiches/kit";

/** 4.7 Autres amplificateurs et types d'AOP · 4.8 Montages typiques · 4.9 Compensation en fréquence. */
export const S47: Fiche[] = [
  {
    chapitre: 7, title: "L'amplificateur d'instrumentation", minutes: 8,
    goal: "Mesurer une petite différence au milieu d'une grande tension commune.",
    blocs: [
      p("L'amplificateur de différence (4.3) a deux défauts : ses entrées chargent la source, et son rejet du mode commun dépend de résistances parfaitement appariées. L'**amplificateur d'instrumentation** les corrige avec trois AOP : deux non-inverseurs en entrée, couplés par une seule résistance **RG**, puis un amplificateur de différence de gain 1."),
      li(
        "**Entrées infinies** : elles arrivent sur des entrées + d'AOP.",
        "**Gain réglé par une seule résistance** : G = 1 + 2R / RG.",
        "**Rejet du mode commun** de 100 dB et plus : les résistances sont appariées par laser dans le boîtier (INA128, AD620…).",
      ),
      f("G = 1 + 2R / RG", "R interne au boîtier, RG choisie par l'utilisateur"),
      ex("Balance à jauge de contrainte", "Pont alimenté en 5 V : mode commun 2,5 V", "Signal utile : 2 mV à pleine charge", "Ampli d'instrumentation de gain 1 000 : 2 V en sortie", "Le 2,5 V commun est rejeté à 1 / 100 000"),
      chk("Que règle la résistance RG d'un amplificateur d'instrumentation ?", ["Le gain", "Le mode commun", "La bande passante seule", "L'alimentation"], 0, "G = 1 + 2R / RG."),
    ],
    retenir: ["Trois AOP, entrées infinies.", "Gain par une seule RG.", "Rejet du mode commun excellent."],
  },
  {
    chapitre: 7, title: "La galerie des AOP", minutes: 8,
    goal: "Choisir un AOP selon ce que demande le montage.",
    blocs: [
      p("Il existe des milliers d'AOP, chacun optimisé pour un compromis. Quelques familles reviennent partout."),
      li(
        "**Usage général bipolaire** (µA741, LM358) : bon marché, lents (0,3 à 0,5 V/µs), IB de quelques dizaines de nA.",
        "**Entrée JFET** (TL071, LF356) : IB en pA, 13 V/µs, idéaux pour l'audio et les capteurs à forte impédance.",
        "**CMOS rail à rail** (MCP6002, TLV2372) : basse tension, faible consommation, entrées et sorties jusqu'aux rails.",
        "**Précision** (OP07, OPA277) : Vos de quelques dizaines de µV, très faible dérive.",
        "**Zéro automatique** (« chopper », « auto-zero ») : Vos de quelques µV, sans dérive, mais du bruit à la fréquence d'horloge.",
        "**Rapides** : centaines de MHz, centaines de V/µs, pour la vidéo et les signaux radio.",
      ),
      ex("Trois cahiers des charges", "Sonar 10 V crête à 50 kHz → vitesse de balayage : TL071 (13 V/µs), pas LM358", "Capteur 3,3 V sur pile → rail à rail CMOS", "Thermocouple en continu (40 µV/°C) → zéro automatique"),
      att("La fiche technique est la seule vérité : vérifie toujours la dynamique de sortie, la plage d'entrée, la vitesse de balayage et la tension d'alimentation maximale avant de remplacer un AOP par un autre."),
      chk("Pour amplifier 10 V crête à 50 kHz, quel AOP ?", ["TL071 (13 V/µs)", "LM358 (0,3 V/µs)", "µA741 (0,5 V/µs)", "OP07 (0,3 V/µs)"], 0, "Il faut plus de 3 V/µs."),
      chk("Pour une mesure en continu au µV près, quelle famille ?", ["Zéro automatique", "Rapide vidéo", "Usage général", "Entrée JFET"], 0, "Vos de quelques µV, sans dérive."),
    ],
    retenir: ["Choisir selon vitesse, précision, alimentation.", "JFET : faibles IB.", "Lire la fiche technique."],
  },
  {
    chapitre: 7, title: "Comparateurs et amplis de puissance", minutes: 7,
    goal: "Savoir quand prendre un vrai comparateur ou un étage de puissance.",
    blocs: [
      p("Un **comparateur** (LM393, LM311) ressemble à un AOP mais n'est fait que pour basculer : il commute en quelques centaines de ns sans souffrir de la saturation, et sa sortie est souvent à **collecteur ouvert** : elle ne fait que tirer vers la masse, une résistance de tirage fixe le niveau haut."),
      li(
        "AOP utilisé en comparateur : lent à sortir de saturation (plusieurs µs), niveaux de sortie dépendant des rails.",
        "Vrai comparateur : rapide, sortie compatible logique, mais **instable en contre-réaction** : jamais d'ampli linéaire avec lui.",
        "Hystérésis toujours recommandée (trigger de Schmitt) pour éviter les oscillations au seuil.",
      ),
      p("Pour fournir des ampères, on prend un **AOP de puissance** (OPA548, LM675) ou on ajoute un **étage push-pull** de deux transistors dans la boucle de l'AOP : la contre-réaction efface aussi la distorsion de croisement de l'étage."),
      sch("aop-booster"),
      chk("La sortie à collecteur ouvert d'un comparateur…", ["Ne fait que tirer vers la masse : il faut une résistance de tirage", "Fournit 1 A", "Est rail à rail", "Est toujours à 5 V"], 0, "Le niveau haut vient de la résistance de tirage."),
      chk("Peut-on faire un ampli de gain 10 avec un comparateur LM393 ?", ["Non : il n'est pas stable en contre-réaction", "Oui, sans problème", "Seulement en continu", "Seulement en inverseur"], 0, "Il n'a pas de compensation interne."),
    ],
    retenir: ["Comparateur : rapide, collecteur ouvert.", "Jamais en contre-réaction.", "Puissance : AOP de puissance ou push-pull dans la boucle."],
  },
];

export const S48: Fiche[] = [
  {
    chapitre: 8, title: "L'alimentation stabilisée", minutes: 9,
    goal: "Construire une alimentation réglable à partir d'une référence et d'un AOP.",
    blocs: [
      p("Une alimentation stabilisée est un **non-inverseur** dont l'entrée est une référence fixe, avec un **transistor ballast** dans la boucle pour fournir le courant. La sortie vaut la référence multipliée par le gain, quelle que soit la tension d'entrée ou la charge."),
      sch("aop-alim"),
      f("Vs = VZ × (1 + R2 / R1)", "la contre-réaction part de l'émetteur, après le ballast"),
      li(
        "**Référence** : zener alimentée par une résistance, ou mieux une référence de précision (TL431, REF02).",
        "**Ballast** : NPN ou MOSFET ; il dissipe (Ve − Vs) × I : radiateur obligatoire au-delà de 1 W.",
        "**Marge** : l'AOP doit monter à Vs + 0,7 V : en alimentation unique, il faut Ve ≥ Vs + 0,7 + 1,5 V pour un LM358.",
        "**Protection** : une limitation de courant (une petite résistance et un transistor qui pince la base) protège contre les courts-circuits.",
      ),
      ex("10 V sur 150 Ω depuis 15 à 18 V", "Zener 5,1 V par 1 kΩ", "Gain 1 + 1 k / 1 k = 2 → 10,2 V", "Courant : 68 mA ; ballast : (15 − 10,2) × 0,068 ≈ 0,33 W", "À 18 V, la sortie ne bouge pas de 1 %"),
      chk("VZ = 5,1 V, R2 = 4,7 kΩ, R1 = 10 kΩ. Vs = ?", ["≈ 7,5 V", "≈ 5,1 V", "≈ 2,4 V", "≈ 10 V"], 0, "5,1 × 1,47."),
      chk("Pourquoi la contre-réaction doit-elle partir de l'émetteur du ballast ?", ["Pour que le VBE et la charge n'influent pas sur Vs", "Pour réduire le bruit de la zener", "Pour augmenter le courant", "Pour protéger la zener"], 0, "Tout ce qui est dans la boucle est corrigé."),
    ],
    retenir: ["Référence + non-inverseur + ballast.", "Vs = VZ × (1 + R2 / R1).", "Dissipation du ballast."],
  },
  {
    chapitre: 8, title: "L'oscillateur à relaxation", minutes: 9,
    goal: "Produire un signal carré avec un AOP, deux seuils et un condensateur.",
    blocs: [
      p("Reprenons le trigger de Schmitt. Sa sortie charge un condensateur par une résistance, et la tension du condensateur revient sur l'entrée −. Quand elle atteint le seuil haut, la sortie bascule, le condensateur se décharge vers le rail bas jusqu'au seuil bas, la sortie rebascule… Le montage **oscille** tout seul."),
      sch("aop-oscillateur"),
      f("T = 2 RC × ln((1 + β) / (1 − β)),  β = R1 / (R1 + R2)", "R1 = R2 : T ≈ 2,2 RC"),
      li(
        "Alimentation symétrique : seuils à ±Vsat × β, rapport cyclique de 50 %.",
        "Alimentation unique : trois résistances égales sur l'entrée + (vers le +, la masse et la sortie) placent les seuils à 1/3 et 2/3 de la pile ; la période vaut alors 2 RC ln 2 ≈ 1,39 RC.",
        "Le condensateur porte un **triangle arrondi** (exponentielles) : avec un intégrateur à la place du RC, on obtient un vrai triangle (générateur de fonctions).",
      ),
      ex("Métronome à 1 kHz sur 9 V", "Seuils à 3 V et 6 V : f ≈ 0,72 / RC", "RC = 0,72 ms → R = 15 kΩ, C = 47 nF", "f ≈ 1 020 Hz", "Un AOP rail à rail donne des seuils symétriques et un rapport cyclique proche de 50 %"),
      chk("R1 = R2 en alimentation symétrique, R = 10 kΩ, C = 100 nF. Fréquence ?", ["≈ 455 Hz", "≈ 1 kHz", "≈ 159 Hz", "≈ 4,5 kHz"], 0, "T ≈ 2,2 ms."),
      chk("Sans la réaction positive (R1, R2), le montage…", ["N'oscille plus : c'est un simple filtre suiveur", "Oscille plus vite", "Oscille à 50 Hz", "Grille"], 0, "Les deux seuils font l'oscillation."),
    ],
    retenir: ["Schmitt + RC = oscillateur.", "R1 = R2 : T ≈ 2,2 RC.", "Alimentation unique : seuils à 1/3 et 2/3."],
  },
  {
    chapitre: 8, title: "Filtres actifs", minutes: 9,
    goal: "Filtrer sans bobine, avec un gain et une sortie basse impédance.",
    blocs: [
      p("Un filtre RC passif s'affaiblit dès qu'on le charge, et il faut empiler des cellules pour couper fort. Avec un AOP, on obtient des filtres **actifs** : gain possible, sortie qui ne craint pas la charge, et des pentes raides sans bobine."),
      li(
        "**Premier ordre intégré** : un condensateur Cf en parallèle sur Rf d'un inverseur coupe à fc = 1 / (2π Rf Cf), −20 dB par décade.",
        "**Sallen et Key** : deux R, deux C, un AOP en suiveur : un passe-bas du **second ordre** (−40 dB par décade).",
        "En cascade, on construit des filtres d'ordre 4, 6, 8 (Butterworth, Bessel, Tchebychev) en choisissant les rapports des composants.",
      ),
      sch("aop-sallen"),
      ex("Passe-bas de Sallen et Key à 1 kHz", "R = 10 kΩ, C = 15 nF → fc ≈ 1,06 kHz", "À 10 kHz : atténuation ≈ 40 dB (÷ 100)", "Un RC simple n'aurait atténué que de 20 dB"),
      att("Un filtre actif ne coupe que tant que l'AOP suit : au-delà de quelques centièmes de son produit gain-bande, le filtre « remonte ». Pour couper au-delà de 100 kHz, on prend un AOP rapide."),
      chk("Pente d'un filtre de Sallen et Key passe-bas, loin au-delà de fc ?", ["−40 dB par décade", "−20 dB par décade", "−6 dB par décade", "−60 dB par décade"], 0, "C'est un second ordre."),
    ],
    retenir: ["Filtres actifs : gain, sortie solide, sans bobine.", "Sallen et Key : second ordre.", "Limite : bande de l'AOP."],
  },
];

export const S49: Fiche[] = [
  {
    chapitre: 9, title: "Pourquoi une boucle peut osciller", minutes: 9,
    goal: "Comprendre le rôle de la phase dans la stabilité d'une contre-réaction.",
    blocs: [
      p("La contre-réaction suppose que le signal renvoyé **s'oppose** à l'entrée. Mais chaque étage d'un amplificateur ajoute un **retard** qui augmente avec la fréquence. Si, à une certaine fréquence, le retard atteint **180°**, le signal renvoyé est en phase : la contre-réaction devient une réaction positive."),
      li(
        "Si, à cette fréquence, le **gain de boucle** A × B est encore supérieur à 1, le montage **oscille**.",
        "Un étage à un pôle retarde au plus de 90° : seul, il est toujours stable.",
        "Deux, trois pôles se cumulent : 180°, 270°… il faut alors que le gain de boucle soit tombé sous 1 avant.",
      ),
      sch("aop-compensation"),
      f("marge de phase = 180° − retard total, là où |A × B| = 1", "on vise 45 à 60°"),
      p("Une marge de phase confortable (60°) donne une réponse propre ; une marge faible (20°) donne un **dépassement** et des oscillations amorties après chaque front ; une marge nulle, une oscillation permanente."),
      chk("Une contre-réaction devient instable si, quand le gain de boucle vaut 1, le retard atteint…", ["180°", "45°", "90°", "0°"], 0, "Le signal renvoyé s'ajoute alors à l'entrée."),
      chk("Un amplificateur à un seul pôle est…", ["Toujours stable en contre-réaction", "Toujours instable", "Stable seulement pour des gains élevés", "Instable en continu"], 0, "Retard maximal : 90°."),
    ],
    retenir: ["Retard de 180° + gain de boucle ≥ 1 = oscillation.", "Marge de phase : 45 à 60°.", "Un pôle : toujours stable."],
  },
  {
    chapitre: 9, title: "La compensation interne", minutes: 8,
    goal: "Savoir pourquoi les AOP ont un produit gain-bande et quand ils sont stables.",
    blocs: [
      p("À l'intérieur d'un AOP, il y a au moins deux ou trois étages, donc plusieurs pôles. Pour qu'il reste stable **même en suiveur** (B = 1, le cas le plus exigeant), le fabricant ajoute un petit condensateur interne (30 pF dans le µA741) qui crée un **pôle dominant** à quelques Hz."),
      li(
        "Le gain chute de 20 dB par décade dès ce pôle, et atteint 1 avant que les autres pôles n'ajoutent leur retard : marge de phase ≈ 60° même à gain 1.",
        "C'est ce condensateur qui fixe le **produit gain-bande** et, avec le courant qui le charge, la **vitesse de balayage**.",
        "Des AOP **décompensés** (stables seulement pour un gain ≥ 5 ou 10) sacrifient la stabilité en suiveur pour une bande plus large.",
      ),
      ex("Pourquoi le µA741 est lent", "Condensateur interne 30 pF chargé par ≈ 15 µA", "Vitesse de balayage = I / C = 15 µA / 30 pF = 0,5 V/µs", "C'est exactement la valeur de sa fiche technique"),
      att("Un AOP décompensé « gain ≥ 10 » oscillera si on l'utilise en suiveur. Lis la ligne « minimum stable gain » de la fiche technique."),
      chk("Le pôle dominant d'un AOP compensé fixe à la fois…", ["Le produit gain-bande et la vitesse de balayage", "Vos et IB", "La dynamique de sortie", "La consommation"], 0, "Le condensateur interne limite les deux."),
      chk("Le cas le plus exigeant pour la stabilité d'un AOP est…", ["Le suiveur (gain 1)", "Le gain 1 000", "Le comparateur", "L'intégrateur"], 0, "B = 1 : gain de boucle maximal à toutes les fréquences."),
    ],
    retenir: ["Pôle dominant interne.", "Il fixe GBW et SR.", "Décompensé : gain minimal imposé."],
  },
  {
    chapitre: 9, title: "Garder un montage stable", minutes: 8,
    goal: "Reconnaître et corriger les causes d'oscillation les plus fréquentes.",
    blocs: [
      p("Même avec un AOP bien compensé, le montage autour peut ajouter des retards. Les coupables habituels et leurs remèdes :"),
      li(
        "**Charge capacitive** (câble, entrée d'un autre étage, gros condensateur) : la résistance de sortie de l'AOP et la capacité forment un pôle de plus. Remède : 50 à 100 Ω en série avec la sortie, hors de la boucle, ou un petit condensateur de contre-réaction.",
        "**Capacité sur l'entrée −** (pistes, capacité d'entrée) avec de grandes résistances : elle crée un pôle dans le retour. Remède : un petit condensateur (quelques pF) en parallèle sur Rf.",
        "**Alimentation mal découplée** : la sortie module les rails, qui reviennent sur l'AOP. Remède : 100 nF au plus près de chaque AOP.",
        "**Étage de puissance dans la boucle** (booster, ballast) : il ajoute son propre retard. Remède : réduire la bande de la boucle avec un condensateur entre sortie et entrée −.",
      ),
      sch("aop-compensation"),
      ex("Filtrer le bruit et stabiliser d'un coup", "Inverseur de gain 10, Rf = 10 kΩ", "Cf = 15 nF en parallèle sur Rf", "fc = 1 / (2π × 10 kΩ × 15 nF) ≈ 1 kHz", "Le gain chute au-delà : moins de bruit, plus de marge de phase"),
      chk("Un AOP oscille dès qu'on branche un long câble coaxial en sortie. Remède ?", ["Une résistance de 50 à 100 Ω en série avec la sortie", "Augmenter le gain", "Retirer le découplage", "Prendre un AOP plus rapide"], 0, "Elle isole la capacité de la boucle."),
      chk("Un condensateur en parallèle sur Rf…", ["Réduit le gain aux hautes fréquences et améliore la stabilité", "Augmente le gain en continu", "Rend le montage non inverseur", "Supprime la contre-réaction"], 0, "Il coupe au-delà de 1 / (2π Rf Cf)."),
      tip("Pour tester la stabilité : envoie un signal carré de petite amplitude et regarde les fronts à l'oscilloscope. Un dépassement de plus de 20 % ou des rebonds indiquent une marge de phase insuffisante."),
    ],
    retenir: ["Charge capacitive : résistance série.", "Cf sur Rf : moins de bande, plus de stabilité.", "Test au signal carré."],
  },
];
