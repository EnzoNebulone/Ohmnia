import type { Fiche } from "../niveau-1/cours";
import { att, chk, ex, f, li, p, sch, tip } from "../niveau-1/fiches/kit";

/** 2.1 Introduction et 2.2 Quelques circuits de base. */
export const S21: Fiche[] = [
  {
    chapitre: 1, title: "Le composant qui amplifie", minutes: 6,
    goal: "Comprendre ce qu'apporte le transistor et reconnaître ses trois pattes.",
    blocs: [
      p("Jusqu'ici, tous les composants étaient **passifs** : une résistance, un condensateur ou une diode ne peuvent que consommer ou redistribuer l'énergie qu'on leur donne. Le **transistor** est le premier composant **actif** : un petit courant ou une petite tension y commande un courant beaucoup plus grand, fourni par l'alimentation. C'est la base de **toute amplification** et de toute logique."),
      p("Le transistor **bipolaire** (BJT) a trois pattes : la **base** (B), le **collecteur** (C) et l'**émetteur** (E). Il existe en deux polarités, **NPN** et **PNP**, qui fonctionnent de façon symétrique : tout ce qu'on dit du NPN vaut pour le PNP en inversant les tensions et les courants."),
      sch("bjt-symbole"),
      li(
        "La **flèche** est toujours sur l'émetteur et indique le sens du courant : elle **sort** pour un NPN, elle **entre** pour un PNP.",
        "Un moyen mnémotechnique : NPN = « **N**e **P**ointe **N**ulle part vers l'intérieur ».",
        "Transistors de tous les jours : **2N3904** (NPN) et **2N3906** (PNP) en boîtier TO-92, **BC547 / BC557** en Europe, **TIP31 / TIP32** en TO-220 pour quelques ampères.",
      ),
      chk("Sur le symbole d'un NPN, la flèche est placée…", ["Sur l'émetteur, vers l'extérieur", "Sur la base, vers l'intérieur", "Sur le collecteur", "Sur l'émetteur, vers l'intérieur"], 0, "La flèche marque l'émetteur ; pour un NPN, le courant sort par là."),
      chk("Un transistor fournit-il lui-même l'énergie qu'il « amplifie » ?", ["Non, elle vient de l'alimentation", "Oui, il la crée", "Oui, grâce à sa base", "Seulement en PNP"], 0, "Il ne fait que doser le courant que l'alimentation fournit : c'est un robinet commandé."),
      tip("Pense le transistor comme un **robinet** : le courant de base est la main qui tourne la poignée, le courant de collecteur est l'eau qui coule, l'alimentation est le réservoir."),
    ],
    retenir: ["Actif : un petit courant en commande un grand.", "B, C, E ; NPN et PNP symétriques.", "La flèche est sur l'émetteur."],
  },
  {
    chapitre: 1, title: "Les quatre règles du NPN", minutes: 7,
    goal: "Appliquer le modèle simple qui suffit à concevoir la plupart des circuits.",
    blocs: [
      p("Pour un NPN, Horowitz et Hill résument le fonctionnement en quelques règles. Elles suffisent pour la plupart des montages et on les applique avant tout calcul plus fin."),
      sch("bjt-regles"),
      li(
        "**Règle 1 · Polarité** : le collecteur doit être **plus positif** que l'émetteur.",
        "**Règle 2 · Jonctions** : la jonction base-émetteur se comporte comme une **diode passante** quand le transistor conduit, donc **VBE ≈ 0,6 à 0,7 V**. La jonction base-collecteur, elle, est bloquée (polarisée en inverse).",
        "**Règle 3 · Limites** : chaque transistor a des maximums à ne pas dépasser : IC, IB, VCE, et la puissance dissipée VCE × IC.",
        "**Règle 4 · Gain** : tant que les trois premières règles sont respectées, **IC ≈ β × IB** (β, ou hFE, vaut typiquement 100 à 300).",
      ),
      f("IC = β × IB   ·   IE = IC + IB ≈ IC", "β grand : le courant d'émetteur est presque égal à celui du collecteur"),
      att("**β est un très mauvais paramètre de conception** : il varie d'un exemplaire à l'autre (100 à 300 pour la même référence), avec le courant et la température. Un bon circuit **fonctionne quel que soit β**, pourvu qu'il soit assez grand. Tout le chapitre apprend à s'en affranchir."),
      ex("Calcul simple", "IB = 50 µA, β = 200", "IC = 200 × 50 µA = 10 mA", "IE = 10,05 mA ≈ 10 mA", "VBE ≈ 0,6 V si le transistor conduit"),
      chk("Base à 2 V, transistor conduisant. Émetteur à…", ["Environ 1,4 V", "2 V", "2,6 V", "0 V"], 0, "VBE ≈ 0,6 V : l'émetteur suit la base, 0,6 V plus bas."),
      chk("Pourquoi ne pas concevoir un circuit qui a besoin de β = 150 exactement ?", ["β varie beaucoup d'un transistor à l'autre", "β est toujours de 100", "β n'existe pas pour les NPN", "Parce que IC = IB"], 0, "Un circuit robuste se contente d'un β « assez grand »."),
      tip("La règle 2 implique qu'on **ne branche jamais** une tension directement entre base et émetteur sans résistance : la jonction conduit comme une diode et le courant n'est plus limité."),
    ],
    retenir: ["VC > VE ; VBE ≈ 0,6 V.", "IC ≈ β IB, β très variable.", "Respecter IC, VCE, puissance max."],
  },
  {
    chapitre: 1, title: "Bloqué, linéaire, saturé", minutes: 6,
    goal: "Reconnaître les trois régimes d'un transistor et ce qu'on y mesure.",
    blocs: [
      p("Selon les courants qu'on lui impose, un transistor travaille dans l'un de trois régimes. Les identifier d'un coup d'œil est la première compétence du dépanneur."),
      li(
        "**Bloqué** : VBE < 0,5 V, presque aucun courant de base, donc **IC ≈ 0**. Le transistor est un interrupteur ouvert ; VCE vaut toute la tension d'alimentation.",
        "**Linéaire** (ou actif) : VBE ≈ 0,6 V, VCE > 0,3 V, et **IC = β IB**. C'est le régime des amplificateurs.",
        "**Saturé** : on fournit plus de courant de base qu'il n'en faut ; la charge limite IC et le transistor ne peut plus « suivre » β IB. **VCE tombe à 0,05 – 0,2 V** : interrupteur fermé.",
      ),
      ex("Diagnostic au voltmètre", "VBE = 0 V, VCE = 12 V : bloqué", "VBE = 0,65 V, VCE = 5 V : linéaire", "VBE = 0,75 V, VCE = 0,1 V : saturé"),
      chk("On mesure VBE = 0,7 V et VCE = 0,08 V. Régime ?", ["Saturé", "Bloqué", "Linéaire", "Claqué"], 0, "VCE minuscule : le transistor est un interrupteur fermé."),
      chk("En régime linéaire, que vaut IC ?", ["β × IB", "Zéro", "VCC / RC exactement", "IB"], 0, "C'est là que le transistor amplifie."),
      tip("Un transistor **claqué** se repère souvent par une jonction court-circuitée : VCE ≈ 0 même avec la base à la masse, ou une diode BE qui ne mesure plus 0,6 V en test de diode."),
    ],
    retenir: ["Bloqué : IC = 0.", "Linéaire : IC = β IB.", "Saturé : VCE ≈ 0,1 V."],
  },
];

