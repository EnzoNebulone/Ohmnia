/**
 * Niveau 3 · Transistors à effet de champ : missions de conception de schéma,
 * de la grille qui ne consomme rien au pont en H et au puits de courant.
 */
import type { Check, ConceptionMission, Ctx } from "./conceptions";
import { bjtPins as pins, measureSignal, simulate, type Pt, type Sheet } from "./schema";

const XP = { facile: 50, moyen: 70, difficile: 100 } as const;
const fr = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
const fV = (x: number, d = 2) => `${fr(x, d)} V`;
const fmA = (x: number) => `${fr(x, 1)} mA`;
const near = (x: number, target: number, tol: number) => Math.abs(x - target) <= tol * Math.abs(target);
const chk = (ok: boolean, okText: string, badText: string, hard = true): Check => ({ ok, hard, text: ok ? okText : badText });
const tail = <T,>(xs: T[], frac = 0.5) => xs.slice(Math.floor(xs.length * (1 - frac)));
const allClosed = (c: Ctx) => Object.fromEntries(c.of("inter").map((p) => [p.id, true]));
const allOpen = (c: Ctx) => Object.fromEntries(c.of("inter").map((p) => [p.id, false]));
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

/** Tension entre deux points du schéma, en continu (voltmètre virtuel). */
function dcBetween(c: Ctx, a: Pt, b: Pt, o: { volts?: number; closed?: Record<string, boolean>; sheet?: Sheet } = {}): number {
  const sh = o.sheet ?? c.sheet;
  const probe: Sheet = { parts: [...sh.parts, { id: "__v", kind: "voltmetre", a, b }] };
  return simulate(probe, o.volts ?? c.v.volts, { closed: o.closed ?? allClosed(c), nominal: c.v.nominal }).volts.__v ?? 0;
}
const across = (c: Ctx, id: string, o: Parameters<typeof dcBetween>[3] = {}) => {
  const p = c.sheet.parts.find((x) => x.id === id)!;
  return dcBetween(c, p.a, p.b, o);
};
const groundOf = (c: Ctx): Pt => (c.of("pile")[0] ?? c.of("gbf")[0]).b;
/** Grille, drain et source d'un FET. */
const gds = (p: Ctx["sheet"]["parts"][number]) => { const { c, e } = pins(p); return { g: p.a, d: c, s: e }; };
/** VDS d'un FET à chaque instant d'une simulation dans le temps. */
function vdsOf(c: Ctx, sim: ReturnType<Ctx["time"]>, q: Ctx["sheet"]["parts"][number]): number[] {
  const { d, s } = gds(q);
  const vd = sim.trace.v[c.node(d)] ?? sim.t.map(() => 0), vs = sim.trace.v[c.node(s)] ?? sim.t.map(() => 0);
  return vd.map((x, k) => x - (vs[k] ?? 0));
}
/** Une résistance relie-t-elle ces deux nœuds ? */
const resBetween = (c: Ctx, n1: string, n2: string, min = 0) => c.of("resistance").some((r) => {
  const a = c.node(r.a), b = c.node(r.b);
  return ((a === n1 && b === n2) || (a === n2 && b === n1)) && (r.ohms ?? 1000) >= min;
});
function scopeTrace(sim: ReturnType<Ctx["time"]>, ch: 1 | 2 = 1) {
  const s = sim.scopes.find((x) => x.ch === ch) ?? sim.scopes[0];
  return s ? measureSignal(tail(sim.t), tail(s.v)) : null;
}
const ampSource = (label: string) => (v: { p?: Record<string, number> }) => ({ label: `${label} ${fV(v.p!.vin)} crête, 1 kHz`, wave: { shape: "sine" as const, peak: v.p!.vin, freq: 1000 } });

/** Contrôle commun : la grille ne reste jamais en l'air. */
function pulldown(c: Ctx, kind: "nmos" | "pmos" = "nmos"): Check {
  const q = c.of(kind)[0];
  const { g, s } = gds(q);
  const ok = resBetween(c, c.node(g), c.node(s), 4700);
  return chk(ok, "Une résistance relie la grille à la source : sans commande, le MOSFET reste bloqué.", "Il manque une résistance (10 à 100 kΩ) entre la grille et la source : commande débranchée, la grille flotterait et garderait sa charge.", false);
}

