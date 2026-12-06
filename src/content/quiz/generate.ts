/**
 * Questions de calcul générées à la volée : les valeurs changent à chaque essai,
 * il faut refaire le calcul plutôt que de se souvenir de la réponse.
 */
import type { QuizQuestion } from "../niveau-1/cours";

type Rnd = () => number;
type Gen = (rnd: Rnd) => QuizQuestion;

const pick = <T,>(rnd: Rnd, xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)];

/** Nombre à la française, 3 chiffres significatifs au plus. */
export function num(x: number): string {
  const r = Number(x.toPrecision(3));
  return r.toLocaleString("fr-FR", { maximumFractionDigits: 3 }).replace(/ /g, " ");
}

/** Valeur avec le bon préfixe : 0,02 A → 20 mA, 4 700 Ω → 4,7 kΩ. */
export function si(x: number, unit: string): string {
  const a = Math.abs(x);
  if (a >= 1000 && (unit === "Ω" || unit === "W")) return `${num(x / 1000)} k${unit}`;
  if (a > 0 && a < 1 && ["A", "V", "s", "W"].includes(unit)) return `${num(x * 1000)} m${unit}`;
  return `${num(x)} ${unit}`;
}

/** Question à réponse chiffrée : la bonne valeur d'abord, puis les erreurs classiques. */
function numQ(chapitre: number, question: string, good: number, unit: string, wrong: number[], explain: string): QuizQuestion {
  const fmt = (x: number) => si(x, unit);
  const options = [fmt(good)];
  for (const w of [...wrong, good * 10, good / 10, good * 2, good / 2, good * 3]) {
    if (options.length === 4) break;
    const s = fmt(w);
    if (w > 0 && Number.isFinite(w) && !options.includes(s)) options.push(s);
  }
  return { chapitre, question, options, answer: 0, explain };
}

const E12 = [100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 10000];

