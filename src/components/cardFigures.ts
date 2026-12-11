/** Les figures montrées sur les cartes de cours et de défi (pages Cours et Défis). */
import { COURS } from "@/content/cours";
import { questionFromTpl, tplIdsOf, type DefiDef, type DefiFig } from "@/engine/defi";

/** Sections sans schéma dans leurs leçons : on montre celui du module entier. */
const COURS_FIXE: Record<string, string> = { "2.10": "ampli-plan" };
/** Défis sans figure dans leurs questions : un schéma du cours à la place. */
export const DEFI_SCHEMA: Record<string, string> = { couleurs: "code-couleur" };

/** Le premier schéma des leçons d'une section, dans l'ordre de lecture (leçons « pour aller plus loin » en dernier recours). */
export function coursSchemaOf(level: number, ch: number): string | null {
  const fixe = COURS_FIXE[`${level}.${ch}`];
  if (fixe) return fixe;
  const c = COURS[level];
  if (!c) return null;
  const fiches = c.order.map((i) => c.fiches[i]).filter((f) => f.chapitre === ch);
  for (const f of [...fiches.filter((x) => !x.plus), ...fiches.filter((x) => x.plus)]) {
    for (const e of f.ecrans ?? []) if ("schema" in e && e.schema && e.k !== "radio") return e.schema;
    for (const b of f.blocs) if (b.kind === "schema") return b.id;
  }
  for (const f of fiches) for (const e of f.ecrans ?? []) if ("schema" in e && e.schema) return e.schema;
  return null;
}

/** Un tirage fixe (le même au serveur et au navigateur), propre à chaque défi. */
function seeded(key: string) {
  let a = 0;
  for (const ch of key) a = (Math.imul(a, 31) + ch.charCodeAt(0)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIGS = new Map<string, DefiFig | null>();
/** Le schéma façon TD d'une des questions du défi : celle des premières familles qui en a un. */
export function defiFigOf(d: DefiDef): DefiFig | null {
  if (!FIGS.has(d.id)) {
    const rand = seeded(d.id);
    let fig: DefiFig | null = null;
    for (const tpl of tplIdsOf(d.kinds)) {
      const q = questionFromTpl(tpl, rand);
      if (q?.fig) { fig = q.fig; break; }
    }
    FIGS.set(d.id, fig);
  }
  return FIGS.get(d.id)!;
}
