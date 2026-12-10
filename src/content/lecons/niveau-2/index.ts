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

/** v4.62 : la section 1 du niveau 2 est réécrite pour un débutant complet, 7 leçons au lieu de 4. Dans l'ordre de lecture de la v4.61. */
export const LECONS_2_V61: [string, string[]][] = [
  ["2.1A", ["2.1A", "2.1B"]],
  ["2.1B", ["2.1C", "2.1D"]],
  ["2.1C", ["2.1E", "2.1F"]],
  ["2.1D", ["2.1G"]],
  ["2.2A", ["2.2A"]],
  ["2.2B", ["2.2B"]],
  ["2.2C", ["2.2C"]],
  ["2.2D", ["2.2D"]],
  ["2.3A", ["2.3A"]],
  ["2.3B", ["2.3B"]],
  ["2.3C", ["2.3C"]],
  ["2.3D", ["2.3D"]],
  ["2.4A", ["2.4A"]],
  ["2.4B", ["2.4B"]],
  ["2.4C", ["2.4C"]],
  ["2.4D", ["2.4D"]],
  ["2.5A", ["2.5A"]],
  ["2.5B", ["2.5B"]],
  ["2.5C", ["2.5C"]],
  ["2.5D", ["2.5D"]],
  ["2.5E", ["2.5E"]],
  ["2.6A", ["2.6A"]],
  ["2.6B", ["2.6B"]],
  ["2.6C", ["2.6C"]],
  ["2.6D", ["2.6D"]],
  ["2.7A", ["2.7A"]],
  ["2.7B", ["2.7B"]],
  ["2.7C", ["2.7C"]],
  ["2.7D", ["2.7D"]],
  ["2.7E", ["2.7E"]],
  ["2.8A", ["2.8A"]],
  ["2.8B", ["2.8B"]],
  ["2.8C", ["2.8C"]],
  ["2.8D", ["2.8D"]],
  ["2.9A", ["2.9A"]],
  ["2.9B", ["2.9B"]],
  ["2.9C", ["2.9C"]],
  ["2.9D", ["2.9D"]],
  ["2.10A", ["2.10A"]],
  ["2.10B", ["2.10B"]],
  ["2.10C", ["2.10C"]],
  ["2.10D", ["2.10D"]],
];

/** v4.63 : la section 2 du niveau 2 est réécrite pour un débutant complet, 9 leçons au lieu de 4. Dans l'ordre de lecture de la v4.62. */
export const LECONS_2_V62: [string, string[]][] = [
  ["2.1A", ["2.1A"]],
  ["2.1B", ["2.1B"]],
  ["2.1C", ["2.1C"]],
  ["2.1D", ["2.1D"]],
  ["2.1E", ["2.1E"]],
  ["2.1F", ["2.1F"]],
  ["2.1G", ["2.1G"]],
  ["2.2A", ["2.2A", "2.2B", "2.2C"]],
  ["2.2B", ["2.2D", "2.2E", "2.2F"]],
  ["2.2C", ["2.2G", "2.2H"]],
  ["2.2D", ["2.2I"]],
  ["2.3A", ["2.3A"]],
  ["2.3B", ["2.3B"]],
  ["2.3C", ["2.3C"]],
  ["2.3D", ["2.3D"]],
  ["2.4A", ["2.4A"]],
  ["2.4B", ["2.4B"]],
  ["2.4C", ["2.4C"]],
  ["2.4D", ["2.4D"]],
  ["2.5A", ["2.5A"]],
  ["2.5B", ["2.5B"]],
  ["2.5C", ["2.5C"]],
  ["2.5D", ["2.5D"]],
  ["2.5E", ["2.5E"]],
  ["2.6A", ["2.6A"]],
  ["2.6B", ["2.6B"]],
  ["2.6C", ["2.6C"]],
  ["2.6D", ["2.6D"]],
  ["2.7A", ["2.7A"]],
  ["2.7B", ["2.7B"]],
  ["2.7C", ["2.7C"]],
  ["2.7D", ["2.7D"]],
  ["2.7E", ["2.7E"]],
  ["2.8A", ["2.8A"]],
  ["2.8B", ["2.8B"]],
  ["2.8C", ["2.8C"]],
  ["2.8D", ["2.8D"]],
  ["2.9A", ["2.9A"]],
  ["2.9B", ["2.9B"]],
  ["2.9C", ["2.9C"]],
  ["2.9D", ["2.9D"]],
  ["2.10A", ["2.10A"]],
  ["2.10B", ["2.10B"]],
  ["2.10C", ["2.10C"]],
  ["2.10D", ["2.10D"]],
];

