/**
 * Niveau 3 · La radio nomade : les missions de schéma ajoutées pour que chaque module de la radio sur batterie
 * (préampli d'antenne, sélecteur de source, interrupteur général, marche/veille, contrôle) ait son épreuve,
 * et la certification : assembler l'alimentation de la radio nomade, de la batterie au voyant.
 */
import type { Check, ConceptionMission, Ctx } from "./conceptions";
import { bjtPins as pins, simulate, type Pt, type Sheet, type SPart } from "./schema";

const XP = { facile: 50, moyen: 70, difficile: 100 } as const;
const fr = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
const fV = (x: number, d = 2) => `${fr(x, d)} V`;
const fmA = (x: number) => `${fr(x, 2)} mA`;
const near = (x: number, target: number, tol: number) => Math.abs(x - target) <= tol * Math.abs(target);
const chk = (ok: boolean, okText: string, badText: string, hard = true): Check => ({ ok, hard, text: ok ? okText : badText });
const inters = (c: Ctx, on: boolean) => Object.fromEntries(c.of("inter").map((p) => [p.id, on]));

/** Grille, drain et source d'un FET. */
const gds = (p: SPart) => { const { c, e } = pins(p); return { g: p.a, d: c, s: e }; };
const groundOf = (c: Ctx): Pt => c.of("pile")[0]?.b ?? [0, 8];
/** Tension d'un point par rapport au − de la pile, avec les réglages donnés. */
function vAt(c: Ctx, at: Pt, o: { closed?: Record<string, boolean>; pos?: Record<string, 0 | 1>; sheet?: Sheet; volts?: number } = {}): number {
  const sh = o.sheet ?? c.sheet;
  const probe: Sheet = { parts: [...sh.parts, { id: "__v", kind: "voltmetre", a: at, b: groundOf(c) }] };
  return simulate(probe, o.volts ?? c.v.volts, { closed: o.closed ?? inters(c, true), pos: o.pos }).volts.__v ?? 0;
}
/** Tension aux bornes d'un composant. */
function across(c: Ctx, id: string, o: { closed?: Record<string, boolean>; sheet?: Sheet } = {}): number {
  const sh = o.sheet ?? c.sheet;
  const p = sh.parts.find((x) => x.id === id)!;
  const probe: Sheet = { parts: [...sh.parts, { id: "__v", kind: "voltmetre", a: p.a, b: p.b }] };
  return simulate(probe, c.v.volts, { closed: o.closed ?? inters(c, true) }).volts.__v ?? 0;
}
/** Une résistance d'au moins `min` ohms relie-t-elle ces deux nœuds ? */
const resBetween = (c: Ctx, n1: string, n2: string, min = 0) => c.of("resistance").some((r) => {
  const a = c.node(r.a), b = c.node(r.b);
  return ((a === n1 && b === n2) || (a === n2 && b === n1)) && (r.ohms ?? 1000) >= min;
});
const pileInversee = (c: Ctx): Sheet => ({ parts: c.sheet.parts.map((p) => (p.kind === "pile" ? { ...p, a: p.b, b: p.a } : p)) });

