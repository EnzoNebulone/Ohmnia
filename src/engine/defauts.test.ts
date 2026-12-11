import { describe, expect, it } from "vitest";
import { chipTemp, measure, simulate, type Board, type Part } from "./breadboard";
import { LiveBench } from "./live";

/** Les défauts réels ajoutés en v4.113 : décalage et courant d'entrée des AOP, dépassement sur un câble, température de la puce. */
const board = (parts: Part[], extra: Partial<Board> = {}): Board => ({ parts, power: true, volts: 9, supply: true, ...extra });
const W = (id: string, a: string, b: string): Part => ({ id, kind: "wire", a, b });
const R = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", a, b, ohms });

describe("défauts des AOP et échauffement (v4.113)", () => {
  it("décalage : 3 mV multipliés par un gain de 1 001 donnent environ 3 V en sortie", () => {
    const b = board([{ id: "u", kind: "opamp", a: "e10", b: "f10", op: "lm358" }, W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), W("in", "b12", "b13"), R("rf", "b10", "b11", 1e6), R("r1", "c11", "T-:11", 1000)]);
    const v = measure(b, "V", "d10", "T-:20").value;
    expect(v).toBeGreaterThan(2.5);
    expect(v).toBeLessThan(3.5);
  });

  it("courant d'entrée : 10 MΩ déplacent le repos d'un LM358 de 0,45 V, pas celui d'un TL071", () => {
    const pont = [R("p1", "T+:2", "a3", 10000), R("p2", "b3", "T-:3", 10000)];
    const lm = board([...pont, { id: "u", kind: "opamp", a: "e10", b: "f10", op: "lm358" }, W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), W("f", "b10", "b11"), R("m", "c3", "c12", 1e7)]);
    const tl = board([...pont, { id: "u", kind: "opamp", a: "e20", b: "f20", op: "tl071" }, W("vp", "j21", "T+:21"), W("vn", "a23", "T-:23"), W("f", "h22", "b21"), R("m", "d3", "d22", 1e7)]);
    const repos = measure(lm, "V", "e3", "T-:8").value;
    expect(Math.abs(measure(lm, "V", "d10", "T-:8").value - repos)).toBeGreaterThan(0.3);
    expect(Math.abs(measure(lm, "V", "d10", "T-:8").value - repos)).toBeLessThan(0.6);
    expect(Math.abs(measure(tl, "V", "i22", "T-:8").value - measure(tl, "V", "e3", "T-:8").value)).toBeLessThan(0.05);
  });

  it("câble : un suiveur chargé par 10 nF dépasse sur un carré, et 47 Ω d'isolement le calment", () => {
    const base = [{ id: "u", kind: "opamp", a: "e10", b: "f10", op: "tl071" } as Part, W("vp", "j11", "T+:11"), W("vn", "a13", "T-:13"), W("fb", "h12", "b11"), W("in", "i3", "b12"), { id: "c", kind: "capacitor", a: "d20", b: "T-:20", farads: 10e-9 } as Part];
    const gen = { wave: { shape: "square" as const, peak: 0.2, freq: 20000, offset: 4.5 }, ohms: 50, label: "carré", at: "j3", points: 1000 };
    const vu = (lien: Part) => { const bench = new LiveBench(); const b = board([...base, lien], { gen }); bench.tick(b, { scope: { tip: "e20", gnd: "T-:22" }, span: 0.06, maxSteps: 5000 }); return { pp: bench.stats(b)!.pp, depasse: !!bench.events.overshoot }; };
    const direct = vu(W("l", "i12", "c20")), isole = vu(R("l", "i12", "c20", 47));
    expect(direct.depasse).toBe(true);
    expect(direct.pp).toBeGreaterThan(0.6);
    expect(isole.depasse).toBe(false);
    expect(isole.pp).toBeLessThan(0.45);
  });

  it("température : Tpuce = 30 + P × Rth, 62 °C/W pour l'IRLZ44N monté seul", () => {
    expect(chipTemp({ id: "q", kind: "transistor", a: "a1", b: "a3", fet: "nmos", fetModel: "irlz44n" }, 1.27)).toBeCloseTo(30 + 1.27 * 62, 5);
    const q: Part = { id: "q", kind: "transistor", fet: "nmos", fetModel: "irlz44n", a: "f10", b: "f12" };
    const b = board([q, W("d", "g11", "T+:11"), { id: "m", kind: "resistor", role: "moteur", ohms: 15, a: "g12", b: "T-:13" }, R("g1", "T+:8", "g10", 10000), R("g2", "h10", "T-:9", 22000)]);
    const s = simulate(b).parts.q;
    expect(s.temp).toBeCloseTo(30 + Math.abs(s.power) * 62, 3);
    expect(s.temp!).toBeGreaterThan(80);
  });

  it("radiateur : 20 °C/W au lieu de 62, et trois fois plus de watts permis", () => {
    const q = (radiateur: boolean): Part => ({ id: "q", kind: "transistor", fet: "nmos", fetModel: "irlz44n", a: "f10", b: "f12", radiateur });
    expect(chipTemp(q(true), 1.27)).toBeCloseTo(30 + 1.27 * 20, 5);
    // En suiveur sur 6,8 Ω, grille à mi-tension : environ 2,9 W, trop pour le boîtier seul (2 W × 1,5), supportable avec le radiateur.
    const b = (radiateur: boolean) => board([q(radiateur), W("d", "g11", "T+:11"), R("ch", "g12", "T-:13", 6.8), R("g1", "T+:8", "g10", 10000), R("g2", "h10", "T-:9", 22000)]);
    expect(simulate(b(false)).parts.q.power).toBeGreaterThan(2);
    expect(simulate(b(true)).parts.q.burnt ?? false).toBe(false);
    expect(simulate(b(true)).parts.q.temp!).toBeLessThan(simulate(b(false)).parts.q.temp!);
  });

  it("emballement : un BD139 à écart base-émetteur fixe claque, une résistance d'émetteur ou un radiateur le sauvent", () => {
    const m = (re: number, radiateur = false) => board([{ id: "q", kind: "transistor", bjt: "npn", model: "bd139", a: "f10", b: "f12", radiateur }, W("c", "g11", "T+:11"), R("rb", "T+:14", "g12", 1000), { id: "d", kind: "diode", a: "h12", b: "T-:15" },
      re ? R("re", "g10", "T-:9", re) : W("re", "g10", "T-:9")]);
    expect(simulate(m(0)).parts.q.burnt).toBe(true);
    expect(simulate(m(1)).parts.q.burnt ?? false).toBe(false);
    expect(simulate(m(1)).parts.q.temp!).toBeLessThan(60);
    expect(simulate(m(0, true)).parts.q.burnt ?? false).toBe(false);
  });

  it("ohmmètre : hors tension, un AOP ne fausse pas la lecture de sa résistance de contre-réaction", () => {
    const b = board([{ id: "u", kind: "opamp", a: "e10", b: "f10", op: "lm358" }, W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("rf", "b10", "b11", 22000)], { power: false });
    expect(measure(b, "ohm", "c10", "c11").value).toBeCloseTo(22000, -2);
  });
});

