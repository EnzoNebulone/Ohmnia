import type { Fiche } from "../cours";
import { att, chk, ex, li, p, sch, tip } from "./kit";

/** Chapitre 15 · Dépanner avec méthode. */
export const CH15: Fiche[] = [
  {
    chapitre: 15, legacy: 19, title: "Circuit ouvert ou court-circuit", minutes: 5,
    goal: "Reconnaître les deux pannes de base et les trouver au voltmètre.",
    blocs: [
      p("Presque toutes les pannes de câblage se ramènent à deux cas. Un **circuit ouvert** : une liaison manque (fil mal enfoncé, soudure sèche, composant grillé). Un **court-circuit** : une liaison en trop (deux pattes dans la même bande, un fil qui touche un autre)."),
      sch("ouvert-court"),
      li(
        "**Circuit ouvert** : le courant est nul, et **toute la tension se retrouve aux bornes de la coupure**.",
        "**Court-circuit** : la tension aux bornes du court-circuit est **nulle**, le courant est énorme, quelque chose chauffe et l'alimentation s'effondre ou se met en protection.",
      ),
      ex("Le réflexe du voltmètre", "LED éteinte, alimentation présente.", "Tension aux bornes de la LED : 0 V → elle n'est pas alimentée, la coupure est ailleurs.", "Tension aux bornes d'un fil de liaison : 9 V → c'est lui qui est ouvert."),
      chk("LED éteinte. On mesure 9 V aux bornes d'un fil de liaison. Diagnostic ?", ["Le fil est en court-circuit", "Le fil est coupé ou mal enfoncé", "La pile est vide", "Tout est normal"], 1, "Un fil sain a 0 V à ses bornes. 9 V signifie qu'il est ouvert."),
      chk("Pile neuve qui chauffe, tension qui tombe à 0,3 V dès qu'on branche. Diagnostic ?", ["Un court-circuit", "Une LED grillée", "Un fil coupé", "Tout est normal"], 0, "Un court-circuit tire un courant énorme qui écroule la pile. Débrancher tout de suite."),
      att("Face à un court-circuit : **couper d'abord**, chercher ensuite, hors tension, au contrôleur de continuité."),
    ],
    retenir: ["Ouvert : toute la tension aux bornes de la coupure.", "Court-circuit : 0 V, courant énorme, couper tout de suite."],
  },
  {
    chapitre: 15, legacy: 20, title: "La méthode de recherche", minutes: 6,
    goal: "Trouver une panne sans tout démonter, en raisonnant.",
    blocs: [
      p("Le bon dépanneur ne change pas les pièces au hasard. Il **mesure**, compare à ce qu'il attend, et réduit la zone de recherche à chaque mesure."),
      sch("methode"),
      ex("Les étapes",
        "**Observer** : qu'est-ce qui marche, qu'est-ce qui ne marche pas ? Odeur de brûlé, composant chaud, LED d'alimentation ?",
        "**Vérifier l'alimentation**, au plus près du montage, pas seulement à la sortie de la pile.",
        "**Suivre le circuit nœud par nœud**, en mesurant la tension de chaque nœud par rapport à la masse, et en la comparant à la valeur attendue d'après le schéma.",
        "**Isoler** le composant ou la liaison où la mesure cesse d'être normale.",
        "**Réparer, puis revérifier** tout le fonctionnement, et chercher **pourquoi** c'est arrivé (une LED grillée l'a souvent été par une résistance mal choisie).",
      ),
      chk("Quelle est la première chose à vérifier sur un montage qui ne marche pas ?", ["Changer la LED", "L'alimentation", "Refaire tout le câblage", "Le multimètre"], 1, "Commence toujours par vérifier que le montage est bien alimenté, au plus près des composants."),
      tip("Écris sur le schéma les tensions **attendues** à chaque nœud avant de mesurer. Une mesure ne veut rien dire si tu ne sais pas ce que tu devrais trouver."),
      chk("Pourquoi chercher la cause après avoir remplacé une pièce grillée ?", ["Par curiosité", "Parce que la nouvelle pièce grillera aussi si la cause reste", "Pour la garantie", "Ce n'est pas utile"], 1, "Une LED grille parce que le courant est trop fort : sans corriger la résistance, la suivante grillera aussi."),
    ],
    retenir: ["Mesurer, comparer à l'attendu, réduire la zone.", "Alimentation d'abord, puis nœud par nœud.", "Toujours trouver la cause."],
  },
  {
    chapitre: 15, title: "Les pannes typiques des composants", minutes: 5,
    goal: "Savoir comment meurt chaque composant et comment le vérifier.",
    blocs: [
      li(
        "**Résistance** : surchauffée, elle noircit puis s'ouvre (OL à l'ohmmètre). Sa valeur peut aussi avoir dérivé.",
        "**LED et diode** : surintensité → ouverte, parfois en court-circuit. Teste-la en mode diode : une diode saine affiche ~0,6 V dans un sens et OL dans l'autre ; une LED s'allume faiblement.",
        "**Condensateur électrolytique** : il vieillit, sèche, gonfle. Sa capacité baisse et l'ondulation des alimentations augmente. Un dessus bombé est un signe sûr.",
        "**Fusible** : un fil fondu ou un verre noirci. Contrôle de continuité, hors circuit.",
        "**Contacts** : faux contacts dans la breadboard, soudure sèche (terne, en boule), fil cassé dans sa gaine. Ce sont les pannes les plus fréquentes, et les plus intermittentes.",
      ),
      ex("Tester une diode en mode diode", "Rouge sur l'anode, noire sur la cathode : **0,6 V**, elle conduit", "Inversé : **OL**, elle bloque", "OL dans les deux sens : coupée. 0 V dans les deux sens : en court-circuit"),
      chk("Mode diode : une diode affiche 0 V dans les deux sens. Elle est…", ["Saine", "Coupée", "En court-circuit", "Montée à l'envers"], 2, "0 V dans les deux sens : elle se comporte comme un fil, elle est en court-circuit."),
      att("Une panne qui va et vient en tapotant le montage est presque toujours un **faux contact**. Appuie doucement sur chaque fil et chaque composant en observant le défaut."),
      chk("Le haut d'un condensateur électrolytique est bombé. Que faire ?", ["Rien", "Le remplacer, il est en fin de vie", "L'inverser", "Le refroidir"], 1, "Un électrolytique gonflé a perdu une grande partie de sa capacité : il faut le changer, et vérifier qu'il n'était pas sous-dimensionné en tension."),
    ],
    retenir: ["Mode diode : 0,6 V dans un sens, OL dans l'autre.", "Panne intermittente = faux contact.", "Électrolytique bombé = à changer."],
  },
];
