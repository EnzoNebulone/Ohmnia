import { describe, expect, it } from "vitest";
import { appliquerPiege, genererMatch, poidsEpreuves, tacheFaite } from "./epreuves";
import { botBoard, botPlan, botProgress, genererBot, signature } from "./versus";
import { boardRig, gradeChallenge } from "./challenge";
import { measure, neuve, stripOf, type Board } from "./breadboard";

const tout = new Set(["pile", "resistance", "led", "inter", "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr"]);
const base = new Set(["pile", "resistance", "led"]);
const ok = (s: { challenge: Parameters<typeof gradeChallenge>[0] }, b: Board) => gradeChallenge(s.challenge, boardRig(b)).every((c) => c.ok);
const nonFil = (b: Board) => b.parts.filter((p) => p.kind !== "wire").length;

describe("épreuves du versus", () => {
  it("dépannage : la plaque livrée rate la fiche, le corrigé la passe, et le bot répare tout", () => {
    for (let seed = 1; seed <= 25; seed++) for (const diff of [0, 0.5, 1]) {
      const s = genererMatch(tout, seed, { diff, epreuve: "depannage" })!;
      expect(s.epreuve, `seed ${seed}`).toBe("depannage");
      expect(ok(s, { ...s.solution, parts: s.start! })).toBe(false);
      expect(ok(s, s.solution)).toBe(true);
      const plan = botPlan(s, genererBot(seed, 900), seed);
      const end = botBoard(plan, 1e9);
      expect(end.parts.map((p) => p.id).sort()).toEqual(s.solution.parts.map((p) => p.id).sort());
      expect(botProgress(plan, 1e9).fait).toBe(botProgress(plan, 1e9).total);
    }
  });
  it("dépannage (v4.144) : après la méthode du dépanneur, des pannes cachées ; les pièces neuves réparent la plaque", () => {
    const u = new Set([...tout, "condensateur", "bc547", "lecon:10D"]);
    let cachees = 0;
    for (let seed = 1; seed <= 30; seed++) for (const diff of [0.3, 1]) {
      const s = genererMatch(u, seed, { diff, epreuve: "depannage" })!;
      if (s.epreuve !== "depannage") continue;
      const start = s.start!;
      expect(ok(s, { ...s.solution, parts: start }), `seed ${seed}`).toBe(false);
      for (const p of start.filter((x) => x.panne && x.panne !== "visible")) {
        cachees++;
        // La pièce fautive a l'air de la bonne : seul son identifiant et sa panne changent.
        const bonne = s.solution.parts.find((x) => `${x.id}f` === p.id)!;
        expect({ ...neuve(p), id: bonne.id }, `seed ${seed} ${p.id}`).toEqual(bonne);
      }
      // Changer chaque pièce en panne par une neuve, et reposer un fil manquant, répare la plaque.
      const neuf = start.map((x) => (x.panne ? neuve(x) : x));
      const manquants = s.solution.parts.filter((x) => !neuf.some((y) => y.id === x.id || y.id === `${x.id}f`));
      expect(ok(s, { ...s.solution, parts: [...neuf, ...manquants] }), `seed ${seed} réparée`).toBe(true);
    }
    expect(cachees).toBeGreaterThan(10);
  });
  it("mesure : chaque relevé est faisable au multimètre sur la plaque livrée", () => {
    let n = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const s = genererMatch(base, seed, { diff: 0.6, epreuve: "mesure" })!;
      if (s.epreuve !== "mesure") continue;
      n++;
      expect(s.taches!.length).toBeGreaterThanOrEqual(2);
      const on: Board = { ...s.solution, parts: s.start!, power: true, volts: 9 };
      for (const t of s.taches!) {
        if (t.mode === "A") { expect(t.attendu).toBeGreaterThan(1); continue; }
        // Une sonde sur chaque bande : on prend un trou libre ou non, seule la bande compte.
        const hole = (strip: string) => s.start!.flatMap((p) => [p.a, p.b]).find((h) => stripOf(h) === strip)!;
        const board = t.mode === "V" ? on : { ...on, power: false };
        const m = measure(board, t.mode, hole(t.strips[0]), hole(t.strips[1]));
        expect(tacheFaite(t, { mode: t.mode, red: hole(t.strips[0]), black: hole(t.strips[1]), value: m.value, power: board.power }), `${t.texte} ${m.display} vs ${t.attendu}`).toBe(true);
      }
      expect(botPlan(s, genererBot(1, 0), 1).filter((x) => x.kind === "mesure").length).toBe(s.taches!.length);
    }
    expect(n).toBeGreaterThan(15);
  });
  it("optimisation : la version livrée consomme trop, le corrigé tient le budget et le plafond de pièces", () => {
    let n = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const s = genererMatch(tout, seed, { diff: 0.7, epreuve: "optimisation" })!;
      if (s.epreuve !== "optimisation") continue;
      n++;
      const start: Board = { ...s.solution, parts: s.start! };
      expect(ok(s, start)).toBe(false);
      expect(nonFil(start)).toBeGreaterThan(s.maxParts!);
      expect(ok(s, s.solution)).toBe(true);
      expect(nonFil(s.solution)).toBeLessThanOrEqual(s.maxParts!);
      expect(botBoard(botPlan(s, genererBot(2, 600), 2), 1e9).parts.map((p) => p.id).sort()).toEqual(s.solution.parts.map((p) => p.id).sort());
    }
    expect(n).toBeGreaterThan(15);
  });
  it("le tirage varie les épreuves, et plus encore en haut du classement", () => {
    const compte = (diff: number) => { const c: Record<string, number> = {}; for (let seed = 1; seed <= 80; seed++) { const e = genererMatch(tout, seed * 31, { diff })!.epreuve!; c[e] = (c[e] ?? 0) + 1; } return c; };
    const bas = compte(0), haut = compte(1);
    expect(Object.keys(haut).length).toBe(5);
    expect(haut.cablage ?? 0).toBeLessThan(bas.cablage ?? 0);
    expect(poidsEpreuves(1).optimisation).toBeGreaterThan(poidsEpreuves(0).optimisation);
    const vus: string[] = [];
    for (let seed = 1; seed <= 30; seed++) vus.push(signature(genererMatch(tout, seed * 101, { diff: 0.5, avoid: vus })!));
    expect(new Set(vus).size).toBe(30);
  });
  it("les sujets « signaux » se dépannent, et se mesurent à l'ohmmètre", () => {
    const u = new Set(["pile", "resistance", "led", "diode", "condensateur", "inter", "gbf", "ecouteur"]);
    let dep = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const s = genererMatch(u, seed, { epreuve: "depannage", famille: "minuterie", diff: 0.5 })!;
      if (s.epreuve === "depannage") {
        dep++;
        const start: Board = { ...s.solution, parts: s.start! };
        expect(gradeChallenge(s.challenge, boardRig(start)).some((c) => !c.ok)).toBe(true);
        expect(gradeChallenge(s.challenge, boardRig(s.solution)).every((c) => c.ok)).toBe(true);
      }
      // v4.108 : devant un générateur, la mesure se fait à l'ohmmètre, hors tension.
      const m = genererMatch(u, seed, { epreuve: "mesure", famille: "ecoute" })!;
      expect(m.epreuve).toBe("mesure");
      expect(m.taches!.every((t) => t.mode === "ohm")).toBe(true);
    }
    expect(dep).toBeGreaterThan(3);
  });
});

