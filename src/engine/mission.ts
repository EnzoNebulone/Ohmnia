/**
 * Format des missions et correction.
 * Une mission est un fichier JSON : contexte client, montage imposé,
 * ce que l'apprenant choisit, et les critères de réussite.
 */
import { readBench, type BenchConfig, type BenchReading } from "./bench";
import type { LedColor } from "./leds";
import { formatOhms } from "./e12";

export interface Mission {
  id: string;
  level: number;
  title: string;
  client: string;
  brief: string;
  setup: { volts: number; ledColor: LedColor; ledCount: 1 | 2 | 3 };
  /** Plage de courant visée, en milliampères. */
  target: { minMilliamps: number; maxMilliamps: number };
  /** Puissance nominale des résistances disponibles, en watts. */
  resistorWatts: number;
  xpPerStar: number;
}

export interface Attempt {
  ohms: number | null;
  reversed: boolean;
  /** Numéro de cet essai, à partir de 1. */
  tryNumber: number;
}

export interface Grade {
  stars: 0 | 1 | 2 | 3;
  message: string;
  reading: BenchReading;
}

const mA = (a: number) => `${(a * 1000).toLocaleString("fr-FR", { maximumFractionDigits: a < 0.01 ? 2 : 1 })} mA`;
const mW = (w: number) => `${Math.round(w * 1000)} mW`;

export function missionBench(m: Mission, a: Pick<Attempt, "ohms" | "reversed">, closed = true): BenchConfig {
  return { ...m.setup, ohms: a.ohms, reversed: a.reversed, closed };
}

/**
 * ★ la LED s'allume sans griller
 * ★★ courant dans la plage et résistance non surchargée
 * ★★★ la même chose dès le premier essai
 */
export function gradeMission(m: Mission, a: Attempt): Grade {
  const reading = readBench(missionBench(m, a));
  const { current, burnt, resistorPower } = reading;
  const maxW = m.resistorWatts;
  if (a.reversed) {
    return { stars: 0, reading, message: "La LED est montée à l'envers : la jonction bloque, rien ne s'allume. Retourne-la." };
  }
  if (burnt) {
    return { stars: 0, reading, message: `${mA(current)} traversent la LED : elle grille. Il fallait une résistance plus forte.` };
  }
  if (!reading.lit) {
    return { stars: 0, reading, message: `Seulement ${mA(current)} : la LED reste éteinte. Résistance trop forte.` };
  }
  const inRange = current * 1000 >= m.target.minMilliamps && current * 1000 <= m.target.maxMilliamps;
  const powerOk = resistorPower <= maxW;
  if (!powerOk) {
    return { stars: 1, reading, message: `La LED s'allume, mais la résistance dissipe ${mW(resistorPower)} pour ${mW(maxW)} maximum.` };
  }
  if (!inRange) {
    return {
      stars: 1,
      reading,
      message: `La LED s'allume à ${mA(current)}, hors de la plage ${m.target.minMilliamps} à ${m.target.maxMilliamps} mA demandée.`,
    };
  }
  const r = a.ohms === null ? "sans résistance" : `avec ${formatOhms(a.ohms)}`;
  return {
    stars: a.tryNumber === 1 ? 3 : 2,
    reading,
    message: `${mA(current)} ${r}, ${mW(resistorPower)} dissipés dans la résistance. Client satisfait.`,
  };
}

/** Vérifie qu'un objet lu depuis un fichier JSON est une mission valide. */
export function parseMission(data: unknown): Mission {
  const m = data as Mission;
  const fail = (why: string) => {
    throw new Error(`Mission invalide (${(m as { id?: string })?.id ?? "?"}) : ${why}`);
  };
  if (!m || typeof m !== "object") fail("objet attendu");
  if (typeof m.id !== "string" || !m.id) fail("id manquant");
  if (typeof m.title !== "string") fail("title manquant");
  if (![1, 2, 3].includes(m.setup?.ledCount)) fail("setup.ledCount doit valoir 1, 2 ou 3");
  if (!(m.setup?.volts > 0)) fail("setup.volts doit être positif");
  if (!(m.target?.minMilliamps < m.target?.maxMilliamps)) fail("plage de courant incohérente");
  if (!(m.resistorWatts > 0)) fail("resistorWatts doit être positif");
  return m;
}