describe("rebonds de contact (v4.115)", () => {
  const vieux: Part = { id: "sw", kind: "resistor", role: "inter", closed: false, rebondit: true, a: "T+:8", b: "f8" };
  const base: Part[] = [vieux, { id: "rp", kind: "resistor", a: "g8", b: "T-:8", ohms: 10000 }];
  const appui = (extra: Part[], tip: string) => {
    const bench = new LiveBench();
    let b: Board = { parts: [...base, ...extra], power: true, volts: 9, supply: true };
    const run = () => { for (let k = 0; k < 2; k++) bench.tick(b, { scope: { tip, gnd: "T-:20" }, span: 0.06, maxSteps: 5000 }); };
    run();
    b = { ...b, parts: b.parts.map((p) => (p.id === "sw" ? { ...p, closed: true } : p)) };
    run();
    return bench.events;
  };
  it("sans filtre, un appui donne quatre fronts", () => {
    const e = appui([], "i8");
    expect(e.fronts).toBe(4);
    expect(e.rebonds).toBe(true);
  });
  it("47 kΩ et 220 nF n'en laissent qu'un ; 10 nF les laisse passer", () => {
    const filtre = (farads: number): Part[] => [{ id: "rf", kind: "resistor", a: "h8", b: "h14", ohms: 47000 }, { id: "cf", kind: "capacitor", a: "i14", b: "T-:14", farads }];
    expect(appui(filtre(220e-9), "j14").fronts).toBe(1);
    expect(appui(filtre(10e-9), "j14").fronts).toBeGreaterThan(1);
  });
});
