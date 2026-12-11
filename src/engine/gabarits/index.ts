/**
 * Le registre des gabarits du versus. Ajouter un gabarit :
 * 1. écrire sa fonction `gen(r, u, d)` dans un fichier de ce dossier (cablage.ts pour un montage jugé à l'arrêt,
 *    signaux.ts pour un montage jugé dans le temps avec `challenge.dyn`) ; elle rend un cahier des charges et son corrigé ;
 * 2. l'inscrire ci-dessous avec son nom, sa prime et son poids (selon les cartes de la collection et la difficulté).
 * Le tirage, le bac, la prime et la vérification du corrigé (versus.ts) suivent seuls ; versus.test.ts essaie
 * automatiquement chaque gabarit inscrit à plusieurs difficultés.
 */
import { GABARITS_CABLAGE } from "./cablage";
import { GABARITS_SIGNAUX } from "./signaux";
import { GABARITS_FET } from "./fet";
import { GABARITS_AOP } from "./aop";
import { GABARITS_AMPLIS } from "./amplis";
import { GABARITS_COMPLETS } from "./complets";
import type { Gabarit } from "./outils";

export type { Gabarit, Famille } from "./outils";
export const GABARITS: Gabarit[] = [...GABARITS_CABLAGE, ...GABARITS_FET, ...GABARITS_AOP, ...GABARITS_AMPLIS, ...GABARITS_COMPLETS, ...GABARITS_SIGNAUX];
