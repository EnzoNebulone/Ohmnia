/** Le contenu du mur des trophées d'un joueur : tous les certificats (obtenus ou non), tous les badges, étoiles gagnées sur le total. */
import type { Trophees } from "@/components/etabli/trophees";
import { EMPTY_PROGRESS, LEVELS, type Progress } from "./progress";
import { allBadges, etoilesTotales } from "./recompenses";
import { toutDebloque } from "./toutDebloque";
import { rangOf, rangState } from "./rang";

let max: number | null = null;
/** Toutes les étoiles de la plateforme : celles d'une progression où tout est fait à 3 étoiles. */
export function etoilesMax(): number {
  max ??= etoilesTotales(toutDebloque(EMPTY_PROGRESS, "2026-01-01"));
  return max;
}

export function mesTrophees(p: Progress): Trophees {
  return {
    certs: LEVELS.map((l, i) => ({ n: i + 1, nom: l.cert, date: p.certificates[`niveau${i + 1}`]?.date })),
    badges: allBadges(p).map((b) => ({ nom: b.name, ok: p.badges.includes(b.id), rarete: b.rarete })),
    etoiles: etoilesTotales(p),
    etoilesMax: etoilesMax(),
    nom: p.profile?.name,
    // Pendant un match, la mise est déjà retirée : le mur garde le rang d'avant le match.
    rang: p.versus?.rang ? rangOf(rangState(p).enCours?.avant ?? rangState(p).points) : undefined,
  };
}
