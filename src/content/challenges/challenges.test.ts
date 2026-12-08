import { describe, expect, it } from "vitest";
import { CHALLENGES, challengeById, challengeMontage, challengeSchema, boardChecks } from ".";
import { boardRig, gradeChallenge, sheetRig, starsOf } from "@/engine/challenge";
import { checkConception, gradeConception } from "@/engine/conceptions";
import { dipHoles, railHasHole, type Board, type Part } from "@/engine/breadboard";
import { labels, sheetOf, type SPart } from "@/engine/schema";
import type { LedColor } from "@/engine/leds";

/**
 * Un petit atelier pour câbler une plaque en nommant les nœuds : « H12 » (colonne 12, rangées a à e),
 * « L12 » (rangées f à j), ou un rail (« T+ », « B- »…). Chaque patte prend un trou libre de son nœud.
 */
class Plaque {
  parts: Part[] = [];
  private used = new Set<string>();
  private n = 0;
  hole(strip: string): string {
    if (/^[TB][+-]$/.test(strip)) {
      for (let c = 1; c <= 40; c++) { const h = `${strip}:${c}`; if (railHasHole(c) && !this.used.has(h)) { this.used.add(h); return h; } }
    } else {
      const col = strip.slice(1), rows = strip[0] === "H" ? "abcde" : "jihgf";
      for (const r of rows) { const h = `${r}${col}`; if (!this.used.has(h)) { this.used.add(h); return h; } }
    }
    throw new Error(`Plus de trou libre dans ${strip}`);
  }
  add(p: Omit<Part, "id" | "a" | "b">, a: string, b: string) { this.parts.push({ ...p, id: `p${++this.n}`, a: this.hole(a), b: this.hole(b) } as Part); return this; }
  wire(a: string, b: string) { return this.add({ kind: "wire" }, a, b); }
  r(ohms: number, a: string, b: string) { return this.add({ kind: "resistor", ohms }, a, b); }
  led(color: LedColor, a: string, b: string) { return this.add({ kind: "led", color }, a, b); }
  /** Relais à la colonne c : bobine H c / L c, contact COM H c+3, NO L c+3. */
  relay(c: number, rating: number) {
    const p: Part = { id: `p${++this.n}`, kind: "relay", a: `e${c}`, b: `f${c}`, rating };
    for (const h of dipHoles(p)) this.used.add(h);
    this.parts.push(p);
    return this;
  }
  board(): Board { return { parts: this.parts, power: true, volts: 9, supply: true }; }
}

/** Alimentation commune : fusible du T+ vers la colonne 1, puis rail B+ protégé ; B− relié à T−. */
const alim = () => new Plaque().add({ kind: "resistor", role: "fusible", rating: 0.5 }, "T+", "H1").wire("H1", "B+").wire("T-", "B-");

const solutions: Record<string, () => Board> = {
  guirlande: () => {
    const p = alim();
    const pairs: LedColor[] = ["rouge", "rouge", "jaune", "jaune", "vert", "vert"];
    pairs.forEach((c, i) => {
      const col = 3 + i * 3;
      p.r(560, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).led(c, `L${col + 1}`, `L${col + 2}`).wire(`L${col + 2}`, "B-");
    });
    return p.r(820, "B+", "L25").led("blanc", "L25", "L26").wire("L26", "B-").board();
  },
  "local-radio": () => {
    // Relais 9 V en série avec une CTN 100 Ω ; son contact met à la masse le retour du gyrophare et du buzzer (H23),
    // et une diode tire le voyant vert à 0,7 V quand ce retour passe à la masse.
    const p = alim().relay(20, 9)
      .add({ kind: "resistor", role: "ctn", ohms: 100 }, "B+", "H20").wire("L20", "B-")
      .add({ kind: "diode" }, "L20", "H20")
      .wire("H23", "B-")
      .r(560, "B+", "L3").led("jaune", "L3", "B-")
      .r(560, "B+", "L5").led("vert", "L5", "B-").add({ kind: "diode" }, "L5", "L23")
      .wire("L23", "L26").wire("L26", "L27");
    [8, 11, 14].forEach((c) => p.r(560, "B+", `L${c}`).led("rouge", `L${c}`, c === 14 ? "L27" : "L26"));
    return p.add({ kind: "resistor", role: "buzzer" }, "B+", "L27").board();
  },
  voilier: () => {
    const p = alim().relay(20, 5)
      .add({ kind: "diode", zener: 4.7 }, "H20", "B+").wire("L20", "B-").add({ kind: "diode" }, "L20", "H20")
      .r(560, "B+", "H23").led("rouge", "H23", "B-").wire("L23", "B-")
      .r(150, "B+", "L3").add({ kind: "diode", zener: 6.2 }, "L4", "L3").led("vert", "L4", "B-");
    [6, 8, 10, 12].forEach((c) => p.r(820, "B+", `L${c}`).led("blanc", `L${c}`, "B-"));
    return p.board();
  },
  couveuse: () => couveuse(false),
};

