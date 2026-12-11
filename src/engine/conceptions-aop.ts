/**
 * Niveau 4 · Amplificateurs opérationnels : missions de conception de schéma,
 * du suiveur à l'alimentation de laboratoire, en passant par les limites réelles
 * de l'AOP (saturation, produit gain-bande, vitesse de balayage, alimentation unique).
 */
import type { Check, ConceptionMission, Ctx, Variant } from "./conceptions";
import type { Wave } from "./circuit";
import { aopPins, measureSignal, simulate, type Pt, type Sheet } from "./schema";

const XP = { facile: 50, moyen: 70, difficile: 100 } as const;
export const fr = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
export const fV = (x: number, d = 2) => `${fr(x, d)} V`;
const fmA = (x: number) => `${fr(x, 1)} mA`;
export const fHz = (f: number) => (f >= 1000 ? `${fr(f / 1000, 2)} kHz` : `${fr(f, 0)} Hz`);
export const chk = (ok: boolean, okText: string, badText: string, hard = true): Check => ({ ok, hard, text: ok ? okText : badText });
export const tail = <T,>(xs: T[], frac = 0.5) => xs.slice(Math.floor(xs.length * (1 - frac)));
export const allClosed = (c: Ctx) => Object.fromEntries(c.of("inter").map((p) => [p.id, true]));
export type TimeSim = ReturnType<Ctx["time"]>;

/** Tension entre deux points du schéma, en continu (voltmètre virtuel). */
export function dcBetween(c: Ctx, a: Pt, b: Pt, o: { volts?: number; closed?: Record<string, boolean> } = {}): number {
  const probe: Sheet = { parts: [...c.sheet.parts, { id: "__v", kind: "voltmetre", a, b }] };
  return simulate(probe, o.volts ?? c.v.volts, { closed: o.closed ?? allClosed(c), nominal: c.v.nominal }).volts.__v ?? 0;
}
const acrossPart = (c: Ctx, kind: "charge" | "voltmetre", o: Parameters<typeof dcBetween>[3] = {}) => {
  const p = c.of(kind)[0];
  return p ? dcBetween(c, p.a, p.b, o) : 0;
};
/** Le signal d'entrée : ce que délivre le générateur, entre sa sortie et sa masse. */
export function inputOf(c: Ctx, sim: TimeSim): number[] {
  const g = c.of("gbf")[0];
  const zero = sim.t.map(() => 0);
  const a = sim.trace.v[c.node(g.a)] ?? zero, b = sim.trace.v[c.node(g.b)] ?? zero;
  return a.map((x, k) => x - b[k]);
}
export const scopeOf = (sim: TimeSim, ch: 1 | 2 = 1) => (sim.scopes.find((x) => x.ch === ch) ?? sim.scopes[0])?.v ?? null;
/** Gain vu comme y ≈ k·x, et l'écart relatif à cette droite (0 = sortie fidèle). */
export function fit(x: number[], y: number[]): { k: number; err: number } {
  let sxy = 0, sxx = 0;
  for (let i = 0; i < x.length; i++) { sxy += x[i] * y[i]; sxx += x[i] * x[i]; }
  const k = sxx > 0 ? sxy / sxx : 0;
  let se = 0, sy = 0;
  for (let i = 0; i < x.length; i++) { se += (y[i] - k * x[i]) ** 2; sy += (k * x[i]) ** 2; }
  return { k, err: sy > 0 ? Math.sqrt(se / sy) : 1 };
}
/** Composante alternative d'un signal (on retire la moyenne). */
export const ac = (xs: number[]) => { const m = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length); return xs.map((x) => x - m); };
export const amp = (xs: number[]) => (Math.max(...xs) - Math.min(...xs)) / 2;
export const sine = (label: string) => (v: Variant) => ({ label: `${label} ${fV(v.p!.vin)} crête, ${fHz(v.p!.f ?? 1000)}`, wave: { shape: "sine" as const, peak: v.p!.vin, freq: v.p!.f ?? 1000 } });
export const noScope = (where: string): Check[] => [chk(false, "", `Branche l'oscilloscope ${where} : pointe sur le point à mesurer, pince à la masse.`)];
/** Contrôle commun : aucun AOP ne doit débiter au-delà de son courant de sortie. */
export function notLimited(c: Ctx, volts?: number): Check {
  const s = simulate(c.sheet, volts ?? c.v.volts, { closed: allClosed(c), nominal: c.v.nominal });
  const bad = s.aops.find((a) => a.sat === "courant");
  return chk(!bad, "L'AOP fournit son courant sans forcer.", `${bad?.label} est en limitation de courant (${fmA(bad?.mA ?? 0)}) : un AOP ne fournit qu'une vingtaine de mA.`);
}

