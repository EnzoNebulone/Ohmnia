import { describe, expect, it } from "vitest";
import { botBoard, botPlan, canPlay, famillesOf, genererBot, genererSujet, primeOf, signature, trayOf } from "./versus";
import { ITEM } from "@/content/boutique";
import { boardRig, gradeChallenge } from "./challenge";
import { GABARITS } from "./gabarits";
import type { Board, Part } from "./breadboard";
import { Plaque } from "./plaque";
import { alim, VS_RESISTORS } from "./gabarits/outils";

const base = new Set(["pile", "resistance", "led", "inter"]);
const tout = new Set([...base, "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr"]);

describe("mode versus", () => {
  it("il faut des résistances et des LED pour jouer", () => {
    expect(canPlay(new Set(["pile"]))).toBe(false);
    expect(genererSujet(new Set(["pile"]), 1)).toBeNull();
    expect(famillesOf(base)).toEqual(["feux", "guirlande"]);
    expect(famillesOf(base, 0.8)).toContain("pupitre");
    expect(famillesOf(tout)).toContain("alarme");
  });
  it("chaque sujet tiré a un corrigé qui passe toute la correction, à tous les rangs", () => {
    for (let seed = 1; seed <= 40; seed++) {
      for (const u of [base, tout]) for (const diff of [0, 0.5, 1]) {
        const s = genererSujet(u, seed, { diff })!;
        expect(s, `seed ${seed}`).not.toBeNull();
        const fails = gradeChallenge(s.challenge, boardRig(s.solution)).filter((c) => !c.ok);
        expect(fails.map((c) => c.text), `${s.famille} ${seed}`).toEqual([]);
      }
    }
  });
  it("le sujet n'utilise que les cartes débloquées", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = genererSujet(base, seed)!;
      for (const p of s.solution.parts) expect(["wire", "resistor", "led"]).toContain(p.kind);
      expect(s.solution.parts.some((p) => p.role)).toBe(false);
    }
    expect(trayOf(base).extras).toEqual(["inter"]);
  });
  it("le sujet est reproductible par sa graine", () => {
    expect(JSON.stringify(genererSujet(tout, 7))).toBe(JSON.stringify(genererSujet(tout, 7)));
  });
  it("le bot câble tout le corrigé, et un bot haut classé va plus vite", () => {
    const s = genererSujet(tout, 3)!;
    const bots = [genererBot(5, 0), genererBot(5, 900), genererBot(5, 2100)];
    const plans = bots.map((b) => botPlan(s, b, 11));
    for (const p of plans) {
      const end = botBoard(p, 1e9);
      expect(end.done && end.power).toBe(true);
      expect(end.parts.map((x) => x.id).sort()).toEqual(s.solution.parts.map((x) => x.id).sort());
    }
    expect(plans[2].at(-1)!.t).toBeLessThan(plans[1].at(-1)!.t);
    expect(plans[1].at(-1)!.t).toBeLessThan(plans[0].at(-1)!.t);
    expect(primeOf(s, bots[2])).toBeGreaterThan(primeOf(s, bots[0]));
  });
  it("les sujets grossissent avec le rang", () => {
    const parts = (diff: number) => { let n = 0; for (let seed = 1; seed <= 30; seed++) n += genererSujet(tout, seed, { diff })!.challenge.size.parts; return n / 30; };
    expect(parts(1)).toBeGreaterThan(parts(0) * 1.3);
  });
  it("un sujet déjà vu n'est pas retiré", () => {
    const a = genererSujet(base, 42)!;
    const b = genererSujet(base, 42, { avoid: [signature(a)] })!;
    expect(signature(b)).not.toBe(signature(a));
    // 40 matchs d'affilée avec l'historique : jamais deux fois le même sujet.
    for (const diff of [0, 0.5, 1]) {
      const vus: string[] = [];
      for (let seed = 1; seed <= 40; seed++) vus.push(signature(genererSujet(tout, seed * 7919, { diff, avoid: vus })!));
      expect(new Set(vus).size, `diff ${diff}`).toBe(40);
    }
  });
  it("chaque bot est généré dans le catalogue, avec un rang proche", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const b = genererBot(seed, 1000);
      expect(Math.abs(b.points - 1000)).toBeLessThan(60);
      for (const [slot, id] of Object.entries(b.look)) if (slot !== "forme") expect(ITEM[id as string]?.slot, `${slot} ${id}`).toBe(slot);
      for (const [slot, id] of Object.entries(b.setup)) expect(ITEM[id]?.slot).toBe(slot);
    }
    expect(JSON.stringify(genererBot(9, 300))).toBe(JSON.stringify(genererBot(9, 300)));
    expect(genererBot(9, 300).nom).not.toBe(genererBot(10, 300).nom + "x");
  });
});

