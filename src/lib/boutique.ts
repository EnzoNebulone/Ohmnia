/** Achats et équipement de la boutique, rangés dans Progress.avatar. */
import { ITEM, SLOTS_PERSO, lookOf, setupOf, type Item, type Look, type Setup, type SlotPerso } from "@/content/boutique";
import { crediter, solde } from "./credits";
import type { Progress } from "./progress";

export const possede = (p: Progress, id: string) => (ITEM[id]?.prix ?? 1) === 0 || !!p.avatar?.owned.includes(id);
export const monLook = (p: Progress): Look => lookOf(p.avatar?.look);
export const monSetup = (p: Progress): Setup => setupOf(p.avatar?.setup);

export type Refus = "inconnu" | "deja" | "solde";
/** Pourquoi un achat est impossible, ou null s'il est possible. */
export function refusAchat(p: Progress, id: string): Refus | null {
  const x = ITEM[id];
  if (!x) return "inconnu";
  if (possede(p, id)) return "deja";
  if (solde(p) < x.prix) return "solde";
  return null;
}

const avatarOf = (p: Progress) => p.avatar ?? { owned: [], look: {}, setup: {} };

/** Achète un article (débite le prix) et l'équipe aussitôt. Sans effet si l'achat est refusé. */
export function acheter(p: Progress, id: string, date: string): Progress {
  if (refusAchat(p, id)) return p;
  const x = ITEM[id];
  const q = crediter(p, -x.prix, `Boutique : ${x.nom}`, date);
  const a = avatarOf(q);
  return equiper({ ...q, avatar: { ...a, owned: [...a.owned, id] } }, id);
}

/** Équipe un article possédé à son emplacement. */
export function equiper(p: Progress, id: string): Progress {
  const x: Item | undefined = ITEM[id];
  if (!x || !possede(p, id)) return p;
  const a = avatarOf(p);
  const perso = SLOTS_PERSO.some((s) => s.slot === x.slot);
  return { ...p, avatar: perso ? { ...a, look: { ...a.look, [x.slot as SlotPerso]: id } } : { ...a, setup: { ...a.setup, [x.slot]: id } } };
}

/** Règle la silhouette (curseurs de l'éditeur de personnage). Gratuit, modifiable à tout moment. */
export function reglerForme(p: Progress, forme: Look["forme"]): Progress {
  const a = avatarOf(p);
  const f = Object.fromEntries(Object.entries(forme ?? {}).filter(([, v]) => Math.abs(v) >= 0.01).map(([k, v]) => [k, Math.round(Math.max(-1, Math.min(1, v)) * 100) / 100]));
  return { ...p, avatar: { ...a, look: { ...a.look, forme: f } } };
}
