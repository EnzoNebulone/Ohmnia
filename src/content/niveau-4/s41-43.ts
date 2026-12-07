import type { Fiche } from "../niveau-1/cours";
import { att, chk, ex, f, li, p, sch, tip } from "../niveau-1/fiches/kit";

/** 4.1 L'AOP, composant parfait · 4.2 Circuits de base · 4.3 Un buffet de montages. */
export const S41: Fiche[] = [
  {
    chapitre: 1, title: "Un amplificateur de différence presque idéal", minutes: 7,
    goal: "Savoir ce qu'est un AOP, à quoi servent ses broches et pourquoi on ne l'utilise jamais seul.",
    blocs: [
      p("L'**amplificateur opérationnel** (AOP, « op-amp ») est un amplificateur intégré à **deux entrées** et **une sortie**. Il amplifie la **différence** entre son entrée **non inverseuse (+)** et son entrée **inverseuse (−)**, avec un gain énorme : de cent mille à plusieurs millions."),
      sch("aop-symbole"),
      f("Vs = A × (V+ − V−)", "A : gain en boucle ouverte, de 10⁵ à 10⁷"),
      p("Il faut aussi l'**alimenter** : deux broches, souvent **+15 V et −15 V** (alimentation symétrique), ou **+V et la masse** pour les modèles prévus en alimentation unique. Sur les schémas, on omet souvent ces broches : elles sont sous-entendues. La sortie ne peut jamais dépasser ces tensions : ce sont les **rails**."),
      li(
        "**Entrées** : elles ne consomment presque rien (de quelques pA pour un AOP à entrée JFET à quelques dizaines de nA pour un modèle bipolaire).",
        "**Sortie** : elle se comporte comme une source de tension de faible impédance, capable de fournir une vingtaine de mA.",
        "**Boîtier** : le DIP-8 du TL071 ou du µA741 met l'entrée − en broche 2, l'entrée + en 3, la sortie en 6, le −V en 4 et le +V en 7.",
      ),
      ex("Pourquoi un gain si énorme ?", "A = 200 000, sortie limitée à ±10 V", "Il suffit de V+ − V− = 10 / 200 000 = 50 µV pour saturer", "Seul, l'AOP est inutilisable en amplificateur : il ne sert qu'à comparer", "Le gain énorme est une réserve qu'on « dépense » avec la contre-réaction"),
      chk("Que fait un AOP sans aucun composant autour ?", ["Il compare ses deux entrées et sature d'un côté ou de l'autre", "Il amplifie proprement par 100 000", "Il suit son entrée +", "Il oscille toujours"], 0, "50 µV de différence suffisent à l'envoyer contre un rail."),
      chk("Sur un TL071 en DIP-8, la sortie est la broche…", ["6", "2", "3", "7"], 0, "2 = −, 3 = +, 6 = sortie, 4 = −V, 7 = +V."),
      tip("Pense à l'AOP comme à un **servomoteur** : il pousse sa sortie dans le sens qui annule la différence entre ses entrées, si on lui en donne le moyen."),
    ],
    retenir: ["Vs = A × (V+ − V−), A gigantesque.", "La sortie reste entre les rails.", "Seul, c'est un comparateur."],
  },
  {
    chapitre: 1, title: "Les deux règles d'or", minutes: 8,
    goal: "Analyser n'importe quel montage à AOP avec deux règles simples.",
    blocs: [
      p("Le secret de l'AOP est la **contre-réaction** : on ramène une partie de la sortie sur l'entrée **−**. Si la sortie monte trop, l'entrée − monte, la différence diminue, et la sortie redescend. L'AOP trouve tout seul l'équilibre où ses deux entrées sont **au même potentiel**."),
      sch("aop-regles"),
      li(
        "**Règle 1 (tension)** : en contre-réaction, la sortie fait tout pour que **V+ = V−**.",
        "**Règle 2 (courant)** : les entrées **ne consomment aucun courant**.",
      ),
      p("Ces deux règles suffisent pour calculer presque tous les montages. La première n'est vraie que si la sortie **peut** atteindre l'équilibre (elle n'est pas saturée contre un rail) et si la boucle passe bien par l'entrée **−**. La seconde est vraie en toute circonstance, à quelques nA près."),
      att("Une réaction vers l'entrée **+** (réaction positive) n'équilibre rien : elle pousse la sortie encore plus loin. C'est le principe des comparateurs à hystérésis, pas des amplificateurs."),
      ex("Le suiveur, avec les règles", "La sortie est reliée à l'entrée − : V− = Vs", "L'entrée + reçoit Ve : V+ = Ve", "Règle 1 : Vs = Ve", "Règle 2 : la source de Ve ne fournit aucun courant"),
      chk("Un AOP en contre-réaction, non saturé : que vaut V+ − V− ?", ["≈ 0", "≈ Vs", "≈ la moitié de l'alimentation", "≈ 0,6 V"], 0, "C'est la règle 1."),
      chk("La règle « V+ = V− » est fausse quand…", ["La sortie est saturée contre un rail", "Le gain est inférieur à 10", "Les résistances sont grandes", "On travaille en continu"], 0, "La sortie ne peut plus bouger pour rétablir l'équilibre."),
      tip("Méthode : écris V− et V+ en fonction des composants, pose V+ = V−, et applique la loi des nœuds sur l'entrée − sans courant vers l'AOP."),
    ],
    retenir: ["Contre-réaction sur l'entrée −.", "Règle 1 : V+ = V−.", "Règle 2 : aucun courant dans les entrées."],
  },
  {
    chapitre: 1, title: "Le comparateur : l'AOP sans contre-réaction", minutes: 6,
    goal: "Utiliser un AOP pour comparer une tension à un seuil et piloter une LED.",
    blocs: [
      p("Sans contre-réaction, l'AOP est un **comparateur** : si V+ > V−, la sortie part vers le rail haut ; sinon vers le rail bas. Avec une référence sur une entrée et le signal sur l'autre, on obtient un **détecteur de seuil**."),
      sch("aop-saturation"),
      li(
        "La référence vient souvent d'un **pont de deux résistances** (ou d'une zener pour plus de précision).",
        "La sortie ne monte pas exactement jusqu'aux rails : un TL071 reste à environ **1,5 V** de chaque rail, un LM358 descend jusqu'à **0 V** mais reste à 1,5 V du +, un AOP **rail à rail** s'en approche à quelques dizaines de mV.",
        "Une entrée qui n'est reliée à rien **flotte** : le comparateur basculera au hasard. Il faut toujours une résistance qui ramène l'entrée à un potentiel connu.",
      ),
      ex("Alarme de porte sur 9 V avec un LM358", "Référence : deux 10 kΩ → V− = 4,5 V", "Contact fermé : V+ = 9 V > 4,5 V → sortie ≈ 7,5 V", "LED rouge (2 V) et 470 Ω : (7,5 − 2) / 470 ≈ 12 mA", "Contact ouvert : 100 kΩ vers la masse → V+ = 0 → sortie ≈ 0, LED éteinte"),
      att("Un AOP n'est pas fait pour être un comparateur rapide : il met plusieurs µs à sortir de saturation. Pour des signaux rapides, on prend un vrai comparateur (LM393, voir 4.7)."),
      chk("Un LM358 alimenté en 0/9 V, sortie au niveau haut, donne environ…", ["7,5 V", "9 V", "4,5 V", "0,6 V"], 0, "Il reste 1,5 V sous le rail haut."),
      chk("Pourquoi relier l'entrée du comparateur à la masse par une résistance ?", ["Pour qu'elle ne flotte pas quand le contact est ouvert", "Pour limiter le courant de sortie", "Pour augmenter le gain", "Pour protéger la LED"], 0, "Une entrée en l'air capte n'importe quoi."),
    ],
    retenir: ["Sans contre-réaction : comparateur.", "Sortie limitée par les rails et la marge du modèle.", "Jamais d'entrée en l'air."],
  },
];