describe("versus : familles", () => {
  it("l'alarme de chaleur se tire et se corrige quand ses cartes sont là", () => {
    const u = new Set(["pile", "resistance", "led", "diode", "fusible", "buzzer", "ctn", "relais"]);
    for (let seed = 1; seed <= 10; seed++) {
      const s = genererSujet(u, seed, "alarme")!;
      expect(s.famille).toBe("alarme");
      expect(gradeChallenge(s.challenge, boardRig(s.solution)).filter((c) => !c.ok)).toEqual([]);
    }
  });
  it("les familles de la v4.45 : chaque composant des niveaux 1 et 2 a son sujet", () => {
    const n2 = new Set([...tout, "inverseur", "lampe", "moteur", "bc547", "bc557", "bd139"]);
    for (const f of ["baie", "regulee", "crepuscule", "ventilation"] as const) {
      expect(famillesOf(n2, 0.8), f).toContain(f);
      const vus = new Set<string>();
      for (let seed = 1; seed <= 24; seed++) {
        const s = genererSujet(n2, seed, { famille: f, diff: (seed % 5) / 4 })!;
        expect(s?.famille, `${f} ${seed}`).toBe(f);
        expect(gradeChallenge(s.challenge, boardRig(s.solution)).filter((c) => !c.ok).map((c) => c.text), `${f} ${seed}`).toEqual([]);
        for (const p of s.solution.parts) vus.add(p.role ?? p.model ?? p.kind);
        vus.add(s.challenge.title);
      }
      if (f === "baie") for (const k of ["inverseur", "inter", "lampe", "moteur"]) expect(vus, k).toContain(k);
      if (f === "crepuscule") for (const k of ["bc547", "bc557", "ldr", "La veilleuse automatique", "Le témoin de jour"]) expect(vus, k).toContain(k);
      if (f === "ventilation") for (const k of ["bd139", "moteur", "inter"]) expect(vus, k).toContain(k);
    }
    // Un BC547 à la place du BD139 grille sous le courant du moteur.
    const s = genererSujet(n2, 3, "ventilation")!;
    const bad = { ...s.solution, parts: s.solution.parts.map((p) => (p.model === "bd139" ? { ...p, model: "bc547" as const, a: p.b, b: p.a } : p)) };
    expect(gradeChallenge(s.challenge, boardRig(bad)).some((c) => !c.ok)).toBe(true);
    expect(trayOf(n2).transistors).toEqual(["bc547", "bc557", "bd139"]);
  });
});

