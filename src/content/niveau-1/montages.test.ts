import { describe, expect, it } from "vitest";
import { MONTAGES, type Measure } from "./montages";
import { measure, simulate, type Board, type MeterMode, type Part } from "@/engine/breadboard";
import { LiveBench, type ScopeProbes } from "@/engine/live";
import { colorBands } from "@/engine/e12";

type Step = { parts?: (ps: Part[]) => Part[]; power?: boolean; m?: [MeterMode, string, string]; scope?: [string, string]; run?: number };
const W = (id: string, a: string, b: string): Part => ({ id, kind: "wire", a, b, wire: "#d33" });
const R = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", a, b, ohms });
const L = (id: string, a: string, b: string, color: Part["color"]): Part => ({ id, kind: "led", a, b, color });
const C = (id: string, a: string, b: string, farads: number): Part => ({ id, kind: "capacitor", a, b, farads });
const D = (id: string, a: string, b: string): Part => ({ id, kind: "diode", a, b });
const Q = (id: string, e: string, c: string, bjt: "npn" | "pnp" = "npn"): Part => ({ id, kind: "transistor", a: e, b: c, bjt });
/** Transistor réel du bac de l'ampli : premier trou, second trou, dans l'ordre de son brochage (BC547 : C puis E ; BD139 : E puis B). */
const QM = (id: string, first: string, second: string, model: NonNullable<Part["model"]>): Part => ({ id, kind: "transistor", a: first, b: second, bjt: model === "bc557" || model === "bd140" ? "pnp" : "npn", model });
const POT = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", role: "pot", ohms, ratio: 0.5, a, b });
const SW = (id: string, a: string, b: string, closed = false): Part => ({ id, kind: "resistor", role: "inter", closed, a, b });
const INV = (id: string, a: string, b: string, closed = false): Part => ({ id, kind: "resistor", role: "inverseur", closed, a, b });
const LP = (id: string, a: string, b: string, rating: number): Part => ({ id, kind: "resistor", role: "lampe", rating, ohms: (rating / 6) * 60, a, b });
const MOT = (id: string, a: string, b: string): Part => ({ id, kind: "resistor", role: "moteur", ohms: 15, a, b });
const FU = (id: string, a: string, b: string, rating: number): Part => ({ id, kind: "resistor", role: "fusible", rating, a, b });
const F = (id: string, s: string, d: string, fet: "nmos" | "pmos" | "njfet"): Part => ({ id, kind: "transistor", a: s, b: d, fet });
const U = (id: string, col: number, op: Part["op"] = "lm358"): Part => ({ id, kind: "opamp", a: `e${col}`, b: `f${col}`, op });
const add = (...x: Part[]) => (ps: Part[]) => [...ps, ...x];
const del = (...ids: string[]) => (ps: Part[]) => ps.filter((p) => !ids.includes(p.id));

