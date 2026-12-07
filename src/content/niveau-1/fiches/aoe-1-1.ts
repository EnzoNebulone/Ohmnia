import type { Fiche } from "../cours";
import { chk, li, p, tip } from "./kit";

/** Section 1.1 · Introduction (fiche d'ouverture ; les fiches sur le schéma et les instruments suivent). */
export const AOE_1_1: Fiche[] = [
  {
    chapitre: 1, title: "Ce que fait l'électronique", minutes: 5,
    goal: "Savoir ce que ce parcours va t'apprendre et comment il est organisé.",
    blocs: [
      p("L'électronique, c'est l'art de **faire faire quelque chose d'utile à des électrons** : allumer, mesurer, amplifier un son, compter, filtrer un bruit, piloter un moteur, échanger des données. Tout part de quelques lois simples (tension, courant, résistance) et de quelques composants de base, qu'on assemble en blocs de plus en plus riches."),
      p("Le parcours suit pas à pas le plan d'un grand classique, **The Art of Electronics** de Horowitz et Hill : **un niveau par chapitre du livre**, et dans chaque niveau, **un chapitre de cours par section** (1.1, 1.2, …). Les textes, les exercices et les simulations sont originaux."),
      li(
        "**Niveau 1 · Fondements** : tension, courant, résistance, signaux, condensateurs, bobines, diodes, impédance, une radio AM.",
        "**Niveau 2 · Transistors bipolaires** : le premier composant qui amplifie.",
        "**Niveau 3 · Transistors à effet de champ**, **niveau 4 · Amplificateurs opérationnels**, puis précision, filtres, oscillateurs, bruit, alimentations, logique, interfaces, conversion, microcontrôleurs.",
      ),
      p("Chaque chapitre de cours se lit fiche par fiche, avec des questions de contrôle. Ensuite tu pratiques : **missions de schéma** (concevoir un circuit qui marche, calculs compris), **établi 3D** (câbler sur une vraie breadboard, mesurer, rater et recommencer) et **défis** de calcul."),
      chk("Comment est organisé un niveau d'Ohmnia ?", ["Un niveau par chapitre du livre, un chapitre de cours par section", "Un niveau par composant", "Par ordre alphabétique", "Au hasard"], 0, "Le fil rouge suit exactement la table des matières de The Art of Electronics."),
      tip("Le livre insiste sur l'intuition plutôt que sur les équations : on cherche toujours à **prévoir l'ordre de grandeur** avant de calculer précisément. C'est l'esprit des défis."),
    ],
    retenir: ["Un niveau par chapitre du livre.", "Lire, puis concevoir, câbler et calculer.", "D'abord l'ordre de grandeur, ensuite le calcul."],
  },
];