function couveuse(single: boolean) {
    const p = alim().relay(20, 5)
      .add({ kind: "resistor", role: "ctn", ohms: 100 }, "B+", "H17").r(33, "H17", "H20").wire("L20", "B-")
      .add({ kind: "diode" }, "L20", "H20")
      .wire("H23", "B-")
      .r(560, "B+", "L3").led("jaune", "L3", "B-")
      // Le point N (L6) alimente le chauffage par deux 150 Ω en série ; une diode le tire vers le retour commun L23.
      .add({ kind: "diode" }, "L6", "L23");
    if (single) p.r(270, "B+", "L6"); else p.r(150, "B+", "L5").r(150, "L5", "L6");
    [8, 10, 12].forEach((c) => p.r(22, "L6", `L${c}`).led("rouge", `L${c}`, "B-"));
    return p.r(560, "B+", "L14").led("vert", "L14", "L23").add({ kind: "resistor", role: "buzzer" }, "B+", "L23").board();
}

describe("challenges du niveau 1", () => {
  it("quatre challenges, tous de niveau 1, chacun avec un corrigé", () => {
    expect(CHALLENGES.length).toBeGreaterThanOrEqual(4);
    for (const c of CHALLENGES) {
      expect(c.level).toBe(1);
      expect(solutions[c.id], c.id).toBeDefined();
      expect(c.specs.length).toBeGreaterThan(2);
    }
  });

  for (const c of CHALLENGES) {
    it(`${c.title} : le corrigé sur l'établi remplit tout le cahier des charges`, () => {
      const checks = gradeChallenge(c, boardRig(solutions[c.id]()));
      expect(checks.filter((x) => !x.ok).map((x) => x.text)).toEqual([]);
      expect(starsOf(checks)).toBe(2);
      expect(boardChecks(c, solutions[c.id]()).every((x) => x.ok)).toBe(true);
      expect(challengeMontage(c).checks({ board: solutions[c.id](), sim: { volts: {}, parts: {}, sourceCurrent: 0, short: false }, log: [] }).every((x) => x.ok)).toBe(true);
    });
  }

  it("une plaque vide ne valide rien", () => {
    for (const c of CHALLENGES) expect(boardChecks(c, { parts: [], power: false, volts: 9, supply: true })[0].ok).toBe(false);
  });

  it("le fusible doit tout protéger", () => {
    const c = challengeById("guirlande")!;
    const b = solutions.guirlande();
    // La LED blanche branchée directement sur T+ : elle échappe au fusible.
    const bypass = b.parts.map((x) => (x.kind === "resistor" && x.ohms === 820 ? { ...x, a: "T+:39" } : x));
    const checks = gradeChallenge(c, boardRig({ ...b, parts: bypass }));
    expect(checks.find((x) => x.text.includes("fusible"))?.ok).toBe(false);
  });

  it("douze LED chacune sur sa résistance dépassent le budget de courant de la guirlande", () => {
    const c = challengeById("guirlande")!;
    const p = alim();
    const colors: LedColor[] = ["rouge", "rouge", "rouge", "rouge", "jaune", "jaune", "jaune", "jaune", "vert", "vert", "vert", "vert", "blanc"];
    colors.forEach((col, i) => p.r(col === "blanc" ? 820 : 1000, "B+", `L${2 + i * 2}`).led(col, `L${2 + i * 2}`, "B-"));
    const checks = gradeChallenge(c, boardRig(p.board()));
    const budget = checks.find((x) => x.text.includes("pile fournit"));
    expect(budget?.ok).toBe(false);
  });

  it("couveuse : un relais 9 V colle déjà à 25 °C avec la pile neuve", () => {
    const c = challengeById("couveuse")!;
    const b = solutions.couveuse();
    const nine = b.parts.map((x) => (x.kind === "relay" ? { ...x, rating: 9 } : x.ohms === 33 ? { ...x, ohms: 22 } : x));
    const checks = gradeChallenge(c, boardRig({ ...b, parts: nine }));
    expect(starsOf(checks)).toBe(0);
  });

  it("couveuse : une seule résistance d'alimentation du chauffage chauffe trop", () => {
    const c = challengeById("couveuse")!;
    const checks = gradeChallenge(c, boardRig(couveuse(true)));
    expect(checks.find((x) => x.text.includes("chauffe"))?.ok).toBe(false);
    expect(starsOf(checks)).toBe(1);
  });

  it("le relais sans diode de roue libre coûte la 2e étoile", () => {
    const c = challengeById("local-radio")!;
    const b = solutions["local-radio"]();
    const bare = b.parts.filter((x) => !(x.kind === "diode" && x.a.endsWith("20")));
    const checks = gradeChallenge(c, boardRig({ ...b, parts: bare }));
    expect(checks.find((x) => x.text.includes("roue libre"))?.ok).toBe(false);
    expect(starsOf(checks)).toBe(1);
  });

  it("l'inventaire est exigé : une LED rouge de trop au gyrophare", () => {
    const c = challengeById("local-radio")!;
    const b = solutions["local-radio"]();
    const p: Part[] = [...b.parts, { id: "x1", kind: "led", color: "rouge", a: "a30", b: "a31" }];
    expect(gradeChallenge(c, boardRig({ ...b, parts: p }))[0].ok).toBe(false);
  });
});