export const GENERATED: Record<number, Record<number, Gen[]>> = {
  1: {
    1: [
      (r) => {
        const R = pick(r, [47, 100, 220, 330, 470, 1000]), mA = pick(r, [5, 10, 20, 25, 50]);
        const U = (R * mA) / 1000;
        return numQ(1, `Une résistance de ${si(R, "Ω")} est traversée par ${mA} mA. Tension à ses bornes ?`, U, "V", [R * mA, R / mA], `U = R × I = ${num(R)} × ${num(mA / 1000)} = ${num(U)} V. Pense à convertir les mA en A.`);
      },
      (r) => {
        const U = pick(r, [5, 9, 12, 24]), R = pick(r, [100, 220, 470, 1000, 2200]);
        const I = U / R;
        return numQ(1, `${U} V aux bornes d'une résistance de ${si(R, "Ω")}. Quel courant ?`, I, "A", [U * R, R / U], `I = U / R = ${U} / ${num(R)} = ${si(I, "A")}.`);
      },
      (r) => {
        const U = pick(r, [5, 9, 12]), [col, Uf] = pick(r, [["rouge", 2], ["verte", 2.2], ["bleue", 3]] as const), mA = pick(r, [10, 15, 20]);
        const R = (U - Uf) / (mA / 1000);
        return numQ(1, `Alimentation ${U} V, LED ${col} (Uf = ${num(Uf)} V), ${mA} mA visés. Quelle résistance ?`, R, "Ω", [U / (mA / 1000), (U + Uf) / (mA / 1000), (U - Uf) / mA], `R = (U − Uf) / I = (${U} − ${num(Uf)}) / ${num(mA / 1000)} = ${num(R)} Ω. On retire la tension de la LED avant de diviser.`);
      },
      (r) => {
        const U = pick(r, [5, 12, 24, 230]), I = pick(r, [0.1, 0.5, 2, 4]);
        return numQ(1, `Un appareil sous ${U} V consomme ${si(I, "A")}. Quelle puissance ?`, U * I, "W", [U / I, U + I], `P = U × I = ${U} × ${num(I)} = ${si(U * I, "W")}.`);
      },
    ],
    4: [
      (r) => {
        const a = pick(r, E12), b = pick(r, E12);
        return numQ(4, `${si(a, "Ω")} et ${si(b, "Ω")} en série. Résistance équivalente ?`, a + b, "Ω", [(a * b) / (a + b), Math.abs(a - b) || a / 3], `En série, on additionne : ${num(a)} + ${num(b)} = ${num(a + b)} Ω.`);
      },
      (r) => {
        const a = pick(r, E12), b = pick(r, E12);
        const p = (a * b) / (a + b);
        return numQ(4, `${si(a, "Ω")} et ${si(b, "Ω")} en parallèle. Résistance équivalente ?`, p, "Ω", [a + b, (a + b) / 2], `R = R1 × R2 / (R1 + R2) = ${num(p)} Ω, toujours plus petite que la plus petite des deux.`);
      },
    ],
    5: [
      (r) => {
        const Ve = pick(r, [5, 9, 12, 24]), R1 = pick(r, [1000, 2200, 4700, 10000]), R2 = pick(r, [1000, 2200, 4700, 10000]);
        const Vs = (Ve * R2) / (R1 + R2);
        return numQ(5, `Ve = ${Ve} V, R1 = ${si(R1, "Ω")} en haut, R2 = ${si(R2, "Ω")} en bas. Tension au point milieu ?`, Vs, "V", [(Ve * R1) / (R1 + R2), Ve / 2 === Vs ? Ve : Ve / 2, (Ve * R2) / R1], `Vs = Ve × R2 / (R1 + R2) = ${Ve} × ${num(R2)} / ${num(R1 + R2)} = ${num(Vs)} V.`);
      },
    ],
    6: [
      (r) => {
        const C = pick(r, [1000, 2000, 2500, 3000]), I = pick(r, [50, 100, 200, 250]);
        return numQ(6, `Batterie de ${num(C)} mAh, montage qui consomme ${I} mA. Autonomie théorique ?`, C / I, "h", [C * I / 1000, I / C * 100], `Autonomie = capacité / courant = ${num(C)} / ${I} = ${num(C / I)} h.`);
      },
      (r) => {
        const P = pick(r, [5, 10, 60, 100, 2000]), h = pick(r, [2, 3, 5, 8]);
        return numQ(6, `Un appareil de ${si(P, "W")} fonctionne ${h} h. Énergie consommée ?`, P * h, "Wh", [P / h, P + h], `E = P × t = ${num(P)} × ${h} = ${num(P * h)} Wh.`);
      },
    ],
    7: [
      (r) => {
        const R = pick(r, [1000, 4700, 10000, 100000]), C = pick(r, [10, 100, 220, 470, 1000]);
        const tau = R * C * 1e-6;
        return numQ(7, `R = ${si(R, "Ω")}, C = ${C} µF. Constante de temps τ ?`, tau, "s", [R * C, tau * 5], `τ = R × C = ${num(R)} × ${num(C)} × 10⁻⁶ = ${si(tau, "s")}.`);
      },
      (r) => {
        const R = pick(r, [1000, 10000]), C = pick(r, [100, 470, 1000]);
        const tau = R * C * 1e-6;
        return numQ(7, `R = ${si(R, "Ω")}, C = ${C} µF. Au bout de combien de temps le condensateur est-il pratiquement chargé ?`, 5 * tau, "s", [tau, 10 * tau], `τ = ${si(tau, "s")}, et on compte 5 τ = ${si(5 * tau, "s")}.`);
      },
    ],
  },
  2: {
    1: [
      (r) => {
        const [etat, R] = pick(r, [["mouillées", 1000], ["humides", 2000], ["sèches", 5000]] as const);
        const I = 230 / R;
        return numQ(1, `Mains ${etat} (R corps ≈ ${si(R, "Ω")}), contact avec le 230 V. Quel courant ?`, I, "A", [R / 230, 230 * R / 1e6], `I = 230 / ${num(R)} = ${si(I, "A")}, bien au-delà du seuil de 30 mA.`);
      },
    ],
    4: [
      (r) => {
        const [S, In] = pick(r, [[1.5, 16], [2.5, 20], [4, 25], [6, 32]] as const);
        const opts = [16, 20, 25, 32, 40].filter((x) => x !== In);
        return { chapitre: 4, question: `Calibre maximal du disjoncteur pour un circuit en ${num(S)} mm² ?`, options: [`${In} A`, ...opts.slice(0, 3).map((x) => `${x} A`)], answer: 0, explain: `${num(S)} mm² → ${In} A au plus : au-delà, le câble chaufferait avant que le disjoncteur coupe.` };
      },
    ],
    5: [
      (r) => {
        const L = pick(r, [10, 20, 30, 40]), I = pick(r, [8, 10, 16]), S = pick(r, [1.5, 2.5]);
        const dU = (2 * 0.0225 * L * I) / S;
        return numQ(5, `Câble cuivre ${num(S)} mm², ${L} m entre le tableau et l'appareil, ${I} A. Chute de tension ? (ρ = 0,0225)`, dU, "V", [dU / 2, (0.0225 * L * I * S), dU * 10], `ΔU = 2 × ρ × L × I / S = 2 × 0,0225 × ${L} × ${I} / ${num(S)} = ${num(dU)} V, soit ${num((dU / 230) * 100)} % de 230 V. Le 2 compte l'aller et le retour.`);
      },
    ],
    6: [
      (r) => {
        const RA = pick(r, [20, 40, 50, 100]), Id = pick(r, [1, 2, 5]);
        return numQ(6, `RA = ${RA} Ω et courant de défaut ${Id} A. Tension de contact ?`, RA * Id, "V", [RA / Id, RA + Id], `Uc = RA × Id = ${RA} × ${Id} = ${RA * Id} V.`);
      },
      (r) => {
        const In = pick(r, [0.03, 0.3, 0.5]);
        const RA = 50 / In;
        return numQ(6, `Valeur maximale de RA avec un différentiel de ${si(In, "A")} (UL = 50 V) ?`, RA, "Ω", [50 * In, 230 / In], `RA ≤ UL / IΔn = 50 / ${num(In)} = ${num(RA)} Ω.`);
      },
    ],
  },
};
