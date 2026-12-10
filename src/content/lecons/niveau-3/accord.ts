/** Section 9 · L'accord motorisé : charges inductives, pont en H et commande de grille. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const ACCORD_3: Lecon[] = [
  {
    ref: "3.9A",
    section: 9,
    title: "Un moteur dans la radio",
    minutes: 9,
    goal: "Comprendre la surtension d'une charge inductive coupée par un MOSFET, et comment la diode de roue libre la supprime.",
    ecrans: [
      radio("L'accord motorisé", [
        "Tourner le bouton d'accord en marchant, c'est pénible. Un petit **moteur 12 V à réducteur** va tourner le condensateur variable de la radio, et la logique l'arrêtera sur une station.",
        "Un moteur, c'est une **bobine** : on retrouve le problème du relais du niveau 2, en plus fort.",
      ]),
      notion("La bobine refuse qu'on la coupe", [
        "Le courant d'une bobine ne peut pas s'arrêter d'un coup. Si le MOSFET coupe en une microseconde, la bobine produit la tension **L × di/dt** pour continuer à pousser son courant.",
      ], { schema: "fet-roue-libre", formule: "V = L × di/dt" }),
      calcul("Bobinage de 2 mH, 250 mA coupés en 1 µs. Quelle surtension ?", 2e-3 * 0.25 / 1e-6, "V",
        "V = L × ΔI / Δt.",
        ["2 mH × 0,25 A / 1 µs.", "V = **500 V** : bien au-delà des 30 V du MOSFET."]),
      notion("La roue libre", [
        "Une diode en parallèle sur le moteur, **cathode au +**, offre un chemin au courant à la coupure. La tension du drain ne dépasse plus le +12 V que d'une tension de diode.",
        "Le courant décroît alors doucement dans la boucle moteur-diode.",
      ]),
      qcm("Sans diode, le MOSFET survit parfois. Pourquoi ?", ["Il entre en avalanche et absorbe l'énergie, jusqu'au jour où elle est trop grande", "La bobine ne produit rien", "La grille le protège", "La batterie absorbe la pointe"], 0,
        "Beaucoup de MOSFET encaissent une énergie d'avalanche limitée. Compter dessus, c'est jouer."),
      calcul("Énergie stockée dans la bobine : ½ L I². Avec 2 mH et 250 mA ?", 0.5 * 2e-3 * 0.25 * 0.25, "J",
        "½ × 2 mH × 0,25².",
        ["0,5 × 0,002 × 0,0625.", "E ≈ **62,5 µJ**, qu'il faut bien évacuer quelque part."]),
      bilan(
        "Couper une bobine : **V = L × di/dt**, des centaines de volts.",
        "Diode de roue libre **cathode au +** : la tension reste sage.",
        "Énergie stockée : **½ L I²**.",
      ),
    ],
  },
  {
    ref: "3.9B",
    section: 9,
    title: "Le pont en H",
    minutes: 11,
    goal: "Faire tourner le moteur dans les deux sens avec quatre MOSFET, sans jamais court-circuiter la batterie.",
    ecrans: [
      notion("Quatre interrupteurs autour du moteur", [
        "Deux **P** en haut, deux **N** en bas, le moteur au milieu. P1 et N2 ouverts : le courant traverse le moteur de gauche à droite. P2 et N1 : de droite à gauche.",
        "C'est le **pont en H**, qui inverse le sens sans relais.",
      ], { schema: "pont-h-moteur" }),
      qcm("P1 et N1 conduisent ensemble. Que se passe-t-il ?", ["Court-circuit franc de la batterie à travers une seule branche", "Le moteur tourne plus vite", "Le moteur freine", "Rien"], 0,
        "Ils sont du même côté : la batterie voit deux RDS(on) en série, quelques dizaines de milliohms."),
      calcul("Court-circuit à travers P1 (60 mΩ) et N1 (40 mΩ), batterie à 12 V. Courant ?", 12 / 0.1, "A",
        "I = V / R.",
        ["12 / 0,1.", "**120 A** en théorie : la batterie, les pistes et les MOSFET n'y survivent pas."]),
      labo("Le pont de l'accord", "pont-h", "Ouvre les MOSFET un par un. Fais tourner le moteur dans les deux sens, sans jamais fermer le haut et le bas d'une même branche.", { but: "deux-sens", texte: ["Obtiens les deux sens de rotation, sans court-circuit."] }),
      notion("Le temps mort", [
        "Un MOSFET met plus de temps à se bloquer qu'à s'ouvrir. Si l'on commute P1 et N1 au même instant, ils conduisent ensemble quelques centaines de nanosecondes : c'est la **conduction croisée**.",
        "La commande impose un **temps mort** : les deux d'une branche sont bloqués un court instant avant que l'autre ne s'ouvre. Pendant ce temps, les diodes internes assurent la roue libre.",
      ]),
      piege("Les quatre diodes déjà là", [
        "Chaque MOSFET du pont a sa diode interne, dans le bon sens pour la roue libre. Pas besoin d'ajouter quatre diodes, à condition que les MOSFET supportent ce courant inverse.",
      ]),
      bilan(
        "**Pont en H** : P1 + N2 un sens, P2 + N1 l'autre.",
        "**Jamais** le haut et le bas d'une même branche.",
        "Un **temps mort** évite la conduction croisée ; les diodes internes font la roue libre.",
      ),
    ],
  },
  {
    ref: "3.9C",
    section: 9,
    title: "Une grille qui doit aller vite",
    minutes: 10,
    goal: "Dimensionner la commande de grille d'un MOSFET de puissance et calculer le temps mort nécessaire.",
    ecrans: [
      notion("Le driver de grille", [
        "Un MOSFET de puissance a une charge de grille de **20 à 100 nC**. Une sortie logique, qui ne fournit que quelques mA, mettrait des dizaines de µs à l'ouvrir.",
        "Un **driver** de grille est un petit étage push-pull qui fournit des pointes de **un ampère ou plus**, à travers une résistance de grille de quelques ohms.",
      ], { schema: "fet-grille" }),
      calcul("Driver de 12 V, résistance de grille de 10 Ω. Pointe de courant de grille ?", 12 / 10, "A",
        "I = V / R au premier instant.",
        ["12 / 10.", "**1,2 A**."]),
      calcul("Qg = 30 nC, courant de grille moyen de 0,6 A. Temps de commutation ?", 30e-9 / 0.6, "s",
        "t = Qg / I.",
        ["30 nC / 0,6 A.", "t = **50 ns**."]),
      exemple("Choisir le temps mort", "Dans une branche, P1 met 180 ns à se bloquer, N1 met 60 ns à s'ouvrir.", [
        "Si l'on donne les deux ordres au même instant, N1 conduit après 60 ns alors que P1 conduit encore jusqu'à 180 ns.",
        "Il faut retarder l'ordre de N1 d'au moins **120 ns**.",
        "Avec une marge pour la dispersion et la température, on prend **250 ns** de temps mort.",
      ]),
      qcm("Pourquoi une résistance de grille de quelques ohms, plutôt que zéro ?", ["Elle amortit les oscillations entre la capacité de grille et l'inductance des fils", "Elle augmente le courant de grille", "Elle remplace la résistance de rappel", "Elle protège la batterie"], 0,
        "Sans elle, la grille et les fils forment un circuit résonant qui sonne à chaque front."),
      bilan(
        "MOSFET de puissance : **Qg de 20 à 100 nC**.",
        "Driver : pointe ≈ **Vdriver / Rg** ; commutation **t = Qg / I**.",
        "Temps mort > **différence entre blocage et ouverture**, avec marge.",
      ),
    ],
  },
  {
    ref: "3.9D",
    section: 9,
    title: "Freiner pile sur la station",
    minutes: 10,
    goal: "Arrêter le moteur net avec le pont en H, et comprendre le freinage par court-circuit.",
    ecrans: [
      notion("Roue libre ou frein", [
        "Si l'on bloque les quatre MOSFET, le moteur continue sur son élan : c'est la **roue libre**. L'accord dépasse la station.",
        "Si l'on ouvre **les deux N du bas**, le moteur est court-circuité sur lui-même. En tournant, il produit une tension (sa force contre-électromotrice) qui fait circuler un courant **qui le freine**.",
      ]),
      calcul("Le moteur lancé produit 6 V ; son bobinage fait 8 Ω. Courant de freinage au premier instant ?", 6 / 8, "A",
        "I = E / R.",
        ["6 / 8.", "**0,75 A**, qui s'éteint en quelques dizaines de millisecondes."]),
      calcul("Puissance dissipée dans le bobinage à cet instant ?", 0.75 * 0.75 * 8, "W",
        "P = R × I².",
        ["8 × 0,5625.", "**4,5 W**, pendant un instant très court."]),
      radio("Le module « accord motorisé »", [
        "La logique lance le moteur dans un sens (P1 + N2), surveille l'indicateur de force du signal mémorisé (section 5), et dès qu'une station dépasse le seuil, ouvre **N1 et N2 ensemble** : frein.",
        "Le pont en H est commandé avec un temps mort de 250 ns, et ses quatre diodes internes font la roue libre.",
      ], { schema: "pont-h-moteur" }),
      qcm("On veut freiner en ouvrant P1 et P2 ensemble plutôt que N1 et N2. Ça marche ?", ["Oui, le moteur est aussi court-circuité, par le haut", "Non, ça court-circuite la batterie", "Non, le moteur accélère", "Oui, mais seulement dans un sens"], 0,
        "P1 et P2 relient les deux bornes du moteur au +12 V : il est court-circuité, sans toucher à la masse."),
      qcm("Un MOSFET du pont chauffe énormément pendant les inversions de sens, pas en marche continue. Suspect n° 1 ?", ["Un temps mort trop court : conduction croisée", "RDS(on) trop faible", "La diode de roue libre", "La résistance de rappel de grille"], 0,
        "La chaleur n'apparaît qu'aux commutations : les deux MOSFET d'une branche se chevauchent."),
      bilan(
        "Tout bloqué : **roue libre**. Les deux N (ou les deux P) ouverts : **frein**.",
        "Courant de freinage ≈ **E / Rbobinage**.",
        "Chaleur aux commutations : vérifier le **temps mort**.",
      ),
    ],
  },
];
