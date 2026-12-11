/** Les leçons interactives du niveau 3, section par section, autour du fil rouge : la radio nomade. */
import type { Lecon } from "../types";
import { DEMARRER_3 } from "./demarrer";
import { ANTENNE_3 } from "./antenne";
import { VOYANT_3 } from "./voyant";
import { PREAMPLI_3 } from "./preampli";
import { SELECTEUR_3 } from "./selecteur";
import { CADRAN_3 } from "./cadran";
import { GENERAL_3 } from "./general";
import { VEILLE_3 } from "./veille";
import { ACCORD_3 } from "./accord";
import { CHARGEUR_3 } from "./chargeur";

const rang = (l: Lecon) => l.section * 100 + l.ref.charCodeAt(l.ref.length - 1);
export const LECONS_3: Lecon[] = [...DEMARRER_3, ...ANTENNE_3, ...VOYANT_3, ...PREAMPLI_3, ...SELECTEUR_3, ...CADRAN_3, ...GENERAL_3, ...VEILLE_3, ...ACCORD_3, ...CHARGEUR_3].sort((a, b) => rang(a) - rang(b));

/** Le fil rouge du niveau 3 : un module de la radio nomade par section. */
export const NOMADE_MODULES: { section: number; nom: string }[] = [
  { section: 1, nom: "Plan de la radio nomade" },
  { section: 2, nom: "Antenne active" },
  { section: 3, nom: "Voyant de marche" },
  { section: 4, nom: "Préampli d'antenne" },
  { section: 5, nom: "Sélecteur de source et CAG" },
  { section: 6, nom: "Éclairage du cadran" },
  { section: 7, nom: "Interrupteur général protégé" },
  { section: 8, nom: "Bouton marche/veille" },
  { section: 9, nom: "Accord motorisé" },
  { section: 10, nom: "Chargeur et contrôle" },
];

/** Les sections du niveau 3. */
export const CHAPITRES_3 = [
  "Démarrer : la radio nomade et le FET",
  "L'antenne active : le suiveur à JFET",
  "Le voyant de marche : la source à JFET",
  "Le préampli d'antenne : la source commune",
  "Le sélecteur : interrupteur analogique et CAG",
  "Le cadran éclairé : côté bas et MLI",
  "L'interrupteur général : côté haut",
  "Marche/veille : la logique CMOS",
  "L'accord motorisé : le pont en H",
  "Le chargeur : MOSFET linéaire et contrôle",
];

/** v4.72 : la section 1 du niveau 3 est réécrite pour un débutant complet, 10 leçons au lieu de 4. Dans l'ordre de lecture de la v4.71. */
export const LECONS_3_V71: [string, string[]][] = [
  ["3.1A", ["3.1A", "3.1B"]],
  ["3.1B", ["3.1C", "3.1D", "3.1E"]],
  ["3.1C", ["3.1F", "3.1G"]],
  ["3.1D", ["3.1H", "3.1I", "3.1J"]],
  ["3.2A", ["3.2A"]],
  ["3.2B", ["3.2B"]],
  ["3.2C", ["3.2C"]],
  ["3.2D", ["3.2D"]],
  ["3.3A", ["3.3A"]],
  ["3.3B", ["3.3B"]],
  ["3.3C", ["3.3C"]],
  ["3.3D", ["3.3D"]],
  ["3.4A", ["3.4A"]],
  ["3.4B", ["3.4B"]],
  ["3.4C", ["3.4C"]],
  ["3.4D", ["3.4D"]],
  ["3.5A", ["3.5A"]],
  ["3.5B", ["3.5B"]],
  ["3.5C", ["3.5C"]],
  ["3.5D", ["3.5D"]],
  ["3.6A", ["3.6A"]],
  ["3.6B", ["3.6B"]],
  ["3.6C", ["3.6C"]],
  ["3.6D", ["3.6D"]],
  ["3.7A", ["3.7A"]],
  ["3.7B", ["3.7B"]],
  ["3.7C", ["3.7C"]],
  ["3.7D", ["3.7D"]],
  ["3.8A", ["3.8A"]],
  ["3.8B", ["3.8B"]],
  ["3.8C", ["3.8C"]],
  ["3.8D", ["3.8D"]],
  ["3.9A", ["3.9A"]],
  ["3.9B", ["3.9B"]],
  ["3.9C", ["3.9C"]],
  ["3.9D", ["3.9D"]],
  ["3.10A", ["3.10A"]],
  ["3.10B", ["3.10B"]],
  ["3.10C", ["3.10C"]],
  ["3.10D", ["3.10D"]],
];

