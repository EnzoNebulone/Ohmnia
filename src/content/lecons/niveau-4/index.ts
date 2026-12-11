/** Les leçons interactives du niveau 4, section par section, autour du fil rouge : le studio de la radio. */
import type { Lecon } from "../types";
import { DEMARRER_4 } from "./demarrer";
import { PREAMPLI_4 } from "./preampli";
import { MELANGEUR_4 } from "./melangeur";
import { LIGNE_4 } from "./ligne";
import { ALIM_4 } from "./alim";
import { CASQUE_4 } from "./casque";
import { TONALITE_4 } from "./tonalite";
import { VUMETRE_4 } from "./vumetre";
import { OSCILLATEUR_4 } from "./oscillateur";
import { STABILITE_4 } from "./stabilite";

const rang = (l: Lecon) => l.section * 100 + l.ref.charCodeAt(l.ref.length - 1);
export const LECONS_4: Lecon[] = [...DEMARRER_4, ...PREAMPLI_4, ...MELANGEUR_4, ...LIGNE_4, ...ALIM_4, ...CASQUE_4, ...TONALITE_4, ...VUMETRE_4, ...OSCILLATEUR_4, ...STABILITE_4].sort((a, b) => rang(a) - rang(b));

/** Le fil rouge du niveau 4 : un module du studio par section. */
export const STUDIO_MODULES: { section: number; nom: string }[] = [
  { section: 1, nom: "Voyant « À l'antenne »" },
  { section: 2, nom: "Préampli micro" },
  { section: 3, nom: "Mélangeur" },
  { section: 4, nom: "Ligne symétrique du micro" },
  { section: 5, nom: "Alimentation sur batterie" },
  { section: 6, nom: "Ampli casque" },
  { section: 7, nom: "Correcteur de tonalité" },
  { section: 8, nom: "VU-mètre et limiteur" },
  { section: 9, nom: "Oscillateur de test" },
  { section: 10, nom: "Stabilité et contrôle" },
];

/** Les sections du niveau 4. */
export const CHAPITRES_4 = [
  "Démarrer : le studio et l'AOP",
  "Le préampli micro : gain et contre-réaction",
  "Le mélangeur : additionner et soustraire",
  "La ligne symétrique : l'ampli d'instrumentation",
  "Le studio sur batterie : une seule alimentation",
  "L'ampli casque : courant, vitesse et bande",
  "Le correcteur de tonalité : les filtres actifs",
  "Le VU-mètre et le limiteur : redresser, comparer",
  "L'oscillateur de test : intégrer et basculer",
  "Stabilité et contrôle du studio",
];

/** Ordre de lecture du niveau 4 en v4.81 (avant la réécriture de la section 1) : ancien repère → nouvelles leçons. */
export const LECONS_4_V81: [string, string[]][] = [
  ["4.1A", ["4.1A", "4.1B", "4.1C", "4.1D"]],
  ["4.1B", ["4.1E", "4.1F", "4.1H"]],
  ["4.1C", ["4.1I"]],
  ["4.1D", ["4.1G", "4.1J"]],
  ["4.2A", ["4.2A"]],
  ["4.2B", ["4.2B"]],
  ["4.2C", ["4.2C"]],
  ["4.2D", ["4.2D"]],
  ["4.3A", ["4.3A"]],
  ["4.3B", ["4.3B"]],
  ["4.3C", ["4.3C"]],
  ["4.3D", ["4.3D"]],
  ["4.4A", ["4.4A"]],
  ["4.4B", ["4.4B"]],
  ["4.4C", ["4.4C"]],
  ["4.4D", ["4.4D"]],
  ["4.5A", ["4.5A"]],
  ["4.5B", ["4.5B"]],
  ["4.5C", ["4.5C"]],
  ["4.5D", ["4.5D"]],
  ["4.6A", ["4.6A"]],
  ["4.6B", ["4.6B"]],
  ["4.6C", ["4.6C"]],
  ["4.6D", ["4.6D"]],
  ["4.7A", ["4.7A"]],
  ["4.7B", ["4.7B"]],
  ["4.7C", ["4.7C"]],
  ["4.7D", ["4.7D"]],
  ["4.8A", ["4.8A"]],
  ["4.8B", ["4.8B"]],
  ["4.8C", ["4.8C"]],
  ["4.8D", ["4.8D"]],
  ["4.9A", ["4.9A"]],
  ["4.9B", ["4.9B"]],
  ["4.9C", ["4.9C"]],
  ["4.9D", ["4.9D"]],
  ["4.10A", ["4.10A"]],
  ["4.10B", ["4.10B"]],
  ["4.10C", ["4.10C"]],
  ["4.10D", ["4.10D"]],
];

