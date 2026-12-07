import type { Fiche } from "../niveau-1/cours";
import { att, chk, ex, f, li, p, sch, tip } from "../niveau-1/fiches/kit";

/** 2.3 Le modèle d'Ebers et Moll appliqué aux circuits de base. */
export const S23: Fiche[] = [
  {
    chapitre: 3, title: "Le transistor est commandé en tension", minutes: 7,
    goal: "Passer de IC = β IB à la loi exponentielle d'Ebers et Moll.",
    blocs: [
      p("Le modèle « IC = β IB » suffit pour polariser, mais il cache la vraie nature du transistor : c'est la **tension base-émetteur** qui fixe le courant de collecteur, selon une loi **exponentielle**, comme dans une diode."),
      f("IC = IS × (e^(VBE / VT) − 1)", "VT = kT / q ≈ 25 mV à température ambiante ; IS : quelques 10⁻¹⁴ A"),
      sch("bjt-ebers"),
      li(
        "Le courant de base n'est qu'une conséquence : IB = IC / β. Le gain β n'intervient plus dans la relation principale.",
        "**60 mV par décade** : multiplier IC par 10 demande d'augmenter VBE d'environ 60 mV.",
        "**Dérive thermique** : à courant constant, VBE baisse d'environ **2,1 mV par °C**.",
        "**Effet Early** : IC augmente légèrement avec VCE ; on le modélise par une tension d'Early VA (50 à 200 V).",
      ),
      ex("Ordre de grandeur", "À IC = 1 mA, VBE ≈ 0,62 V", "À IC = 10 mA : ≈ 0,68 V", "À IC = 100 µA : ≈ 0,56 V"),
      chk("Pour multiplier IC par 100, de combien augmenter VBE ?", ["Environ 120 mV", "Environ 6 mV", "0,6 V", "100 mV par mA"], 0, "Deux décades × 60 mV."),
      chk("À courant constant, le transistor chauffe de 20 °C. VBE…", ["Baisse d'environ 42 mV", "Monte de 42 mV", "Ne bouge pas", "Double"], 0, "−2,1 mV/°C × 20."),
    ],
    retenir: ["IC = IS e^(VBE/VT).", "60 mV par décade, −2,1 mV/°C.", "β : conséquence, pas commande."],
  },
  {
    chapitre: 3, title: "La résistance d'émetteur intrinsèque re", minutes: 7,
    goal: "Calculer re et l'utiliser dans les gains.",
    blocs: [
      p("Dérive la loi d'Ebers et Moll : une petite variation de VBE fait varier IC de ΔIC = ΔVBE × IC / VT. Vu de l'émetteur, tout se passe comme si une petite résistance **re** était en série dans l'émetteur :"),
      f("re = VT / IC ≈ 25 mV / IC", "re = 25 Ω à 1 mA, 2,5 Ω à 10 mA"),
      f("gm = 1 / re = IC / VT", "la transconductance du transistor seul"),
      li(
        "**Émetteur commun avec RE** : le vrai gain est G = −RC / (RE + re). Avec RE = 1 kΩ et re = 25 Ω, la correction est de 2,5 %.",
        "**Émetteur à la masse** (RE = 0 ou découplée) : G = −RC / re = −gm RC. À 1 mA et RC = 10 kΩ : gain de 400 !",
        "**Suiveur** : impédance de sortie = re + Rsource / (β + 1).",
      ),
      att("Le gain −RC / re est **instable** (re dépend de IC, donc de la température et du point de repos) et **non linéaire** : re change pendant l'alternance du signal, ce qui déforme les grands signaux. On garde toujours un peu de RE non découplée."),
      ex("Gain d'un étage à 2 mA", "re = 25 / 2 = 12,5 Ω", "RC = 4,7 kΩ, RE = 220 Ω", "G = −4 700 / (220 + 12,5) ≈ −20,2"),
      chk("re à IC = 5 mA ?", ["5 Ω", "125 Ω", "0,2 Ω", "25 Ω"], 0, "25 mV / 5 mA = 5 Ω."),
      chk("Émetteur découplé, IC = 1 mA, RC = 5 kΩ. Gain ?", ["≈ −200", "≈ −5", "≈ −1", "≈ −5 000"], 0, "−RC / re = −5 000 / 25."),
    ],
    retenir: ["re = 25 mV / IC.", "G = −RC / (RE + re).", "Sans RE : gain énorme mais instable."],
  },
  {
    chapitre: 3, title: "Polariser de façon stable", minutes: 7,
    goal: "Concevoir une polarisation qui résiste à β et à la température.",
    blocs: [
      p("Un transistor qui chauffe voit son VBE baisser ; si sa base est à tension fixe et son émetteur à la masse, son courant monte, il chauffe plus… c'est l'**emballement thermique**."),
      sch("bjt-temp"),
      li(
        "**Remède principal : RE**. Si VE vaut au moins 1 V, une dérive de quelques dizaines de mV de VBE ne change IC que de quelques %.",
        "**Pont de base raide** : courant du pont ≥ 10 × IB, pour que β ne déplace pas VB.",
        "**Polarisation par contre-réaction collecteur-base** : une résistance du collecteur vers la base ; si IC monte, VC baisse et réduit le courant de base.",
        "**Compensation par diode** : une diode dans le pont de base dérive comme VBE et l'annule.",
      ),
      ex("Comparer deux polarisations", "Base fixée à 0,65 V, émetteur à la masse : +10 °C → VBE −21 mV → IC × 2,2 !", "Base à 1,6 V, RE = 1 kΩ : +10 °C → IC passe de 1,00 à 1,02 mA"),
      chk("Pourquoi viser VE ≥ 1 V ?", ["Pour que les dérives de VBE deviennent négligeables", "Pour augmenter le gain", "Pour saturer", "Pour économiser RE"], 0, "21 mV sur 1 V, c'est 2 % ; sur 0 V, c'est l'emballement."),
      chk("Un pont de base raide, c'est…", ["Un pont dont le courant est grand devant IB", "Un pont de 1 MΩ", "Un pont sans R2", "Un pont avec une zener"], 0, "Ainsi le courant de base ne déplace pas le point milieu."),
    ],
    retenir: ["Emballement thermique sans RE.", "VE ≥ 1 V, pont raide.", "Contre-réaction ou diode de compensation."],
  },
  {
    chapitre: 3, title: "Effet Miller et limites en fréquence", minutes: 5,
    goal: "Comprendre pourquoi un étage à gain élevé perd ses aigus.",
    blocs: [
      p("Entre collecteur et base existe une petite capacité **Ccb** (quelques pF). Dans un émetteur commun de gain −G, elle est vue depuis l'entrée comme une capacité **(G + 1) fois plus grande** : c'est l'**effet Miller**. Avec la résistance de source, elle forme un passe-bas."),
      f("C Miller = Ccb × (1 + G)"),
      li(
        "Exemple : Ccb = 4 pF, gain 100 → 404 pF vus de l'entrée ; avec une source de 10 kΩ, fc ≈ 1 / (2π × 10 k × 404 p) ≈ 39 kHz.",
        "Remèdes : source de faible impédance (un suiveur devant), ou montage **cascode** (2.4) qui fixe la tension de collecteur du transistor d'entrée.",
        "Un suiveur n'a pas d'effet Miller : son gain vaut 1.",
      ),
      chk("Ccb = 2 pF, gain 50. Capacité vue de l'entrée ?", ["102 pF", "2 pF", "100 pF", "52 pF"], 0, "2 × (1 + 50) = 102 pF."),
      tip("Retiens l'idée : **une capacité entre entrée et sortie d'un amplificateur inverseur est multipliée par le gain**. On la retrouvera dans la compensation des amplis opérationnels (niveau 4)."),
    ],
    retenir: ["C Miller = Ccb (1 + G).", "Passe-bas avec la source.", "Cascode ou source basse impédance."],
  },
];

