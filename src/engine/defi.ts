/** Générateur de questions pour le défi « Calcul éclair ». */
import { LEDS, type LedColor } from "./leds";
import { formatOhms } from "./e12";

export interface DefiQuestion {
  text: string;
  unit: "mA" | "Ω" | "V" | "W";
  answer: number;
}

const fr = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

export function generateQuestion(rand: () => number = Math.random): DefiQuestion {
  const pick = <T,>(a: T[]): T => a[Math.floor(rand() * a.length)];
  switch (Math.floor(rand() * 5)) {
    case 0: {
      const u = pick([5, 9, 12, 24]);
      const r = pick([100, 220, 470, 1000, 2200]);
      return { text: `Une résistance de ${formatOhms(r)} est branchée sur ${u} V. Quel courant la traverse ?`, unit: "mA", answer: (u / r) * 1000 };
    }
    case 1: {
      const u = pick([5, 9, 12, 24]);
      const i = pick([5, 10, 20, 40, 50]);
      return { text: `Sous ${u} V, on mesure ${i} mA. Quelle est la résistance ?`, unit: "Ω", answer: u / (i / 1000) };
    }
    case 2: {
      const r = pick([10, 47, 100, 220]);
      const i = pick([10, 20, 50, 100]);
      return { text: `Un courant de ${i} mA traverse ${r} Ω. Quelle tension à ses bornes ?`, unit: "V", answer: (r * i) / 1000 };
    }
    case 3: {
      const u = pick([5, 9, 12]);
      const color = pick<LedColor>(["rouge", "vert", "bleu"]);
      const led = LEDS[color];
      const i = pick([10, 15, 20]);
      return {
        text: `Alimentation ${u} V, LED ${led.name.toLowerCase()} (Uf ${fr(led.forwardVolts)} V), ${i} mA visés. Quelle résistance de limitation ?`,
        unit: "Ω",
        answer: (u - led.forwardVolts) / (i / 1000),
      };
    }
    default: {
      const u = pick([5, 12, 24]);
      const i = pick([100, 250, 500, 2000]);
      return { text: `Un appareil consomme ${i} mA sous ${u} V. Quelle puissance ?`, unit: "W", answer: (u * i) / 1000 };
    }
  }
}

/** Accepte la virgule ; tolérance de 3 %. */
export function checkAnswer(q: DefiQuestion, input: string): boolean | null {
  const v = parseFloat(input.replace(",", ".").trim());
  if (Number.isNaN(v)) return null;
  return Math.abs(v - q.answer) <= Math.max(0.03 * Math.abs(q.answer), 0.01);
}
