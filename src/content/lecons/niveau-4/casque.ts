/** Section 6 · L'ampli casque : courant de sortie, push-pull dans la boucle, vitesse de balayage, produit gain-bande. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const CASQUE_4: Lecon[] = [
  {
    ref: "4.6A",
    section: 6,
    title: "Ce qu'un AOP peut fournir",
    minutes: 9,
    goal: "Connaître les limites de sortie d'un AOP, en tension et en courant, et voir pourquoi un casque de 32 Ω les dépasse.",
    ecrans: [
      radio("S'écouter au casque", [
        "L'animateur veut s'entendre au **casque** pendant l'émission. Un casque de studio courant fait **32 Ω**.",
        "Une sortie d'AOP suffit-elle ?",
      ]),
      notion("Deux limites", [
        "En tension, la sortie reste à distance des rails. En courant, un AOP courant fournit **environ 25 mA** au plus, puis sa protection interne le limite.",
        "Sur une petite résistance de charge, c'est la limite de **courant** qui frappe en premier.",
      ]),
      calcul("25 mA au plus dans 32 Ω. Crête de tension maximale ?", 0.025 * 32, "V",
        "U = R × I.",
        ["32 × 0,025.", "**0,8 V** crête : bien moins que les 10,5 V permis par les rails."]),
      calcul("Puissance moyenne dans le casque pour 0,8 V crête (sinus) ?", 0.8 ** 2 / (2 * 32), "W",
        "P = Vcrête² / (2R).",
        ["0,64 / 64.", "**10 mW** : juste, pour un studio un peu bruyant."]),
      piege("L'écrêtage par le courant", [
        "Quand la charge demande plus que 25 mA, la sortie ne suit plus : la sinusoïde est **aplatie**, comme sur un rail, mais bien avant lui.",
        "Les règles d'or ne tiennent plus pendant ces instants.",
      ]),
      qcm("Pour une charge de 10 kΩ, qu'est-ce qui limite un AOP sur ±12 V ?", ["Les rails : 10,5 V × 10 kΩ ne demande qu'1 mA", "Le courant de 25 mA", "Le gain en boucle ouverte", "Rien du tout"], 0,
        "Sur une grande charge, la tension bute avant le courant."),
      bilan(
        "Sortie d'AOP : à **1,5 V des rails** et environ **25 mA**.",
        "Sur 32 Ω, le courant limite à **0,8 V** crête.",
        "Au-delà, la sortie est écrêtée.",
      ),
    ],
  },
  {
    ref: "4.6B",
    section: 6,
    title: "Un push-pull dans la boucle",
    minutes: 11,
    goal: "Ajouter un étage de puissance à un AOP et laisser la contre-réaction effacer ses défauts.",
    ecrans: [
      notion("L'AOP commande, les transistors fournissent", [
        "On place un **push-pull** (un NPN pour monter, un PNP pour descendre) après l'AOP. Le courant du casque vient des transistors, l'AOP ne fournit que leurs courants de base.",
        "Et surtout, le **retour** part de la sortie du push-pull, pas de celle de l'AOP.",
      ], { schema: "aop-casque" }),
      exemple("Le croisement disparaît", "Un push-pull seul a une zone morte de ±0,65 V autour de zéro (distorsion de croisement).", [
        "Dans la boucle, l'AOP voit que la sortie ne suit pas et pousse sa propre sortie de 0,65 V en plus pour franchir la zone morte.",
        "Il le fait très vite, grâce à son gain énorme : la zone morte est **divisée** par ce gain.",
        "Le défaut de 0,65 V devient quelques microvolts, mais seulement si l'AOP est assez rapide pour sauter la marche.",
      ]),
      calcul("Bêta des transistors 100, casque 32 Ω, 3 V crête. Courant crête demandé à l'AOP ?", 3 / 32 / 100, "A",
        "Courant du casque divisé par le bêta.",
        ["3 / 32 ≈ 94 mA dans le casque.", "L'AOP fournit ≈ **0,94 mA**."], { tol: 0.03 }),
      labo("Fort et propre", "aop-casque", "Ajoute le push-pull et monte le casque à au moins 2 V crête sans écrêtage ni déformation.", { but: "fort" }),
      qcm("Pourquoi le retour part-il de la sortie du push-pull ?", ["Pour que la boucle corrige aussi les défauts des transistors", "Pour réduire le gain", "Pour protéger l'AOP du court-circuit", "Pour économiser une résistance"], 0,
        "La boucle ne corrige que ce qui est à l'intérieur."),
      bilan(
        "AOP + **push-pull** : le courant vient des transistors.",
        "Retour pris **après** le push-pull.",
        "La boucle efface le **croisement** et les VBE.",
      ),
    ],
  },
  {
    ref: "4.6C",
    section: 6,
    title: "La vitesse de balayage",
    minutes: 10,
    goal: "Calculer la pente maximale d'un signal et vérifier qu'un AOP peut la suivre sans transformer un sinus en triangle.",
    ecrans: [
      notion("Une pente maximale", [
        "La sortie d'un AOP ne peut pas monter plus vite qu'une certaine pente, sa **vitesse de balayage** : 13 V/µs pour un TL071, 0,3 V/µs pour un LM358.",
        "Un sinus d'amplitude A à la fréquence f a une pente maximale de **2π f A** au passage par zéro.",
      ], { schema: "aop-slew", formule: "pente max = 2π f A" }),
      calcul("Sinus de 3 V crête à 20 kHz. Pente maximale (en V/µs) ?", 2 * Math.PI * 20000 * 3 / 1e6, "V/µs",
        "2π f A, puis divise par 10⁶.",
        ["6,28 × 20 000 × 3 ≈ 377 000 V/s.", "≈ **0,38 V/µs** : trop pour un LM358 (0,3 V/µs), facile pour un TL071."], { tol: 0.03 }),
      calcul("LM358 (0,3 V/µs). Fréquence maximale d'un sinus de 3 V crête sans déformation ?", 0.3e6 / (2 * Math.PI * 3), "Hz",
        "f = pente / (2π A).",
        ["300 000 / (6,28 × 3).", "f ≈ **16 kHz** : les aigus du casque seraient déformés."], { tol: 0.03 }),
      piege("Ce n'est pas un filtre", [
        "Une limite de bande atténue en gardant la forme. La vitesse de balayage, elle, **déforme** : le sinus devient triangle, et l'amplitude baisse.",
        "Elle frappe d'autant plus que le signal est **grand**.",
      ]),
      qcm("Un sinus se transforme en triangle en sortie. Si on réduit son amplitude…", ["Il redevient sinus", "Il reste triangle", "Il devient carré", "La fréquence change"], 0,
        "La pente demandée baisse avec l'amplitude."),
      bilan(
        "Pente d'un sinus : **2π f A**.",
        "Elle doit rester sous la **vitesse de balayage** de l'AOP.",
        "Défaut des grands signaux rapides : sinus → triangle.",
      ),
    ],
  },
  {
    ref: "4.6D",
    section: 6,
    title: "Gain et bande passante",
    minutes: 10,
    goal: "Utiliser le produit gain-bande pour savoir jusqu'à quelle fréquence un étage tient son gain, et répartir le gain sur deux étages.",
    ecrans: [
      notion("Le produit gain-bande", [
        "Le gain en boucle ouverte d'un AOP baisse avec la fréquence : il est divisé par 10 chaque fois que la fréquence est multipliée par 10. Il vaut 1 à la fréquence **fT**, le **produit gain-bande** : 3 MHz pour un TL071.",
        "Un étage de gain G tient ce gain jusqu'à environ **fT / G**.",
      ], { schema: "aop-bode", formule: "bande ≈ fT / G" }),
      calcul("TL071 (3 MHz) en non inverseur de gain 100. Bande passante ?", 3e6 / 100, "Hz",
        "fT / G.",
        ["3 MHz / 100.", "**30 kHz** : ça passe pour l'audio, de justesse."]),
      calcul("LM358 (1 MHz), même gain de 100. Bande passante ?", 1e6 / 100, "Hz",
        "fT / G.",
        ["1 MHz / 100.", "**10 kHz** : les aigus de la voix seraient atténués."]),
      exemple("Répartir le gain", "On a besoin d'un gain de 1 000 avec des LM358.", [
        "Un seul étage : 1 MHz / 1 000 = **1 kHz** de bande. Inutilisable.",
        "Deux étages de 31,6 chacun : 1 MHz / 31,6 ≈ **32 kHz** chacun ; en cascade, environ 20 kHz.",
        "Deux étages moyens valent mieux qu'un étage énorme.",
      ]),
      qcm("Un TL071 en suiveur (gain 1). Bande passante ?", ["Environ 3 MHz", "30 kHz", "1 kHz", "Infinie"], 0,
        "fT / 1 : toute la bande de l'AOP."),
      bilan(
        "**fT** : fréquence où le gain en boucle ouverte vaut 1.",
        "Un étage de gain G tient jusqu'à **fT / G**.",
        "Gros gain : le **répartir** sur deux étages.",
      ),
    ],
  },
];