describe("challenges sur l'éditeur de schéma", () => {
  /** Chaque nœud a sa colonne de fil verticale ; chaque composant relie deux colonnes sur sa propre ligne. */
  const sheet = (rows: [Omit<SPart, "id" | "a" | "b">, string, string][]) => {
    const nets = [...new Set(rows.flatMap(([, a, b]) => [a, b]))];
    const x = (n: string) => 2 + nets.indexOf(n) * 3;
    const parts: Omit<SPart, "id">[] = nets.map((n) => ({ kind: "fil", a: [x(n), 0], b: [x(n), rows.length + 2] }));
    rows.forEach(([p, a, b], i) => parts.push({ ...p, a: [x(a), i + 1], b: [x(b), i + 1] } as Omit<SPart, "id">));
    return sheetOf(parts);
  };

  it("la guirlande dessinée en paires de LED obtient 3 étoiles du premier coup", () => {
    const c = challengeById("guirlande")!;
    const rows: [Omit<SPart, "id" | "a" | "b">, string, string][] = [[{ kind: "pile" }, "P", "0"], [{ kind: "fusible", rating: 0.5 }, "P", "V"]];
    (["rouge", "rouge", "jaune", "jaune", "vert", "vert"] as LedColor[]).forEach((col, i) => {
      rows.push([{ kind: "resistance", ohms: 560 }, "V", `a${i}`], [{ kind: "led", color: col }, `a${i}`, `b${i}`], [{ kind: "led", color: col }, `b${i}`, "0"]);
    });
    rows.push([{ kind: "resistance", ohms: 820 }, "V", "w"], [{ kind: "led", color: "blanc" }, "w", "0"]);
    const sh = sheet(rows);
    const m = challengeSchema(c);
    const checks = checkConception(m, sh, m.variants[0]);
    expect(checks.filter((x) => !x.ok).map((x) => x.text)).toEqual([]);
    expect(gradeConception(m, sh, m.variants[0], 1).stars).toBe(3);
    expect(starsOf(gradeChallenge(c, sheetRig(sh, 9, labels(sh))))).toBe(2);
  });

  it("une feuille vide annonce les pièces manquantes", () => {
    const m = challengeSchema(challengeById("local-radio")!);
    const checks = checkConception(m, sheetOf([{ kind: "pile", a: [0, 0], b: [0, 2] }]), m.variants[0]);
    expect(checks.some((x) => !x.ok && x.text.includes("LED rouges"))).toBe(true);
  });

  it("la grande feuille et la palette complète du niveau 1", () => {
    const m = challengeSchema(CHALLENGES[0]);
    expect(m.grid!.cols * m.grid!.rows).toBeGreaterThan(15 * 9 * 2);
    expect(m.palette.npn ?? 0).toBe(0);
    expect(m.palette.aop ?? 0).toBe(0);
    expect(m.palette.relais).toBeGreaterThan(0);
  });
});