export const FET_CONCEPTIONS: ConceptionMission[] = [
  // ——— 3.1 · Introduction ———
  {
    id: "f-commande", level: 3, chapitre: 1, title: "Le bouton qui ne débite rien", client: "Fabricant de télécommandes", difficulty: "facile",
    brief: (v) => `Le bouton de la radio est une piste de carbone : il ne supporte que 0,2 mA. Il doit allumer une LED rouge à ${v.min}–${v.max} mA sur ${v.volts} V. Avec un bipolaire, il faudrait du courant de base ; avec un MOSFET N, la grille ne consomme rien.`,
    specs: (v) => ["Contact fermé : LED allumée. Ouvert : éteinte.", `LED entre ${v.min} et ${v.max} mA.`, "Le contact porte moins de 0,2 mA.", "Source du MOSFET à la masse, LED et résistance dans le drain, et une résistance de tirage entre grille et source."],
    palette: { led: ["rouge"], inter: 1, nmos: 1, resistances: 2 }, need: { "led:rouge": 1, inter: 1, nmos: 1 }, minR: 2,
    logics: [(s) => ({ "led:rouge": s[0] })], range: true,
    hint: "Le contact amène le + sur la grille ; la résistance de tirage la ramène à 0 V quand il est ouvert.",
    variants: [{ volts: 9, min: 12, max: 20 }, { volts: 12, min: 15, max: 25 }, { volts: 5, min: 8, max: 15 }],
    extra: (c) => {
      const s = c.dc({ closed: allClosed(c) });
      const i = Math.max(...c.of("inter").map((p) => s.currents[p.id] ?? 0));
      return [chk(i <= 0.2, `Le contact ne porte que ${fmA(i)}.`, `Le contact porte ${fmA(i)} : ta résistance de tirage est trop faible (prends 10 à 100 kΩ).`), pulldown(c)];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "f-lampe", level: 3, chapitre: 6, title: "Une lampe de 2 W, un MOSFET froid", client: "Éclairage de serre", difficulty: "facile",
    brief: (v) => `Une lampe de ${v.volts} V · 2 W commandée par un interrupteur, à travers un MOSFET N côté masse. Le MOSFET doit être franchement passant (région ohmique) pour ne pas chauffer${v.volts > 15 ? `. Attention : la grille ne supporte pas plus de 15 V, et la pile en fait ${v.volts}` : ""}.`,
    specs: (v) => ["Interrupteur fermé : la lampe éclaire normalement. Ouvert : éteinte.", "MOSFET en région ohmique, il dissipe moins de 0,1 W.", "VGS ne dépasse jamais 15 V.", v.volts > 15 ? "Un pont de deux résistances sur la grille limite VGS." : "Une résistance de tirage garde la grille à 0 V quand l'interrupteur est ouvert."],
    palette: { lampe: 1, inter: 1, nmos: 1, resistances: 2 }, need: { lampe: 1, inter: 1, nmos: 1 }, minR: 1,
    logics: [(s) => ({ lampe: s[0] })],
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }],
    extra: (c) => {
      const s = c.dc({ closed: allClosed(c) });
      const q = s.fets[0];
      const pw = q ? (Math.abs(q.vds) * q.idMA) / 1000 : 0;
      return [
        chk(!!q && q.region === "ohmique", `MOSFET en région ohmique (VDS = ${fV(Math.abs(q?.vds ?? 0), 3)}).`, `Le MOSFET n'est pas franchement passant (${q?.region ?? "absent"}) : il faut une tension de grille bien au-dessus du seuil.`),
        chk(pw < 0.1, `Il dissipe ${fr(pw * 1000, 0)} mW : froid.`, `Il dissipe ${fr(pw, 2)} W : il chaufferait.`, false),
        chk(Math.abs(q?.vgs ?? 0) <= 15, `VGS = ${fV(Math.abs(q?.vgs ?? 0), 1)} : la grille est en sécurité.`, `VGS = ${fV(Math.abs(q?.vgs ?? 0), 1)} : l'oxyde de grille claquerait. Divise la commande avec un pont.`),
        pulldown(c),
      ];
    },
    xpPerStar: XP.facile,
  },
  // ——— 3.2 · Circuits linéaires ———
  {
    id: "f-jfet-led", level: 3, chapitre: 3, title: "La LED à courant constant", client: "Fabricant de veilleuses", difficulty: "facile",
    brief: (v) => `Le voyant de la radio, sur une batterie qui varie de ${v.volts} à ${v.volts + 3} V. Le courant de la LED rouge doit rester entre ${v.min} et ${v.max} mA sans aucune résistance : un JFET N dont la grille est reliée à la source fait une source de courant à lui seul.`,
    specs: (v) => [`LED entre ${v.min} et ${v.max} mA (le JFET donne IDSS ≈ 5 mA).`, `À ${v.volts + 3} V, le courant change de moins de 10 %.`, "La LED est dans le drain ; la grille est reliée directement à la source."],
    palette: { led: ["rouge"], njfet: 1, resistances: 1 }, need: { "led:rouge": 1, njfet: 1 }, range: true,
    variants: [{ volts: 9, min: 4, max: 6 }, { volts: 12, min: 4, max: 6 }, { volts: 6, min: 4, max: 6 }],
    extra: (c) => {
      const led = c.of("led")[0];
      const i1 = Math.max(0, simulate(c.sheet, c.v.volts).currents[led.id] ?? 0);
      const i2 = Math.max(0, simulate(c.sheet, c.v.volts + 3).currents[led.id] ?? 0);
      const d = i1 > 0 ? Math.abs(i2 - i1) / i1 : 1;
      return [chk(d < 0.1, `À ${c.v.volts + 3} V : ${fmA(i2)}, quasi constant.`, `À ${c.v.volts + 3} V, le courant passe de ${fmA(i1)} à ${fmA(i2)} : ce n'est pas une source de courant. La LED doit être dans le drain, grille reliée à la source.`)];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "f-jfet-regle", level: 3, chapitre: 3, title: "Régler la source de courant", client: "Laboratoire de photométrie", difficulty: "moyen",
    brief: (v) => `Le voyant veut ${v.min}–${v.max} mA, moins que l'IDSS du JFET (≈ 5 mA, pincement ≈ −1,5 V). Une résistance de source RS rend la grille négative : ID × RS = −VGS. À toi de trouver RS.`,
    specs: (v) => [`LED rouge entre ${v.min} et ${v.max} mA, sur ${v.volts} V.`, `À ${v.volts + 3} V, le courant change de moins de 10 %.`, "La grille revient au bas de RS ; RS est entre la source et la masse.", "Loi : ID = IDSS (1 − VGS / VP)²."],
    palette: { led: ["rouge"], njfet: 1, resistances: 1 }, need: { "led:rouge": 1, njfet: 1 }, minR: 1, range: true,
    hint: "Essaie RS = 330 Ω, puis ajuste : plus de RS, moins de courant.",
    variants: [{ volts: 12, min: 1.5, max: 2.2 }, { volts: 9, min: 0.9, max: 1.4 }, { volts: 15, min: 2.6, max: 3.4 }],
    extra: (c) => {
      const led = c.of("led")[0];
      const i1 = Math.max(0, simulate(c.sheet, c.v.volts).currents[led.id] ?? 0);
      const i2 = Math.max(0, simulate(c.sheet, c.v.volts + 3).currents[led.id] ?? 0);
      const d = i1 > 0 ? Math.abs(i2 - i1) / i1 : 1;
      return [chk(d < 0.1, `À ${c.v.volts + 3} V : ${fmA(i2)}, la source tient.`, `À ${c.v.volts + 3} V, le courant passe de ${fmA(i1)} à ${fmA(i2)}.`)];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "f-suiveur", level: 3, chapitre: 2, title: "Un capteur qui ne supporte rien", client: "Station météo", difficulty: "moyen",
    brief: (v) => `L'étage suivant (${v.load} Ω) doit recevoir ${fV(v.target!, 1)}. La référence est un pont de résistances, qui ne doit presque rien débiter (moins de 0,05 mA). Un suiveur de source à MOSFET N recopie la tension sans rien lui demander.`,
    specs: (v) => [`Module : ${fV(v.target!, 1)} à 8 % près.`, "Le pont débite moins de 0,05 mA : de grandes résistances.", "Drain au +, module entre la source et la masse.", "VS = VG − VGS, et VGS ≈ 2,1 à 2,3 V ici : vise VG plus haut que la cible."],
    palette: { charge: true, voltmetre: true, nmos: 1, resistances: 2 }, need: { nmos: 1, charge: 1 }, minR: 2, logics: [() => ({})],
    variants: [{ volts: 12, min: 0, max: 0, load: 470, target: 5 }, { volts: 15, min: 0, max: 0, load: 1000, target: 8 }, { volts: 9, min: 0, max: 0, load: 330, target: 3.3 }],
    extra: (c) => {
      const rl = c.of("charge")[0];
      const u = Math.abs(across(c, rl.id));
      const s = c.dc();
      const iLoad = (u / (c.v.load ?? 1000)) * 1000;
      const bridge = Math.max(0, s.sourceMA - iLoad);
      return [
        chk(near(u, c.v.target!, 0.08), `Le module reçoit ${fV(u)}.`, `Le module reçoit ${fV(u)} au lieu de ${fV(c.v.target!, 1)}. Mesure VGS sur ton montage et corrige le pont.`),
        chk(bridge <= 0.05, `Le pont ne débite que ${fr(bridge * 1000, 0)} µA.`, `Le pont débite ${fmA(bridge)} : prends des résistances de plusieurs centaines de kΩ, la grille n'en demande pas.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "f-ampli", level: 3, chapitre: 4, title: "Préampli de guitare", client: "Luthier du quartier", difficulty: "difficile",
    brief: (v) => `L'antenne donne ${fV(v.p!.vin)} crête et ne supporte aucune charge : l'entrée doit faire au moins 470 kΩ. Un JFET N en source commune, autopolarisé, doit donner un gain de ${v.p!.gain} sur ${v.volts} V.`,
    specs: (v) => [`Gain ${v.p!.gain} à 25 % près, mesuré sur le drain.`, "Une résistance d'au moins 470 kΩ de la grille à la masse : c'est l'impédance d'entrée.", "RS non découplée : G ≈ RD / (RS + 1/gm), avec 1/gm ≈ 250 Ω vers 2 mA.", "L'antenne passe par un condensateur de liaison. Oscilloscope sur le drain."],
    palette: { secteur: ampSource("Guitare"), piles: 1, njfet: 1, resistances: 3, condensateur: 1, oscillo: 1 },
    need: { pile: 1, gbf: 1, njfet: 1, condensateur: 1, oscillo: 1 }, minR: 3,
    time: () => ({ tEnd: 0.004, dt: 2e-5, dcStart: true }),
    variants: [{ volts: 15, min: 0, max: 0, p: { vin: 0.1, gain: 5 } }, { volts: 12, min: 0, max: 0, p: { vin: 0.2, gain: 3 } }, { volts: 18, min: 0, max: 0, p: { vin: 0.1, gain: 6 } }],
    extra: (c) => {
      const q = c.of("njfet")[0];
      const { g } = gds(q);
      const rin = resBetween(c, c.node(g), c.node(groundOf(c)), 470e3);
      const m = scopeTrace(c.time());
      if (!m) return [chk(false, "", "Branche l'oscilloscope sur le drain : pointe sur le drain, pince à la masse.")];
      const gain = m.pp / (2 * c.v.p!.vin);
      const up = m.max - m.mean, down = m.mean - m.min;
      const sym = up > 0 && down > 0 && Math.min(up, down) / Math.max(up, down) > 0.7;
      return [
        chk(rin, "Entrée à haute impédance : la grille est tenue à la masse par une grande résistance.", "Il faut une résistance d'au moins 470 kΩ entre la grille et la masse : elle fixe la grille à 0 V sans charger l'antenne."),
        chk(gain > 1.2, `La sortie varie de ${fV(m.pp)} crête à crête.`, `La sortie ne varie que de ${fV(m.pp)} : le JFET est bloqué ou saturé. Vérifie RS et RD.`),
        chk(near(gain, c.v.p!.gain, 0.25), `Gain mesuré : ${fr(gain, 1)}.`, `Gain mesuré : ${fr(gain, 1)} au lieu de ${c.v.p!.gain}. G ≈ RD / (RS + 1/gm).`),
        chk(sym, "Pas d'écrêtage.", "La sortie est écrêtée d'un côté : place le drain au repos vers le milieu entre le + et la source.", false),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 3.3 · Les JFET de plus près ———
  {
    id: "f-apparie", level: 3, chapitre: 2, title: "Un suiveur sans décalage", client: "Fabricant de sondes de mesure", difficulty: "difficile",
    brief: (v) => `L'antenne active doit recopier ${fV(v.target!, 1)} sans décalage : VS = VG à 0,1 V près. Un JFET seul décale de |VGS| ; deux JFET identiques empilés s'annulent : celui du bas, grille à sa source, impose IDSS ; celui du haut porte le même courant, donc VGS = 0.`,
    specs: (v) => [`Le voltmètre, sur la source du JFET du haut, lit ${fV(v.target!, 1)} à 5 % près.`, "Écart entre la grille du haut et la sortie : moins de 0,1 V.", "Un pont de deux résistances fixe la grille du haut.", "JFET du bas : drain sur la sortie, grille et source à la masse."],
    palette: { voltmetre: true, njfet: 2, resistances: 2 }, need: { njfet: 2, voltmetre: 1 }, minR: 2, volt: true, logics: [() => ({})],
    variants: [{ volts: 12, min: 0, max: 0, target: 6 }, { volts: 15, min: 0, max: 0, target: 5 }, { volts: 9, min: 0, max: 0, target: 4.5 }],
    extra: (c) => {
      const s = c.dc();
      const vm = c.of("voltmetre")[0];
      const out = Math.abs(s.volts[vm.id] ?? 0);
      const gates = c.of("njfet").map((q) => Math.abs(dcBetween(c, q.a, groundOf(c))));
      const vg = Math.max(...gates);
      return [chk(Math.abs(vg - out) <= 0.1, `Grille ${fV(vg)}, sortie ${fV(out)} : pas de décalage.`, `Grille ${fV(vg)}, sortie ${fV(out)} : écart de ${fV(Math.abs(vg - out))}. Le JFET du bas doit avoir sa grille reliée à sa propre source.`)];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 3.4 · Les FET en commutation ———
  {
    id: "f-analog", level: 3, chapitre: 5, title: "Couper le son sans clic", client: "Studio de répétition", difficulty: "moyen",
    brief: (v) => `Le signal audio (${fV(v.p!.vin)} crête, centré sur 0 V) doit passer jusqu'au module (${v.load} Ω) quand on appuie, et être coupé sinon. Un MOSFET N fait l'interrupteur analogique : sa grille doit dépasser le signal de plus de Vth pour le laisser passer, et rester sous le signal pour le bloquer.`,
    specs: (v) => ["Bouton fermé : le module reçoit au moins 90 % de l'amplitude.", "Bouton ouvert : moins de 10 %.", `La grille est commandée depuis la pile de ${v.volts} V par le bouton, et tirée à la masse sinon.`, "Oscilloscope aux bornes du module."],
    palette: { secteur: ampSource("Signal"), piles: 1, inter: 1, nmos: 1, resistances: 1, charge: true, oscillo: 1 },
    need: { pile: 1, gbf: 1, inter: 1, nmos: 1, charge: 1, oscillo: 1 }, minR: 1,
    time: () => ({ tEnd: 0.004, dt: 2e-5 }),
    variants: [{ volts: 9, min: 0, max: 0, load: 10000, p: { vin: 1 } }, { volts: 12, min: 0, max: 0, load: 4700, p: { vin: 1.2 } }, { volts: 15, min: 0, max: 0, load: 10000, p: { vin: 0.8 } }],
    extra: (c) => {
      const on = scopeTrace(c.time({ closed: allClosed(c) })), off = scopeTrace(c.time({ closed: allOpen(c) }));
      if (!on || !off) return [chk(false, "", "Branche l'oscilloscope aux bornes du module.")];
      const r1 = on.pp / (2 * c.v.p!.vin), r0 = off.pp / (2 * c.v.p!.vin);
      return [
        chk(r1 >= 0.9, `Bouton fermé : ${fr(r1 * 100, 0)} % du signal passe.`, `Bouton fermé : seulement ${fr(r1 * 100, 0)} % du signal. La grille doit être bien plus haute que le signal.`),
        chk(r0 <= 0.1, `Bouton ouvert : ${fr(r0 * 100, 0)} % seulement, coupé.`, `Bouton ouvert : ${fr(r0 * 100, 0)} % passe encore. La grille doit être tirée à la masse.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "f-high-side", level: 3, chapitre: 7, title: "Couper le plus, pas la masse", client: "Constructeur de vélos électriques", difficulty: "moyen",
    brief: (v) => `La radio (ici une lampe de ${v.volts} V · 2 W) a une borne reliée au boîtier, donc à la masse : impossible de la couper. Il faut couper le + avec un MOSFET P, source au +. L'interrupteur tire la grille vers la masse.`,
    specs: (v) => ["Interrupteur fermé : la lampe éclaire. Ouvert : éteint.", "Une borne de la lampe est reliée directement à la masse.", "Une résistance de rappel ramène la grille au + quand l'interrupteur est ouvert.", `Le MOSFET P a sa source au + de la pile (${v.volts} V).`],
    palette: { lampe: 1, inter: 1, pmos: 1, resistances: 1 }, need: { lampe: 1, inter: 1, pmos: 1 }, minR: 1,
    logics: [(s) => ({ lampe: s[0] })],
    hint: "Pour un MOSFET P, la grille au même potentiel que la source = bloqué ; grille à 0 V = passant.",
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    extra: (c) => {
      const l = c.of("lampe")[0], gnd = c.node(groundOf(c));
      const grounded = c.node(l.a) === gnd || c.node(l.b) === gnd;
      return [chk(grounded, "La lampe a une borne à la masse : on coupe bien le +.", "Aucune borne de la lampe n'est à la masse : ici, c'est le + qu'il faut couper, avec le MOSFET P entre la pile et la lampe."), pulldown(c, "pmos")];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "f-cmos", level: 3, chapitre: 8, title: "La porte qui ne consomme rien", client: "Fabricant de montres", difficulty: "moyen",
    brief: (v) => `La veille de la radio doit tenir des mois sur ${v.volts} V. Construis un inverseur CMOS : MOSFET P en haut, MOSFET N en bas, grilles reliées (entrée), drains reliés (sortie). La sortie allume une LED verte quand l'entrée est basse.`,
    specs: (v) => ["Bouton ouvert (entrée basse, tirée à la masse) : LED allumée. Bouton fermé (entrée au +) : LED éteinte.", `LED entre ${v.min} et ${v.max} mA.`, "LED débranchée, les deux MOSFET ne laissent passer aucun courant, dans les deux positions."],
    palette: { led: ["vert"], inter: 1, nmos: 1, pmos: 1, resistances: 2 }, need: { "led:vert": 1, inter: 1, nmos: 1, pmos: 1 }, minR: 2, range: true,
    logics: [(s) => ({ "led:vert": !s[0] })],
    hint: "Le MOSFET P a sa source au + ; le N a sa source à la masse ; la sortie est entre leurs drains.",
    variants: [{ volts: 9, min: 8, max: 15 }, { volts: 5, min: 5, max: 10 }, { volts: 12, min: 10, max: 18 }],
    extra: (c) => {
      const led = c.of("led")[0];
      const leak = [true, false].map((on) => {
        const s = c.dc({ closed: Object.fromEntries(c.of("inter").map((p) => [p.id, on])), without: [led.id] });
        return Math.max(0, ...s.fets.map((q) => q.idMA));
      });
      const worst = Math.max(...leak);
      return [chk(worst < 0.05, "LED débranchée, aucun courant ne traverse les MOSFET : consommation nulle au repos.", `LED débranchée, ${fmA(worst)} traversent encore les MOSFET : un seul doit conduire à la fois. Vérifie que le P est en haut, le N en bas.`)];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "f-mli", level: 3, chapitre: 6, title: "Ventilateur à mi-vitesse", client: "Fabricant d'imprimantes 3D", difficulty: "difficile",
    brief: (v) => `L'éclairage du cadran (ici un moteur ${v.volts} V · 3 W) doit marcher à mi-régime. La carte fournit un signal carré 0–5 V à 1 kHz. Un MOSFET N le hache : la tension moyenne du moteur doit valoir la moitié de ${v.volts} V, sans que le MOSFET chauffe.`,
    specs: (v) => [`Tension moyenne du moteur : ${fV(v.volts / 2, 1)} à 12 % près.`, "Le MOSFET dissipe moins de 0,25 W en moyenne.", "Une résistance de grille (100 Ω environ) entre le signal et la grille, une résistance de tirage grille-source.", "Oscilloscope aux bornes du moteur."],
    palette: { secteur: () => ({ label: "MLI 0–5 V, 1 kHz, 50 %", wave: { shape: "square" as const, peak: 2.5, offset: 2.5, freq: 1000 } }), piles: 1, nmos: 1, moteur: 1, diode: 1, resistances: 2, oscillo: 1 },
    need: { pile: 1, gbf: 1, nmos: 1, moteur: 1, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.006, dt: 1e-5 }),
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }],
    extra: (c) => {
      const sim = c.time();
      const mot = c.of("moteur")[0], q = c.of("nmos")[0];
      const um = Math.abs(mean(tail(sim.across(mot.id))));
      const vds = tail(vdsOf(c, sim, q)).map(Math.abs), id = tail(sim.mA(q.id)).map(Math.abs);
      const pw = mean(vds.map((u, k) => (u * (id[k] ?? 0)) / 1000));
      return [
        chk(near(um, c.v.volts / 2, 0.12), `Tension moyenne du moteur : ${fV(um, 1)}.`, `Tension moyenne du moteur : ${fV(um, 1)} au lieu de ${fV(c.v.volts / 2, 1)}. Le MOSFET doit être passant pendant les créneaux hauts, bloqué pendant les bas.`),
        chk(pw < 0.25, `Le MOSFET dissipe ${fr(pw * 1000, 0)} mW en moyenne.`, `Le MOSFET dissipe ${fr(pw, 2)} W : il reste trop longtemps à moitié passant.`),
        pulldown(c),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 3.5 · MOSFET de puissance ———
  {
    id: "f-gache", level: 3, chapitre: 9, title: "La gâche électrique", client: "Résidence Les Tilleuls", difficulty: "moyen",
    brief: (v) => `Le frein de l'aiguille d'accord est un électroaimant (bobine ${v.volts} V). Commandée par un MOSFET N, elle doit tirer franchement, et à la coupure, la surtension de la bobine ne doit pas dépasser ${fV(v.volts + 2, 0)} sur le drain.`,
    specs: (v) => ["Interrupteur fermé : la bobine reçoit au moins 90 % de son courant.", `À la coupure, VDS ne dépasse pas ${fV(v.volts + 2, 0)}.`, "Une diode de roue libre aux bornes de la bobine, cathode côté +.", "Une résistance de tirage sur la grille."],
    palette: { bobine: 1, inter: 1, nmos: 1, diode: 1, resistances: 1 }, need: { bobine: 1, inter: 1, nmos: 1, diode: 1 }, minR: 1,
    time: () => ({ tEnd: 0.06, dt: 2e-5, toggleAt: 0.03 }),
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }],
    extra: (c) => {
      const sim = c.time({ closed: allClosed(c) });
      const l = c.of("bobine")[0], q = c.of("nmos")[0];
      const k0 = sim.t.findIndex((t) => t >= 0.03);
      const il = Math.abs(sim.mA(l.id)[k0 - 1] ?? 0);
      const nominal = (c.v.volts / (l.ohms ?? 50)) * 1000;
      const peak = Math.max(0, ...vdsOf(c, sim, q).slice(k0).map(Math.abs));
      return [
        chk(il > 0.9 * nominal, `Bobine alimentée : ${fmA(il)}.`, `La bobine ne reçoit que ${fmA(il)} : le MOSFET doit être franchement passant.`),
        chk(peak <= c.v.volts + 2, `À la coupure : ${fV(peak, 1)} au plus sur le drain.`, `À la coupure : ${fV(peak, 0)} sur le drain ! Le MOSFET claquerait. Diode aux bornes de la bobine, cathode côté +.`),
        pulldown(c),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "f-protection", level: 3, chapitre: 7, title: "Pile à l'envers, rien ne casse", client: "Fabricant de jouets", difficulty: "moyen",
    brief: (v) => `Un jour, quelqu'un mettra la batterie à l'envers. Le module (${v.load} Ω) doit être protégé, mais une diode série volerait 0,7 V sur ${v.volts} V. Un MOSFET P en série, grille à la masse, ne perd presque rien et bloque tout si la pile est inversée.`,
    specs: (v) => [`Pile dans le bon sens : le module reçoit au moins 97 % de la tension (${fV(v.volts * 0.97, 2)}).`, "Pile inversée : moins de 0,01 mA dans le module.", "MOSFET P entre le + de la pile et le module, grille à la masse."],
    palette: { charge: true, pmos: 1, resistances: 1 }, need: { pmos: 1, charge: 1 }, logics: [() => ({})],
    hint: "Le drain va côté pile, la source côté module.",
    variants: [{ volts: 6, min: 0, max: 0, load: 100 }, { volts: 9, min: 0, max: 0, load: 220 }, { volts: 4.5, min: 0, max: 0, load: 100 }],
    extra: (c) => {
      const rl = c.of("charge")[0];
      const u = Math.abs(across(c, rl.id));
      const flipped: Sheet = { parts: c.sheet.parts.map((p) => (p.kind === "pile" ? { ...p, a: p.b, b: p.a } : p)) };
      const iRev = (Math.abs(dcBetween(c, rl.a, rl.b, { sheet: flipped })) / (c.v.load ?? 100)) * 1000;
      return [
        chk(u >= c.v.volts * 0.97, `Bon sens : le module reçoit ${fV(u)}.`, `Bon sens : le module ne reçoit que ${fV(u)}. Le MOSFET doit être franchement passant : grille à la masse.`),
        chk(iRev < 0.01, "Pile inversée : le module ne reçoit rien.", `Pile inversée : ${fmA(iRev)} traversent le module à l'envers. Le MOSFET doit être en série, sur le chemin du courant.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "f-pont-h", level: 3, chapitre: 9, title: "Marche avant, marche arrière", client: "Club de robotique", difficulty: "difficile",
    brief: () => "Le moteur d'accord doit tourner dans les deux sens. Construis un pont en H : de chaque côté du moteur, un demi-pont CMOS (MOSFET P en haut, N en bas, grilles reliées). Un inverseur commande chaque demi-pont en mettant ses grilles au + ou à la masse.",
    specs: () => ["Inverseurs dans des positions différentes : le moteur tourne, dans un sens puis dans l'autre.", "Inverseurs dans la même position : le moteur est arrêté (freiné).", "Aucune position ne court-circuite la pile.", "Inverseur : commun sur les grilles, une sortie au +, l'autre à la masse."],
    palette: { moteur: 1, inverseur: 2, nmos: 2, pmos: 2 }, need: { moteur: 1, inverseur: 2, nmos: 2, pmos: 2 },
    logics: [(_, k) => ({ moteur: k[0] !== k[1] })],
    hint: "Un demi-pont : source du P au +, source du N à la masse, drains reliés sur une borne du moteur.",
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    extra: (c) => {
      const mot = c.of("moteur")[0];
      const inv = c.of("inverseur");
      const u = (a: 0 | 1, b: 0 | 1) => {
        const probe: Sheet = { parts: [...c.sheet.parts, { id: "__v", kind: "voltmetre", a: mot.a, b: mot.b }] };
        return simulate(probe, c.v.volts, { pos: { [inv[0].id]: a, [inv[1].id]: b } }).volts.__v ?? 0;
      };
      const fwd = u(0, 1), back = u(1, 0);
      return [chk(fwd * back < 0 && Math.min(Math.abs(fwd), Math.abs(back)) > 0.7 * c.v.volts, `Le moteur reçoit ${fV(fwd, 1)} puis ${fV(back, 1)} : deux sens de rotation.`, `Le moteur reçoit ${fV(fwd, 1)} puis ${fV(back, 1)} : il doit tourner dans les deux sens, à pleine tension.`)];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 3.6 · MOSFET en linéaire ———
  {
    id: "f-puits", level: 3, chapitre: 10, title: "Driver de LED de puissance", client: "Fabricant de lampes de plongée", difficulty: "difficile",
    brief: (v) => `La LED blanche doit recevoir ${v.min}–${v.max} mA, que la batterie soit à ${v.volts} V ou à ${v.volts + 3} V. Un MOSFET N en régime linéaire, une zener qui fixe sa grille et une résistance de source font un puits de courant : I = (VZ − VGS) / RS.`,
    specs: (v) => [`LED entre ${v.min} et ${v.max} mA.`, `À ${v.volts + 3} V, le courant change de moins de 5 %.`, "LED dans le drain, RS entre la source et la masse.", "Une résistance alimente la zener ; VGS ≈ 2,3 V à ces courants."],
    palette: { led: ["blanc"], nmos: 1, zener: 1, resistances: 3 }, need: { "led:blanc": 1, nmos: 1, zener: 1 }, minR: 2, range: true,
    variants: [{ volts: 12, min: 18, max: 23 }, { volts: 9, min: 9, max: 12 }, { volts: 15, min: 13, max: 17 }],
    extra: (c) => {
      const led = c.of("led")[0];
      const i1 = Math.max(0, simulate(c.sheet, c.v.volts).currents[led.id] ?? 0);
      const i2 = Math.max(0, simulate(c.sheet, c.v.volts + 3).currents[led.id] ?? 0);
      const d = i1 > 0 ? Math.abs(i2 - i1) / i1 : 1;
      return [chk(d < 0.05, `À ${c.v.volts + 3} V : ${fmA(i2)}, le courant tient.`, `À ${c.v.volts + 3} V, le courant passe de ${fmA(i1)} à ${fmA(i2)}. La grille doit être fixée par la zener, pas par un pont.`)];
    },
    xpPerStar: XP.difficile,
  },
];
