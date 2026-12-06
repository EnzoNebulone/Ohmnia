import type { Fiche } from "../cours";
import { att, chk, ex, li, p, sch, tip } from "./kit";

/** Chapitre 2 · Lire et dessiner un schéma, câbler sur breadboard. */
export const CH02: Fiche[] = [
  {
    chapitre: 2, legacy: 4, title: "Les symboles du schéma", minutes: 5,
    goal: "Reconnaître les symboles de base et comprendre ce qu'un schéma décrit vraiment.",
    blocs: [
      p("Un schéma électrique ne montre pas **où** sont les pièces, ni leur forme : il montre **qui est relié à qui**. Deux montages qui n'ont pas du tout la même allure sur la table peuvent avoir exactement le même schéma."),
      sch("symboles", "Les symboles utilisés dans tout le cours (norme européenne : la résistance est un rectangle)."),
      li(
        "**Pile ou alimentation continue** : un trait long (le +) et un trait court et épais (le −).",
        "**Résistance** : un rectangle. Sur les schémas américains, c'est un zigzag.",
        "**Diode** : un triangle qui pointe vers un trait. Le courant passe dans le sens de la pointe. Une **LED** a en plus deux petites flèches qui sortent.",
        "**Condensateur** : deux traits parallèles. **Lampe** : un cercle barré d'une croix. **Interrupteur** : un trait levé.",
        "**Masse** (0 V) : un trait vertical terminé par trois traits de plus en plus courts. Toutes les masses d'un schéma sont reliées entre elles, même sans fil dessiné.",
      ),
      chk("Sur un schéma, deux fils se croisent sans point. Sont-ils reliés ?", ["Oui, toujours", "Non", "Seulement s'ils sont de même couleur", "Seulement en alternatif"], 1, "Un point marque une jonction. Sans point, c'est un simple croisement sur le papier."),
      p("Chaque composant porte un **repère** : une lettre pour sa famille et un numéro (R1, R2, C1, D1, LED1…), et souvent sa valeur (470 Ω, 100 µF). Le repère permet de parler d'une pièce précise sans ambiguïté, et de la retrouver sur le circuit réel."),
      chk("Que représente le symbole « triangle pointé vers un trait » ?", ["Une résistance", "Un condensateur", "Une diode", "Une pile"], 2, "Le triangle indique le sens passant, le trait est la cathode."),
    ],
    retenir: ["Un schéma décrit les liaisons, pas la place des pièces.", "Point = jonction ; croisement sans point = pas de liaison.", "Toutes les masses sont reliées."],
  },
  {
    chapitre: 2, title: "Dessiner un schéma lisible", minutes: 5,
    goal: "Appliquer les conventions qui rendent un schéma compréhensible d'un coup d'œil.",
    blocs: [
      p("Un schéma est fait pour être lu, souvent par quelqu'un d'autre, souvent des mois plus tard. Les électroniciens suivent quelques conventions qui permettent de comprendre un montage en quelques secondes."),
      sch("schema-regles", "L'alimentation en haut, la masse en bas, le signal qui va de gauche à droite."),
      li(
        "**Le + en haut, la masse en bas.** Le courant « descend » donc dans le schéma, comme l'eau.",
        "**Le signal va de gauche à droite** : l'entrée à gauche, la sortie à droite.",
        "**Un point à chaque jonction**, et jamais de jonction en croix (+) : on décale les fils en T, pour éviter toute ambiguïté si un point s'efface.",
        "**Des fils droits**, horizontaux ou verticaux, avec le moins de croisements possible.",
        "**Les valeurs écrites à côté de chaque composant**, et le nom des tensions importantes (+9 V, sortie…).",
      ),
      chk("Pourquoi évite-t-on les jonctions en croix (quatre fils sur un même point) ?", ["C'est interdit par la loi", "On confond facilement avec un croisement sans liaison", "Le courant ne s'y partage pas", "Ça coûte plus cher"], 1, "Si le point est mal imprimé ou oublié, une croix devient un croisement. Deux T décalés ne laissent aucun doute."),
      tip("Quand tu recopies un montage trouvé sur Internet, redessine son schéma avec ces règles. Tu le comprendras deux fois mieux, et tu repéreras les erreurs avant de câbler."),
      att("Un schéma brouillon cache des erreurs : un fil oublié, une masse non reliée. Le temps passé à le dessiner proprement se regagne au dépannage."),
    ],
    retenir: ["+ en haut, masse en bas, signal de gauche à droite.", "Un point à chaque jonction, des T plutôt que des croix."],
  },
  {
    chapitre: 2, legacy: 5, title: "La breadboard", minutes: 5,
    goal: "Savoir exactement quels trous sont reliés, pour câbler sans souder.",
    blocs: [
      p("La breadboard (plaque d'essai) cache sous ses trous des **lamelles métalliques** qui pincent les pattes des composants. On câble, on teste, on modifie en quelques secondes, sans soudure."),
      sch("breadboard", "Vue de dessous : les rails courent sur toute la longueur, chaque demi-colonne de 5 trous est une lamelle."),
      li(
        "Dans la zone centrale, les **5 trous d'une demi-colonne** (a à e, ou f à j) sont reliés : ils forment **un seul nœud**.",
        "La **rainure centrale** sépare les deux moitiés : a–e n'est pas relié à f–j. On y pose les circuits intégrés à cheval.",
        "Les **rails** le long des bords (ligne rouge +, ligne bleue −) courent sur toute la longueur. Sur certaines plaques, ils sont coupés au milieu.",
      ),
      chk("Les trous b7 et e7 sont-ils reliés ?", ["Oui, même demi-colonne", "Non, ils sont dans deux bandes différentes", "Seulement par le rail", "Ça dépend du composant"], 0, "b et e sont dans la même demi-colonne (a à e) de la colonne 7 : même lamelle, même nœud."),
      ex("Poser une résistance", "Patte 1 en b3, patte 2 en b8 : deux bandes différentes, la résistance est bien en circuit.", "Patte 1 en b3, patte 2 en d3 : même bande, la résistance est **court-circuitée**, elle ne sert à rien."),
      chk("Une LED a ses deux pattes en c12 et e12. Elle…", ["S'allume normalement", "Est court-circuitée et ne s'allumera pas", "Grille", "Clignote"], 1, "Les deux pattes sont sur la même lamelle : le courant passe par la lamelle, pas par la LED."),
      att("Les rails du haut et du bas ne sont pas reliés entre eux. Pour alimenter les deux, pose deux fils de liaison."),
    ],
    retenir: ["5 trous d'une demi-colonne = un seul nœud.", "Jamais les deux pattes d'un composant dans la même bande."],
  },
  {
    chapitre: 2, legacy: 6, title: "Du schéma à la breadboard", minutes: 6,
    goal: "Transformer un schéma en montage réel, méthodiquement, sans erreur de câblage.",
    blocs: [
      p("Le passage du schéma au montage est l'endroit où se glissent la plupart des pannes. La méthode qui évite presque toutes les erreurs tient en une idée : **raisonner en nœuds**."),
      p("Un **nœud**, c'est un ensemble de points reliés entre eux par des fils, donc au même potentiel. Sur la breadboard, un nœud = une lamelle (ou un rail), plus les fils qui la prolongent."),
      sch("schema-plaque", "On numérote les nœuds du schéma, puis on attribue une bande de la plaque à chacun."),
      ex("La méthode en quatre temps",
        "**Numéroter** chaque nœud du schéma (1, 2, 3…). Le + et la masse sont des nœuds comme les autres.",
        "**Attribuer** une lamelle ou un rail à chaque nœud : nœud 1 = rail +, nœud 2 = colonne 8, nœud 3 = rail −.",
        "**Poser** chaque composant entre les deux bandes de ses deux nœuds. Un composant relie toujours deux nœuds **différents**.",
        "**Vérifier** composant par composant, en suivant le schéma du doigt, avant de mettre sous tension.",
      ),
      chk("Sur le schéma ci-dessus, entre quels nœuds se place la résistance de 470 Ω ?", ["Entre 1 et 2", "Entre 2 et 3", "Entre 1 et 3", "Dans le nœud 2 seulement"], 0, "Elle va du + (nœud 1) à l'anode de la LED (nœud 2)."),
      li(
        "**Couleurs des fils** : rouge pour le +, noir (ou bleu) pour la masse, d'autres couleurs pour les signaux. Ce n'est pas obligatoire, mais tu verras les erreurs au premier coup d'œil.",
        "**Fils courts et à plat** : un montage aéré se lit et se dépanne bien mieux qu'un nid de fils.",
        "**Alimentation débranchée** pendant le câblage, toujours.",
      ),
      tip("Coche chaque liaison sur une copie papier du schéma au fur et à mesure que tu la poses. À la fin, tout doit être coché, ni plus ni moins."),
    ],
    retenir: ["Un nœud du schéma = une bande de la plaque.", "Un composant relie toujours deux nœuds différents.", "On câble hors tension et on vérifie avant d'alimenter."],
  },
];
