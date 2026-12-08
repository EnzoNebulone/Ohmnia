/** Le contenu du mur des trophées d'un joueur : certificats obtenus, tous les badges, total d'étoiles. */
import type { Trophees } from "@/components/etabli/trophees";
import { LEVELS, type Progress } from "./progress";
import { allBadges, etoilesTotales } from "./recompenses";

export function mesTrophees(p: Progress): Trophees {
  return {
    certs: Object.entries(p.certificates)
      .map(([k, v]) => ({ n: Number(k.replace("niveau", "")), date: v.date }))
      .filter((c) => c.n > 0)
      .sort((a, b) => a.n - b.n)
      .map((c) => ({ ...c, nom: LEVELS[c.n - 1]?.cert ?? "" })),
    badges: allBadges(p).map((b) => ({ nom: b.name, ok: p.badges.includes(b.id) })),
    etoiles: etoilesTotales(p),
    nom: p.profile?.name,
  };
}