export const S42: Fiche[] = [
  {
    chapitre: 2, title: "L'amplificateur inverseur", minutes: 9,
    goal: "Calculer le gain et la résistance d'entrée d'un inverseur, et comprendre la masse virtuelle.",
    blocs: [
      p("Dans l'**inverseur**, l'entrée + est à la masse et le signal arrive sur l'entrée − à travers **R1**. Une résistance **Rf** relie la sortie à l'entrée −. D'après la règle 1, l'entrée − reste à 0 V : c'est une **masse virtuelle**."),
      sch("aop-inverseur"),
      p("Le courant d'entrée vaut I = Ve / R1. Il ne peut pas entrer dans l'AOP (règle 2) : il traverse donc Rf, et la sortie doit descendre de Rf × I sous la masse virtuelle."),
      f("Vs = −(Rf / R1) × Ve", "gain = −Rf / R1, signe moins = opposition de phase"),
      f("Rentrée = R1", "la source voit R1 reliée à une masse (virtuelle)"),
      ex("Préampli de micro, gain −10", "Le micro veut voir au moins 10 kΩ → R1 = 10 kΩ", "Gain 10 → Rf = 100 kΩ", "Micro 0,2 V crête → sortie 2 V crête, inversée", "Avec R1 = 1 kΩ, le gain serait le même mais le micro verrait 1 kΩ"),
      att("Le gain ne dépend que du **rapport** des résistances, mais la résistance d'entrée dépend de **R1** seule. Choisir R1 trop petite charge la source ; trop grande (plusieurs MΩ), on récolte du bruit et des erreurs de courant de polarisation."),
      chk("R1 = 4,7 kΩ, Rf = 47 kΩ, Ve = 0,3 V. Vs = ?", ["−3 V", "3 V", "−3,3 V", "0,3 V"], 0, "Gain −10."),
      chk("Que vaut la tension sur l'entrée − d'un inverseur en fonctionnement ?", ["≈ 0 V", "Ve", "Vs", "Ve / 2"], 0, "Masse virtuelle : V− = V+ = 0."),
      tip("Pour atténuer sans inverser… on ne peut pas avec un seul inverseur, mais on peut avoir un gain inférieur à 1 en prenant Rf < R1."),
    ],
    retenir: ["Gain −Rf / R1.", "Entrée − = masse virtuelle.", "Rentrée = R1."],
  },
  {
    chapitre: 2, title: "Le non-inverseur et le suiveur", minutes: 8,
    goal: "Amplifier sans inverser et sans charger la source.",
    blocs: [
      p("Le signal arrive cette fois directement sur l'entrée **+**. La sortie revient sur l'entrée − par un **pont** Rf / R1. L'AOP ajuste la sortie jusqu'à ce que le milieu du pont soit à Ve."),
      sch("aop-noninv"),
      f("Vs = (1 + Rf / R1) × Ve", "gain toujours ≥ 1, en phase"),
      p("La source attaque l'entrée + : elle ne fournit **aucun courant**. Le non-inverseur a une résistance d'entrée quasi infinie (des GΩ, voire des TΩ pour un AOP à entrée JFET). C'est l'ampli idéal pour un capteur fragile."),
      sch("aop-suiveur"),
      p("Avec Rf = 0 (un fil) et sans R1, le gain vaut 1 : c'est le **suiveur** (« buffer »). Il ne gagne rien en tension, mais il transforme une source incapable de fournir du courant en une source qui en fournit."),
      ex("Capteur de 0,5 V crête, gain 11", "1 + Rf / R1 = 11 → Rf / R1 = 10", "R1 = 1 kΩ, Rf = 10 kΩ", "Sortie : 5,5 V crête, en phase", "Le capteur ne débite rien"),
      chk("R1 = 1 kΩ, Rf = 4,7 kΩ. Gain du non-inverseur ?", ["5,7", "4,7", "−4,7", "0,21"], 0, "1 + 4,7 / 1."),
      chk("Pourquoi un suiveur derrière un pont de 100 kΩ ?", ["Pour alimenter une charge sans écraser la tension du pont", "Pour doubler la tension", "Pour inverser le signal", "Pour filtrer le bruit"], 0, "Le pont ne fournit presque rien ; le suiveur fournit le courant."),
      tip("Un non-inverseur ne peut pas avoir un gain inférieur à 1. Pour atténuer en phase : un pont diviseur, puis un suiveur."),
    ],
    retenir: ["Gain 1 + Rf / R1, en phase.", "Entrée quasi infinie.", "Suiveur = gain 1, tampon de courant."],
  },
  {
    chapitre: 2, title: "Ce que la contre-réaction achète", minutes: 7,
    goal: "Comprendre pourquoi on sacrifie le gain énorme de l'AOP.",
    blocs: [
      p("Un AOP a un gain de 200 000, mais ce gain varie d'un exemplaire à l'autre, avec la température, avec la fréquence. La contre-réaction échange ce gain énorme et capricieux contre un gain **modeste et précis**, fixé par deux résistances."),
      f("G = A / (1 + A × B)  ≈ 1 / B si A × B ≫ 1", "B : fraction de la sortie renvoyée sur l'entrée −"),
      li(
        "**Gain stable** : il ne dépend que de résistances à 1 %.",
        "**Distorsion réduite** : les défauts de l'AOP sont divisés par le gain de boucle A × B.",
        "**Impédances améliorées** : la sortie paraît des centaines de fois moins résistive, l'entrée du non-inverseur des centaines de fois plus grande.",
        "**Bande passante élargie** : on verra en 4.4 que gain × bande ≈ constante.",
      ),
      ex("Combien d'erreur ?", "Non-inverseur de gain 10 : B = 0,1", "A = 200 000 : A × B = 20 000", "G = 200 000 / 20 001 = 9,9995", "Erreur 0,005 % : bien moins que la tolérance des résistances"),
      chk("Le « gain de boucle » A × B vaut 20 000. L'erreur de gain est d'environ…", ["1 / 20 000", "20 000 %", "B", "Nulle"], 0, "Erreur relative ≈ 1 / (A × B)."),
      chk("Que se passe-t-il si A est divisé par deux (autre exemplaire) dans un ampli de gain 10 ?", ["Le gain bouge de quelques millionièmes", "Le gain passe à 5", "Le gain double", "L'AOP sature"], 0, "Tant que A × B ≫ 1, G ≈ 1 / B."),
    ],
    retenir: ["G ≈ 1 / B.", "Précision, linéarité, impédances.", "On dépense le gain en boucle ouverte."],
  },
];