/** Une façon de réussir chaque montage, pas à pas : pièces, alimentation, mesures. */
const SOLUTIONS: Record<string, Step[]> = {
  "premiere-led": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 470), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true }, { m: ["V", "e7", "e11"] }],
  "mesure-pile": [{ power: true, m: ["V", "T+:2", "T-:2"] }, { m: ["V", "T-:3", "T+:3"] }],
  "led-verte": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 680), L("d", "c7", "c11", "vert")), power: true, m: ["A", "d11", "T-:11"] }, { parts: add(W("w2", "d11", "T-:11")) }],
  "led-bleue": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 220), R("r2", "c7", "c12", 100), L("d", "d12", "d16", "bleu"), W("w2", "e16", "T-:16")), power: true }],
  "bobine-oscillo": [{ parts: add({ id: "l", kind: "inductor", a: "T+:3", b: "a8", henries: 0.1 }, R("r", "b8", "T-:9", 220)), scope: ["c8", "T-:20"], power: true, run: 0.12 }],
  "attenuateur-oscillo": [{ parts: add(R("r1", "T+:3", "a8", 8200), R("r2", "b8", "T-:9", 2200)), scope: ["c8", "T-:20"], power: true, run: 0.12 }],
  "derivateur-oscillo": [{ parts: add(C("c", "T+:3", "a8", 10e-9), R("r", "b8", "T-:9", 10000)), scope: ["c8", "T-:20"], power: true, run: 0.12 }],
  "bobine-continu": [{ parts: add({ id: "l", kind: "inductor", a: "a3", b: "a8", henries: 0.1 }) }, { m: ["ohm", "b3", "b8"] }, { parts: add(W("w1", "T+:3", "c3"), R("r", "c8", "c13", 470), L("d", "d13", "d17", "rouge"), W("w2", "e17", "T-:17")), power: true }],
  "bobine-filtre": [{ parts: add({ id: "l", kind: "inductor", a: "T+:3", b: "a8", henries: 0.1 }, R("r", "b8", "T-:9", 330)), scope: ["c8", "T-:20"], power: true, run: 0.12 }],
  "schottky-etabli": [{ parts: add(D("d", "T+:3", "a8"), R("r", "b8", "T-:9", 470)), power: true, m: ["V", "T+:14", "c8"] },
    { power: false, parts: (ps) => [...del("d")(ps), { id: "s", kind: "diode", a: "T+:3", b: "a8", schottky: true }] }, { power: true, m: ["V", "T+:14", "c8"] }],
  "alim-stable-etabli": [{ parts: add(D("d", "T+:2", "a5"), C("c", "b5", "T-:5", 1000e-6), R("r", "c5", "a12", 470), { id: "z", kind: "diode", a: "T-:13", b: "b12", zener: 5.1 }), scope: ["c12", "T-:20"], power: true, run: 0.5 }],
  "n-m-jour": [{ parts: add({ id: "l", kind: "resistor", role: "ldr", a: "T+:3", b: "a5" }, R("rg", "b5", "T-:5", 10000), F("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), W("g", "c5", "b11"), R("rd", "T+:15", "a16", 470), L("d", "b16", "b12", "rouge")), power: true, m: ["V", "c11", "T-:20"] }],
  "st-m-rail": [{ parts: add(R("rz", "T+:3", "a3", 470), { id: "z", kind: "diode", a: "T-:4", b: "b3", zener: 5.1 }, U("u", 10, "mcp6002"), W("vp", "c3", "j10"), W("vn", "b13", "T-:13"), R("r1", "d3", "b12", 1000), R("r2", "c12", "T-:15", 10000), W("fb", "b10", "b11")), power: true, m: ["V", "d12", "T-:20"] }, { m: ["V", "c10", "T-:20"] }],
  "zener-etabli": [{ parts: add(R("r", "T+:3", "a8", 330), { id: "z", kind: "diode", a: "T-:9", b: "b8", zener: 5.1 }), power: true, m: ["V", "c8", "T-:14"] }],
  "ecreteur-etabli": [{ parts: add(R("r", "T+:3", "a8", 1000), D("d1", "b8", "T-:9"), D("d2", "T-:11", "c8")), scope: ["d8", "T-:20"], power: true, run: 0.12 }],
  "passe-haut-oscillo": [{ parts: add(C("c", "T+:3", "a8", 100e-9), R("r", "b8", "T-:9", 10000)), scope: ["c8", "T-:20"], power: true, run: 0.3 }],
  "coude-3db": [{ parts: add(R("r", "T+:3", "a8", 1500), C("c", "b8", "T-:9", 100e-9)), scope: ["c8", "T-:20"], power: true, run: 0.12 }],
  "detecteur-etabli": [{ parts: add(D("d", "T+:3", "a8"), R("r", "b8", "T-:9", 10000), C("c", "c8", "T-:11", 100e-9)), scope: ["d8", "T-:20"], power: true, run: 0.12 }],
  "accord-etabli": [{ parts: add(R("r", "T+:3", "a8", 10000), { id: "l", kind: "inductor", a: "b8", b: "b12", henries: 0.1 }, C("c", "c8", "c12", 68e-9), W("w", "d12", "T-:14")), scope: ["e8", "T-:20"], power: true, run: 0.12 }],
  "thevenin-etabli": [{ power: true, m: ["V", "e10", "T-:20"] }, { parts: add(R("rl", "d10", "T-:9", 2200)) }, { m: ["V", "e10", "T-:20"] }],
  "n-m-grille": [{ parts: add(F("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), R("rg", "T+:11", "b11", 10000), { id: "z", kind: "diode", zener: 6.2, a: "c10", b: "c11" }, W("w", "T+:15", "a15"), R("r", "b15", "b20", 470), L("d", "c20", "c12", "rouge")), power: true, m: ["V", "d11", "d10"] }],
  "n-m-logique": [{ parts: add({ id: "q", kind: "transistor", fet: "nmos", fetModel: "irlz44n", a: "a10", b: "a12" }, W("s", "b12", "T-:13"), SW("sw", "T+:9", "b10", true), R("rg", "c10", "T-:10", 10000), MOT("m", "T+:14", "b11"), D("d", "c11", "T+:15")), power: true, m: ["V", "d11", "d12"] }],
  "o-m-741": [{ parts: add(U("u1", 10, "ua741"), W("p1", "j11", "T+:11"), W("n1", "a13", "T-:13"), W("f1", "g12", "b11"), R("ra", "T+:14", "a12", 10000), R("rb", "b12", "T-:15", 1000), U("u2", 20, "lm358"), W("p2", "j20", "T+:20"), W("n2", "a23", "T-:23"), W("f2", "a20", "a21"), W("in", "c12", "b22")), power: true, m: ["V", "h12", "T-:20"] }, { m: ["V", "b20", "T-:20"] }],
  "a-m-tri": [{ m: ["ohm", "j13", "j14"] }, { m: ["ohm", "j13", "j12"] }, { m: ["ohm", "j14", "j13"] }, { m: ["ohm", "j12", "j14"] }],
  "a-m-commun": [{ power: true, m: ["V", "j10", "T-:2"] }, { parts: (ps) => ps.map((p) => (p.role === "pot" ? { ...p, ratio: 0.9 } : p)) }, { m: ["V", "j10", "T-:2"] }, { m: ["V", "j10", "j16"] }],
  "n-m-reglable": [{ parts: add(F("j", "g6", "g8", "njfet"), W("g", "h7", "h21"), R("rd", "T+:9", "j8", 10000)), power: true }, { parts: (ps) => ps.map((p) => (p.role === "pot" ? { ...p, ratio: 1 } : p)) }, { m: ["V", "i8", "i6"] }, { parts: (ps) => ps.map((p) => (p.role === "pot" ? { ...p, ratio: 0 } : p)) }, { m: ["V", "i8", "i6"] }],
  "st-m-instru": [{ parts: add(
    R("c1", "T+:2", "a3", 10000), R("c2", "b3", "b5", 1000), R("c3", "a5", "T-:5", 10000),
    U("u1", 10, "lm358"), W("p1", "j10", "T+:10"), W("n1", "a13", "T-:13"),
    W("ia", "c3", "c12"), W("ib", "c5", "j13"),
    R("ra", "b10", "b11", 10000), R("rb", "i11", "i12", 10000), R("rg", "d11", "g12", 10000),
    U("u2", 20, "lm358"), W("p2", "j20", "T+:20"), W("n2", "a23", "T-:23"),
    R("s1", "c10", "c22", 10000), R("s2", "d22", "T-:25", 10000), R("s3", "h11", "d21", 10000), R("s4", "b21", "b20", 10000)),
    power: true, m: ["V", "a20", "T-:14"] }],
  "st-m-decalage": [{ parts: add(U("u", 10, "lm358"), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), W("in", "b12", "b13"), R("rf", "b10", "b11", 1000000), R("r1", "c11", "c16", 1000), W("pied", "a16", "T-:16")), power: true, m: ["V", "d10", "T-:20"] }, { parts: (ps) => [...ps.filter((p) => p.id !== "pied"), C("c", "a16", "T-:16", 10e-6)] }, { m: ["V", "d10", "T-:20"] }],
  "st-m-courant": [{ parts: add(R("p1", "T+:2", "a3", 10000), R("p2", "b3", "T-:3", 10000),
    U("u1", 10, "lm358"), W("vp1", "j10", "T+:10"), W("vn1", "a13", "T-:13"), W("f1", "b10", "b11"), R("m1", "c3", "c12", 10000000),
    U("u2", 20, "tl071"), W("vp2", "j21", "T+:21"), W("vn2", "a23", "T-:23"), W("f2", "h22", "b21"), R("m2", "d3", "d22", 10000000)),
    power: true, m: ["V", "e3", "T-:8"] }, { m: ["V", "d10", "T-:8"] }, { m: ["V", "i22", "T-:8"] }],
  "st-m-cable": [{ parts: add(U("u", 10, "tl071"), W("vp", "j11", "T+:11"), W("vn", "a13", "T-:13"), W("fb", "h12", "b11"), W("in", "i3", "b12"), W("cable", "i12", "c20"), C("c", "d20", "T-:20", 10e-9)), scope: ["e20", "T-:22"], power: true }, { run: 0.06 },
    { parts: (ps) => [...ps.filter((p) => p.id !== "cable"), R("iso", "i12", "c20", 47)] }, { run: 0.12 }],
  "n-m-chaleur": [{ power: true, m: ["V", "i11", "i12"] }, { parts: (ps) => ps.map((p) => (p.role === "pot" ? { ...p, ratio: 0.65 } : p)) }, { m: ["V", "i11", "i12"] }, { parts: (ps) => ps.map((p) => (p.role === "pot" ? { ...p, ratio: 0.3 } : p)) }, { m: ["V", "i11", "i12"] }, { parts: (ps) => ps.map((p) => (p.role === "pot" ? { ...p, ratio: 0.65 } : p.kind === "transistor" ? { ...p, radiateur: true } : p)) }],
  "a-m-emballement": [{ parts: add(R("re", "j10", "T-:10", 10)), power: true, m: ["V", "i10", "T-:14"] }],
  "n-m-memoire": [{ parts: add(W("sig", "h4", "h8"), F("m", "g8", "g10", "nmos"), W("g1", "h9", "h14"), SW("sw", "T+:13", "i14", true), R("rg", "j14", "T-:15", 10000), C("c", "h10", "T-:10", 1e-6),
    F("j", "g20", "g22", "njfet"), W("lg", "i10", "i21"), W("ld", "h22", "T+:22"), R("rs", "h20", "T-:20", 10000)), power: true, run: 0.6 },
    { parts: (ps) => ps.map((p) => (p.id === "sw" ? { ...p, closed: false } : p)), run: 0.3 }, { parts: (ps) => ps.map((p) => (p.role === "pot" ? { ...p, ratio: 0.9 } : p)), run: 0.6 }],
  "n-m-rebonds": [{ scope: ["i8", "T-:20"], power: true, run: 0.12 }, { parts: (ps) => ps.map((p) => (p.rebondit ? { ...p, closed: true } : p)), run: 0.12 },
    { parts: (ps) => [...ps.map((p) => (p.rebondit ? { ...p, closed: false } : p)), R("rf", "h8", "h14", 47000), C("cf", "i14", "T-:14", 220e-9)], scope: ["j14", "T-:20"], run: 0.3 },
    { parts: (ps) => ps.map((p) => (p.rebondit ? { ...p, closed: true } : p)), run: 0.12 }],
  "ctn-etabli": [{ parts: add({ id: "t", kind: "resistor", role: "ctn", ohms: 10000, a: "T+:3", b: "a8" }, R("r", "b8", "T-:9", 4700)), power: true, m: ["V", "c8", "T-:14"] }],
  "ldr-etabli": [{ parts: add(R("r", "T+:3", "a8", 47000), { id: "l", kind: "resistor", role: "ldr", a: "b8", b: "T-:9" }), power: true, m: ["V", "c8", "T-:14"] }],
  "relais-etabli": [{ parts: add({ id: "k", kind: "relay", a: "e10", b: "f10", rating: 9 }, W("w1", "T+:2", "a10"), W("w2", "T-:3", "j10"), D("d", "h10", "c10"), W("w3", "T+:4", "a13"), { id: "bz", kind: "resistor", role: "buzzer", a: "j13", b: "T-:13" }), power: true }],
  "alarme-chaud-etabli": [{ parts: add({ id: "k", kind: "relay", a: "e10", b: "f10", rating: 9 }, { id: "t", kind: "resistor", role: "ctn", ohms: 100, a: "T+:2", b: "a10" }, W("w2", "T-:3", "j10"), D("d", "h10", "c10"), W("w3", "T+:4", "a13"), { id: "bz", kind: "resistor", role: "buzzer", a: "j13", b: "T-:13" }), power: true }],
  "pot-etabli": [{ parts: add(W("w1", "T+:2", "a2"), { id: "p", kind: "resistor", role: "pot", ohms: 10000, ratio: 0.5, a: "b2", b: "b4" }, R("r", "c3", "c8", 470), L("d", "d8", "d12", "rouge"), W("w2", "e12", "T-:14")), power: true }],
  "fusible-etabli": [{ parts: add({ id: "f", kind: "resistor", role: "fusible", rating: 0.1, a: "T+:3", b: "a3" }, { id: "bz", kind: "resistor", role: "buzzer", a: "b3", b: "T-:4" }, R("r", "c3", "c8", 470), L("d", "d8", "d12", "rouge"), W("w2", "e12", "T-:14")), power: true }],
  ohmmetre: [{ m: ["ohm", "a4", "a9"] }, { m: ["ohm", "j14", "j20"] }],
  "testeur-pile": [{ power: true, m: ["V", "T+:2", "T-:2"] }, { parts: add(R("r", "T+:5", "a5", 330), W("w", "b5", "T-:5")) }, { m: ["V", "T+:2", "T-:2"] }, { parts: del("w") }, { m: ["A", "c5", "T-:5"] }, { parts: add(W("w", "b5", "T-:5")) }],
  courant: [{ power: true, parts: del("s4") }, { m: ["A", "e8", "T-:14"] }],
  diviseur: [{ parts: add(W("w1", "T+:2", "a2"), R("r1", "b2", "b8", 2200), R("r2", "c8", "c14", 1000), W("w2", "d14", "T-:14")), power: true }, { m: ["V", "e8", "T-:15"] }],
  "deux-serie": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 470), L("d1", "c7", "c11", "rouge"), L("d2", "d11", "d15", "rouge"), W("w2", "e15", "T-:15")), power: true }],
  parallele: [{ parts: add(W("w1", "T+:2", "a2"), R("r1", "b2", "b7", 680), L("d1", "c7", "c11", "rouge"), W("w2", "d11", "T-:11"), W("w3", "T+:14", "a14"), R("r2", "b14", "b19", 680), L("d2", "c19", "c23", "jaune"), W("w4", "d23", "T-:23")), power: true }],
  mailles: [{ power: true, m: ["V", "T+:2", "T-:2"] }, { m: ["V", "e4", "e9"] }, { m: ["V", "e9", "e13"] }],
  "rails-bas": [{ parts: add(W("w1", "T+:1", "B+:1"), W("w2", "T-:2", "B-:2"), W("w3", "B+:8", "j8"), R("r", "i8", "i13", 470), L("d", "h13", "h17", "rouge"), W("w4", "g17", "B-:17")), power: true, m: ["V", "B+:4", "B-:4"] }],
  panne: [{ power: true, m: ["V", "e19", "T-:2"] }, { m: ["V", "e23", "T-:2"] }, { parts: (ps) => ps.map((p) => (p.id === "p6" ? { ...p, b: "b24" } : p)) }],
  noeuds: [{ power: true, parts: del("n1") }, { m: ["A", "T+:3", "e2"] }, { parts: (ps) => [...del("n4")(ps), W("n1", "T+:2", "a2")] }, { m: ["A", "e7", "T-:10"] }, { parts: add(W("n4", "d7", "T-:7")) }],
  "led-inversee": [{ power: true, m: ["V", "e8", "T-:2"] }, { m: ["V", "e13", "e17"] }, { parts: (ps) => [...del("i3")(ps), L("i3b", "c13", "c17", "rouge")] }],
  "resistance-court": [{ m: ["ohm", "e3", "e9"] }, { parts: del("c3") }, { power: true }],
  "trois-led": [{ parts: add(...(["rouge", "jaune", "vert"] as const).flatMap((c, k) => [W(`w${k}`, `T+:${3 + 8 * k}`, `a${2 + 8 * k}`), R(`r${k}`, `b${2 + 8 * k}`, `b${6 + 8 * k}`, 1000), L(`d${k}`, `c${6 + 8 * k}`, `c${8 + 8 * k}`, c), W(`x${k}`, `d${8 + 8 * k}`, `T-:${9 + 8 * k}`)])), power: true }],
  "voyant-radio": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 1500), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true }],
  "code-couleur": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 680), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true }],
  "gbf-oscillo": [{ parts: add(R("r", "T+:3", "T-:4", 1000)), scope: ["T+:8", "T-:9"], power: true, run: 0.12 }],
  "led-clignote": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 470), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true, run: 2.2 }],
  "condo-remanence": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 1000), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11"), C("c", "T+:14", "T-:15", 1000e-6)), power: true, run: 1 }, { power: false, run: 0.5 }],
  "rc-oscillo": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b8", 10000), C("c", "c8", "T-:9", 100e-6)), scope: ["d8", "T-:20"] }, { power: true, run: 3 }],
  "redresseur-oscillo": [{ parts: add(D("d", "T+:2", "a5"), C("c", "b5", "T-:5", 1000e-6), R("r", "c5", "T-:7", 1000)), scope: ["d5", "T-:20"], power: true, run: 0.5 }],
  "passe-bas-oscillo": [{ parts: add(R("r", "T+:2", "a8", 4700), C("c", "b8", "T-:8", 470e-9)), scope: ["c8", "T-:20"], power: true, run: 0.12 }],
  // v4.45 · interrupteurs, inverseurs, ampoules, moteur.
  "torche-etabli": [{ parts: add(W("w1", "T+:2", "a2"), SW("s", "b2", "b4", true), LP("l", "c4", "c8", 9), W("w2", "d8", "T-:8")), power: true, m: ["V", "e4", "e8"] }],
  "ventilo-etabli": [{ parts: add(INV("i", "a10", "a12"), W("c", "T+:11", "b11"), MOT("m", "c10", "T-:9"), LP("l", "b12", "b16", 9), W("lw", "c16", "T-:16")), power: true },
    { parts: (ps) => del("lw")(ps).map((p) => (p.id === "i" ? { ...p, closed: true } : p)) }, { m: ["A", "e16", "T-:17"] }, { parts: (ps) => [...ps.map((p) => (p.id === "i" ? { ...p, closed: false } : p)), W("lw", "c16", "T-:16")] }],
  "va-et-vient-etabli": [{ parts: add(INV("i1", "a2", "a4"), W("p", "T+:3", "b3"), INV("i2", "a14", "a16"), W("n1", "c2", "c14"), W("n2", "c4", "c16"), LP("l", "b15", "T-:20", 9)), power: true }],
  "a-m-moteur": [{ parts: add(QM("q", "a20", "a22", "bd139"), W("e", "b20", "T-:20"), MOT("m", "T+:21", "b21"), D("d", "c21", "T+:23"), SW("s", "T+:26", "b26", true), R("rb", "c26", "c22", 470)), power: true }],
  // Niveau 2 · transistors bipolaires.
  "b-m-inter": [{ parts: add(Q("q", "a10", "a12"), W("e", "b10", "T-:10"), R("rb", "T+:15", "b11", 4700), W("w1", "T+:2", "a2"), R("rc", "b2", "b7", 470), L("d", "c7", "d12", "rouge")), power: true, m: ["V", "e12", "e10"] }],
  "b-m-beta": [{ power: true, parts: del("wb") }, { m: ["A", "T+:15", "c15"] }, { parts: add(W("wb", "T+:15", "a15")) }, { parts: del("wc") }, { m: ["A", "T+:2", "c2"] }, { parts: add(W("wc", "T+:2", "a2")) }],
  "b-m-suiveur": [{ parts: add(Q("q", "a10", "a12"), R("r1", "T+:15", "b11", 10000), R("r2", "c11", "T-:16", 4700), W("c", "b12", "T+:11"), R("re", "c10", "T-:9", 1000)), power: true, m: ["V", "e11", "T-:20"] }, { m: ["V", "e10", "T-:20"] }],
  "b-m-source": [{ parts: add(Q("q", "a10", "a12"), R("r1", "T+:15", "b11", 4700), R("r2", "c11", "T-:16", 2200), R("re", "b10", "T-:9", 220), L("d", "c7", "d12", "rouge")), power: true, m: ["A", "T+:7", "b7"] }, { parts: add(W("w", "T+:7", "a7")) }],
  "b-m-darlington": [{ parts: add(Q("q1", "a10", "a12"), Q("q2", "a14", "a16"), W("eb", "b10", "b15"), W("cc", "b12", "b16"), R("rb", "T+:13", "c11", 470000), W("w1", "T+:2", "a2"), R("rc", "b2", "b7", 470), L("d", "c7", "c16", "rouge"), W("e", "b14", "T-:14")), power: true }],
  "f-m-inter": [{ parts: add(F("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), R("rg", "T+:15", "b11", 10000), R("rp", "c11", "T-:16", 100000), W("w1", "T+:2", "a2"), R("rd", "b2", "b7", 470), L("d", "c7", "d12", "rouge")), power: true, m: ["V", "e12", "e10"] }],
  "f-m-idss": [{ parts: add(F("q", "a10", "a12", "njfet"), W("gs", "b10", "b11"), W("s", "c10", "T-:10")), power: true, m: ["A", "T+:13", "b12"] }],
  "f-m-pluie": [{ parts: add(F("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), R("eau", "T+:15", "b11", 1e6), R("rp", "c11", "T-:16", 1e7), W("w1", "T+:2", "a2"), R("rd", "b2", "b7", 470), L("d", "c7", "d12", "bleu")), power: true, m: ["V", "e11", "T-:20"] },
    { parts: del("eau") }, { m: ["V", "e11", "T-:20"] }, { parts: add(R("eau", "T+:15", "b11", 1e6)) }],
  "f-m-suiveur": [{ parts: add(F("q", "a10", "a12", "nmos"), R("r1", "T+:15", "b11", 100000), R("r2", "c11", "T-:16", 100000), W("d", "b12", "T+:11"), R("rs", "c10", "T-:9", 1000)), power: true, m: ["V", "e11", "T-:20"] }, { m: ["V", "e10", "T-:20"] }],
  "f-m-high": [{ parts: add(F("q", "a10", "a12", "pmos"), W("s", "b10", "T+:10"), R("ru", "T+:13", "b11", 100000), W("g", "c11", "T-:11"), R("rd", "b12", "b17", 470), L("d", "c17", "c21", "vert"), W("k", "d21", "T-:21")), power: true, m: ["V", "e10", "e12"] }],
  "f-m-bandeau": [{ parts: add(F("q", "a10", "a12", "nmos"), R("rg", "T+:15", "b11", 10000), R("rp", "c11", "T-:16", 100000),
    R("r1", "T+:2", "a2", 330), L("d1", "b2", "b12", "rouge"), R("r2", "T+:3", "a3", 330), L("d2", "b3", "c12", "jaune"), R("r3", "T+:4", "a4", 330), L("d3", "b4", "d12", "vert")), power: true, m: ["A", "b10", "T-:10"] },
    { parts: add(W("s", "b10", "T-:10")) }],
  "f-m-jfet-led": [{ parts: add(F("q", "a10", "a12", "njfet"), R("rs", "b10", "T-:10", 330), W("g", "b11", "T-:11"), L("d", "b15", "c12", "rouge")), power: true, m: ["A", "T+:15", "a15"] }, { parts: add(W("w", "T+:15", "a15")) }],
  "f-m-cmos": [{ parts: add(F("p", "a10", "a12", "pmos"), F("q", "a14", "a16", "nmos"), W("sp", "b10", "T+:10"), W("sn", "b14", "T-:14"), W("dd", "b12", "b16"), W("gg", "b11", "b15"), W("in", "c11", "T-:11"),
    R("ro", "c16", "c20", 1000), L("d", "d20", "d23", "vert"), W("k", "e23", "T-:23")), power: true, m: ["V", "e12", "T-:20"] },
    { parts: (ps) => [...del("in")(ps), W("in", "c11", "T+:13")] }, { m: ["V", "e12", "T-:20"] }],
  // Niveau 3 · la radio nomade.
  "n-m-repos": [{ parts: add(F("q", "a10", "a12", "njfet"), R("rs", "b10", "T-:10", 330), R("rg", "b11", "T-:11", 1e6), R("rd", "T+:13", "b12", 2200)), power: true, m: ["V", "c12", "T-:14"] }],
  "n-m-selecteur": [{ parts: add(F("q", "a10", "a12", "nmos"), R("r1", "T+:13", "b12", 10000), R("r2", "c12", "T-:13", 10000), R("rl", "b10", "T-:9", 100000),
    SW("k", "T+:16", "a16", true), R("rg", "b16", "b11", 10000), R("rp", "c11", "T-:11", 100000)), power: true, m: ["V", "d10", "T-:20"] }],
  "n-m-accord": [{ parts: add({ id: "k", kind: "relay", a: "e20", b: "f20", rating: 9 }, W("w1", "T+:19", "a20"), F("q", "j18", "j20", "nmos"), W("s", "i18", "T-:17"),
    D("d", "g20", "c20"), SW("sw", "T+:14", "a14", true), R("rg", "b14", "h19", 10000), R("rp", "g19", "T-:15", 100000), W("w3", "T+:23", "a23"), MOT("m", "g23", "T-:25")), power: true }],
  "n-m-puits": [{ parts: add(R("rz", "T+:2", "a2", 1000), { id: "z", kind: "diode", a: "T-:3", b: "b2", zener: 5.1 }, F("q", "a10", "a12", "nmos"), W("g", "c2", "b11"),
    R("rs", "b10", "T-:10", 180), L("d", "b15", "c12", "blanc")), power: true, m: ["A", "T+:15", "a15"] }, { parts: add(W("w", "T+:15", "a15")) }],
  // Niveau 3 · échelle complète.
  "f-m-seuil": [{ parts: add(F("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), W("w1", "T+:2", "a2"), R("rd", "b2", "b7", 470), L("d", "c7", "d12", "rouge"), R("rh", "T+:15", "b11", 100000), R("rb", "c11", "T-:16", 22000)), power: true, m: ["V", "e11", "T-:20"] },
    { parts: (ps) => [...del("rb")(ps), R("rb", "c11", "T-:16", 47000)] }, { m: ["V", "e11", "T-:20"] }],
  "f-m-deux-jfet": [{ parts: add(F("q1", "a10", "a12", "njfet"), W("d", "b12", "T+:11"), R("r1", "T+:15", "b11", 100000), R("r2", "c11", "T-:16", 100000),
    F("q2", "a20", "a22", "njfet"), W("sd", "c10", "b22"), W("g2", "b21", "T-:21"), W("s2", "b20", "T-:20")), power: true, m: ["V", "e11", "T-:25"] }, { m: ["V", "e10", "T-:25"] }],
  "f-m-vp": [{ parts: add(F("q", "a10", "a12", "njfet"), W("g", "b11", "T-:11"), W("d", "b12", "T+:13"), R("rs", "b10", "T-:10", 1e6)), power: true, m: ["V", "e10", "T-:20"] }],
  "n-m-deux-etages": [{ parts: add(F("q", "a10", "a12", "njfet"), R("rs", "b10", "T-:10", 330), R("rg", "b11", "T-:11", 1e6), R("rd", "T+:13", "b12", 2200)), power: true, m: ["V", "d12", "T-:25"] },
    { parts: add(F("q2", "a20", "a22", "njfet"), W("gd", "c12", "b21"), W("d2", "b22", "T+:22"), R("rs2", "b20", "T-:20", 2200)) }, { m: ["V", "d12", "T-:25"] }, { m: ["V", "e20", "T-:25"] }],
  "n-m-voie-haute": [{ parts: add(F("q", "a10", "a12", "pmos"), R("r1", "T+:9", "b10", 1000), R("r2", "c10", "T-:9", 10000), R("rl", "b12", "T-:13", 100000),
    R("ru", "T+:11", "b11", 100000), SW("k", "T-:15", "c11", true)), power: true, m: ["V", "d12", "T-:20"] }],
  "f-m-grille-faible": [{ parts: add(F("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), R("r1", "T+:2", "a2", 330), L("d1", "b2", "b12", "rouge"), R("r2", "T+:3", "a3", 330), L("d2", "b3", "c12", "jaune"),
    R("rh", "T+:15", "b11", 100000), R("rb", "c11", "T-:16", 33000)), power: true, m: ["V", "e12", "e10"] },
    { parts: (ps) => [...del("rh", "rb")(ps), R("rh", "T+:15", "b11", 10000), R("rb", "c11", "T-:16", 100000)] }, { m: ["V", "e12", "e10"] }],
  "n-m-np": [{ parts: add(F("p", "a10", "a12", "pmos"), W("s", "b10", "T+:10"), R("ru", "T+:13", "b11", 100000), R("rd", "b12", "b17", 470), L("d", "c17", "c21", "vert"), W("k", "d21", "T-:21"),
    F("q", "a24", "a26", "nmos"), W("sn", "b24", "T-:25"), W("dg", "c26", "c11"), SW("sw", "T+:28", "a28", true), R("rg", "b28", "b25", 10000), R("rp", "c25", "T-:23", 100000)), power: true }],
  "f-m-nand": [{ parts: add(F("p1", "a4", "a6", "pmos"), F("p2", "a8", "a10", "pmos"), F("n1", "a14", "a16", "nmos"), F("n2", "a20", "a22", "nmos"), W("s1", "b4", "T+:4"), W("s2", "b8", "T+:8"), W("dd", "b6", "b10"),
    W("o", "c10", "b16"), W("sr", "b14", "b22"), W("sn", "b20", "T-:20"), W("ga", "b5", "b15"), W("gb", "b9", "b21"), W("ia", "c5", "T+:5"), W("ib", "c9", "T+:9")), power: true, m: ["V", "e10", "T-:25"] },
    { parts: (ps) => [...del("ib")(ps), W("ib", "c9", "T-:9")] }, { m: ["V", "e10", "T-:25"] }],
  "n-m-moteur": [{ parts: add(MOT("m", "c18", "c23")) }, { m: ["ohm", "d18", "d23"] }, { parts: add(SW("sw", "T+:14", "a14", true), W("w", "b14", "b18"), W("w2", "d23", "T-:23")), power: true, m: ["V", "e18", "e23"] }],
  "n-m-controle": [{ power: true, m: ["V", "e10", "T-:20"] }, { parts: del("w") }, { m: ["A", "T+:15", "a15"] }, { parts: add(W("w", "T+:15", "a15")) }, { m: ["V", "e12", "e10"] }],
  "n-m-limite": [{ parts: add(F("q", "a10", "a12", "nmos"), R("rs", "b10", "T-:10", 47), R("rg", "T+:13", "b11", 10000), L("d", "b15", "c12", "blanc"), Q("t", "a20", "a22"), W("e", "b20", "T-:20"), W("bs", "c10", "b21"), W("cg", "c11", "b22")), power: true, m: ["A", "T+:15", "a15"] },
    { parts: add(W("w", "T+:15", "a15")) }],
  "a-m-miroir-double": [{ parts: add(Q("q1", "a10", "a12"), W("bc", "b11", "b12"), W("e1", "b10", "T-:10"), R("rr", "T+:13", "c12", 820),
    Q("q2", "a14", "a16"), Q("q3", "a18", "a20"), W("b2", "c11", "b15"), W("b3", "d11", "b19"), W("e2", "b14", "T-:14"), W("e3", "b18", "T-:19"),
    L("dr", "T+:15", "c16", "rouge"), L("dg", "T+:21", "c20", "vert")), power: true }],
  "b-m-miroir": [{ parts: add(Q("q1", "a10", "a12"), Q("q2", "a14", "a16"), W("bc", "b11", "b12"), W("bb", "c11", "b15"), W("e1", "c10", "T-:10"), W("e2", "b14", "T-:14"), R("rp", "T+:13", "c12", 820), W("w", "T+:17", "a17"), L("d", "b17", "c16", "rouge")), power: true }],
  "blanches-serie": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 220), L("d1", "c7", "c11", "blanc"), L("d2", "d11", "d15", "blanc"), W("w2", "e15", "T-:15")), power: true }],
  // Niveau 2 · l'ampli de la radio.
  "a-m-brochage": [{ parts: add(QM("q", "a10", "a12", "bc547"), W("e", "b12", "T-:13"), R("rb", "T+:15", "b11", 4700), W("w1", "T+:2", "a2"), R("rc", "b2", "b7", 470), L("d", "c7", "c10", "rouge")), power: true }],
  "a-m-sourdine": [{ parts: add(QM("q", "a10", "a12", "bc557"), W("e", "b12", "T+:13"), R("pu", "c11", "c12", 10000), R("rb", "d11", "T-:11", 4700), R("rc", "b10", "b5", 470), L("d", "c5", "c2", "vert"), W("k", "d2", "T-:2")), power: true, m: ["V", "e12", "e10"] }],
  "a-m-relais": [{ parts: add({ id: "k", kind: "relay", a: "e20", b: "f20", rating: 9 }, W("w1", "T+:19", "a20"), QM("q", "j20", "j22", "bc547"), W("e", "i22", "T-:23"), R("rb", "h21", "T+:21", 4700),
    D("d", "g20", "c20"), W("w3", "T+:23", "a23"), R("rl", "g23", "g27", 1000), L("dl", "h27", "h29", "vert"), W("x", "i29", "T-:29")), power: true }],
  "a-m-tampon": [{ parts: add(QM("q", "f6", "f8", "bc547"), W("c", "g6", "T+:5"), R("r1", "T+:7", "g7", 22000), R("r2", "h7", "T-:7", 22000), C("ci", "i7", "i3", 10e-6), POT("p", "j8", "j10", 10000), W("t", "i10", "T-:10")), scope: ["i9", "T-:20"], power: true, run: 0.12 }],
  "a-m-preampli": [{ parts: add(QM("q", "f5", "f7", "bc547"), C("ci", "i6", "i3", 10e-6), R("r1", "T+:5", "g6", 47000), R("r2", "h6", "T-:7", 6800), R("rc", "T+:4", "g5", 4700), R("re", "g7", "T-:8", 470)), scope: ["h5", "T-:20"], power: true, run: 0.12 }],
  "a-m-paire": [{ parts: add(QM("q1", "a10", "a12", "bc547"), QM("q2", "a14", "a16", "bc547"), W("bb", "b11", "b15"), R("r1", "T+:11", "c11", 10000), R("r2", "d11", "T-:11", 10000), W("ee", "b12", "b16"),
    R("rt", "c16", "d19", 1000), W("wt", "e19", "T-:19"), R("rc1", "T+:8", "b8", 1000), L("d1", "c8", "c10", "rouge"), R("rc2", "T+:13", "b13", 1000), L("d2", "c13", "c14", "rouge")), power: true },
    { parts: del("wt") }, { m: ["A", "e19", "T-:19"] }, { parts: add(W("wt", "e19", "T-:19")) }],
  "a-m-sortie": [{ parts: add(QM("qn", "a20", "a22", "bd139"), QM("qp", "a26", "a28", "bd140"), W("ee", "b20", "b26"), FU("f", "T+:21", "b21", 0.5), W("cp", "b27", "T-:27"),
    R("ra", "T+:23", "b22", 1000), D("d1", "c22", "c24"), D("d2", "d24", "c28"), R("rb", "d28", "T-:29", 1000), C("ci", "e24", "i3", 10e-6),
    C("co", "c20", "g20", 470e-6), { id: "hp", kind: "resistor", role: "ecouteur", ohms: 8, a: "h20", b: "T-:19" }), scope: ["i20", "T-:20"], power: true, run: 0.12 }],
  "a-m-regimes": [{ parts: add(Q("q", "a10", "a12"), W("e", "b10", "T-:10"), W("w1", "T+:2", "a2"), R("rc", "b2", "b7", 470), L("d", "c7", "d12", "rouge")), power: true, m: ["V", "e12", "e10"] },
    { parts: add(R("rb", "T+:15", "b11", 470000)), m: ["V", "e12", "e10"] }, { parts: (ps) => [...del("rb")(ps), R("rb", "T+:15", "b11", 4700)], m: ["V", "e12", "e10"] }],
  "a-m-re-deux": [{ parts: add(QM("q", "f5", "f7", "bc547"), C("ci", "i6", "i3", 10e-6), R("r1", "T+:5", "g6", 47000), R("r2", "h6", "T-:7", 6800), R("rc", "T+:4", "g5", 4700), R("re1", "g7", "g12", 220), R("re2", "h12", "T-:11", 220), C("ce", "i12", "T-:13", 100e-6)), scope: ["h5", "T-:20"], power: true, run: 0.24 }],
  "a-m-penche": [{ parts: add(QM("q1", "a10", "a12", "bc547"), QM("q2", "a14", "a16", "bc547"), R("r1", "T+:11", "c11", 10000), R("r2", "d11", "T-:11", 10000), R("r3", "T+:15", "c15", 10000), R("r4", "d15", "T-:15", 8200), W("ee", "b12", "b16"),
    R("rt", "c16", "d19", 1000), W("wt", "e19", "T-:19"), R("rc1", "T+:8", "b8", 1000), L("d1", "c8", "c10", "rouge"), R("rc2", "T+:13", "b13", 1000), L("d2", "c13", "c14", "rouge")), power: true, m: ["V", "e11", "e15"] }],
  "a-m-retour": [{ parts: add(QM("q", "f5", "f7", "bc547"), W("e", "g7", "T-:8"), R("rc", "T+:4", "g5", 4700), R("rf", "h5", "h6", 220000), R("ri", "g6", "g9", 22000), C("ci", "i9", "i3", 10e-6)), scope: ["i5", "T-:20"], power: true, run: 0.24 }],
  "a-m-zener": [{ parts: add(R("rz", "T+:10", "b10", 470), { id: "z", kind: "diode", a: "T-:11", b: "c10", zener: 6.8 }), power: true, m: ["V", "e10", "T-:20"] }],
  "a-m-carnet": [{ power: true, m: ["V", "h6", "T-:20"] }, { m: ["V", "h7", "T-:20"] }, { m: ["V", "h5", "T-:20"] }],
  "a-m-gain5": [{ parts: add(QM("q", "f5", "f7", "bc547"), W("e", "g7", "T-:8"), R("rc", "T+:4", "g5", 4700), R("rf", "h5", "h6", 220000), R("ri", "g6", "g9", 47000), C("ci", "i9", "i3", 10e-6)), power: true, m: ["V", "j5", "T-:20"] }, { scope: ["i5", "T-:20"], run: 0.24 }],
  "a-m-panne2": [{ parts: (ps) => [...del("ci", "r1", "re")(ps), C("ci", "i6", "i3", 10e-6), R("r1", "T+:5", "g6", 47000), R("re", "g7", "T-:8", 470)], scope: ["h5", "T-:20"], power: true, run: 0.12 }],
  "a-m-boucle": [{ parts: add(QM("q", "a10", "a12", "bc547"), W("e", "b12", "T-:13"), R("rc", "T+:9", "b10", 4700), R("rf", "c10", "c11", 680000)), power: true, m: ["V", "d10", "T-:14"] }],
  "a-m-regul": [{ parts: add(QM("q", "a20", "a22", "bd139"), FU("f", "T+:21", "b21", 0.5), R("rz", "T+:23", "b22", 470), { id: "z", kind: "diode", a: "T-:22", b: "c22", zener: 6.8 }, R("rl", "b20", "T-:19", 220)), scope: ["c20", "T-:20"], power: true, run: 0.2 }],
  "a-m-panne": [{ parts: (ps) => [...del("q", "r2", "re")(ps), QM("q", "f5", "f7", "bc547"), R("r2", "h6", "T-:7", 6800), R("re", "g7", "T-:8", 470)], scope: ["h5", "T-:20"], power: true, run: 0.12 }],
  // Niveau 4 · AOP. LM358 en colonne 10 : sortie A = H10, entrée − = H11, entrée + = H12, V− = H13, V+ = L10.
  "o-m-suiveur": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:14", 10000), W("fb", "b10", "b11")), power: true, m: ["V", "c10", "T-:20"] }],
  "o-m-comparateur": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:15", 22000), R("s1", "T+:8", "a11", 10000), R("s2", "b11", "T-:8", 10000), R("rl", "a10", "a5", 470), L("d", "b5", "T-:4", "rouge")), power: true, m: ["V", "c10", "T-:20"] }],
  "o-m-noninv": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 22000), R("r2", "b12", "T-:15", 3300), R("rf", "a10", "a11", 22000), R("rg", "b11", "T-:8", 10000)), power: true, m: ["V", "c12", "T-:20"] }, { m: ["V", "c10", "T-:20"] }],
  "o-m-tl071": [{ parts: add(U("u", 10, "tl071"), W("vp", "j11", "T+:11"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:14", 10000), W("fb", "h12", "b11")), power: true, m: ["V", "i12", "T-:20"] }],
  "o-m-inverseur": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:15", 10000),
    R("s1", "T+:5", "a5", 10000), R("s2", "b5", "T-:5", 6800), R("ri", "c5", "a11", 10000), R("rf", "b11", "a10", 22000)), power: true, m: ["V", "c12", "T-:20"] }, { m: ["V", "c10", "T-:20"] }],
  "o-m-source": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:15", 2200),
    Q("q", "a20", "a22"), W("ob", "b10", "b21"), W("fb", "b20", "b11"), R("re", "c20", "T-:19", 100), L("d", "T+:23", "b22", "rouge")), power: true, m: ["V", "d20", "T-:20"] }],
  "o-m-oscillateur": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("ra", "T+:14", "a12", 100000), R("rb", "b12", "T-:15", 100000), R("rc", "c12", "c10", 100000),
    R("rt", "d10", "d11", 100000), C("c", "c11", "T-:11", 10e-6), R("rl", "a10", "a5", 1000), L("d", "b5", "T-:4", "vert")), power: true, run: 6 }],
  "o-m-alim": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 22000), R("r2", "b12", "T-:15", 10000),
    Q("q", "a20", "a22"), W("ob", "b10", "b21"), W("c", "b22", "T+:22"), R("f1", "b20", "b11", 10000), R("f2", "c11", "T-:8", 10000), R("rl", "c20", "T-:19", 220)), power: true, m: ["V", "d20", "T-:20"] }],
  "o-m-dynamique": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 47000), R("r2", "b12", "T-:15", 3300), R("rf", "a10", "a11", 100000), R("rg", "b11", "T-:8", 10000)), power: true, m: ["V", "c10", "T-:20"] }],
  "st-m-mixage": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:15", 10000),
    R("ra", "T+:8", "c11", 22000), R("rb", "d11", "T-:9", 10000), R("rf", "b11", "a10", 10000)), power: true, m: ["V", "a11", "T-:20"] }, { m: ["V", "c10", "T-:20"] }],
  "st-m-ligne": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("c1", "T+:2", "a2", 1000), R("c2", "b2", "T-:3", 2200), R("f1", "T+:4", "a4", 1000), R("f2", "b4", "T-:5", 1000),
    R("r1", "c4", "c11", 10000), R("rf", "b11", "a10", 22000), R("r3", "c2", "a12", 10000), R("r4", "b12", "T-:14", 22000)), power: true, m: ["V", "c10", "T-:20"] }],
  "st-m-tonalite": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r", "h3", "a12", 10000), C("c", "b12", "T-:14", 10e-9), W("fb", "b10", "b11")), scope: ["c10", "T-:20"], power: true, run: 0.12 }],
  "st-m-vumetre": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("p1", "T+:16", "a16", 10000), R("p2", "b16", "T-:17", 10000), W("l1", "c16", "c12"), W("l2", "d16", "g13"),
    R("h1", "T+:20", "a20", 10000), R("h2", "b20", "b22", 10000), R("h3", "c22", "T-:22", 10000), W("ta", "d22", "c11"), W("tb", "c20", "g12"),
    R("ra", "a10", "a5", 1000), L("dv", "b5", "T-:4", "vert"), R("rb", "h11", "h5", 1000), L("dr", "i5", "T-:3", "rouge")), power: true, m: ["V", "d12", "T-:20"] }],
  // Triangle : sortie B = L11, entrée − B = L12, entrée + B = L13.
  "o-m-triangle": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:15", 10000), W("m", "c12", "j12"),
    R("ri", "j11", "a11", 1e6), C("c", "b11", "b10", 470e-9), R("rs", "c10", "j13", 10000), R("rp", "i11", "i13", 22000)), scope: ["d10", "T-:20"], power: true, run: 12 }],
  // Niveau 4 · échelle complète.
  "o-m-hysteresis": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:15", 10000), R("rh", "c12", "c10", 47000), R("rl", "a10", "a5", 470), L("d", "b5", "T-:4", "rouge"), W("in", "d11", "T-:11")), power: true, m: ["V", "d12", "T-:20"] },
    { parts: (ps) => [...del("in")(ps), W("in", "d11", "T+:11")] }, { m: ["V", "d12", "T-:20"] }],
  "o-m-continu": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 22000), R("r2", "b12", "T-:15", 3300), R("rf", "a10", "a11", 100000), R("rg", "b11", "T-:8", 10000)), power: true, m: ["V", "c10", "T-:20"] },
    { parts: (ps) => [...del("rg")(ps), R("rg", "b11", "a6", 10000), C("c", "b6", "T-:7", 10e-6)] }, { m: ["V", "c10", "T-:20"] }],
  "st-m-deux-voies": [{ parts: add(R("ra", "T+:3", "a8", 10000), R("rl", "b8", "T-:9", 10000)), power: true, m: ["V", "c8", "T-:14"] }, { parts: add(R("rb", "d8", "T-:10", 4700)) }, { m: ["V", "c8", "T-:14"] }],
  "st-m-console": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:15", 10000), R("ra", "T+:8", "c11", 22000), R("rb", "d11", "T-:9", 10000), R("rf", "b11", "a10", 10000),
    W("m", "c12", "j13"), R("ri", "c10", "j12", 10000), R("rfb", "i11", "i12", 10000)), power: true, m: ["V", "d10", "T-:20"] }, { m: ["V", "h11", "T-:20"] }],
  "st-m-ecart": [{ parts: add(R("c1", "T+:2", "a2", 1000), R("c2", "b2", "T-:3", 2200), R("f1", "T+:4", "a4", 1000), R("f2", "b4", "T-:5", 1000)), power: true, m: ["V", "c2", "T-:20"] }, { m: ["V", "c4", "T-:20"] }, { m: ["V", "d2", "d4"] }],
  "st-m-commun": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("p1", "T+:4", "a4", 1000), R("p2", "b4", "T-:5", 1000), R("r1", "c4", "c11", 10000), R("rf", "b11", "a10", 22000), R("r3", "d4", "a12", 10000), R("r4", "b12", "T-:14", 22000)), power: true, m: ["V", "c10", "T-:20"] },
    { parts: (ps) => [...del("rf")(ps), R("rf", "b11", "a10", 10000)] }, { m: ["V", "c10", "T-:20"] }, { parts: (ps) => [...del("rf")(ps), R("rf", "b11", "a10", 22000)] }],
  "st-m-sallen": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "h3", "a6", 4700), R("r2", "b6", "a12", 4700), C("c1", "c6", "c10", 22e-9), C("c2", "b12", "T-:14", 10e-9), W("fb", "b10", "b11")), scope: ["d10", "T-:20"], power: true, run: 0.12 }],
  "st-m-diode": [{ parts: add(R("r1", "T+:3", "a8", 10000), R("r2", "b8", "T-:9", 2200), D("d", "c8", "c13"), R("rl", "d13", "T-:14", 10000)), power: true, m: ["V", "e8", "T-:20"] }, { m: ["V", "e13", "T-:20"] }],
  "st-m-sans-seuil": [{ parts: add(U("u", 10), W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13"), R("r1", "T+:14", "a12", 10000), R("r2", "b12", "T-:15", 1000), D("d", "b10", "b5"), R("rl", "c5", "T-:4", 10000), W("fb", "d5", "b11")), power: true, m: ["V", "c12", "T-:20"] }, { m: ["V", "e5", "T-:20"] }, { m: ["V", "c10", "T-:20"] }],
  "o-m-cadence": [{ parts: (ps) => [...del("rt")(ps), R("rt", "d10", "d11", 47000)], power: true, run: 6 }],
  "st-m-depannage": [{ power: true, m: ["V", "d12", "T-:20"] }, { m: ["V", "d11", "T-:20"] }, { parts: (ps) => [...del("rf", "rg")(ps), R("rf", "a10", "a11", 22000), R("rg", "b11", "T-:8", 10000)] }, { m: ["V", "d12", "T-:20"] }, { m: ["V", "c10", "T-:20"] }],
};

function play(id: string) {
  const mo = MONTAGES.find((x) => x.id === id)!;
  let board: Board = { parts: mo.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true, gen: mo.gen, pileOhms: mo.pileOhms };
  const log: Measure[] = [];
  const bench = new LiveBench();
  const scope: ScopeProbes = { tip: null, gnd: null };
  let live = null;
  for (const s of SOLUTIONS[id]) {
    if (s.parts) board = { ...board, parts: s.parts(board.parts) };
    if (s.power !== undefined) board = { ...board, power: s.power };
    if (s.scope) [scope.tip, scope.gnd] = s.scope;
    if (s.run) {
      for (let k = 0; k < Math.round(s.run / 0.06); k++) {
        live = bench.tick(board, { scope, span: 0.06, maxSteps: 5000 });
        expect(live.short, `${id} : court-circuit`).toBe(false);
        for (const p of board.parts) expect(live.parts[p.id]?.burnt ?? false, `${id} : ${p.id} détruit`).toBe(false);
      }
      continue;
    }
    const sim = simulate(board);
    expect(sim.short, `${id} : court-circuit`).toBe(false);
    for (const p of board.parts) expect(sim.parts[p.id]?.burnt ?? false, `${id} : ${p.id} grillée`).toBe(false);
    if (s.m) {
      const [mode, red, black] = s.m;
      const r = measure(board, mode, red, black);
      log.push({ mode, red, black, value: r.value, power: board.power });
    }
  }
  return mo.checks({ board, sim: live ?? simulate(board), log, events: bench.events, scope: { ...scope, stats: bench.stats(board) } });
}

describe("montages de l'établi", () => {
  it("chaque montage a une difficulté et une solution", () => {
    expect(MONTAGES.length).toBeGreaterThanOrEqual(15);
    for (const m of MONTAGES) {
      expect(["facile", "moyen", "difficile"]).toContain(m.difficulty);
      expect(SOLUTIONS[m.id], m.id).toBeDefined();
    }
    expect(new Set(MONTAGES.map((m) => m.id)).size).toBe(MONTAGES.length);
  });
  it("chaque résistance du bac ou de la plaque de départ a ses anneaux (sinon la page ne se dessine pas)", () => {
    for (const m of MONTAGES) for (const ohms of [...(Array.isArray(m.tray.resistors) ? m.tray.resistors : []), ...m.start.filter((p) => p.kind === "resistor" && !p.role && p.ohms).map((p) => p.ohms!)]) expect(() => colorBands(ohms), `${m.id} : ${ohms} Ω`).not.toThrow();
  });
  it.each(MONTAGES.map((m) => m.id))("%s se réussit", (id) => {
    const checks = play(id);
    expect(checks.filter((c) => !c.ok).map((c) => c.label)).toEqual([]);
  });
  it("le montage à vide ne valide rien", () => {
    for (const m of MONTAGES) {
      const board: Board = { parts: m.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true };
      expect(m.checks({ board, sim: simulate(board), log: [] }).every((c) => c.ok), m.id).toBe(false);
    }
  });
  it("erreurs typiques sur l'établi dans le temps", () => {
    const failing = (id: string, steps: Step[]) => {
      SOLUTIONS[`__${id}`] = steps;
      const mo = MONTAGES.find((x) => x.id === id)!;
      MONTAGES.push({ ...mo, id: `__${id}` });
      try { return play(`__${id}`).filter((c) => !c.ok).map((c) => c.label); } finally { MONTAGES.pop(); delete SOLUTIONS[`__${id}`]; }
    };
    // Lissage trop faible : 100 µF laisse 2 V d'ondulation.
    expect(failing("redresseur-oscillo", [{ parts: add(D("d", "T+:2", "a5"), C("c", "b5", "T-:5", 100e-6), R("r", "c5", "T-:7", 1000)), scope: ["d5", "T-:20"], power: true, run: 0.5 }])).toContain("Ondulation sous 1 V");
    // Sans condensateur, la LED s'éteint net.
    expect(failing("condo-remanence", [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 1000), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true, run: 0.3 }, { power: false, run: 0.3 }])).toContain("Elle reste allumée après la coupure");
    // Constante de temps trop courte : la charge est instantanée à l'écran.
    expect(failing("rc-oscillo", [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b8", 1000), C("c", "c8", "T-:9", 10e-6)), scope: ["d8", "T-:20"] }, { power: true, run: 1 }])).toContain("Courbe de charge vue à l'écran");
  });
  it("pièges du relais sur l'établi", () => {
    const fail = (id: string, parts: Part[]) => {
      const mo = MONTAGES.find((x) => x.id === id)!;
      const board: Board = { parts, power: true, volts: 9, supply: true };
      return mo.checks({ board, sim: simulate(board), log: [] }).filter((c) => !c.ok).map((c) => c.label);
    };
    const k = (rating: number): Part => ({ id: "k", kind: "relay", a: "e10", b: "f10", rating });
    const bz: Part = { id: "bz", kind: "resistor", role: "buzzer", a: "j13", b: "T-:13" };
    const cmd = [W("w2", "T-:3", "j10"), W("w3", "T+:4", "a13"), bz];
    // Sans diode de roue libre, ou avec un relais 24 V qui ne colle pas.
    expect(fail("relais-etabli", [k(9), W("w1", "T+:2", "a10"), ...cmd])).toEqual(["Diode de roue libre aux bornes de la bobine, cathode côté +"]);
    expect(fail("relais-etabli", [k(24), W("w1", "T+:2", "a10"), D("d", "h10", "c10"), ...cmd])).toContain("Le relais colle sous tension");
    // Buzzer branché directement sur la pile : il sonne, mais pas par le contact.
    expect(fail("relais-etabli", [k(9), W("w1", "T+:2", "a10"), D("d", "h10", "c10"), W("w2", "T-:3", "j10"), { ...bz, a: "T+:13" }])).toContain("Le buzzer sonne par le contact du relais");
    // Alarme : une CTN de 10 kΩ ne fait jamais coller le relais ; sans CTN, il colle déjà à 25 °C.
    const ctn = (ohms: number): Part => ({ id: "t", kind: "resistor", role: "ctn", ohms, a: "T+:2", b: "a10" });
    expect(fail("alarme-chaud-etabli", [k(9), ctn(10000), D("d", "h10", "c10"), ...cmd])).toContain("À 60 °C, le relais colle et le buzzer sonne");
    expect(fail("alarme-chaud-etabli", [k(9), W("w1", "T+:2", "a10"), D("d", "h10", "c10"), ...cmd])).toContain("À 25 °C, l'alarme se tait");
  });
  it("pièges des AOP sur l'établi", () => {
    const pw = [W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13")];
    // Un MCP6002 (6 V au plus) sur la pile 9 V claque ; un LM358 alimenté à l'envers aussi.
    expect(simulate({ parts: [U("u", 10, "mcp6002"), ...pw], power: true, volts: 9, supply: true }).parts.u.burnt).toBe(true);
    expect(simulate({ parts: [U("u", 10), W("vp", "j10", "T-:10"), W("vn", "a13", "T+:13")], power: true, volts: 9, supply: true }).parts.u.burnt).toBe(true);
    // Oscillateur sans réaction positive : la LED ne clignote pas.
    SOLUTIONS.__osc = [{ parts: add(U("u", 10), ...pw, R("ra", "T+:14", "a12", 100000), R("rb", "b12", "T-:15", 100000), R("rt", "d10", "d11", 100000), C("c", "c11", "T-:11", 10e-6), R("rl", "a10", "a5", 1000), L("d", "b5", "T-:4", "vert")), power: true, run: 6 }];
    MONTAGES.push({ ...MONTAGES.find((x) => x.id === "o-m-oscillateur")!, id: "__osc" });
    try { expect(play("__osc").filter((c) => !c.ok).map((c) => c.label)).toContain("Au moins trois éclats de la LED"); } finally { MONTAGES.pop(); delete SOLUTIONS.__osc; }
    // Trop de gain : la sortie colle au plafond.
    SOLUTIONS.__dyn = [{ parts: add(U("u", 10), ...pw, R("r1", "T+:14", "a12", 47000), R("r2", "b12", "T-:15", 3300), R("rf", "a10", "a11", 220000), R("rg", "b11", "T-:8", 10000)), power: true, m: ["V", "c10", "T-:20"] }];
    MONTAGES.push({ ...MONTAGES.find((x) => x.id === "o-m-dynamique")!, id: "__dyn" });
    try { expect(play("__dyn").filter((c) => !c.ok).map((c) => c.label)).toContain("AOP en zone linéaire (entrées égales, pas d'écrêtage)"); } finally { MONTAGES.pop(); delete SOLUTIONS.__dyn; }
  });
  it("un électrolytique à l'envers éclate", () => {
    const board: Board = { parts: [C("c", "T-:3", "T+:4", 1000e-6)], power: true, volts: 9, supply: true };
    const bench = new LiveBench();
    const s = bench.tick(board);
    expect(s.parts.c.burnt).toBe(true);
  });
});
