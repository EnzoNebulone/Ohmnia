/** Les leçons interactives du niveau 1, section par section, autour du fil rouge de la radio AM. */
import type { Lecon } from "../types";
import { DEMARRER } from "./demarrer";
import { CIRCUITS } from "./circuits";
import { SIGNAUX } from "./signaux";
import { CONDENSATEURS } from "./condensateurs";
import { BOBINES } from "./bobines";
import { DIODES } from "./diodes";
import { FREQUENCE } from "./frequence";
import { RECEPTEUR } from "./recepteur";
import { FACADE } from "./facade";
import { MESURE } from "./mesure";

/** Ordre de lecture : par section, puis par lettre (« 4E » après « 4D »). Les fichiers sont rangés par sujet. */
const rang = (l: Lecon) => l.section * 100 + l.ref.charCodeAt(l.ref.length - 1);
export const LECONS_1: Lecon[] = [...DEMARRER, ...CIRCUITS, ...SIGNAUX, ...CONDENSATEURS, ...BOBINES, ...DIODES, ...FREQUENCE, ...RECEPTEUR, ...FACADE, ...MESURE].sort((a, b) => rang(a) - rang(b));

/**
 * v4.42 : les leçons d'avant (une par ancien découpage) et celles qui les remplacent.
 * Les repères de « vers » sont ceux de la v4.43 (voir LECONS_1_V43 pour la suite).
 * Sert à reprendre une progression enregistrée : chaque nouvelle leçon hérite des étoiles
 * des anciennes leçons dont elle reprend le sujet.
 */
export const LECONS_1_V42: { ref: string; section: number; vers: string[] }[] = [
  { ref: "1.1", section: 1, vers: ["1A"] },
  { ref: "1.1 B", section: 1, vers: ["1B"] },
  { ref: "1.2.1", section: 2, vers: ["2A", "2B"] },
  { ref: "1.2.2 A", section: 2, vers: ["2C"] },
  { ref: "1.2.2 B", section: 2, vers: ["2D"] },
  { ref: "1.2.2 C", section: 2, vers: ["2E"] },
  { ref: "1.2.3", section: 2, vers: ["2F"] },
  { ref: "1.2.4", section: 2, vers: ["2G"] },
  { ref: "1.2.5 A", section: 2, vers: ["2H"] },
  { ref: "1.2.5 B", section: 2, vers: ["2G"] },
  { ref: "1.2.5 C", section: 2, vers: ["10A"] },
  { ref: "1.2.6", section: 2, vers: ["6D"] },
  { ref: "1.2.7", section: 2, vers: ["2I"] },
  { ref: "1.3.1", section: 3, vers: ["3A"] },
  { ref: "1.3.2", section: 3, vers: ["3B"] },
  { ref: "1.3.3", section: 3, vers: ["3C"] },
  { ref: "1.3.4", section: 3, vers: ["3D"] },
  { ref: "1.4.1 A", section: 4, vers: ["4A"] },
  { ref: "1.4.1 B", section: 4, vers: ["4B"] },
  { ref: "1.4.2 A", section: 4, vers: ["4C"] },
  { ref: "1.4.2 B", section: 4, vers: ["4D"] },
  { ref: "1.4.3", section: 4, vers: ["4E"] },
  { ref: "1.4.4", section: 4, vers: ["4F"] },
  { ref: "1.5.1", section: 5, vers: ["5A", "5B"] },
  { ref: "1.5.2", section: 5, vers: ["5C"] },
  { ref: "1.6.1", section: 6, vers: ["6A"] },
  { ref: "1.6.2", section: 6, vers: ["6B"] },
  { ref: "1.6.4", section: 6, vers: ["6C"] },
  { ref: "1.6.6", section: 6, vers: ["6E"] },
  { ref: "1.6.7", section: 6, vers: ["6F"] },
  { ref: "1.7.1 A", section: 7, vers: ["7A"] },
  { ref: "1.7.1 B", section: 7, vers: ["7C"] },
  { ref: "1.7.2", section: 7, vers: ["7D"] },
  { ref: "1.7.6", section: 7, vers: ["7F"] },
  { ref: "1.7.8", section: 7, vers: ["7B"] },
  { ref: "1.7.10", section: 7, vers: ["7E"] },
  { ref: "1.7.14", section: 7, vers: ["7G"] },
  { ref: "1.7.16", section: 7, vers: ["7H"] },
  { ref: "1.8 A", section: 8, vers: ["8A", "8B"] },
  { ref: "1.8 B", section: 8, vers: ["8C"] },
  { ref: "1.9.1", section: 9, vers: ["9A"] },
  { ref: "1.9.3", section: 9, vers: ["9B"] },
  { ref: "1.10", section: 10, vers: ["9C"] },
  { ref: "1.10 B", section: 10, vers: ["10B", "10C"] },
];

