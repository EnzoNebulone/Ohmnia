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

export const LECONS_1: Lecon[] = [...DEMARRER, ...CIRCUITS, ...SIGNAUX, ...CONDENSATEURS, ...BOBINES, ...DIODES, ...FREQUENCE, ...RECEPTEUR, ...FACADE, ...MESURE];

/**
 * v4.42 : les leçons d'avant (une par ancien découpage) et celles qui les remplacent.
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
