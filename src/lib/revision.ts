/**
 * La révision du jour : quelques questions par jour, tirées des erreurs du carnet, puis des
 * questions déjà vues dont la date de rappel est passée (répétition espacée, boîtes de Leitner),
 * puis de nouvelles questions des leçons faites et des défis joués.
 */
import { LECONS_1 } from "@/content/lecons/niveau-1";
import { LECONS_2 } from "@/content/lecons/niveau-2";
import { LECONS_3 } from "@/content/lecons/niveau-3";
import { LECONS_4 } from "@/content/lecons/niveau-4";
import type { Ecran } from "@/content/lecons/types";
import { DEFIS, tplIdsOf } from "@/engine/defi";
import { addXpTo, dayKey, parseDay, type Progress } from "./progress";
import { corriger, noter } from "./carnet";

export const REVISION_TAILLE = 8;
/** Au plus tant d'erreurs du carnet par révision. */
export const REVISION_ERREURS = 4;
/** Jours avant le rappel suivant, selon la boîte (une bonne réponse fait monter d'une boîte). */
export const INTERVALLES = [1, 2, 4, 8, 16, 32];
export const XP_BONNE = 5;
export const XP_FINIE = 30;
export const XP_PARFAITE = 20;

export type Item =
  | { key: string; kind: "lecon"; titre: string; ecran: Extract<Ecran, { k: "qcm" | "calcul" }>; source: Source }
  | { key: string; kind: "defi"; titre: string; tpl: string; source: Source };
export type Source = "carnet" | "rappel" | "nouvelle";

export const SOURCES: Record<Source, string> = { carnet: "Erreur à revoir", rappel: "Rappel", nouvelle: "Nouvelle" };

/** Questions qui renvoient à l'écran d'avant : hors contexte, on les écarte. */
const HORS_CONTEXTE = /^(même|et si|et pour|avec la même|toujours|reprends|on garde|maintenant)\b/i;

type Question = Extract<Ecran, { k: "qcm" | "calcul" }>;
const LECONS = [...LECONS_1, ...LECONS_2, ...LECONS_3, ...LECONS_4];

/**
 * Une question de leçon telle qu'on la revoit hors de la leçon. Dans le cours, le schéma est souvent
 * sur l'écran juste avant les questions (notion, exemple) : on le reprend pour qu'elle reste lisible seule.
 */
export function enContexte(ecrans: Ecran[], i: number): Question | null {
  const e = ecrans[i];
  if (e.k !== "qcm" && e.k !== "calcul") return null;
  if (e.schema) return e;
  let j = i - 1;
  while (j >= 0 && (ecrans[j].k === "qcm" || ecrans[j].k === "calcul")) j--;
  const avant = ecrans[j];
  return avant && "schema" in avant && avant.schema ? { ...e, schema: avant.schema, legende: avant.legende } : e;
}

/** La question d'une clé « lecon:REF#i », à jour avec le contenu actuel (schéma compris). */
export function ecranLecon(key: string): Question | null {
  const m = /^lecon:(.+)#(\d+)$/.exec(key);
  const l = m && LECONS.find((x) => x.ref === m[1]);
  return l && l.ecrans[+m![2]] ? enContexte(l.ecrans, +m![2]) : null;
}