/** 2.4 Quelques blocs d'amplification. */
export const S24: Fiche[] = [
  {
    chapitre: 4, title: "Le push-pull", minutes: 7,
    goal: "Fournir et absorber du courant avec deux suiveurs complémentaires.",
    blocs: [
      p("Un suiveur NPN ne sait que pousser. En lui associant un suiveur **PNP** qui tire, on obtient un étage qui fournit et absorbe le courant, alimenté en ±VCC : le **push-pull**, base de tous les amplificateurs audio."),
      sch("bjt-pushpull"),
      li(
        "Sans précaution, entre −0,6 V et +0,6 V aucun transistor ne conduit : c'est la **distorsion de croisement**, très audible à faible volume.",
        "Remède : **polariser les bases** avec deux diodes (ou un multiplicateur de VBE) pour que les deux transistors conduisent déjà un peu au repos : **classe AB**.",
        "Des petites résistances d'émetteur (0,1 à 1 Ω) stabilisent le courant de repos contre l'emballement thermique.",
      ),
      ex("Puissance dans un haut-parleur", "±15 V, HP de 8 Ω, crête de sortie ≈ 13 V", "P = U²eff / R = (13 / √2)² / 8 ≈ 10,6 W"),
      chk("Comment s'appelle le défaut d'un push-pull sans polarisation ?", ["La distorsion de croisement", "L'effet Miller", "La saturation", "L'emballement"], 0, "La zone morte de ±0,6 V autour de zéro."),
      chk("Que font les deux diodes entre les bases ?", ["Elles pré-polarisent les transistors pour supprimer la zone morte", "Elles redressent le signal", "Elles protègent le haut-parleur", "Elles réduisent la puissance"], 0, "Chaque base est décalée de 0,6 V : les transistors sont au bord de la conduction."),
    ],
    retenir: ["NPN pousse, PNP tire.", "Distorsion de croisement.", "Classe AB : diodes de polarisation."],
  },
  {
    chapitre: 4, title: "Darlington et bootstrap", minutes: 6,
    goal: "Multiplier le gain en courant et relever l'impédance d'entrée.",
    blocs: [
      p("Deux transistors dont le premier attaque la base du second forment un **Darlington** : les gains se multiplient. Le prix : deux VBE en série (≈ 1,2 V) et une tension de saturation plus élevée (≈ 0,8 V)."),
      sch("bjt-darlington"),
      f("β total ≈ β1 × β2", "100 × 100 = 10 000"),
      li(
        "Idéal pour commander une charge de plusieurs ampères depuis quelques dizaines de µA (TIP120, ULN2003 qui en contient sept).",
        "La variante **Sziklai** (NPN + PNP) n'a qu'une seule chute de VBE.",
        "Le **bootstrap** consiste à réinjecter le signal de sortie (en phase) au pied des résistances de polarisation : elles ne « voient » presque plus de variation, et l'impédance d'entrée du suiveur devient très grande.",
      ),
      chk("β1 = 50, β2 = 200. Gain du Darlington ?", ["10 000", "250", "150", "4"], 0, "Les gains se multiplient."),
      chk("Inconvénient du Darlington en commutation ?", ["Une chute de tension plus forte quand il est saturé", "Un gain trop faible", "Il ne conduit qu'en alternatif", "Aucun"], 0, "VCE(sat) ≈ 0,8 V : il chauffe plus qu'un transistor seul."),
    ],
    retenir: ["Darlington : β1 β2, VBE ≈ 1,2 V.", "VCE(sat) ≈ 0,8 V.", "Bootstrap : impédance d'entrée relevée."],
  },
  {
    chapitre: 4, title: "La paire différentielle", minutes: 8,
    goal: "Amplifier une différence de tensions en rejetant ce qui est commun.",
    blocs: [
      p("Deux transistors identiques dont les émetteurs sont reliés à une même **source de courant de queue** : le courant total est fixé, et il se **partage** entre les deux selon la différence V1 − V2. C'est l'étage d'entrée de tous les amplificateurs opérationnels."),
      sch("bjt-diff"),
      li(
        "**Gain différentiel** (sortie sur un collecteur) : Gdiff ≈ RC / (2 (RE + re)).",
        "**Gain de mode commun** : si V1 et V2 montent ensemble, le courant de queue ne change pas, donc la sortie non plus : le mode commun est **rejeté**.",
        "**Taux de réjection (CMRR)** : rapport des deux gains, souvent exprimé en dB. Une vraie source de courant en queue le rend excellent.",
        "Hors du petit signal, la paire **bascule** : environ ±100 mV suffisent à envoyer tout le courant d'un seul côté.",
      ),
      ex("Partage du courant", "Queue de 1 mA, V1 = V2 : 0,5 mA chacun", "V1 − V2 = +60 mV : environ 0,91 / 0,09 mA", "V1 − V2 = +120 mV : quasiment tout dans Q1"),
      chk("Pourquoi une source de courant dans la queue ?", ["Pour rejeter le mode commun", "Pour augmenter la consommation", "Pour saturer les transistors", "Pour supprimer le gain"], 0, "Le courant total ne dépend plus de la tension commune."),
      chk("Les deux entrées montent de 1 V ensemble. La sortie…", ["Ne bouge presque pas", "Monte de 1 V × gain", "Descend de 1 V", "S'inverse"], 0, "C'est le mode commun, rejeté."),
    ],
    retenir: ["Elle amplifie V1 − V2.", "Mode commun rejeté (CMRR).", "Entrée de tous les amplis-op."],
  },
  {
    chapitre: 4, title: "Miroir de courant et cascode", minutes: 7,
    goal: "Recopier un courant et isoler un transistor des variations de tension.",
    blocs: [
      p("Un transistor monté en diode (collecteur relié à la base) fixe un VBE qui correspond exactement au courant qu'on lui impose. Un second transistor identique, dont la base est reliée à la même tension, conduit **le même courant** : c'est le **miroir de courant**."),
      sch("bjt-miroir"),
      f("Icopie ≈ Iprog = (VCC − 0,6) / Rprog"),
      li(
        "Les deux transistors doivent être **appariés** et à la même température (même puce : réseaux CA3096, BCV61…).",
        "L'**effet Early** fait légèrement varier la copie avec la tension de sortie ; on améliore avec des résistances d'émetteur ou le **miroir de Wilson**.",
        "On peut multiplier le courant en mettant plusieurs transistors en parallèle côté sortie.",
        "Le **cascode** empile un transistor à base fixe au-dessus d'un étage : le transistor du bas voit une tension de collecteur constante, ce qui supprime l'effet Miller et l'effet Early. Gain conservé, bande passante élargie.",
      ),
      chk("Miroir sur 12 V, Rprog = 11,4 kΩ. Courant recopié ?", ["≈ 1 mA", "≈ 12 mA", "≈ 0,1 mA", "≈ 11 mA"], 0, "(12 − 0,6) / 11 400 ≈ 1 mA."),
      chk("Que supprime un cascode ?", ["L'effet Miller du transistor d'entrée", "Le gain", "La polarisation", "Le besoin d'alimentation"], 0, "Le collecteur du transistor d'entrée ne bouge plus."),
      tip("Un miroir sert de **charge active** à une paire différentielle : le gain monte à plusieurs centaines dans un seul étage. C'est exactement ce que fait l'entrée d'un ampli-op."),
    ],
    retenir: ["Miroir : même VBE, même courant.", "Appariement et Early.", "Cascode contre Miller."],
  },
];

