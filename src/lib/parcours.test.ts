import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, criteriaLevel1, levelProgress } from "./progress";
import { PARCOURS, access, currentIndex, currentLevel, levelNodes, pathState } from "./parcours";
import { COURS } from "@/content/cours";
import { criteria } from "./progress";
import { FICHES, QUIZ } from "@/content/niveau-1";
import { MONTAGES } from "@/content/niveau-1/montages";
import { CONCEPTIONS } from "@/engine/conceptions";
import { openNodes, unlockedBy, nodeById, isOpen, SECTIONS_2, SECTIONS_3, SECTIONS_4 } from "./parcours";

const everything = {
  ...EMPTY_PROGRESS,
  read: FICHES.map((_, i) => i),
  quiz: Object.fromEntries(QUIZ.map((q, i) => [i, q.answer])),
  quizPassed: COURS[1].chapitres.map((_, c) => c + 1),
  badges: ["lumiere"],
  missions: Object.fromEntries(CONCEPTIONS.filter((m) => m.difficulty !== "difficile" || ["circuit-accorde", "detecteur-am", "radio-complete", "sch-plan-club", "pont-mesure", "niveau-ligne", "minuterie", "rl-tau", "pont-graetz", "rejecteur", "selectivite", "trois-postes"].includes(m.id)).map((m) => [m.id, 2])),
  montages: Object.fromEntries(MONTAGES.filter((m) => m.difficulty !== "difficile" || m.id === "panne").map((m) => [m.id, 2])),
  bosses: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`1.${i + 1}`, { date: "2026-12-08", best: 3, lives: 3, wins: 1 }])),
  defiRecords: { ohm: 7, unites: 7, schemas: 7, magnetisme: 7, decibels: 7, condos: 7, impedance: 7, accord: 7, courant: 7, tension: 8, led: 7, assoc: 9, diviseur: 7, autonomie: 10, puissance: 7, rc: 7, eclair: 6, signaux: 7, alim: 7, filtres: 7, depannage: 7, radio: 7, bobines: 7, passifs: 7, couleurs: 7, resistance: 7 },
};

describe("fil conducteur", () => {
  it("forme un arbre sans doublon ni prérequis inconnu", () => {
    expect(new Set(PARCOURS.map((n) => n.id)).size).toBe(PARCOURS.length);
    const ids = new Set(PARCOURS.map((n) => n.id));
    for (const n of PARCOURS) for (const a of [...n.after, ...(n.need?.of ?? [])]) expect(ids.has(a), `${n.id} → ${a}`).toBe(true);
    // Chaque mission et chaque montage est dans l'arbre, à son niveau.
    for (const m of CONCEPTIONS) expect(PARCOURS.find((n) => n.id === `mission-${m.id}`)?.level, m.id).toBe(m.level ?? 1);
    for (const m of MONTAGES) expect(PARCOURS.find((n) => n.id === `montage-${m.id}`)?.level, m.id).toBe(m.level ?? 1);
    expect(PARCOURS[0].kind).toBe("cours");
    expect(PARCOURS.at(-1)!.kind).toBe("certif");
  });
  it("verrouille ce qui n'est pas atteint et dit ce qui le débloque", () => {
    const a = access(EMPTY_PROGRESS, "mission", "sch-courant-voulu");
    expect(a.open).toBe(false);
    if (!a.open) expect(a.after.id).toBe("defi-ohm");
    expect(access(EMPTY_PROGRESS, "cours", "1").open).toBe(true);
    expect(access(EMPTY_PROGRESS, "cours", "2").open).toBe(false);
    expect(access(EMPTY_PROGRESS, "defi", "expert").open).toBe(false);
  });
  it("une étape déjà réussie reste ouverte même plus loin dans le fil", () => {
    const p = { ...EMPTY_PROGRESS, missions: { "alarme-portiere": 3 } };
    expect(access(p, "mission", "alarme-portiere").open).toBe(true);
    // Mais le chemin ne l'allume pas en vert tant que le fil ne l'a pas atteinte.
    expect(pathState(p).find((s) => s.node.id === "mission-alarme-portiere")!.status).toBe("locked");
    expect(currentIndex(p)).toBe(0);
  });
  it("aucune étape verte au-delà d'une étape encore à faire", () => {
    const p = { ...EMPTY_PROGRESS, missions: { veilleuse: 3, "sch-torche": 2 }, montages: { "mesure-pile": 2 }, defiRecords: { ohm: 9 } };
    const st = pathState(p);
    expect(st.filter((s) => s.status === "done")).toEqual([]);
    expect(st.filter((s) => s.status === "current").map((s) => s.node.id)).toEqual(["cours-1"]);
  });
  it("tout valider mène à la certification", () => {
    expect(currentIndex(everything)).toBe(levelNodes(1).length - 1);
    expect(criteriaLevel1(everything).every((c) => c.ok)).toBe(true);
    expect(levelProgress(everything)[0]).toBe(1);
    expect(levelProgress(EMPTY_PROGRESS)[0]).toBe(0);
  });
});