// ——— v4.106 : le versus ne tire que ce que le joueur a vu, et dit quoi faire ———
import { acquis, canPlay, famillesOf } from "./versus";
import { CARTE_LECON } from "./gabarits/outils";
import { GABARITS } from "./gabarits";
import { LECONS_1 } from "@/content/lecons/niveau-1";
import { LECONS_2 } from "@/content/lecons/niveau-2";
import { LECONS_3 } from "@/content/lecons/niveau-3";
import { LECONS_4 } from "@/content/lecons/niveau-4";
import type { Part } from "./breadboard";

describe("versus : rien que le joueur n'ait vu (v4.106)", () => {
  const REFS = [LECONS_1, LECONS_2, LECONS_3, LECONS_4].flatMap((ls, i) => ls.map((l) => (i === 0 || l.ref.includes(".") ? l.ref : `${i + 1}.${l.ref}`)));
  const CARTES = ["pile", "ctn", "ldr", "buzzer", ...Object.keys(CARTE_LECON)];
  const FET = { nmos: "2n7000", pmos: "bs250", njfet: "j113" } as Record<string, string>;
  /** La carte de collection d'une pièce posée. */
  const carteDe = (p: Part): string | null => {
    const q = p as Part & { fet?: string; fetModel?: string; op?: string; zener?: number; schottky?: boolean };
    if (p.kind === "wire") return null;
    if (p.kind === "led") return "led";
    if (p.kind === "relay") return "relais";
    if (p.kind === "capacitor") return "condensateur";
    if (p.kind === "inductor") return "bobine";
    if (p.kind === "opamp") return q.op ?? null;
    if (p.kind === "diode") return q.zener ? "zener" : q.schottky ? "schottky" : "diode";
    if (p.kind === "transistor") return q.fetModel ?? p.model ?? FET[q.fet ?? ""] ?? null;
    return p.role ?? "resistance";
  };

  it("les leçons exigées existent toutes", () => {
    for (const r of Object.values(CARTE_LECON)) expect(REFS, r).toContain(r);
    for (const g of GABARITS) { expect(g.lecons.length, g.famille).toBeGreaterThan(0); for (const r of g.lecons) expect(REFS, `${g.famille} ${r}`).toContain(r); }
  });

  it("à chaque étape du parcours, les quatre épreuves ne tirent que des pièces et des leçons déjà vues", () => {
    const familles = new Set<string>();
    let premier = -1;
    for (let n = 4; n <= REFS.length; n += n < 90 ? 3 : 9) {
      const vues = new Set(REFS.slice(0, n));
      const jeu = acquis(CARTES, vues);
      if (!canPlay(jeu) || !famillesOf(jeu).length) continue;
      if (premier < 0) premier = n;
      for (let seed = 1; seed <= 6; seed++) for (const epreuve of ["cablage", "depannage", "mesure", "optimisation"] as const) {
        const s = genererMatch(jeu, seed * 17 + n, { diff: (seed % 3) / 2, epreuve });
        if (!s) continue;
        familles.add(s.famille);
        const ou = `${s.famille} (${s.epreuve}) après ${REFS[n - 1]}`;
        for (const l of s.lecons) expect(vues.has(l), `${ou} : leçon ${l}`).toBe(true);
        for (const p of [...s.solution.parts, ...(s.start ?? [])]) {
          const c = carteDe(p);
          if (c && CARTE_LECON[c]) expect(vues.has(CARTE_LECON[c]), `${ou} : ${c}`).toBe(true);
        }
        expect(s.challenge.etapes?.length ?? 0, `${ou} : étapes`).toBeGreaterThanOrEqual(4);
        for (const e of s.challenge.etapes!) expect(e.length, `${ou} : « ${e} »`).toBeGreaterThan(25);
      }
    }
    // Le versus s'ouvre dès la leçon de la LED, et tous les gabarits finissent par sortir.
    expect(REFS[premier - 1].startsWith("3")).toBe(true);
    // Avec 37 gabarits, le hasard peut en laisser un de côté : celui-là doit au moins sortir quand on le demande, parcours fini.
    const fini = acquis(CARTES, new Set(REFS));
    for (const g of GABARITS) if (!familles.has(g.famille)) expect(genererMatch(fini, 5, { famille: g.famille, diff: 0.5, epreuve: "cablage" })?.famille, g.famille).toBe(g.famille);
    expect(familles.size).toBeGreaterThan(GABARITS.length * 0.8);
  }, 120_000);

  it("juste après la leçon de la LED, le joueur a déjà plusieurs sujets, sans transistor ni condensateur", () => {
    const jeu = acquis(CARTES, REFS.slice(0, REFS.indexOf("3D") + 1));
    const f = famillesOf(jeu);
    for (const k of ["feux", "guirlande", "eclairage", "selecteur", "telecommande"]) expect(f, k).toContain(k);
    for (const k of ["commande", "crepuscule", "protection", "regulee", "minuterie", "veille", "antenne"]) expect(f, k).not.toContain(k);
  });
});

