/** Générateur de questions pour les défis de calcul. */
import { LEDS, type LedColor } from "./leds";
import { BAND_COLORS, E12, colorBands, formatOhms } from "./e12";

export type DefiKind = "courant" | "resistance" | "tension" | "led" | "puissance" | "couleurs" | "serie" | "parallele" | "diviseur" | "autonomie" | "rc";

export interface DefiQuestion {
  text: string;
  unit: "mA" | "Ω" | "V" | "W" | "h" | "ms";
  answer: number;
  /** Anneaux à afficher pour les questions de code couleur. */
  bands?: string[];
}

export interface DefiDef {
  id: string;
  title: string;
  pitch: string;
  /** Questions tirées dans ces familles. */
  kinds: DefiKind[];
  /** « chrono » : 60 s pour un maximum de réponses. « serie » : 10 questions sans chrono. */
  mode: "chrono" | "serie";
}

export const DEFIS: DefiDef[] = [
  { id: "eclair", title: "Calcul éclair", pitch: "Tout le niveau 1 mélangé, 60 secondes chrono. C'est le défi qui compte pour la certification.", kinds: ["courant", "resistance", "tension", "led", "puissance"], mode: "chrono" },
  { id: "courant", title: "Trouver le courant", pitch: "I = U / R, dix fois de suite, sans chrono.", kinds: ["courant"], mode: "serie" },
  { id: "resistance", title: "Trouver la résistance", pitch: "R = U / I, avec des courants en milliampères.", kinds: ["resistance"], mode: "serie" },
  { id: "tension", title: "Trouver la tension", pitch: "U = R × I aux bornes d'une résistance.", kinds: ["tension"], mode: "serie" },
  { id: "led", title: "Résistance de LED", pitch: "R = (U − Uf) / I pour protéger une LED.", kinds: ["led"], mode: "serie" },
  { id: "puissance", title: "Puissance", pitch: "P = U × I : combien de watts consomme l'appareil ?", kinds: ["puissance"], mode: "serie" },
  { id: "assoc", title: "Série et parallèle", pitch: "Résistances équivalentes : on additionne, ou on fait produit sur somme.", kinds: ["serie", "parallele"], mode: "serie" },
  { id: "diviseur", title: "Pont diviseur", pitch: "Vs = Ve × R2 / (R1 + R2), sur des valeurs E12.", kinds: ["diviseur"], mode: "serie" },
  { id: "autonomie", title: "Autonomie", pitch: "Combien d'heures tient la pile ? Capacité en mAh divisée par le courant.", kinds: ["autonomie"], mode: "serie" },
  { id: "rc", title: "Constante de temps", pitch: "τ = R × C : attention aux microfarads.", kinds: ["rc"], mode: "serie" },
  { id: "expert", title: "Fondamentaux complets", pitch: "Tout le parcours mélangé, 60 secondes chrono. Pour viser plus haut que le Calcul éclair.", kinds: ["courant", "resistance", "tension", "led", "puissance", "serie", "parallele", "diviseur", "autonomie", "rc"], mode: "chrono" },
  { id: "couleurs", title: "Code couleur", pitch: "Lis les anneaux d'une résistance et donne sa valeur en ohms.", kinds: ["couleurs"], mode: "serie" },
];

export const SERIE_LENGTH = 10;
export const COLOR_NAMES = ["noir", "marron", "rouge", "orange", "jaune", "vert", "bleu", "violet", "gris", "blanc"];
export const colorName = (hex: string) => COLOR_NAMES[BAND_COLORS.indexOf(hex)] ?? "or";

const fr = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