describe("versus : gabarits et signaux (v4.46)", () => {
  const signaux = new Set([...tout, "condensateur", "bobine", "gbf", "oscillo", "ecouteur", "hp8"]);
  const tous = new Set([...signaux, "inverseur", "lampe", "moteur", "bc547", "bc557", "bd139", "bd140", "schottky", "2n7000", "bs250", "j113", "irlz44n", "lm358", "tl071", "mcp6002"]);
  const fails = (s: { challenge: Parameters<typeof gradeChallenge>[0] }, b: Board) => gradeChallenge(s.challenge, boardRig(b)).filter((c) => !c.ok).map((c) => c.text);
  const sans = (b: Board, f: (p: Part) => boolean) => ({ ...b, parts: b.parts.filter((p) => !f(p)) });

  it("chaque gabarit inscrit se tire et son corrigé passe, du Cuivre à la Légende", () => {
    for (const g of GABARITS) {
      expect(famillesOf(tous, 0.8), g.famille).toContain(g.famille);
      const vus = new Set<string>();
      for (let seed = 1; seed <= 8; seed++) for (const diff of [0, 0.5, 1].filter((d) => g.poids(tous, d) > 0)) {
        const s = genererSujet(tous, seed * 31, { famille: g.famille, diff })!;
        expect(s?.famille, `${g.famille} ${seed} ${diff}`).toBe(g.famille);
        expect(fails(s, s.solution), `${g.famille} ${seed} ${diff}`).toEqual([]);
        vus.add(signature(s));
      }
      expect(vus.size, `${g.famille} : sujets distincts`).toBeGreaterThan(["ecoute", "accord", "liaison", "lissage", "minuterie"].includes(g.famille) ? 5 : 2);
    }
    }, 60_000);

  it("les 6 composants « dans le temps » ont tous leur sujet", () => {
    const vus = new Set<string>();
    for (const f of ["ecoute", "accord", "liaison", "lissage", "minuterie"]) for (let seed = 1; seed <= 6; seed++) {
      const s = genererSujet(signaux, seed, { famille: f, diff: 0.5 })!;
      for (const p of s.solution.parts) vus.add(p.kind === "resistor" && p.role === "ecouteur" ? ((p.ohms ?? 32) <= 16 ? "hp8" : "ecouteur") : p.kind);
      if (s.gen?.label.startsWith("GBF") || s.gen?.label.startsWith("Antenne") || s.gen?.label.startsWith("Ampli")) vus.add("gbf");
      if (s.scope) vus.add("oscillo");
    }
    for (const k of ["capacitor", "inductor", "gbf", "oscillo", "ecouteur", "hp8"]) expect(vus, k).toContain(k);
    expect(trayOf(signaux, true).extras).toEqual(expect.arrayContaining(["ecouteur:2000", "ecouteur:32", "ecouteur:8"]));
    expect(trayOf(signaux, true).inductors?.length).toBe(3);
    // Sans les cartes, aucun de ces sujets.
    expect(famillesOf(tout, 1)).not.toContain("ecoute");
  });

  it("la correction dans le temps refuse les montages faux", () => {
    for (let seed = 1; seed <= 4; seed++) {
      // Écoute et accord : sans le condensateur, plus de filtre.
      for (const f of ["ecoute", "accord", "lissage", "minuterie"]) {
        const s = genererSujet(signaux, seed, { famille: f, diff: 0.5 })!;
        expect(fails(s, sans(s.solution, (p) => p.kind === "capacitor")).length, `${f} sans condensateur`).toBeGreaterThan(0);
      }
      const l = genererSujet(signaux, seed, { famille: "liaison", diff: 0.5 })!;
      const cap = l.solution.parts.find((p) => p.kind === "capacitor")!;
      // Haut-parleur en direct : le continu passe dans sa bobine.
      const direct = { ...l.solution, parts: [...sans(l.solution, (p) => p.kind === "capacitor").parts, { id: "w", kind: "wire" as const, a: cap.a, b: cap.b }, { ...cap, a: "j30", b: "j31" }] };
      expect(fails(l, direct).join(" "), "liaison directe").toMatch(/continu/);
      // Électrolytique à l'envers : il claque.
      const envers = { ...l.solution, parts: l.solution.parts.map((p) => (p === cap ? { ...p, a: p.b, b: p.a } : p)) };
      expect(fails(l, envers).length, "électrolytique à l'envers").toBeGreaterThan(0);
      // Trop petit condensateur : le son ne passe plus.
      const petit = { ...l.solution, parts: l.solution.parts.map((p) => (p === cap ? { ...p, farads: 10e-6 } : p)) };
      expect(fails(l, petit).length, "liaison 10 µF").toBeGreaterThan(0);
    }
  });

  it("les sujets « signaux » portent leur générateur et l'oscilloscope quand la carte est là", () => {
    const s = genererSujet(signaux, 5, "ecoute")!;
    expect(s.gen?.wave.others?.length).toBe(1);
    expect(s.scope?.sur).toBe("ecouteur");
    const sansOscillo = new Set([...signaux].filter((k) => k !== "oscillo"));
    expect(genererSujet(sansOscillo, 5, "ecoute")!.scope).toBeUndefined();
  });

  it("les 3 dernières cartes : BD140, potentiomètre et Schottky ont leur sujet", () => {
    const vus = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const v = genererSujet(tous, seed, { famille: "ventilation", diff: 0.5 })!;
      for (const p of v.solution.parts) if (p.model) vus.add(p.model);
    }
    expect(vus).toContain("bd140");
    expect(trayOf(tous).transistors).toContain("bd140");
    for (let seed = 1; seed <= 4; seed++) {
      // Variateur : sans la résistance de garde, la LED grille à fond.
      const v = genererSujet(tous, seed, { famille: "variateur", diff: 0.5 })!;
      expect(v.solution.parts.some((p) => p.role === "pot")).toBe(true);
      const garde = v.solution.parts.find((p) => p.kind === "resistor" && !p.role && p.a.match(/[a-e]6$/))!;
      const sansGarde = { ...v.solution, parts: [...sans(v.solution, (p) => p === garde).parts, { id: "w", kind: "wire" as const, a: garde.a, b: garde.b }] };
      expect(fails(v, sansGarde).length, "variateur sans garde").toBeGreaterThan(0);
      // Protection : sans la Schottky, le condensateur claque pile à l'envers.
      const k = genererSujet(tous, seed, { famille: "protection", diff: 0.5 })!;
      const dio = k.solution.parts.find((p) => p.schottky)!;
      const nue = { ...k.solution, parts: [...sans(k.solution, (p) => p === dio).parts, { id: "w", kind: "wire" as const, a: dio.a, b: dio.b }, { ...dio, a: "j38", b: "j39" }] };
      expect(fails(k, nue).join(" "), "protection absente").toMatch(/détruit/);
      expect(k.tray.caps?.length).toBeGreaterThan(0);
    }
    expect(trayOf(tous).extras).toContain("schottky");
  });
});