export const AOP_CONCEPTIONS: ConceptionMission[] = [
  // ——— 4.1 · L'AOP, composant parfait ———
  {
    id: "a-suiveur", level: 4, chapitre: 1, title: "Le capteur qui ne supporte aucune charge", client: "Station météo", difficulty: "facile",
    brief: (v) => `La commande du studio sort ${fV(v.volts / 2)} à travers un pont de deux grandes résistances : elle ne peut presque rien fournir. Il faut pourtant alimenter un module de ${v.load} Ω à cette tension. L'AOP est alimenté en ±12 V (alimentation non dessinée).`,
    specs: (v) => [`Pont de deux résistances égales sur la pile de ${v.volts} V : la pile fournit moins de 0,15 mA.`, `Le module de ${v.load} Ω reçoit ${fV(v.volts / 2)} à 2 % près.`, "Le voltmètre mesure la tension du module.", "Règles d'or : en contre-réaction, les entrées sont au même potentiel et ne consomment rien."],
    palette: { aop: 1, resistances: 2, charge: true, voltmetre: true }, need: { aop: 1, charge: 1, voltmetre: 1 }, minR: 2, volt: true,
    hint: "Relie la sortie à l'entrée − : c'est le suiveur, gain 1.",
    variants: [{ volts: 9, min: 0, max: 0, load: 220, target: 4.5 }, { volts: 12, min: 0, max: 0, load: 470, target: 6 }, { volts: 5, min: 0, max: 0, load: 150, target: 2.5 }],
    extra: (c) => {
      const s = c.dc({ closed: allClosed(c) });
      const u = Math.abs(acrossPart(c, "charge"));
      return [
        chk(s.sourceMA <= 0.15, `La pile ne fournit que ${fr(s.sourceMA * 1000, 0)} µA : la sonde n'est pas chargée.`, `La pile fournit ${fmA(s.sourceMA)} : le pont doit être fait de grandes résistances (≥ 47 kΩ).`),
        chk(Math.abs(u - c.v.volts / 2) <= 0.02 * (c.v.volts / 2), `Le module reçoit ${fV(u)}.`, `Le module reçoit ${fV(u)} au lieu de ${fV(c.v.volts / 2)} : branché directement sur le pont, il l'écrase. Intercale l'AOP en suiveur.`),
        notLimited(c),
      ];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "a-comparateur", level: 4, chapitre: 1, title: "L'alarme à un seuil", client: "Fabricant d'alarmes", difficulty: "facile",
    brief: (v) => `Le bouton « micro ouvert » amène ${v.volts} V sur l'entrée du voyant. Un AOP sans contre-réaction compare cette entrée à une référence (moitié de la pile) et allume une LED rouge. L'AOP est un LM358 alimenté par la pile seule : sa sortie descend jusqu'à 0 V mais monte à 1,5 V du + seulement.`,
    specs: (v) => ["Bouton fermé : LED allumée. Ouvert : éteinte.", `LED entre ${v.min} et ${v.max} mA, sortie de l'AOP à environ ${fV(v.volts - 1.5, 1)}.`, "L'entrée ne flotte jamais : une résistance la ramène à 0 V bouton ouvert.", "Référence : un pont de deux résistances sur l'entrée −."],
    palette: { aop: 1, aopModels: ["lm358"], aopSupply: "single", inter: 1, led: ["rouge"], resistances: 4 }, need: { aop: 1, inter: 1, "led:rouge": 1 }, minR: 4,
    logics: [(s) => ({ "led:rouge": s[0] })], range: true,
    hint: "Bouton sur l'entrée +, référence sur l'entrée −, LED et sa résistance entre la sortie et la masse.",
    variants: [{ volts: 9, min: 8, max: 15 }, { volts: 12, min: 10, max: 16 }, { volts: 5, min: 7, max: 13 }],
    extra: (c) => [notLimited(c)],
    xpPerStar: XP.facile,
  },
  // ——— 4.2 · Circuits de base ———
  {
    id: "a-inverseur", level: 4, chapitre: 2, title: "Le préampli de micro", client: "Studio d'enregistrement", difficulty: "facile",
    brief: (v) => `Le micro délivre ${fV(v.p!.vin)} crête. La console attend un signal ${fr(v.p!.g, 1)} fois plus grand, inversé, et le micro ne doit pas voir moins de 10 kΩ. AOP TL071 en ±12 V.`,
    specs: (v) => [`Gain −${fr(v.p!.g, 1)} à 5 % près : sortie ${fV(v.p!.g * v.p!.vin)} crête, en opposition de phase.`, "Résistance d'entrée d'au moins 10 kΩ.", "Signal fidèle, sans écrêtage.", "Gain = −Rf / R1, entrée + à la masse."],
    palette: { secteur: sine("Micro"), aop: 1, resistances: 3, oscillo: 1 }, need: { gbf: 1, aop: 1, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.004, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 0.2, g: 10 } }, { volts: 0, min: 0, max: 0, p: { vin: 0.5, g: 4.7 } }, { volts: 0, min: 0, max: 0, p: { vin: 0.1, g: 22 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie de l'AOP");
      const x = tail(inputOf(c, sim)), y = tail(out);
      const { k, err } = fit(x, y);
      const g = c.v.p!.g, iIn = Math.max(...tail(sim.mA(c.of("gbf")[0].id)).map(Math.abs));
      const rin = iIn > 0 ? (c.v.p!.vin / iIn) * 1000 : Infinity;
      return [
        chk(k < 0, "Sortie en opposition de phase.", "La sortie est en phase avec l'entrée : on demande un montage inverseur (signal sur l'entrée −)."),
        chk(Math.abs(Math.abs(k) - g) <= 0.05 * g && err < 0.05, `Gain mesuré : ${fr(k, 2)}.`, `Gain mesuré : ${fr(k, 2)} au lieu de −${fr(g, 1)}${err >= 0.05 ? " (le signal est déformé)" : ""}.`),
        chk(rin >= 9500, `Le micro voit ${fr(rin / 1000, 1)} kΩ.`, `Le micro ne voit que ${fr(rin / 1000, 2)} kΩ : prends R1 ≥ 10 kΩ et ajuste Rf.`),
      ];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "a-noninv", level: 4, chapitre: 2, title: "L'ampli de capteur, sans inversion", client: "Banc de mesure", difficulty: "facile",
    brief: (v) => `Le micro sort ${fV(v.p!.vin)} crête et ne supporte aucune charge. On veut ${fr(v.p!.g, 1)} fois plus, en phase. AOP TL071 en ±12 V.`,
    specs: (v) => [`Gain +${fr(v.p!.g, 1)} à 5 % près, en phase : sortie ${fV(v.p!.g * v.p!.vin)} crête.`, "Le micro attaque directement l'entrée + : il ne fournit aucun courant.", "Gain = 1 + Rf / R1."],
    palette: { secteur: sine("Capteur"), aop: 1, resistances: 3, oscillo: 1 }, need: { gbf: 1, aop: 1, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.004, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 0.5, g: 11 } }, { volts: 0, min: 0, max: 0, p: { vin: 1, g: 5.7 } }, { volts: 0, min: 0, max: 0, p: { vin: 1.5, g: 3.2 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie de l'AOP");
      const { k, err } = fit(tail(inputOf(c, sim)), tail(out));
      const g = c.v.p!.g, iIn = Math.max(...tail(sim.mA(c.of("gbf")[0].id)).map(Math.abs));
      return [
        chk(k > 0, "Sortie en phase.", "La sortie est inversée : le signal doit arriver sur l'entrée +."),
        chk(Math.abs(k - g) <= 0.05 * g && err < 0.05, `Gain mesuré : ${fr(k, 2)}.`, `Gain mesuré : ${fr(k, 2)} au lieu de ${fr(g, 1)}${err >= 0.05 ? " (le signal est déformé)" : ""}.`),
        chk(iIn < 0.01, "Le capteur ne fournit pratiquement rien.", `Le capteur fournit ${fmA(iIn)} : il doit attaquer l'entrée + directement, sans résistance vers la masse.`),
      ];
    },
    xpPerStar: XP.facile,
  },
  // ——— 4.3 · Un buffet de montages ———
  {
    id: "a-cna", level: 4, chapitre: 3, title: "Le convertisseur numérique-analogique 2 bits", client: "Atelier de synthétiseurs", difficulty: "moyen",
    brief: (v) => `Deux interrupteurs règlent le volume des jingles : chacun applique ${v.volts} V ou rien. Un sommateur inverseur doit sortir quatre niveaux régulièrement espacés : 0, 1, 2 et 3 pas, avec un pas entre ${fV(v.p!.lo, 1)} et ${fV(v.p!.hi, 1)}. AOP TL071 en ±12 V.`,
    specs: (v) => ["Interrupteurs ouverts : sortie à 0 V (moins de 50 mV).", "Poids faible seul : 1 pas. Poids fort seul : 2 pas. Les deux : 3 pas, à 4 % près.", `Pas entre ${fV(v.p!.lo, 1)} et ${fV(v.p!.hi, 1)}.`, "Le voltmètre mesure la sortie. Le poids fort passe par R, le faible par environ 2R."],
    palette: { aop: 1, inter: 2, resistances: 4, voltmetre: true }, need: { aop: 1, inter: 2, voltmetre: 1 }, minR: 3,
    hint: "Chaque interrupteur amène la pile sur sa résistance, et les deux résistances arrivent sur l'entrée −.",
    variants: [{ volts: 5, min: 0, max: 0, p: { lo: 0.8, hi: 1.2 } }, { volts: 9, min: 0, max: 0, p: { lo: 0.8, hi: 1.2 } }, { volts: 12, min: 0, max: 0, p: { lo: 0.8, hi: 1.2 } }],
    extra: (c) => {
      const sw = c.of("inter");
      if (sw.length < 2) return [];
      const vm = c.of("voltmetre")[0];
      const read = (a: boolean, b: boolean) => Math.abs(simulate(c.sheet, c.v.volts, { closed: { [sw[0].id]: a, [sw[1].id]: b } }).volts[vm.id] ?? 0);
      const l = { z: read(false, false), a: read(true, false), b: read(false, true), ab: read(true, true) };
      // L'un des deux interrupteurs est le bit faible : on essaie les deux rôles.
      const tryRole = (lsb: number, msb: number) => {
        const s = (lsb + msb / 2 + l.ab / 3) / 3;
        const errs = [lsb / s - 1, msb / (2 * s) - 1, l.ab / (3 * s) - 1].map(Math.abs);
        return { s, worst: Math.max(...errs) };
      };
      const r = [tryRole(l.a, l.b), tryRole(l.b, l.a)].sort((x, y) => x.worst - y.worst)[0];
      const levels = [l.z, ...[l.a, l.b].sort((x, y) => x - y), l.ab].map((x) => fV(x)).join(" · ");
      return [
        chk(l.z < 0.05, "Tous les bits à 0 : la sortie est à 0 V.", `Tous les bits à 0, la sortie est à ${fV(l.z)} : l'entrée + doit être à la masse.`),
        chk(r.worst <= 0.04, `Niveaux réguliers : ${levels}.`, `Niveaux ${levels} : ils ne sont pas dans le rapport 1, 2, 3. La résistance du bit faible doit valoir le double de celle du bit fort.`),
        chk(r.s >= c.v.p!.lo && r.s <= c.v.p!.hi, `Pas de ${fV(r.s)}.`, `Pas de ${fV(r.s)}, hors de ${fV(c.v.p!.lo, 1)} à ${fV(c.v.p!.hi, 1)} : le pas vaut V × Rf / R_faible. Ajuste Rf.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "a-integrateur", level: 4, chapitre: 9, title: "Du carré au triangle", client: "Fabricant de générateurs", difficulty: "moyen",
    brief: (v) => `Un signal carré de ±1 V à ${fHz(v.p!.f)} doit devenir un triangle de ${fV(v.p!.pp, 1)} crête à crête. Un intégrateur : R en entrée, C dans la contre-réaction. AOP TL071 en ±12 V.`,
    specs: (v) => [`Triangle de ${fV(v.p!.pp, 1)} crête à crête, à 10 % près.`, "La sortie reste centrée : moins de 2 V de décalage moyen.", "Une grande résistance (au moins 10 fois R) en parallèle sur C évite la dérive vers un rail.", "Pente = Ve / RC : en une demi-période, la sortie varie de Ve × T/2 / RC."],
    palette: { secteur: (v) => ({ label: `Carré ±1 V, ${fHz(v.p!.f)}`, wave: { shape: "square" as const, peak: 1, freq: v.p!.f } }), aop: 1, resistances: 3, condensateur: 1, oscillo: 1 },
    need: { gbf: 1, aop: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 10 / v.p!.f, dt: 1 / (v.p!.f * 200) }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f: 500, pp: 2 } }, { volts: 0, min: 0, max: 0, p: { f: 1000, pp: 1 } }, { volts: 0, min: 0, max: 0, p: { f: 200, pp: 2.5 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie de l'AOP");
      const m = measureSignal(tail(sim.t, 0.3), tail(out, 0.3));
      const want = c.v.p!.pp;
      const cap = c.of("condensateur")[0];
      const rIn = c.of("resistance").find((r) => [c.node(r.a), c.node(r.b)].includes(c.node(c.of("gbf")[0].a)));
      const rPar = c.of("resistance").find((r) => {
        const ns = [c.node(r.a), c.node(r.b)].sort().join("|");
        return ns === [c.node(cap.a), c.node(cap.b)].sort().join("|");
      });
      const okPar = !!rPar && !!rIn && (rPar.ohms ?? 1000) >= 10 * (rIn.ohms ?? 1000);
      return [
        chk(Math.abs(m.pp - want) <= 0.1 * want, `Triangle de ${fV(m.pp)} crête à crête.`, `Triangle de ${fV(m.pp)} crête à crête au lieu de ${fV(want, 1)} : choisis RC = Ve × T/2 / ${fV(want, 1)}.`),
        chk(Math.abs(m.mean) < 2, "La sortie reste centrée.", `La sortie dérive (moyenne ${fV(m.mean)}).`),
        chk(okPar, "Une grande résistance en parallèle sur C stabilise le continu.", "Sans résistance en parallèle sur C (au moins 10 fois R), le moindre décalage ferait dériver la sortie jusqu'au rail.", false),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "a-schmitt", level: 4, chapitre: 9, title: "Le trigger qui ne tremble pas", client: "Fabricant de compte-tours", difficulty: "moyen",
    brief: (v) => `Le signal d'essai est un triangle lent de ±3 V qui passe et repasse par 0 V. Un comparateur simple battrait au moindre bruit : il faut deux seuils, à +${fV(v.p!.th, 1)} et −${fV(v.p!.th, 1)}, grâce à une réaction positive. AOP TL071 en ±12 V (sortie ≈ ±10,5 V).`,
    specs: (v) => [`La sortie bascule quand l'entrée passe ±${fV(v.p!.th, 1)}, à 15 % près.`, "La sortie passe d'un rail à l'autre (plus de 15 V d'écart).", "Seuils = ± tension de sortie × R1 / (R1 + R2), R1 allant de l'entrée + à la masse."],
    palette: { secteur: () => ({ label: "Capteur, triangle ±3 V, 100 Hz", wave: { shape: "triangle" as const, peak: 3, freq: 100 } }), aop: 1, resistances: 3, oscillo: 1 },
    need: { gbf: 1, aop: 1, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.02, dt: 2e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { th: 1 } }, { volts: 0, min: 0, max: 0, p: { th: 0.5 } }, { volts: 0, min: 0, max: 0, p: { th: 2 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie de l'AOP");
      const x = inputOf(c, sim);
      const flips: number[] = [];
      let state = 0;
      out.forEach((y, k) => {
        if (state >= 0 && y < -5) { if (state > 0) flips.push(x[k]); state = -1; }
        else if (state <= 0 && y > 5) { if (state < 0) flips.push(x[k]); state = 1; }
      });
      const th = c.v.p!.th;
      const m = measureSignal(sim.t, out);
      const bad = flips.find((f) => Math.abs(Math.abs(f) - th) > 0.15 * th);
      const seuils = flips.length ? [...new Set(flips.map((f) => fV(f)))].slice(0, 2).join(" et ") : "aucun";
      return [
        chk(m.pp > 15 && flips.length >= 2, "La sortie bascule franchement d'un rail à l'autre.", "La sortie ne bascule pas d'un rail à l'autre : il faut une réaction positive (sortie vers l'entrée +)."),
        chk(flips.length >= 2 && bad === undefined, `Basculements à ${seuils}.`, `Basculements à ${seuils} au lieu de ±${fV(th, 1)} : ajuste le rapport R1 / (R1 + R2).`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— 4.4 · Le comportement réel ———
  {
    id: "a-sature", level: 4, chapitre: 6, title: "Le plus fort possible, sans écrêter", client: "Sonorisation de salle", difficulty: "moyen",
    brief: (v) => `Le mélangeur sort ${fV(v.p!.vin)} crête. L'ampli casque doit monter le plus haut possible : au moins 8 V crête, mais l'AOP TL071 en ±12 V ne dépasse pas ±10,5 V. Au-delà, il écrête et le son devient criard.`,
    specs: () => ["Sortie entre 8 et 10 V crête.", "Aucun écrêtage : la sortie reste une copie fidèle de l'entrée (moins de 3 % d'écart).", "Inverseur ou non-inverseur, au choix."],
    palette: { secteur: sine("Table de mixage"), aop: 1, resistances: 3, oscillo: 1 }, need: { gbf: 1, aop: 1, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.004, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 1 } }, { volts: 0, min: 0, max: 0, p: { vin: 0.8 } }, { volts: 0, min: 0, max: 0, p: { vin: 1.2 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie de l'AOP");
      const y = tail(out), { err } = fit(tail(inputOf(c, sim)), y);
      const a = amp(y);
      return [
        chk(a >= 8 && a <= 10, `Sortie à ${fV(a, 1)} crête.`, a > 10 ? `Sortie à ${fV(a, 1)} crête : trop près des rails, elle écrête. Baisse le gain.` : `Sortie à ${fV(a, 1)} crête seulement : monte le gain (gain visé entre ${fr(8 / c.v.p!.vin, 1)} et ${fr(10 / c.v.p!.vin, 1)}).`),
        chk(err < 0.03, "Signal fidèle, aucun écrêtage.", `Le signal est déformé (${fr(err * 100, 0)} % d'écart) : les crêtes sont coupées par les rails.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "a-bande", level: 4, chapitre: 6, title: "Gain 100 à haute fréquence", client: "Laboratoire d'ultrasons", difficulty: "difficile",
    brief: (v) => `Un signal d'essai très aigu : ${fr(v.p!.vin * 1000, 0)} mV crête à ${fHz(v.p!.f)}. Il faut un gain de 100. Piège : le gain propre du TL071 baisse avec la fréquence, et un étage ne tient son gain que jusqu'à 3 MHz divisés par ce gain. Un seul étage de gain 100 s'arrête vers 30 kHz… Tu disposes de deux AOP en ±12 V.`,
    specs: (v) => [`Sortie à 100 × ${fr(v.p!.vin * 1000, 0)} mV = ${fV(v.p!.vin * 100)} crête, à 4 % près, à ${fHz(v.p!.f)}.`, "Bande passante d'un étage ≈ 3 MHz / gain de l'étage.", "Gain total = produit des gains des étages."],
    palette: { secteur: sine("Capteur à ultrasons"), aop: 2, resistances: 6, oscillo: 1 }, need: { gbf: 1, oscillo: 1 }, minR: 2,
    time: (v) => ({ tEnd: 12 / v.p!.f, dt: 1 / (v.p!.f * 100), dcStart: true }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 0.02, f: 20000 } }, { volts: 0, min: 0, max: 0, p: { vin: 0.02, f: 30000 } }, { volts: 0, min: 0, max: 0, p: { vin: 0.03, f: 15000 } }],
    extra: (c) => {
      if (!c.of("aop").length) return [chk(false, "", "Il faut au moins un AOP.")];
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie du dernier étage");
      const g = amp(tail(ac(out), 0.4)) / c.v.p!.vin;
      const one = c.of("aop").length === 1;
      return [chk(Math.abs(g - 100) <= 4, `Gain mesuré : ${fr(g, 1)} à ${fHz(c.v.p!.f)}.`, `Gain mesuré : ${fr(g, 1)} à ${fHz(c.v.p!.f)}${one ? ". Un seul étage de 100 n'a plus que 3 MHz / 100 = 30 kHz de bande : répartis le gain sur deux étages de 10." : ". Vise deux étages de gain 10 exactement."}`)];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 4.5 · Montages examinés de près ———
  {
    id: "a-redresseur", level: 4, chapitre: 8, title: "Redresser 0,2 V", client: "Fabricant de voltmètres alternatifs", difficulty: "difficile",
    brief: (v) => `Le VU-mètre doit garder les alternances positives d'un signal de ${fV(v.p!.vin)} crête. Une diode seule ne conduit pas sous 0,6 V : il faut la placer dans la boucle d'un AOP, qui compense son seuil. Charge de 10 kΩ, AOP TL071 en ±12 V.`,
    specs: (v) => [`Alternances positives intactes : crête d'au moins ${fV(0.9 * v.p!.vin)} sur le module.`, `Alternances négatives supprimées : jamais en dessous de −${fr(0.05 * v.p!.vin * 1000, 0)} mV.`, "L'oscilloscope mesure la tension du module."],
    palette: { secteur: sine("Signal"), aop: 1, diode: 2, resistances: 2, charge: true, oscillo: 1 }, need: { gbf: 1, aop: 1, diode: 1, charge: 1, oscillo: 1 },
    time: () => ({ tEnd: 0.004, dt: 4e-6 }),
    variants: [{ volts: 0, min: 0, max: 0, load: 10000, p: { vin: 0.2 } }, { volts: 0, min: 0, max: 0, load: 10000, p: { vin: 0.1 } }, { volts: 0, min: 0, max: 0, load: 10000, p: { vin: 0.3 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("aux bornes du module");
      const y = tail(out), vin = c.v.p!.vin;
      const hi = Math.max(...y), lo = Math.min(...y);
      return [
        chk(hi >= 0.9 * vin, `Crête positive à ${fr(hi * 1000, 0)} mV.`, `Crête positive à ${fr(hi * 1000, 0)} mV seulement : ${hi < 0.05 * vin ? "la diode ne conduit jamais, il faut que l'AOP la commande et que la contre-réaction parte d'après la diode." : "la contre-réaction doit être prise après la diode, sur le module."}`),
        chk(lo >= -0.05 * vin, "Alternances négatives supprimées.", `La sortie descend à ${fr(lo * 1000, 0)} mV : les alternances négatives passent encore.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "a-source-courant", level: 4, chapitre: 6, title: "Le courant qui ne bouge pas", client: "Fabricant de lampes frontales", difficulty: "difficile",
    brief: (v) => `La LED rouge doit recevoir ${v.min}–${v.max} mA quelle que soit la pile (de ${v.volts} à ${v.volts + 3} V). L'AOP (LM358, alimenté par la pile) recopie une tension de référence zener aux bornes de la résistance d'émetteur d'un NPN : le courant vaut Vréf / RE.`,
    specs: (v) => [`LED entre ${v.min} et ${v.max} mA.`, `À ${v.volts + 3} V, le courant change de moins de 3 %.`, "Référence : zener 5,1 V alimentée par une résistance.", "LED dans le collecteur, RE entre l'émetteur et la masse, émetteur relié à l'entrée −."],
    palette: { aop: 1, aopModels: ["lm358"], aopSupply: "single", zener: 1, npn: 1, led: ["rouge"], resistances: 3 }, need: { aop: 1, zener: 1, npn: 1, "led:rouge": 1 }, minR: 2, range: true,
    variants: [{ volts: 12, min: 9.5, max: 11.5 }, { volts: 15, min: 14, max: 17 }, { volts: 9, min: 6.8, max: 8.2 }],
    extra: (c) => {
      const led = c.of("led")[0];
      const i1 = Math.max(0, simulate(c.sheet, c.v.volts).currents[led.id] ?? 0);
      const i2 = Math.max(0, simulate(c.sheet, c.v.volts + 3).currents[led.id] ?? 0);
      const d = i1 > 0 ? Math.abs(i2 - i1) / i1 : 1;
      return [chk(d < 0.03, `À ${c.v.volts + 3} V : ${fmA(i2)}, le courant tient.`, `À ${c.v.volts + 3} V, le courant passe de ${fmA(i1)} à ${fmA(i2)} : la référence doit venir de la zener, et la contre-réaction de l'émetteur.`), notLimited(c)];
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "a-difference", level: 4, chapitre: 4, title: "Le pont de jauge", client: "Fabricant de balances", difficulty: "moyen",
    brief: (v) => `Pour essayer le récepteur de ligne, un pont remplace le micro : trois résistances de 1 kΩ et le module de ${fr(v.load!, 0)} Ω. Ses deux milieux portent presque la même tension : seul leur écart, quelques centaines de mV, doit être amplifié 10 fois par un amplificateur de différence. AOP TL071 en ±12 V.`,
    specs: (v) => [`Pont : 1 kΩ + 1 kΩ d'un côté, 1 kΩ + module de l'autre, sur la pile de ${v.volts} V.`, `Sortie = 10 × écart ≈ ${fV(v.target!)} (à 5 % près), lue au voltmètre.`, "Amplificateur de différence : R et 10R de chaque côté, les quatre résistances appariées.", "Les résistances de l'ampli valent au moins 100 fois celles du pont (100 kΩ et 1 MΩ, par exemple) : sinon elles le chargent et faussent la mesure."],
    palette: { aop: 1, resistances: 8, charge: true, voltmetre: true }, need: { aop: 1, charge: 1, voltmetre: 1 }, minR: 7, volt: true,
    variants: [
      { volts: 5, min: 0, max: 0, load: 1500, target: 10 * 5 * (1500 / 2500 - 0.5) },
      { volts: 9, min: 0, max: 0, load: 1100, target: 10 * 9 * (1100 / 2100 - 0.5) },
      { volts: 12, min: 0, max: 0, load: 1200, target: 10 * 12 * (1200 / 2200 - 0.5) },
    ],
    extra: (c) => [notLimited(c)],
    xpPerStar: XP.moyen,
  },
  // ——— 4.6 · Alimentation unique ———
  {
    id: "a-unique", level: 4, chapitre: 5, title: "Amplifier sans tension négative", client: "Fabricant d'enceintes sur batterie", difficulty: "moyen",
    brief: (v) => `Le studio part en reportage avec une seule batterie de ${v.volts} V : pas de −12 V. Le signal de ${fV(v.p!.vin)} crête oscille autour de 0 V et doit sortir 10 fois plus grand, sans écrêtage, sur un module de 10 kΩ. Il faut polariser l'AOP à mi-tension et passer par des condensateurs de liaison.`,
    specs: (v) => [`Sortie de ${fV(10 * v.p!.vin)} crête sur le module, à 8 % près, sans écrêtage.`, "L'entrée + est polarisée à la moitié de la pile par un pont.", "Un condensateur de liaison en entrée et un en sortie : le module ne voit pas de continu.", "AOP LM358 ou rail à rail, alimenté par la pile."],
    palette: { secteur: sine("Lecteur audio"), piles: 1, aop: 1, aopModels: ["lm358", "rrio"], aopSupply: "single", condensateur: 2, resistances: 4, charge: true, oscillo: 1 },
    need: { pile: 1, gbf: 1, aop: 1, condensateur: 2, charge: 1, oscillo: 1 }, minR: 3,
    time: () => ({ tEnd: 0.006, dt: 1e-5, dcStart: true }),
    variants: [{ volts: 12, min: 0, max: 0, load: 10000, p: { vin: 0.3 } }, { volts: 9, min: 0, max: 0, load: 10000, p: { vin: 0.2 } }, { volts: 15, min: 0, max: 0, load: 10000, p: { vin: 0.5 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("aux bornes du module");
      const y = tail(out), { k, err } = fit(ac(tail(inputOf(c, sim))), ac(y));
      const a = amp(ac(y)), want = 10 * c.v.p!.vin, mean = y.reduce((s, x) => s + x, 0) / y.length;
      return [
        chk(Math.abs(Math.abs(k) - 10) <= 0.8 && err < 0.05, `Gain de ${fr(Math.abs(k), 1)}, signal fidèle (${fV(a)} crête).`, err >= 0.05 ? `Signal déformé (${fr(err * 100, 0)} % d'écart) : l'AOP écrête. Polarise l'entrée + à la moitié de la pile.` : `Gain de ${fr(Math.abs(k), 1)} au lieu de 10 (${fV(a)} crête pour ${fV(want)}).`),
        chk(Math.abs(mean) < 0.3, "Le module ne voit pas de continu.", `Le module voit ${fV(mean)} de continu : il faut un condensateur de liaison en sortie.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "a-rail", level: 4, chapitre: 5, title: "Jusqu'au bout du rail", client: "Fabricant de capteurs 5 V", difficulty: "moyen",
    brief: (v) => `Une référence à 95 % de la pile de ${v.volts} V doit être recopiée par un suiveur alimenté par la pile seule. Trois AOP au choix : le LM358 ne monte qu'à 1,5 V du +, le TL071 reste à 1,5 V des deux rails, l'AOP rail à rail va jusqu'à 50 mV des rails.`,
    specs: (v) => [`Pont sur la pile : l'entrée + reçoit 95 % de ${v.volts} V (à 2 % près).`, `La sortie recopie l'entrée à 1 % près (≈ ${fV(0.95 * v.volts)}), lue au voltmètre.`, "Choisis le bon AOP dans les réglages."],
    palette: { aop: 1, aopModels: ["lm358", "tl071", "rrio"], aopSupply: "single", resistances: 2, voltmetre: true }, need: { aop: 1, voltmetre: 1 }, minR: 2,
    variants: [{ volts: 5, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }],
    extra: (c) => {
      const q = c.of("aop")[0];
      const { inp } = aopPins(q);
      const g = c.of("pile")[0].b;
      const vin = dcBetween(c, inp, g), vout = Math.abs(acrossPart(c, "voltmetre"));
      const ok1 = Math.abs(vin - 0.95 * c.v.volts) <= 0.02 * 0.95 * c.v.volts;
      return [
        chk(ok1, `Entrée + à ${fV(vin)}.`, `Entrée + à ${fV(vin)} au lieu de ${fV(0.95 * c.v.volts)} : ajuste le pont (par exemple 1 kΩ et 18 kΩ).`),
        chk(Math.abs(vout - vin) <= 0.01 * Math.max(vin, 0.1), `La sortie suit : ${fV(vout)}.`, `La sortie ne monte qu'à ${fV(vout)} pour ${fV(vin)} en entrée : ${q.model === "rrio" ? "vérifie que la sortie revient sur l'entrée −." : "cet AOP ne monte pas assez près du +. Prends l'AOP rail à rail."}`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— 4.7 · Autres amplificateurs et types d'AOP ———
  {
    id: "a-slew", level: 4, chapitre: 6, title: "Le signal rapide et ample", client: "Fabricant de sonars", difficulty: "difficile",
    brief: (v) => `Pour l'essai de vitesse, l'ampli casque doit sortir une sinusoïde de 10 V crête à ${fHz(v.p!.f)}, à partir de ${fV(v.p!.vin)} crête. Pente nécessaire : 6,28 × f × 10 V ≈ ${fr((2 * Math.PI * v.p!.f * 10) / 1e6, 1)} V/µs. Trois AOP au choix (en ±15 V) : vérifie leur vitesse de balayage avant de câbler.`,
    specs: (v) => ["Sortie de 10 V crête, à 10 % près.", "Sinusoïde propre : pas de triangle.", `Gain ≈ ${fr(10 / v.p!.vin, 1)}, non-inverseur.`, "LM358 : 0,3 V/µs. µA741 : 0,5 V/µs. TL071 : 13 V/µs."],
    palette: { secteur: sine("Pilote"), aop: 1, aopModels: ["lm358", "ua741", "tl071"], aopSupply: [-15, 15], resistances: 3, oscillo: 1 }, need: { gbf: 1, aop: 1, oscillo: 1 }, minR: 2,
    time: (v) => ({ tEnd: 10 / v.p!.f, dt: 1 / (v.p!.f * 100) }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 2, f: 50000 } }, { volts: 0, min: 0, max: 0, p: { vin: 1, f: 40000 } }, { volts: 0, min: 0, max: 0, p: { vin: 2, f: 30000 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie de l'AOP");
      const y = ac(tail(out, 0.4));
      const a = amp(y), rms = Math.sqrt(y.reduce((s, x) => s + x * x, 0) / y.length);
      const crest = rms > 0 ? a / rms : 0;
      const model = c.of("aop")[0]?.model ?? "tl071";
      return [
        chk(a >= 9 && a <= 11, `Sortie à ${fV(a, 1)} crête.`, `Sortie à ${fV(a, 1)} crête au lieu de 10 V${model !== "tl071" ? " : cet AOP n'est pas assez rapide, sa sortie n'arrive pas à suivre." : "."}`),
        chk(Math.abs(crest - Math.SQRT2) < 0.08, "Sinusoïde propre.", `La sortie est déformée en triangle (facteur de crête ${fr(crest, 2)}) : l'AOP est limité par sa vitesse de balayage.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "a-741", level: 4, chapitre: 6, title: "Le vieux µA741 du labo", client: "Ton studio · banc d'essai", difficulty: "moyen",
    brief: (v) => `Le TL071 est pris sur la console. Il reste dans le tiroir un LM358 et un µA741, en ±15 V. Le banc d'essai doit sortir 6 V crête à ${fHz(v.p!.f)}, à partir de ${fV(v.p!.vin)} crête. Pente nécessaire : 6,28 × f × 6 V ≈ ${fr((2 * Math.PI * v.p!.f * 6) / 1e6, 2)} V/µs. L'un des deux y arrive, l'autre non.`,
    specs: (v) => ["Sortie de 6 V crête, à 10 % près.", "Sinusoïde propre : pas de triangle.", `Gain ≈ ${fr(6 / v.p!.vin, 1)}, non-inverseur.`, "LM358 : 0,3 V/µs. µA741 : 0,5 V/µs."],
    palette: { secteur: sine("Pilote"), aop: 1, aopModels: ["lm358", "ua741"], aopSupply: [-15, 15], resistances: 3, oscillo: 1 }, need: { gbf: 1, aop: 1, oscillo: 1 }, minR: 2,
    time: (v) => ({ tEnd: 10 / v.p!.f, dt: 1 / (v.p!.f * 100) }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 1, f: 12000 } }, { volts: 0, min: 0, max: 0, p: { vin: 2, f: 12000 } }, { volts: 0, min: 0, max: 0, p: { vin: 1.5, f: 11000 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie de l'AOP");
      const y = ac(tail(out, 0.4));
      const a = amp(y), rms = Math.sqrt(y.reduce((s, x) => s + x * x, 0) / y.length);
      const crest = rms > 0 ? a / rms : 0;
      const model = c.of("aop")[0]?.model ?? "lm358";
      return [
        chk(a >= 5.4 && a <= 6.6, `Sortie à ${fV(a, 1)} crête.`, `Sortie à ${fV(a, 1)} crête au lieu de 6 V${model !== "ua741" ? " : cet AOP n'est pas assez rapide, sa sortie n'arrive pas à suivre." : "."}`),
        chk(Math.abs(crest - Math.SQRT2) < 0.08, "Sinusoïde propre.", `La sortie est déformée en triangle (facteur de crête ${fr(crest, 2)}) : l'AOP est limité par sa vitesse de balayage.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "a-booster", level: 4, chapitre: 6, title: "L'AOP qui pousse un transistor", client: "Banc de test automobile", difficulty: "difficile",
    brief: (v) => `Le module de ${v.load} Ω doit recevoir exactement ${fV(v.target!, 1)} depuis la pile de ${v.volts} V, soit ${fmA((v.target! / v.load!) * 1000)} : bien plus que les 25 mA d'un AOP. Un NPN en suiveur fournit le courant ; l'AOP (LM358, alimenté par la pile) corrige ses 0,65 V de VBE en prenant sa contre-réaction sur l'émetteur.`,
    specs: (v) => [`Module à ${fV(v.target!, 1)}, à 3 % près, lu au voltmètre.`, "Consigne : un pont de deux résistances sur l'entrée +.", "Sortie de l'AOP sur la base, collecteur au +, émetteur sur le module et sur l'entrée −.", "L'AOP ne doit pas être en limitation de courant."],
    palette: { aop: 1, aopModels: ["lm358"], aopSupply: "single", npn: 1, resistances: 2, charge: true, voltmetre: true }, need: { aop: 1, npn: 1, charge: 1, voltmetre: 1 }, minR: 2,
    variants: [{ volts: 12, min: 0, max: 0, load: 100, target: 5 }, { volts: 15, min: 0, max: 0, load: 150, target: 9 }, { volts: 9, min: 0, max: 0, load: 68, target: 3.3 }],
    extra: (c) => {
      const u = Math.abs(acrossPart(c, "charge"));
      const t = c.v.target!;
      return [
        chk(Math.abs(u - t) <= 0.03 * t, `Le module reçoit ${fV(u)}.`, `Le module reçoit ${fV(u)} au lieu de ${fV(t, 1)}${Math.abs(t - u - 0.65) < 0.25 ? " : il manque les 0,65 V du VBE. Prends la contre-réaction sur l'émetteur, pas sur la base." : "."}`),
        notLimited(c),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 4.8 · Montages typiques ———
  {
    id: "a-alim-labo", level: 4, chapitre: 5, title: "L'alimentation stabilisée", client: "Atelier d'électronique", difficulty: "difficile",
    brief: (v) => `Une alimentation stabilisée à ${fV(v.target!, 1)} pour un module de ${v.load} Ω, à partir d'une pile de ${v.volts} V qui peut monter de 3 V. Référence zener 5,1 V, AOP non-inverseur (LM358 alimenté par la pile) et NPN ballast.`,
    specs: (v) => [`Sortie à ${fV(v.target!, 1)}, à 3 % près, lue au voltmètre.`, `À ${v.volts + 3} V, la sortie bouge de moins de 1 %.`, "Sortie = 5,1 V × (1 + Rf / R1), Rf de l'émetteur vers l'entrée −, R1 de l'entrée − à la masse.", "Le NPN ne doit pas griller : vérifie sa puissance."],
    palette: { aop: 1, aopModels: ["lm358"], aopSupply: "single", zener: 1, npn: 1, resistances: 4, charge: true, voltmetre: true }, need: { aop: 1, zener: 1, npn: 1, charge: 1, voltmetre: 1 }, minR: 3,
    variants: [{ volts: 15, min: 0, max: 0, load: 150, target: 10 }, { volts: 18, min: 0, max: 0, load: 220, target: 13.5 }, { volts: 12, min: 0, max: 0, load: 100, target: 7.5 }],
    extra: (c) => {
      const u1 = Math.abs(acrossPart(c, "charge")), u2 = Math.abs(acrossPart(c, "charge", { volts: c.v.volts + 3 }));
      const t = c.v.target!;
      return [
        chk(Math.abs(u1 - t) <= 0.03 * t, `Sortie à ${fV(u1)}.`, `Sortie à ${fV(u1)} au lieu de ${fV(t, 1)} : règle le gain 1 + Rf / R1 ≈ ${fr(t / 5.1, 2)}.`),
        chk(u1 > 0 && Math.abs(u2 - u1) / u1 < 0.01, `À ${c.v.volts + 3} V : ${fV(u2)}, stable.`, `À ${c.v.volts + 3} V, la sortie passe à ${fV(u2)} : la référence doit venir de la zener.`),
        notLimited(c), notLimited(c, c.v.volts + 3),
      ];
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "a-oscillateur", level: 4, chapitre: 9, title: "L'oscillateur à relaxation", client: "Fabricant de métronomes", difficulty: "difficile",
    brief: (v) => `Un signal carré à ${fHz(v.p!.f)} sans aucun générateur : un trigger de Schmitt dont la sortie charge et décharge un condensateur à travers une résistance. Une seule pile de ${v.volts} V : trois résistances égales sur l'entrée + (vers le +, vers la masse, vers la sortie) donnent les seuils à 1/3 et 2/3 de la pile.`,
    specs: (v) => [`Fréquence de ${fHz(v.p!.f)} à 10 % près, mesurée à l'oscilloscope sur la sortie.`, "La sortie bascule entre les rails (plus de la moitié de la pile d'écart).", "Rapport cyclique entre 40 et 60 %.", "Avec des seuils à 1/3 et 2/3 : période ≈ 1,39 × R × C, donc f ≈ 0,72 / (R × C)."],
    palette: { piles: 1, aop: 1, aopModels: ["lm358", "rrio"], aopSupply: "single", condensateur: 1, resistances: 4, oscillo: 1 }, need: { pile: 1, aop: 1, condensateur: 1, oscillo: 1 }, minR: 4,
    time: (v) => ({ tEnd: 14 / v.p!.f, dt: 1 / (v.p!.f * 200) }),
    variants: [{ volts: 9, min: 0, max: 0, p: { f: 1000 } }, { volts: 9, min: 0, max: 0, p: { f: 500 } }, { volts: 12, min: 0, max: 0, p: { f: 1500 } }],
    extra: (c) => {
      const sim = c.time();
      const out = scopeOf(sim);
      if (!out) return noScope("sur la sortie de l'AOP");
      const y = tail(out, 0.6), t = tail(sim.t, 0.6);
      const m = measureSignal(t, y);
      const f = c.v.p!.f;
      const mid = (m.max + m.min) / 2, duty = y.filter((x) => x > mid).length / Math.max(1, y.length);
      return [
        chk(m.pp > c.v.volts / 2 && m.freq > 0, "La sortie oscille d'un rail à l'autre.", "La sortie n'oscille pas : il faut une réaction positive (sortie vers l'entrée +) et le condensateur sur l'entrée −, chargé par une résistance depuis la sortie."),
        chk(Math.abs(m.freq - f) <= 0.1 * f, `Fréquence mesurée : ${fHz(m.freq)}.`, `Fréquence mesurée : ${m.freq ? fHz(m.freq) : "aucune"} au lieu de ${fHz(f)} : RC ≈ 0,72 / f = ${fr((0.72 / f) * 1000, 2)} ms.`),
        chk(duty >= 0.4 && duty <= 0.6, `Rapport cyclique de ${fr(duty * 100, 0)} %.`, `Rapport cyclique de ${fr(duty * 100, 0)} % : les trois résistances de l'entrée + doivent être égales.`, false),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 4.9 · Compensation en fréquence ———
  {
    id: "a-filtre", level: 4, chapitre: 7, title: "Couper les aigus dans la boucle", client: "Fabricant d'instruments de mesure", difficulty: "moyen",
    brief: (v) => `Un ampli inverseur de gain ${fr(v.p!.g, 1)} doit aussi couper le souffle au-dessus de la voix : un condensateur en parallèle sur Rf fait chuter le gain au-delà de fc = 1 / (6,28 × Rf × C). Fréquence de coupure visée : ${fHz(v.p!.fc)}. AOP TL071 en ±12 V.`,
    specs: (v) => [`À ${fHz(v.p!.fc / 10)} : gain ${fr(v.p!.g, 1)} à 8 % près.`, `À ${fHz(v.p!.fc)} : gain divisé par √2 (${fr(v.p!.g / Math.SQRT2, 2)}), à 10 % près.`, `À ${fHz(v.p!.fc * 10)} : gain inférieur à ${fr(v.p!.g / 7, 2)}.`],
    palette: { secteur: sine("Capteur"), aop: 1, resistances: 3, condensateur: 1, oscillo: 1 }, need: { gbf: 1, aop: 1, condensateur: 1, oscillo: 1 }, minR: 2,
    time: (v) => ({ tEnd: 8 / v.p!.fc, dt: 1 / (v.p!.fc * 100) }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 0.5, g: 10, fc: 1000, f: 1000 } }, { volts: 0, min: 0, max: 0, p: { vin: 1, g: 4.7, fc: 500, f: 500 } }, { volts: 0, min: 0, max: 0, p: { vin: 2, g: 2.2, fc: 2000, f: 2000 } }],
    extra: (c) => {
      const { vin, g, fc } = c.v.p!;
      const gainAt = (f: number) => {
        const sim = c.time({ tEnd: 8 / f, dt: 1 / (f * 100), wave: { freq: f } as Partial<Wave> });
        const out = scopeOf(sim);
        return out ? amp(ac(tail(out, 0.4))) / vin : null;
      };
      const lo = gainAt(fc / 10), mid = gainAt(fc), hi = gainAt(fc * 10);
      if (lo === null || mid === null || hi === null) return noScope("sur la sortie de l'AOP");
      return [
        chk(Math.abs(lo - g) <= 0.08 * g, `Gain à ${fHz(fc / 10)} : ${fr(lo, 2)}.`, `Gain à ${fHz(fc / 10)} : ${fr(lo, 2)} au lieu de ${fr(g, 1)} : Rf / R1 fixe le gain.`),
        chk(Math.abs(mid - g / Math.SQRT2) <= 0.1 * (g / Math.SQRT2), `Gain à ${fHz(fc)} : ${fr(mid, 2)}, la coupure est au bon endroit.`, `Gain à ${fHz(fc)} : ${fr(mid, 2)} au lieu de ${fr(g / Math.SQRT2, 2)} : choisis C = 1 / (6,28 × Rf × ${fHz(fc)}).`),
        chk(hi < g / 7, `Gain à ${fHz(fc * 10)} : ${fr(hi, 2)}, le bruit est atténué.`, `Gain à ${fHz(fc * 10)} : ${fr(hi, 2)} : le condensateur doit être en parallèle sur Rf.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
];