/**
 * v4.44 : le niveau 1 est réorganisé par module de la radio (la façade passe en section 3,
 * le multimètre rejoint les signaux, le transformateur l'alimentation…). Ancien repère → nouveau,
 * dans l'ordre de lecture d'avant : la position i d'une ancienne fiche lue est LECONS_1_V43[i].
 */
export const LECONS_1_V43: [string, string][] = [
  ["1A", "1A"],
  ["1B", "1B"],
  ["2A", "2A"],
  ["2B", "2B"],
  ["2C", "2C"],
  ["2D", "2D"],
  ["2E", "2E"],
  ["2F", "2F"],
  ["2G", "2G"],
  ["2H", "2H"],
  ["2I", "2I"],
  ["3A", "4A"],
  ["3B", "4B"],
  ["3C", "4C"],
  ["3D", "4D"],
  ["4A", "5A"],
  ["4B", "5B"],
  ["4C", "5C"],
  ["4D", "5D"],
  ["4E", "5E"],
  ["4F", "5F"],
  ["5A", "7A"],
  ["5B", "7B"],
  ["5C", "6A"],
  ["6A", "6B"],
  ["6B", "6C"],
  ["6C", "6D"],
  ["6D", "6E"],
  ["6E", "6F"],
  ["6F", "7C"],
  ["7A", "8A"],
  ["7B", "8B"],
  ["7C", "8C"],
  ["7D", "8D"],
  ["7E", "8E"],
  ["7F", "8F"],
  ["7G", "8G"],
  ["7H", "8H"],
  ["8A", "9A"],
  ["8B", "9B"],
  ["8C", "9C"],
  ["9A", "3A"],
  ["9B", "3B"],
  ["9C", "3C"],
  ["10A", "4E"],
  ["10B", "10A"],
  ["10C", "10B"],
];

/**
 * v4.53 : les sections 1 et 2 sont réécrites pour un débutant complet (20 leçons au lieu de 11,
 * une idée neuve par leçon). Ancien repère → leçons qui le reprennent, dans l'ordre de lecture
 * de la v4.52 : la position i d'une ancienne fiche lue est LECONS_1_V52[i].
 */
