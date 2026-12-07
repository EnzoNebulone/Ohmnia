import type { Fiche } from "../niveau-1/cours";
import { att, chk, ex, f, li, p, sch, tip } from "../niveau-1/fiches/kit";

/** 3.1 Introduction · 3.2 Circuits linéaires à FET · 3.3 Les JFET de plus près. */
export const S31: Fiche[] = [
  {
    chapitre: 1, title: "Commander par une tension", minutes: 7,
    goal: "Comprendre ce qui distingue un FET d'un bipolaire et pourquoi on l'utilise partout.",
    blocs: [
      p("Le transistor bipolaire se commande par un **courant de base**. Le transistor à **effet de champ** (FET, *field-effect transistor*) se commande par une **tension de grille** : la grille agit comme une plaque qui attire ou repousse les porteurs dans un **canal** reliant le **drain** à la **source**. Il n'y a presque **aucun courant de grille** : l'entrée d'un FET est quasiment une résistance infinie."),
      p("Cette propriété change tout : un MOSFET peut piloter plusieurs ampères depuis une broche de microcontrôleur sans lui demander de courant permanent, et un JFET peut amplifier le signal d'un capteur qui ne supporte aucune charge. Les FET sont aussi les briques de **toute la logique CMOS** : un processeur moderne en contient des milliards."),
      li(
        "**Grille** (G) : l'électrode de commande, ≈ la base d'un bipolaire.",
        "**Drain** (D) : l'électrode où le courant entre (canal N), ≈ le collecteur.",
        "**Source** (S) : l'électrode d'où le courant sort (canal N), ≈ l'émetteur. Toutes les tensions de commande sont comptées **par rapport à la source** : on parle de **VGS**.",
      ),
      f("IG ≈ 0   ·   ID = IS", "la grille ne consomme pas de courant continu"),
      chk("Qu'est-ce qui commande le courant de drain d'un FET ?", ["La tension grille-source VGS", "Le courant de grille", "La tension drain-source seule", "La température"], 0, "C'est un composant commandé en tension."),
      chk("Quel est l'équivalent de l'émetteur d'un bipolaire ?", ["La source", "Le drain", "La grille", "Le substrat"], 0, "VGS joue le rôle de VBE."),
      tip("Retiens l'image : bipolaire = **robinet tourné à la main** (il faut un effort permanent), FET = **vanne pilotée par une pression** (il suffit de maintenir la pression, sans débit)."),
    ],
    retenir: ["Commande en tension : VGS.", "Courant de grille quasi nul.", "G, D, S ≈ B, C, E."],
  },
  {
    chapitre: 1, title: "La famille des FET", minutes: 8,
    goal: "Distinguer MOSFET et JFET, canal N et canal P, enrichissement et appauvrissement.",
    blocs: [
      p("Il existe plusieurs sortes de FET. Deux questions suffisent à les classer : **comment la grille est isolée**, et **quel type de porteurs** circule dans le canal."),
      sch("fet-familles"),
      li(
        "**MOSFET** : la grille est séparée du canal par une couche d'**oxyde** très fine. Courant de grille ≈ 0, même si la grille est positive ou négative. Le MOSFET courant est à **enrichissement** : il est **bloqué à VGS = 0** et il faut **dépasser un seuil VGS(th)** (1 à 4 V typiquement) pour qu'il conduise.",
        "**JFET** : la grille est une **jonction PN** avec le canal. Il est à **appauvrissement** : il **conduit à VGS = 0** (courant IDSS) et il faut rendre la grille **négative** (pour un canal N) pour le bloquer, jusqu'à la tension de pincement **VP** (−0,5 à −6 V).",
        "**Canal N** : le courant circule du drain vers la source, la commande est positive (MOSFET) ou proche de zéro (JFET). **Canal P** : tout est inversé, comme NPN et PNP.",
      ),
      att("La grille d'un JFET est une diode : si on la polarise **en direct** (VGS > +0,5 V pour un canal N), elle conduit et l'entrée perd son impédance infinie. Un JFET canal N travaille toujours avec **VGS ≤ 0**."),
      ex("Références courantes", "2N7000 : petit MOSFET N, 200 mA, TO-92", "IRLZ44N : MOSFET N de puissance à « niveau logique », TO-220", "IRF9540 : MOSFET P de puissance", "J113 / 2N5457 / BF245 : JFET N pour petits signaux"),
      chk("Un MOSFET N à enrichissement avec VGS = 0 V est…", ["Bloqué", "Passant à IDSS", "Grillé", "En saturation"], 0, "Il faut dépasser VGS(th) pour créer le canal."),
      chk("Un JFET N avec VGS = 0 V est…", ["Passant, à IDSS", "Bloqué", "Polarisé en direct", "Inutilisable"], 0, "Le canal existe déjà ; une tension négative le resserre."),
      tip("Sur le symbole, le trait de grille **séparé** du canal évoque l'oxyde du MOSFET ; un trait **pointillé** indique l'enrichissement (canal absent au repos)."),
    ],
    retenir: ["MOSFET : grille isolée, bloqué à 0 V (enrichissement).", "JFET : grille = jonction, passant à 0 V (appauvrissement).", "Canal P = canal N inversé."],
  },
  {
    chapitre: 1, title: "Les courbes d'un FET", minutes: 9,
    goal: "Lire la caractéristique de transfert et les deux régions de fonctionnement.",
    blocs: [
      p("Le comportement d'un FET se résume par deux familles de courbes. La **caractéristique de transfert** donne ID en fonction de VGS ; les **caractéristiques de sortie** donnent ID en fonction de VDS pour plusieurs VGS."),
      sch("fet-courbe"),
      p("Au-dessus du seuil, le courant croît comme le **carré** de la « tension d'excès » VGS − Vth (on dit aussi *overdrive*). C'est la **loi quadratique**, valable tant que le FET est en saturation."),
      f("ID = k × (VGS − Vth)²", "région de saturation, k dépend de la géométrie du transistor"),
      sch("fet-regions"),
      li(
        "**Région ohmique** (ou linéaire) : VDS petit, inférieur à VGS − Vth. Le canal se comporte comme une **résistance** RDS dont la valeur dépend de VGS. C'est le régime de l'**interrupteur fermé**.",
        "**Région de saturation** : VDS > VGS − Vth. Le canal est « pincé » côté drain et ID ne dépend presque plus de VDS : le FET est une **source de courant** commandée par VGS. C'est le régime des **amplificateurs**.",
        "**Bloqué** : VGS < Vth, ID ≈ 0. Interrupteur ouvert.",
      ),
      att("Piège de vocabulaire : la « saturation » d'un FET (courant constant) correspond à la région **linéaire** d'un bipolaire, et la région **ohmique** du FET joue le rôle de la saturation du bipolaire."),
      ex("Calcul en saturation", "MOSFET N : Vth = 2 V, k = 0,25 A/V²", "VGS = 3 V : ID = 0,25 × (3 − 2)² = 0,25 A", "VGS = 4 V : ID = 0,25 × 4 = 1 A", "Quatre fois plus de courant pour une tension d'excès doublée"),
      chk("Doubler la tension d'excès VGS − Vth multiplie ID (saturation) par…", ["4", "2", "√2", "1"], 0, "Loi quadratique."),
      chk("Pour un interrupteur fermé, le MOSFET travaille en…", ["Région ohmique", "Saturation", "Blocage", "Avalanche"], 0, "Il y présente une faible résistance RDS(on)."),
      tip("Au multimètre : si VDS ≈ 0 et le courant est grand, région ohmique. Si VDS est grand et le courant fixé par la grille, saturation."),
    ],
    retenir: ["ID ∝ (VGS − Vth)² en saturation.", "Ohmique = résistance, saturation = source de courant.", "Vocabulaire inversé par rapport au bipolaire."],
  },
];

