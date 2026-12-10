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