describe("versus : les FET du niveau 3 (v4.49)", () => {
  const cartes = new Set(["resistance", "led", "diode", "inter", "moteur", "2n7000", "bs250", "j113", "irlz44n", "lm358"]);
  const fails = (s: { challenge: Parameters<typeof gradeChallenge>[0] }, b: Board) => gradeChallenge(s.challenge, boardRig(b)).filter((c) => !c.ok).map((c) => c.text);

  it("chaque carte FET met sa pièce au bac et ouvre sa famille", () => {
    expect(trayOf(cartes).transistors).toEqual(["nmos", "pmos", "njfet", "irlz44n"]);
    expect(trayOf(new Set(["resistance", "led"])).transistors).toBeUndefined();
    const f = famillesOf(cartes, 0.8);
    for (const k of ["veille", "general", "constant", "accord-fet"]) expect(f).toContain(k);
    expect(famillesOf(new Set(["resistance", "led", "inter", "moteur", "diode"]), 0.8)).not.toContain("accord-fet");
  });

  it("un 2N7000 à la place de l'IRLZ44N grille sous le moteur", () => {
    const s = genererSujet(cartes, 11, { famille: "accord-fet", diff: 0.5 })!;
    const q = s.solution.parts.find((p) => p.fetModel === "irlz44n")!;
    // Même brochage logique en TO-92 (source, grille, drain) sur trois colonnes libres, câblé aux mêmes nœuds.
    const col = (h: string) => Number(h.slice(1));
    const g = col(q.a), sCol = col(q.b), dCol = g + 1;
    const p = new Plaque("t");
    p.tri({ kind: "transistor", fet: "nmos" }, 34, "L").wire("L34", `L${sCol}`).wire("L35", `L${g}`).wire("L36", `L${dCol}`);
    const b = { ...s.solution, parts: [...s.solution.parts.filter((x) => x !== q), ...p.parts] };
    expect(fails(s, b).join(" ")).toMatch(/détruit/);
  });

  it("le voyant constant refuse une simple résistance", () => {
    for (const seed of [3, 5, 9]) {
      const s = genererSujet(cartes, seed, { famille: "constant", diff: 0 })!;
      const led = s.solution.parts.find((p) => p.kind === "led")!;
      for (const ohms of VS_RESISTORS) {
        const pl = alim(new Plaque("r"), false).r(ohms, "B+", "L30").led(led.color!, "L30", "L31").wire("L31", "B-", "#222");
        const b = { ...s.solution, parts: pl.parts };
        expect(fails(s, b).length, `${seed} ${ohms}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("versus : les AOP du niveau 4 (v4.52)", () => {
  const cartes = new Set(["resistance", "led", "inter", "pot", "lm358", "tl071", "mcp6002"]);
  const fails = (s: { challenge: Parameters<typeof gradeChallenge>[0] }, b: Board) => gradeChallenge(s.challenge, boardRig(b)).filter((c) => !c.ok).map((c) => c.text);

  it("les cartes AOP mettent leurs boîtiers au bac et ouvrent leurs familles", () => {
    expect(trayOf(cartes).opamps).toEqual(["lm358", "tl071", "mcp6002"]);
    expect(trayOf(new Set(["resistance", "led"])).opamps).toBeUndefined();
    const f = famillesOf(cartes, 0.8);
    for (const k of ["antenne", "vumetre"]) expect(f).toContain(k);
    // Sans LM358, pas de sujet AOP : le MCP6002 ne tient pas la pile 9 V.
    expect(famillesOf(new Set(["resistance", "led", "inter", "pot", "mcp6002"]), 0.8)).not.toContain("antenne");
  });

  it("un MCP6002 à la place du LM358 claque sur la pile", () => {
    const s = genererSujet(cartes, 5, { famille: "antenne", diff: 0.2 })!;
    const b = { ...s.solution, parts: s.solution.parts.map((p) => (p.kind === "opamp" ? { ...p, op: "mcp6002" as const } : p)) };
    expect(fails(s, b).length).toBeGreaterThan(0);
  });

  it("le voyant « À l'antenne » branché directement sur l'interrupteur est refusé", () => {
    const s = genererSujet(cartes, 9, { famille: "antenne", diff: 0 })!;
    const led = s.solution.parts.find((p) => p.kind === "led")!;
    const pl = alim(new Plaque("d"), false).add({ kind: "resistor", role: "inter", closed: false }, "B+", "H30").r(470, "H30", "L30").led(led.color!, "L30", "L31").wire("L31", "B-", "#222");
    expect(fails(s, { ...s.solution, parts: pl.parts }).length).toBeGreaterThan(0);
  });
});