describe("arbre", () => {
  const ch = (k: number) => FICHES.flatMap((f, i) => (f.chapitre <= k ? [i] : []));
  const upTo = (k: number) => ({ ...EMPTY_PROGRESS, read: ch(k), quizPassed: Array.from({ length: k }, (_, i) => i + 1) });
  it("plusieurs étapes s'ouvrent en même temps, dans plusieurs branches", () => {
    const open = openNodes({ ...upTo(2), defiRecords: { unites: 7, schemas: 7 } });
    expect(open.length).toBeGreaterThanOrEqual(4);
    expect(new Set(open.map((n) => n.branch)).size).toBeGreaterThanOrEqual(3);
    expect(unlockedBy(upTo(1), "cours-1").map((n) => n.id)).toEqual(expect.arrayContaining(["defi-unites", "cours-2"]));
    expect(unlockedBy(upTo(2), "cours-2").map((n) => n.id)).toEqual(expect.arrayContaining(["defi-ohm", "defi-assoc", "cours-3"]));
  });
  it("un palier moyen demande quelques réussites du palier facile", () => {
    const d2 = { ohm: 9, assoc: 9, diviseur: 9, puissance: 9 };
    const p = { ...upTo(4), defiRecords: d2 };
    const a = access(p, "mission", "diviseur-charge");
    expect(a.open).toBe(false);
    if (!a.open) expect(a.reason).toMatch(/Encore 2 étapes faciles/);
    const q = { ...p, missions: { "sch-courant-voulu": 2, "deux-lampes": 2 } };
    expect(access(q, "mission", "diviseur-charge").open).toBe(true);
    expect(access(q, "mission", "pont-mesure").open).toBe(false);
  });
  it("chaque section a sa leçon, puis ses épreuves ; la radio complète ferme le niveau", () => {
    const n1 = levelNodes(1);
    const ids = [...CONCEPTIONS.filter((m) => (m.level ?? 1) === 1).map((m) => `mission-${m.id}`), ...MONTAGES.filter((m) => (m.level ?? 1) === 1).map((m) => `montage-${m.id}`)];
    for (const id of ids) expect(n1.filter((n) => n.id === id).length, id).toBe(1);
    const fin = n1.find((n) => n.ref === "radio-complete")!;
    expect(fin.optional).toBe(false);
    expect(fin.after).toContain("mission-detecteur-am");
    expect(n1.find((n) => n.id === "certif")!.href).toContain("radio-complete");
  });
  it("les sommets difficiles sont facultatifs pour la certification", () => {
    const req = PARCOURS.find((n) => n.id === "certif")!.after;
    expect(req).not.toContain("mission-couloir-temoin");
    expect(req).not.toContain("montage-va-et-vient-etabli");
    expect(req).toContain("montage-panne");
    expect(req).toContain("mission-trois-postes");
    expect(req).not.toContain("mission-integrateur");
  });
});

