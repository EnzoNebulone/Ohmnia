/** Valeurs normalisées de la série E12, de 10 Ω à 1 MΩ. */
const E12_BASE = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];

export const E12: number[] = [...[1, 10, 100, 1000, 10000].flatMap((d) => E12_BASE.map((e) => e * d)), 1000000];

/** Couleurs du code des résistances, du chiffre 0 au chiffre 9. */
export const BAND_COLORS = [
  "#111111", "#7a4a1d", "#d62718", "#f27c13", "#f5d00f",
  "#1f9e3a", "#1f55d6", "#7b3fc2", "#8a8a8a", "#f4f4f4",
];
export const GOLD = "#c9a23a";

/** Anneaux d'une résistance E12 : deux chiffres, le multiplicateur, puis la tolérance (or, 5 %). */
export function colorBands(ohms: number): string[] {
  const s = String(Math.round(ohms));
  if (s.length < 2) throw new Error(`Valeur hors série E12 : ${ohms}`);
  return [BAND_COLORS[+s[0]], BAND_COLORS[+s[1]], BAND_COLORS[s.length - 2], GOLD];
}

export function formatOhms(ohms: number): string {
  if (ohms >= 1e6) return `${(ohms / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} MΩ`;
  if (ohms >= 1000) {
    const k = ohms / 1000;
    return `${k.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kΩ`;
  }
  return `${ohms} Ω`;
}

/** La valeur E12 la plus proche d'une valeur calculée. */
export function nearestE12(ohms: number): number {
  return E12.reduce((best, r) => (Math.abs(r - ohms) < Math.abs(best - ohms) ? r : best), E12[0]);
}