describe("optimisation de tous les gabarits (v4.107)", () => {
  const tous = new Set(["pile", "resistance", "led", "inter", "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr", "condensateur", "bobine", "gbf", "oscillo", "ecouteur", "hp8",
    "inverseur", "lampe", "moteur", "bc547", "bc557", "bd139", "bd140", "schottky", "2n7000", "bs250", "j113", "irlz44n", "lm358"]);
  const passe = (s: { challenge: Parameters<typeof gradeChallenge>[0] }, b: Board) => gradeChallenge(s.challenge, boardRig(b)).every((c) => c.ok);
  const pieces = (b: Board) => b.parts.filter((p) => p.kind !== "wire").length;

  it("chaque gabarit a son épreuve d'optimisation : livrée trop lourde, corrigé dans le budget et le plafond", () => {
    for (const g of GABARITS) {
      let n = 0;
      for (let seed = 1; seed <= 6; seed++) for (const diff of [0, 0.5, 1]) {
        const s = genererMatch(tous, seed * 13, { famille: g.famille, diff, epreuve: "optimisation" })!;
        if (s.epreuve !== "optimisation") continue;
        n++;
        const ou = `${g.famille} ${seed} ${diff}`;
        const start: Board = { ...s.solution, parts: s.start! };
        expect(pieces(start), ou).toBeGreaterThan(s.maxParts!);
        expect(pieces(s.solution), ou).toBeLessThanOrEqual(s.maxParts!);
        expect(passe(s, s.solution), ou).toBe(true);
        // Sur pile, la plaque livrée dépasse le budget de courant ; devant un générateur, seul le nombre de pièces est en cause.
        if (!s.gen && !s.challenge.dyn) expect(passe(s, start), ou).toBe(false);
        expect(s.challenge.etapes!.length, ou).toBeGreaterThanOrEqual(5);
        expect(botBoard(botPlan(s, genererBot(2, 600), 2), 1e9).parts.map((p) => p.id).sort(), ou).toEqual(s.solution.parts.map((p) => p.id).sort());
      }
      expect(n, g.famille).toBeGreaterThan(8);
    }
  }, 120_000);

  it("sans la leçon des résistances en parallèle, seule l'optimisation par LED en série est tirée", () => {
    const REFS = LECONS_1.map((l) => l.ref);
    const sans = acquis([...tous], REFS.filter((x) => x !== "2G"));
    for (let seed = 1; seed <= 20; seed++) {
      const s = genererMatch(sans, seed, { diff: 0.5, epreuve: "optimisation" });
      if (s?.epreuve === "optimisation") expect(s.famille).toBe("guirlande");
    }
  });
});

