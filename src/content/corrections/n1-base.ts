/**
 * Corrections de référence des missions de schéma (n1-base) : une feuille juste par mission et par variante.
 * Les tests s'en servent pour vérifier chaque mission ; la page Missions en dessine la vignette.
 */
import { canPlace, danglingEnds, junctions, sheetOf, simulate, thirdPoint, type Pt, type SKind, type SPart } from "@/engine/schema";
import { ALL_CONCEPTIONS as CONCEPTIONS, DIFFICULTES, gradeConception, type ConceptionMission, type Variant } from "@/engine/conceptions";
import { E12 } from "@/engine/e12";
import { LEDS, type LedColor } from "@/engine/leds";

export type P = Omit<SPart, "id">;
export const wire = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
export const G: P[] = [{ kind: "pile", a: [0, 2], b: [0, 6] }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])];

/** Un élément d'une chaîne : composant posé sur deux carreaux. */
export type El = { kind: SKind; ohms?: number; color?: LedColor; closed?: boolean };
export const place = (e: El, a: Pt, b: Pt): P => ({ ...e, a, b, ...(e.kind === "inter" ? { closed: false } : {}) });

/** Une seule boucle : les éléments à la suite sur le haut, retour par le bas. */
export function loop(els: El[]): P[] {
  const out = [...G];
  els.forEach((e, i) => out.push(place(e, [2 * i, 0], [2 * i + 2, 0])));
  const x = 2 * els.length;
  out.push(wire([x, 0], [x, 8]), wire([0, 8], [x, 8]));
  return out;
}

/** Des éléments en tête sur le haut, puis des branches verticales en parallèle. */
export function branches(top: El[], cols: El[][]): P[] {
  const out = [...G];
  top.forEach((e, i) => out.push(place(e, [2 * i, 0], [2 * i + 2, 0])));
  const xs = 2 * top.length, xe = xs + 2 * cols.length;
  out.push(wire([xs, 0], [xe, 0]), wire([0, 8], [xe, 8]));
  cols.forEach((col, i) => {
    const x = xs + 2 * (i + 1);
    col.forEach((e, j) => out.push(place(e, [x, 2 * j], [x, 2 * j + 2])));
    out.push(wire([x, 2 * col.length], [x, 8]));
  });
  return out;
}

/** Des éléments à la verticale depuis (x, y0), puis un fil jusqu'au rail du bas. */
export function vcol(x: number, y0: number, els: El[], from: Pt = [x, y0]): P[] {
  const out: P[] = [];
  let y = y0;
  els.forEach((e, j) => { out.push(place(e, j === 0 ? from : [x, y], [x, y + 2])); y += 2; });
  if (y < 8) out.push(wire([x, y], [x, 8]));
  return out;
}

export const mid = (v: Variant) => (v.min + v.max) / 2;
/** Les résistances qui donnent un courant proche de `ma` sous `u` volts : une seule, ou deux si elle chaufferait. */
export function rs(u: number, ma: number): El[] {
  const i = ma / 1000;
  const one = [...E12].sort((a, b) => Math.abs(u / a - i) - Math.abs(u / b - i))[0];
  if ((u / one) ** 2 * one <= 0.2) return [{ kind: "resistance", ohms: one }];
  let best = [one, one], d = Infinity;
  for (const a of E12) for (const b of E12) {
    const r = a + b, di = Math.abs(u / r - i);
    if (di < d && (u / r) ** 2 * Math.max(a, b) <= 0.2) { d = di; best = [a, b]; }
  }
  return best.map((ohms) => ({ kind: "resistance" as SKind, ohms }));
}
export const led = (color: LedColor): El => ({ kind: "led", color });
export const S: El = { kind: "inter" };
export const lampe: El = { kind: "lampe" }, moteur: El = { kind: "moteur" };
export const amp: El = { kind: "amperemetre" };
/** Résistance(s) et LED pour une branche sous v volts. */
export const ledR = (v: Variant, color: LedColor, n = 1, ma = mid(v)) => [...rs(v.volts - n * LEDS[color].forwardVolts, ma), ...Array.from({ length: n }, () => led(color))];

/** Un pont diviseur E12 qui donne la tension visée sans dépasser le courant. */
export function pont(v: Variant): [number, number] {
  for (const r1 of E12) for (const r2 of E12) {
    const vs = (v.volts * r2) / (r1 + r2), i = (v.volts / (r1 + r2)) * 1000;
    if (Math.abs(vs - v.target!) <= 0.03 * v.target! && i <= v.total! * 0.9) return [r1, r2];
  }
  throw new Error(`pas de pont pour ${v.volts} V → ${v.target} V`);
}
export const R = (ohms: number): El => ({ kind: "resistance", ohms });

/** Les inverseurs : commun à gauche, sortie 1 à droite, sortie 2 juste en dessous. */
export const K = (a: Pt, b: Pt): P => ({ kind: "inverseur", a, b, pos: 0 });

