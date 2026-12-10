/** Section 5 · Le studio sur la batterie : alimentation unique, masse virtuelle, AOP adaptés et alimentation stabilisée. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const ALIM_4: Lecon[] = [
  {
    ref: "4.5A",
    section: 5,
    title: "Une seule batterie",
    minutes: 10,
    goal: "Faire fonctionner un AOP audio sur une seule tension en polarisant son entrée à mi-tension.",
    ecrans: [
      radio("Le studio part en reportage", [
        "Le studio doit suivre la radio nomade en extérieur : plus d'alimentation ±12 V, seulement la **batterie de 12 V**.",
        "Problème : un signal audio monte et descend autour de 0 V, et l'AOP ne peut plus descendre sous 0 V.",
      ]),
      notion("Polariser à mi-tension", [
        "On fait vivre le signal autour de **6 V**, la moitié de la batterie. Un pont de deux résistances égales fixe l'entrée + à 6 V, et des **condensateurs de liaison** isolent le continu à l'entrée et à la sortie.",
        "La sortie oscille alors autour de 6 V, entre ses deux limites.",
      ], { schema: "aop-unique" }),
      calcul("Batterie à 12 V, TL071 dont la sortie reste à 1,5 V des rails. Crête maximale autour de 6 V ?", 4.5, "V",
        "De 6 V à 10,5 V.",
        ["10,5 − 6.", "**4,5 V** crête, contre 10,5 V sur ±12 V."]),
      calcul("La batterie s'use et tombe à 10 V. Le pont donne alors… ?", 5, "V",
        "Toujours la moitié.",
        ["10 / 2.", "**5 V** : le point de repos suit la batterie, et reste centré."]),
      piege("Le non inverseur sur une seule tension", [
        "Avec un non inverseur, le pont de mi-tension serait amplifié lui aussi par 1 + Rf / R1, et la sortie collerait au rail.",
        "On met un condensateur en série avec R1 : le continu voit un gain de 1, le signal voit le gain voulu.",
      ]),
      qcm("Pourquoi des condensateurs de liaison sur une seule tension ?", ["Pour ne pas transmettre les 6 V de repos au module suivant", "Pour augmenter le gain", "Pour filtrer les aigus", "Pour protéger contre l'inversion"], 0,
        "Chaque module a son propre point de repos ; seul le signal doit passer."),
      bilan(
        "Une seule tension : le signal vit autour de **V / 2**.",
        "Pont à l'entrée +, **condensateurs** de liaison.",
        "L'excursion est réduite de moitié.",
      ),
    ],
  },
  {
    ref: "4.5B",
    section: 5,
    title: "La masse virtuelle tamponnée",
    minutes: 10,
    goal: "Créer une masse de signal commune à 6 V qui tient le courant que lui renvoient les modules.",
    ecrans: [
      notion("Une masse partagée", [
        "Plutôt qu'un pont par module, on crée **une seule masse de signal** à 6 V, à laquelle tous les modules se réfèrent.",
        "Mais les modules lui renvoient du courant (les charges, le casque) : un simple pont s'écroulerait.",
      ]),
      calcul("Pont de 10 kΩ / 10 kΩ sur 12 V. Résistance vue du point milieu ?", 5000, "Ω",
        "Les deux résistances en parallèle.",
        ["10 k ∥ 10 k.", "**5 kΩ** : 1 mA demandé le ferait bouger de 5 V."]),
      notion("Un suiveur pour la tenir", [
        "Un AOP en **suiveur** recopie le point milieu avec une sortie presque idéale : il tient les 6 V jusqu'à sa limite de courant (environ 25 mA).",
        "Un condensateur sur le pont filtre le bruit de la batterie.",
      ], { schema: "aop-masse" }),
      labo("La masse qui tient", "aop-masse", "Le studio demande 10 mA à sa masse. Garde le point milieu à 6 V ± 0,1 V, sans que le pont consomme plus de 3 mA.", { but: "tient" }),
      calcul("Pont de 10 kΩ / 10 kΩ sur 12 V. Courant consommé par le pont ?", 12 / 20000, "A",
        "12 V sur 20 kΩ.",
        ["12 / 20 000.", "**0,6 mA** : négligeable devant le reste du studio."]),
      qcm("Un pont de 1 kΩ / 1 kΩ, sans AOP, tiendrait mieux la masse. Pourquoi ne pas le faire ?", ["Il consommerait 6 mA en permanence", "Il ne donnerait pas 6 V", "Il serait instable", "Il chaufferait l'AOP"], 0,
        "Sur batterie, chaque milliampère compte : l'AOP fait mieux pour moins."),
      bilan(
        "Une **masse de signal** à V / 2 pour tout le studio.",
        "Un pont seul est trop mou : on le suit d'un **AOP suiveur**.",
        "Grand pont (faible conso) + suiveur (forte tenue).",
      ),
    ],
  },
  {
    ref: "4.5C",
    section: 5,
    title: "Des AOP faits pour une seule tension",
    minutes: 9,
    goal: "Savoir quelles entrées et sorties d'AOP fonctionnent près des rails, et éviter les pièges du TL071 sur batterie.",
    ecrans: [
      notion("La plage d'entrée", [
        "Chaque AOP a une **plage de mode commun** : les tensions d'entrée pour lesquelles il fonctionne. Celle du TL071 s'arrête à environ 1,5 à 3 V du rail bas.",
        "Celle du LM358 **descend jusqu'au rail bas** : il peut comparer ou amplifier un signal proche de 0 V.",
      ]),
      piege("L'inversion de phase", [
        "Certains AOP à JFET, si on les pousse hors de leur plage d'entrée, voient leur sortie **sauter au rail opposé**.",
        "Un comparateur ou un suiveur près du rail bas avec un TL071 peut donner l'inverse de ce qu'on attend.",
      ]),
      calcul("LM358 sur 12 V, sortie qui monte à 1,5 V sous le rail haut et descend à 20 mV du rail bas. Plage de sortie ?", 12 - 1.5 - 0.02, "V",
        "De 0,02 V à 10,5 V.",
        ["10,5 − 0,02.", "≈ **10,5 V** de plage, mais pas symétrique : elle part presque de 0."], { tol: 0.02 }),
      exemple("Le capteur près de 0 V", "Le VU-mètre redressé donne 0 à 1 V, et on veut l'amplifier par 4 sur la batterie.", [
        "Le signal part de 0 V : il faut une entrée qui fonctionne au rail bas, donc un **LM358**.",
        "Sa sortie descend à 20 mV : un silence donne bien presque 0.",
        "Avec un TL071, le silence ressortirait vers 1,5 V et l'aiguille ne retomberait jamais.",
      ]),
      qcm("Pour un AOP sur 3,3 V, on choisit plutôt…", ["Un AOP rail à rail", "Un TL071", "Un µA741", "N'importe lequel"], 0,
        "Avec 1,5 V perdus de chaque côté, il ne resterait rien."),
      bilan(
        "Vérifier la **plage de mode commun** des entrées.",
        "**LM358** : entrées et sortie jusqu'au rail bas.",
        "**Rail à rail** pour les petites tensions.",
      ),
    ],
  },
  {
    ref: "4.5D",
    section: 5,
    title: "Un 9 V propre pour le préampli",
    minutes: 11,
    goal: "Construire une alimentation stabilisée à AOP : référence, non inverseur et transistor ballast.",
    ecrans: [
      radio("La batterie fait du bruit", [
        "Quand le moteur d'accord tourne, la batterie descend de quelques centaines de millivolts : le préampli micro, très sensible, l'entend.",
        "On lui donne une alimentation à part, **9 V stabilisés**.",
      ]),
      notion("Le régulateur à AOP", [
        "Une **référence** fixe (zener ou référence de précision) va sur l'entrée +. La sortie, divisée par un pont, revient sur −.",
        "L'AOP commande un **transistor ballast** qui porte le courant : la sortie vaut Vréf × (1 + R2 / R1), quelle que soit la batterie.",
      ], { schema: "aop-alim", formule: "Vs = Vréf × (1 + R2 / R1)" }),
      calcul("Référence de 2,5 V, R1 = 10 kΩ, R2 = 26 kΩ. Vs ?", 2.5 * 3.6, "V",
        "Gain du non inverseur : 1 + R2 / R1.",
        ["2,5 × 3,6.", "Vs = **9 V**."]),
      calcul("Batterie à 12 V, sortie 9 V, 50 mA. Puissance du ballast ?", 3 * 0.05, "W",
        "Il porte la différence de tension.",
        ["(12 − 9) × 0,05.", "**0,15 W** : un petit transistor suffit."]),
      piege("La marge de tension", [
        "Le ballast et l'AOP ont besoin de **1 à 2 V** de marge : en dessous de 10,5 V de batterie environ, la sortie ne tient plus 9 V.",
        "Une batterie NiMH de 12 V reste au-dessus de 11 V presque toute sa décharge : ça passe.",
      ]),
      qcm("Le transistor ballast a un VBE de 0,65 V. La sortie est-elle 0,65 V trop basse ?", ["Non, le VBE est dans la boucle : l'AOP le compense", "Oui, toujours", "Seulement à vide", "Seulement à pleine charge"], 0,
        "Le retour part de la sortie, après le transistor."),
      bilan(
        "Régulateur : **référence + non inverseur + ballast**.",
        "**Vs = Vréf (1 + R2 / R1)**.",
        "Il faut 1 à 2 V de marge sur la batterie.",
      ),
    ],
  },
];
