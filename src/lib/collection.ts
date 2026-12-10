/**
 * La collection : un composant est découvert la première fois qu'on le pose (schéma ou établi),
 * ou d'après les missions déjà réussies qui l'utilisent (progressions d'avant la v4.12).
 */
import { ALL_CONCEPTIONS } from "@/engine/conceptions";
import { COLLECTION_IDS, COMPOSANTS, CARTE_XP, cartesSchema, paletteDePuissance } from "@/content/composants";
import { addXpTo, type Progress } from "./progress";

/** Les composants qu'utilisent les missions déjà réussies (au moins une étoile). */
export function cartesMeritees(p: Progress): string[] {
  const out = new Set<string>();
  for (const m of ALL_CONCEPTIONS) {
    if ((p.missions[m.id] ?? 0) < 1) continue;
    for (const [k, n] of Object.entries(m.need)) {
      if ((n ?? 0) <= 0) continue;
      const kind = k.split(":")[0];
      const ohms = kind === "ecouteur" ? Math.max(...(m.palette.ecouteurValues ?? [32])) : undefined;
      for (const id of cartesSchema(kind, { ohms, npnRef: m.palette.npnRef, pnpRef: m.palette.pnpRef, puissance: paletteDePuissance(m.palette), aopModel: m.palette.aopModels?.[0] })) if (COLLECTION_IDS.has(id)) out.add(id);
    }
  }
  return [...out].filter((id) => !p.composants?.[id]);
}

/** Ajoute les cartes nouvelles, avec leur XP. Renvoie aussi celles qui viennent d'être découvertes. */
export function decouvrir(p: Progress, ids: string[], today: string, xp = true): { p: Progress; nouvelles: string[] } {
  const nouvelles = [...new Set(ids)].filter((id) => COLLECTION_IDS.has(id) && !p.composants?.[id]);
  if (!nouvelles.length) return { p, nouvelles };
  let q: Progress = { ...p, composants: { ...(p.composants ?? {}), ...Object.fromEntries(nouvelles.map((id) => [id, today])) } };
  if (xp) q = addXpTo(q, nouvelles.length * CARTE_XP, "collection");
  return { p: q, nouvelles };
}

export const carteNom = (id: string) => COMPOSANTS.find((c) => c.id === id)?.nom ?? id;
export const nbCartes = (p: Progress) => COMPOSANTS.filter((c) => p.composants?.[c.id]).length;