export const S32: Fiche[] = [
  {
    chapitre: 2, title: "Les défauts de VGS", minutes: 7,
    goal: "Savoir pourquoi les circuits à FET doivent tolérer une grande dispersion.",
    blocs: [
      p("La grande faiblesse du FET, par rapport au bipolaire, est l'**imprécision de sa tension de commande**. Un bipolaire a un VBE de 0,6 V à quelques dizaines de millivolts près, quelle que soit sa référence. Un FET, lui, a un Vth (ou un VP pour un JFET) qui varie **du simple au double ou plus** entre deux exemplaires de la même référence."),
      li(
        "2N7000 : VGS(th) donné entre **0,8 et 3 V** sur la fiche technique.",
        "2N5457 (JFET) : VP entre **−0,5 et −6 V**, IDSS entre **1 et 5 mA**.",
        "La transconductance gm d'un FET est aussi **bien plus faible** que celle d'un bipolaire au même courant : il amplifie moins.",
      ),
      f("gm = 2 ID / (VGS − Vth)", "à comparer à gm = IC / 25 mV pour un bipolaire"),
      ex("Comparer les gm", "ID = 1 mA, VGS − Vth = 0,5 V", "FET : gm = 2 × 1 mA / 0,5 V = 4 mS", "Bipolaire à 1 mA : 40 mS", "Le bipolaire a un gm dix fois plus grand"),
      att("Ne conçois **jamais** un circuit qui suppose une valeur précise de Vth ou de IDSS. Comme pour le β du bipolaire, la bonne conception utilise une **résistance de source** et la contre-réaction pour rendre le circuit indépendant de ces paramètres."),
      chk("Pourquoi un suiveur à FET a-t-il un décalage VG − VS moins prévisible qu'un suiveur à bipolaire ?", ["VGS varie beaucoup entre exemplaires", "Le FET consomme du courant de grille", "Le FET n'a pas de source", "Le bipolaire est plus lent"], 0, "VBE ≈ 0,6 V, VGS = 1 à 4 V selon le transistor."),
      chk("À courant égal, quel transistor a le gm le plus élevé ?", ["Le bipolaire", "Le JFET", "Le MOSFET", "Ils sont égaux"], 0, "C'est sa grande force pour les amplificateurs à gain élevé."),
      tip("Règle pratique d'Horowitz et Hill : **FET pour l'impédance d'entrée et la commutation, bipolaire pour la précision et le gain**. Beaucoup de circuits mélangent les deux."),
    ],
    retenir: ["Vth et IDSS très dispersés.", "gm du FET ≪ gm du bipolaire.", "Résistance de source pour stabiliser."],
  },
  {
    chapitre: 2, title: "La source de courant à JFET", minutes: 8,
    goal: "Construire une source de courant avec deux composants et la calculer.",
    blocs: [
      p("Puisqu'un JFET conduit à VGS = 0, relier sa **grille à sa source** donne immédiatement une source de courant : le courant vaut **IDSS**, tant que VDS reste assez grand pour rester en saturation. C'est la source de courant la plus simple de l'électronique : **un seul composant**, deux fils."),
      p("Pour choisir un courant **plus faible** que IDSS, on ajoute une résistance **RS** entre la source et le point où revient la grille. Le courant qui traverse RS rend la grille négative par rapport à la source : le FET se règle tout seul sur un point d'équilibre. C'est l'**autopolarisation**."),
      sch("fet-source-courant"),
      f("VGS = −ID × RS   et   ID = IDSS (1 − VGS/VP)²", "on résout les deux ensemble, ou on mesure"),
      ex("JFET IDSS = 5 mA, VP = −1,5 V, RS = 330 Ω", "On essaie ID = 2 mA : VGS = −0,66 V", "Loi : 5 × (1 − 0,66/1,5)² = 5 × 0,31 = 1,6 mA", "On essaie ID = 1,7 mA : VGS = −0,56 V ; loi : 5 × 0,39 = 1,97 mA", "Équilibre vers **1,8 mA**"),
      li(
        "La source fonctionne tant que **VDS > |VP|** environ : il faut garder un peu de tension aux bornes du JFET.",
        "Quand la tension d'alimentation passe de 12 à 18 V, le courant ne bouge presque pas : c'est la marque d'une **source de courant**.",
        "Usage typique : alimenter une **LED à courant constant**, polariser un étage d'amplification, charger un condensateur linéairement (rampe).",
      ),
      att("La dispersion de IDSS se retrouve dans le courant. Pour une valeur précise, on **ajuste RS** sur le montage réel, ou on préfère un régulateur de courant intégré."),
      chk("Grille reliée directement à la source d'un JFET : quel courant ?", ["IDSS", "Zéro", "Infini", "VP / RS"], 0, "VGS = 0 : le JFET conduit au maximum."),
      chk("On augmente RS. Le courant…", ["Diminue", "Augmente", "Reste égal à IDSS", "S'inverse"], 0, "Plus de RS rend VGS plus négatif."),
      tip("Il existe des « diodes régulatrices de courant » (CRD, 1N5283…) : ce sont simplement des JFET dont la grille est reliée à la source dans le boîtier."),
    ],
    retenir: ["Grille à la source : I = IDSS.", "RS fixe un courant plus faible (autopolarisation).", "Stable face aux variations d'alimentation."],
  },
  {
    chapitre: 2, title: "Le suiveur de source", minutes: 7,
    goal: "Utiliser un FET pour isoler une source à très forte impédance.",
    blocs: [
      p("Comme le suiveur d'émetteur, le **suiveur de source** recopie la tension de grille sur sa source, décalée de VGS. Son atout : l'impédance d'entrée est **gigantesque** (10⁹ Ω pour un JFET, 10¹² Ω et plus pour un MOSFET). On l'utilise derrière les micros à électret, les sondes d'oscilloscope actives, les capteurs piézoélectriques ou de pH."),
      sch("fet-suiveur"),
      f("VS = VG − VGS   ·   gain ≈ gm RS / (1 + gm RS) < 1", "le gain se rapproche de 1 quand gm × RS ≫ 1"),
      ex("Suiveur MOSFET N, Vth = 2 V", "VDD = 12 V, VG = 8 V, RS = 1 kΩ", "Si VGS ≈ 2,3 V, VS ≈ 5,7 V et ID ≈ 5,7 mA", "La source ne demande rien au circuit qui pilote la grille"),
      li(
        "Le décalage VG − VS dépend du courant et du transistor : il n'est pas fixé à 0,6 V comme pour un bipolaire.",
        "Le gain est un peu inférieur à 1 (0,8 à 0,95) à cause du gm modeste. Remplacer RS par une **source de courant** le rapproche de 1 et rend le décalage constant.",
        "Variante : suiveur JFET avec une **deuxième JFET** comme source de courant : si les deux sont appariés, VS = VG exactement.",
      ),
      chk("Quel avantage principal d'un suiveur de source sur un suiveur d'émetteur ?", ["Une impédance d'entrée bien plus grande", "Un gain de 10", "Un décalage plus précis", "Une sortie inversée"], 0, "Le courant de grille est quasi nul."),
      chk("VG = 6 V, VGS = 2,5 V. VS ?", ["3,5 V", "8,5 V", "6 V", "2,5 V"], 0, "VS = VG − VGS."),
      tip("Pour un capteur à très haute impédance, la **propreté du circuit** compte : une trace de doigt sur le circuit imprimé peut faire une fuite de quelques GΩ."),
    ],
    retenir: ["VS = VG − VGS.", "Zentrée énorme.", "Gain légèrement < 1."],
  },
  {
    chapitre: 2, title: "L'amplificateur source commune", minutes: 8,
    goal: "Polariser et calculer un étage amplificateur à FET.",
    blocs: [
      p("Le pendant de l'émetteur commun : le signal entre sur la grille, sort sur le drain, et une résistance de source stabilise le point de repos. La grille est reliée à la masse par une **grande résistance** (1 MΩ) : elle ne prélève presque rien au signal, d'où une entrée à très haute impédance."),
      sch("fet-ampli"),
      f("G ≈ −RD / (RS + 1/gm)", "≈ −gm RD si RS est découplée par un condensateur"),
      ex("JFET autopolarisé", "VDD = 15 V, ID ≈ 2 mA, RD = 3,3 kΩ, RS = 330 Ω", "VD = 15 − 2 × 3,3 = 8,4 V : bien au milieu", "gm ≈ 3 mS : 1/gm ≈ 330 Ω", "G ≈ −3 300 / (330 + 330) ≈ −5"),
      li(
        "On place VD au repos **à mi-chemin** entre VDD et VS pour une excursion symétrique.",
        "Le gain est plus **faible** qu'avec un bipolaire (gm plus petit) : on utilise le FET en **premier étage** pour l'impédance, suivi d'un étage bipolaire pour le gain.",
        "La non-linéarité de la loi quadratique produit surtout de l'**harmonique 2**, d'où le son « chaud » recherché dans certains préamplis.",
      ),
      att("Sans RS, le point de repos dépend directement de IDSS (dispersé) : un FET peut se retrouver saturé, un autre presque bloqué. Garde toujours une résistance de source."),
      chk("Que vaut le gain approché si RD = 10 kΩ et gm = 2 mS, RS découplée ?", ["−20", "−5", "+20", "−0,2"], 0, "G ≈ −gm RD = −2 mS × 10 kΩ."),
      chk("À quoi sert la résistance de 1 MΩ entre grille et masse ?", ["Fixer la grille à 0 V en continu sans charger le signal", "Limiter le courant de drain", "Augmenter le gain", "Protéger contre l'inversion"], 0, "Sans elle, la grille flotterait."),
      tip("Un JFET N est le préampli idéal pour une **guitare** ou un **piézo** : 1 MΩ d'entrée, bruit faible, deux résistances et un condensateur."),
    ],
    retenir: ["G ≈ −RD / (RS + 1/gm).", "Rg de 1 MΩ pour référencer la grille.", "Gain modeste : FET en entrée, bipolaire derrière."],
  },
  {
    chapitre: 2, title: "Le FET résistance variable", minutes: 6,
    goal: "Exploiter la région ohmique pour faire une résistance commandée en tension.",
    blocs: [
      p("Pour de **petites** tensions VDS (quelques centaines de millivolts), le canal se comporte comme une résistance pure, dans les deux sens. Sa valeur dépend de VGS : plus la grille est commandée, plus RDS est faible. On obtient une **résistance commandée en tension**."),
      sch("fet-vcr"),
      f("RDS ≈ 1 / (2k (VGS − Vth))", "pour VDS petit devant VGS − Vth"),
      li(
        "Application : **atténuateur commandé**, contrôle automatique de gain (CAG), oscillateurs à amplitude stabilisée.",
        "La linéarité est bonne tant que VDS reste petit. Une astuce classique ajoute une fraction de VDS sur la grille pour l'améliorer.",
      ),
      chk("Pour que RDS diminue, on…", ["Augmente VGS au-dessus du seuil", "Diminue VGS", "Augmente VDS", "Débranche la grille"], 0, "Un canal plus « ouvert » conduit mieux."),
      chk("La zone de résistance commandée est valable…", ["Pour de petites tensions VDS", "Seulement en saturation", "Seulement bloqué", "Au-delà de 100 V"], 0, "Au-delà, le canal se pince et la relation n'est plus linéaire."),
      tip("Dans un pont diviseur, remplacer la résistance du bas par un FET donne un **potentiomètre électronique**."),
    ],
    retenir: ["Petit VDS : résistance pure.", "RDS baisse quand VGS monte.", "Usage : atténuateur, CAG."],
  },
];