export const S43: Fiche[] = [
  {
    chapitre: 3, title: "Additionner et soustraire", minutes: 9,
    goal: "Mélanger des signaux et mesurer une différence de tensions.",
    blocs: [
      p("Sur la masse virtuelle d'un inverseur, on peut faire arriver **plusieurs** résistances : chaque entrée injecte son courant V / R, et Rf convertit la somme en tension. C'est le **sommateur** des tables de mixage."),
      sch("aop-sommateur"),
      f("Vs = −Rf × (V1 / R1 + V2 / R2 + V3 / R3)", "les entrées ne se gênent pas : la masse virtuelle les isole"),
      ex("Convertisseur numérique-analogique 2 bits", "Bit fort par R = 33 kΩ, bit faible par 2R ≈ 68 kΩ", "Chaque bit applique 5 V ou 0 V", "Rf = 15 kΩ : pas = 5 × 15 / 68 ≈ 1,1 V", "Sorties : 0 ; −1,1 ; −2,2 ; −3,3 V : quatre niveaux réguliers"),
      sch("aop-difference"),
      p("L'**amplificateur de différence** combine un inverseur (sur V1) et un non-inverseur (sur V2) avec un pont d'entrée. Si les quatre résistances sont appariées deux à deux, seule la différence passe : une tension **commune** aux deux entrées est rejetée."),
      f("Vs = (Rf / R1) × (V2 − V1)", "rejet du mode commun limité par l'appariement des résistances"),
      att("Avec des résistances à 1 %, le mode commun n'est rejeté qu'à environ 1 / 50. Pour mesurer quelques mV sur 5 V de mode commun, il faut des résistances appariées à 0,01 % ou un amplificateur d'instrumentation (4.7)."),
      chk("Sommateur, Rf = 10 kΩ, V1 = 1 V sur 10 kΩ, V2 = 1 V sur 5 kΩ. Vs = ?", ["−3 V", "−2 V", "+3 V", "−1,5 V"], 0, "−10k × (1/10k + 1/5k) = −3 V."),
      chk("Amplificateur de différence, Rf / R1 = 10, V2 = 2,55 V, V1 = 2,50 V. Vs = ?", ["0,5 V", "5 V", "−0,5 V", "25,5 V"], 0, "10 × 0,05 V."),
    ],
    retenir: ["Sommateur : courants additionnés sur la masse virtuelle.", "Différence : (Rf / R1) × (V2 − V1).", "Appariement = rejet du mode commun."],
  },
  {
    chapitre: 3, title: "Intégrer et dériver", minutes: 9,
    goal: "Transformer un carré en triangle et comprendre le piège de la dérive.",
    blocs: [
      p("Remplaçons Rf par un **condensateur**. Le courant Ve / R charge C, et la sortie, qui suit la tension de C (au signe près), devient l'**intégrale** de l'entrée : une tension constante donne une **rampe**."),
      sch("aop-integrateur"),
      f("Vs = −(1 / RC) × ∫ Ve dt", "pente = −Ve / RC"),
      ex("Carré ±1 V à 500 Hz → triangle de 2 V crête à crête", "Une demi-période dure 1 ms", "La sortie varie de Ve × T/2 / RC = 1 × 1 ms / RC", "On veut 2 V : RC = 0,5 ms", "R = 22 kΩ, C = 22 nF → 0,48 ms → 2,07 V"),
      att("Le moindre décalage d'entrée (quelques mV) est intégré lui aussi : la sortie dérive lentement jusqu'au rail. On place une **grande résistance** (10 à 100 fois R) en parallèle sur C : l'intégrateur reste parfait aux fréquences utiles et retrouve un gain fini en continu."),
      p("Inversement, un condensateur en entrée et une résistance en contre-réaction donnent un **dérivateur** : Vs = −RC × dVe/dt. En pratique il amplifie surtout le bruit haute fréquence ; on lui ajoute une petite résistance en série avec C pour le calmer."),
      chk("Ve = +2 V constant, R = 10 kΩ, C = 1 µF. Pente de la sortie ?", ["−200 V/s", "+200 V/s", "−20 V/s", "−2 V/s"], 0, "−Ve / RC = −2 / 0,01."),
      chk("Pourquoi une résistance en parallèle sur le condensateur d'un intégrateur ?", ["Pour éviter que la sortie dérive jusqu'au rail", "Pour augmenter la pente", "Pour protéger le condensateur", "Pour rendre l'entrée non inverseuse"], 0, "Elle limite le gain en continu."),
    ],
    retenir: ["Intégrateur : C en contre-réaction.", "Pente = Ve / RC.", "Grande R en parallèle contre la dérive."],
  },
  {
    chapitre: 3, title: "Le trigger de Schmitt", minutes: 8,
    goal: "Ajouter de l'hystérésis à un comparateur pour qu'il ne tremble pas.",
    blocs: [
      p("Un comparateur simple qui reçoit un signal lent et bruité bascule des dizaines de fois au passage du seuil. Le remède : une **réaction positive**. Un pont R1, R2 renvoie une fraction de la sortie sur l'entrée + : le seuil dépend de l'état de la sortie."),
      sch("aop-schmitt"),
      f("Vt = ±Vsat × R1 / (R1 + R2)", "trigger inverseur, signal sur l'entrée −"),
      li(
        "Sortie haute : le seuil est +Vt. Il faut que l'entrée **dépasse** +Vt pour basculer.",
        "Sortie basse : le seuil devient −Vt. Il faut **redescendre** sous −Vt pour revenir.",
        "Entre les deux seuils, la sortie **garde son état** : c'est une mémoire d'un bit, et le bruit inférieur à 2 Vt n'a plus d'effet.",
      ),
      ex("Seuils de ±1 V avec un TL071 en ±12 V", "Vsat ≈ 10,5 V", "R1 / (R1 + R2) = 1 / 10,5", "R1 = 10 kΩ, R2 = 100 kΩ → ±0,95 V", "Un triangle de ±3 V fait basculer la sortie deux fois par période"),
      chk("R1 = 22 kΩ, R2 = 100 kΩ, Vsat = 10,5 V. Seuils ?", ["±1,9 V", "±2,3 V", "±0,95 V", "±10,5 V"], 0, "10,5 × 22 / 122."),
      chk("Que fait la sortie quand l'entrée est entre les deux seuils ?", ["Elle garde son état précédent", "Elle vaut 0", "Elle oscille", "Elle suit l'entrée"], 0, "C'est l'hystérésis."),
      tip("Un trigger de Schmitt + un circuit RC = un oscillateur : c'est le montage de 4.8."),
    ],
    retenir: ["Réaction positive = deux seuils.", "Vt = Vsat × R1 / (R1 + R2).", "Immunité au bruit."],
  },
  {
    chapitre: 3, title: "Pousser plus de courant et convertir un courant", minutes: 7,
    goal: "Associer AOP et transistor, et transformer un courant en tension.",
    blocs: [
      p("Un AOP ne fournit qu'une vingtaine de mA. Pour piloter une lampe ou un moteur, on place un **transistor suiveur** dans sa boucle. L'AOP prend sa contre-réaction **sur l'émetteur** : il ajuste sa sortie de 0,65 V de plus pour compenser le VBE, qui disparaît du résultat."),
      sch("aop-booster"),
      ex("Module de 100 Ω à 5,0 V depuis 12 V", "Courant : 50 mA, bien trop pour l'AOP", "Consigne : pont 5,6 kΩ / 3,9 kΩ → 4,92 V", "Contre-réaction sur l'émetteur : la charge reçoit 4,92 V", "Contre-réaction sur la base : la charge recevrait 4,92 − 0,65 = 4,27 V"),
      sch("aop-transimp"),
      p("Une **photodiode** produit un courant proportionnel à la lumière. Branchée sur la masse virtuelle d'un inverseur sans R1, son courant traverse Rf : c'est l'**amplificateur à transimpédance**, Vs = −I × Rf. La photodiode reste à 0 V, ce qui la rend rapide et linéaire."),
      chk("Pourquoi prendre la contre-réaction sur l'émetteur du transistor ?", ["Pour que l'AOP corrige le VBE", "Pour réduire la consommation", "Pour inverser la sortie", "Pour protéger la base"], 0, "Tout ce qui est dans la boucle est corrigé."),
      chk("Photodiode de 2 µA, Rf = 1 MΩ. |Vs| = ?", ["2 V", "2 mV", "0,5 V", "20 V"], 0, "2 µA × 1 MΩ."),
    ],
    retenir: ["Transistor dans la boucle : plus de courant, VBE corrigé.", "Transimpédance : Vs = −I × Rf."],
  },
];