describe("mesure et dépannage de tous les gabarits (v4.108)", () => {
  const tous = new Set(["pile", "resistance", "led", "inter", "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr", "condensateur", "bobine", "gbf", "oscillo", "ecouteur", "hp8",
    "inverseur", "lampe", "moteur", "bc547", "bc557", "bd139", "bd140", "schottky", "2n7000", "bs250", "j113", "irlz44n", "lm358", "transfo"]);
  const passe = (s: { challenge: Parameters<typeof gradeChallenge>[0] }, b: Board) => gradeChallenge(s.challenge, boardRig(b)).every((c) => c.ok);

  it("chaque gabarit se mesure, et chaque relevé se retrouve au multimètre sur la plaque livrée", () => {
    const modes = new Set<string>();
    for (const g of GABARITS) {
      let n = 0;
      for (let seed = 1; seed <= 6; seed++) for (const diff of [0, 0.5, 1]) {
        const s = genererMatch(tous, seed * 13, { famille: g.famille, diff, epreuve: "mesure" })!;
        if (s.epreuve !== "mesure") continue;
        n++;
        expect(s.taches!.length, g.famille).toBeGreaterThanOrEqual(s.gen ? 1 : 2);
        // La plaque livrée, interrupteur fermé par le joueur, comme le voit le multimètre de l'établi.
        const on: Board = { ...s.solution, parts: s.start!.map((p) => (p.role === "inter" ? { ...p, closed: true } : p)), power: true, volts: 9, ...(s.gen ? { gen: s.gen } : {}) };
        const hole = (strip: string) => s.start!.flatMap((p) => [p.a, p.b]).find((h) => stripOf(h) === strip) ?? (/^[TB]/.test(strip) ? `${strip}:2` : `${strip[0] === "H" ? "e" : "f"}${strip.slice(1)}`);
        for (const t of s.taches!) {
          modes.add(t.mode);
          expect(t.texte, g.famille).not.toMatch(/ de le | de les /);
          if (t.mode === "A") { expect(t.attendu).toBeGreaterThan(1); expect(t.attendu).toBeLessThan(350); continue; }
          const board = t.mode === "V" ? on : { ...on, power: false };
          const m = measure(board, t.mode, hole(t.strips[0]), hole(t.strips[1]));
          expect(tacheFaite(t, { mode: t.mode, red: hole(t.strips[0]), black: hole(t.strips[1]), value: m.value, power: board.power }), `${g.famille} : ${t.texte} ${m.display} vs ${t.attendu}`).toBe(true);
        }
        expect(passe(s, { ...s.solution, parts: s.start! }), g.famille).toBe(true);
      }
      expect(n, g.famille).toBeGreaterThan(8);
    }
    expect([...modes].sort()).toEqual(["A", "V", "ohm"]);
  }, 120_000);

  it("sabotage (v4.145) : presque chaque gabarit se sabote, chaque piège fait rater la fiche, et le bot répare n'importe quel piège", () => {
    let joues = 0;
    const familles = new Set<string>(), pannes = new Set<string>();
    for (const g of GABARITS) {
      for (const seed of [3, 11]) {
        const s = genererMatch(tous, seed * 17, { famille: g.famille, diff: seed === 3 ? 0.2 : 0.9, epreuve: "sabotage" })!;
        if (s.epreuve !== "sabotage") continue;
        joues++;
        familles.add(g.famille);
        expect(s.pieges!.filter((p) => p.casse).length, g.famille).toBeGreaterThanOrEqual(2);
        expect(s.subi!.casse, g.famille).toBe(true);
        // Ta carte : un seul piège, celui du bot, qui fait rater la fiche ; la pièce neuve la répare.
        expect(s.start!.filter((p) => p.panne).length, g.famille).toBe(1);
        expect(passe(s, { ...s.solution, parts: s.start! }), g.famille).toBe(false);
        expect(passe(s, { ...s.solution, parts: s.start!.map((p) => (p.panne ? { ...neuve(p), id: p.id.replace(/f$/, "") } : p)) }), g.famille).toBe(true);
        for (const pg of s.pieges!) {
          const plan = botPlan({ ...s, contre: pg }, genererBot(seed, 900), seed);
          expect(botBoard(plan, 0).parts.filter((p) => p.panne).length, `${g.famille} ${pg.nom}`).toBe(1);
          // Un piège qui casse : le bot répare et finit sur le corrigé. Un piège qui ne casse rien : il tamponne sans réparer, bien plus vite.
          const fin = botBoard(plan, 1e9);
          expect(fin.done).toBe(true);
          expect(passe(s, { ...s.solution, parts: fin.parts }), `${g.famille} ${pg.nom}`).toBe(true);
          expect(passe(s, { ...s.solution, parts: appliquerPiege(s.solution.parts, pg) }), `${g.famille} ${pg.nom}`).toBe(!pg.casse);
          if (pg.casse) pannes.add(pg.panne);
        }
      }
    }
    expect(familles.size).toBeGreaterThan(GABARITS.length * 0.8);
    expect(joues).toBeGreaterThan(GABARITS.length * 1.5);
    expect([...pannes].sort()).toEqual(["claque", "coupee", "derive", "faux-contact", "sec"]);
  }, 300_000);

  it("chaque gabarit se dépanne, chaque panne fait rater la fiche à elle seule, et les pannes suivent les pièces du sujet", () => {
    const natures = new Set<string>();
    for (const g of GABARITS) {
      let n = 0;
      for (let seed = 1; seed <= 6; seed++) for (const diff of [0, 0.5, 1]) {
        const s = genererMatch(tous, seed * 13, { famille: g.famille, diff, epreuve: "depannage" })!;
        if (s.epreuve !== "depannage") continue;
        n++;
        const ou = `${g.famille} ${seed} ${diff}`;
        expect(passe(s, { ...s.solution, parts: s.start! }), ou).toBe(false);
        expect(passe(s, s.solution), ou).toBe(true);
        // Chaque pièce fautive, remise seule dans le corrigé, suffit à faire rater la fiche.
        const fautives = s.start!.filter((p) => p.id.endsWith("f"));
        for (const f of fautives) {
          natures.add(f.kind === "resistor" ? f.role ?? "resistor" : f.kind);
          expect(passe(s, { ...s.solution, parts: s.solution.parts.map((p) => (p.id === f.id.slice(0, -1) ? f : p)) }), `${ou} ${f.kind}`).toBe(false);
        }
        const ids = new Set(s.start!.map((p) => p.id.replace(/f$/, "")));
        for (const p of s.solution.parts.filter((x) => !ids.has(x.id))) {
          natures.add("fil");
          expect(p.kind, ou).toBe("wire");
          expect(passe(s, { ...s.solution, parts: s.solution.parts.filter((x) => x.id !== p.id) }), `${ou} fil`).toBe(false);
        }
        // L'énoncé ne parle de LED que si le montage en a.
        if (!s.solution.parts.some((p) => p.kind === "led")) expect(s.challenge.etapes!.join(" ") + s.challenge.story, ou).not.toMatch(/LED/);
        expect(botBoard(botPlan(s, genererBot(seed, 900), seed), 1e9).parts.map((p) => p.id).sort(), ou).toEqual(s.solution.parts.map((p) => p.id).sort());
      }
      expect(n, g.famille).toBeGreaterThan(12);
    }
    for (const k of ["led", "resistor", "fil", "diode", "capacitor", "inductor", "lampe"]) expect(natures, k).toContain(k);
    // 57 gabarits, dont six à AOP notés dans le temps : le parcours complet prend plusieurs minutes.
  }, 480_000);
});

