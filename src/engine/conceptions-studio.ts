/**
 * Niveau 4 · Le studio de la radio : les missions de schéma ajoutées pour que chaque module du studio
 * (préampli micro, mélangeur, ligne symétrique, correcteur de tonalité, dépannage) ait son épreuve,
 * et la certification : assembler le studio sur la batterie de la radio, du micro au casque.
 */
import type { Check, ConceptionMission, Ctx } from "./conceptions";
import { aopPins, simulate, type Pt, type SPart } from "./schema";
import type { Wave } from "./circuit";
import { ac, allClosed, amp, chk, dcBetween, fHz, fit, fr, fV, inputOf, noScope, notLimited, scopeOf, sine, tail } from "./conceptions-aop";

const XP = { facile: 50, moyen: 70, difficile: 100 } as const;
const fmA = (x: number) => `${fr(x, 3)} mA`;
const within = (x: number, target: number, tol: number) => Math.abs(x - target) <= tol * Math.abs(target);
const groundOf = (c: Ctx): Pt => c.of("pile")[0]?.b ?? c.of("gbf")[0]?.b ?? [0, 8];

/** Gain et fidélité d'un ampli dont l'entrée est le GBF et la sortie la voie 1 de l'oscilloscope. */
function gainOf(c: Ctx, o: { closed?: Record<string, boolean> } = {}) {
  const sim = c.time(o.closed ? { closed: o.closed } : {});
  const out = scopeOf(sim);
  if (!out) return null;
  const x = tail(inputOf(c, sim)), y = tail(out);
  const { k, err } = fit(ac(x), ac(y));
  const g = c.of("gbf")[0];
  const iIn = amp(ac(tail(sim.mA(g.id))));
  const mean = y.reduce((s, v) => s + v, 0) / Math.max(1, y.length);
  return { k, err, iIn, mean, sim };
}

/** Contrôles du préampli non inverseur (mission et dépannage). */
function preampChecks(c: Ctx): Check[] {
  const r = gainOf(c);
  if (!r) return noScope("sur la sortie du préampli");
  const g = c.v.p!.g;
  return [
    chk(r.k > 0, "Sortie en phase avec le micro.", "La sortie est inversée, ou l'AOP bascule d'un rail à l'autre : le micro doit attaquer l'entrée +, et la contre-réaction revenir sur l'entrée −."),
    chk(within(r.k, g, 0.05) && r.err < 0.05, `Gain mesuré : ${fr(r.k, 2)}, signal fidèle.`, `Gain mesuré : ${fr(r.k, 2)} au lieu de ${fr(g, 1)}${r.err >= 0.05 ? " (le signal est déformé : réaction positive ou écrêtage)" : ""}.`),
    chk(r.iIn < 0.01, "Le micro ne fournit pratiquement rien.", `Le micro fournit ${fmA(r.iIn)} : il doit attaquer l'entrée + directement.`),
  ];
}

const w = (a: Pt, b: Pt): Omit<SPart, "id"> => ({ kind: "fil", a, b });