/** v4.64 : la section 3 du niveau 2 est réécrite pour un débutant complet, 9 leçons au lieu de 4. Dans l'ordre de lecture de la v4.63. */
export const LECONS_2_V63: [string, string[]][] = [
  ["2.1A", ["2.1A"]],
  ["2.1B", ["2.1B"]],
  ["2.1C", ["2.1C"]],
  ["2.1D", ["2.1D"]],
  ["2.1E", ["2.1E"]],
  ["2.1F", ["2.1F"]],
  ["2.1G", ["2.1G"]],
  ["2.2A", ["2.2A"]],
  ["2.2B", ["2.2B"]],
  ["2.2C", ["2.2C"]],
  ["2.2D", ["2.2D"]],
  ["2.2E", ["2.2E"]],
  ["2.2F", ["2.2F"]],
  ["2.2G", ["2.2G"]],
  ["2.2H", ["2.2H"]],
  ["2.2I", ["2.2I"]],
  ["2.3A", ["2.3A", "2.3B", "2.3C"]],
  ["2.3B", ["2.3D", "2.3E"]],
  ["2.3C", ["2.3F", "2.3G", "2.3H"]],
  ["2.3D", ["2.3I"]],
  ["2.4A", ["2.4A"]],
  ["2.4B", ["2.4B"]],
  ["2.4C", ["2.4C"]],
  ["2.4D", ["2.4D"]],
  ["2.5A", ["2.5A"]],
  ["2.5B", ["2.5B"]],
  ["2.5C", ["2.5C"]],
  ["2.5D", ["2.5D"]],
  ["2.5E", ["2.5E"]],
  ["2.6A", ["2.6A"]],
  ["2.6B", ["2.6B"]],
  ["2.6C", ["2.6C"]],
  ["2.6D", ["2.6D"]],
  ["2.7A", ["2.7A"]],
  ["2.7B", ["2.7B"]],
  ["2.7C", ["2.7C"]],
  ["2.7D", ["2.7D"]],
  ["2.7E", ["2.7E"]],
  ["2.8A", ["2.8A"]],
  ["2.8B", ["2.8B"]],
  ["2.8C", ["2.8C"]],
  ["2.8D", ["2.8D"]],
  ["2.9A", ["2.9A"]],
  ["2.9B", ["2.9B"]],
  ["2.9C", ["2.9C"]],
  ["2.9D", ["2.9D"]],
  ["2.10A", ["2.10A"]],
  ["2.10B", ["2.10B"]],
  ["2.10C", ["2.10C"]],
  ["2.10D", ["2.10D"]],
];

/**
 * Les réécritures « débutant complet » du niveau 2, de la plus ancienne à la plus récente (même principe que REPRISES_1).
 * v = version du cours (COURS_V) à partir de laquelle la reprise est faite ; ordre = l'ordre de lecture d'avant.
 */
export const REPRISES_2: { v: number; sections: number[]; ordre: [string, string[]][] }[] = [
  { v: 57, sections: [1], ordre: LECONS_2_V61 },
  { v: 58, sections: [2], ordre: LECONS_2_V62 },
  { v: 59, sections: [3], ordre: LECONS_2_V63 },
];