function make(kind: DefiKind, rand: () => number): DefiQuestion {
  const pick = <T,>(a: T[]): T => a[Math.floor(rand() * a.length)];
  switch (kind) {
    case "courant": {
      const u = pick([5, 9, 12, 24]);
      const r = pick([100, 220, 470, 1000, 2200]);
      return { text: `Une résistance de ${formatOhms(r)} est branchée sur ${u} V. Quel courant la traverse ?`, unit: "mA", answer: (u / r) * 1000 };
    }
    case "resistance": {
      const u = pick([5, 9, 12, 24]);
      const i = pick([5, 10, 20, 40, 50]);
      return { text: `Sous ${u} V, on mesure ${i} mA. Quelle est la résistance ?`, unit: "Ω", answer: u / (i / 1000) };
    }
    case "tension": {
      const r = pick([10, 47, 100, 220]);
      const i = pick([10, 20, 50, 100]);
      return { text: `Un courant de ${i} mA traverse ${r} Ω. Quelle tension à ses bornes ?`, unit: "V", answer: (r * i) / 1000 };
    }
    case "led": {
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
    case "puissance": {
      const u = pick([5, 12, 24]);
      const i = pick([100, 250, 500, 2000]);
      return { text: `Un appareil consomme ${i} mA sous ${u} V. Quelle puissance ?`, unit: "W", answer: (u * i) / 1000 };
    }
    case "serie": {
      const a = pick([100, 220, 330, 470, 1000]);
      const b = pick([150, 220, 680, 1000, 2200]);
      return { text: `${formatOhms(a)} et ${formatOhms(b)} en série. Résistance équivalente ?`, unit: "Ω", answer: a + b };
    }
    case "parallele": {
      const [a, b] = pick([[100, 100], [220, 220], [1000, 1000], [300, 600], [1000, 4000], [2200, 2200], [600, 1200]]);
      return { text: `${formatOhms(a)} et ${formatOhms(b)} en parallèle. Résistance équivalente ?`, unit: "Ω", answer: (a * b) / (a + b) };
    }
    case "diviseur": {
      const ve = pick([5, 9, 12, 24]);
      const [r1, r2] = pick([[1000, 1000], [2200, 1000], [10000, 4700], [6800, 3300], [4700, 4700], [3300, 1000]]);
      return { text: `Pont diviseur sur ${ve} V : R1 = ${formatOhms(r1)} côté +, R2 = ${formatOhms(r2)} côté −. Tension au point milieu ?`, unit: "V", answer: (ve * r2) / (r1 + r2) };
    }
    case "autonomie": {
      const cap = pick([500, 1000, 2000, 2500, 3000]);
      const i = pick([10, 20, 50, 100, 250]);
      return { text: `Batterie de ${cap} mAh, montage qui consomme ${i} mA. Autonomie théorique ?`, unit: "h", answer: cap / i };
    }
    case "rc": {
      const r = pick([1000, 4700, 10000, 47000, 100000]);
      const c = pick([1, 10, 47, 100, 470]);
      return { text: `R = ${formatOhms(r)}, C = ${c} µF. Constante de temps τ en millisecondes ?`, unit: "ms", answer: (r * c) / 1000 };
    }
    case "couleurs": {
      const r = pick(E12.slice(0, -1));
      const bands = colorBands(r);
      return { text: `Anneaux : ${bands.map(colorName).join(", ")}. Quelle valeur ?`, unit: "Ω", answer: r, bands };
    }
  }
}

export function generateQuestion(rand: () => number = Math.random, kinds: DefiKind[] = DEFIS[0].kinds): DefiQuestion {
  return make(kinds[Math.floor(rand() * kinds.length)], rand);
}

/** Accepte la virgule, les espaces et le suffixe k (2,2k = 2 200) ; tolérance de 3 %. */
export function checkAnswer(q: DefiQuestion, input: string): boolean | null {
  const s = input.replace(/\s/g, "").replace(",", ".").toLowerCase();
  const k = s.endsWith("k");
  const v = parseFloat(k ? s.slice(0, -1) : s) * (k ? 1000 : 1);
  if (Number.isNaN(v)) return null;
  return Math.abs(v - q.answer) <= Math.max(0.03 * Math.abs(q.answer), 0.01);
}
