/** Section 10 · Stabilité et dépannage : décalage, boucle qui oscille, charge capacitive, méthode de contrôle du studio. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const STABILITE_4: Lecon[] = [
  {
    ref: "4.10A",
    section: 10,
    title: "Décalage et courants d'entrée",
    minutes: 10,
    goal: "Estimer l'erreur continue d'un montage due au décalage et aux courants d'entrée de l'AOP, et la réduire.",
    ecrans: [
      radio("L'aiguille qui ne retombe pas", [
        "Micro coupé, le VU-mètre du studio affiche encore une LED. Le signal est nul, mais la sortie du préampli ne l'est pas.",
        "Coupables : les petits défauts continus de l'AOP, multipliés par le gain.",
      ]),
      notion("La tension de décalage", [
        "Un AOP réel se comporte comme un AOP parfait avec une petite pile **Vos** en série sur une entrée : de 0,1 à 10 mV selon le modèle.",
        "En sortie, elle est multipliée par le **gain du non inverseur** (1 + Rf / R1), même pour un montage inverseur.",
      ], { formule: "erreur = Vos × (1 + Rf / R1)" }),
      calcul("Vos = 3 mV, Rf = 100 kΩ, R1 = 1 kΩ, couplé en continu. Erreur en sortie ?", 3e-3 * 101, "V",
        "Gain 1 + 100.",
        ["3 mV × 101.", "≈ **0,3 V** : assez pour allumer la première LED du VU-mètre."], { tol: 0.02 }),
      notion("Les courants d'entrée", [
        "Les entrées prennent quand même un petit courant **IB** : quelques pA pour un TL071, jusqu'à 50 nA pour un LM358. Il traverse les résistances vues par chaque entrée et crée une tension.",
        "On équilibre en donnant à l'entrée + la **même résistance** que celle vue par l'entrée −.",
      ]),
      calcul("LM358, IB = 45 nA, entrée + reliée à la masse par 1 MΩ. Tension créée ?", 45e-9 * 1e6, "V",
        "U = R × I.",
        ["1 MΩ × 45 nA.", "**45 mV** : bien plus que le décalage lui-même."]),
      qcm("Le moyen le plus simple de supprimer l'erreur continue d'un préampli audio ?", ["Un condensateur sous R1 pour un gain de 1 en continu", "Un AOP plus rapide", "Plus de gain", "Un rail plus élevé"], 0,
        "Comme à la section 2 : le décalage n'est plus amplifié."),
      bilan(
        "**Vos** est multiplié par 1 + Rf / R1.",
        "**IB** × résistance vue par l'entrée : équilibrer les deux entrées.",
        "En audio : gain de 1 en continu.",
      ),
    ],
  },
  {
    ref: "4.10B",
    section: 10,
    title: "Quand la boucle siffle",
    minutes: 11,
    goal: "Comprendre pourquoi une contre-réaction peut devenir une réaction et faire osciller un montage, et définir la marge de phase.",
    ecrans: [
      radio("Le casque qui siffle", [
        "En branchant le long câble du casque de régie, un **sifflement aigu** apparaît, même sans signal. Le montage oscille.",
      ]),
      notion("Le retard qui retourne la correction", [
        "La contre-réaction corrige la sortie en la comparant à l'entrée. Si le signal met trop de temps à faire le tour de la boucle, la correction arrive **en retard**.",
        "À la fréquence où ce retard vaut une demi-période (180°), la correction pousse dans le mauvais sens : si la boucle a encore un gain d'au moins 1 à cette fréquence, le montage **oscille**.",
      ]),
      notion("La marge de phase", [
        "On regarde la fréquence où le gain de boucle vaut 1. La **marge de phase** est ce qui manque au retard pour atteindre 180° à cette fréquence.",
        "Plus de 45° : réponse propre. Vers 20° : la sortie sonne après chaque front. 0° : oscillation.",
      ], { schema: "aop-compensation" }),
      calcul("À la fréquence où le gain de boucle vaut 1, le retard total vaut 135°. Marge de phase ?", 45, "°",
        "180° moins le retard.",
        ["180 − 135.", "**45°** : la limite d'une réponse propre."]),
      exemple("Pourquoi un AOP seul est stable", "Un AOP compensé en interne n'a qu'un pôle dominant jusqu'à fT.", [
        "Un pôle donne au plus 90° de retard : marge de 90°, même en suiveur.",
        "C'est le rôle du petit condensateur interne qui fait chuter son gain de 20 dB par décade.",
        "Le danger vient de ce qu'on ajoute **autour** : un câble, un condensateur, un étage de puissance.",
      ]),
      qcm("Pourquoi le suiveur est-il le montage le plus exposé ?", ["Tout le signal revient : la boucle garde du gain jusqu'à fT", "Il a le plus grand gain", "Il n'a pas de contre-réaction", "Il consomme le plus"], 0,
        "Plus le gain du montage est faible, plus le gain de boucle reste grand haut en fréquence."),
      bilan(
        "Un retard de **180°** avec un gain de boucle ≥ 1 : oscillation.",
        "**Marge de phase** = 180° − retard, au gain de boucle 1.",
        "Viser **plus de 45°**.",
      ),
    ],
  },
  {
    ref: "4.10C",
    section: 10,
    title: "Calmer un montage",
    minutes: 10,
    goal: "Stabiliser un AOP qui attaque une charge capacitive, avec une résistance d'isolement ou un condensateur de retour.",
    ecrans: [
      notion("Le câble ajoute un pôle", [
        "La sortie de l'AOP a une petite résistance interne (environ 75 Ω). Avec la capacité d'un long câble, elle forme un **second pôle** dans la boucle, qui ajoute du retard.",
        "Avec 10 nF de câble, ce pôle tombe vers 200 kHz : bien sous fT (3 MHz). La marge s'effondre.",
      ]),
      calcul("Résistance de sortie 75 Ω, câble de 10 nF. Fréquence du second pôle ?", 1 / (2 * Math.PI * 75 * 10e-9), "Hz",
        "f = 1 / (2π R C).",
        ["1 / (6,28 × 75 × 10⁻⁸).", "f ≈ **212 kHz**."], { tol: 0.03 }),
      notion("La résistance d'isolement", [
        "On met une petite résistance (22 à 100 Ω) **après** le point de retour, entre l'AOP et le câble. L'AOP ne voit plus directement la capacité : le retard ajouté est compensé.",
        "Le prix : une petite chute de tension sur la résistance quand le casque tire du courant.",
      ], { schema: "aop-isolement" }),
      labo("Le casque calme", "aop-stabilite", "Avec au moins 10 nF de câble, ramène la marge de phase au-dessus de 45°.", { but: "calme" }),
      piege("Le condensateur sur Rf", [
        "Un petit condensateur en parallèle sur Rf (quelques pF à quelques dizaines de pF) réduit aussi les sonneries, en coupant le gain bien au-dessus de l'audio.",
        "Trop grand, il coupe les aigus : on le choisit pour une coupure au-delà de 50 kHz.",
      ]),
      qcm("La résistance d'isolement se place…", ["Après le point de retour, vers la charge", "Avant l'entrée +", "Entre les rails", "En série avec R1"], 0,
        "Elle doit rester hors de la boucle pour ne pas fausser le gain en continu."),
      bilan(
        "Charge capacitive + résistance de sortie : **second pôle**.",
        "**Résistance d'isolement** hors de la boucle.",
        "Ou un petit **condensateur sur Rf**.",
      ),
    ],
  },
  {
    ref: "4.10D",
    section: 10,
    title: "Contrôler le studio",
    minutes: 10,
    goal: "Suivre une méthode pour vérifier et dépanner le studio complet, du continu au signal.",
    ecrans: [
      radio("La recette du studio", [
        "Le studio est assemblé. Avant la première émission, on le contrôle comme un technicien : **d'abord le continu, puis le signal**, module par module.",
      ]),
      exemple("1 · Le continu", "Sans signal, au voltmètre.", [
        "Rails : 12 V de batterie, 9 V du régulateur, masse virtuelle à 6 V.",
        "Chaque sortie d'AOP doit être à son point de repos (6 V sur la batterie). Une sortie **collée à un rail** désigne le module en panne.",
        "Entrées + et − de chaque AOP contre-réactionné : égales à quelques mV près.",
      ]),
      exemple("2 · Le signal", "Le son de test à 1 kHz injecté à l'entrée, à l'oscilloscope.", [
        "Suivre le son étage par étage : préampli (×48), mélangeur (×1), tonalité (×1 au milieu).",
        "Chercher le premier étage où le signal est **absent, écrêté ou déformé**.",
        "Vérifier le VU-mètre : la barre doit monter avec le niveau.",
      ]),
      calcul("Préampli de gain 48 : on injecte 10 mV. Combien doit-on lire en sortie ?", 0.48, "V",
        "Gain × entrée.",
        ["48 × 10 mV.", "**0,48 V**. Si on lit 10 mV, la boucle de gain est coupée."]),
      qcm("Une sortie d'AOP est à +10,5 V sans signal, sur ±12 V. Le plus probable ?", ["Une boucle de contre-réaction coupée", "Un AOP parfait", "Un gain trop faible", "Une LED grillée"], 0,
        "Sans retour, l'AOP devient comparateur et bute sur un rail."),
      calcul("Un étage censé faire ×10 donne 4,2 V pour 0,5 V d'entrée. Gain réel ?", 8.4, "",
        "Sortie / entrée.",
        ["4,2 / 0,5.", "**8,4** : une résistance de la boucle a sans doute la mauvaise valeur."]),
      bilan(
        "Contrôle : **le continu d'abord**, puis le signal.",
        "Sortie collée au rail : boucle coupée ou entrée hors plage.",
        "Suivre le son de test **étage par étage**.",
      ),
    ],
  },
];
