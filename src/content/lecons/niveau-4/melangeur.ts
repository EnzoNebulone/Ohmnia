/** Section 3 · Le mélangeur : sommateur inverseur, dosage des voies, soustracteur et sommateur pondéré. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const MELANGEUR_4: Lecon[] = [
  {
    ref: "4.3A",
    section: 3,
    title: "Mélanger sans que les voies se gênent",
    minutes: 10,
    goal: "Comprendre pourquoi deux sources ne se mélangent pas en reliant simplement leurs fils, et comment le sommateur inverseur le fait proprement.",
    ecrans: [
      radio("La voix sur la musique", [
        "L'animateur parle par-dessus un fond musical : le studio doit **additionner** la voix du préampli et la musique du lecteur.",
        "Relier les deux sorties ensemble ? Chacune essaierait d'imposer sa tension à l'autre : au mieux on perd la moitié de chaque signal, au pire une sortie souffre.",
      ]),
      notion("Le sommateur inverseur", [
        "Chaque voie arrive par sa résistance sur l'entrée **−**, qui est une **masse virtuelle**. Chaque voie y injecte son courant Vk / Rk, sans voir les autres.",
        "Tous ces courants traversent Rf : la sortie est leur **somme**, inversée.",
      ], { schema: "aop-sommateur", formule: "Vs = −Rf (V1/R1 + V2/R2 + …)" }),
      calcul("Rf = R1 = R2 = 10 kΩ, V1 = 0,5 V, V2 = 0,2 V. Vs ?", -0.7, "V",
        "Gain −1 sur chaque voie.",
        ["−(0,5 + 0,2).", "Vs = **−0,7 V**."]),
      calcul("Même montage, mais R2 = 20 kΩ. Vs ?", -0.6, "V",
        "La voie 2 n'a plus que le gain −Rf / R2 = −0,5.",
        ["−(0,5 + 0,5 × 0,2).", "Vs = **−0,6 V**."]),
      qcm("Pourquoi une voie ne « voit » pas l'autre ?", ["Leur point commun est maintenu à 0 V par l'AOP", "Les résistances sont grandes", "L'AOP filtre les autres voies", "Elles ont la même fréquence"], 0,
        "La masse virtuelle reste à 0 V quoi qu'injectent les voies."),
      notion("Remettre le signe", [
        "La sortie est inversée. Pour l'oreille, ce n'est pas grave ; mais si on mélange ce signal à un autre non inversé plus loin, ils s'annuleraient en partie.",
        "Un **second inverseur** de gain −1 remet le signe à l'endroit.",
      ], { schema: "aop-mixage" }),
      bilan(
        "Relier deux sorties ne mélange pas : on **somme des courants** dans une masse virtuelle.",
        "**Vs = −Rf Σ Vk / Rk** ; chaque Rk dose sa voie.",
        "Un inverseur de gain −1 remet le signe.",
      ),
    ],
  },
  {
    ref: "4.3B",
    section: 3,
    title: "Doser chaque voie",
    minutes: 10,
    goal: "Choisir les résistances d'entrée du mélangeur pour donner à chaque source le niveau voulu, et raisonner en décibels.",
    ecrans: [
      notion("Une résistance par voie", [
        "Le gain d'une voie vaut **−Rf / Rk**. Pour monter une voie faible, on baisse sa résistance ; pour calmer une voie forte, on l'augmente.",
        "Un potentiomètre en tête de voie règle ensuite le niveau à l'oreille.",
      ]),
      exemple("Voix devant, musique derrière", "Voix : 50 mV crête (micro sans préampli) ; musique : 1 V crête. On veut 1 V de voix et 0,5 V de musique, Rf = 22 kΩ.", [
        "Voix : gain 20, donc R1 = 22 k / 20 = **1,1 kΩ** (1 kΩ normalisée).",
        "Musique : gain 0,5, donc R2 = 22 k / 0,5 = **44 kΩ** (47 kΩ normalisée).",
        "La voix ressort deux fois plus fort que la musique.",
      ]),
      labo("Le dosage", "aop-mixage", "Choisis les résistances pour obtenir environ 1 V de voix et 0,5 V de musique en sortie.", { but: "dosage" }),
      calcul("La musique passe de 0,5 V à 0,25 V en sortie. De combien de décibels a-t-elle baissé ?", 20 * Math.log10(0.5), "dB",
        "20 log(rapport).",
        ["20 × log(0,5).", "**−6 dB** : diviser une tension par deux, c'est −6 dB."], { tol: 0.03 }),
      piege("La résistance d'entrée d'une voie", [
        "Chaque voie charge sa source par **Rk** : avec 1 kΩ, la voix demande un vrai courant au préampli.",
        "Un AOP en sortie de préampli le fournit sans peine ; une source fragile, elle, aurait besoin d'un suiveur.",
      ]),
      qcm("Rf = 10 kΩ. Quelle Rk donne un gain de −2 à une voie ?", ["5 kΩ", "20 kΩ", "10 kΩ", "2 kΩ"], 0,
        "Rk = Rf / 2."),
      bilan(
        "Gain de la voie k : **−Rf / Rk**.",
        "**−6 dB** = tension divisée par 2 ; −20 dB = divisée par 10.",
        "Rk est aussi la charge vue par la source.",
      ),
    ],
  },
  {
    ref: "4.3C",
    section: 3,
    title: "Soustraire : le retour sans écho",
    minutes: 10,
    goal: "Utiliser l'amplificateur de différence pour retirer un signal d'un mélange, comme le retour casque d'un invité au téléphone.",
    ecrans: [
      radio("L'invité au téléphone", [
        "Un auditeur intervient par téléphone. Il doit entendre l'antenne… **sans sa propre voix**, qui reviendrait avec un retard gênant.",
        "Il faut un mélange « tout, moins lui » : une **soustraction**.",
      ]),
      notion("L'amplificateur de différence", [
        "Quatre résistances : V1 arrive sur − par R1 avec Rf en retour, V2 arrive sur + par un pont R1 / Rf.",
        "Avec des paires égales, **Vs = (Rf / R1) × (V2 − V1)** : ce qui est commun aux deux entrées disparaît.",
      ], { schema: "aop-difference", formule: "Vs = (Rf / R1)(V2 − V1)" }),
      calcul("Rf = R1 = 10 kΩ. V2 = mélange de 0,8 V, V1 = voix de l'invité 0,3 V. Vs ?", 0.5, "V",
        "Gain 1 sur la différence.",
        ["0,8 − 0,3.", "Vs = **0,5 V** : le mélange sans l'invité."]),
      exemple("Vérifier les deux entrées", "Rf = R1 = 10 kΩ, V2 = V1 = 1 V.", [
        "Entrée + : pont 10 k / 10 k, donc V+ = 0,5 V.",
        "Règle 1 : V− = 0,5 V. Courant dans R1 : (1 − 0,5) / 10 k = 50 µA.",
        "Il traverse Rf : Vs = 0,5 − 50 µA × 10 kΩ = **0 V**. Le signal commun est bien effacé.",
      ]),
      qcm("Que deviendrait le montage si une des quatre résistances était fausse de 10 % ?", ["Une partie du signal commun passerait", "Le gain doublerait", "Rien ne changerait", "La sortie collerait au rail"], 0,
        "L'effacement repose sur l'égalité des rapports, on y revient à la section 4."),
      piege("Les entrées n'ont pas la même résistance", [
        "V1 voit R1 jusqu'à une masse virtuelle ; V2 voit R1 + Rf. Si les sources ont une résistance interne, elles déséquilibrent le montage.",
        "Pour des sources fragiles, on ajoute des suiveurs devant : c'est le début de l'ampli d'instrumentation.",
      ]),
      bilan(
        "Ampli de différence : **Vs = (Rf / R1)(V2 − V1)**.",
        "Le signal **commun** aux deux entrées s'efface.",
        "Il faut des résistances bien **appariées**.",
      ),
    ],
  },
  {
    ref: "4.3D",
    section: 3,
    title: "Le sommateur pondéré des jingles",
    minutes: 10,
    goal: "Construire un petit convertisseur numérique-analogique avec un sommateur pondéré, pour choisir le niveau d'un jingle par des interrupteurs.",
    ecrans: [
      radio("Quatre niveaux de jingle", [
        "Le studio lance des jingles à quatre volumes, choisis par deux interrupteurs : on veut une tension de commande de 0, 1, 2 ou 3 unités.",
        "Deux interrupteurs, deux bits : c'est un **convertisseur numérique-analogique** de 2 bits.",
      ]),
      notion("Des poids en puissances de deux", [
        "Chaque bit applique une tension de référence (ou 0) sur une résistance du sommateur. Le bit de poids fort a une résistance **deux fois plus petite** : il compte double.",
        "Avec R pour le bit fort et 2R pour le bit faible, la sortie prend 4 valeurs régulières.",
      ]),
      calcul("Vref = 1 V, Rf = 10 kΩ, bit fort sur 10 kΩ, bit faible sur 20 kΩ, les deux à 1. |Vs| ?", 1.5, "V",
        "Somme des courants : 1/10 k + 1/20 k.",
        ["150 µA × 10 kΩ.", "|Vs| = **1,5 V** (3 unités de 0,5 V)."]),
      calcul("Seul le bit faible est à 1. |Vs| ?", 0.5, "V",
        "Gain −Rf / 20 kΩ = −0,5.",
        ["0,5 × 1 V.", "|Vs| = **0,5 V** : 1 unité."]),
      exemple("Les quatre combinaisons", "Bits (fort, faible) = 00, 01, 10, 11.", [
        "00 → 0 V ; 01 → 0,5 V ; 10 → 1 V ; 11 → 1,5 V.",
        "Les marches sont égales : la conversion est **linéaire**.",
        "Avec 8 bits, il faudrait des résistances de R à 128 R, trop dispersées : on passe alors au réseau R-2R.",
      ]),
      qcm("Pourquoi la masse virtuelle est-elle utile ici aussi ?", ["Chaque bit injecte un courant qui ne dépend pas des autres bits", "Elle double la référence", "Elle supprime le besoin de résistances", "Elle rend la sortie positive"], 0,
        "Sans elle, les bits se chargeraient l'un l'autre et les marches seraient inégales."),
      bilan(
        "Sommateur pondéré : **poids = Rf / Rk**.",
        "Résistances en **R, 2R, 4R…** : un CNA.",
        "La masse virtuelle rend chaque bit indépendant.",
      ),
    ],
  },
];