export const LECONS_1_V52: [string, string[]][] = [
  ["1A", ["1A", "1E"]],
  ["1B", ["1F"]],
  ["2A", ["1B", "1C", "1D", "2D"]],
  ["2B", ["2H"]],
  ["2C", ["2A", "2B", "2C"]],
  ["2D", ["2F", "2G"]],
  ["2E", ["2E"]],
  ["2F", ["2I", "2J"]],
  ["2G", ["2K", "2M"]],
  ["2H", ["2N"]],
  ["2I", ["2L"]],
  ["3A", ["3A"]],
  ["3B", ["3B"]],
  ["3C", ["3C"]],
  ["4A", ["4A"]],
  ["4B", ["4B"]],
  ["4C", ["4C"]],
  ["4D", ["4D"]],
  ["4E", ["4E"]],
  ["5A", ["5A"]],
  ["5B", ["5B"]],
  ["5C", ["5C"]],
  ["5D", ["5D"]],
  ["5E", ["5E"]],
  ["5F", ["5F"]],
  ["6A", ["6A"]],
  ["6B", ["6B"]],
  ["6C", ["6C"]],
  ["6D", ["6D"]],
  ["6E", ["6E"]],
  ["6F", ["6F"]],
  ["7A", ["7A"]],
  ["7B", ["7B"]],
  ["7C", ["7C"]],
  ["8A", ["8A"]],
  ["8B", ["8B"]],
  ["8C", ["8C"]],
  ["8D", ["8D"]],
  ["8E", ["8E"]],
  ["8F", ["8F"]],
  ["8G", ["8G"]],
  ["8H", ["8H"]],
  ["9A", ["9A"]],
  ["9B", ["9B"]],
  ["9C", ["9C"]],
  ["10A", ["10A"]],
  ["10B", ["10B"]],
];

/** v4.54 : la section 3 (la façade) est réécrite à son tour, 7 leçons au lieu de 3. Même principe, dans l'ordre de lecture de la v4.53. */
export const LECONS_1_V53: [string, string[]][] = [
  ["1A", ["1A"]],
  ["1B", ["1B"]],
  ["1C", ["1C"]],
  ["1D", ["1D"]],
  ["1E", ["1E"]],
  ["1F", ["1F"]],
  ["2A", ["2A"]],
  ["2B", ["2B"]],
  ["2C", ["2C"]],
  ["2D", ["2D"]],
  ["2E", ["2E"]],
  ["2F", ["2F"]],
  ["2G", ["2G"]],
  ["2H", ["2H"]],
  ["2I", ["2I"]],
  ["2J", ["2J"]],
  ["2K", ["2K"]],
  ["2L", ["2L"]],
  ["2M", ["2M"]],
  ["2N", ["2N"]],
  ["3A", ["3A", "3B", "3C"]],
  ["3B", ["3D", "3E", "3F"]],
  ["3C", ["3G"]],
  ["4A", ["4A"]],
  ["4B", ["4B"]],
  ["4C", ["4C"]],
  ["4D", ["4D"]],
  ["4E", ["4E"]],
  ["5A", ["5A"]],
  ["5B", ["5B"]],
  ["5C", ["5C"]],
  ["5D", ["5D"]],
  ["5E", ["5E"]],
  ["5F", ["5F"]],
  ["6A", ["6A"]],
  ["6B", ["6B"]],
  ["6C", ["6C"]],
  ["6D", ["6D"]],
  ["6E", ["6E"]],
  ["6F", ["6F"]],
  ["7A", ["7A"]],
  ["7B", ["7B"]],
  ["7C", ["7C"]],
  ["8A", ["8A"]],
  ["8B", ["8B"]],
  ["8C", ["8C"]],
  ["8D", ["8D"]],
  ["8E", ["8E"]],
  ["8F", ["8F"]],
  ["8G", ["8G"]],
  ["8H", ["8H"]],
  ["9A", ["9A"]],
  ["9B", ["9B"]],
  ["9C", ["9C"]],
  ["10A", ["10A"]],
  ["10B", ["10B"]],
];

/**
 * Les réécritures « débutant complet » du niveau 1, de la plus ancienne à la plus récente.
 * v = version du cours (COURS_V) à partir de laquelle la reprise est faite ; ordre = l'ordre de lecture d'avant.
 * Pour réécrire une section : ajouter ici la liste des leçons d'avant, et monter COURS_V.
 */
export const REPRISES_1: { v: number; sections: number[]; ordre: [string, string[]][] }[] = [
  { v: 48, sections: [1, 2], ordre: LECONS_1_V52 },
  { v: 49, sections: [3], ordre: LECONS_1_V53 },
];