/** 2.5 Contre-réaction négative. */
export const S25: Fiche[] = [
  {
    chapitre: 5, title: "Principe de la contre-réaction", minutes: 7,
    goal: "Comprendre pourquoi on sacrifie du gain contre la précision.",
    blocs: [
      p("Un amplificateur brut a un gain A grand mais mal connu (β, re, température…). On **compare** une fraction B de la sortie à l'entrée et on n'amplifie que la **différence** : la sortie se règle d'elle-même jusqu'à ce que B × Vs ≈ Ve."),
      sch("bjt-cr"),
      f("G = A / (1 + A × B)", "si A × B ≫ 1 : G ≈ 1 / B"),
      li(
        "Le gain ne dépend plus que du **réseau de retour** (des résistances précises), pas du transistor.",
        "**Désensibilisation** : si A varie de 50 %, G varie de 50 % / (1 + AB).",
        "La **distorsion** et le bruit interne sont divisés par (1 + AB), la **bande passante** est multipliée d'autant.",
        "Les **impédances** sont modifiées : selon le montage, l'impédance d'entrée est multipliée par (1 + AB) et celle de sortie divisée.",
      ),
      ex("Gain de boucle", "A = 10 000, B = 0,01", "G = 10 000 / (1 + 100) ≈ 99", "Si A tombe à 5 000 : G = 98 — moins de 1 % d'écart"),
      chk("A très grand, B = 1/20. Gain en boucle fermée ?", ["20", "1/20", "A", "21"], 0, "G ≈ 1 / B."),
      chk("Que devient la distorsion avec un gain de boucle AB = 99 ?", ["Divisée par 100", "Multipliée par 100", "Inchangée", "Nulle"], 0, "Elle est réduite d'un facteur 1 + AB."),
      att("Une contre-réaction mal conçue peut devenir **positive** à haute fréquence (déphasages internes) : l'amplificateur **oscille**. On l'étudiera en détail avec les amplis-op (compensation, niveau 4)."),
    ],
    retenir: ["G = A / (1 + AB) ≈ 1 / B.", "Précision, linéarité, bande passante.", "Attention aux oscillations."],
  },
  {
    chapitre: 5, title: "Contre-réaction dans les étages à transistor", minutes: 7,
    goal: "Reconnaître la contre-réaction déjà présente dans RE et dans un amplificateur à deux étages.",
    blocs: [
      p("Tu en utilises déjà sans le savoir : la **résistance d'émetteur** est une contre-réaction locale. Si IC augmente, VE monte, VBE diminue et IC redescend. Le gain passe de RC / re (énorme, instable) à RC / RE (petit, précis)."),
      li(
        "**Émetteur commun avec RE** : contre-réaction en série sur l'entrée (impédance d'entrée relevée).",
        "**Résistance collecteur → base** : contre-réaction parallèle (impédance d'entrée abaissée), stabilise la polarisation.",
        "**Ampli à deux étages** : un émetteur commun suivi d'un suiveur, avec un pont diviseur de la sortie vers l'émetteur du premier : gain ≈ 1 + R1 / R2, très stable, faible impédance de sortie.",
      ),
      f("G ≈ 1 + R1 / R2", "pont de retour R1 (vers la sortie) et R2 (vers la masse)"),
      ex("Ampli de gain 11", "R1 = 10 kΩ, R2 = 1 kΩ", "G = 1 + 10 = 11, quel que soit le transistor"),
      chk("Pont de retour 47 kΩ / 4,7 kΩ. Gain ?", ["11", "10", "0,1", "51,7"], 0, "1 + 47 / 4,7 = 11."),
      chk("Une résistance d'émetteur est une contre-réaction…", ["Négative et locale", "Positive", "Inexistante", "Uniquement thermique"], 0, "Elle s'oppose à toute variation de IC."),
      tip("C'est exactement l'idée de l'**ampli-op** : un gain A gigantesque, dompté par deux résistances. Le niveau 4 y est entièrement consacré."),
    ],
    retenir: ["RE = contre-réaction locale.", "Deux étages + pont : G ≈ 1 + R1/R2.", "Prélude aux amplis-op."],
  },
];