export function addDays(day: string, n: number): string {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** Toutes les questions de révision possibles, pour ce que l'apprenant a déjà vu. */
export function questionsVues(p: Progress): Item[] {
  const out: Item[] = [];
  const faites = new Set(Object.keys(p.lecons ?? {}));
  for (const l of LECONS) {
    if (!faites.has(l.ref)) continue;
    l.ecrans.forEach((_, i) => {
      const e = enContexte(l.ecrans, i);
      if (!e) return;
      const texte = e.k === "qcm" ? e.question : e.enonce;
      if (HORS_CONTEXTE.test(texte.trim())) return;
      out.push({ key: `lecon:${l.ref}#${i}`, kind: "lecon", titre: `${l.ref} ${l.title}`, ecran: e, source: "nouvelle" });
    });
  }
  for (const d of DEFIS) {
    if ((d.level ?? 1) !== 1 || !(p.defiRecords[d.id] > 0)) continue;
    for (const tpl of tplIdsOf(d.kinds)) out.push({ key: `defi:${tpl}`, kind: "defi", titre: d.title, tpl, source: "nouvelle" });
  }
  // Un modèle commun à deux défis ne compte qu'une fois.
  const seen = new Set<string>();
  return out.filter((x) => (seen.has(x.key) ? false : (seen.add(x.key), true)));
}

/** Un tirage pseudo-aléatoire fixé par le jour : recharger la page ne change pas la révision. */
export function rngOf(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353), h = (h << 13) | (h >>> 19);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function shuffle<T>(xs: T[], rand: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** La révision du jour : erreurs du carnet, puis rappels échus, puis nouvelles questions. */
export function tirage(p: Progress, today = dayKey(), taille = REVISION_TAILLE): Item[] {
  const rand = rngOf(`${today}:${p.profile?.createdAt ?? ""}`);
  const vues = questionsVues(p);
  const byKey = new Map(vues.map((x) => [x.key, x]));
  const boxes = p.revision?.boxes ?? {};
  const pris = new Set<string>();
  const out: Item[] = [];
  const add = (x: Item) => { if (out.length < taille && !pris.has(x.key)) { pris.add(x.key); out.push(x); } };

  // 1. Le carnet : les erreurs rejouables, les plus refaites d'abord.
  const erreurs = Object.entries(p.erreurs ?? {})
    .filter(([, e]) => !e.ok && (e.tpl || e.ecran))
    .sort((a, b) => b[1].n - a[1].n || b[1].last.localeCompare(a[1].last));
  for (const [key, e] of erreurs.slice(0, REVISION_ERREURS)) {
    const ecran = ecranLecon(key) ?? (e.ecran as Ecran | undefined);
    if (e.tpl) add({ key, kind: "defi", titre: e.titre, tpl: e.tpl, source: "carnet" });
    else if (ecran && (ecran.k === "qcm" || ecran.k === "calcul")) add({ key, kind: "lecon", titre: e.titre, ecran, source: "carnet" });
  }
  // 2. Les rappels échus, les plus en retard d'abord.
  const echus = Object.entries(boxes).filter(([k, s]) => s.due <= today && byKey.has(k)).sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].b - b[1].b);
  for (const [k] of echus) add({ ...byKey.get(k)!, source: "rappel" });
  // 3. Des questions jamais revues, mélangées (leçons et défis alternés).
  const neuves = shuffle(vues.filter((x) => !boxes[x.key]), rand);
  const lec = neuves.filter((x) => x.kind === "lecon"), def = neuves.filter((x) => x.kind === "defi");
  for (let i = 0; out.length < taille && (i < lec.length || i < def.length); i++) {
    if (lec[i]) add(lec[i]);
    if (def[i]) add(def[i]);
  }
  return shuffle(out, rand);
}

/** Une réponse : la boîte monte (ou repart de zéro), et le carnet suit. */
export function repondre(p: Progress, item: Item, ok: boolean, today = dayKey()): Progress {
  const old = p.revision?.boxes[item.key];
  const b = ok ? Math.min((old?.b ?? 0) + 1, INTERVALLES.length - 1) : 0;
  const due = addDays(today, ok ? INTERVALLES[b] : 1);
  let q: Progress = { ...p, revision: { boxes: { ...(p.revision?.boxes ?? {}), [item.key]: { b, due } }, jours: p.revision?.jours ?? {} } };
  if (ok) q = corriger(q, item.key, today);
  else if (item.kind === "lecon") q = noter(q, item.key, { kind: "lecon", titre: item.titre, detail: item.ecran.k === "qcm" ? item.ecran.question : item.ecran.enonce, fix: item.ecran.k === "qcm" ? `${item.ecran.options[item.ecran.answer]}. ${item.ecran.explain}` : item.ecran.solution.join(" "), ecran: item.ecran }, today);
  else q = noter(q, item.key, { kind: "defi", titre: item.titre, detail: "Question ratée à la révision du jour.", tpl: item.tpl }, today);
  return q;
}

/** Fin de la révision : le score du jour, et l'XP la première fois seulement. */
export function terminer(p: Progress, ok: number, n: number, today = dayKey()): { p: Progress; xp: number } {
  const deja = p.revision?.jours[today];
  const best = !deja || ok > deja.ok ? { ok, n } : deja;
  let q: Progress = { ...p, revision: { boxes: p.revision?.boxes ?? {}, jours: { ...(p.revision?.jours ?? {}), [today]: best } } };
  const xp = deja ? 0 : ok * XP_BONNE + XP_FINIE + (ok === n && n > 0 ? XP_PARFAITE : 0);
  if (xp) q = addXpTo(q, xp, "revision");
  return { p: q, xp };
}

/** Jours de révision consécutifs jusqu'à aujourd'hui (ou hier). */
export function serieRevision(p: Progress, today = dayKey()): number {
  const jours = p.revision?.jours ?? {};
  let d = jours[today] ? today : addDays(today, -1);
  let n = 0;
  while (jours[d]) { n++; d = addDays(d, -1); }
  return n;
}

export const revisionFaite = (p: Progress, today = dayKey()) => !!p.revision?.jours[today];
export const joursRevision = (p: Progress) => Object.keys(p.revision?.jours ?? {}).length;
