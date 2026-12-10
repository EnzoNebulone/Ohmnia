/** Section 7 · L'interrupteur général : le MOSFET P côté haut, et la pile à l'envers. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const GENERAL_3: Lecon[] = [
  {
    ref: "3.7A",
    section: 7,
    title: "Couper le +",
    minutes: 9,
    goal: "Commuter le + d'une charge reliée à la masse avec un MOSFET P, et calculer sa tension de grille.",
    ecrans: [
      radio("L'interrupteur général", [
        "Toute la radio est reliée à la masse commune : on ne peut pas couper son retour. L'interrupteur général doit couper **le +** de la batterie.",
        "Côté +, on retrouve le choix du niveau 2 : c'est le transistor **canal P** qui commute, source au +.",
      ]),
      notion("Le MOSFET P côté haut", [
        "Source au +12 V, drain vers la radio. Grille au +12 V : **VGS = 0**, il est bloqué. Grille tirée vers la masse : **VGS = −12 V**, il est grand ouvert.",
        "Pour un P, tout se lit en négatif : il conduit quand sa grille est **sous** sa source d'au moins le seuil.",
      ], { schema: "fet-high-side" }),
      calcul("Batterie pleine à 14 V, grille tirée à la masse. Combien vaut VGS ?", -14, "V",
        "VGS = VG − VS.",
        ["0 − 14.", "VGS = **−14 V** : sous les ±20 V permis."]),
      qcm("Pourquoi pas un MOSFET N, source vers la radio, drain au + ?", ["Sa grille devrait monter au-dessus du +12 V pour qu'il conduise", "Il ne supporte pas 12 V", "Il conduirait à l'envers", "Il consommerait du courant de grille"], 0,
        "La source d'un N côté haut monte jusqu'à près de 12 V : il faudrait une grille vers 17 V, que la batterie ne fournit pas."),
      calcul("RDS(on) du P : 60 mΩ. La radio consomme 0,4 A au plus fort. Chute de tension dans l'interrupteur ?", 0.4 * 0.06, "V",
        "U = I × RDS(on).",
        ["0,4 × 0,06.", "**24 mV** : invisible pour la radio."]),
      piege("La grille au mauvais endroit", [
        "La tension de grille d'un P se compte **par rapport à sa source**, donc par rapport au +. Une grille « à 3,3 V » ne veut rien dire tant qu'on ne sait pas où est la source.",
        "Sur 12 V, une grille à 3,3 V donne VGS = −8,7 V : le P est **ouvert**, alors qu'on croyait l'avoir éteint.",
      ]),
      bilan(
        "Couper le + : **MOSFET P, source au +**.",
        "Grille au + : bloqué. Grille vers la masse : **VGS négatif**, passant.",
        "VGS se lit **par rapport à la source**.",
      ),
    ],
  },
  {
    ref: "3.7B",
    section: 7,
    title: "Commander le P depuis la logique",
    minutes: 10,
    goal: "Piloter un MOSFET P côté haut depuis une sortie 3,3 V grâce à un petit MOSFET N.",
    ecrans: [
      notion("Un petit N fait le relais", [
        "La logique en 3,3 V ne peut pas monter la grille du P à 12 V pour l'éteindre. On intercale un **2N7000** côté bas, qui tire la grille du P vers la masse.",
        "Une **100 kΩ** entre grille et source du P le garde bloqué quand le 2N7000 est ouvert.",
      ], { schema: "fet-p-commande" }),
      exemple("Les tensions dans le montage", "100 kΩ de la grille du P au +12 V, 10 kΩ de la grille au drain du 2N7000.", [
        "Logique à 0 : 2N7000 bloqué, aucun courant, grille du P à 12 V : **VGS = 0**, radio éteinte.",
        "Logique à 3,3 V : 2N7000 passant. Le pont 100 k / 10 k place la grille du P à 12 × 10 / 110 ≈ **1,1 V**.",
        "VGS ≈ 1,1 − 12 = **−10,9 V** : le P est grand ouvert.",
      ]),
      calcul("Radio allumée : quel courant consomme ce pont de commande ?", 12 / 110000, "A",
        "Le pont fait 110 kΩ sous 12 V.",
        ["12 / 110 000.", "≈ **109 µA**, négligeable devant la radio."], { tol: 0.03 }),
      qcm("Radio éteinte, que consomme la commande ?", ["Presque rien : le 2N7000 est bloqué et aucun courant ne traverse le pont", "109 µA", "La moitié du courant de la radio", "Le courant de grille du P"], 0,
        "C'est tout l'intérêt : en veille, l'interrupteur général ne coûte rien."),
      calcul("La sortie logique alimente la grille du 2N7000 (100 pF) à travers 1 kΩ. Constante de temps ?", 1000 * 100e-12, "s",
        "τ = R × C.",
        ["1 kΩ × 100 pF.", "τ = **100 ns** : la commande est instantanée à notre échelle."]),
      bilan(
        "Un **2N7000** côté bas tire la grille du P.",
        "**100 kΩ** grille-source garde le P bloqué au repos.",
        "Allumé, le pont coûte une centaine de µA ; éteint, **rien**.",
      ),
    ],
  },
  {
    ref: "3.7C",
    section: 7,
    title: "La pile à l'envers",
    minutes: 11,
    goal: "Protéger la radio contre une batterie branchée à l'envers avec un MOSFET P, plutôt qu'avec une diode.",
    ecrans: [
      radio("Le connecteur réversible", [
        "Le bloc de batteries se branche par un connecteur qu'un enfant peut retourner. À l'envers, le préampli, la logique et l'ampli recevraient −12 V : tout grillerait.",
      ]),
      notion("La solution simple : une diode", [
        "Une diode en série laisse passer le courant dans le bon sens et le bloque dans l'autre. Mais elle **coûte** sa tension directe, en permanence.",
      ]),
      calcul("Diode de 0,7 V en série, radio à 0,2 A en moyenne. Puissance perdue ?", 0.7 * 0.2, "W",
        "P = U × I.",
        ["0,7 × 0,2.", "**0,14 W** perdus, et 0,7 V de moins pour la radio."]),
      exemple("Le MOSFET P « à l'envers »", "On place un P dans le fil +, **drain côté batterie**, source côté radio, grille à la masse.", [
        "Batterie dans le bon sens : la diode interne du P conduit d'abord, la source monte à 11,3 V. VGS ≈ −11,3 V : le canal s'ouvre et court-circuite la diode.",
        "La chute devient **I × RDS(on)**, quelques millivolts.",
        "Batterie à l'envers : le drain est à −12 V, la diode interne est bloquée, la source reste à 0 : **VGS = 0**, le canal reste fermé. Rien ne passe.",
      ], { schema: "fet-protection" }),
      calcul("Même radio (0,2 A), P de 50 mΩ. Puissance perdue ?", 0.2 * 0.2 * 0.05, "W",
        "P = I² × RDS(on).",
        ["0,04 × 0,05.", "**2 mW** : soixante-dix fois moins que la diode."]),
      qcm("Dans ce montage, le P est « monté à l'envers » (courant de drain vers source) parce que…", ["Sa diode interne doit être dans le sens passant pour que la batterie démarre le montage", "C'est une erreur qui ne change rien", "Un P ne conduit que de la source vers le drain", "Pour diminuer RDS(on)"], 0,
        "Retourné dans l'autre sens, la diode interne laisserait passer la batterie inversée : plus de protection."),
      bilan(
        "Diode série : protège, mais coûte **0,7 V × I** en permanence.",
        "MOSFET P **drain côté batterie, grille à la masse** : la diode interne démarre, le canal court-circuite.",
        "Pertes : **I² × RDS(on)**, quelques mW.",
      ),
    ],
  },
  {
    ref: "3.7D",
    section: 7,
    title: "Protéger la grille, adoucir l'allumage",
    minutes: 10,
    goal: "Garder VGS dans ses limites quand la tension monte, et limiter le courant d'appel à la mise en marche.",
    ecrans: [
      notion("Quand la radio est sur le chargeur", [
        "Branchée sur son chargeur (section 10), la ligne +12 V peut monter à **18 V**. La grille du P de l'interrupteur général, tirée vers 1,6 V par le pont, verrait **VGS ≈ −16,4 V**.",
        "On approche des ±20 V, et une pointe de tension pourrait percer l'oxyde.",
      ]),
      notion("La zener de grille", [
        "Une **zener de 12 V** entre grille et source du P plafonne VGS à −12 V, quelle que soit l'alimentation. La 10 kΩ en série limite le courant qui la traverse.",
      ]),
      calcul("Sous 18 V, la zener tient 12 V. Quel courant traverse la 10 kΩ ? (le 2N7000 est passant)", (18 - 12) / 10000, "A",
        "La 10 kΩ porte ce qui reste après la zener.",
        ["(18 − 12) / 10 000.", "**0,6 mA**."]),
      notion("Le courant d'appel", [
        "Derrière l'interrupteur, les condensateurs de l'ampli (470 µF au total) sont vides. Si le P s'ouvre d'un coup, il les charge avec une pointe de plusieurs ampères qui fait sauter la tension de la batterie, et la logique redémarre.",
        "Un condensateur entre grille et drain du P **ralentit** sa montée : la tension de sortie monte en rampe, et le courant d'appel vaut **C × dV/dt**.",
      ], { formule: "I = C × dV/dt" }),
      calcul("La sortie monte de 0 à 12 V en 10 ms sur 470 µF. Courant d'appel ?", 470e-6 * (12 / 0.01), "A",
        "dV/dt = 12 V / 10 ms = 1 200 V/s.",
        ["470 µF × 1 200 V/s.", "I ≈ **0,56 A** : la batterie le fournit sans broncher."], { tol: 0.03 }),
      radio("Le module « interrupteur général »", [
        "Un P protège contre la batterie à l'envers, un second P sert d'interrupteur général, piloté par un 2N7000 depuis la logique, avec sa zener de grille et son démarrage en rampe.",
        "Section 8 : c'est le bouton marche/veille qui commandera ce 2N7000.",
      ], { schema: "fet-p-commande" }),
      bilan(
        "**Zener de 12 V** entre grille et source : VGS reste dans ses limites.",
        "Un condensateur de grille fait **monter la sortie en rampe**.",
        "Courant d'appel = **C × dV/dt**.",
      ),
    ],
  },
];