describe("niveau 2", () => {
  const certified = { ...everything, certificates: { niveau1: { date: "2026-12-06", code: "OH-N1-TEST" } } };
  it("reste verrouillé tant que le niveau 1 n'est pas certifié", () => {
    const a = access(everything, "cours", "2.1");
    expect(a.open).toBe(false);
    if (!a.open) expect(a.after.id).toBe("certif");
    expect(currentLevel(everything)).toBe(1);
  });
  it("s'ouvre à la certification du niveau 1, chapitre par chapitre", () => {
    expect(access(certified, "cours", "2.1").open).toBe(true);
    expect(access(certified, "cours", "2.2").open).toBe(false);
    expect(currentLevel(certified)).toBe(2);
  });
  it("tout valider au niveau 2 mène à sa certification", () => {
    const c = COURS[2];
    const all = {
      ...certified,
      courses: { 2: { read: c.fiches.map((_, i) => i), quiz: {}, passed: c.chapitres.map((_, k) => k + 1) } },
      missions: { ...certified.missions, ...Object.fromEntries(CONCEPTIONS.filter((m) => m.level === 2).map((m) => [m.id, 2])) },
      montages: { ...certified.montages, ...Object.fromEntries(MONTAGES.filter((m) => m.level === 2).map((m) => [m.id, 1])) },
      defiRecords: { ...certified.defiRecords, ...Object.fromEntries(["b-em", "b-inter", "b-suiveur", "b-source", "b-ec", "b-diff", "b-push", "b-cr", "b-alim", "b-panne", "b-eclair"].map((d) => [d, 9])) },
      bosses: { ...certified.bosses, ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`2.${i + 1}`, { date: "2026-12-10", best: 3, lives: 3, wins: 1 }])) },
    };
    // Sans les dix boss, l'ampli complet reste fermé : chaque boss installe un module.
    const sansBoss = { ...all, bosses: certified.bosses, missions: Object.fromEntries(Object.entries(all.missions).filter(([k]) => k !== "ampli-complet")) };
    expect(isOpen(sansBoss, nodeById("mission-ampli-complet")!)).toBe(false);
    expect(currentIndex(all)).toBe(PARCOURS.findIndex((n) => n.id === "n2-certif"));
    expect(criteria(all, 2).every((x) => x.ok)).toBe(true);
    expect(levelProgress(all)[1]).toBe(1);
  });
  it("chaque section du niveau 2 a du cours, et les missions s'ouvrent après leur section", () => {
    const n2 = levelNodes(2);
    expect(n2.filter((n) => n.kind === "cours").map((n) => n.ref)).toEqual(Array.from({ length: 10 }, (_, i) => `2.${i + 1}`));
    expect(n2.find((n) => n.id === "mission-b-commande")!.after).toEqual(["defi-b-em"]);
    expect(n2.find((n) => n.id === "montage-b-m-miroir")!.after).toEqual(["defi-b-source"]);
    // Une épreuve de module par section, exigée ; l'ampli complet ferme le niveau et vaut certification.
    expect(SECTIONS_2.map((s) => s.ch)).toEqual(Array.from({ length: 10 }, (_, i) => i + 1));
    for (const s of SECTIONS_2) expect(n2.find((n) => n.ref === s.module)?.module, s.module).toBe(true);
    expect(n2.find((n) => n.id === "n2-certif")!.href).toContain("ampli-complet");
    // Toutes les missions et tous les montages du niveau 2 sont sur le chemin.
    const refs = new Set(n2.map((n) => n.ref));
    for (const m of [...CONCEPTIONS.filter((x) => x.level === 2), ...MONTAGES.filter((x) => x.level === 2)]) expect(refs.has(m.id), m.id).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(n2.filter((n) => n.difficulty === d).length).toBeGreaterThanOrEqual(3);
  });
});

