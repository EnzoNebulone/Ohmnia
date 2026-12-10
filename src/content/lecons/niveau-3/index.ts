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
