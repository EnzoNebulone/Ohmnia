import { describe, expect, it } from "vitest";
import { canPlace, danglingEnds, junctions, sheetOf, simulate, thirdPoint, type Pt, type SKind, type SPart } from "./schema";
import { ALL_CONCEPTIONS as CONCEPTIONS, DIFFICULTES, gradeConception, type ConceptionMission, type Variant } from "./conceptions";
import { E12 } from "./e12";
import { LEDS, type LedColor } from "./leds";

type P = Omit<SPart, "id">;
const wire = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
const G: P[] = [{ kind: "pile", a: [0, 2], b: [0, 6] }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])];

/** Un élément d'une chaîne : composant posé sur deux carreaux. */
type El = { kind: SKind; ohms?: number; color?: LedColor; closed?: boolean };
const place = (e: El, a: Pt, b: Pt): P => ({ ...e, a, b, ...(e.kind === "inter" ? { closed: false } : {}) });

/** Une seule boucle : les éléments à la suite sur le haut, retour par le bas. */
function loop(els: El[]): P[] {
  const out = [...G];
  els.forEach((e, i) => out.push(place(e, [2 * i, 0], [2 * i + 2, 0])));
  const x = 2 * els.length;
  out.push(wire([x, 0], [x, 8]), wire([0, 8], [x, 8]));
  return out;
}