const N3_DEFIS = ["f-mos", "f-antenne", "f-jfet", "f-lin", "f-select", "f-com", "f-general", "f-veille", "f-puiss", "f-soa", "f-eclair"];

describe("niveau 3", () => {
  const n2done = { ...everything, certificates: { niveau1: { date: "2026-12-06", code: "OH-N1-TEST" }, niveau2: { date: "2026-12-07", code: "OH-N2-TEST" } } };
  it("s'ouvre à la certification du niveau 2", () => {
    expect(access(everything, "cours", "3.1").open).toBe(false);
    expect(access(n2done, "cours", "3.1").open).toBe(true);
    expect(access(n2done, "cours", "3.2").open).toBe(false);
    expect(currentLevel(n2done)).toBe(3);
  });
  it("chaque section du niveau 3 a du cours, et les épreuves suivent leur section", () => {
    const n3 = levelNodes(3);
    expect(n3.filter((n) => n.kind === "cours").map((n) => n.ref)).toEqual(Array.from({ length: 10 }, (_, i) => `3.${i + 1}`));
    expect(n3.find((n) => n.id === "mission-f-commande")!.after).toEqual(["defi-f-mos"]);
    expect(n3.find((n) => n.id === "montage-f-m-cmos")!.after).toEqual(["defi-f-veille"]);
    // Une épreuve de module par section, exigée ; la radio nomade complète ferme le niveau et vaut certification.
    expect(SECTIONS_3.map((s) => s.ch)).toEqual(Array.from({ length: 10 }, (_, i) => i + 1));
    for (const s of SECTIONS_3) expect(n3.find((n) => n.ref === s.module)?.module, s.module).toBe(true);
    expect(n3.find((n) => n.id === "n3-certif")!.href).toContain("nomade-complete");
    // Toutes les missions et tous les montages du niveau 3 sont sur le chemin.
    const refs = new Set(n3.map((n) => n.ref));
    for (const m of [...CONCEPTIONS.filter((x) => x.level === 3), ...MONTAGES.filter((x) => x.level === 3)]) expect(refs.has(m.id), m.id).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(n3.filter((n) => n.difficulty === d).length).toBeGreaterThanOrEqual(3);
    // Chaque section a un défi.
    for (const s of SECTIONS_3) expect(s.defis.length, `section ${s.ch}`).toBeGreaterThan(0);
  });
  it("tout valider au niveau 3 mène à sa certification", () => {
    const c = COURS[3];
    const all = {
      ...n2done,
      courses: { ...n2done.courses, 3: { read: c.fiches.map((_, i) => i), quiz: {}, passed: c.chapitres.map((_, k) => k + 1) } },
      missions: { ...n2done.missions, ...Object.fromEntries(CONCEPTIONS.filter((m) => m.level === 3).map((m) => [m.id, 2])) },
      montages: { ...n2done.montages, ...Object.fromEntries(MONTAGES.filter((m) => m.level === 3).map((m) => [m.id, 1])) },
      defiRecords: { ...n2done.defiRecords, ...Object.fromEntries(N3_DEFIS.map((d) => [d, 9])) },
      bosses: { ...n2done.bosses, ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`3.${i + 1}`, { date: "2026-12-10", best: 3, lives: 3, wins: 1 }])) },
    };
    // Sans les dix boss, la radio nomade complète reste fermée : chaque boss installe un module.
    const sansBoss = { ...all, bosses: n2done.bosses, missions: Object.fromEntries(Object.entries(all.missions).filter(([k]) => k !== "nomade-complete")) };
    expect(isOpen(sansBoss, nodeById("mission-nomade-complete")!)).toBe(false);
    expect(currentIndex(all)).toBe(PARCOURS.findIndex((n) => n.id === "n3-certif"));
    expect(criteria(all, 3).every((x) => x.ok)).toBe(true);
  });
  it("niveau 4 : ouvert après la certification du niveau 3, et tout valider mène à sa certification", () => {
    const c3 = COURS[3], c4 = COURS[4];
    const n3done = {
      ...n2done,
      courses: { ...n2done.courses, 3: { read: c3.fiches.map((_, i) => i), quiz: {}, passed: c3.chapitres.map((_, k) => k + 1) } },
      missions: { ...n2done.missions, ...Object.fromEntries(CONCEPTIONS.filter((m) => m.level === 3).map((m) => [m.id, 2])) },
      montages: { ...n2done.montages, ...Object.fromEntries(MONTAGES.filter((m) => m.level === 3).map((m) => [m.id, 1])) },
      defiRecords: { ...n2done.defiRecords, ...Object.fromEntries(N3_DEFIS.map((d) => [d, 9])) },
      bosses: { ...n2done.bosses, ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`3.${i + 1}`, { date: "2026-12-10", best: 3, lives: 3, wins: 1 }])) },
      certificates: { ...n2done.certificates, niveau3: { date: "2026-12-07", code: "OH-N3-TEST" } },
    };
    expect(access(n3done, "cours", "4.1").open).toBe(true);
    expect(access(n3done, "cours", "4.2").open).toBe(false);
    const n4 = levelNodes(4);
    expect(n4.filter((n) => n.kind === "cours").map((n) => n.ref)).toEqual(Array.from({ length: 10 }, (_, i) => `4.${i + 1}`));
    // Une épreuve de module par section ; le studio complet ferme le niveau et vaut certification.
    expect(SECTIONS_4.map((s) => s.ch)).toEqual(Array.from({ length: 10 }, (_, i) => i + 1));
    for (const s of SECTIONS_4) expect(n4.find((n) => n.ref === s.module)?.module, s.module).toBe(true);
    for (const s of SECTIONS_4) expect(s.defis.length, `section ${s.ch}`).toBeGreaterThan(0);
    expect(n4.find((n) => n.id === "n4-certif")!.href).toContain("studio-complet");
    const refs = new Set(n4.map((n) => n.ref));
    for (const m of [...CONCEPTIONS.filter((x) => x.level === 4), ...MONTAGES.filter((x) => x.level === 4)]) expect(refs.has(m.id), m.id).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(n4.filter((n) => n.difficulty === d).length).toBeGreaterThanOrEqual(3);
    const all = {
      ...n3done,
      courses: { ...n3done.courses, 4: { read: c4.fiches.map((_, i) => i), quiz: {}, passed: c4.chapitres.map((_, k) => k + 1) } },
      missions: { ...n3done.missions, ...Object.fromEntries(CONCEPTIONS.filter((m) => m.level === 4).map((m) => [m.id, 2])) },
      montages: { ...n3done.montages, ...Object.fromEntries(MONTAGES.filter((m) => m.level === 4).map((m) => [m.id, 1])) },
      defiRecords: { ...n3done.defiRecords, ...Object.fromEntries(SECTIONS_4.flatMap((s) => s.defis).map((d) => [d, 9])) },
      bosses: { ...n3done.bosses, ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`4.${i + 1}`, { date: "2026-12-10", best: 3, lives: 3, wins: 1 }])) },
    };
    // Sans les dix boss, le studio complet reste fermé : chaque boss installe un module.
    const sansBoss = { ...all, bosses: n3done.bosses, missions: Object.fromEntries(Object.entries(all.missions).filter(([k]) => k !== "studio-complet")) };
    expect(isOpen(sansBoss, nodeById("mission-studio-complet")!)).toBe(false);
    expect(currentIndex(all)).toBe(PARCOURS.length - 1);
    expect(criteria(all, 4).every((x) => x.ok)).toBe(true);
  });
});

describe("mode test", () => {
  it("ouvre tout sans rien valider", () => {
    const p = { ...EMPTY_PROGRESS, sandbox: true };
    for (const n of PARCOURS) if (n.kind !== "certif") expect(access(p, n.kind, n.ref).open).toBe(true);
    expect(currentIndex(p)).toBe(0);
  });
});
