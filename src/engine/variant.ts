/**
 * Variantes de missions : rejouer une mission avec d'autres valeurs,
 * pour que la troisième étoile se gagne par le calcul et pas par la mémoire.
 */
import { E12 } from "./e12";
import { gradeMission, type Mission } from "./mission";
import type { CircuitMission } from "./circuitDim";
import { minimalSection } from "./circuitDim";

const pick = <T,>(rnd: () => number, xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)];

/** La mission a-t-elle au moins une résistance E12 qui donne deux étoiles ? */
export function solvable(m: Mission): boolean {
  return E12.some((ohms) => gradeMission(m, { ohms, reversed: false, tryNumber: 2 }).stars >= 2);
}

/**
 * Même client et même montage, mais une autre plage de courant demandée :
 * il faut refaire le calcul. La tension et la LED restent celles de l'histoire.
 */
export function ledVariant(m: Mission, rnd: () => number = Math.random): Mission {
  const windows = [[5, 8], [6, 10], [8, 12], [10, 14], [12, 16], [14, 18], [15, 20], [18, 22], [20, 25]] as const;
  for (let k = 0; k < 60; k++) {
    const [minMilliamps, maxMilliamps] = pick(rnd, windows);
    if (minMilliamps === m.target.minMilliamps && maxMilliamps === m.target.maxMilliamps) continue;
    const v: Mission = { ...m, target: { minMilliamps, maxMilliamps } };
    if (solvable(v)) return v;
  }
  return m;
}

/** Même circuit, mais une autre longueur de câble : la chute de tension change, la section aussi parfois. */
export function circuitVariant(m: CircuitMission, rnd: () => number = Math.random): CircuitMission {
  for (let k = 0; k < 30; k++) {
    const length = Math.round(m.length * pick(rnd, [0.5, 0.7, 1.3, 1.6, 2]));
    if (length === m.length || length < 4) continue;
    const v = { ...m, length, brief: m.brief.replace(`${m.length} m`, `${length} m`) };
    if (minimalSection(v) !== null) return v;
  }
  return m;
}