/** Ordre de lecture du niveau 4 en v4.82 (avant la réécriture de la section 2) : ancien repère → nouvelles leçons. */
export const LECONS_4_V82: [string, string[]][] = [
  ["4.1A", ["4.1A"]],
  ["4.1B", ["4.1B"]],
  ["4.1C", ["4.1C"]],
  ["4.1D", ["4.1D"]],
  ["4.1E", ["4.1E"]],
  ["4.1F", ["4.1F"]],
  ["4.1G", ["4.1G"]],
  ["4.1H", ["4.1H"]],
  ["4.1I", ["4.1I"]],
  ["4.1J", ["4.1J"]],
  ["4.2A", ["4.2A", "4.2B", "4.2C"]],
  ["4.2B", ["4.2D", "4.2E"]],
  ["4.2C", ["4.2F"]],
  ["4.2D", ["4.2G", "4.2H", "4.2I"]],
  ["4.3A", ["4.3A"]],
  ["4.3B", ["4.3B"]],
  ["4.3C", ["4.3C"]],
  ["4.3D", ["4.3D"]],
  ["4.4A", ["4.4A"]],
  ["4.4B", ["4.4B"]],
  ["4.4C", ["4.4C"]],
  ["4.4D", ["4.4D"]],
  ["4.5A", ["4.5A"]],
  ["4.5B", ["4.5B"]],
  ["4.5C", ["4.5C"]],
  ["4.5D", ["4.5D"]],
  ["4.6A", ["4.6A"]],
  ["4.6B", ["4.6B"]],
  ["4.6C", ["4.6C"]],
  ["4.6D", ["4.6D"]],
  ["4.7A", ["4.7A"]],
  ["4.7B", ["4.7B"]],
  ["4.7C", ["4.7C"]],
  ["4.7D", ["4.7D"]],
  ["4.8A", ["4.8A"]],
  ["4.8B", ["4.8B"]],
  ["4.8C", ["4.8C"]],
  ["4.8D", ["4.8D"]],
  ["4.9A", ["4.9A"]],
  ["4.9B", ["4.9B"]],
  ["4.9C", ["4.9C"]],
  ["4.9D", ["4.9D"]],
  ["4.10A", ["4.10A"]],
  ["4.10B", ["4.10B"]],
  ["4.10C", ["4.10C"]],
  ["4.10D", ["4.10D"]],
];

/** Ordre de lecture du niveau 4 en v4.83 (avant la réécriture de la section 3) : ancien repère → nouvelles leçons. */
export const LECONS_4_V83: [string, string[]][] = [
  ["4.1A", ["4.1A"]],
  ["4.1B", ["4.1B"]],
  ["4.1C", ["4.1C"]],
  ["4.1D", ["4.1D"]],
  ["4.1E", ["4.1E"]],
  ["4.1F", ["4.1F"]],
  ["4.1G", ["4.1G"]],
  ["4.1H", ["4.1H"]],
  ["4.1I", ["4.1I"]],
  ["4.1J", ["4.1J"]],
  ["4.2A", ["4.2A"]],
  ["4.2B", ["4.2B"]],
  ["4.2C", ["4.2C"]],
  ["4.2D", ["4.2D"]],
  ["4.2E", ["4.2E"]],
  ["4.2F", ["4.2F"]],
  ["4.2G", ["4.2G"]],
  ["4.2H", ["4.2H"]],
  ["4.2I", ["4.2I"]],
  ["4.3A", ["4.3A", "4.3B", "4.3D"]],
  ["4.3B", ["4.3C"]],
  ["4.3C", ["4.3E", "4.3F"]],
  ["4.3D", ["4.3G", "4.3H"]],
  ["4.4A", ["4.4A"]],
  ["4.4B", ["4.4B"]],
  ["4.4C", ["4.4C"]],
  ["4.4D", ["4.4D"]],
  ["4.5A", ["4.5A"]],
  ["4.5B", ["4.5B"]],
  ["4.5C", ["4.5C"]],
  ["4.5D", ["4.5D"]],
  ["4.6A", ["4.6A"]],
  ["4.6B", ["4.6B"]],
  ["4.6C", ["4.6C"]],
  ["4.6D", ["4.6D"]],
  ["4.7A", ["4.7A"]],
  ["4.7B", ["4.7B"]],
  ["4.7C", ["4.7C"]],
  ["4.7D", ["4.7D"]],
  ["4.8A", ["4.8A"]],
  ["4.8B", ["4.8B"]],
  ["4.8C", ["4.8C"]],
  ["4.8D", ["4.8D"]],
  ["4.9A", ["4.9A"]],
  ["4.9B", ["4.9B"]],
  ["4.9C", ["4.9C"]],
  ["4.9D", ["4.9D"]],
  ["4.10A", ["4.10A"]],
  ["4.10B", ["4.10B"]],
  ["4.10C", ["4.10C"]],
  ["4.10D", ["4.10D"]],
];

/**
 * Les réécritures « débutant complet » du niveau 4, de la plus ancienne à la plus récente (même principe que REPRISES_1 à REPRISES_3).
 * v = version du cours (COURS_V) à partir de laquelle la reprise est faite ; ordre = l'ordre de lecture d'avant.
 */
export const REPRISES_4: { v: number; sections: number[]; ordre: [string, string[]][] }[] = [
  { v: 77, sections: [1], ordre: LECONS_4_V81 },
  { v: 78, sections: [2], ordre: LECONS_4_V82 },
  { v: 79, sections: [3], ordre: LECONS_4_V83 },
];