// ——— v4.109 : les sujets d'amplification (suiveur, émetteur commun, push-pull, JFET, CMOS, AOP, oscillateur) ———
import { GABARITS_AMPLIS } from "./gabarits/amplis";

describe("sujets d'amplification (v4.109)", () => {
  const tous = new Set(["pile", "resistance", "led", "inter", "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr", "condensateur", "bobine", "gbf", "oscillo", "ecouteur", "hp8",
    "inverseur", "lampe", "moteur", "bc547", "bc557", "bd139", "bd140", "schottky", "2n7000", "bs250", "j113", "irlz44n", "lm358", "tl071", "ua741", "transfo"]);
  const fiche = (s: { challenge: Parameters<typeof gradeChallenge>[0]; gen?: Board["gen"] }, b: Board) => gradeChallenge(s.challenge, boardRig(s.gen ? { ...b, gen: s.gen } : b));

  it("chaque gabarit sort dans les quatre épreuves, et son corrigé passe la fiche", () => {
    const aops = new Set<string>();
    for (const g of GABARITS_AMPLIS) for (const epreuve of ["cablage", "depannage", "mesure", "optimisation"] as const) {
      let n = 0;
      for (let seed = 1; seed <= 4; seed++) {
        const s = genererMatch(tous, seed * 11, { famille: g.famille, diff: (seed % 3) / 2, epreuve })!;
        expect(s.famille, g.famille).toBe(g.famille);
        if (s.epreuve !== epreuve) continue;
        n++;
        expect(fiche(s, s.solution).filter((c) => !c.ok).map((c) => c.text), `${g.famille} ${epreuve}`).toEqual([]);
        expect(s.challenge.etapes!.length, g.famille).toBeGreaterThanOrEqual(4);
        for (const p of s.solution.parts) if (p.kind === "opamp") aops.add((p as { op?: string }).op ?? "");
        // Le signal entre par un trou de la plaque : la pile reste sur les rails.
        if (s.gen) expect(s.gen.at, g.famille).toBeTruthy();
        if (epreuve === "depannage") expect(fiche(s, { ...s.solution, parts: s.start! }).every((c) => c.ok), g.famille).toBe(false);
        // Un oscillateur n'a ni tension ni courant fixes : ohmmètre seul.
        if (epreuve === "mesure" && g.famille === "clignotant") expect(s.taches!.every((t) => t.mode === "ohm")).toBe(true);
      }
      expect(n, `${g.famille} ${epreuve}`).toBeGreaterThanOrEqual(3);
    }
    // Les trois AOP de la collection servent enfin (TL071 et µA741 n'étaient dans aucun sujet).
    expect([...aops].sort()).toEqual(["lm358", "tl071", "ua741"]);
  }, 240_000);

  it("un sujet à signal n'est tiré qu'avec ses pièces : pas d'écouteur, pas d'ampli", () => {
    const sans = new Set([...tous].filter((c) => c !== "ecouteur" && c !== "hp8"));
    const f = new Set(famillesOf(sans));
    for (const x of ["suiveur", "emetteur-commun", "push-pull", "preampli-jfet", "preampli", "inverseur", "tampon", "filtre-actif"]) expect(f.has(x), x).toBe(false);
    for (const x of ["source-courant", "regulateur", "cmos", "clignotant"]) expect(f.has(x), x).toBe(true);
  });
});

