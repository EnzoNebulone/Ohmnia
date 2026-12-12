/**
 * Ce qu'il reste à faire aujourd'hui : la révision du jour et les erreurs ouvertes du carnet.
 * Sert aux bulles de la barre latérale et au bandeau « Aujourd'hui » de l'accueil : un seul calcul, les mêmes chiffres.
 */
import type { Progress } from "./progress";
import { REVISION_TAILLE, revisionFaite } from "./revision";
import { nbOuvertes } from "./carnet";

export interface AFaire { revision: number; carnet: number; total: number }

export function aFaire(p: Progress): AFaire {
  const revision = revisionFaite(p) ? 0 : REVISION_TAILLE;
  const carnet = nbOuvertes(p);
  return { revision, carnet, total: (revision ? 1 : 0) + (carnet ? 1 : 0) };
}

/** Le chiffre d'une bulle : plafonné pour rester lisible dans un petit rond. */
export const bulle = (n: number) => (n > 99 ? "99+" : String(n));
