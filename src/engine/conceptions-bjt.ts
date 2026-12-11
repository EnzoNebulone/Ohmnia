/**
 * Niveau 2 · Transistors bipolaires : missions de conception de schéma,
 * de l'interrupteur à transistor au push-pull et au miroir de courant.
 */
import type { Check, ConceptionMission, Ctx } from "./conceptions";
import { bjtPins as pins, measureSignal, simulate, simulateTime, type Sheet } from "./schema";

export const XP = { facile: 50, moyen: 70, difficile: 100 } as const;
export const fr = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
export const fV = (x: number, d = 2) => `${fr(x, d)} V`;
export const fmA = (x: number) => `${fr(x, 1)} mA`;
export const near = (x: number, target: number, tol: number) => Math.abs(x - target) <= tol * Math.abs(target);
export const chk = (ok: boolean, okText: string, badText: string, hard = true): Check => ({ ok, hard, text: ok ? okText : badText });
export const tail = <T,>(xs: T[], frac = 0.5) => xs.slice(Math.floor(xs.length * (1 - frac)));
export const allClosed = (c: Ctx) => Object.fromEntries(c.of("inter").map((p) => [p.id, true]));

/** Tension aux bornes d'un composant à deux bornes, en continu (voltmètre virtuel). */
export function dcAcross(c: Ctx, id: string, volts = c.v.volts): number {
  const p = c.sheet.parts.find((x) => x.id === id)!;
  const probe: Sheet = { parts: [...c.sheet.parts, { id: "__v", kind: "voltmetre", a: p.a, b: p.b }] };
  return simulate(probe, volts, { closed: allClosed(c), nominal: c.v.nominal }).volts.__v ?? 0;
}

/** La voie de l'oscilloscope : sa trace une fois le régime établi. */
export function scopeTrace(sim: ReturnType<Ctx["time"]>, ch: 1 | 2 = 1) {
  const s = sim.scopes.find((x) => x.ch === ch) ?? sim.scopes[0];
  return s ? measureSignal(tail(sim.t), tail(s.v)) : null;
}

/** Le même schéma, avec un autre gain pour chaque transistor. */
export const withBeta = (sheet: Sheet, beta: number): Sheet => ({ parts: sheet.parts.map((p) => (p.kind === "npn" || p.kind === "pnp" ? { ...p, beta } : p)) });

export const ampSource = (label: string) => (v: { p?: Record<string, number> }) => ({ label: `${label} ${fV(v.p!.vin)} crête, 1 kHz`, wave: { shape: "sine" as const, peak: v.p!.vin, freq: 1000 } });

/** Contrôles d'un étage amplificateur : gain mesuré à l'oscilloscope, sans écrêtage. */
export function gainChecks(c: Ctx, sim: ReturnType<Ctx["time"]>, gain: number, tol: number): Check[] {
  const m = scopeTrace(sim);
  if (!m) return [chk(false, "", "Branche l'oscilloscope sur la sortie : la pointe sur le collecteur, la pince à la masse.")];
  const g = m.pp / (2 * c.v.p!.vin);
  const up = m.max - m.mean, down = m.mean - m.min;
  const sym = up > 0 && down > 0 && Math.min(up, down) / Math.max(up, down) > 0.75;
  return [
    chk(g > 1.5, `La sortie varie de ${fV(m.pp)} crête à crête.`, `La sortie ne varie que de ${fV(m.pp)} : le transistor est bloqué ou saturé au repos. Vérifie le pont de base et le condensateur de liaison.`),
    chk(near(g, gain, tol), `Gain mesuré : ${fr(g, 1)}, pour ${gain} demandé.`, `Gain mesuré : ${fr(g, 1)} au lieu de ${gain}. Rappel : G ≈ RC / RE.`),
    chk(sym, "Le signal de sortie n'est pas écrêté.", "Le signal de sortie est écrêté d'un côté : place le collecteur au repos à mi-chemin entre l'alimentation et l'émetteur.", false),
  ];
}