/** v4.73 : la section 2 du niveau 3 est réécrite pour un débutant complet, 9 leçons au lieu de 4. Dans l'ordre de lecture de la v4.72. */
export const LECONS_3_V72: [string, string[]][] = [
  ["3.1A", ["3.1A"]],
  ["3.1B", ["3.1B"]],
  ["3.1C", ["3.1C"]],
  ["3.1D", ["3.1D"]],
  ["3.1E", ["3.1E"]],
  ["3.1F", ["3.1F"]],
  ["3.1G", ["3.1G"]],
  ["3.1H", ["3.1H"]],
  ["3.1I", ["3.1I"]],
  ["3.1J", ["3.1J"]],
  ["3.2A", ["3.2A", "3.2B", "3.2C"]],
  ["3.2B", ["3.2D", "3.2E"]],
  ["3.2C", ["3.2F", "3.2G"]],
  ["3.2D", ["3.2H", "3.2I"]],
  ["3.3A", ["3.3A"]],
  ["3.3B", ["3.3B"]],
  ["3.3C", ["3.3C"]],
  ["3.3D", ["3.3D"]],
  ["3.4A", ["3.4A"]],
  ["3.4B", ["3.4B"]],
  ["3.4C", ["3.4C"]],
  ["3.4D", ["3.4D"]],
  ["3.5A", ["3.5A"]],
  ["3.5B", ["3.5B"]],
  ["3.5C", ["3.5C"]],
  ["3.5D", ["3.5D"]],
  ["3.6A", ["3.6A"]],
  ["3.6B", ["3.6B"]],
  ["3.6C", ["3.6C"]],
  ["3.6D", ["3.6D"]],
  ["3.7A", ["3.7A"]],
  ["3.7B", ["3.7B"]],
  ["3.7C", ["3.7C"]],
  ["3.7D", ["3.7D"]],
  ["3.8A", ["3.8A"]],
  ["3.8B", ["3.8B"]],
  ["3.8C", ["3.8C"]],
  ["3.8D", ["3.8D"]],
  ["3.9A", ["3.9A"]],
  ["3.9B", ["3.9B"]],
  ["3.9C", ["3.9C"]],
  ["3.9D", ["3.9D"]],
  ["3.10A", ["3.10A"]],
  ["3.10B", ["3.10B"]],
  ["3.10C", ["3.10C"]],
  ["3.10D", ["3.10D"]],
];

/** v4.74 : la section 3 du niveau 3 est réécrite pour un débutant complet, 7 leçons au lieu de 4. Dans l'ordre de lecture de la v4.73. */
export const LECONS_3_V73: [string, string[]][] = [
  ["3.1A", ["3.1A"]],
  ["3.1B", ["3.1B"]],
  ["3.1C", ["3.1C"]],
  ["3.1D", ["3.1D"]],
  ["3.1E", ["3.1E"]],
  ["3.1F", ["3.1F"]],
  ["3.1G", ["3.1G"]],
  ["3.1H", ["3.1H"]],
  ["3.1I", ["3.1I"]],
  ["3.1J", ["3.1J"]],
  ["3.2A", ["3.2A"]],
  ["3.2B", ["3.2B"]],
  ["3.2C", ["3.2C"]],
  ["3.2D", ["3.2D"]],
  ["3.2E", ["3.2E"]],
  ["3.2F", ["3.2F"]],
  ["3.2G", ["3.2G"]],
  ["3.2H", ["3.2H"]],
  ["3.2I", ["3.2I"]],
  ["3.3A", ["3.3A", "3.3B"]],
  ["3.3B", ["3.3C", "3.3D"]],
  ["3.3C", ["3.3E"]],
  ["3.3D", ["3.3F", "3.3G"]],
  ["3.4A", ["3.4A"]],
  ["3.4B", ["3.4B"]],
  ["3.4C", ["3.4C"]],
  ["3.4D", ["3.4D"]],
  ["3.5A", ["3.5A"]],
  ["3.5B", ["3.5B"]],
  ["3.5C", ["3.5C"]],
  ["3.5D", ["3.5D"]],
  ["3.6A", ["3.6A"]],
  ["3.6B", ["3.6B"]],
  ["3.6C", ["3.6C"]],
  ["3.6D", ["3.6D"]],
  ["3.7A", ["3.7A"]],
  ["3.7B", ["3.7B"]],
  ["3.7C", ["3.7C"]],
  ["3.7D", ["3.7D"]],
  ["3.8A", ["3.8A"]],
  ["3.8B", ["3.8B"]],
  ["3.8C", ["3.8C"]],
  ["3.8D", ["3.8D"]],
  ["3.9A", ["3.9A"]],
  ["3.9B", ["3.9B"]],
  ["3.9C", ["3.9C"]],
  ["3.9D", ["3.9D"]],
  ["3.10A", ["3.10A"]],
  ["3.10B", ["3.10B"]],
  ["3.10C", ["3.10C"]],
  ["3.10D", ["3.10D"]],
];

/**
 * Les réécritures « débutant complet » du niveau 3, de la plus ancienne à la plus récente (même principe que REPRISES_1 et REPRISES_2).
 * v = version du cours (COURS_V) à partir de laquelle la reprise est faite ; ordre = l'ordre de lecture d'avant.
 */
export const REPRISES_3: { v: number; sections: number[]; ordre: [string, string[]][] }[] = [
  { v: 67, sections: [1], ordre: LECONS_3_V71 },
  { v: 68, sections: [2], ordre: LECONS_3_V72 },
  { v: 69, sections: [3], ordre: LECONS_3_V73 },
];
