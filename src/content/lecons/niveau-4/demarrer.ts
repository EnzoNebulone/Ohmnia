/** Section 1 · Démarrer : le studio de la radio et l'AOP ; le voyant « À l'antenne » est un comparateur. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const DEMARRER_4: Lecon[] = [
  {
    ref: "4.1A",
    section: 1,
    title: "Le studio de la radio",
    minutes: 8,
    goal: "Découvrir le projet du niveau : un petit studio pour parler à l'antenne, bâti module par module autour de l'amplificateur opérationnel.",
    ecrans: [
      radio("Un studio pour la radio", [
        "La radio sait recevoir, amplifier et vivre sur batterie. Il lui manque une voix : au niveau 4, tu lui construis un **studio**, un micro, une musique, un mélange, et un casque pour s'écouter.",
        "Chaque module repose sur le même composant : l'**amplificateur opérationnel**, ou AOP.",
      ], { schema: "studio-plan" }),
      notion("Un ampli de différence à très grand gain", [
        "Un AOP a deux entrées, **+** et **−**, et une sortie. Il amplifie la **différence** entre elles : Vs = A × (V+ − V−).",
        "Le gain A, dit **en boucle ouverte**, est énorme : 100 000 à un million. Il varie d'un exemplaire à l'autre et avec la température, et ce n'est pas grave, on verra pourquoi.",
      ], { schema: "aop-symbole", formule: "Vs = A × (V+ − V−)" }),
      calcul("A = 200 000. Quelle différence d'entrée suffit pour 10 V en sortie ?", 10 / 200000, "V",
        "Divise la sortie par le gain.",
        ["10 / 200 000.", "**50 µV** : une différence minuscule fait déjà basculer la sortie."]),
      notion("Les rails", [
        "La sortie ne peut pas dépasser ses alimentations, les **rails**. Le studio démarre sur une alimentation de labo **±12 V** ; à la section 5, il passera sur la batterie de la radio.",
        "Un TL071 ne s'approche des rails qu'à 1,5 V environ : sa sortie reste entre **−10,5 V et +10,5 V**.",
      ], { schema: "aop-saturation" }),
      qcm("V+ = 1,002 V et V− = 1,000 V, sans rien d'autre. La sortie d'un TL071 sur ±12 V est…", ["Collée vers +10,5 V", "À 2 mV", "À 1 V", "Collée vers −10,5 V"], 0,
        "2 mV × 200 000 = 400 V demandés : la sortie bute sur le rail haut."),
      exemple("Le brochage du TL071", "Boîtier DIP-8 vu de dessus, encoche à gauche.", [
        "Broche 2 : entrée **−** ; broche 3 : entrée **+** ; broche 6 : **sortie**.",
        "Broche 7 : rail **+12 V** ; broche 4 : rail **−12 V**.",
        "Les broches 1, 5 et 8 servent au réglage du décalage : on les laisse en l'air.",
      ]),
      bilan(
        "Le studio : un module à AOP par section.",
        "AOP : **Vs = A (V+ − V−)**, A de 10⁵ à 10⁶.",
        "La sortie reste entre les **rails** (à 1,5 V près pour un TL071).",
      ),
    ],
  },
  {
    ref: "4.1B",
    section: 1,
    title: "Le comparateur du voyant « À l'antenne »",
    minutes: 9,
    goal: "Utiliser l'AOP sans contre-réaction comme comparateur, et allumer un voyant quand un niveau dépasse un seuil.",
    ecrans: [
      radio("Le voyant rouge", [
        "Dans un studio, un voyant rouge **« À l'antenne »** prévient que le micro est ouvert. Le tien s'allume quand le niveau du micro dépasse un seuil.",
        "Pas besoin d'amplifier proprement : il faut juste dire **oui ou non**. C'est le travail du comparateur.",
      ]),
      notion("Le comparateur", [
        "Le niveau va sur l'entrée **+**, un seuil fixe sur l'entrée **−**. Au-dessus du seuil, la sortie bute en haut ; en dessous, elle bute en bas.",
        "Le seuil vient d'un **pont diviseur** sur le rail, ou d'une diode zener si le rail bouge.",
      ], { formule: "V+ > V− → sortie haute" }),
      calcul("Seuil tiré du +12 V par un pont de 10 kΩ (en haut) et 2,2 kΩ (en bas). Valeur du seuil ?", 12 * 2.2 / 12.2, "V",
        "Pont diviseur : 12 × R bas / (R haut + R bas).",
        ["12 × 2,2 / 12,2.", "Seuil ≈ **2,16 V**."], { tol: 0.02 }),
      calcul("La sortie haute (+10,5 V) allume une LED rouge (1,8 V) à 10 mA. Quelle résistance ?", (10.5 - 1.8) / 0.01, "Ω",
        "La résistance porte la sortie moins la LED.",
        ["(10,5 − 1,8) / 10 mA.", "R = **870 Ω** : on prend **820 Ω** ou 1 kΩ."]),
      piege("Sortie basse à −10,5 V", [
        "Sur ±12 V, la sortie basse vaut −10,5 V : la LED se retrouve **en inverse** sous plus de 10 V, au-delà de ce qu'elle supporte (souvent 5 V).",
        "Une diode ordinaire en série, ou en antiparallèle sur la LED, la protège.",
      ]),
      qcm("Un comparateur a-t-il une boucle de contre-réaction ?", ["Non, la sortie bute sur un rail", "Oui, de la sortie vers −", "Oui, de la sortie vers +, toujours", "Seulement en alternatif"], 0,
        "Sans boucle, le gain énorme fait basculer la sortie d'un rail à l'autre."),
      exemple("Le voyant à fenêtre", "On veut le voyant allumé si le niveau est entre 1 V et 4 V : micro ouvert, mais pas saturé.", [
        "Deux comparateurs : l'un vérifie « niveau > 1 V », l'autre « niveau < 4 V ».",
        "Avec des comparateurs à sortie à collecteur ouvert, chacun peut **éteindre** la LED : elle ne brille que si les deux sont d'accord.",
        "C'est une **fenêtre** : un ET logique fait avec deux comparateurs.",
      ], { schema: "aop-fenetre" }),
      bilan(
        "Comparateur : AOP **sans contre-réaction**, sortie sur un rail ou l'autre.",
        "Le seuil vient d'un pont ou d'une référence.",
        "Deux comparateurs font une **fenêtre**.",
      ),
    ],
  },
  {
    ref: "4.1C",
    section: 1,
    title: "Les deux règles d'or",
    minutes: 9,
    goal: "Comprendre ce que fait la contre-réaction et analyser tout montage à AOP avec deux règles simples.",
    ecrans: [
      notion("Refermer la boucle", [
        "Relie la sortie à l'entrée **−**, directement ou par des résistances. Si la sortie monte trop, V− monte, la différence baisse, la sortie redescend.",
        "L'AOP se stabilise au point où **V− ≈ V+**. Son énorme gain ne sert plus qu'à rendre cet équilibre exact.",
      ], { schema: "aop-regles" }),
      notion("Règle 1 : la sortie égalise les entrées", [
        "Avec contre-réaction, **la sortie fait tout pour que V+ = V−**.",
        "Règle 2 : **les entrées ne prennent aucun courant** (quelques picoampères pour un TL071).",
        "Ces deux règles suffisent à calculer presque tous les montages du studio.",
      ], { formule: "V+ = V− · I+ = I− = 0" }),
      exemple("Le suiveur", "La sortie est reliée directement à l'entrée −, le signal arrive sur +.", [
        "Règle 1 : V− = V+, donc **Vs = Ve**.",
        "Règle 2 : l'entrée ne prend rien : la source du signal n'est pas chargée.",
        "Le suiveur ne gagne rien en tension mais tout en courant : c'est un **tampon**.",
      ], { schema: "aop-suiveur" }),
      calcul("Suiveur, Ve = 3 V, charge de 1 kΩ. Courant fourni par la sortie ?", 3e-3, "A",
        "Vs = 3 V sur 1 kΩ.",
        ["3 / 1 000.", "**3 mA**, que la source du signal n'a pas à fournir."]),
      piege("Les règles ont une condition", [
        "Elles ne valent que si la sortie **peut** égaliser : pas collée à un rail, pas trop lente pour le signal, pas limitée en courant.",
        "Une sortie bloquée à +10,5 V ne suit plus rien, et V+ ≠ V−.",
      ]),
      qcm("Avec contre-réaction et une sortie libre, la différence V+ − V− vaut…", ["Presque zéro", "La sortie divisée par 2", "0,65 V", "Le rail"], 0,
        "Vs / A, soit quelques microvolts."),
      bilan(
        "Contre-réaction : de la sortie vers **−**.",
        "Règle 1 : **V+ = V−** ; règle 2 : **aucun courant d'entrée**.",
        "Valables tant que la sortie n'est pas saturée.",
      ),
    ],
  },
  {
    ref: "4.1D",
    section: 1,
    title: "Un voyant qui ne papillote pas",
    minutes: 9,
    goal: "Ajouter une hystérésis à un comparateur pour qu'un niveau qui tremble autour du seuil ne fasse pas clignoter le voyant.",
    ecrans: [
      radio("Le voyant qui papillote", [
        "Quand la voix tremble autour du seuil, le comparateur bascule des dizaines de fois par seconde : le voyant **papillote**.",
        "Il faut deux seuils : un pour allumer, un plus bas pour éteindre.",
      ]),
      notion("L'hystérésis", [
        "On renvoie un peu de la sortie sur l'entrée **+** par une grande résistance : c'est une réaction **positive**.",
        "Sortie haute, le seuil monte ; sortie basse, il descend. L'écart entre les deux est l'**hystérésis** : tant que le bruit est plus petit, plus de rebond.",
      ], { schema: "aop-schmitt" }),
      calcul("Seuil de 2 V donné par un pont qui vaut 5 kΩ vu de l'entrée +, réaction de 220 kΩ depuis une sortie de ±10,5 V. Écart total entre les deux seuils (environ) ?", 2 * 10.5 * 5000 / 225000, "V",
        "Chaque basculement déplace le seuil d'environ ±10,5 × 5 k / (220 k + 5 k).",
        ["Déplacement ≈ 10,5 × 5 / 225 ≈ 0,23 V de chaque côté.", "Écart ≈ **0,47 V**, plus large que le tremblement de la voix."], { tol: 0.1 }),
      labo("Le voyant net", "aop-comparateur", "Le niveau du micro monte lentement en tremblant. Règle le seuil et l'hystérésis pour que le voyant s'allume une seule fois.", { but: "net", texte: ["Seuil entre 1,5 et 2,5 V, et un seul basculement."] }),
      qcm("Pourquoi l'hystérésis passe-t-elle par l'entrée + ?", ["C'est une réaction positive qui renforce le basculement", "Pour égaliser les entrées", "Pour réduire le gain", "Pour protéger la LED"], 0,
        "Une réaction vers − stabiliserait ; vers +, elle accélère et mémorise le basculement."),
      piege("Trop d'hystérésis", [
        "Un écart trop grand rend le voyant paresseux : il reste allumé longtemps après la fin de la phrase.",
        "On vise un écart un peu plus grand que le bruit, pas davantage.",
      ]),
      bilan(
        "Un niveau bruité autour d'un seuil fait **papilloter** un comparateur.",
        "**Hystérésis** : réaction positive vers +, deux seuils.",
        "Écart à choisir juste au-dessus du bruit.",
      ),
    ],
  },
];