/** Contrôles de l'interrupteur général côté haut (MOSFET P), communs à la mission et au dépannage. */
function generalChecks(c: Ctx): Check[] {
  const rl = c.of("charge")[0], p = c.of("pmos")[0], n = c.of("nmos")[0];
  if (!rl || !p) return [chk(false, "", "Il manque la radio (charge) ou le MOSFET P.")];
  const on = Math.abs(across(c, rl.id, { closed: inters(c, true) })), off = Math.abs(across(c, rl.id, { closed: inters(c, false) }));
  const gp = gds(p);
  const pull = c.of("resistance").filter((r) => [c.node(r.a), c.node(r.b)].sort().join() === [c.node(gp.g), c.node(gp.s)].sort().join());
  const pullMA = pull.length ? Math.max(...pull.map((r) => Math.abs(across(c, r.id, { closed: inters(c, true) })) / (r.ohms ?? 1000) * 1000)) : 0;
  const s = c.dc({ closed: inters(c, true) });
  const ik = Math.max(0, ...c.of("inter").map((x) => Math.abs(s.currents[x.id] ?? 0)));
  const nPull = !!n && resBetween(c, c.node(gds(n).g), c.node(gds(n).s), 10000);
  return [
    chk(on >= 0.97 * c.v.volts, `Interrupteur fermé : la radio reçoit ${fV(on)}.`, `Interrupteur fermé : la radio ne reçoit que ${fV(on)}. Le MOSFET P doit avoir sa source au +, et sa grille doit être tirée vers la masse.`),
    chk(off < 0.01 * c.v.volts, "Interrupteur ouvert : la radio est éteinte.", `Interrupteur ouvert : la radio reçoit encore ${fV(off)}. Le rappel doit ramener la grille du MOSFET P sur sa source.`),
    chk(pull.length > 0 && pullMA <= 0.5, `Le rappel de grille ne coûte que ${fmA(pullMA)} radio allumée.`, pull.length ? `Le rappel de grille consomme ${fmA(pullMA)} radio allumée : prends au moins 22 kΩ.` : "Il manque la résistance de rappel entre la grille et la source du MOSFET P."),
    chk(ik <= 0.2, `L'interrupteur ne porte que ${fmA(ik)} : un contact de logique suffit.`, `L'interrupteur porte ${fmA(ik)} : la commande doit passer par un petit MOSFET N et des résistances de plusieurs kΩ.`),
    chk(nPull, "La grille du petit MOSFET N est tirée à la masse.", "Ajoute une résistance (10 kΩ ou plus) entre la grille et la source du MOSFET N : commande débranchée, elle flotterait.", false),
  ];
}

