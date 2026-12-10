/** Les leçons interactives du niveau 2, section par section, autour du fil rouge : l'ampli de la radio. */
import type { Lecon } from "../types";
import { DEMARRER_2 } from "./demarrer";
import { INTERRUPTEUR_2 } from "./interrupteur";
import { SUIVEUR_2 } from "./suiveur";
import { SOURCES_2 } from "./sources";
import { GAIN_2 } from "./gain";
import { DIFFERENTIEL_2 } from "./differentiel";
import { SORTIE_2 } from "./sortie";
import { BOUCLE_2 } from "./boucle";
import { ALIMENTATION_2 } from "./alimentation";
import { CONTROLE_2 } from "./controle";

const rang = (l: Lecon) => l.section * 100 + l.ref.charCodeAt(l.ref.length - 1);
export const LECONS_2: Lecon[] = [...DEMARRER_2, ...INTERRUPTEUR_2, ...SUIVEUR_2, ...SOURCES_2, ...GAIN_2, ...DIFFERENTIEL_2, ...SORTIE_2, ...BOUCLE_2, ...ALIMENTATION_2, ...CONTROLE_2].sort((a, b) => rang(a) - rang(b));

/** Le fil rouge du niveau 2 : un module de l'ampli par section. */
export const AMPLI_MODULES: { section: number; nom: string }[] = [
  { section: 1, nom: "Plan de l'ampli" },
  { section: 2, nom: "Sourdine et anti-ploc" },
  { section: 3, nom: "Tampon d'entrée" },
  { section: 4, nom: "Sources de courant, voyant" },
  { section: 5, nom: "Préampli ×20" },
  { section: 6, nom: "Entrée différentielle" },
  { section: 7, nom: "Étage de sortie push-pull" },
  { section: 8, nom: "Boucle de contre-réaction" },
  { section: 9, nom: "Alimentation régulée 12 V" },
  { section: 10, nom: "Contrôle et réglages" },
];

/** Les sections du niveau 2. */
export const CHAPITRES_2 = [
  "Démarrer : l'ampli et le transistor",
  "L'interrupteur : sourdine et anti-ploc",
  "Le suiveur : le tampon d'entrée",
  "Sources et miroirs de courant",
  "L'étage de gain : le préampli",
  "Le différentiel : l'entrée de l'ampli",
  "Le push-pull : l'étage de sortie",
  "La contre-réaction : boucler l'ampli",
  "L'alimentation régulée",
  "Contrôler et dépanner l'ampli",
];
