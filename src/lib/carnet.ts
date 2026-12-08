/**
 * Le carnet d'erreurs : chaque mauvaise réponse, mission ratée, panne sur l'établi ou vie perdue
 * contre un boss y est notée une fois (par clé), avec la correction et de quoi la rejouer.
 * Une erreur rejouée avec succès est corrigée ; refaite, elle revient en tête.
 */
import type { Erreur, ErreurKind, Progress } from "./progress";

/** On garde au plus tant d'erreurs ouvertes, et tant de corrigées (les plus récentes). */
export const CARNET_OUVERTES = 120;
export const CARNET_CORRIGEES = 60;
/** XP d'une erreur corrigée depuis le carnet. */
export const CARNET_XP = 10;

export const KIND_NAMES: Record<ErreurKind, string> = {
  lecon: "Leçons", defi: "Défis", mission: "Missions de schéma", etabli: "Établi 3D", boss: "Boss",
};

export type NouvelleErreur = Omit<Erreur, "first" | "last" | "n" | "ok">;

function trim(all: Record<string, Erreur>): Record<string, Erreur> {
  const e = Object.entries(all);
  const open = e.filter(([, x]) => !x.ok).sort((a, b) => b[1].last.localeCompare(a[1].last)).slice(0, CARNET_OUVERTES);
  const done = e.filter(([, x]) => x.ok).sort((a, b) => b[1].ok!.localeCompare(a[1].ok!)).slice(0, CARNET_CORRIGEES);
  return Object.fromEntries([...open, ...done]);
}

/** Note une erreur (ou la recompte si elle est déjà au carnet ; une erreur corrigée refaite se rouvre). */
export function noter(p: Progress, key: string, e: NouvelleErreur, today: string): Progress {
  const old = p.erreurs?.[key];
  const next: Erreur = old
    ? { ...old, ...e, last: today, n: old.n + 1, ok: undefined }
    : { ...e, first: today, last: today, n: 1 };
  return { ...p, erreurs: trim({ ...(p.erreurs ?? {}), [key]: next }) };
}

/** Marque une erreur corrigée. Sans effet si elle n'est pas ouverte. */
export function corriger(p: Progress, key: string, today: string): Progress {
  const old = p.erreurs?.[key];
  if (!old || old.ok) return p;
  return { ...p, erreurs: trim({ ...p.erreurs, [key]: { ...old, ok: today } }) };
}

/** Les erreurs ouvertes, les plus fréquentes et les plus récentes d'abord. */
export function ouvertes(p: Progress): [string, Erreur][] {
  return Object.entries(p.erreurs ?? {})
    .filter(([, e]) => !e.ok)
    .sort((a, b) => b[1].last.localeCompare(a[1].last) || b[1].n - a[1].n);
}

export function corrigees(p: Progress): [string, Erreur][] {
  return Object.entries(p.erreurs ?? {})
    .filter(([, e]) => e.ok)
    .sort((a, b) => b[1].ok!.localeCompare(a[1].ok!));
}

export const nbOuvertes = (p: Progress) => Object.values(p.erreurs ?? {}).filter((e) => !e.ok).length;
export const nbCorrigees = (p: Progress) => Object.values(p.erreurs ?? {}).filter((e) => e.ok).length;

/** Une clé courte et stable pour un texte (question de quiz). */
export function cle(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Une question à choix (quiz de section, quiz du boss) mise au format d'un écran de leçon. */
export const qcmEcran = (q: { question: string; options: string[]; answer: number; explain: string }) =>
  ({ k: "qcm" as const, question: q.question, options: q.options, answer: q.answer, explain: q.explain });