/** Une solution de référence pour chaque mission, pour chacune de ses variantes. */
export const SOLUTIONS: Record<string, (v: Variant) => P[]> = {
  veilleuse: (v) => loop(ledR(v, "rouge")),
  temoin: (v) => loop(ledR(v, "vert")),
  usb: (v) => branches([], [ledR(v, "bleu"), ledR(v, "blanc")]),
  "sch-torche": () => loop([S, lampe]),
  "sch-tension": () => [...loop([S, lampe]), wire([2, 0], [2, 2]), { kind: "voltmetre", a: [2, 2], b: [4, 2] }, wire([4, 2], [4, 0])],
  "sch-deux-boucles": () => branches([amp], [[S, lampe], [S, lampe]]),
  "sch-courant-voulu": (v) => loop([R(v.volts === 9 ? 4700 : v.volts === 12 ? 2200 : 10000), amp]),
  "sch-valeur-introuvable": (v) => loop(v.volts === 9 ? [R(3900), R(560), amp] : v.volts === 12 ? [R(2200), R(220), amp] : [R(6800), R(680), amp]),
  cabane: () => loop([S, lampe]),
  ventilo: () => loop([S, moteur]),
  "mesure-courant": (v) => { const [r, d] = ledR(v, "jaune"); return loop([r, amp, d]); },
  "deux-lampes": () => branches([S], [[lampe], [lampe]]),
  escalier: (v) => loop(ledR(v, "blanc", 3)),
  "sch-deux-mains": (v) => loop([S, S, ...ledR(v, "rouge")]),
  "sch-sonnette": (v) => {
    const [r, d] = ledR(v, "jaune");
    return [...G, place(S, [0, 0], [2, 0]), place(S, [0, 2], [2, 2]), wire([2, 0], [2, 2]), wire([2, 0], [4, 0]), place(r, [4, 0], [4, 2]), place(d, [4, 2], [4, 4]), wire([4, 4], [4, 8]), wire([0, 8], [4, 8])];
  },
  "sch-deux-voyants": (v) => branches([], [ledR(v, "rouge"), ledR(v, "vert")]),
  "deux-commandes": (v) => branches([], [[S, ...ledR(v, "rouge")], [S, ...ledR(v, "vert")]]),
  "sch-reference": (v) => {
    const [r1, r2] = pont(v);
    return [...branches([], [[R(r1), R(r2)]]), wire([2, 2], [4, 2]), { kind: "voltmetre", a: [4, 2], b: [4, 4] }, wire([4, 4], [4, 8]), wire([2, 8], [4, 8])];
  },
  "moteur-temoin": (v) => branches([S], [[moteur], ledR(v, "vert")]),
  "marche-arret": (v) => {
    const k = K([2, 0], [4, 0]);
    return [...G, wire([0, 0], [2, 0]), k, wire([4, 0], [6, 0]), place(lampe, [6, 0], [6, 2]), wire([6, 2], [6, 8]),
      ...vcol(4, 1, ledR(v, "rouge")), wire([0, 8], [6, 8])];
  },
  "va-et-vient": () => vaEtVient(),
  "sch-guirlande": (v) => loop(ledR(v, "rouge", 3, (8.5 + v.total!) / 2)),
  "feu-bicolore": (v) => {
    const k = K([2, 0], [4, 0]);
    return [...G, place(S, [0, 0], [2, 0]), k, wire([4, 0], [6, 0]), ...vcol(6, 0, ledR(v, "rouge")),
      ...vcol(4, 1, ledR(v, "vert")), wire([0, 8], [6, 8])];
  },
  "presse-pret": (v) => [...loop([S, S, ...ledR(v, "rouge")]), wire([0, 2], [1, 2]), ...vcol(1, 2, ledR(v, "vert"))],
  "pont-mesure": (v) => {
    const [r1, r2] = pont(v);
    return [...branches([amp], [[R(r1), R(r2)]]), wire([4, 2], [6, 2]), { kind: "voltmetre", a: [6, 2], b: [6, 4] }, wire([6, 4], [6, 8]), wire([4, 8], [6, 8])];
  },
  "trois-postes": (v) => branches([], (["rouge", "jaune", "vert"] as LedColor[]).map((c) => [S, ...ledR(v, c)])),
  "led-24v": (v) => loop(ledR(v, "blanc")),
  "couloir-temoin": (v) => {
    return [...vaEtVient(), ...vcol(1, 0, ledR(v, "vert"))];
  },
};

/** Commun de K1 au +, navettes vers K2, commun de K2 vers la lampe. */
export function vaEtVient(): P[] {
  const k1 = K([2, 0], [4, 0]), k2 = K([8, 1], [6, 1]);
  return [...G, wire([0, 0], [2, 0]), k1, k2, wire([4, 0], [6, 0]), wire([4, 1], [6, 1]), wire([8, 1], [8, 2]), place(lampe, [8, 2], [8, 4]), wire([8, 4], [8, 8]), wire([0, 8], [8, 8])];
}
