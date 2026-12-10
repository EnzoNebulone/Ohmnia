/** Section 8 · La contre-réaction : un gain fixé par deux résistances. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm } from "../types";

export const BOUCLE_2: Lecon[] = [
  {
    ref: "2.8A",
    section: 8,
    title: "Mesurer la sortie pour corriger l'entrée",
    minutes: 12,
    goal: "Comprendre la contre-réaction et calculer le gain d'un amplificateur bouclé à partir de son gain propre et de la fraction ramenée.",
    ecrans: [
      notion("Le principe", [
        "On a un amplificateur de gain propre **A**, grand mais peu fiable (il dépend de β, de la température…).",
        "On ramène une fraction **B** de sa sortie et on la **soustrait** à l'entrée. L'ampli n'amplifie plus que l'**écart** entre ce qu'on veut et ce qu'il fait.",
        "Résultat : le gain bouclé vaut **G = A / (1 + A B)**. Si A B est grand, **G ≈ 1 / B** : seules comptent les résistances qui fixent B.",
      ], { schema: "bjt-cr", formule: "G = A / (1 + A B) ≈ 1 / B" }),
      calcul("A = 2 000 et B = 1/28. Quel gain bouclé ?", 2000 / (1 + 2000 / 28), "×",
        "Calcule A B, puis A / (1 + A B).",
        ["A B = 2 000 / 28 ≈ 71,4.", "G = 2 000 / 72,4 ≈ **27,6**."], { tol: 0.02 }),
      calcul("Le transistor change et A tombe à 1 000. Que devient le gain bouclé ?", 1000 / (1 + 1000 / 28), "×",
        "Même formule.",
        ["A B ≈ 35,7.", "G = 1 000 / 36,7 ≈ **27,2** : à peine 1,5 % de moins pour un gain propre divisé par deux."], { tol: 0.02 }),
      labo("La boucle", "contre-reaction", "Fais varier le gain propre A sur une large plage. Observe le gain bouclé.", { but: "stable", texte: ["Avec B = 1/28, multiplie A par 10 : le gain bouclé doit bouger de moins de 5 %."] }),
      qcm("On appelle « gain de boucle » le produit…", ["A × B", "A / B", "A + B", "1 / B"], 0,
        "A B mesure combien la boucle corrige : plus il est grand, plus G colle à 1 / B."),
      bilan(
        "Contre-réaction : on soustrait à l'entrée une fraction **B** de la sortie.",
        "**G = A / (1 + A B) ≈ 1 / B** quand le gain de boucle A B est grand.",
        "Le gain ne dépend plus des transistors, mais des résistances de la boucle.",
      ),
    ],
  },
  {
    ref: "2.8B",
    section: 8,
    title: "Ce que la boucle achète",
    minutes: 11,
    goal: "Savoir ce que la contre-réaction améliore, de combien, et ce qu'elle coûte.",
    ecrans: [
      notion("Tout est divisé par 1 + A B", [
        "Le gain bouclé est **moins sensible** aux variations du gain propre, dans le rapport 1 + A B.",
        "La **distorsion** créée dans l'ampli est divisée par 1 + A B : la boucle voit l'erreur et la corrige.",
        "L'**impédance de sortie** est divisée par 1 + A B (pour une boucle qui mesure la tension de sortie), et la **bande passante** s'élargit d'autant.",
      ]),
      calcul("L'étage de sortie seul a 4 Ω d'impédance de sortie. Gain de boucle 71. Que voit le haut-parleur ?", 4 / 72, "Ω",
        "Divise par 1 + A B.",
        ["Zout = 4 / 72.", "Zout ≈ **0,056 Ω** : le haut-parleur est tenu d'une main ferme."], { tol: 0.03 }),
      calcul("L'ampli non bouclé déforme à 5 %. Avec 1 + A B = 72, quel taux reste-t-il ?", 5 / 72, "%",
        "Divise par 1 + A B.",
        ["5 / 72.", "≈ **0,07 %** de distorsion."], { tol: 0.03 }),
      piege("Rien n'est gratuit", [
        "Tout ce que la boucle améliore se **paie en gain** : 1 + A B, c'est aussi le facteur dont on a réduit le gain.",
        "D'où l'idée : construire un ampli au gain propre **énorme**, puis en sacrifier la plus grande partie pour obtenir un gain précis, propre et stable.",
      ]),
      qcm("Pourquoi vouloir un gain propre A de plusieurs milliers si l'on ne garde qu'un gain de 28 ?", ["Pour avoir beaucoup de gain de boucle à échanger contre précision et propreté", "Pour que le volume monte plus fort", "Pour réduire la consommation", "Pour moins de transistors"], 0,
        "Le surplus de gain est la « monnaie » qui achète la qualité."),
      bilan(
        "Sensibilité, distorsion, impédance de sortie : **divisées par 1 + A B**.",
        "Bande passante élargie d'autant.",
        "Le prix : un gain bouclé bien plus faible que A.",
      ),
    ],
  },
  {
    ref: "2.8C",
    section: 8,
    title: "Boucler l'ampli",
    minutes: 13,
    goal: "Câbler la boucle de l'ampli entre la sortie et la paire d'entrée, choisir ses résistances et son condensateur.",
    ecrans: [
      notion("Le chemin complet", [
        "**Paire différentielle** (section 6) → **étage de gain** (section 5) → **push-pull** (section 7). L'ensemble a un gain propre de plusieurs milliers.",
        "La sortie revient sur la **base 2** de la paire par un diviseur **Rf / Rg**. La base 1 reçoit le signal.",
        "L'ampli s'arrange pour que les deux bases aient le même signal : le gain bouclé vaut **1 + Rf / Rg**.",
      ], { schema: "ampli-boucle", formule: "G = 1 + Rf / Rg" }),
      calcul("Rf = 27 kΩ, Rg = 1 kΩ. Quel gain ?", 28, "×",
        "G = 1 + Rf / Rg.",
        ["G = 1 + 27.", "G = **28**, exactement le gain demandé en section 1."]),
      notion("Le condensateur dans Rg", [
        "On place un condensateur **en série avec Rg**. En continu, il coupe Rg : le gain continu vaut **1**. La sortie recopie alors exactement la tension de la base 1 : le **point milieu** reste à 6 V, sans dérive.",
        "En audio, le condensateur est court-circuité : le gain vaut bien 28.",
      ]),
      calcul("Quelle capacité, en série avec Rg = 1 kΩ, pour une coupure basse à 20 Hz ?", 1 / (2 * Math.PI * 20 * 1000), "F",
        "C = 1 / (2π f Rg).",
        ["C = 1 / (2π × 20 × 1 000).", "C ≈ **8 µF** : on monte 10 µF ou plus."], { tol: 0.04 }),
      qcm("Sans ce condensateur, que deviendrait le point milieu ?", ["Il resterait à 6 V", "Le décalage de la paire, amplifié 28 fois, le décentrerait", "Il tomberait à 0 V", "Le gain deviendrait 1"], 1,
        "Le gain continu vaudrait 28 : quelques millivolts de décalage deviendraient des dixièmes de volt à la sortie."),
      piege("Le signe de la boucle", [
        "La fraction de la sortie doit revenir sur l'entrée qui **corrige** : avec un étage de gain inverseur au milieu, ce n'est pas toujours la base qu'on croit.",
        "Une boucle branchée à l'envers devient une **réaction positive** : l'ampli part en butée ou se met à osciller. On vérifie toujours le sens en suivant un signal à travers chaque étage.",
      ]),
      bilan(
        "Gain bouclé : **G = 1 + Rf / Rg** (27 kΩ / 1 kΩ → 28).",
        "Un condensateur en série avec Rg met le gain continu à 1 : point milieu stable.",
        "Vérifier que la boucle corrige (contre-réaction) et ne renforce pas.",
      ),
    ],
  },
  {
    ref: "2.8D",
    section: 8,
    title: "Quand la boucle se met à siffler",
    minutes: 12,
    goal: "Comprendre pourquoi un ampli bouclé peut osciller, et connaître les remèdes classiques.",
    ecrans: [
      notion("Le retard qui retourne la correction", [
        "Chaque étage met un peu de temps à répondre. Aux hautes fréquences, ces retards s'additionnent : la correction arrive **trop tard**, et finit par pousser dans le même sens que l'erreur.",
        "Si à cette fréquence le gain de boucle dépasse encore 1, l'ampli **oscille** : un sifflement, ou une oscillation invisible au-delà de l'audible, qui chauffe les transistors.",
      ]),
      notion("L'effet Miller", [
        "Entre collecteur et base, chaque transistor a une petite capacité Ccb, de quelques picofarads.",
        "Dans un étage de gain G, cette capacité paraît **(1 + G) fois plus grande** vue de la base : c'est l'**effet Miller**. Elle crée un retard important.",
        "Les concepteurs s'en servent : un petit condensateur ajouté exprès sur l'étage de gain rend la boucle sage.",
      ], { formule: "Cvue ≈ Ccb × (1 + G)" }),
      calcul("Ccb = 4 pF dans un étage de gain 100. Quelle capacité vue depuis la base ?", 4e-12 * 101, "F",
        "Multiplie par 1 + G.",
        ["C ≈ 4 pF × 101.", "C ≈ **404 pF**."], { tol: 0.02 }),
      exemple("Les remèdes de l'atelier", "L'ampli du club siffle à fort volume. On applique, dans l'ordre :", [
        "Un condensateur de **compensation** de 100 pF entre collecteur et base de l'étage de gain : il réduit le gain aux hautes fréquences avant que les retards ne s'accumulent.",
        "Un réseau **10 Ω + 100 nF** de la sortie à la masse : il garde une charge raisonnable aux hautes fréquences, là où le câble du haut-parleur devient une inductance.",
        "Des fils de boucle **courts**, et un découplage de l'alimentation au plus près des transistors.",
      ]),
      qcm("L'ampli chauffe fort même en silence, et l'oscilloscope montre 400 kHz en sortie. Diagnostic ?", ["Distorsion de croisement", "Oscillation à haute fréquence : compensation ou réseau de sortie à revoir", "Courant de repos trop faible", "Haut-parleur en court-circuit"], 1,
        "Une oscillation au-delà de l'audible ne s'entend pas, mais elle fait travailler les transistors en permanence."),
      bilan(
        "Retards + gain de boucle > 1 au mauvais moment = **oscillation**.",
        "Effet Miller : **Ccb × (1 + G)**, utilisé pour compenser.",
        "Remèdes : compensation sur l'étage de gain, réseau 10 Ω + 100 nF en sortie, câblage court.",
      ),
    ],
  },
];
