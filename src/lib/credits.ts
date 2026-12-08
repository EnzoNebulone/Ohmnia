/**
 * La monnaie d'Ohmnia : les crédits. Ils se gagnent en versus (et plus tard ailleurs),
 * et serviront à la boutique (personnage, table, composants à l'apparence personnalisée).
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

/** Enregistre un match de versus. */
export function noterMatch(p: Progress, bot: string, gagne: boolean, secondes: number): Progress {
  const v = p.versus ?? { joues: 0, gagnes: 0, parBot: {} };
  const b = v.parBot[bot] ?? { joues: 0, gagnes: 0 };
  const best = gagne ? Math.min(b.best ?? Infinity, secondes) : b.best;
  return {
    ...p,
    versus: {
      joues: v.joues + 1, gagnes: v.gagnes + (gagne ? 1 : 0),
      parBot: { ...v.parBot, [bot]: { joues: b.joues + 1, gagnes: b.gagnes + (gagne ? 1 : 0), ...(best !== undefined && Number.isFinite(best) ? { best } : {}) } },
    },
  };
}