export const STUDIO_CONCEPTIONS: ConceptionMission[] = [
  // ——— Section 2 · Le préampli micro ———
  {
    id: "st-micro", level: 4, chapitre: 2, title: "Le préampli à deux gains", client: "Épreuve du module · Préampli micro", difficulty: "difficile",
    radio: "L'animateur parle tantôt fort, tantôt tout bas. Un bouton du pupitre change le gain du préampli sans jamais inverser ni charger le micro.",
    brief: (v) => `Le micro délivre ${fV(v.p!.vin)} crête. Préampli non inverseur sur un TL071 en ±12 V. Interrupteur ouvert (voix forte) : gain ${fr(v.p!.lo, 1)}. Interrupteur fermé (voix douce) : gain ${fr(v.p!.hi, 1)}. L'interrupteur met une seconde résistance en parallèle sur R1.`,
    specs: (v) => [`Interrupteur ouvert : gain ${fr(v.p!.lo, 1)} à 5 % près, en phase.`, `Interrupteur fermé : gain ${fr(v.p!.hi, 1)} à 5 % près, en phase.`, "Le micro attaque l'entrée + : il ne fournit rien.", "Gain = 1 + Rf / R1, et R1 devient R1 ∥ R1' quand l'interrupteur est fermé."],
    palette: { secteur: sine("Micro"), aop: 1, inter: 1, resistances: 4, oscillo: 1 }, need: { gbf: 1, aop: 1, inter: 1, oscillo: 1 }, minR: 3,
    time: () => ({ tEnd: 0.004, dt: 1e-5 }),
    hint: "Commence par le gain faible avec R1 et Rf ; l'interrupteur et R1' en série, le tout en parallèle sur R1.",
    variants: [
      { volts: 0, min: 0, max: 0, p: { vin: 0.2, lo: 5.7, hi: 27 } },
      { volts: 0, min: 0, max: 0, p: { vin: 0.5, lo: 3.1, hi: 13 } },
      { volts: 0, min: 0, max: 0, p: { vin: 0.3, lo: 11, hi: 21 } },
    ],
    extra: (c) => {
      const sw = c.of("inter")[0];
      const open = gainOf(c, { closed: { [sw.id]: false } }), shut = gainOf(c, { closed: { [sw.id]: true } });
      if (!open || !shut) return noScope("sur la sortie du préampli");
      const { lo, hi } = c.v.p!;
      return [
        chk(open.k > 0 && shut.k > 0, "La voix reste en phase dans les deux positions.", "La sortie est inversée : le micro doit attaquer l'entrée +."),
        chk(within(open.k, lo, 0.05) && open.err < 0.05, `Interrupteur ouvert : gain ${fr(open.k, 2)}.`, `Interrupteur ouvert : gain ${fr(open.k, 2)} au lieu de ${fr(lo, 1)}. Règle Rf / R1.`),
        chk(within(shut.k, hi, 0.05) && shut.err < 0.05, `Interrupteur fermé : gain ${fr(shut.k, 2)}.`, `Interrupteur fermé : gain ${fr(shut.k, 2)} au lieu de ${fr(hi, 1)}${shut.err >= 0.05 ? " (le signal écrête)" : ""}. Choisis R1' pour que R1 ∥ R1' donne le bon gain.`),
        chk(open.iIn < 0.01, "Le micro ne fournit pratiquement rien.", `Le micro fournit ${fmA(open.iIn)} : il doit attaquer l'entrée + directement.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 3 · Le mélangeur ———
  {
    id: "st-mixage", level: 4, chapitre: 3, title: "La console à deux voies", client: "Épreuve du module · Mélangeur", difficulty: "difficile",
    radio: "Le mélangeur du studio additionne la voie micro et la voie musique, chacune avec son propre dosage. Couper une voie ne doit pas changer le niveau de l'autre, et la console attend un signal en phase.",
    brief: (v) => `Chaque voie est un interrupteur qui amène ${v.volts} V (le niveau du fader) sur sa résistance. Sommateur inverseur, puis un inverseur de gain −1 pour remettre le mélange à l'endroit. Voie A : poids ${fr(v.p!.a, 2)}. Voie B : poids ${fr(v.p!.b, 2)}. Deux TL071 en ±12 V.`,
    specs: (v) => ["Voies coupées : sortie à 0 V (moins de 50 mV).", `Voie A seule : ${fV(v.p!.a * v.volts)} ; voie B seule : ${fV(v.p!.b * v.volts)}, à 5 % près, positives.`, "Les deux voies : la somme exacte, à 3 % près (aucune voie ne gêne l'autre).", "Le voltmètre mesure la sortie du second AOP."],
    palette: { aop: 2, inter: 2, resistances: 6, voltmetre: true }, need: { aop: 2, inter: 2, voltmetre: 1 }, minR: 5,
    hint: "Les deux résistances de voie arrivent sur l'entrée − du premier AOP : c'est une masse virtuelle, les voies ne se voient pas.",
    variants: [
      { volts: 5, min: 0, max: 0, p: { a: 1, b: 0.45 } },
      { volts: 9, min: 0, max: 0, p: { a: 0.47, b: 0.21 } },
      { volts: 12, min: 0, max: 0, p: { a: 0.33, b: 0.15 } },
    ],
    extra: (c) => {
      const sw = c.of("inter"), vm = c.of("voltmetre")[0];
      if (sw.length < 2 || !vm) return [];
      const read = (a: boolean, b: boolean) => simulate(c.sheet, c.v.volts, { closed: { [sw[0].id]: a, [sw[1].id]: b } }).volts[vm.id] ?? 0;
      const z = read(false, false), x = read(true, false), y = read(false, true), xy = read(true, true);
      const V = c.v.volts, { a, b } = c.v.p!;
      const roleOk = (va: number, vb: number) => within(va / V, a, 0.05) && within(vb / V, b, 0.05);
      const ok = roleOk(x, y) || roleOk(y, x);
      return [
        chk(Math.abs(z) < 0.05, "Voies coupées : la sortie est à 0 V.", `Voies coupées, la sortie est à ${fV(z)} : les entrées + doivent être à la masse.`),
        chk(x > 0 && y > 0, "Le mélange sort en phase (tensions positives).", "La sortie est négative : ajoute l'inverseur de gain −1 (deux résistances égales) derrière le sommateur."),
        chk(ok, `Dosages : ${fV(x)} et ${fV(y)}.`, `Dosages : ${fV(x)} et ${fV(y)}, au lieu de ${fV(a * V)} et ${fV(b * V)}. Le poids d'une voie vaut Rf / R de la voie.`),
        chk(within(xy, x + y, 0.03), `Les deux voies ensemble : ${fV(xy)}, la somme exacte.`, `Les deux voies ensemble : ${fV(xy)} au lieu de ${fV(x + y)}. Les voies doivent se rejoindre sur l'entrée − du sommateur, pas avant.`),
        notLimited(c),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 4 · La ligne symétrique ———
  {
    id: "st-ligne", level: 4, chapitre: 4, title: "Le récepteur de ligne", client: "Épreuve du module · Ligne symétrique", difficulty: "difficile",
    radio: "Le micro de la cabine arrive au pupitre par une longue ligne à deux fils. La masse de la cabine n'est pas celle du pupitre : les deux fils portent un décalage continu qu'il faut rejeter, sans perdre la voix.",
    brief: (v) => `Le micro (${fV(v.p!.vin)} crête) est entre le fil chaud et le fil froid. Le fil froid est décalé de ${v.volts} V par rapport à la masse de la console : pose la pile entre la masse et le fil froid pour le représenter. Construis un ampli de différence de gain ${fr(v.p!.g, 1)} sur un TL071 en ±12 V.`,
    specs: (v) => [`Gain ${fr(v.p!.g, 1)} à 5 % près sur la voix (chaud − froid), en phase.`, `Le décalage de ${v.volts} V est rejeté : moins de 0,1 V de continu en sortie.`, "Quatre résistances : R du chaud vers l'entrée +, gR de l'entrée + à la masse ; R du froid vers l'entrée −, gR de l'entrée − à la sortie.", "L'oscilloscope mesure la sortie."],
    palette: { piles: 1, secteur: sine("Micro de l'invité"), aop: 1, resistances: 5, oscillo: 1 }, need: { pile: 1, gbf: 1, aop: 1, oscillo: 1 }, minR: 4,
    time: () => ({ tEnd: 0.004, dt: 1e-5, dcStart: true }),
    hint: "Avec un simple non-inverseur, le décalage serait amplifié lui aussi. L'ampli de différence ne garde que chaud − froid, à condition que les deux rapports soient identiques.",
    variants: [
      { volts: 5, min: 0, max: 0, p: { vin: 0.2, g: 10 } },
      { volts: 3, min: 0, max: 0, p: { vin: 0.5, g: 4.7 } },
      { volts: 9, min: 0, max: 0, p: { vin: 1, g: 2.2 } },
    ],
    extra: (c) => {
      const r = gainOf(c);
      if (!r) return noScope("sur la sortie de l'AOP");
      const g = c.v.p!.g;
      return [
        chk(r.k > 0 && within(r.k, g, 0.05) && r.err < 0.05, `Gain sur la voix : ${fr(r.k, 2)}.`, `Gain sur la voix : ${fr(r.k, 2)} au lieu de ${fr(g, 1)}${r.err >= 0.05 ? " (signal déformé)" : ""}. Le chaud va vers l'entrée +, le froid vers l'entrée −.`),
        chk(Math.abs(r.mean) < 0.1, `Décalage rejeté : ${fV(r.mean)} de continu en sortie.`, `Il reste ${fV(r.mean)} de continu en sortie : le décalage passe. Les rapports des deux côtés doivent être égaux (R et gR, R et gR).`),
        notLimited(c),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 7 · Le correcteur de tonalité ———
  {
    id: "st-grondement", level: 4, chapitre: 7, title: "Le filtre anti-grondement", client: "Épreuve du module · Correcteur de tonalité", difficulty: "difficile",
    radio: "Les pas sur le plancher du studio et le ronflement de la ventilation passent dans le micro. Un passe-haut actif les coupe sous la voix, tout en gardant son gain.",
    brief: (v) => `Inverseur de gain ${fr(v.p!.g, 1)} sur un TL071 en ±12 V, avec un condensateur en série avec R1 : au-dessous de fc = 1 / (6,28 × R1 × C), le gain s'effondre. Coupure visée : ${fHz(v.p!.fc)}.`,
    specs: (v) => [`À ${fHz(v.p!.fc * 10)} (la voix) : gain ${fr(v.p!.g, 1)} à 8 % près.`, `À ${fHz(v.p!.fc)} : gain divisé par √2 (${fr(v.p!.g / Math.SQRT2, 2)}), à 10 % près.`, `À ${fHz(v.p!.fc / 10)} (le grondement) : gain inférieur à ${fr(v.p!.g / 7, 2)}.`],
    palette: { secteur: sine("Micro"), aop: 1, resistances: 3, condensateur: 1, oscillo: 1 }, need: { gbf: 1, aop: 1, condensateur: 1, oscillo: 1 }, minR: 2,
    time: (v) => ({ tEnd: 8 / (v.p!.fc * 10), dt: 1 / (v.p!.fc * 1000) }),
    variants: [
      { volts: 0, min: 0, max: 0, p: { vin: 0.5, g: 4.7, fc: 160, f: 1600 } },
      { volts: 0, min: 0, max: 0, p: { vin: 1, g: 2.2, fc: 72, f: 720 } },
      { volts: 0, min: 0, max: 0, p: { vin: 0.5, g: 10, fc: 340, f: 3400 } },
    ],
    extra: (c) => {
      const { vin, g, fc } = c.v.p!;
      const gainAt = (f: number) => {
        const sim = c.time({ tEnd: 10 / f, dt: 1 / (f * 100), wave: { freq: f } as Partial<Wave> });
        const out = scopeOf(sim);
        return out ? amp(ac(tail(out, 0.3))) / vin : null;
      };
      const hi = gainAt(fc * 10), mid = gainAt(fc), lo = gainAt(fc / 10);
      if (hi === null || mid === null || lo === null) return noScope("sur la sortie de l'AOP");
      return [
        chk(within(hi, g, 0.08), `Gain à ${fHz(fc * 10)} : ${fr(hi, 2)}, la voix passe.`, `Gain à ${fHz(fc * 10)} : ${fr(hi, 2)} au lieu de ${fr(g, 1)} : Rf / R1 fixe le gain.`),
        chk(within(mid, g / Math.SQRT2, 0.1), `Gain à ${fHz(fc)} : ${fr(mid, 2)}, la coupure est au bon endroit.`, `Gain à ${fHz(fc)} : ${fr(mid, 2)} au lieu de ${fr(g / Math.SQRT2, 2)} : choisis C = 1 / (6,28 × R1 × ${fHz(fc)}).`),
        chk(lo < g / 7, `Gain à ${fHz(fc / 10)} : ${fr(lo, 2)}, le grondement est coupé.`, `Gain à ${fHz(fc / 10)} : ${fr(lo, 2)} : le condensateur doit être en série avec R1, pas en parallèle sur Rf.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 10 · Stabilité et dépannage ———
  {
    id: "st-panne", level: 4, chapitre: 10, title: "Le préampli qui crache", client: "Ton studio · dépannage", difficulty: "moyen",
    radio: "Un camarade a câblé le préampli de son micro : au lieu de la voix, le casque crache un signal carré. Deux erreurs se cachent dans le schéma.",
    brief: (v) => `Le préampli non inverseur devrait amplifier le micro (${fV(v.p!.vin)} crête) ${fr(v.p!.g, 1)} fois, en phase. À l'oscilloscope, la sortie saute d'un rail à l'autre. Trouve les deux erreurs : une dans le branchement des entrées, une dans une valeur.`,
    specs: (v) => [`Gain ${fr(v.p!.g, 1)} à 5 % près, en phase, sans déformation.`, "Le micro attaque l'entrée + : il ne fournit rien.", "La contre-réaction revient sur l'entrée − : sur l'entrée +, c'est une réaction positive.", "TL071 en ±12 V."],
    palette: { secteur: sine("Micro"), aop: 1, resistances: 3, oscillo: 1 }, need: { gbf: 1, aop: 1, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.004, dt: 1e-5 }),
    start: (v) => [
      w([1, 8], [14, 8]), { kind: "gbf", a: [2, 3], b: [2, 5], wave: sine("Micro")(v).wave }, w([2, 5], [2, 8]), w([2, 3], [6, 3]),
      // Entrées échangées : le micro arrive sur l'entrée −, la contre-réaction sur l'entrée +.
      { kind: "aop", a: [8, 4], b: [6, 4], pos: 0, model: "tl071", rails: [-12, 12] },
      { kind: "resistance", a: [6, 5], b: [6, 8], ohms: 1000 },
      // Rf de la mauvaise valeur.
      { kind: "resistance", a: [6, 5], b: [9, 5], ohms: v.p!.bad },
      w([8, 4], [9, 4]), w([9, 4], [9, 5]), w([9, 4], [10, 4]), { kind: "oscillo", a: [10, 4], b: [10, 6], ch: 1 }, w([10, 6], [10, 8]),
    ],
    variants: [
      { volts: 0, min: 0, max: 0, p: { vin: 0.5, g: 11, bad: 47000 } },
      { volts: 0, min: 0, max: 0, p: { vin: 1, g: 5.7, bad: 22000 } },
    ],
    extra: preampChecks,
    xpPerStar: XP.moyen,
  },
  // ——— Certification ———
  {
    id: "studio-complet", level: 4, chapitre: 10, title: "Assemble ton studio", client: "Certification · Le studio de la radio", difficulty: "difficile",
    radio: "Tous les modules réunis sur la batterie de la radio : la masse virtuelle tenue par un AOP, le préampli du micro, la liaison vers le casque. La voix doit sortir propre, sans continu dans le casque : c'est ta certification.",
    brief: (v) => `Le studio vit sur la batterie de ${v.volts} V, sans tension négative. Fabrique une masse virtuelle à ${fV(v.volts / 2)} : pont de deux résistances égales et AOP suiveur. Le micro (${fV(v.p!.vin)} crête) passe par un condensateur de liaison sur l'entrée + du préampli, polarisée à la masse virtuelle. Préampli non inverseur de gain ${fr(v.p!.g, 1)}, puis un condensateur de liaison vers le casque de studio de ${v.load} Ω. AOP LM358 ou rail à rail, alimentés par la batterie.`,
    specs: (v) => [
      `Casque : ${fV(v.p!.g * v.p!.vin)} crête (gain ${fr(v.p!.g, 1)} à 8 % près), voix fidèle, sans écrêtage.`,
      "Aucun continu dans le casque (moins de 0,3 V).",
      `Masse virtuelle : un AOP suiveur tient ${fV(v.volts / 2)} à 5 % près.`,
      "L'entrée + du préampli est polarisée à la masse virtuelle ; le micro voit au moins 47 kΩ.",
    ],
    palette: { secteur: sine("Micro du studio"), piles: 1, aop: 2, aopModels: ["lm358", "rrio"], aopSupply: "single", condensateur: 3, resistances: 6, charge: true, oscillo: 1 },
    need: { pile: 1, gbf: 1, aop: 2, condensateur: 3, charge: 1, oscillo: 1 }, minR: 5,
    grid: { cols: 18, rows: 10 },
    time: () => ({ tEnd: 0.006, dt: 1e-5, dcStart: true }),
    hint: "Masse virtuelle : pont 10 kΩ / 10 kΩ sur l'entrée + d'un AOP, sortie reliée à son entrée −. Le préampli prend sa polarisation sur cette sortie, par 100 kΩ.",
    variants: [
      { volts: 12, min: 0, max: 0, load: 600, p: { vin: 0.15, g: 11 } },
      { volts: 9, min: 0, max: 0, load: 600, p: { vin: 0.25, g: 5.7 } },
      { volts: 15, min: 0, max: 0, load: 600, p: { vin: 0.08, g: 23 } },
    ],
    extra: (c) => {
      const V = c.v.volts, gnd = groundOf(c);
      const ops = c.of("aop");
      const vAt = (p: Pt) => dcBetween(c, p, gnd);
      const buffer = ops.find((p) => { const q = aopPins(p); return c.node(q.out) === c.node(q.inm) && within(vAt(q.out), V / 2, 0.05); });
      const pre = ops.find((p) => p !== buffer);
      const bias = pre ? vAt(aopPins(pre).inp) : 0;
      const r = gainOf(c, { closed: allClosed(c) });
      if (!r) return noScope("aux bornes du casque");
      const { g, vin } = c.v.p!;
      const zin = r.iIn > 0 ? vin / r.iIn : Infinity;
      return [
        chk(!!buffer, `Masse virtuelle tenue à ${fV(buffer ? vAt(aopPins(buffer).out) : 0)} par un AOP suiveur.`, `Aucun AOP suiveur ne tient ${fV(V / 2)} : pont de deux résistances égales sur son entrée +, sortie reliée à son entrée −.`),
        chk(!!pre && within(bias, V / 2, 0.05), `Entrée + du préampli à ${fV(bias)} : il travaille au milieu de la batterie.`, `Entrée + du préampli à ${fV(bias)} : polarise-la à la masse virtuelle par une grande résistance.`),
        chk(within(Math.abs(r.k), g, 0.08) && r.err < 0.05, `Gain ${fr(Math.abs(r.k), 1)}, voix fidèle (${fV(amp(ac(tail(scopeOf(r.sim)!))))} crête dans le casque).`, r.err >= 0.05 ? `Voix déformée (${fr(r.err * 100, 0)} % d'écart) : l'AOP écrête ou n'est pas polarisé à mi-tension.` : `Gain ${fr(Math.abs(r.k), 2)} au lieu de ${fr(g, 1)}.`),
        chk(Math.abs(r.mean) < 0.3, "Aucun continu dans le casque.", `Le casque reçoit ${fV(r.mean)} de continu : il faut un condensateur de liaison en sortie.`),
        chk(zin >= 47, `Le micro voit ${fr(zin, 0)} kΩ.`, `Le micro ne voit que ${fr(zin, 1)} kΩ : la polarisation de l'entrée + doit passer par une grande résistance (100 kΩ).`),
        notLimited(c),
      ];
    },
    xpPerStar: XP.difficile,
  },
];