export const NOMADE_CONCEPTIONS: ConceptionMission[] = [
  // ——— Section 4 · Le préampli d'antenne ———
  {
    id: "n-repos", level: 3, chapitre: 4, title: "Le préampli au repos", client: "Ta radio nomade · préampli d'antenne", difficulty: "moyen",
    radio: "Avant d'amplifier quoi que ce soit, le JFET du préampli doit être posé au bon courant, avec de la marge sur le drain pour que le signal puisse monter et descendre.",
    brief: (v) => `Le préampli d'antenne est un JFET N (IDSS ≈ 5 mA, pincement ≈ −1,5 V) sur la batterie de ${v.volts} V. Il doit conduire ${fr(v.p!.id)} mA au repos : une résistance de source l'autopolarise, une résistance de drain place la tension de sortie, une grande résistance tient la grille à 0 V.`,
    specs: (v) => [`Courant de drain : ${fr(v.p!.id)} mA à 12 % près.`, `Drain au repos entre 40 et 70 % de la batterie (${fV(0.4 * v.volts, 1)} à ${fV(0.7 * v.volts, 1)}).`, "Grille tenue à la masse par 1 MΩ au moins.", "Rappel : ID × RS = −VGS, et ID = IDSS (1 − VGS / VP)²."],
    palette: { njfet: 1, resistances: 3, voltmetre: true }, need: { njfet: 1 }, minR: 3, logics: [() => ({})],
    hint: "Commence par RS : vers 330 Ω on est autour de 1,8 mA. Puis RD = (VDD − VD) / ID.",
    variants: [{ volts: 12, min: 0, max: 0, p: { id: 1.8 } }, { volts: 15, min: 0, max: 0, p: { id: 1.15 } }, { volts: 9, min: 0, max: 0, p: { id: 2.7 } }],
    extra: (c) => {
      const q = c.of("njfet")[0];
      const { g, d } = gds(q);
      const s = c.dc();
      const id = s.fets[0]?.idMA ?? 0;
      const vd = vAt(c, d);
      return [
        chk(resBetween(c, c.node(g), c.node(groundOf(c)), 1e6), "La grille est tenue à 0 V par une grande résistance.", "Il faut au moins 1 MΩ entre la grille et la masse : l'antenne ne doit rien fournir."),
        chk(near(id, c.v.p!.id, 0.12), `Le JFET conduit ${fmA(id)}.`, `Le JFET conduit ${fmA(id)} au lieu de ${fmA(c.v.p!.id)}. Plus de RS, moins de courant.`),
        chk(vd >= 0.4 * c.v.volts && vd <= 0.7 * c.v.volts, `Drain au repos : ${fV(vd)}, le signal a de la place.`, `Drain au repos : ${fV(vd)}. Vise entre ${fV(0.4 * c.v.volts, 1)} et ${fV(0.7 * c.v.volts, 1)} avec RD.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— Section 5 · Le sélecteur de source ———
  {
    id: "n-selecteur", level: 3, chapitre: 5, title: "Antenne ou entrée auxiliaire", client: "Épreuve du module · Sélecteur de source", difficulty: "difficile",
    radio: "La radio nomade a deux entrées : l'antenne et une prise auxiliaire. Un inverseur choisit laquelle va au préampli, à travers deux MOSFET qui font les interrupteurs.",
    brief: (v) => `Deux sources, chacune représentée par un pont de résistances : l'antenne et l'entrée auxiliaire, à des niveaux différents. Chacune passe par un MOSFET N jusqu'au préampli (une charge de ${fr(v.load! / 1000, 0)} kΩ). Un inverseur, commun au + de la batterie de ${v.volts} V, envoie le + sur une grille ou sur l'autre ; chaque grille est tirée à la masse.`,
    specs: (v) => ["Position 1 : le préampli reçoit la tension de la première source, à 0,1 V près.", "Position 2 : il reçoit celle de la seconde, à 0,1 V près.", "Les deux sources diffèrent d'au moins 1 V, et restent sous la moitié de la batterie pour que les grilles gardent de la marge.", `Chaque grille tirée à la masse par 10 kΩ au moins. Batterie : ${v.volts} V.`],
    palette: { nmos: 2, inverseur: 1, resistances: 6, charge: true, voltmetre: true }, need: { nmos: 2, inverseur: 1, charge: 1 }, minR: 6, logics: [() => ({})],
    hint: "Un MOSFET par source : drain sur le milieu du pont, source sur le préampli. Les deux sources de MOSFET se rejoignent.",
    variants: [{ volts: 12, min: 0, max: 0, load: 100000 }, { volts: 9, min: 0, max: 0, load: 100000 }, { volts: 15, min: 0, max: 0, load: 47000 }],
    extra: (c) => {
      const rl = c.of("charge")[0], inv = c.of("inverseur")[0], qs = c.of("nmos");
      if (!rl || !inv || qs.length < 2) return [chk(false, "", "Il faut la charge, l'inverseur et deux MOSFET N.")];
      const outN = new Set([c.node(rl.a), c.node(rl.b)]);
      const gndN = c.node(groundOf(c));
      const outPt = c.node(rl.a) === gndN ? rl.b : rl.a;
      // Pour chaque MOSFET, la borne qui n'est pas sur la sortie : c'est sa source de signal.
      const src = qs.map((q) => { const { d, s } = gds(q); return outN.has(c.node(s)) ? d : outN.has(c.node(d)) ? s : null; });
      if (src.some((x) => !x)) return [chk(false, "", "Chaque MOSFET doit relier sa source de signal au préampli.")];
      const res = ([0, 1] as const).map((pos) => {
        const o = { pos: { [inv.id]: pos } };
        return { out: vAt(c, outPt, o), a: vAt(c, src[0]!, o), b: vAt(c, src[1]!, o) };
      });
      const pull = qs.every((q) => resBetween(c, c.node(gds(q).g), gndN, 10000));
      const [p0, p1] = res;
      const picks = (r: { out: number; a: number; b: number }) => (Math.abs(r.out - r.a) <= 0.1 ? 0 : Math.abs(r.out - r.b) <= 0.1 ? 1 : -1);
      const k0 = picks(p0), k1 = picks(p1);
      const ecart = Math.abs(p0.a - p0.b);
      const marge = Math.max(p0.a, p0.b) <= c.v.volts / 2;
      return [
        chk(ecart >= 1, `Les deux sources : ${fV(p0.a)} et ${fV(p0.b)}.`, `Les deux sources sont trop proches (${fV(p0.a)} et ${fV(p0.b)}) : donne-leur au moins 1 V d'écart.`),
        chk(marge, "Les sources restent sous la moitié de la batterie : les grilles ont de la marge.", "Une source dépasse la moitié de la batterie : la grille n'aurait plus assez d'avance sur elle pour bien conduire."),
        chk(k0 >= 0 && k1 >= 0 && k0 !== k1, `Position 1 : ${fV(p0.out)}. Position 2 : ${fV(p1.out)}. Le préampli reçoit la source choisie.`, `Position 1 : ${fV(p0.out)}. Position 2 : ${fV(p1.out)}. Chaque position doit laisser passer une seule source, entière : l'inverseur met le + sur une seule grille à la fois.`),
        chk(pull, "Chaque grille est tirée à la masse.", "Chaque grille doit être tirée à la masse par 10 kΩ au moins : sinon la grille non choisie flotte et peut rester passante."),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 7 · L'interrupteur général ———
  {
    id: "n-general", level: 3, chapitre: 7, title: "L'interrupteur général commandé", client: "Épreuve du module · Interrupteur général", difficulty: "difficile",
    radio: "Le bouton de la radio nomade n'est qu'un petit contact qui ne supporte presque aucun courant. Il commande un MOSFET N, qui commande à son tour le MOSFET P qui coupe le + de toute la radio.",
    brief: (v) => `La radio (${v.load} Ω) est alimentée par la batterie de ${v.volts} V à travers un MOSFET P côté haut : source au +, radio dans le drain. Une résistance rappelle sa grille sur sa source. Un petit MOSFET N tire cette grille vers la masse quand le bouton est fermé. Le bouton, lui, ne doit porter que 0,2 mA.`,
    specs: (v) => [`Bouton fermé : la radio reçoit au moins 97 % de la batterie (${fV(0.97 * v.volts, 2)}).`, "Bouton ouvert : la radio est éteinte.", "Le rappel de grille consomme au plus 0,5 mA radio allumée.", "Le bouton porte 0,2 mA au plus ; la grille du MOSFET N est tirée à la masse."],
    palette: { charge: true, voltmetre: true, pmos: 1, nmos: 1, inter: 1, resistances: 3 }, need: { pmos: 1, nmos: 1, inter: 1, charge: 1 }, minR: 3, logics: [() => ({})],
    hint: "Le drain du MOSFET N va sur la grille du MOSFET P ; sa source à la masse.",
    variants: [{ volts: 12, min: 0, max: 0, load: 100 }, { volts: 9, min: 0, max: 0, load: 47 }, { volts: 6, min: 0, max: 0, load: 33 }],
    extra: generalChecks,
    xpPerStar: XP.difficile,
  },
  // ——— Section 8 · Marche et veille ———
  {
    id: "n-nand", level: 3, chapitre: 8, title: "La veille à deux conditions", client: "Épreuve du module · Marche et veille", difficulty: "difficile",
    radio: "Le voyant vert « veille » ne s'éteint que si le bouton marche est enfoncé ET si la batterie est assez chargée. C'est une porte NAND, en CMOS : au repos, elle ne consomme rien.",
    brief: (v) => `Construis une porte NAND CMOS sur ${v.volts} V : deux MOSFET P en parallèle entre le + et la sortie, deux MOSFET N en série entre la sortie et la masse. L'entrée A commande un P et un N, l'entrée B l'autre P et l'autre N. Chaque entrée vient d'un interrupteur vers le +, et elle est tirée à la masse sinon. La sortie allume le voyant vert.`,
    specs: (v) => ["Voyant allumé, sauf quand les deux interrupteurs sont fermés.", `Voyant entre ${v.min} et ${v.max} mA.`, "Voyant débranché, aucun courant ne traverse les MOSFET, dans les quatre positions.", "Chaque entrée est tirée à la masse : jamais en l'air."],
    palette: { led: ["vert"], inter: 2, nmos: 2, pmos: 2, resistances: 3 }, need: { "led:vert": 1, inter: 2, nmos: 2, pmos: 2 }, minR: 3, range: true,
    logics: [(s) => ({ "led:vert": !(s[0] && s[1]) })],
    hint: "Les P en parallèle : sources au +, drains sur la sortie. Les N en série : le drain du premier sur la sortie, la source du second à la masse.",
    variants: [{ volts: 9, min: 8, max: 15 }, { volts: 5, min: 5, max: 10 }, { volts: 12, min: 10, max: 18 }],
    extra: (c) => {
      const led = c.of("led")[0];
      const ks = c.of("inter");
      const states = [[false, false], [true, false], [false, true], [true, true]];
      const worst = Math.max(...states.map((st) => {
        const s = c.dc({ closed: Object.fromEntries(ks.map((k, i) => [k.id, st[i] ?? false])), without: [led.id] });
        return Math.max(0, ...s.fets.map((q) => q.idMA));
      }));
      return [chk(worst < 0.05, "Voyant débranché, aucun courant ne traverse les MOSFET : la porte ne consomme rien au repos.", `Voyant débranché, ${fmA(worst)} traversent encore les MOSFET : dans chaque position, le haut ou le bas doit être bloqué, jamais les deux passants.`)];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 10 · Contrôler et dépanner ———
  {
    id: "n-panne", level: 3, chapitre: 10, title: "La radio qui ne s'allume plus", client: "Ta radio nomade · dépannage", difficulty: "moyen",
    radio: "Un camarade a recâblé l'interrupteur général de sa radio nomade : elle ne s'allume plus, et sa batterie se vide en veille. Trois erreurs se cachent dans le schéma.",
    brief: (v) => `La radio (${v.load} Ω) devrait s'allumer quand on ferme le bouton, sur la batterie de ${v.volts} V. Elle reste muette. Trouve les trois erreurs : une dans le sens d'un MOSFET, une dans le rappel de grille, une dans la commande.`,
    specs: (v) => [`Bouton fermé : la radio reçoit au moins 97 % de la batterie (${fV(0.97 * v.volts, 2)}).`, "Bouton ouvert : la radio est éteinte.", "Le rappel de grille consomme au plus 0,5 mA radio allumée.", "Le bouton porte 0,2 mA au plus ; la grille du MOSFET N est tirée à la masse."],
    palette: { charge: true, voltmetre: true, pmos: 1, nmos: 1, inter: 1, resistances: 3 }, need: { pmos: 1, nmos: 1, inter: 1, charge: 1 }, minR: 3, logics: [() => ({})],
    start: (v) => {
      const w = (a: Pt, b: Pt): Omit<SPart, "id"> => ({ kind: "fil", a, b });
      return [
        { kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8]),
        // MOSFET P monté à l'envers : drain au +, source vers la radio.
        { kind: "pmos", a: [7, 2], b: [8, 2], pos: 0 }, w([8, 0], [8, 1]), w([8, 3], [8, 4]), { kind: "charge", a: [8, 4], b: [8, 6], ohms: v.load! }, w([8, 6], [8, 8]),
        // Rappel de 100 Ω : il consommerait 120 mA radio allumée.
        { kind: "resistance", a: [6, 0], b: [6, 2], ohms: 100 }, w([6, 2], [7, 2]), w([6, 2], [6, 4]),
        { kind: "nmos", a: [5, 5], b: [6, 5], pos: 0 }, w([6, 6], [6, 8]),
        // Bouton sans tirage : la grille du MOSFET N flotte bouton ouvert.
        { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, { kind: "resistance", a: [2, 2], b: [2, 5], ohms: 10000 }, w([2, 5], [5, 5]),
      ];
    },
    variants: [{ volts: 12, min: 0, max: 0, load: 100 }, { volts: 9, min: 0, max: 0, load: 47 }],
    extra: generalChecks,
    xpPerStar: XP.moyen,
  },
  // ——— Certification ———
  {
    id: "nomade-complete", level: 3, chapitre: 10, title: "Assemble ta radio nomade", client: "Certification · La radio nomade", difficulty: "difficile",
    radio: "Tous les modules réunis : la protection contre la pile inversée, l'interrupteur général, le voyant à courant constant. La radio quitte la prise pour de bon : c'est ta certification.",
    brief: (v) => `L'épreuve finale du niveau 3. La radio (${v.load} Ω) et son voyant rouge doivent vivre sur la batterie de ${v.volts} V. Assemble les modules : un MOSFET P de protection en série (grille à la masse), puis un MOSFET P d'interrupteur général (rappel de grille sur sa source, bouton qui tire la grille vers la masse par une résistance), et derrière lui, la radio et le voyant, dont un JFET fixe le courant.`,
    specs: (v) => [
      `Bouton fermé : la radio reçoit au moins 95 % de la batterie (${fV(0.95 * v.volts, 2)}).`,
      "Voyant rouge entre 3,5 et 6 mA, réglé par un JFET grille reliée à la source (aucune résistance).",
      "Bouton ouvert : la batterie débite moins de 0,05 mA, la radio est en veille totale.",
      "Batterie montée à l'envers : rien ne traverse ni la radio ni le voyant.",
    ],
    palette: { charge: true, voltmetre: true, pmos: 2, njfet: 1, inter: 1, led: ["rouge"], resistances: 2 }, need: { pmos: 2, njfet: 1, inter: 1, "led:rouge": 1, charge: 1 }, minR: 2, logics: [() => ({})],
    grid: { cols: 19, rows: 11 },
    variants: [{ volts: 12, min: 0, max: 0, load: 120 }, { volts: 9, min: 0, max: 0, load: 100 }],
    extra: (c) => {
      const rl = c.of("charge")[0], led = c.of("led")[0];
      if (!rl || !led) return [chk(false, "", "Il manque la radio ou le voyant.")];
      const on = Math.abs(across(c, rl.id, { closed: inters(c, true) }));
      const sOn = c.dc({ closed: inters(c, true) });
      const iLed = Math.max(0, sOn.currents[led.id] ?? 0);
      const sOff = c.dc({ closed: inters(c, false) });
      const rev = simulate(pileInversee(c), c.v.volts, { closed: inters(c, true) });
      const leak = Math.max(Math.abs(rev.currents[rl.id] ?? 0), Math.abs(rev.currents[led.id] ?? 0));
      const jf = c.of("njfet")[0];
      const jOk = !!jf && c.node(gds(jf).g) === c.node(gds(jf).s);
      return [
        chk(on >= 0.95 * c.v.volts, `Bouton fermé : la radio reçoit ${fV(on)}.`, `Bouton fermé : la radio ne reçoit que ${fV(on)}. Vérifie le sens des deux MOSFET P : la protection a son drain côté batterie, l'interrupteur sa source côté batterie.`),
        chk(iLed >= 3.5 && iLed <= 6 && jOk, `Le voyant reçoit ${fmA(iLed)}, fixés par le JFET.`, jOk ? `Le voyant reçoit ${fmA(iLed)} : il doit être en série avec le JFET, dans son drain.` : "Le courant du voyant doit être fixé par un JFET dont la grille est reliée à la source."),
        chk(Math.abs(sOff.sourceMA) < 0.05, `Bouton ouvert : la batterie ne débite que ${fr(Math.abs(sOff.sourceMA) * 1000, 0)} µA.`, `Bouton ouvert : la batterie débite encore ${fmA(Math.abs(sOff.sourceMA))}. Le voyant et le rappel doivent être derrière l'interrupteur, ou ne rien consommer.`),
        chk(leak < 0.01, "Batterie à l'envers : rien ne passe, la radio est sauve.", `Batterie à l'envers : ${fmA(leak)} traversent la radio ou le voyant. Le MOSFET P de protection doit être en série, drain côté batterie, grille à la masse.`),
      ];
    },
    xpPerStar: 150,
  },
];
