import type { Fiche } from "../cours";
import { att, chk, ex, li, p, sch, tip } from "./kit";

/** Chapitre 7 · Les résistances en vrai : marquages, séries, types. */
export const CH07: Fiche[] = [
  {
    chapitre: 7, title: "Lire le code couleur", minutes: 5,
    goal: "Lire la valeur d'une résistance à anneaux sans multimètre.",
    blocs: [
      p("Les résistances traversantes sont trop petites pour qu'on y imprime leur valeur. On la code par des **anneaux de couleur**. Le plus courant : quatre anneaux, deux chiffres, un multiplicateur, une tolérance."),
      sch("code-couleur", "Jaune (4), violet (7), marron (× 10), or (± 5 %) : 470 Ω."),
      li(
        "**Les chiffres** : noir 0, marron 1, rouge 2, orange 3, jaune 4, vert 5, bleu 6, violet 7, gris 8, blanc 9.",
        "**Le multiplicateur** : le nombre de zéros à ajouter (marron = 1 zéro, rouge = 2, orange = 3…). Or = ÷ 10, argent = ÷ 100.",
        "**La tolérance** : or ± 5 %, argent ± 10 %, marron ± 1 %. Elle est séparée des autres par un espace plus grand.",
      ),
      tip("Moyen mnémotechnique : « **N**e **M**angez **R**ien **O**u **J**eûnez, **V**oilà **B**ien **V**otre **G**rande **B**êtise » (noir, marron, rouge, orange, jaune, vert, bleu, violet, gris, blanc)."),
      chk("Marron, noir, rouge, or. Quelle valeur ?", ["102 Ω", "1 kΩ", "10 kΩ", "100 Ω"], 1, "1, 0, puis deux zéros : 1 000 Ω = 1 kΩ, à 5 %."),
      chk("Rouge, rouge, orange, or ?", ["223 Ω", "2,2 kΩ", "22 kΩ", "220 kΩ"], 2, "2, 2, puis trois zéros : 22 000 Ω = 22 kΩ."),
      p("Les résistances de précision ont **cinq anneaux** : trois chiffres, un multiplicateur, une tolérance. Même logique, avec un chiffre de plus."),
      att("En cas de doute sur le sens de lecture ou une couleur délavée, **mesure à l'ohmmètre**. Le marron, le rouge et l'orange se confondent vite sous une lumière jaune."),
    ],
    retenir: ["Deux chiffres, un multiplicateur (nombre de zéros), une tolérance.", "Doute → ohmmètre."],
  },
  {
    chapitre: 7, title: "Séries normalisées et tolérance", minutes: 5,
    goal: "Comprendre pourquoi on trouve 470 Ω mais pas 500 Ω, et choisir la bonne valeur.",
    blocs: [
      p("On ne fabrique pas toutes les valeurs. Une résistance « 470 Ω à 5 % » peut valoir entre 446 et 494 Ω : inutile de produire aussi 480 Ω. Les fabricants ont donc défini des **séries** de valeurs qui se recouvrent juste, compte tenu de la tolérance."),
      li(
        "**E12** (tolérance 10 %, souvent vendue en 5 %) : 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, puis × 10, × 100…",
        "**E24** (5 %) : ajoute 11, 13, 16, 20, 24, 30, 36, 43, 51, 62, 75, 91.",
        "**E96** (1 %) : 96 valeurs par décade, pour les montages de précision.",
      ),
      ex("Choisir une valeur pour une LED", "Calcul : R = 7 / 0,015 = 467 Ω", "Dans la série E12, les voisines sont 390 Ω et 470 Ω", "On prend **470 Ω**, la valeur juste au-dessus : le courant sera un peu plus faible, jamais plus fort"),
      chk("Le calcul donne 1 300 Ω. Quelle valeur E12 prendre pour limiter un courant ?", ["1 200 Ω", "1 500 Ω", "1 300 Ω", "1 000 Ω"], 1, "1 300 n'existe pas en E12. On prend la valeur juste au-dessus, 1,5 kΩ, pour ne pas dépasser le courant voulu."),
      p("La **tolérance** compte aussi dans les calculs : un pont diviseur fait de deux résistances à 5 % peut se tromper de presque 10 % sur sa sortie dans le pire des cas. Pour une référence précise, on prend du 1 %."),
      tip("Astuce d'atelier : pour une valeur introuvable, associe deux résistances en série (1,2 kΩ + 100 Ω = 1,3 kΩ) ou en parallèle."),
    ],
    retenir: ["Valeurs normalisées : E12, E24, E96.", "Pour limiter un courant : la valeur juste au-dessus.", "La tolérance s'ajoute aux erreurs de calcul."],
  },
  {
    chapitre: 7, title: "Types de résistances et boîtiers CMS", minutes: 5,
    goal: "Reconnaître les familles de résistances et lire le marquage des composants montés en surface.",
    blocs: [
      li(
        "**Couche carbone** : la plus courante et la moins chère, 5 %, un peu de bruit.",
        "**Couche métallique** : 1 %, stable en température, peu bruyante. Le bon choix par défaut aujourd'hui.",
        "**Bobinée** : un fil résistif enroulé, pour les fortes puissances (plusieurs watts), dans un boîtier céramique ou aluminium.",
        "**CMS** (composants montés en surface) : minuscules parallélépipèdes soudés directement sur le circuit imprimé. Ce sont celles de presque tous les appareils modernes.",
      ),
      sch("cms", "Un code à trois chiffres : deux chiffres puis le nombre de zéros. La lettre R remplace la virgule."),
      chk("Une résistance CMS porte « 103 ». Sa valeur ?", ["103 Ω", "1 kΩ", "10 kΩ", "100 kΩ"], 2, "10 suivi de 3 zéros : 10 000 Ω = 10 kΩ."),
      chk("Et « 2R2 » ?", ["22 Ω", "2,2 Ω", "220 Ω", "2,2 kΩ"], 1, "R remplace la virgule : 2,2 Ω."),
      p("Les tailles CMS se désignent par un code de dimensions : **0805** (2,0 × 1,25 mm), **0603**, **0402**… Plus le boîtier est petit, plus sa puissance admissible est faible (souvent 0,125 W en 0805, 0,1 W en 0603)."),
      att("La puissance d'une résistance dépend de sa **taille**, pas de sa valeur. Une petite résistance CMS de 10 Ω chauffera bien plus vite qu'une résistance bobinée de 10 Ω."),
    ],
    retenir: ["Couche métallique 1 % : le choix par défaut.", "CMS : deux chiffres + nombre de zéros, R = virgule.", "Puissance admissible = question de taille."],
  },
];