/** Des éléments en tête sur le haut, puis des branches verticales en parallèle. */
function branches(top: El[], cols: El[][]): P[] {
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
function vcol(x: number, y0: number, els: El[], from: Pt = [x, y0]): P[] {
  const out: P[] = [];
  let y = y0;
  els.forEach((e, j) => { out.push(place(e, j === 0 ? from : [x, y], [x, y + 2])); y += 2; });
  if (y < 8) out.push(wire([x, y], [x, 8]));
  return out;
}

const mid = (v: Variant) => (v.min + v.max) / 2;
/** Les résistances qui donnent un courant proche de `ma` sous `u` volts : une seule, ou deux si elle chaufferait. */
function rs(u: number, ma: number): El[] {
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
const led = (color: LedColor): El => ({ kind: "led", color });
const S: El = { kind: "inter" };
const lampe: El = { kind: "lampe" }, moteur: El = { kind: "moteur" };
const amp: El = { kind: "amperemetre" };
/** Résistance(s) et LED pour une branche sous v volts. */
const ledR = (v: Variant, color: LedColor, n = 1, ma = mid(v)) => [...rs(v.volts - n * LEDS[color].forwardVolts, ma), ...Array.from({ length: n }, () => led(color))];

/** Un pont diviseur E12 qui donne la tension visée sans dépasser le courant. */
function pont(v: Variant): [number, number] {
  for (const r1 of E12) for (const r2 of E12) {
    const vs = (v.volts * r2) / (r1 + r2), i = (v.volts / (r1 + r2)) * 1000;
    if (Math.abs(vs - v.target!) <= 0.03 * v.target! && i <= v.total! * 0.9) return [r1, r2];
  }
  throw new Error(`pas de pont pour ${v.volts} V → ${v.target} V`);
}
const R = (ohms: number): El => ({ kind: "resistance", ohms });

/** Les inverseurs : commun à gauche, sortie 1 à droite, sortie 2 juste en dessous. */
const K = (a: Pt, b: Pt): P => ({ kind: "inverseur", a, b, pos: 0 });

/** Une solution de référence pour chaque mission, pour chacune de ses variantes. */
const SOLUTIONS: Record<string, (v: Variant) => P[]> = {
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
function vaEtVient(): P[] {
  const k1 = K([2, 0], [4, 0]), k2 = K([8, 1], [6, 1]);
  expect(thirdPoint(k1)).toEqual([4, 1]);
  expect(thirdPoint(k2)).toEqual([6, 0]);
  return [...G, wire([0, 0], [2, 0]), k1, k2, wire([4, 0], [6, 0]), wire([4, 1], [6, 1]), wire([8, 1], [8, 2]), place(lampe, [8, 2], [8, 4]), wire([8, 4], [8, 8]), wire([0, 8], [8, 8])];
}

/** Les 24 missions de la v2.4 (sans chapitre) ; les suivantes ont leur propre fichier de tests. */
const BASE = CONCEPTIONS.filter((m) => !m.chapitre);
const grade = (m: ConceptionMission, parts: P[], v: Variant, n = 1) => gradeConception(m, sheetOf(parts), v, n);
const fails = (m: ConceptionMission, parts: P[], v: Variant) => grade(m, parts, v).checks.filter((c) => !c.ok).map((c) => c.text);

describe("feuille de schéma", () => {
  it("pose les composants à l'horizontale ou à la verticale, avec la place du symbole", () => {
    expect(canPlace("resistance", [0, 0], [2, 0])).toBeNull();
    expect(canPlace("resistance", [0, 0], [1, 0])).not.toBeNull();
    expect(canPlace("fil", [0, 0], [1, 1])).not.toBeNull();
    expect(canPlace("fil", [0, 0], [0, 1])).toBeNull();
    expect(canPlace("inverseur", [2, 8], [4, 8])).not.toBeNull();
  });
  it("un fil se branche en cours de route, une jonction s'affiche, une patte en l'air se voit", () => {
    const s = sheetOf([{ kind: "pile", a: [1, 2], b: [1, 5] }, wire([1, 2], [6, 2]), { kind: "resistance", a: [4, 2], b: [4, 5], ohms: 1000 }, wire([1, 5], [4, 5])]);
    expect(junctions(s).map(String)).toContain("4,2");
    expect(danglingEnds(s).map(String)).toContain("6,2");
    expect(simulate(s, 9).sourceMA).toBeCloseTo(9, 1);
  });
  it("une LED sans résistance grille, une pile en court-circuit se détecte", () => {
    expect(simulate(sheetOf(loop([led("rouge")])), 9).leds[0].burnt).toBe(true);
    expect(simulate(sheetOf(loop([])), 9).short).toBe(true);
  });
  it("une lampe éclaire sous sa tension, faiblement à moitié ; un moteur ralentit avec une résistance", () => {
    expect(simulate(sheetOf(loop([lampe])), 12).loads[0].on).toBe(true);
    expect(simulate(sheetOf(loop([lampe, lampe])), 12).loads.every((l) => !l.on)).toBe(true);
    expect(simulate(sheetOf(loop([R(100), moteur])), 12).loads[0].on).toBe(false);
  });
  it("un inverseur aiguille le courant vers l'une ou l'autre sortie", () => {
    const parts = SOLUTIONS["marche-arret"]({ volts: 12, min: 10, max: 18 });
    const s = sheetOf(parts);
    const k = s.parts.find((p) => p.kind === "inverseur")!.id;
    const p0 = simulate(s, 12, { pos: { [k]: 0 } }), p1 = simulate(s, 12, { pos: { [k]: 1 } });
    expect(p0.loads[0].on && !p0.leds[0].lit).toBe(true);
    expect(!p1.loads[0].on && p1.leds[0].lit).toBe(true);
  });
  it("le voltmètre lit en parallèle, l'ampèremètre en série", () => {
    const s = sheetOf(loop([R(1000), amp, led("rouge")]));
    const st = simulate(s, 9);
    expect(st.amps[s.parts.find((p) => p.kind === "amperemetre")!.id]).toBeCloseTo(st.leds[0].mA, 1);
  });
});

describe("missions de conception", () => {
  it("24 missions de base, ids uniques", () => {
    expect(BASE).toHaveLength(24);
    for (const d of Object.keys(DIFFICULTES)) expect(BASE.filter((m) => m.difficulty === d).length).toBeGreaterThanOrEqual(7);
    expect(new Set(CONCEPTIONS.map((m) => m.id)).size).toBe(CONCEPTIONS.length);
  });
  it.each(BASE.map((m) => [m.id, m] as const))("%s : la solution de référence a 3 étoiles pour chaque variante", (id, m) => {
    expect(SOLUTIONS[id], id).toBeDefined();
    for (const v of m.variants) expect(fails(m, SOLUTIONS[id](v), v), `${id} à ${v.volts} V`).toEqual([]);
  });
  it("une feuille vide ou une pile seule n'a aucune étoile", () => {
    for (const m of CONCEPTIONS) {
      expect(grade(m, [], m.variants[0]).stars).toBe(0);
      expect(grade(m, G, m.variants[0]).stars).toBe(0);
    }
  });
});

describe("un mauvais schéma échoue", () => {
  const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;
  const v0 = (id: string) => m(id).variants[0];
  it("lampe frontale sans interrupteur dans la boucle : elle ne s'éteint jamais", () => {
    expect(grade(m("sch-torche"), [...loop([lampe]), place(S, [0, 2], [2, 2])], v0("sch-torche")).stars).toBe(0);
  });
  it("voltmètre sur la pile au lieu de l'ampoule : refusé", () => {
    const sur = [...loop([S, lampe]), wire([0, 2], [2, 2]), { kind: "voltmetre", a: [2, 2], b: [2, 6] } as P, wire([2, 6], [0, 6])];
    expect(grade(m("sch-tension"), sur, v0("sch-tension")).stars).toBe(0);
  });
  it("deux mains en parallèle : un seul bouton suffit, c'est dangereux", () => {
    const v = v0("sch-deux-mains");
    expect(grade(m("sch-deux-mains"), branches([], [[S, ...ledR(v, "rouge")], [S, ...ledR(v, "rouge")]]), v).stars).toBe(0);
  });
  it("sonnette en série : il faudrait appuyer sur les deux boutons", () => {
    const v = v0("sch-sonnette");
    expect(grade(m("sch-sonnette"), loop([S, S, ...ledR(v, "jaune")]), v).stars).toBe(0);
  });
  it("deux voyants en série : ils ne sont pas indépendants", () => {
    const v = v0("sch-deux-voyants");
    expect(grade(m("sch-deux-voyants"), loop([R(330), led("rouge"), led("vert")]), v).stars).toBe(0);
  });
  it("deux lampes en série : elles éclairent à peine", () => {
    expect(grade(m("deux-lampes"), loop([S, lampe, lampe]), v0("deux-lampes")).stars).toBe(0);
  });
  it("ventilateur freiné par une résistance", () => {
    expect(grade(m("ventilo"), loop([S, R(100), moteur]), v0("ventilo")).stars).toBe(0);
  });
  it("ampèremètre en parallèle sur la LED", () => {
    const v = v0("mesure-courant");
    const [r, d] = ledR(v, "jaune");
    const parts = [...loop([r, d]), place(amp, [2, 0], [2, 2]), wire([2, 2], [4, 2]), wire([4, 2], [4, 0])];
    expect(grade(m("mesure-courant"), parts, v).stars).toBe(0);
  });
  it("guirlande en parallèle : elle consomme trop", () => {
    const v = v0("sch-guirlande");
    expect(grade(m("sch-guirlande"), branches([], [ledR(v, "rouge", 1, 10), ledR(v, "rouge", 1, 10), ledR(v, "rouge", 1, 10)]), v).stars).toBeLessThan(2);
  });
  it("led 24 V avec une seule résistance : elle chauffe, une étoile seulement", () => {
    const v = v0("led-24v");
    const u = v.volts - LEDS.blanc.forwardVolts;
    expect(grade(m("led-24v"), loop([R([...E12].sort((a, b) => Math.abs(u / a - mid(v) / 1000) - Math.abs(u / b - mid(v) / 1000))[0]), led("blanc")]), v).stars).toBe(1);
  });
  it("va-et-vient sans navettes croisées : une seule commande marche", () => {
    const k1 = K([2, 0], [4, 0]);
    const parts = [...G, wire([0, 0], [2, 0]), k1, place(S, [4, 0], [6, 0]), wire([6, 0], [8, 0]), place(lampe, [8, 0], [8, 2]), wire([8, 2], [8, 8]), wire([0, 8], [8, 8]), K([10, 4], [12, 4])];
    expect(grade(m("va-et-vient"), parts.filter((p) => p.kind !== "inter"), v0("va-et-vient")).stars).toBe(0);
  });
});
