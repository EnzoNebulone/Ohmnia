/** Section 7 · Bobines (leçons 7A et 7B) : la self d'antenne de la radio. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const BOBINES: Lecon[] = [
  {
    ref: "7A",
    section: 7,
    title: "La bobine, inertie du courant",
    minutes: 12,
    goal: "Comprendre U = L·dI/dt, l'énergie magnétique, la montée du courant dans un circuit RL, et ce que les bobines permettent.",
    ecrans: [
      notion("Le miroir du condensateur", [
        "Le condensateur s'oppose aux variations brusques de **tension**. La **bobine** (ou inductance) s'oppose aux variations brusques de **courant**.",
        "Sa loi : **U = L × dI/dt**. Pour faire changer le courant, il faut lui appliquer une tension ; plus le changement est rapide, plus la tension est grande.",
        "L se mesure en **henrys** (H). En pratique : des µH en radio, des mH en audio et en alimentation.",
      ], { schema: "bobine", formule: "U = L · dI/dt" }),
      calcul("On applique 12 V à une bobine de 47 mH. À quelle vitesse monte le courant au premier instant ?", 12 / 0.047, "A/s",
        "dI/dt = U / L.",
        ["dI/dt = 12 / 0,047.", "dI/dt ≈ **255 A/s**, soit 0,26 mA par microseconde."], { tol: 0.02 }),
      notion("Une image : le volant d'inertie", [
        "Un courant dans une bobine ressemble à un volant qui tourne : il faut un effort pour le lancer, un effort pour l'arrêter. L'énergie est stockée dans le **champ magnétique**.",
        "Cette énergie vaut **E = ½ × L × I²**. C'est elle qui provoque l'étincelle quand on coupe brutalement le courant d'une bobine (leçon 7C).",
      ], { formule: "E = ½·L·I²" }),
      calcul("Une bobine de relais de 0,5 H est parcourue par 40 mA. Énergie stockée ?", 0.5 * 0.5 * 0.04 ** 2, "J",
        "½ × L × I².",
        ["E = 0,5 × 0,5 × 0,0016.", "E = **0,4 mJ**."]),
      notion("Le circuit RL", [
        "Une bobine en série avec une résistance sous une tension U : le courant **ne peut pas** sauter d'un coup. Il monte en exponentielle vers U/R.",
        "La constante de temps vaut **τ = L / R**. Mêmes repères que le RC : 63 % après 1 τ, presque fini après 5 τ.",
      ]),
      labo("Le courant met L/R à s'établir", "bobine", "Une bobine en série avec une résistance : place le curseur à **t = L/R** et lis le courant.", { but: "tau" }),
      calcul("Bobine de 100 mH avec une résistance totale de 220 Ω. Constante de temps ?", 0.1 / 220, "s",
        "τ = L / R.",
        ["τ = 0,1 / 220.", "τ ≈ **0,45 ms**."], { tol: 0.02 }),
      notion("Ce que les bobines permettent", [
        "Une bobine peut **élever** une tension : on la remplit de courant, on coupe, et l'énergie stockée s'échappe sous une tension plus haute. C'est le principe des alimentations à **découpage**.",
        "Elle peut aussi l'**abaisser** avec très peu de pertes, en hachant l'entrée et en lissant le résultat. Ton chargeur de téléphone fonctionne ainsi.",
        "Associée à un condensateur, elle forme un **circuit résonant** qui choisit une fréquence : le cœur de ta radio.",
      ]),
      labo("Double une tension", "decoupage", "Avec l'**élévateur**, règle le rapport cyclique pour obtenir **le double** de la tension d'entrée.", { but: "boost2" }),
      piege("Pourquoi on préfère souvent un condensateur", [
        "Les bobines sont plus **grosses**, plus **chères**, moins **idéales** que les condensateurs : leur fil a une résistance, leur noyau sature et chauffe, et elles rayonnent un champ qui perturbe les voisins.",
        "On les réserve donc aux usages où rien d'autre ne marche : découpage, résonance, filtrage de puissance.",
      ]),
      bilan(
        "**U = L·dI/dt** : la bobine s'oppose aux variations de **courant**.",
        "Énergie **½·L·I²**, dans le champ magnétique.",
        "Circuit RL : **τ = L/R**.",
        "Usages : découpage, résonance, filtrage de puissance.",
      ),
    ],
  },
  {
    ref: "7B",
    section: 7,
    title: "Bobiner la self d'antenne",
    minutes: 12,
    goal: "Savoir ce qui fixe l'inductance d'une bobine et dimensionner la self d'accord de ta radio.",
    ecrans: [
      notion("Ce qui fait une inductance", [
        "Un courant crée un champ magnétique ; enrouler le fil en spires concentre ce champ. L'inductance grandit avec le **nombre de spires**, la **section** de la bobine, et la présence d'un **noyau** magnétique.",
        "Le point clé : l'inductance varie comme le **carré** du nombre de spires. Doubler les spires, à forme égale, **quadruple** L.",
        "Un noyau de **ferrite** multiplie l'inductance pour un encombrement réduit. C'est le bâtonnet noir des postes AM.",
      ]),
      calcul("Une bobine fait 50 µH avec 30 spires. Même forme, 45 spires ?", 50e-6 * (45 / 30) ** 2, "H",
        "L varie comme le carré du nombre de spires.",
        ["Rapport : 45 / 30 = 1,5.", "L = 50 × 1,5² = 50 × 2,25 = **112,5 µH**."], { tol: 0.02 }),
      notion("Une formule de bobineur", [
        "Pour une bobine à air à une seule couche, la formule de Wheeler (1928), écrite en centimètres : **L (µH) ≈ r² N² / (22,9 r + 25,4 ℓ)**, avec r le rayon et ℓ la longueur.",
        "Elle est juste à quelques pour cent tant que la bobine n'est pas trop courte.",
        "Le club s'en sert pour savoir combien de spires enrouler avant de mesurer.",
      ], { formule: "L ≈ r²N² / (22,9r + 25,4ℓ)", sous: "L en µH, r et ℓ en cm" }),
      exemple("La self d'accord du poste", "On veut environ 240 µH sur un tube en carton de 3 cm de diamètre (r = 1,5 cm), bobiné sur 5 cm de long. Combien de spires ?", [
        "Dénominateur : 22,9 × 1,5 + 25,4 × 5 ≈ 34,4 + 127 = 161,4.",
        "On cherche N tel que 1,5² × N² / 161,4 = 240, soit N² = 240 × 161,4 / 2,25 ≈ 17 200.",
        "N ≈ **131 spires**. Avec un fil émaillé de 0,35 mm, 131 spires jointives occupent environ 4,6 cm : cohérent avec les 5 cm prévus.",
        "On bobine un peu plus, puis on retire des spires en mesurant : la formule donne la cible, la mesure tranche.",
      ]),
      labo("Bobine la self d'antenne de ta radio", "wheeler", "Ta radio a besoin d'une bobine de **240 µH** (entre 230 et 250) pour couvrir la bande AM avec son condensateur variable.", { but: "240" }),
      qcm("Tu as bobiné 180 µH au lieu de 240 µH. Que fais-tu ?", [
        "Je retire des spires", "J'ajoute des spires", "J'écarte les spires", "Je change de fil sans changer le nombre de spires",
      ], 1, "L grandit avec le carré de N : quelques spires de plus suffisent. Écarter les spires diminuerait encore L."),
      piege("La résistance du fil", [
        "Une bobine à air de quelques centaines de spires a une résistance de quelques ohms. En radio, c'est elle (avec les pertes du support) qui limite la **sélectivité** du circuit d'accord (section 8).",
        "Du fil plus gros, ou du fil divisé en brins isolés (fil de Litz), améliore les choses.",
      ]),
      radio("Module « Bobine d'antenne »", [
        "Ta self de 240 µH est prête. Associée au condensateur variable du poste, elle sélectionnera la station.",
        "Sur un bâtonnet de ferrite, elle capte en plus le champ magnétique de l'onde : c'est l'**antenne cadre** intégrée de la plupart des postes de poche.",
      ]),
      bilan(
        "L grandit avec **N²**, la section et le **noyau**.",
        "Formule de bobineur : L (µH) ≈ r²N² / (22,9r + 25,4ℓ), cm.",
        "Self du poste : **240 µH** ; on bobine large, on ajuste à la mesure.",
      ),
    ],
  },
];