/** 2.6 Quelques circuits typiques. */
export const S26: Fiche[] = [
  {
    chapitre: 6, title: "Régulateur de tension à transistor", minutes: 7,
    goal: "Construire une alimentation stable avec une zener et un ballast.",
    blocs: [
      p("Une zener seule régule mal dès que la charge demande du courant : sa résistance de limitation chauffe et la tension s'effondre. En lui ajoutant un **suiveur** (le transistor **ballast**), la zener ne fournit plus que le courant de base, et le transistor délivre le courant de charge."),
      sch("bjt-regul"),
      f("Vs ≈ VZ − 0,6 V"),
      li(
        "Le transistor dissipe **(Ve − Vs) × I** : à 12 V d'entrée, 5 V de sortie et 0,5 A, c'est 3,5 W, il faut un radiateur.",
        "Pour mieux réguler, on remplace la zener seule par un **amplificateur d'erreur** qui compare une fraction de la sortie à une référence : c'est le principe de tous les régulateurs (niveau 9).",
        "Une **limitation de courant** se fait avec une petite résistance de mesure et un second transistor qui « vole » le courant de base au-delà de 0,6 V / Rmesure.",
      ),
      ex("Alimentation 5 V, 300 mA", "Zener 5,6 V : Vs ≈ 5,0 V", "Entrée 9 V : P = (9 − 5) × 0,3 = 1,2 W dans le ballast"),
      chk("Zener 6,8 V et ballast NPN. Sortie ?", ["≈ 6,2 V", "6,8 V", "7,4 V", "0,6 V"], 0, "Le suiveur retire 0,6 V."),
      chk("Limitation à 0,6 A avec un transistor de mesure : Rmesure ?", ["1 Ω", "0,1 Ω", "10 Ω", "6 Ω"], 0, "0,6 V / 0,6 A = 1 Ω."),
    ],
    retenir: ["Vs = VZ − 0,6 V.", "P ballast = (Ve − Vs) I.", "Limiteur : 0,6 V / Rmesure."],
  },
  {
    chapitre: 6, title: "Commutation : relais, moteurs, LED", minutes: 6,
    goal: "Assembler les briques pour piloter des charges réelles proprement.",
    blocs: [
      li(
        "**LED de puissance** : source de courant à transistor plutôt que résistance, pour une luminosité indépendante de la tension.",
        "**Moteur à courant continu** : transistor saturé + diode de roue libre + condensateur de 100 nF aux bornes du moteur contre les parasites de balais.",
        "**Inverser le sens** d'un moteur : un **pont en H** de quatre transistors (deux NPN, deux PNP) ; il ne faut jamais fermer les deux transistors d'une même branche : court-circuit.",
        "**Charges nombreuses** : un réseau de Darlington comme l'ULN2003 (sept canaux, diodes de roue libre intégrées).",
      ),
      att("Un transistor qui commute une charge inductive sans diode voit VCE monter à plusieurs centaines de volts à chaque coupure : il claque, souvent en court-circuit, et la charge reste alimentée en permanence."),
      chk("Dans un pont en H, que ne faut-il jamais faire ?", ["Fermer les deux transistors d'une même branche", "Commander deux transistors en diagonale", "Ajouter des diodes", "Utiliser des PNP"], 0, "C'est un court-circuit franc de l'alimentation."),
      chk("Un ULN2003 contient…", ["Sept Darlington avec diodes de roue libre", "Un ampli-op", "Un régulateur", "Sept LED"], 0, "Pratique pour piloter relais et moteurs pas à pas."),
    ],
    retenir: ["Saturer + diode de roue libre.", "Pont en H : jamais deux transistors d'une branche.", "ULN2003 pour plusieurs charges."],
  },
  {
    chapitre: 6, title: "Un amplificateur complet", minutes: 7,
    goal: "Lire le schéma d'un petit amplificateur audio à transistors.",
    blocs: [
      p("Toutes les briques du chapitre se retrouvent dans un amplificateur audio classique, de l'entrée vers le haut-parleur :"),
      li(
        "Une **paire différentielle** d'entrée, avec une source de courant de queue et un miroir en charge active.",
        "Un **étage de gain** (émetteur commun) qui fournit l'essentiel de l'amplification en tension, avec un petit condensateur de compensation (effet Miller volontaire) pour éviter les oscillations.",
        "Un **push-pull** de sortie en classe AB, polarisé par un **multiplicateur de VBE**, avec des résistances d'émetteur de 0,22 Ω.",
        "Une **contre-réaction globale** de la sortie vers l'entrée inverseuse de la paire : G ≈ 1 + R1 / R2 (souvent 20 à 30).",
      ),
      p("Cette architecture est exactement celle d'un **amplificateur opérationnel** en discret. En comprenant ce schéma, tu comprends l'intérieur de l'ampli-op du niveau 4."),
      chk("Quel bloc fixe le gain global de l'amplificateur ?", ["Le pont de contre-réaction", "Le push-pull", "La source de queue", "Le haut-parleur"], 0, "G ≈ 1 + R1 / R2, indépendamment des transistors."),
      chk("Rôle du multiplicateur de VBE ?", ["Polariser le push-pull pour supprimer la distorsion de croisement", "Augmenter la tension d'alimentation", "Filtrer les basses", "Protéger contre les courts-circuits"], 0, "Il remplace les deux diodes, avec un réglage fin du courant de repos."),
    ],
    retenir: ["Paire diff. → étage de gain → push-pull.", "Contre-réaction globale.", "C'est un ampli-op en discret."],
  },
];