export const BJT_CONCEPTIONS: ConceptionMission[] = [
  // ——— 2.1 · Introduction ———
  {
    id: "b-commande", level: 2, chapitre: 1, title: "Le bouton qui ne chauffe pas", client: "Atelier du lycée", difficulty: "facile",
    brief: (v) => `Le bouton du pupitre est minuscule : il ne supporte que 2 mA. Il doit pourtant allumer une LED rouge à ${v.min}–${v.max} mA sur la pile de ${v.volts} V. Le bouton commande la base d'un transistor NPN, la LED est dans son collecteur.`,
    specs: (v) => ["Bouton fermé : LED allumée. Ouvert : éteinte.", `LED entre ${v.min} et ${v.max} mA.`, "Le bouton ne laisse passer que 2 mA au plus.", "Émetteur à la masse, une résistance dans la base, une dans le collecteur."],
    palette: { led: ["rouge"], inter: 1, npn: 1, resistances: 2 }, need: { "led:rouge": 1, inter: 1, npn: 1 }, minR: 2,
    logics: [(s) => ({ "led:rouge": s[0] })], range: true,
    hint: "Le transistor ne conduit que si un petit courant entre dans sa base (VBE ≈ 0,65 V).",
    variants: [{ volts: 9, min: 12, max: 20 }, { volts: 12, min: 15, max: 25 }, { volts: 5, min: 8, max: 15 }],
    extra: (c) => {
      const s = c.dc({ closed: allClosed(c) });
      const ib = Math.max(...c.of("inter").map((p) => s.currents[p.id] ?? 0));
      return [chk(ib <= 2, `Le bouton ne porte que ${fmA(ib)}.`, `Le bouton porte ${fmA(ib)} : augmente la résistance de base (IB ≈ IC / 10 suffit).`)];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "b-bip", level: 2, chapitre: 7, title: "Le bip de mise sous tension", client: "Ton ampli · sortie", difficulty: "facile",
    brief: (v) => `Avant de câbler le push-pull, fais déjà sonner le haut-parleur de 8 Ω : un bouton, un BD139 en interrupteur, et le haut-parleur dans son collecteur. Sur ${v.volts} V il lui faut entre ${v.min} et ${v.max} mA, pas plus : une résistance en série le limite, et à ce courant elle chauffe. Choisis aussi sa puissance.`,
    specs: (v) => ["Bouton appuyé : le courant passe dans le haut-parleur. Relâché : rien.", `Haut-parleur entre ${v.min} et ${v.max} mA.`, "Transistor saturé : il ne dissipe presque rien.", "Aucune résistance au-delà de sa puissance : P = R × I²."],
    palette: { inter: 1, npn: 1, npnRef: "BD139", ecouteur: 1, ecouteurValues: [8], resistances: 2, watts: true }, need: { inter: 1, npn: 1, ecouteur: 1 }, minR: 2,
    logics: [() => ({})],
    hint: "Émetteur à la masse ; haut-parleur et résistance en série entre le + et le collecteur ; bouton et résistance de base entre le + et la base.",
    variants: [{ volts: 9, min: 100, max: 200 }, { volts: 12, min: 100, max: 200 }, { volts: 6, min: 100, max: 200 }],
    extra: (c) => {
      const hp = c.of("ecouteur")[0];
      const on = c.dc({ closed: allClosed(c) }), off = c.dc({ closed: Object.fromEntries(c.of("inter").map((p) => [p.id, false])) });
      const i = on.currents[hp.id] ?? 0, i0 = off.currents[hp.id] ?? 0;
      const q = on.bjts[0];
      return [
        chk(i >= c.v.min && i <= c.v.max, `Bouton appuyé : ${fmA(i)} dans le haut-parleur.`, `Bouton appuyé : ${fmA(i)} dans le haut-parleur au lieu de ${c.v.min} à ${c.v.max} mA. Transistor saturé : I ≈ (U − 0,2 V) / (R + 8 Ω).`),
        chk(i0 < 1, "Bouton relâché : plus de courant.", `Bouton relâché, il passe encore ${fmA(i0)} : le bouton doit commander la base.`),
        chk(!!q && q.region === "saturé", "Le transistor est saturé : il reste froid.", `Le transistor n'est pas saturé (VCE = ${fV(q?.vce ?? 0)}) : il chauffe. Donne-lui plus de courant de base : IB ≈ IC / 10.`),
      ];
    },
    xpPerStar: XP.facile,
  },
  // ——— 2.2 · Quelques circuits de base ———
  {
    id: "b-lampe", level: 2, chapitre: 2, title: "Commander une lampe de 2 W", client: "Vitrine de la boulangerie", difficulty: "facile",
    brief: (v) => `Une lampe de ${v.volts} V · 2 W, commandée par un petit interrupteur à travers un transistor. Le transistor doit être franchement saturé : s'il reste en régime linéaire, il chauffe.`,
    specs: (v) => ["Interrupteur fermé : la lampe éclaire normalement. Ouvert : éteinte.", `Courant de la lampe : environ ${fmA((2 / v.volts) * 1000)}.`, "Transistor saturé (VCE < 0,4 V) : prévois IB ≈ IC / 10.", "L'interrupteur ne porte pas plus de 50 mA."],
    palette: { lampe: 1, inter: 1, npn: 1, resistances: 1 }, need: { lampe: 1, inter: 1, npn: 1 }, minR: 1,
    logics: [(s) => ({ lampe: s[0] })],
    hint: "La lampe va du + au collecteur ; l'interrupteur et une résistance amènent le courant de base.",
    variants: [{ volts: 9, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    extra: (c) => {
      const s = c.dc({ closed: allClosed(c) });
      const q = s.bjts[0];
      const ib = Math.max(...c.of("inter").map((p) => s.currents[p.id] ?? 0));
      return [
        chk(!!q && q.region === "saturé", `Transistor saturé (VCE = ${fV(q?.vce ?? 0)}).`, `Le transistor n'est pas saturé (VCE = ${fV(q?.vce ?? 0)}) : il chauffe. Diminue la résistance de base.`, false),
        chk(ib <= 50, `L'interrupteur porte ${fmA(ib)}.`, `L'interrupteur porte ${fmA(ib)} : c'est trop, la résistance de base est trop faible.`),
      ];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "b-suiveur", level: 2, chapitre: 3, title: "Un pont qui ne s'écroule pas", client: "Club de robotique", difficulty: "facile",
    brief: (v) => `L'étage suivant (module de ${v.load} Ω) veut ${fV(v.target!, 1)}. Un pont seul s'écroulerait sous une charge aussi lourde : le pont fixe la tension d'une base, et un suiveur d'émetteur fournit le courant.`,
    specs: (v) => [`Tension sur le module : ${fV(v.target!, 1)} à 6 % près.`, "Le module est dans l'émetteur du transistor, le collecteur au +.", "Rappel : VE = VB − 0,65 V. Le pont vise donc la tension voulue + 0,65 V.", "La pile ne fournit pas plus de 25 % en plus du courant du module : le pont reste léger."],
    palette: { charge: true, voltmetre: true, npn: 1, resistances: 2 }, need: { npn: 1, charge: 1 }, minR: 2, logics: [() => ({})],
    variants: [{ volts: 12, min: 0, max: 0, load: 220, target: 5 }, { volts: 9, min: 0, max: 0, load: 100, target: 3.3 }, { volts: 15, min: 0, max: 0, load: 330, target: 6 }],
    extra: (c) => {
      const rl = c.of("charge")[0];
      const u = Math.abs(dcAcross(c, rl.id));
      const s = c.dc();
      const iLoad = (u / (c.v.load ?? 1000)) * 1000;
      return [
        chk(near(u, c.v.target!, 0.06), `Le module reçoit ${fV(u)}.`, `Le module reçoit ${fV(u)} au lieu de ${fV(c.v.target!, 1)}. Le pont doit donner VB = ${fV(c.v.target! + 0.65, 1)} sur la base.`),
        chk(s.sourceMA <= 1.25 * iLoad + 0.5, `Le pont ne consomme que ${fmA(Math.max(0, s.sourceMA - iLoad))}.`, `La pile fournit ${fmA(s.sourceMA)} pour ${fmA(iLoad)} dans le module : ton pont est trop gourmand, prends des résistances plus grandes (le transistor divise la charge par β).`, false),
      ];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "b-source", level: 2, chapitre: 4, title: "Une LED qui ignore la pile", client: "Fabricant de lampes frontales", difficulty: "moyen",
    brief: (v) => `Le voyant de l'ampli doit garder la même lumière que la pile soit neuve ou fatiguée. Fais passer ${v.min}–${v.max} mA dans la LED blanche avec une source de courant à transistor, et que le courant ne bouge presque pas si la pile monte de 3 V.`,
    specs: (v) => [`LED entre ${v.min} et ${v.max} mA, sur ${v.volts} V.`, `Sur ${v.volts + 3} V, le courant de la LED varie de moins de 10 %.`, "La LED est dans le collecteur ; IC ≈ (VB − 0,65) / RE.", "Pour que VB ne dépende pas de la pile, une zener la fixe."],
    palette: { led: ["blanc"], npn: 1, zener: 1, resistances: 3 }, need: { "led:blanc": 1, npn: 1 }, minR: 2, range: true,
    hint: "Une zener polarisée par une résistance fixe la tension de base ; RE fixe le courant.",
    variants: [{ volts: 12, min: 18, max: 23 }, { volts: 9, min: 9, max: 12 }, { volts: 15, min: 13, max: 17 }],
    extra: (c) => {
      const led = c.of("led")[0];
      const i1 = Math.max(0, (simulate(c.sheet, c.v.volts).currents[led.id] ?? 0));
      const i2 = Math.max(0, (simulate(c.sheet, c.v.volts + 3).currents[led.id] ?? 0));
      const d = i1 > 0 ? Math.abs(i2 - i1) / i1 : 1;
      return [chk(d < 0.1, `Sur ${c.v.volts + 3} V, la LED passe de ${fmA(i1)} à ${fmA(i2)} : quasi constant.`, `Sur ${c.v.volts + 3} V, la LED passe de ${fmA(i1)} à ${fmA(i2)} (${fr(d * 100, 0)} %). La tension de base suit la pile : fixe-la avec la zener.`)];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "b-ec", level: 2, chapitre: 5, title: "Préampli de micro", client: "Radio associative", difficulty: "moyen",
    brief: (v) => `Le détecteur de la radio donne ${fV(v.p!.vin)} crête. Il faut un gain de ${v.p!.gain} avec un seul transistor en émetteur commun, sur la pile de ${v.volts} V. Le signal passe par un condensateur de liaison, qui bloque le continu.`,
    specs: (v) => [`Gain mesuré à l'oscilloscope : ${v.p!.gain} à 20 % près (G ≈ RC / RE).`, "Sortie non écrêtée : collecteur au repos vers le milieu de sa plage.", "Pont de base raide (environ 10 fois le courant de base).", "Oscilloscope : pointe sur le collecteur, pince à la masse."],
    palette: { secteur: ampSource("Micro"), piles: 1, npn: 1, resistances: 4, condensateur: 1, oscillo: 1 },
    need: { pile: 1, gbf: 1, npn: 1, condensateur: 1, oscillo: 1 }, minR: 4,
    time: () => ({ tEnd: 0.004, dt: 2e-5, dcStart: true }),
    variants: [{ volts: 12, min: 0, max: 0, p: { vin: 0.1, gain: 10 } }, { volts: 9, min: 0, max: 0, p: { vin: 0.2, gain: 5 } }, { volts: 15, min: 0, max: 0, p: { vin: 0.05, gain: 20 } }],
    extra: (c) => gainChecks(c, c.time(), c.v.p!.gain, 0.2),
    xpPerStar: XP.moyen,
  },
  {
    id: "b-relais", level: 2, chapitre: 2, title: "Relais piloté sans casse", client: "Arrosage automatique", difficulty: "moyen",
    brief: (v) => `Une bobine de relais (${v.volts} V) commandée par un transistor. À la coupure, la bobine produit une surtension qui détruit le transistor si rien ne l'absorbe. Le collecteur ne doit jamais dépasser ${fV(v.volts + 2, 0)}.`,
    specs: (v) => ["Interrupteur fermé : la bobine reçoit au moins 75 % de son courant.", `À la coupure, VCE ne dépasse pas ${fV(v.volts + 2, 0)}.`, "Une diode de roue libre aux bornes de la bobine, cathode côté +."],
    palette: { bobine: 1, inter: 1, npn: 1, diode: 1, resistances: 1 }, need: { bobine: 1, inter: 1, npn: 1, diode: 1 }, minR: 1,
    time: () => ({ tEnd: 0.06, dt: 2e-5, toggleAt: 0.03 }),
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }],
    extra: (c) => {
      const sim = c.time({ closed: allClosed(c) });
      const l = c.of("bobine")[0], q = c.of("npn")[0];
      const k0 = sim.t.findIndex((t) => t >= 0.03);
      const il = Math.abs(sim.mA(l.id)[k0 - 1] ?? 0);
      const nominal = (c.v.volts / (l.ohms ?? 50)) * 1000;
      const { c: pc, e: pe } = pins(q);
      const vc = sim.trace.v[c.node(pc)] ?? [], ve = sim.trace.v[c.node(pe)] ?? [];
      const peak = Math.max(0, ...vc.slice(k0).map((x, k) => Math.abs(x - (ve[k0 + k] ?? 0))));
      return [
        chk(il > 0.75 * nominal, `Bobine alimentée : ${fmA(il)}.`, `Interrupteur fermé, la bobine ne reçoit que ${fmA(il)} : sature le transistor.`),
        chk(peak <= c.v.volts + 2, `À la coupure : ${fV(peak, 1)} au plus sur le collecteur.`, `À la coupure : ${fV(peak, 0)} sur le collecteur ! Le transistor claquerait. Diode aux bornes de la bobine, cathode côté +.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "b-jour", level: 2, chapitre: 2, title: "Le voyant de jour", client: "Ton ampli · façade", difficulty: "moyen",
    brief: (v) => `Sur ${v.volts} V, une LED rouge doit s'allumer quand la pièce est éclairée et s'éteindre dans le noir. Une photorésistance (10 kΩ environ à la lumière, 250 kΩ dans le noir) mesure la lumière, mais elle ne peut pas alimenter la LED : c'est un transistor qui commute.`,
    specs: (v) => [`À la lumière : LED entre ${v.min} et ${v.max} mA, transistor saturé.`, "Dans le noir : LED éteinte (moins de 0,5 mA).", "La photorésistance ne porte que le courant de base : moins de 2 mA.", "Une résistance entre base et émetteur tient le transistor bloqué dans le noir."],
    palette: { led: ["rouge"], npn: 1, ldr: 1, resistances: 2 }, need: { "led:rouge": 1, npn: 1, ldr: 1 }, minR: 2, range: true,
    hint: "La photorésistance du + vers la base, une résistance de la base à l'émetteur, la LED et sa résistance dans le collecteur.",
    variants: [{ volts: 9, min: 8, max: 20 }, { volts: 12, min: 10, max: 20 }, { volts: 6, min: 8, max: 20 }],
    extra: (c) => {
      const led = c.of("led")[0], ldr = c.of("ldr")[0];
      const jour = c.dc({ lux: 100 }), nuit = c.dc({ lux: 1 });
      const iNuit = nuit.currents[led.id] ?? 0, iLdr = jour.currents[ldr.id] ?? 0;
      return [
        chk(iNuit < 0.5, `Dans le noir : ${fmA(iNuit)} dans la LED, elle est éteinte.`, `Dans le noir, la LED reçoit encore ${fmA(iNuit)}. La photorésistance laisse passer un peu de courant : une résistance entre base et émetteur le détourne et bloque le transistor.`),
        chk(iLdr > 0.02 && iLdr < 2, `La photorésistance ne porte que ${fmA(iLdr)} : le courant de base.`, `La photorésistance porte ${fmA(iLdr)}. Elle doit commander la base (moins de 2 mA), pas alimenter la LED.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— 2.3 · Ebers et Moll ———
  {
    id: "b-ec-stable", level: 2, chapitre: 5, title: "Un gain qui ne dépend pas du transistor", client: "Fabricant d'interphones", difficulty: "difficile",
    brief: (v) => `En série, les transistors livrés ont un β entre 50 et 300. L'ampli doit donner un gain de ${v.p!.gain} avec n'importe lequel. Pas de condensateur de découplage sur l'émetteur : RE reste dans le circuit et stabilise tout.`,
    specs: (v) => [`Gain ${v.p!.gain} à 15 % près avec β = 50 comme avec β = 300.`, "G = RC / (RE + re), avec re = 25 mV / IC : garde RE grand devant re.", "Pont de base raide : son courant ≥ 10 × IB pour β = 50.", "Oscilloscope sur le collecteur."],
    palette: { secteur: ampSource("Micro"), piles: 1, npn: 1, resistances: 4, condensateur: 1, oscillo: 1 },
    need: { pile: 1, gbf: 1, npn: 1, condensateur: 1, oscillo: 1 }, minR: 4,
    time: () => ({ tEnd: 0.004, dt: 2e-5, dcStart: true }),
    variants: [{ volts: 12, min: 0, max: 0, p: { vin: 0.1, gain: 8 } }, { volts: 15, min: 0, max: 0, p: { vin: 0.1, gain: 10 } }, { volts: 9, min: 0, max: 0, p: { vin: 0.15, gain: 5 } }],
    extra: (c) => {
      const run = (beta: number) => {
        const preset = ampSource("Micro")(c.v).wave;
        const sh = withBeta({ parts: c.sheet.parts.map((p) => (p.kind === "gbf" ? { ...p, ohms: 0.5, wave: preset } : p)) }, beta);
        return simulateTime(sh, c.v.volts, { tEnd: 0.004, dt: 2e-5, dcStart: true });
      };
      const lo = run(50), hi = run(300);
      const g = (s: typeof lo) => (scopeTrace(s)?.pp ?? 0) / (2 * c.v.p!.vin);
      const g1 = g(lo), g2 = g(hi), want = c.v.p!.gain;
      return [
        chk(near(g1, want, 0.15), `β = 50 : gain ${fr(g1, 1)}.`, `β = 50 : gain ${fr(g1, 1)} au lieu de ${want}. Ton pont de base est trop faible pour un transistor de petit gain.`),
        chk(near(g2, want, 0.15), `β = 300 : gain ${fr(g2, 1)}.`, `β = 300 : gain ${fr(g2, 1)} au lieu de ${want}.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 2.4 · Blocs d'amplification ———
  {
    id: "b-darlington", level: 2, chapitre: 7, title: "Un moteur au bout d'un fil fin", client: "Maquettiste ferroviaire", difficulty: "moyen",
    brief: (v) => `Le moteur d'antenne (${v.volts} V · 3 W) doit être commandé par un contact qui ne fournit que ${fr(v.p!.ib, 1)} mA. Un seul transistor ne suffit pas : multiplie les gains.`,
    specs: (v) => ["Interrupteur fermé : le moteur tourne. Ouvert : arrêté.", `L'interrupteur porte ${fr(v.p!.ib, 1)} mA au plus.`, "Darlington : l'émetteur du premier transistor attaque la base du second, collecteurs reliés."],
    palette: { moteur: 1, inter: 1, npn: 2, resistances: 1 }, need: { moteur: 1, inter: 1, npn: 2 }, minR: 1,
    logics: [(s) => ({ moteur: s[0] })],
    hint: "Avec un β total de 150 × 150, quelques dizaines de µA dans la base suffisent.",
    variants: [{ volts: 9, min: 0, max: 0, p: { ib: 0.2 } }, { volts: 12, min: 0, max: 0, p: { ib: 0.2 } }, { volts: 6, min: 0, max: 0, p: { ib: 0.3 } }],
    extra: (c) => {
      const s = c.dc({ closed: allClosed(c) });
      const ib = Math.max(...c.of("inter").map((p) => s.currents[p.id] ?? 0));
      return [chk(ib <= c.v.p!.ib, `L'interrupteur ne porte que ${fmA(ib)}.`, `L'interrupteur porte ${fmA(ib)} : trop pour le contact. Augmente la résistance de base, et monte les deux transistors en Darlington.`)];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "b-pushpull", level: 2, chapitre: 7, title: "Étage de sortie audio", client: "Fablab musique", difficulty: "difficile",
    brief: (v) => `Le haut-parleur (module de ${v.load} Ω) doit recevoir le signal de ${fV(v.p!.vin)} crête sans déformation. Deux alimentations : deux piles de ${v.volts} V, le point milieu est la masse. Un NPN pousse, un PNP tire.`,
    specs: (v) => ["Le signal passe dans le haut-parleur (au moins 50 % de l'amplitude).", "Sans distorsion de croisement : au moins 90 % de l'amplitude d'entrée.", "Deux diodes pré-polarisent les bases ; deux résistances les alimentent depuis +V et −V.", `Oscilloscope aux bornes du haut-parleur. Entrée : ${fV(v.p!.vin)} crête.`],
    palette: { secteur: ampSource("Signal"), piles: 2, npn: 1, pnp: 1, diode: 2, resistances: 2, charge: true, oscillo: 1 },
    need: { pile: 2, gbf: 1, npn: 1, pnp: 1, charge: 1, oscillo: 1 },
    time: () => ({ tEnd: 0.004, dt: 2e-5, dcStart: true }),
    variants: [{ volts: 9, min: 0, max: 0, load: 100, p: { vin: 2 } }, { volts: 12, min: 0, max: 0, load: 220, p: { vin: 3 } }, { volts: 6, min: 0, max: 0, load: 47, p: { vin: 1.5 } }],
    extra: (c) => {
      const sim = c.time();
      const m = scopeTrace(sim);
      if (!m) return [chk(false, "", "Branche l'oscilloscope aux bornes du haut-parleur.")];
      const r = m.pp / (2 * c.v.p!.vin);
      return [
        chk(r >= 0.5, `Le haut-parleur reçoit ${fV(m.pp)} crête à crête.`, `Le haut-parleur ne reçoit que ${fV(m.pp)} crête à crête : le NPN doit pousser vers +V, le PNP tirer vers −V, émetteurs reliés au haut-parleur.`),
        chk(r >= 0.9, `${fr(r * 100, 0)} % de l'amplitude : pas de distorsion de croisement.`, `${fr(r * 100, 0)} % de l'amplitude seulement : autour de zéro, aucun transistor ne conduit. Pré-polarise les bases avec deux diodes.`, false),
      ];
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "b-miroir", level: 2, chapitre: 4, title: "Recopier un courant", client: "Laboratoire de capteurs", difficulty: "difficile",
    brief: (v) => `Une seule résistance programme un courant de ${v.min}–${v.max} mA dans un transistor monté en diode ; un second transistor, base et émetteur reliés à ceux du premier, le recopie dans la LED rouge.`,
    specs: (v) => [`LED entre ${v.min} et ${v.max} mA.`, "Les deux transistors conduisent le même courant, à 15 % près.", "Transistor de référence : collecteur relié à sa base. Iprog ≈ (V − 0,65) / Rprog."],
    palette: { led: ["rouge"], npn: 2, resistances: 2 }, need: { "led:rouge": 1, npn: 2 }, minR: 1, range: true,
    variants: [{ volts: 9, min: 9, max: 11.5 }, { volts: 12, min: 4.5, max: 5.8 }, { volts: 5, min: 13.5, max: 17 }],
    extra: (c) => {
      const s = c.dc();
      const [a, b] = s.bjts.map((q) => q.icMA);
      const led = s.leds[0]?.mA ?? 0;
      const both = a > 0.5 && b > 0.5;
      const same = both && Math.min(a, b) / Math.max(a, b) > 0.85 && Math.abs(led - Math.max(a, b)) <= 0.15 * Math.max(a, b);
      return [chk(same, `Courants recopiés : ${fmA(a)} et ${fmA(b)}.`, `Courants des transistors : ${fmA(a ?? 0)} et ${fmA(b ?? 0)}. Il faut un transistor en diode qui fixe la tension de base des deux, et la LED seule dans le collecteur du second.`)];
    },
    xpPerStar: XP.difficile,
  },
  // ——— 2.6 · Circuits typiques ———
  {
    id: "b-regul", level: 2, chapitre: 9, title: "Alimentation régulée à ballast", client: "Atelier radio", difficulty: "moyen",
    brief: (v) => `Le module (${v.load} Ω) veut ${fV(v.target!, 1)} stables, même si la pile de ${v.volts} V monte à ${v.volts + 3} V. Une zener fixe la base d'un transistor ballast ; la sortie est sur l'émetteur.`,
    specs: (v) => [`Sortie : ${fV(v.target!, 1)} à 6 % près (VS ≈ VZ − 0,7 V).`, `Pile à ${v.volts + 3} V : la sortie varie de moins de 3 %.`, "Une résistance alimente la zener depuis le + ; le collecteur du ballast est au +."],
    palette: { charge: true, voltmetre: true, npn: 1, zener: 1, resistances: 2 }, need: { npn: 1, zener: 1, charge: 1 }, minR: 1, logics: [() => ({})],
    variants: [{ volts: 12, min: 0, max: 0, load: 100, target: 4.4 }, { volts: 15, min: 0, max: 0, load: 220, target: 8.4 }, { volts: 9, min: 0, max: 0, load: 47, target: 2.6 }],
    extra: (c) => {
      const rl = c.of("charge")[0];
      const u1 = Math.abs(dcAcross(c, rl.id)), u2 = Math.abs(dcAcross(c, rl.id, c.v.volts + 3));
      const d = u1 > 0 ? Math.abs(u2 - u1) / u1 : 1;
      return [
        chk(near(u1, c.v.target!, 0.06), `Sortie : ${fV(u1)}.`, `Sortie : ${fV(u1)} au lieu de ${fV(c.v.target!, 1)}. Choisis la zener : VZ ≈ ${fV(c.v.target! + 0.7, 1)}.`),
        chk(d < 0.03, `Pile à ${c.v.volts + 3} V : ${fV(u2)}, la sortie tient.`, `Pile à ${c.v.volts + 3} V : la sortie passe à ${fV(u2)}. Seule une zener fixe vraiment la base.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
];

