/** Section 6 · Le différentiel : l'entrée de l'ampli. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const DIFFERENTIEL_2: Lecon[] = [
  {
    ref: "2.6A",
    section: 6,
    title: "Deux transistors qui se comparent",
    minutes: 11,
    goal: "Comprendre comment une paire différentielle partage un courant fixe selon la différence de ses deux entrées.",
    ecrans: [
      notion("Une queue, deux branches", [
        "Deux transistors identiques ont leurs émetteurs reliés, et tirent ensemble un courant **fixe** : le courant de **queue**, fourni par une résistance ou mieux une source de courant.",
        "Si les deux bases sont à la même tension, le courant se partage **moitié-moitié**. Si une base monte un peu, son transistor prend une plus grosse part… et l'autre en perd autant.",
        "Les résistances de collecteur transforment ce partage en tensions de sortie.",
      ], { schema: "bjt-diff" }),
      notion("Différentiel et commun", [
        "Le **mode différentiel**, c'est la différence V1 − V2 : c'est elle que la paire amplifie.",
        "Le **mode commun**, c'est ce que les deux entrées ont en même temps (leur moyenne). La paire l'ignore presque : le courant de queue est fixe, le partage ne change pas.",
      ]),
      labo("La paire différentielle", "bjt-diff", "Fais varier les deux entrées. Observe le partage du courant et la sortie.", { but: "commun", texte: ["Monte les deux entrées ensemble d'au moins 1 V : la sortie doit à peine bouger. Puis écarte-les de quelques millivolts."] }),
      qcm("Les deux bases montent ensemble de 0,5 V. Le courant de queue est fixe. Que font les courants de collecteur ?", ["Ils restent égaux et ne changent presque pas", "Ils doublent", "L'un prend tout", "Ils s'inversent"], 0,
        "Rien ne distingue les deux entrées : le partage reste moitié-moitié, au même total."),
      calcul("Courant de queue 1 mA. Une petite différence fait passer le transistor 1 à 0,6 mA. Combien conduit le transistor 2 ?", 0.0004, "A",
        "La somme reste égale au courant de queue.",
        ["I2 = 1 − 0,6 mA.", "I2 = **0,4 mA**."]),
      bilan(
        "Une paire différentielle partage un **courant de queue fixe**.",
        "Elle amplifie la **différence** des entrées et ignore leur partie **commune**.",
      ),
    ],
  },
  {
    ref: "2.6B",
    section: 6,
    title: "Gain différentiel et réjection",
    minutes: 12,
    goal: "Calculer le gain différentiel, le gain de mode commun et leur rapport, et voir ce qu'apporte une source de courant dans la queue.",
    ecrans: [
      notion("Le gain différentiel", [
        "Avec une sortie prise sur un seul collecteur, chaque transistor reçoit la moitié de la différence. Le gain vaut **Gdiff = RC / (2 (RE + re))**, avec RE la petite résistance d'émetteur de chaque branche (parfois nulle).",
      ], { formule: "Gdiff = RC / (2 (RE + re))" }),
      calcul("RC = 10 kΩ, RE = 100 Ω par branche, 0,5 mA par transistor. Quel gain différentiel ?", 10000 / (2 * 150), "×",
        "re = 25 mV / 0,5 mA = 50 Ω.",
        ["RE + re = 150 Ω.", "Gdiff = 10 000 / 300 ≈ **33**."], { tol: 0.03 }),
      notion("Le gain de mode commun", [
        "Si la queue n'est qu'une résistance Rq, un signal commun fait un peu varier le courant total : le gain de mode commun vaut environ **RC / (2 Rq)**.",
        "Avec une **source de courant** en queue, Rq paraît immense : le mode commun ne passe presque plus.",
        "Le rapport **Gdiff / Gcommun** s'appelle le **taux de réjection du mode commun** (TRMC, ou CMRR en anglais).",
      ]),
      calcul("Même paire, queue de 11 kΩ. Quel est le TRMC (Gdiff / Gcommun) ?", (10000 / 300) / (10000 / 22000), "×",
        "Gcommun ≈ RC / (2 Rq) = 10 k / 22 k.",
        ["Gcommun ≈ 0,45.", "TRMC ≈ 33 / 0,45 ≈ **73**, soit 37 dB."], { tol: 0.04 }),
      qcm("Pourquoi remplacer la résistance de queue par une source de courant ?", ["Pour augmenter le gain différentiel", "Pour que le mode commun ne passe presque plus", "Pour économiser un transistor", "Pour polariser les bases"], 1,
        "La source tient le courant total quoi qu'il arrive : le mode commun n'a plus de prise."),
      radio("Le ronflement qui arrive par les deux fils", [
        "Le câble qui va de la radio à l'ampli traverse l'atelier : il ramasse un peu de **50 Hz** du secteur, sur ses deux conducteurs à la fois.",
        "Ce ronflement est en grande partie **commun**. Une entrée différentielle bien faite le rejette, quand le signal utile, lui, est différentiel.",
      ]),
      bilan(
        "**Gdiff = RC / (2 (RE + re))** en sortie simple.",
        "Gcommun ≈ RC / (2 Rq) : une source de courant en queue le rend minuscule.",
        "**TRMC = Gdiff / Gcommun**, souvent donné en dB.",
      ),
    ],
  },
  {
    ref: "2.6C",
    section: 6,
    title: "Décalage, appariement et charge active",
    minutes: 11,
    goal: "Estimer la tension de décalage d'une paire mal appariée, et voir comment un miroir en charge double le gain.",
    ecrans: [
      notion("Deux jumeaux pas tout à fait jumeaux", [
        "Si les deux transistors n'ont pas exactement le même VBE pour le même courant, la paire n'est équilibrée que pour une petite différence à l'entrée : la **tension de décalage** (offset).",
        "Quelques millivolts suffisent, et la sortie les amplifie comme un vrai signal.",
        "Remèdes : une **paire appariée** dans un même boîtier, à la même température, et de petites résistances d'émetteur.",
      ]),
      calcul("Décalage de 2 mV, gain différentiel de 33. Quelle erreur en sortie ?", 0.066, "V",
        "Le décalage est amplifié comme un signal.",
        ["Erreur = 33 × 2 mV.", "Erreur = **66 mV**."]),
      notion("La charge active", [
        "Au lieu d'une résistance dans chaque collecteur, on met un **miroir de courant** (section 4) en charge, avec des PNP.",
        "Le miroir renvoie le courant d'une branche vers l'autre : la sortie unique profite **des deux** variations. Le gain double, et bien plus, car la charge du miroir est très résistante.",
        "C'est le cœur de l'entrée de presque tous les amplificateurs intégrés.",
      ], { schema: "bjt-miroir" }),
      qcm("Le décalage de l'entrée de ton ampli change quand on souffle de l'air chaud sur un seul transistor. Pourquoi ?", ["L'un des VBE baisse de 2 mV/°C, pas l'autre", "Le gain change de signe", "La queue se coupe", "L'air chaud est conducteur"], 0,
        "Un écart de température crée un écart de VBE : c'est un décalage."),
      piege("La paire « appariée » prise dans deux sachets", [
        "Deux BC547 pris au hasard peuvent avoir plusieurs millivolts d'écart de VBE. Les trier au multimètre ne suffit pas : l'écart dépend du courant et de la température.",
        "Pour un vrai appariement : **double transistor** en un seul boîtier, ou deux transistors collés thermiquement.",
      ]),
      bilan(
        "Un écart de VBE donne une **tension de décalage**, amplifiée par le gain.",
        "Paire appariée et thermiquement liée pour limiter le décalage.",
        "Un miroir en charge (**charge active**) multiplie le gain.",
      ),
    ],
  },
  {
    ref: "2.6D",
    section: 6,
    title: "Projet : l'entrée de l'ampli",
    minutes: 12,
    goal: "Concevoir l'étage d'entrée de l'ampli : une paire qui compare le signal de la radio à une fraction de la sortie.",
    ecrans: [
      radio("Comparer pour corriger", [
        "L'ampli final sera **bouclé** (section 8) : on mesure en permanence une fraction de la sortie et on la compare au signal d'entrée.",
        "Le comparateur, c'est la paire différentielle : la base 1 reçoit le signal de la radio, la base 2 la fraction de la sortie. Toute différence est amplifiée… pour être corrigée.",
      ]),
      exemple("La paire d'entrée sur 12 V", "Les deux bases se tiennent au repos vers la moitié de l'alimentation.", [
        "Bases vers **6 V**, émetteurs communs vers 5,35 V.",
        "Courant de queue **1 mA** fourni par une source de courant (section 4) : 0,5 mA par transistor.",
        "Collecteur de sortie chargé par **4,7 kΩ** vers le + : il attaque l'étage de gain (section 5) qui suit.",
      ]),
      calcul("La source de queue a sa base fixée à 1,3 V (deux diodes). Quelle RE pour 1 mA ?", 650, "Ω",
        "VE = 1,3 − 0,65.",
        ["VE = 0,65 V.", "RE = 0,65 / 0,001 = **650 Ω** (680 Ω en pratique)."], { tol: 0.06 }),
      calcul("Compliance de cette source : son collecteur est aux émetteurs de la paire (5,35 V). Quelle marge reste-t-il au-dessus de VE + 0,2 V ?", 5.35 - 0.85, "V",
        "Retire VE (0,65 V) et la marge de 0,2 V.",
        ["Limite basse ≈ 0,65 + 0,2 = 0,85 V.", "Marge ≈ 5,35 − 0,85 = **4,5 V** : la paire peut descendre beaucoup avant de gêner la source."], { tol: 0.03 }),
      qcm("Si l'on remplaçait la source de queue par une simple résistance de 4,7 kΩ vers la masse, que perdrait-on surtout ?", ["Le gain différentiel", "La réjection du ronflement commun", "La polarisation des bases", "La sortie inversée"], 1,
        "Une résistance laisse varier le courant total avec le mode commun : la réjection chute."),
      bilan(
        "Entrée de l'ampli : une **paire différentielle**, bases vers 6 V.",
        "Queue : **source de courant de 1 mA** (deux diodes, 680 Ω).",
        "Base 1 = signal, base 2 = fraction de la sortie : la boucle de la section 8 s'y branchera.",
      ),
    ],
  },
];