export const S33: Fiche[] = [
  {
    chapitre: 3, title: "Mesurer IDSS et VP", minutes: 7,
    goal: "Caractériser un JFET avec un multimètre et deux résistances.",
    blocs: [
      p("Puisque IDSS et VP varient tant, on **mesure** souvent le JFET avant de l'utiliser, surtout pour apparier deux transistors. Deux mesures suffisent."),
      li(
        "**IDSS** : grille reliée à la source, on applique 10 V entre drain et source à travers un ampèremètre. Le courant lu est IDSS.",
        "**VP** : on met une grande résistance (1 MΩ) entre source et masse, grille à la masse. Le courant devient minuscule et la tension de la source tend vers |VP|.",
        "Avec IDSS et VP, la loi ID = IDSS (1 − VGS/VP)² prédit le point de fonctionnement de n'importe quel montage autopolarisé.",
      ),
      ex("Lecture", "IDSS mesuré : 4,9 mA", "Tension de source avec 1 MΩ : 1,46 V → VP ≈ −1,5 V", "Pour viser 1 mA : (1 − VGS/VP)² = 0,2 → VGS ≈ −0,83 V → RS = 830 Ω"),
      chk("Comment mesurer IDSS ?", ["Grille reliée à la source, mesurer ID avec VDS de quelques volts", "Grille en l'air", "Grille à +5 V", "Drain à la masse"], 0, "VGS = 0 donne le courant maximal."),
      chk("Pour viser un courant plus faible, il faut un VGS…", ["Plus négatif", "Positif", "Nul", "Égal à VDD"], 0, "Le JFET N se ferme quand la grille devient négative."),
      tip("Pour un ampli différentiel à JFET, on apparie IDSS à 5 % près en mesurant un lot de transistors : c'est un passe-temps d'amateur audio !"),
    ],
    retenir: ["IDSS : grille à la source.", "VP : avec 1 MΩ de source.", "RS calculée depuis la loi quadratique."],
  },
  {
    chapitre: 3, title: "Deux JFET qui travaillent ensemble", minutes: 7,
    goal: "Combiner deux JFET pour gommer la dispersion de VGS.",
    blocs: [
      p("Le défaut du suiveur de source est son décalage VGS, inconnu et variable avec le courant. L'astuce : remplacer la résistance de source par une **source de courant faite d'un deuxième JFET identique**. Les deux transistors portent le même courant ; le JFET du bas a VGS = 0 (grille à sa source), donc le JFET du haut aussi : **VS = VG**, sans décalage."),
      li(
        "Il faut deux JFET **appariés** (même IDSS) : on les trie à la mesure, ou on achète une paire double dans un même boîtier.",
        "Le courant de repos vaut IDSS. Des résistances de source égales sous chaque JFET le réduisent sans casser l'égalité.",
        "Le gain du suiveur devient presque exactement 1, et sa sortie suit l'entrée sur une large plage.",
      ),
      p("La même idée d'**appariement** donne la **paire différentielle à JFET** : deux JFET dont les sources sont reliées à une source de courant commune. Seule la **différence** des tensions de grille déséquilibre les courants. C'est l'étage d'entrée des AOP « à entrée JFET » (TL07x) : courant d'entrée de quelques pA."),
      ex("Suiveur à JFET apparié", "Deux JFET IDSS = 3 mA, VDD = ±12 V", "JFET du bas : grille à sa source, il impose 3 mA", "JFET du haut : 3 mA donc VGS = 0", "VG = 1,000 V → VS ≈ 1,000 V"),
      chk("Dans le suiveur à deux JFET appariés, que vaut VS ?", ["VG", "VG − 0,6 V", "VG − VP", "0 V"], 0, "Même courant, même VGS = 0."),
      chk("Pourquoi les AOP « à entrée JFET » ont-ils un courant d'entrée si faible ?", ["Leur paire différentielle d'entrée est faite de JFET", "Ils n'ont pas d'alimentation", "Ils utilisent des relais", "Leur gain est nul"], 0, "Le courant de grille d'un JFET est de l'ordre du pA."),
      tip("Retiens le réflexe : quand un paramètre est dispersé, **compare deux composants identiques** plutôt que de compter sur sa valeur absolue. Miroirs de courant, paires différentielles et ponts reposent tous sur cette idée."),
    ],
    retenir: ["Source de courant JFET sous un suiveur JFET : VS = VG.", "Appariement des IDSS.", "Paire différentielle JFET : entrée en pA."],
  },
  {
    chapitre: 3, title: "Fuites, bruit et protections", minutes: 6,
    goal: "Connaître les limites réelles de l'entrée d'un JFET.",
    blocs: [
      p("L'entrée d'un JFET n'est pas parfaitement infinie : sa grille est une **diode bloquée**, et toute diode bloquée laisse passer un minuscule **courant de fuite**, de l'ordre du picoampère à 25 °C."),
      li(
        "Ce courant **double tous les 10 °C** environ : 1 pA à 25 °C, 30 pA à 75 °C. Sur une source de 1 GΩ, 30 pA font déjà 30 mV d'erreur.",
        "À VDS élevé, un phénomène d'**ionisation par impact** fait grimper la fuite de grille : on garde VDS modeste (quelques volts) dans les étages d'entrée de précision, quitte à ajouter un transistor en cascode.",
        "Le JFET est un composant **peu bruyant** : pas de bruit de courant de base comme un bipolaire. C'est le favori des préamplis pour sources à haute impédance (micros, capteurs piézo, photodiodes).",
      ),
      f("I fuite(T) ≈ I fuite(25 °C) × 2^((T − 25) / 10)", "doublement tous les 10 °C"),
      att("La grille d'un JFET supporte mal une polarisation directe ou une tension inverse excessive (claquage grille-drain, souvent 25 à 40 V). Une résistance série de quelques kΩ sur l'entrée la protège sans ajouter de bruit notable."),
      chk("Fuite de grille de 2 pA à 25 °C. À 45 °C ?", ["≈ 8 pA", "≈ 4 pA", "≈ 2 pA", "≈ 40 pA"], 0, "Deux doublements : × 4."),
      chk("Pourquoi le JFET est-il apprécié pour les sources à haute impédance ?", ["Son courant de grille et son bruit en courant sont minuscules", "Il a un gain énorme", "Il est le plus rapide", "Il supporte 1 000 V"], 0, "Un bipolaire injecterait son courant de base dans la source."),
      tip("Pour mesurer un courant de quelques pA, les électromètres utilisent des JFET ou MOSFET triés, des isolants en téflon et des **anneaux de garde** au même potentiel que l'entrée."),
    ],
    retenir: ["Fuite de grille : pA, × 2 tous les 10 °C.", "VDS modeste en entrée de précision.", "Bruit faible : idéal haute impédance."],
  },
];