export const S22: Fiche[] = [
  {
    chapitre: 2, title: "Le transistor en interrupteur", minutes: 7,
    goal: "Commander une lampe, une LED de puissance ou un relais depuis une sortie faible.",
    blocs: [
      p("Premier circuit, le plus utile : une sortie logique de quelques milliampères commande une charge de plusieurs centaines de milliampères. On fait travailler le transistor en **tout ou rien** : bloqué ou saturé."),
      sch("bjt-inter"),
      li(
        "On calcule d'abord le **courant de charge** : IC = VCC / Rcharge (le transistor saturé ne fait chuter que 0,1 V).",
        "On en déduit le courant de base minimal IC / β, puis on prend **5 à 10 fois plus** pour saturer franchement quel que soit β : la règle pratique est **IB ≈ IC / 10**.",
        "Enfin **RB = (Vcommande − 0,6) / IB**.",
      ),
      ex("Lampe de 12 V, 100 mA, commandée en 5 V", "IB = 100 / 10 = 10 mA", "RB = (5 − 0,6) / 0,01 = 440 Ω → **390 Ω**", "Saturé : VCE ≈ 0,1 V, le transistor dissipe 10 mW seulement"),
      att("Une **lampe à incandescence froide** appelle 10 fois son courant nominal à l'allumage. Et une **charge inductive** (relais, moteur) exige une **diode de roue libre** : sans elle, la surtension à la coupure claque le transistor."),
      sch("bjt-relais"),
      chk("Charge de 50 mA, commande en 3,3 V. RB pour IB = IC / 10 ?", ["540 Ω environ", "66 Ω", "3,3 kΩ", "54 kΩ"], 0, "IB = 5 mA ; RB = (3,3 − 0,6) / 0,005 = 540 Ω, on prend 470 Ω."),
      chk("Pourquoi saturer franchement plutôt que viser IB = IC / β ?", ["Pour que ça marche avec n'importe quel β et limiter la chaleur", "Pour amplifier", "Pour économiser la base", "Parce que β = 10"], 0, "En linéaire, VCE est grand et le transistor chauffe ; saturé, il ne dissipe presque rien."),
      tip("Pour commuter le **+** d'une charge (côté haut), on utilise un **PNP** émetteur au +, qu'on sature en tirant sa base vers le bas. Si la commande est en 3,3 V et la charge en 12 V, il faut un NPN supplémentaire pour piloter la base du PNP."),
    ],
    retenir: ["IB ≈ IC / 10 pour saturer.", "RB = (Vcommande − 0,6) / IB.", "Diode de roue libre sur les charges inductives."],
  },
  {
    chapitre: 2, title: "Le suiveur d'émetteur", minutes: 7,
    goal: "Utiliser le suiveur pour fournir du courant sans perdre la tension.",
    blocs: [
      p("Relie le collecteur au +, place la charge entre l'émetteur et la masse, et attaque la base : l'émetteur **suit** la base, 0,6 V plus bas. Le gain en tension vaut presque **1**, mais le courant fourni à la charge vient de l'alimentation, pas de la source du signal."),
      sch("bjt-suiveur"),
      f("Vs = Ve − 0,6 V", "tant que le transistor conduit"),
      li(
        "**Impédance d'entrée** : la source ne voit que le courant de base, β fois plus petit. Une charge RE vue depuis la base vaut **(β + 1) × RE**.",
        "**Impédance de sortie** : la sortie se comporte comme une source de faible résistance : **Rsource / (β + 1)** (plus re, voir 2.3).",
        "C'est donc un **adaptateur d'impédance** : une source faible (un capteur, un pont diviseur) peut piloter une charge lourde.",
      ),
      ex("Pont diviseur + suiveur", "Pont de 10 kΩ / 10 kΩ sur 12 V : 6 V à vide", "Charge de 100 Ω directement : le pont s'effondre", "Avec un suiveur : la charge voit (β + 1) × 100 ≈ 15 kΩ depuis le pont, qui reste vers 5,5 V ; la sortie donne ≈ 4,9 V sous 49 mA"),
      att("Un suiveur NPN ne sait que **fournir** du courant (pousser). Si la charge doit en absorber, ou si la sortie descend sous la base − 0,6 V, il se bloque : le signal est écrêté. Le **push-pull** (2.4) règle ce problème."),
      chk("Base à 5 V, RE = 1 kΩ. Courant d'émetteur ?", ["4,4 mA", "5 mA", "44 mA", "0,6 mA"], 0, "IE = (5 − 0,6) / 1 000 = 4,4 mA."),
      chk("Quel est le gain en tension d'un suiveur ?", ["Presque 1", "β", "RC / RE", "0"], 0, "Il recopie la tension ; il gagne en courant."),
    ],
    retenir: ["Vs = Ve − 0,6 V, gain ≈ 1.", "Zin ≈ β RE, Zout ≈ Rs / β.", "Ne fait que pousser : écrêtage côté bas."],
  },
  {
    chapitre: 2, title: "La source de courant", minutes: 7,
    goal: "Imposer un courant constant dans une charge, quelle que soit sa résistance.",
    blocs: [
      p("Fixe la **tension de base** (pont diviseur ou zener), place une résistance **RE** sous l'émetteur et la charge dans le collecteur. L'émetteur est à VB − 0,6 V, donc le courant d'émetteur vaut (VB − 0,6) / RE, et le collecteur reçoit presque le même courant, **quelle que soit la charge**."),
      sch("bjt-source"),
      f("IC ≈ (VB − 0,6) / RE"),
      li(
        "La charge peut varier de 0 Ω à une valeur maximale : la **compliance**. Il faut garder le transistor hors saturation : VC ≥ VE + 0,2 V environ.",
        "La source est meilleure si VE est grand devant les variations de VBE (quelques dizaines de mV) : on vise **VE ≥ 1 V**.",
        "C'est le circuit idéal pour **alimenter des LED** en série, charger un condensateur à vitesse constante (rampe linéaire) ou polariser un amplificateur.",
      ),
      ex("Trois LED à 20 mA sur 12 V", "Zener 3,3 V sur la base : VE = 2,7 V", "RE = 2,7 / 0,02 = 135 Ω → **130 Ω**", "Compliance : 12 − 2,7 − 0,2 = 9,1 V, assez pour trois LED rouges (6 V)"),
      chk("Base à 3,6 V, RE = 300 Ω. Courant ?", ["10 mA", "12 mA", "3 mA", "1,2 mA"], 0, "IE = 3 / 300 = 10 mA."),
      chk("Que se passe-t-il si la charge est trop grande pour la compliance ?", ["Le transistor sature et le courant chute", "Le courant augmente", "Rien", "Le transistor se bloque à l'envers"], 0, "Plus de marge de tension : la source ne peut plus imposer son courant."),
      tip("Une variante très utilisée : remplacer la zener par **deux diodes en série** (1,2 V) : VE ≈ 0,6 V, et les dérives thermiques de VBE et des diodes se compensent en partie."),
    ],
    retenir: ["IC = (VB − 0,6) / RE.", "Indépendant de la charge, dans la limite de la compliance.", "LED, rampes, polarisation."],
  },
  {
    chapitre: 2, title: "L'amplificateur à émetteur commun", minutes: 8,
    goal: "Calculer le gain et la polarisation d'un étage amplificateur de tension.",
    blocs: [
      p("Ajoute une résistance **RC** dans le collecteur d'une source de courant : une petite variation de la tension de base fait varier le courant (ΔIE = ΔVB / RE), donc la tension de collecteur (ΔVC = −RC × ΔIC). Le **gain en tension** vaut donc :"),
      f("G = ΔVs / ΔVe ≈ − RC / RE", "le signe − : la sortie est inversée"),
      sch("bjt-ec"),
      li(
        "**Polarisation** : on choisit d'abord le courant de repos IC, puis RC pour placer le collecteur vers **VCC / 2** (même marge vers le haut et vers le bas), puis RE pour le gain, puis le pont R1 / R2 pour fixer VB = VE + 0,6 V.",
        "Le pont doit être **raide** : son courant doit être grand devant IB (au moins 10 fois), soit R2 ≤ β RE / 10.",
        "Un **condensateur de liaison** à l'entrée laisse passer le signal et bloque le continu, pour ne pas déranger la polarisation. Il forme un passe-haut avec l'impédance d'entrée : fc = 1 / (2π R C).",
      ),
      ex("Étage de gain 10 sur 15 V", "IC = 1 mA ; VC au repos 7,5 V → RC = 7,5 kΩ", "Gain 10 → RE = 750 Ω ; VE = 0,75 V, VB = 1,35 V", "Pont : R2 = 10 kΩ, R1 ≈ 100 kΩ (≈ 1,36 V)"),
      sch("bjt-ampli-ac"),
      chk("RC = 10 kΩ, RE = 1 kΩ. Gain ?", ["−10", "+10", "−1", "−11"], 0, "G ≈ −RC / RE = −10."),
      chk("Pourquoi placer le collecteur au repos vers VCC / 2 ?", ["Pour une excursion maximale sans écrêtage", "Pour réduire le gain", "Pour bloquer le transistor", "Pour supprimer RE"], 0, "La sortie peut monter et descendre autant avant d'écrêter."),
      att("Sans RE (émetteur à la masse), le gain dépend de re = 25 mV / IC : il est énorme, instable et non linéaire (voir 2.3)."),
    ],
    retenir: ["G ≈ −RC / RE.", "VC au repos ≈ VCC / 2.", "Pont raide, condensateur de liaison."],
  },
  {
    chapitre: 2, title: "Déphaseur et transconductance", minutes: 5,
    goal: "Voir le transistor comme un convertisseur tension → courant.",
    blocs: [
      p("Avec **RC = RE**, l'étage fournit deux sorties de même amplitude et de **signes opposés** : le collecteur (gain −1) et l'émetteur (gain +1). C'est le **déphaseur** (phase splitter), qui servait à attaquer les étages push-pull."),
      sch("bjt-phase"),
      p("On peut aussi lire l'émetteur commun autrement : la tension d'entrée fixe un **courant** de collecteur, ΔIC = ΔVe / RE. Le transistor est un **transconducteur** : une tension en entrée, un courant en sortie. Le gain en tension n'est que ce courant multiplié par la résistance de charge."),
      f("gm = ΔIC / ΔVe = 1 / RE   ·   G = − gm × RC"),
      chk("Déphaseur avec RC = RE : les deux sorties sont…", ["De même amplitude et de signes opposés", "Identiques", "De gain 10", "Continues"], 0, "Collecteur : −1, émetteur : +1."),
      chk("Que fournit un transconducteur ?", ["Un courant commandé par une tension", "Une tension commandée par un courant", "De la puissance gratuite", "Un signal carré"], 0, "C'est l'unité de gm : des ampères par volt (siemens)."),
    ],
    retenir: ["RC = RE : deux sorties opposées.", "Transistor = transconducteur.", "G = −gm × RC."],
  },
];