// ——— v4.110 : une notion par section qui n'avait aucun sujet, et deux interrupteurs indépendants ———
import { GABARITS_COMPLETS } from "./gabarits/complets";
import { commandes } from "./challenge";

describe("gabarits qui ferment les trous du versus (v4.110)", () => {
  const tous = new Set(["pile", "resistance", "led", "inter", "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr", "condensateur", "bobine", "gbf", "oscillo", "ecouteur", "hp8",
    "inverseur", "lampe", "moteur", "bc547", "bc557", "bd139", "bd140", "schottky", "2n7000", "bs250", "j113", "irlz44n", "lm358", "tl071", "ua741", "transfo"]);
  const fiche = (s: { challenge: Parameters<typeof gradeChallenge>[0]; gen?: Board["gen"] }, b: Board) => gradeChallenge(s.challenge, boardRig(s.gen ? { ...b, gen: s.gen } : b));

  it("chaque gabarit sort dans les quatre épreuves, et son corrigé passe la fiche", () => {
    for (const g of GABARITS_COMPLETS) for (const epreuve of ["cablage", "depannage", "mesure", "optimisation"] as const) {
      let n = 0;
      for (let seed = 1; seed <= 4; seed++) {
        const s = genererMatch(tous, seed * 11, { famille: g.famille, diff: (seed % 3) / 2, epreuve })!;
        expect(s.famille, g.famille).toBe(g.famille);
        if (s.epreuve !== epreuve) continue;
        n++;
        expect(fiche(s, s.solution).filter((c) => !c.ok).map((c) => c.text), `${g.famille} ${epreuve}`).toEqual([]);
        expect(s.challenge.etapes!.length, g.famille).toBeGreaterThanOrEqual(4);
        if (epreuve === "depannage") expect(fiche(s, { ...s.solution, parts: s.start! }).every((c) => c.ok), g.famille).toBe(false);
        if (epreuve === "mesure") for (const t of s.taches!) expect(t.texte, g.famille).not.toMatch(/ de le | de les /);
      }
      expect(n, `${g.famille} ${epreuve}`).toBeGreaterThanOrEqual(3);
    }
  }, 240_000);

  it("deux interrupteurs indépendants : la fiche essaie les quatre positions, et une porte mal câblée est refusée", () => {
    const vues = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const s = genererMatch(tous, seed, { famille: "porte", diff: 0.5, epreuve: "cablage" })!;
      vues.add(s.challenge.title);
      expect(s.challenge.envs.map((e) => `${+!!e.sw}${+!!e.sw2}`).sort()).toEqual(["00", "01", "10", "11"]);
      const [a, b] = commandes(s.solution.parts);
      expect(a && b && a.id !== b.id).toBe(true);
      // Sans le second interrupteur, son entrée reste à 0 : la table de vérité n'est plus tenue.
      const sansB: Board = { ...s.solution, parts: s.solution.parts.filter((p) => p.id !== b.id) };
      expect(fiche(s, sansB).every((c) => c.ok), s.challenge.title).toBe(false);
    }
    expect([...vues].sort()).toEqual(["La porte NON-ET", "La porte NON-OU"]);
    // Le pont en H : chaque LED ne s'allume que pour un seul des deux interrupteurs.
    const h = genererMatch(tous, 3, { famille: "pont-h", diff: 0.5, epreuve: "cablage" })!;
    const rig = boardRig(h.solution);
    const lit = (sw: boolean, sw2: boolean) => rig.observe({ hot: false, dark: false, sw, sw2 }).leds.filter((l) => l.lit).map((l) => l.color);
    expect(lit(false, false)).toEqual([]);
    expect(lit(true, true)).toEqual([]);
    expect(lit(true, false).length).toBe(1);
    expect(lit(false, true).length).toBe(1);
    expect(lit(true, false)).not.toEqual(lit(false, true));
  }, 60_000);

  it("l'interrupteur de signal est jugé dans ses deux positions", () => {
    const s = genererMatch(tous, 4, { famille: "commutateur", diff: 0.5, epreuve: "cablage" })!;
    expect(s.challenge.dyn!.map((x) => x.sw)).toEqual([true, false]);
    // Sans le MOSFET (un fil à la place), le son passe toujours : la ligne « ouvert » rate.
    const fet = s.solution.parts.find((p) => p.kind === "transistor")!;
    const court: Board = { ...s.solution, parts: [...s.solution.parts.filter((p) => p.id !== fet.id), { id: "zz", kind: "wire", a: fet.a, b: fet.b }] };
    expect(fiche(s, court).every((c) => c.ok)).toBe(false);
  });
});
