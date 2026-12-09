/**
 * Les deux gabarits du personnage (profil masculin et féminin), générés par scripts/perso/build-mesh.mjs.
 * Les grilles (pas, tailles) sont communes ; seules les mesures changent.
 */
import * as H from "./gabarit-h";
import * as F from "./gabarit-f";

export type Profil = "h" | "f";
export type Gabarit = typeof H;
export const GABARITS: Record<Profil, Gabarit> = { h: H, f: F };
export { FACE_NX, FACE_NY, FACE_S, FACE_X, FACE_Y, SKULL_NP, SKULL_NT, TORSO_NP, TORSO_NY, TORSO_Y0, TORSO_YS } from "./gabarit-h";
