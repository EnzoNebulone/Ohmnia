/**
 * La monnaie d'Ohmnia : les crédits. Ils servent à la boutique (personnage, table, composants à l'apparence personnalisée).
 */
import type { Progress } from "./progress";

export const CREDIT = "crédits";
/** Un montant lisible : « 1 250 cr ». */
export const fmtCr = (n: number) => `${n.toLocaleString("fr-FR")} cr`;
/** On garde les 40 dernières opérations. */
export const JOURNAL_MAX = 40;

export const solde = (p: Progress) => p.credits?.solde ?? 0;

/** Ajoute (ou retire, si n < 0) des crédits, avec la raison. Le solde ne descend jamais sous zéro. */
export function crediter(p: Progress, n: number, raison: string, date: string): Progress {
  const s = Math.max(0, solde(p) + n);
  const journal = [{ date, n, raison }, ...(p.credits?.journal ?? [])].slice(0, JOURNAL_MAX);
  return { ...p, credits: { solde: s, journal } };
}
