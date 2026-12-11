/**
 * Les missions de conception des chapitres 5 à 14 : charges, piles, puissance,
 * signaux et oscilloscope, condensateurs, bobines et transformateur, diodes, filtres, radio AM.
 * La plupart se simulent dans le temps ; leurs contrôles propres sont dans `extra`.
 */
import type { Check, ConceptionMission, Ctx, Variant } from "./conceptions";
import { formatFarads, formatHenries, formatHz, measureSignal, simulate, type Pt, type SPart } from "./schema";
import type { Wave } from "./circuit";

const XP = { facile: 40, moyen: 60, difficile: 90 } as const;
const fV = (x: number, d = 2) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: d })} V`;
const fmA = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} mA`;
const fW = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} W`;
const fs = (x: number) => (x >= 1 ? `${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} s` : `${(x * 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ms`);
const near = (x: number, target: number, tol: number) => Math.abs(x - target) <= tol * Math.abs(target);
const chk = (ok: boolean, okText: string, badText: string, hard = true): Check => ({ ok, hard, text: ok ? okText : badText });

/** La fin d'une trace : on laisse le circuit s'installer avant de mesurer. */
const tail = <T,>(xs: T[], frac = 0.4) => xs.slice(Math.floor(xs.length * (1 - frac)));

/** Voie d'oscilloscope n (1 ou 2) : sa trace, si elle est posée. */
function scope(c: Ctx, ch: 1 | 2, o?: Parameters<Ctx["time"]>[0]) {
  const sim = c.time(o);
  const s = sim.scopes.find((x) => x.ch === ch) ?? (ch === 1 ? sim.scopes[0] : undefined);
  return s ? { t: tail(sim.t, 0.6), v: tail(s.v, 0.6), sim } : null;
}

/** La voie est-elle branchée aux bornes de ce composant (dans un sens ou dans l'autre) ? */
function probeOn(c: Ctx, ch: 1 | 2, kind: string): boolean {
  const p = c.of("oscillo").find((x) => (x.ch ?? 1) === ch) ?? (ch === 1 ? c.of("oscillo")[0] : undefined);
  if (!p) return false;
  const pa = c.node(p.a), pb = c.node(p.b);
  return c.sheet.parts.some((q) => q.kind === kind && ((c.node(q.a) === pa && c.node(q.b) === pb) || (c.node(q.a) === pb && c.node(q.b) === pa)));
}
const needScope = (c: Ctx, ch: 1 | 2, kind: string, what: string): Check =>
  chk(probeOn(c, ch, kind), `La voie ${ch} de l'oscilloscope est branchée ${what}.`, `Branche la voie ${ch} de l'oscilloscope ${what} : la pointe d'un côté, la pince de masse de l'autre.`);

const across = (c: Ctx, kind: string) => {
  const p = c.of(kind as never)[0];
  return p ? c.time().across(p.id) : [];
};

/** Amplitude d'une fréquence dans une trace (transformée de Fourier discrète), après t0. */
function tone(t: number[], v: number[], f: number, t0: number): number {
  let re = 0, im = 0, n = 0;
  for (let k = 0; k < t.length; k++) {
    if (t[k] < t0) continue;
    re += v[k] * Math.cos(2 * Math.PI * f * t[k]); im += v[k] * Math.sin(2 * Math.PI * f * t[k]); n++;
  }
  return n ? (2 * Math.hypot(re, im)) / n : 0;
}
const fil = (a: Pt, b: Pt): Omit<SPart, "id"> => ({ kind: "fil", a, b });
/** L'antenne de la radio, à gauche de la feuille : source entre (0,2) et (0,6), rails en y = 0 et y = 8. */
const antenne = (): Omit<SPart, "id">[] => [{ kind: "gbf", a: [0, 2], b: [0, 6], wave: { ...RADIO.labo, others: [RADIO.lingua] } }, fil([0, 0], [0, 2]), fil([0, 6], [0, 8])];

/** Les deux stations de la radio du niveau 1, à l'échelle du simulateur. */
export const RADIO: { labo: Wave; lingua: Wave } = {
  labo: { shape: "sine", peak: 6, freq: 10700, am: { freq: 500, depth: 0.6 } },
  lingua: { shape: "sine", peak: 6, freq: 19300, am: { freq: 250, depth: 0.6 } },
};

export const AVANCEES: ConceptionMission[] = [
  // ——— Chapitre 5 : le diviseur sous charge ———
  {
    id: "diviseur-charge", title: "Alimenter un capteur", client: "Station météo du club", difficulty: "moyen", chapitre: 2,
    brief: (v) => `Un capteur (module de ${v.load! / 1000} kΩ) veut ${fV(v.p!.target)}, à partir de la pile de ${v.volts} V. Un pont de deux résistances, mais attention : le module en parallèle sur R2 fait baisser la tension.`,
    specs: (v) => [`Tension aux bornes du module : ${fV(v.p!.target)} à 5 % près, module branché.`, `La pile fournit ${v.total} mA au plus.`, "Astuce : un pont 10 fois plus « raide » que la charge (résistances plus faibles) se laisse moins influencer."],
    palette: { charge: true, voltmetre: true, resistances: 3 }, need: { charge: 1 }, minR: 2, logics: [() => ({})], total: true,
    variants: [{ volts: 12, min: 0, max: 0, load: 10000, total: 12, p: { target: 5 } }, { volts: 9, min: 0, max: 0, load: 4700, total: 15, p: { target: 3.3 } }, { volts: 12, min: 0, max: 0, load: 22000, total: 6, p: { target: 3.3 } }],
    extra: (c) => {
      const rl = c.of("charge")[0];
      const u = Math.abs(volt(c, rl.id));
      return [chk(near(u, c.v.p!.target, 0.05), `Le module reçoit ${fV(u)}.`, `Le module reçoit ${fV(u)} au lieu de ${fV(c.v.p!.target)}. Calcule R2 en parallèle avec le module : R2 // RL = R2 × RL / (R2 + RL).`)];
    },
    hint: "Le module se branche en parallèle sur la résistance du bas.",
    xpPerStar: XP.moyen,
  },
  // ——— Chapitre 6 : associer des piles ———
  {
    id: "piles-serie", title: "Lanterne de camping", client: "Scouts du quartier", difficulty: "facile", chapitre: 2,
    brief: (v) => `La lanterne a une lampe de ${v.nominal} V, et le sac contient trois piles de ${fV(v.volts, 1)}. Branche-les pour que la lampe éclaire normalement, avec un interrupteur.`,
    specs: (v) => [`Les trois piles en série donnent ${fV(3 * v.volts, 1)}.`, "Interrupteur fermé : la lampe éclaire normalement. Ouvert : éteinte.", "Le + d'une pile va sur le − de la suivante."],
    palette: { piles: 3, lampe: 1, inter: 1, resistances: 0 }, need: { pile: 3, lampe: 1, inter: 1 },
    logics: [(s) => ({ lampe: s[0] })],
    hint: "En série, les tensions s'ajoutent si chaque pile est dans le même sens. Une pile retournée retranche sa tension.",
    variants: [{ volts: 1.5, min: 0, max: 0, nominal: 4.5 }, { volts: 3, min: 0, max: 0, nominal: 9 }, { volts: 2, min: 0, max: 0, nominal: 6 }],
    xpPerStar: XP.facile,
  },
  {
    id: "piles-parallele", title: "Deux fois plus longtemps", client: "Refuge de montagne", difficulty: "moyen", chapitre: 2,
    brief: (v) => `Une lampe de ${v.volts} V doit tenir toute la nuit. Deux piles de ${v.volts} V : branche-les pour que chacune fournisse la moitié du courant, sans changer la tension.`,
    specs: () => ["La lampe éclaire normalement.", "Chaque pile fournit entre 40 et 60 % du courant de la lampe.", "En parallèle : + avec +, − avec −. Jamais une pile contre l'autre."],
    palette: { piles: 2, lampe: 1, resistances: 0 }, need: { pile: 2, lampe: 1 },
    variants: [{ volts: 6, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }],
    extra: (c) => {
      const s = c.dc();
      const ps = c.of("pile").map((p) => s.currents[p.id] ?? 0);
      const tot = ps.reduce((a, b) => a + b, 0);
      const ok = tot > 0 && ps.every((x) => x >= 0.4 * tot && x <= 0.6 * tot);
      return [chk(ok, `Chaque pile fournit sa part (${ps.map(fmA).join(" et ")}).`, `Les piles ne se partagent pas le courant (${ps.map(fmA).join(" et ")}) : elles doivent être en parallèle, dans le même sens.`)];
    },
    xpPerStar: XP.moyen,
  },
  // ——— Chapitre 7 : la puissance d'une résistance ———
  {
    id: "resistance-puissance", title: "Chauffer sans brûler", client: "Couveuse du club d'apiculture", difficulty: "moyen", chapitre: 10,
    brief: (v) => `Une résistance sert de petit chauffage sur ${v.volts} V. Elle doit dissiper entre ${fW(v.p!.min)} et ${fW(v.p!.max)}, et sa puissance admissible doit suivre.`,
    specs: (v) => [`Puissance dissipée entre ${fW(v.p!.min)} et ${fW(v.p!.max)} : R = U² / P.`, "Choisis la puissance de la résistance (0,25 W à 5 W) au-dessus de ce qu'elle dissipe.", "Une seule résistance."],
    palette: { resistances: 1, watts: true }, need: { resistance: 1 }, logics: [() => ({})],
    variants: [{ volts: 12, min: 0, max: 0, p: { min: 0.8, max: 1.2 } }, { volts: 9, min: 0, max: 0, p: { min: 0.4, max: 0.6 } }, { volts: 24, min: 0, max: 0, p: { min: 2.5, max: 4 } }],
    extra: (c) => {
      const r = c.of("resistance")[0];
      const s = c.dc();
      const p = ((s.currents[r.id] ?? 0) / 1000) ** 2 * (r.ohms ?? 1000);
      const w = r.watts ?? 0.25;
      return [
        chk(p >= c.v.p!.min && p <= c.v.p!.max, `Elle dissipe ${fW(p)}.`, `Elle dissipe ${fW(p)}, hors de la plage demandée. R = U² / P.`),
        chk(p <= w, `Résistance ${fW(w)} : elle tient (marge ${Math.round((w / Math.max(p, 1e-9) - 1) * 100)} %).`, `Une résistance de ${fW(w)} pour ${fW(p)} : elle va brûler. Choisis une puissance supérieure.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— Chapitre 8 : les signaux ———
  {
    id: "gbf-efficace", title: "Signal de test", client: "Atelier de réparation audio", difficulty: "facile", chapitre: 4,
    brief: (v) => `Règle le générateur pour envoyer un sinus de ${fV(v.p!.rms, 1)} efficaces à ${formatHz(v.p!.f)} dans un module de 10 kΩ, et contrôle-le à l'oscilloscope.`,
    specs: (v) => [`Sinus de ${fV(v.p!.rms, 1)} efficaces : la crête vaut Ueff × √2 = ${fV(v.p!.rms * Math.SQRT2)}.`, `Fréquence ${formatHz(v.p!.f)}.`, "Voie 1 de l'oscilloscope aux bornes du module."],
    palette: { gbf: true, oscillo: 1, charge: true, resistances: 0 }, need: { gbf: 1, oscillo: 1, charge: 1 },
    time: (v) => ({ tEnd: 5 / v.p!.f, dt: 1 / v.p!.f / 100 }),
    variants: [{ volts: 0, min: 0, max: 0, load: 10000, p: { rms: 5, f: 50 } }, { volts: 0, min: 0, max: 0, load: 10000, p: { rms: 2, f: 1000 } }, { volts: 0, min: 0, max: 0, load: 10000, p: { rms: 3.5, f: 440 } }],
    extra: (c) => {
      const sc = scope(c, 1);
      const m = sc ? measureSignal(sc.t, sc.v) : null;
      const shape = c.of("gbf")[0]?.wave?.shape ?? "sine";
      return [
        needScope(c, 1, "charge", "aux bornes du module"),
        chk(shape === "sine", "Forme sinusoïdale.", "Le client veut un sinus : change la forme du signal."),
        chk(!!m && near(m.rms, c.v.p!.rms, 0.05), `L'oscilloscope mesure ${fV(m?.rms ?? 0)} efficaces.`, `L'oscilloscope mesure ${fV(m?.rms ?? 0)} efficaces au lieu de ${fV(c.v.p!.rms, 1)}. Le générateur se règle en crête.`),
        chk(!!m && near(m.freq, c.v.p!.f, 0.05), `Fréquence mesurée : ${formatHz(m?.freq ?? 0)}.`, `Fréquence mesurée : ${formatHz(m?.freq ?? 0)} au lieu de ${formatHz(c.v.p!.f)}.`),
      ];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "horloge-carre", title: "Horloge pour un compteur", client: "Club de robotique", difficulty: "moyen", chapitre: 4,
    brief: (v) => `Un compteur logique veut un signal carré qui va de 0 à ${fV(v.p!.high, 1)}, à ${formatHz(v.p!.f)}. Jamais négatif.`,
    specs: (v) => [`Carré : bas à 0 V, haut à ${fV(v.p!.high, 1)} (à 0,2 V près).`, `Fréquence ${formatHz(v.p!.f)}.`, "Un générateur fait ± crête autour de son décalage (offset) : règle les deux.", "Voie 1 de l'oscilloscope aux bornes du compteur."],
    palette: { gbf: true, oscillo: 1, charge: true, resistances: 0 }, need: { gbf: 1, oscillo: 1, charge: 1 },
    time: (v) => ({ tEnd: 4 / v.p!.f, dt: 1 / v.p!.f / 200 }),
    variants: [{ volts: 0, min: 0, max: 0, load: 100000, p: { high: 5, f: 1000 } }, { volts: 0, min: 0, max: 0, load: 100000, p: { high: 3.3, f: 10000 } }, { volts: 0, min: 0, max: 0, load: 100000, p: { high: 5, f: 50 } }],
    extra: (c) => {
      const sc = scope(c, 1);
      const m = sc ? measureSignal(sc.t, sc.v) : null;
      const sq = !!sc && m!.pp > 0.1 && sc.v.filter((x) => Math.abs(x - m!.max) < 0.05 * m!.pp || Math.abs(x - m!.min) < 0.05 * m!.pp).length > 0.9 * sc.v.length;
      return [
        needScope(c, 1, "charge", "aux bornes du compteur"),
        chk(sq, "Signal carré.", "Ce n'est pas un signal carré : change la forme."),
        chk(!!m && Math.abs(m.min) <= 0.2 && Math.abs(m.max - c.v.p!.high) <= 0.2, `Niveaux mesurés : ${fV(m?.min ?? 0)} et ${fV(m?.max ?? 0)}.`, `Niveaux mesurés : ${fV(m?.min ?? 0)} et ${fV(m?.max ?? 0)}. Crête = moitié de l'excursion, décalage = milieu.`),
        chk(!!m && near(m.freq, c.v.p!.f, 0.05), `Fréquence : ${formatHz(m?.freq ?? 0)}.`, `Fréquence : ${formatHz(m?.freq ?? 0)} au lieu de ${formatHz(c.v.p!.f)}.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— Chapitre 9 : l'oscilloscope à deux voies ———
  {
    id: "oscillo-deux-voies", title: "Atténuateur à vérifier", client: "Studio de répétition", difficulty: "moyen", chapitre: 4,
    brief: (v) => `Un atténuateur doit diviser un signal par ${v.p!.k}. Fabrique-le avec deux résistances, puis prouve-le : voie 1 sur l'entrée, voie 2 sur la sortie. Les pinces de masse vont toutes à la masse du générateur.`,
    specs: (v) => [`Sortie = entrée ÷ ${v.p!.k}, à 5 % près.`, "Voie 1 : sortie du générateur. Voie 2 : sortie de l'atténuateur.", "Les deux masses de l'oscilloscope sont reliées entre elles (et à la terre) : elles vont au même point."],
    palette: { gbf: true, oscillo: 2, resistances: 3 }, need: { gbf: 1, oscillo: 2 }, minR: 2,
    time: () => ({ tEnd: 4e-3, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { k: 2 } }, { volts: 0, min: 0, max: 0, p: { k: 11 } }, { volts: 0, min: 0, max: 0, p: { k: 3 } }],
    extra: (c) => {
      const g = c.of("gbf")[0];
      const masses = c.of("oscillo").every((p) => c.node(p.b) === c.node(g.b));
      const s1 = scope(c, 1), s2 = scope(c, 2);
      const a1 = s1 ? measureSignal(s1.t, s1.v).pp : 0, a2 = s2 ? measureSignal(s2.t, s2.v).pp : 0;
      const ratio = a2 > 1e-6 ? a1 / a2 : Infinity;
      const in1 = c.of("oscillo").find((p) => (p.ch ?? 1) === 1);
      return [
        chk(masses, "Les deux pinces de masse sont à la masse du générateur.", "Une pince de masse n'est pas sur la masse du générateur : sur un vrai oscilloscope, ce serait un court-circuit par la terre."),
        chk(!!in1 && c.node(in1.a) === c.node(g.a), "La voie 1 mesure l'entrée.", "La voie 1 doit mesurer la sortie du générateur."),
        chk(Number.isFinite(ratio) && near(ratio, c.v.p!.k, 0.05), `Entrée ÷ sortie = ${ratio.toLocaleString("fr-FR", { maximumFractionDigits: 2 })}.`, `Entrée ÷ sortie = ${Number.isFinite(ratio) ? ratio.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : "—"} au lieu de ${c.v.p!.k}.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— Chapitre 10 : le condensateur ———
  {
    id: "rc-tau", title: "Démarrage en douceur", client: "Atelier de modélisme ferroviaire", difficulty: "moyen", chapitre: 5,
    brief: (v) => `La tension d'un condensateur doit monter en douceur à la mise sous tension : constante de temps τ = ${fs(v.p!.tau)}. Vérifie-la à l'oscilloscope.`,
    specs: (v) => [`τ = R × C = ${fs(v.p!.tau)} à 10 % près : la tension atteint 63 % en τ.`, "Voie 1 de l'oscilloscope aux bornes du condensateur.", "Un électrolytique (≥ 1 µF) se monte + vers le +."],
    palette: { condensateur: 1, oscillo: 1, resistances: 1 }, need: { condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 5 * v.p!.tau, dt: v.p!.tau / 100 }),
    variants: [{ volts: 9, min: 0, max: 0, p: { tau: 0.1 } }, { volts: 12, min: 0, max: 0, p: { tau: 0.47 } }, { volts: 5, min: 0, max: 0, p: { tau: 0.001 } }, { volts: 9, min: 0, max: 0, p: { tau: 0.022 } }],
    extra: (c) => {
      const sim = c.time();
      const s = sim.scopes[0];
      const v = s ? s.v.map(Math.abs) : [];
      const fin = v.at(-1) ?? 0;
      const k = v.findIndex((x) => x >= 0.632 * fin);
      const tau = k >= 0 && fin > 0.1 ? sim.t[k] : 0;
      return [
        needScope(c, 1, "condensateur", "aux bornes du condensateur"),
        chk(near(tau, c.v.p!.tau, 0.1), `τ mesurée : ${fs(tau)}.`, `τ mesurée : ${tau ? fs(tau) : "—"} au lieu de ${fs(c.v.p!.tau)}. τ = R × C.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "minuterie", title: "Le voyant qui s'efface", client: "Ta radio · façade", difficulty: "difficile", chapitre: 5,
    brief: (v) => `Quand on coupe la radio, le voyant rouge de la façade doit rester allumé encore ${fs(v.p!.min)} à ${fs(v.p!.max)}, le temps de montrer que l'arrêt est bien pris en compte, puis s'éteindre de lui-même. Un condensateur fait réservoir.`,
    specs: (v) => [`Après la coupure, la LED reste allumée entre ${fs(v.p!.min)} et ${fs(v.p!.max)}.`, "Radio en marche : la LED à 20 mA au plus.", "Le condensateur se charge par l'interrupteur et se vide dans la LED et sa résistance."],
    palette: { led: ["rouge"], inter: 1, condensateur: 1, resistances: 2 }, need: { "led:rouge": 1, inter: 1, condensateur: 1 },
    time: () => ({ tEnd: 8, dt: 0.004, toggleAt: 1 }),
    variants: [{ volts: 9, min: 0, max: 0, p: { min: 2, max: 4 } }, { volts: 12, min: 0, max: 0, p: { min: 1, max: 2.5 } }, { volts: 9, min: 0, max: 0, p: { min: 3.5, max: 6 } }],
    extra: (c) => {
      // L'interrupteur part fermé (bouton appuyé), puis s'ouvre à t = 1 s.
      const sim = c.time({ closed: Object.fromEntries(c.of("inter").map((p) => [p.id, true])) });
      const d = c.of("led")[0];
      const i = sim.mA(d.id);
      const k0 = sim.t.findIndex((t) => t >= 1);
      const before = i[k0 - 1] ?? 0;
      let k = k0;
      while (k < i.length && i[k] > 1) k++;
      const lit = (sim.t[Math.min(k, i.length - 1)] ?? 1) - 1;
      return [
        chk(before > 1 && before <= 20, `Bouton appuyé : LED à ${fmA(before)}.`, before <= 1 ? "Bouton appuyé, la LED ne s'allume pas." : `Bouton appuyé : LED à ${fmA(before)}, c'est trop.`),
        chk(lit >= c.v.p!.min && lit <= c.v.p!.max, `Elle reste allumée ${fs(lit)} après le relâchement.`, `Elle reste allumée ${fs(lit)} après le relâchement. Plus de capacité ou plus de résistance : plus longtemps.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Chapitre 11 : bobines et transformateur ———
  {
    id: "roue-libre", title: "Protéger le contact du relais", client: "Portail automatique", difficulty: "moyen", chapitre: 7,
    brief: (v) => `La bobine d'un relais (${v.volts} V) est commandée par un interrupteur. À chaque coupure, une étincelle ronge le contact. Ajoute ce qu'il faut pour que la tension sur l'interrupteur ouvert ne dépasse jamais ${fV(2 * v.volts, 0)}.`,
    specs: (v) => ["Interrupteur fermé : la bobine est alimentée.", `À la coupure, au plus ${fV(2 * v.volts, 0)} aux bornes de l'interrupteur.`, "Une diode, montée en inverse aux bornes de la bobine, offre un chemin au courant."],
    palette: { bobine: 1, inter: 1, diode: 1, resistances: 0 }, need: { bobine: 1, inter: 1, diode: 1 },
    time: () => ({ tEnd: 0.06, dt: 2e-5, toggleAt: 0.03 }),
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 5, min: 0, max: 0 }],
    extra: (c) => {
      const sim = c.time({ closed: Object.fromEntries(c.of("inter").map((p) => [p.id, true])) });
      const s = c.of("inter")[0], l = c.of("bobine")[0];
      const k0 = sim.t.findIndex((t) => t >= 0.03);
      const il = sim.mA(l.id)[k0 - 1] ?? 0;
      const nominal = (c.v.volts / (l.ohms ?? 50)) * 1000;
      const peak = Math.max(...sim.across(s.id).slice(k0).map(Math.abs));
      return [
        chk(Math.abs(il) > 0.8 * nominal, `Bobine alimentée : ${fmA(Math.abs(il))}.`, "Interrupteur fermé, la bobine ne reçoit pas son courant."),
        chk(peak <= 2 * c.v.volts, `À la coupure : ${fV(peak, 1)} au plus sur le contact.`, `À la coupure : ${fV(peak, 0)} sur le contact ! La diode doit être aux bornes de la bobine, cathode côté +.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "transfo-lampe", title: "Éclairage de jardin basse tension", client: "Jardin de M. Leroy", difficulty: "facile", chapitre: 6,
    brief: (v) => `Des lampes de jardin ${v.nominal} V, alimentées depuis le secteur 230 V par un transformateur. Choisis le bon secondaire.`,
    specs: (v) => [`La lampe reçoit ${v.nominal} V efficaces, à 10 % près.`, "Le secteur va au primaire, la lampe au secondaire : rien ne relie les deux côtés."],
    palette: { secteur: () => ({ label: "Secteur 230 V~", wave: { shape: "sine", peak: 325, freq: 50 } }), transfo: true, lampe: 1, resistances: 0 }, need: { gbf: 1, transfo: 1, lampe: 1 },
    time: () => ({ tEnd: 0.06, dt: 1e-4 }),
    variants: [{ volts: 0, min: 0, max: 0, nominal: 12 }, { volts: 0, min: 0, max: 0, nominal: 24 }, { volts: 0, min: 0, max: 0, nominal: 6 }],
    extra: (c) => {
      const u = tail(across(c, "lampe"), 0.6);
      const rms = Math.sqrt(u.reduce((s, x) => s + x * x, 0) / Math.max(1, u.length));
      return [chk(near(rms, c.v.nominal!, 0.1), `La lampe reçoit ${fV(rms, 1)} efficaces.`, `La lampe reçoit ${fV(rms, 1)} efficaces au lieu de ${c.v.nominal} V.`)];
    },
    xpPerStar: XP.facile,
  },
  // ——— Chapitre 12 : les diodes ———
  {
    id: "anti-inversion", title: "Détrompeur de pile", client: "Fabricant de jouets", difficulty: "facile", chapitre: 6,
    brief: (v) => `Un enfant mettra forcément la pile de ${v.volts} V à l'envers un jour. Ajoute une diode pour que le module (${v.load} Ω) ne reçoive alors aucune tension inverse.`,
    specs: (v) => [`Pile dans le bon sens : le module reçoit au moins ${fV(v.volts - 1, 1)}.`, "Pile à l'envers : le module reçoit moins de 0,5 V en inverse.", "Une diode en série laisse passer dans un seul sens."],
    palette: { charge: true, diode: 1, resistances: 0 }, need: { charge: 1, diode: 1 }, logics: [() => ({})],
    variants: [{ volts: 9, min: 0, max: 0, load: 470 }, { volts: 12, min: 0, max: 0, load: 1000 }, { volts: 5, min: 0, max: 0, load: 220 }],
    extra: (c) => {
      const rl = c.of("charge")[0];
      const fwd = volt(c, rl.id);
      const flipped = { ...c.sheet, parts: c.sheet.parts.map((p) => (p.kind === "pile" ? { ...p, a: p.b, b: p.a } : p)) };
      const rev = voltOn(flipped, c, rl.id);
      const sign = Math.sign(fwd) || 1;
      return [
        chk(Math.abs(fwd) >= c.v.volts - 1, `Bon sens : le module reçoit ${fV(Math.abs(fwd), 1)}.`, `Bon sens : le module ne reçoit que ${fV(Math.abs(fwd), 1)}. La diode doit être en série, dans le sens passant.`),
        chk(rev * sign > -0.5, "Pile à l'envers : le module est protégé.", `Pile à l'envers : le module reçoit ${fV(Math.abs(rev), 1)} en inverse.`),
      ];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "zener-5v", title: "Alimentation stabilisée", client: "Capteur de la serre", difficulty: "moyen", chapitre: 6,
    brief: (v) => `Le capteur (${v.load} Ω) veut ${fV(v.p!.vz, 1)} stables à partir de la pile de ${v.volts} V. Une diode zener et sa résistance.`,
    specs: (v) => [`Tension du capteur : ${fV(v.p!.vz, 1)} à 6 % près.`, "La zener garde au moins 2 mA, et au plus 40 mA.", "La zener se monte en inverse : cathode vers le +, en parallèle sur le capteur."],
    palette: { charge: true, zener: 1, resistances: 2, watts: true }, need: { charge: 1, zener: 1 }, minR: 1, logics: [() => ({})],
    variants: [{ volts: 12, min: 0, max: 0, load: 1000, p: { vz: 5.1 } }, { volts: 9, min: 0, max: 0, load: 470, p: { vz: 3.3 } }, { volts: 24, min: 0, max: 0, load: 1000, p: { vz: 12 } }],
    extra: (c) => {
      const s = c.dc();
      const rl = c.of("charge")[0], z = c.of("zener")[0];
      const u = Math.abs(volt(c, rl.id));
      const iz = s.currents[z.id] ?? 0;
      return [
        chk((z.vz ?? 5.1) === c.v.p!.vz, `Zener de ${fV(z.vz ?? 5.1, 1)}.`, `Il faut une zener de ${fV(c.v.p!.vz, 1)} (règle sa tension).`),
        chk(near(u, c.v.p!.vz, 0.06), `Le capteur reçoit ${fV(u)}.`, `Le capteur reçoit ${fV(u)} au lieu de ${fV(c.v.p!.vz, 1)}.`),
        chk(iz >= 2 && iz <= 40, `La zener régule avec ${fmA(iz)}.`, `Courant dans la zener : ${fmA(iz)}. Il doit rester entre 2 et 40 mA : R = (U − Uz) / (Icapteur + Iz).`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "redresseur", title: "Du 12 V alternatif au continu", client: "Vieille sonnette à moderniser", difficulty: "moyen", chapitre: 6,
    brief: (v) => `Le transformateur de la sonnette donne 12 V~ (crête 17 V). Le nouveau module (${v.load} Ω) veut du continu : redresse et lisse, ondulation de ${fV(v.p!.ripple, 1)} au plus.`,
    specs: (v) => ["Jamais de tension négative sur le module.", `Ondulation (crête à crête) : ${fV(v.p!.ripple, 1)} au plus.`, "Un condensateur en parallèle sur le module se recharge à chaque crête. Plus de µF : moins d'ondulation."],
    palette: { secteur: () => ({ label: "Transfo 12 V~", wave: { shape: "sine", peak: 17, freq: 50 } }), diode: 4, condensateur: 1, charge: true, oscillo: 1, resistances: 0 }, need: { gbf: 1, condensateur: 1, charge: 1 },
    time: () => ({ tEnd: 0.2, dt: 1e-4 }),
    variants: [{ volts: 0, min: 0, max: 0, load: 1000, p: { ripple: 1 } }, { volts: 0, min: 0, max: 0, load: 470, p: { ripple: 1.5 } }, { volts: 0, min: 0, max: 0, load: 2200, p: { ripple: 0.5 } }],
    extra: (c) => {
      const u = tail(across(c, "charge"), 0.2);
      const sign = (u.reduce((s, x) => s + x, 0) >= 0 ? 1 : -1);
      const w = u.map((x) => x * sign);
      const min = Math.min(...w), max = Math.max(...w);
      return [
        chk(c.of("diode").length >= 1, "Diode de redressement en place.", "Il faut au moins une diode pour redresser."),
        chk(min > 0, `Tension toujours positive (${fV(min, 1)} à ${fV(max, 1)}).`, "La tension du module devient négative : il faut redresser."),
        chk(max - min <= c.v.p!.ripple, `Ondulation : ${fV(max - min)}.`, `Ondulation : ${fV(max - min)}, pour ${fV(c.v.p!.ripple, 1)} au plus. Augmente la capacité.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "pont-graetz", title: "Pont de diodes", client: "Chargeur d'outillage", difficulty: "difficile", chapitre: 6,
    brief: (v) => `Redresse les deux alternances avec quatre diodes : le condensateur se recharge 100 fois par seconde et l'ondulation est deux fois plus faible. Module de ${v.load} Ω.`,
    specs: (v) => ["Quatre diodes en pont de Graetz, condensateur en sortie.", "L'ondulation bat à 100 Hz, pas à 50 Hz.", `Ondulation : ${fV(v.p!.ripple, 1)} au plus.`],
    palette: { secteur: () => ({ label: "Transfo 12 V~", wave: { shape: "sine", peak: 17, freq: 50 } }), diode: 4, condensateur: 1, charge: true, oscillo: 1, resistances: 0 }, need: { gbf: 1, diode: 4, condensateur: 1, charge: 1 },
    time: () => ({ tEnd: 0.2, dt: 1e-4 }),
    variants: [{ volts: 0, min: 0, max: 0, load: 220, p: { ripple: 1.5 } }, { volts: 0, min: 0, max: 0, load: 470, p: { ripple: 0.8 } }, { volts: 0, min: 0, max: 0, load: 1000, p: { ripple: 0.4 } }],
    extra: (c) => {
      const sim = c.time();
      const u0 = across(c, "charge");
      const sign = (u0.reduce((s, x) => s + x, 0) >= 0 ? 1 : -1);
      const u = tail(u0, 0.2).map((x) => x * sign), t = tail(sim.t, 0.2);
      const m = measureSignal(t, u);
      return [
        chk(m.min > 0, `Tension toujours positive (${fV(m.min, 1)} à ${fV(m.max, 1)}).`, "La tension du module devient négative : vérifie le sens des diodes du pont."),
        chk(m.freq > 80, `Ondulation à ${formatHz(m.freq)} : les deux alternances sont redressées.`, `Ondulation à ${formatHz(m.freq)} : une seule alternance est redressée.`),
        chk(m.pp <= c.v.p!.ripple, `Ondulation : ${fV(m.pp)}.`, `Ondulation : ${fV(m.pp)}, pour ${fV(c.v.p!.ripple, 1)} au plus.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Chapitre 13 : filtres ———
  {
    id: "passe-bas", title: "Couper le sifflement", client: "Radio associative", difficulty: "moyen", chapitre: 8,
    brief: (v) => `Un sifflement à ${formatHz(v.p!.f2)} pollue la voix (autour de ${formatHz(v.p!.f1)}). Un filtre RC passe-bas doit laisser la voix et couper le sifflement.`,
    specs: (v) => [`À ${formatHz(v.p!.f1)} : au moins 80 % du signal passe.`, `À ${formatHz(v.p!.f2)} : au plus 25 % passe.`, "fc = 1 / (2π R C), entre les deux. Voie 1 de l'oscilloscope sur le condensateur (la sortie)."],
    palette: { secteur: (v) => ({ label: "Source audio", wave: { shape: "sine", peak: 1, freq: v.p!.f1 } }), condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 8 / v.p!.f1, dt: 1 / v.p!.f1 / 100 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f1: 300, f2: 10000 } }, { volts: 0, min: 0, max: 0, p: { f1: 50, f2: 2000 } }, { volts: 0, min: 0, max: 0, p: { f1: 1000, f2: 20000 } }],
    extra: (c) => gainChecks(c, [[c.v.p!.f1, 0.8, "min"], [c.v.p!.f2, 0.25, "max"]], "condensateur"),
    xpPerStar: XP.moyen,
  },
  {
    id: "passe-haut", title: "Bloquer le continu", client: "Table de mixage", difficulty: "moyen", chapitre: 8,
    brief: (v) => `Le signal sort d'un préampli avec ${fV(v.p!.offset, 0)} de continu en plus. Il faut garder le son (${formatHz(v.p!.f)}) et retirer le continu, avec un condensateur de liaison.`,
    specs: (v) => ["Sortie centrée sur 0 V : valeur moyenne sous 0,1 V.", `À ${formatHz(v.p!.f)}, au moins 90 % de l'amplitude passe.`, "Condensateur en série, résistance vers la masse. Voie 1 sur la résistance."],
    palette: { secteur: (v) => ({ label: "Préampli", wave: { shape: "sine", peak: 1, freq: v.p!.f, offset: v.p!.offset } }), condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 40 / v.p!.f, dt: 1 / v.p!.f / 60 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f: 1000, offset: 5 } }, { volts: 0, min: 0, max: 0, p: { f: 200, offset: 4 } }, { volts: 0, min: 0, max: 0, p: { f: 5000, offset: 6 } }],
    extra: (c) => {
      const g = c.of("gbf")[0];
      const sc = scope(c, 1);
      const half = sc ? Math.floor(sc.v.length / 2) : 0;
      const m = sc ? measureSignal(sc.t.slice(-half), sc.v.slice(-half)) : null;
      const sc2 = sc ? sc.v.slice(-Math.floor(sc.v.length / 4)) : [];
      const mean = sc2.length ? sc2.reduce((s, x) => s + x, 0) / sc2.length : 99;
      return [
        needScope(c, 1, "resistance", "aux bornes de la résistance"),
        chk(!!g, "Générateur en place.", "Il manque le générateur."),
        chk(Math.abs(mean) < 0.1, `Valeur moyenne en sortie : ${fV(mean)}.`, `Valeur moyenne en sortie : ${fV(mean)}. Le condensateur doit être en série. S'il met trop longtemps à se charger, réduis R × C.`),
        chk(!!m && m.pp / 2 >= 0.9, `Amplitude conservée : ${Math.round(((m?.pp ?? 0) / 2) * 100)} %.`, `Il ne passe que ${Math.round(((m?.pp ?? 0) / 2) * 100)} % du signal : augmente R × C.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— Section 3 (ex 1.9) : interrupteurs et voyants de la radio ———
  {
    id: "voyant-radio", title: "Le voyant de la radio", client: "Ta radio AM", difficulty: "facile", chapitre: 3,
    brief: (v) => `La façade de ta radio reçoit un interrupteur marche/arrêt et un voyant rouge, sur la pile de ${v.volts} V. Avec les LED actuelles, 2 à 10 mA suffisent pour un voyant : vise ${v.min} à ${v.max} mA, pour ménager la pile.`,
    specs: (v) => ["Interrupteur fermé : la LED rouge s'allume.", "Interrupteur ouvert : elle s'éteint.", `Courant de la LED entre ${v.min} et ${v.max} mA.`],
    palette: { led: ["rouge"], inter: 1, resistances: 2 }, need: { "led:rouge": 1, inter: 1 }, range: true,
    logics: [(s) => ({ "led:rouge": s[0] })],
    hint: "Pile, interrupteur, résistance et LED en série. R = (U − Uf) / I.",
    variants: [{ volts: 9, min: 5, max: 10 }, { volts: 12, min: 5, max: 10 }, { volts: 5, min: 4, max: 8 }],
    xpPerStar: XP.facile,
  },
  {
    id: "alarme-portiere", title: "Le voyant « PRÊT » du banc", client: "Banc d'essai du club · logique de contacts", difficulty: "moyen", chapitre: 3,
    brief: (v) => `Le banc d'essai de la radio a un voyant « PRÊT » (LED rouge, sur ${v.volts} V). Il doit s'allumer si l'antenne est branchée ET que l'alimentation est sur secteur, OU si l'on appuie sur le bouton test. Trois contacts : antenne, secteur, test.`,
    specs: (v) => ["Antenne ET secteur fermés : le voyant s'allume.", "Bouton test fermé : le voyant s'allume, quels que soient les deux autres.", "Un seul des contacts antenne ou secteur, sans test : voyant éteint.", `Courant de la LED entre ${v.min} et ${v.max} mA.`],
    palette: { led: ["rouge"], inter: 3, resistances: 2 }, need: { "led:rouge": 1, inter: 3 }, range: true,
    logics: [0, 1, 2].map((k) => (s: boolean[]) => ({ "led:rouge": s[k] || s.every((x, j) => j === k || x) })),
    hint: "Série = ET, parallèle = OU : antenne et secteur en série, le bouton test en parallèle sur cet ensemble.",
    variants: [{ volts: 12, min: 8, max: 15 }, { volts: 9, min: 8, max: 15 }],
    xpPerStar: XP.moyen,
  },
  // ——— Certification du niveau 1 : la radio complète ———
  {
    id: "radio-complete", title: "Assemble ta radio AM", client: "Certification · Fondements", difficulty: "difficile", chapitre: 10,
    brief: (v) => `L'épreuve finale du niveau 1. L'antenne capte deux stations à la fois : Radio Labo (porteuse ${formatHz(RADIO.labo.freq)}, un son à ${RADIO.labo.am!.freq} Hz) et Radio Ondine (porteuse ${formatHz(RADIO.lingua.freq)}, un son à ${RADIO.lingua.am!.freq} Hz). Les fréquences sont ramenées à l'échelle du simulateur, mais tout fonctionne comme sur la vraie bande AM. Assemble les modules de ta radio pour écouter ${v.p!.cible === 1 ? "Radio Labo" : "Radio Ondine"} : une résistance d'antenne, le circuit d'accord LC, la diode, le filtre Rd·Cd, et le voyant de marche sur la pile.`,
    specs: (v) => [
      `Accord : LC parallèle vers la masse, résonance sur ${formatHz(v.p!.cible === 1 ? RADIO.labo.freq : RADIO.lingua.freq)} (une résistance en série depuis l'antenne).`,
      "Détecteur : diode, puis Rd et Cd en parallèle ; 1 période de porteuse ≪ Rd·Cd ≪ 1 période du son.",
      `Voie 1 de l'oscilloscope sur la sortie : on entend ${v.p!.cible === 1 ? "Radio Labo" : "Radio Ondine"} au moins 4 fois plus fort que l'autre station, sans reste de porteuse.`,
      `Voyant : la LED rouge s'allume avec l'interrupteur, entre ${v.min} et ${v.max} mA.`,
    ],
    palette: { secteur: () => ({ label: "Antenne", wave: { ...RADIO.labo, others: [RADIO.lingua] } }), bobine: 1, condensateur: 2, diode: 1, oscillo: 1, resistances: 3, led: ["rouge"], inter: 1 },
    need: { pile: 1, gbf: 1, bobine: 1, condensateur: 2, diode: 1, oscillo: 1, "led:rouge": 1, inter: 1 }, minR: 3, range: true,
    logics: [(s) => ({ "led:rouge": s[0] })],
    suite: "selectivite",
    start: () => [...antenne(), { kind: "resistance", ohms: 10000, a: [0, 0], b: [2, 0] }, { kind: "bobine", henries: 0.01, ohms: 50, a: [2, 0], b: [2, 8] }, fil([2, 0], [4, 0]), { kind: "condensateur", farads: 1e-8, a: [4, 0], b: [4, 8] }, fil([0, 8], [4, 8])],
    time: () => ({ tEnd: 0.016, dt: 1e-6 }),
    variants: [{ volts: 9, min: 2, max: 10, p: { cible: 1 } }, { volts: 9, min: 2, max: 10, p: { cible: 2 } }],
    extra: (c) => {
      const cible = c.v.p!.cible === 1 ? RADIO.labo : RADIO.lingua, autre = c.v.p!.cible === 1 ? RADIO.lingua : RADIO.labo;
      const sim = c.time();
      const s = sim.scopes[0];
      if (!s) return [needScope(c, 1, "condensateur", "sur la sortie du détecteur")];
      const amp = (f: number) => tone(sim.t, s.v, f, 0.004);
      const son = amp(cible.am!.freq), parasite = amp(autre.am!.freq), porteuse = Math.max(amp(cible.freq), amp(autre.freq));
      const f2 = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`;
      return [
        chk(son >= 0.15, `On entend la station visée (${f2(son)} de son).`, `Le son de la station visée est trop faible (${f2(son)}). Vérifie l'accord LC et le sens de la diode.`),
        chk(son >= 4 * parasite, `L'autre station est bien rejetée (${f2(parasite)}).`, `L'autre station passe aussi (${f2(parasite)} contre ${f2(son)}) : l'accord n'est pas sur la bonne fréquence, ou la résistance d'antenne est trop faible pour un pic fin.`),
        chk(porteuse <= 0.3 * Math.max(son, 0.05), "La porteuse est lissée.", `Il reste de la porteuse (${f2(porteuse)}) : allonge Rd·Cd.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— v4.4 : épreuves de module et missions qui prolongent la radio ———
  {
    id: "sch-plan-club", title: "Le schéma faux du club", client: "Radio-club", difficulty: "difficile", chapitre: 1,
    brief: (v) => `Le plan de la lampe d'établi, dessiné par un ancien du club, est faux. Sur ${v.volts} V, l'ampoule doit s'allumer avec l'interrupteur, l'ampèremètre doit lire son courant et le voltmètre sa tension. Il y a quatre erreurs : trouve-les et corrige le schéma.`,
    specs: () => ["Interrupteur fermé : l'ampoule éclaire.", "Interrupteur ouvert : elle s'éteint.", "L'ampèremètre lit le courant de l'ampoule : il est dans la boucle.", "Le voltmètre a une pointe sur chaque borne de l'ampoule."],
    palette: { lampe: 1, inter: 1, amperemetre: true, voltmetre: true, resistances: 0 }, need: { lampe: 1, inter: 1, amperemetre: 1, voltmetre: 1 }, amp: "pile",
    logics: [(s) => ({ lampe: s[0] })],
    hint: "Suis le chemin du courant avec le doigt, de la borne + à la borne − : il doit passer par l'interrupteur, l'ampèremètre et l'ampoule, sans raccourci ni coupure.",
    variants: [{ volts: 9, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    start: () => [
      { kind: "pile", a: [0, 2], b: [0, 6] }, fil([0, 0], [0, 2]), fil([0, 6], [0, 8]),
      { kind: "inter", a: [0, 0], b: [2, 0] }, fil([0, 2], [2, 2]), fil([2, 2], [2, 0]),
      { kind: "voltmetre", a: [2, 0], b: [4, 0] }, { kind: "lampe", a: [4, 0], b: [6, 0] },
      fil([4, 0], [4, 2]), { kind: "amperemetre", a: [4, 2], b: [6, 2] }, fil([6, 2], [6, 0]),
      fil([6, 0], [8, 0]), fil([8, 0], [8, 8]), fil([0, 8], [6, 8]),
    ],
    extra: (c) => {
      const la = c.of("lampe")[0], vm = c.of("voltmetre")[0];
      const ok = !!la && !!vm && ((c.node(vm.a) === c.node(la.a) && c.node(vm.b) === c.node(la.b)) || (c.node(vm.a) === c.node(la.b) && c.node(vm.b) === c.node(la.a)));
      return [chk(ok, "Le voltmètre est aux bornes de l'ampoule.", "Le voltmètre doit avoir une pointe sur chaque borne de l'ampoule.")];
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "niveau-ligne", title: "L'atténuateur d'entrée", client: "Radio-club", difficulty: "difficile", chapitre: 4,
    brief: (v) => `Le signal de test du club sort à ${fV(v.p!.vin, 1)} crête, mais l'entrée de ta radio veut un niveau atténué de ${Math.abs(v.p!.db)} dB. Fabrique l'atténuateur avec deux résistances, sans tirer plus de ${v.p!.imax} mA crête sur le générateur.`,
    specs: (v) => [`Gain = 10^(${v.p!.db} / 20) = ${(10 ** (v.p!.db / 20)).toLocaleString("fr-FR", { maximumFractionDigits: 3 })}, à 0,6 dB près, mesuré à l'oscilloscope.`, `Le générateur fournit au plus ${v.p!.imax} mA crête.`, "Voie 1 aux bornes de la résistance du bas (la sortie)."],
    palette: { secteur: (v) => ({ label: "Signal de test", wave: { shape: "sine", peak: v.p!.vin, freq: 1000 } }), oscillo: 1, resistances: 2 }, need: { gbf: 1, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.005, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 5, db: -20, imax: 1 } }, { volts: 0, min: 0, max: 0, p: { vin: 2, db: -6, imax: 0.5 } }, { volts: 0, min: 0, max: 0, p: { vin: 4, db: -14, imax: 2 } }],
    extra: (c) => {
      const out: Check[] = [needScope(c, 1, "resistance", "aux bornes de la résistance du bas")];
      const sc = scope(c, 1);
      if (!sc || !out[0].ok) return out;
      const g = measureSignal(sc.t, sc.v).pp / 2 / c.v.p!.vin;
      const want = 10 ** (c.v.p!.db / 20);
      const src = c.of("gbf")[0];
      const imax = Math.max(...sc.sim.mA(src.id).map(Math.abs));
      const db = 20 * Math.log10(Math.max(g, 1e-6));
      out.push(chk(Math.abs(db - c.v.p!.db) <= 0.6, `Gain mesuré ${g.toLocaleString("fr-FR", { maximumFractionDigits: 3 })}, soit ${db.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} dB.`, `Gain mesuré ${g.toLocaleString("fr-FR", { maximumFractionDigits: 3 })} (${db.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} dB) au lieu de ${want.toLocaleString("fr-FR", { maximumFractionDigits: 3 })}. Rappel : Vs / Ve = R2 / (R1 + R2).`));
      out.push(chk(imax <= c.v.p!.imax, `Le générateur fournit ${fmA(imax)} crête.`, `Le générateur fournit ${fmA(imax)} crête : prends des résistances plus grandes, dans le même rapport.`));
      return out;
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "rl-tau", title: "Le temps de réponse de la bobine", client: "Radio-club", difficulty: "difficile", chapitre: 7,
    brief: (v) => `Le GBF envoie des créneaux de 0 à 10 V à ${formatHz(v.p!.f)} dans une bobine en série avec une résistance. Le courant doit monter en douceur, avec une constante de temps entre ${fs(v.p!.lo)} et ${fs(v.p!.hi)}, et atteindre son palier avant le front suivant.`,
    specs: (v) => [`τ = L / R(total) entre ${fs(v.p!.lo)} et ${fs(v.p!.hi)}, mesurée à l'oscilloscope (63 % du palier).`, "R(total) compte aussi le fil de la bobine (réglable avec elle).", "Le courant atteint son palier en fin de demi-période.", "Voie 1 aux bornes de la résistance : c'est l'image du courant."],
    palette: { secteur: (v) => ({ label: "GBF carré", wave: { shape: "square", peak: 5, offset: 5, freq: v.p!.f } }), bobine: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, bobine: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 3 / v.p!.f, dt: 1 / v.p!.f / 2000 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f: 500, lo: 0.1e-3, hi: 0.2e-3 } }, { volts: 0, min: 0, max: 0, p: { f: 200, lo: 0.3e-3, hi: 0.5e-3 } }, { volts: 0, min: 0, max: 0, p: { f: 1000, lo: 0.05e-3, hi: 0.1e-3 } }],
    extra: (c) => {
      const out: Check[] = [needScope(c, 1, "resistance", "aux bornes de la résistance")];
      if (!out[0].ok) return out;
      const sim = c.time();
      const s = sim.scopes[0];
      const f = c.v.p!.f, t0 = 2 / f;
      const at = (t: number) => s.v[Math.min(s.v.length - 1, Math.max(0, sim.t.findIndex((x) => x >= t)))];
      const fin = Math.abs(at(t0 + 0.49 / f)), avant = Math.abs(at(t0 + 0.4 / f));
      const k63 = sim.t.findIndex((t, k) => t >= t0 && Math.abs(s.v[k]) >= 0.632 * fin);
      const tau = k63 >= 0 ? sim.t[k63] - t0 : 0;
      out.push(chk(fin > 0.2, "Le courant circule.", "Presque rien sur la résistance : vérifie la boucle GBF, bobine, résistance."));
      out.push(chk(tau >= c.v.p!.lo && tau <= c.v.p!.hi, `τ mesurée : ${fs(tau)}.`, `τ mesurée : ${fs(tau)}, hors de la plage ${fs(c.v.p!.lo)} à ${fs(c.v.p!.hi)}. τ = L / R : plus de résistance, réponse plus rapide.`));
      out.push(chk(fin > 0 && Math.abs(fin - avant) <= 0.03 * fin, "Le palier est atteint avant le front suivant.", "Le courant monte encore en fin de demi-période : τ est trop longue."));
      return out;
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "passe-bande", title: "Le passe-bande RLC", client: "Radio-club", difficulty: "moyen", chapitre: 8,
    brief: (v) => `Pour isoler la tonalité de test à ${formatHz(v.p!.f0)}, un circuit RLC série : la bobine et le condensateur en série depuis le générateur, la résistance vers la masse. À la résonance, les réactances s'annulent et presque tout passe ; loin de la résonance, presque rien.`,
    specs: (v) => [`À ${formatHz(v.p!.f0)} : au moins 80 % passe.`, `À ${formatHz(v.p!.f0 / 5)} et ${formatHz(v.p!.f0 * 5)} : au plus 30 %.`, "f0 = 1 / (2π √(L C)). Voie 1 sur la résistance (la sortie)."],
    palette: { secteur: (v) => ({ label: "Générateur", wave: { shape: "sine", peak: 1, freq: v.p!.f0 } }), bobine: 1, condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, bobine: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 10 / v.p!.f0, dt: 1 / v.p!.f0 / 100 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f0: 1000 } }, { volts: 0, min: 0, max: 0, p: { f0: 3000 } }, { volts: 0, min: 0, max: 0, p: { f0: 500 } }],
    extra: (c) => gainChecks(c, [[c.v.p!.f0, 0.8, "min"], [c.v.p!.f0 / 5, 0.3, "max"], [c.v.p!.f0 * 5, 0.3, "max"]], "resistance"),
    xpPerStar: XP.moyen,
  },
  {
    id: "rejecteur", title: "Le piège à sifflement", client: "Radio-club", difficulty: "difficile", chapitre: 8,
    brief: (v) => `Un sifflement à ${formatHz(v.p!.f)} gâche l'écoute. Piège-le : une résistance en série depuis la source, puis une bobine et un condensateur en série vers la masse. À la résonance, ce couple devient presque un court-circuit et avale le sifflement ; ailleurs, il laisse passer.`,
    specs: (v) => [`À ${formatHz(v.p!.f)} : au plus 10 % passe.`, `À ${formatHz(v.p!.f / 4)} et ${formatHz(v.p!.f * 4)} : au moins 70 % passe.`, "Voie 1 aux bornes du couple bobine + condensateur (la sortie)."],
    palette: { secteur: (v) => ({ label: "Signal sifflant", wave: { shape: "sine", peak: 1, freq: v.p!.f } }), bobine: 1, condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, bobine: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 12 / v.p!.f, dt: 1 / v.p!.f / 100 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f: 10000 } }, { volts: 0, min: 0, max: 0, p: { f: 4000 } }, { volts: 0, min: 0, max: 0, p: { f: 15000 } }],
    extra: (c) => {
      const l = c.of("bobine")[0], k = c.of("condensateur")[0], o = c.of("oscillo")[0];
      const ends = (p: SPart) => [c.node(p.a), c.node(p.b)];
      const shared = l && k ? ends(l).filter((x) => ends(k).includes(x)) : [];
      const outer = shared.length === 1 ? [...ends(l), ...ends(k)].filter((x) => x !== shared[0]) : [];
      const on = !!o && outer.length === 2 && ends(o).every((x) => outer.includes(x));
      const out: Check[] = [chk(on, "La voie 1 est aux bornes du couple bobine + condensateur.", "Bobine et condensateur en série, et la voie 1 aux deux extrémités de ce couple.")];
      if (!on) return out;
      const f = c.v.p!.f;
      for (const [x, lim, dir] of [[f, 0.1, "max"], [f / 4, 0.7, "min"], [f * 4, 0.7, "min"]] as const) {
        const sc = scope(c, 1, { wave: { freq: x }, tEnd: 12 / x, dt: 1 / x / 100 });
        const g = sc ? measureSignal(sc.t, sc.v).pp / 2 : 0;
        const ok = dir === "min" ? g >= lim : g <= lim;
        out.push(chk(ok, `À ${formatHz(x)}, il passe ${Math.round(g * 100)} %.`, `À ${formatHz(x)}, il passe ${Math.round(g * 100)} % (${dir === "min" ? "au moins" : "au plus"} ${Math.round(lim * 100)} % demandés).${dir === "max" ? " Accorde le couple LC exactement sur le sifflement, et prends une résistance série bien plus grande que le fil de la bobine." : " Le piège est trop large : une résistance série plus faible, ou un rapport L / C plus grand."}`));
      }
      return out;
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "selectivite", title: "Une seule station à la fois", client: "Radio-club", difficulty: "difficile", chapitre: 9,
    brief: (v) => `Ton circuit d'accord reçoit enfin l'antenne, qui capte Radio Labo (${formatHz(RADIO.labo.freq)}) et Radio Ondine (${formatHz(RADIO.lingua.freq)}). Branche une résistance d'antenne puis le circuit LC vers la masse, et accorde-le sur ${v.p!.cible === 1 ? "Radio Labo" : "Radio Ondine"}. Une résistance trop faible écrase le pic : l'autre station passerait aussi.`,
    specs: (v) => [`Résonance sur ${formatHz(v.p!.cible === 1 ? RADIO.labo.freq : RADIO.lingua.freq)}.`, "Sur le circuit LC, la station visée au moins 5 fois plus forte que l'autre (sélectivité).", "Et au moins 0,4 V de porteuse pour la station visée.", "Voie 1 aux bornes du condensateur."],
    palette: { secteur: () => ({ label: "Antenne", wave: { ...RADIO.labo, others: [RADIO.lingua] } }), bobine: 1, condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, bobine: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: () => ({ tEnd: 0.006, dt: 1e-6 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { cible: 1 } }, { volts: 0, min: 0, max: 0, p: { cible: 2 } }],
    suite: "circuit-accorde",
    start: () => [...antenne(), { kind: "bobine", henries: 0.01, ohms: 50, a: [4, 0], b: [4, 8] }, fil([4, 0], [6, 0]), { kind: "condensateur", farads: 1e-8, a: [6, 0], b: [6, 8] }, fil([4, 8], [6, 8])],
    extra: (c) => {
      const out: Check[] = [needScope(c, 1, "condensateur", "aux bornes du condensateur")];
      if (!out[0].ok) return out;
      const sim = c.time();
      const s = sim.scopes[0];
      const cible = c.v.p!.cible === 1 ? RADIO.labo : RADIO.lingua, autre = c.v.p!.cible === 1 ? RADIO.lingua : RADIO.labo;
      const a = tone(sim.t, s.v, cible.freq, 0.002), b = tone(sim.t, s.v, autre.freq, 0.002);
      const f2 = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`;
      out.push(chk(a >= 0.4, `La station visée arrive avec ${f2(a)}.`, `La station visée n'arrive qu'avec ${f2(a)} : l'accord n'est pas sur sa fréquence, ou la résistance d'antenne est trop forte.`));
      out.push(chk(a >= 5 * b, `L'autre station est ${(a / Math.max(b, 1e-9)).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} fois plus faible.`, `L'autre station passe encore (${f2(b)} contre ${f2(a)}) : vérifie l'accord, et augmente la résistance d'antenne pour un pic plus fin.`));
      return out;
    },
    xpPerStar: XP.difficile,
  },
  // ——— v4.6 : les composants passifs du cours (potentiomètre, LDR, relais, Schottky, écouteur, CTN, buzzer, fusible) ———
  {
    id: "reglage-volume", title: "Le réglage de volume", client: "Radio-club", difficulty: "moyen", chapitre: 2,
    brief: (v) => `Le préampli de la radio reçoit une tension réglable par un potentiomètre monté en diviseur, sur la pile ${v.volts} V. Curseur en bas : 0 V. Curseur en haut : ${fV(v.target!, 1)}, pas plus, sinon le préampli sature. Ajoute ce qu'il faut pour que le haut de la course tombe juste.`,
    specs: (v) => [`Curseur tout en haut : ${fV(v.target!, 1)} à 4 % près.`, "Curseur tout en bas : moins de 0,1 V.", "Le voltmètre lit la tension du curseur, par rapport au −."],
    palette: { pot: 1, potValues: [1000, 10000], resistances: 1, voltmetre: true }, need: { pot: 1, voltmetre: 1 }, minR: 1, logics: [() => ({})],
    variants: [{ volts: 9, min: 0, max: 0, target: 3.2 }, { volts: 9, min: 0, max: 0, target: 2.8 }, { volts: 9, min: 0, max: 0, target: 4.1 }],
    extra: (c) => {
      const pot = c.of("pot")[0], vm = c.of("voltmetre")[0];
      const at = (ratio: number) => Math.abs(simulate({ parts: c.sheet.parts.map((p) => (p.id === pot.id ? { ...p, ratio } : p)) }, c.v.volts).volts[vm.id] ?? 0);
      const v0 = at(0), v1 = at(1), top = Math.max(v0, v1), bottom = Math.min(v0, v1);
      return [
        chk(near(top, c.v.target!, 0.04), `En haut de course : ${fV(top)}.`, `En haut de course : ${fV(top)} au lieu de ${fV(c.v.target!, 1)}. Une résistance en série au-dessus de la piste retient le reste : R / Rpot = (U − Vmax) / Vmax.`),
        chk(bottom < 0.1, "En bas de course : 0 V, le son se coupe.", `En bas de course il reste ${fV(bottom)} : le bas de la piste doit aller au −, et le voltmètre lire le curseur.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "capteur-lumiere", title: "Le capteur de lumière", client: "Radio-club", difficulty: "moyen", chapitre: 4,
    brief: (v) => `La radio s'allume seule à la nuit tombée : une entrée logique alimentée en ${v.volts} V lit une photorésistance montée en diviseur. Dans le noir (1 lux), il faut un HAUT franc ; sous la lampe de bureau (1 000 lux), un BAS franc.`,
    specs: (v) => [`Dans le noir : au moins ${fV(v.p!.hi, 1)} (HAUT).`, `Sous la lampe : ${fV(v.p!.lo, 1)} au plus (BAS).`, "Le voltmètre remplace l'entrée logique, par rapport au −."],
    palette: { ldr: 1, resistances: 1, voltmetre: true }, need: { ldr: 1, voltmetre: 1 }, minR: 1, logics: [() => ({})],
    variants: [{ volts: 5, min: 0, max: 0, p: { hi: 4, lo: 0.5 } }, { volts: 9, min: 0, max: 0, p: { hi: 7, lo: 1 } }, { volts: 5, min: 0, max: 0, p: { hi: 3.5, lo: 1 } }],
    extra: (c) => {
      const vm = c.of("voltmetre")[0];
      const at = (lux: number) => Math.abs(c.dc({ lux }).volts[vm.id] ?? 0);
      const dark = at(1), light = at(1000);
      return [
        chk(dark >= c.v.p!.hi, `Dans le noir : ${fV(dark)}, un HAUT.`, `Dans le noir : ${fV(dark)} seulement. La LDR (250 kΩ dans le noir) va côté −, et la résistance fixe ne doit pas être trop forte.`),
        chk(light <= c.v.p!.lo, `Sous la lampe : ${fV(light)}, un BAS.`, `Sous la lampe : ${fV(light)}, ce n'est pas un BAS franc. La LDR descend vers 2 kΩ : la résistance fixe doit être bien plus grande.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "sch-relais-lampe", title: "La grosse lampe du banc", client: "Radio-club · banc d'essai", difficulty: "moyen", chapitre: 3,
    brief: (v) => `La grosse lampe du banc (${v.volts} V) consomme trop pour le petit interrupteur du pupitre. L'interrupteur commande un relais, et c'est le contact du relais qui allume la lampe.`,
    specs: () => ["Interrupteur fermé : le relais colle, la lampe éclaire.", "Interrupteur ouvert : la lampe s'éteint.", "Le courant de la lampe passe par le contact du relais, pas par l'interrupteur."],
    palette: { inter: 1, relais: 1, lampe: 1, resistances: 0 }, need: { inter: 1, relais: 1, lampe: 1 },
    logics: [(s) => ({ lampe: s[0] })],
    hint: "Deux boucles sur la même pile : l'interrupteur et l'électroaimant du relais d'un côté, le contact du relais et la lampe de l'autre.",
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }],
    extra: (c) => {
      const sw = c.of("inter")[0], la = c.of("lampe")[0];
      const sim = c.dc({ closed: { [sw.id]: true } });
      const isw = Math.abs(sim.currents[sw.id] ?? 0), ila = Math.abs(sim.currents[la.id] ?? 0);
      return [chk(ila > 1 && isw < 0.6 * ila, "L'interrupteur ne porte que le petit courant de commande du relais.", "L'interrupteur porte encore le courant de la lampe : elle doit être alimentée par le contact du relais, sur sa propre boucle.")];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "relais-moteur", title: "Le relais du moteur d'antenne", client: "Radio-club", difficulty: "moyen", chapitre: 7,
    brief: (v) => `Le moteur qui oriente l'antenne tire trop de courant pour le petit interrupteur du pupitre. L'interrupteur commande la bobine d'un relais ${v.volts} V, et le contact du relais alimente le moteur. Une bobine qu'on coupe, ça mord : protège le contact du pupitre.`,
    specs: () => ["Interrupteur fermé : le relais colle, le moteur tourne.", "Interrupteur ouvert : le moteur s'arrête.", "Une diode de roue libre aux bornes de la bobine, cathode côté +."],
    palette: { inter: 1, relais: 1, moteur: 1, diode: 1, resistances: 0 }, need: { inter: 1, relais: 1, moteur: 1, diode: 1 },
    logics: [(s) => ({ moteur: s[0] })],
    hint: "La bobine du relais (ses deux bornes) est commandée par l'interrupteur ; le contact (le côté à deux points) est en série avec le moteur.",
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }],
    extra: (c) => {
      const k = c.of("relais")[0], d = c.of("diode")[0];
      // La diode doit être aux bornes de la bobine, bloquée en marche normale : cathode vers le côté le plus positif.
      const coil = [c.node(k.a), c.node(k.b)];
      const across = coil.includes(c.node(d.a)) && coil.includes(c.node(d.b)) && c.node(d.a) !== c.node(d.b);
      const sim = c.dc({ closed: Object.fromEntries(c.of("inter").map((p) => [p.id, true])) });
      const blocked = (sim.currents[d.id] ?? 0) < 0.5;
      return [chk(across && blocked, "Diode de roue libre aux bornes de la bobine, bloquée en marche.", across ? "La diode est à l'envers : en marche, elle court-circuite la bobine. Cathode côté +." : "La diode de roue libre se branche directement aux bornes de la bobine du relais.")];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "secours-schottky", title: "La protection qui ne coûte rien", client: "Radio-club", difficulty: "moyen", chapitre: 6,
    brief: (v) => `Le module de la radio (${v.load} Ω) veut au moins ${fV(v.target!, 1)} sur une alimentation USB de ${v.volts} V, et il meurt si on branche l'alimentation à l'envers. Une diode en série le protège… mais elle mange de la tension. Choisis la bonne.`,
    specs: (v) => [`Module alimenté sous ${fV(v.target!, 1)} au moins.`, "Alimentation branchée à l'envers : moins de 1 mA dans le module."],
    palette: { charge: true, diode: 1, schottky: 1, resistances: 0 }, need: { charge: 1 }, logics: [() => ({})],
    variants: [{ volts: 5, min: 0, max: 0, load: 220, target: 4.6 }, { volts: 5, min: 0, max: 0, load: 100, target: 4.5 }, { volts: 3.3, min: 0, max: 0, load: 330, target: 2.9 }],
    extra: (c) => {
      const ch = c.of("charge")[0];
      const fwd = Math.abs(volt(c, ch.id));
      const rev = { parts: c.sheet.parts.map((p) => (p.kind === "pile" ? { ...p, a: p.b, b: p.a } : p)) };
      const iRev = simulate(rev, c.v.volts).currents[ch.id] ?? 0;
      return [
        chk(fwd >= c.v.target!, `Le module reçoit ${fV(fwd)}.`, `Le module ne reçoit que ${fV(fwd)} : une 1N4007 mange 0,7 V. Une Schottky ne prend que 0,3 V.`),
        chk(iRev < 1, "À l'envers, la diode bloque : le module est protégé.", `À l'envers, ${fmA(iRev)} traversent le module : il faut une diode en série, dans le sens passant.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "ecoute-casque", title: "Écouter au casque", client: "Radio-club", difficulty: "moyen", chapitre: 9,
    brief: () => "Ton détecteur reçoit la porteuse de 20 kHz modulée par un son à 500 Hz. Branche-lui un écouteur : une diode, un condensateur, et l'écouteur qui sert lui-même de résistance de charge. Choisis l'écouteur et le condensateur pour bien entendre le son, sans sifflement de porteuse.",
    specs: () => ["Le son (500 Hz) arrive aux bornes de l'écouteur avec au moins 0,5 V.", "La porteuse (20 kHz) y est au moins 4 fois plus faible que le son.", "Un écouteur de 32 Ω charge trop le détecteur ; un écouteur haute impédance (2 kΩ) le laisse travailler."],
    palette: { secteur: () => ({ label: "Antenne accordée", wave: { shape: "sine", peak: 3, freq: 20000, am: { freq: 500, depth: 0.6 } } }), diode: 1, condensateur: 1, ecouteur: 1, ecouteurValues: [32, 2000], resistances: 0 }, need: { gbf: 1, diode: 1, condensateur: 1, ecouteur: 1 },
    time: () => ({ tEnd: 0.008, dt: 2.5e-6 }),
    variants: [{ volts: 0, min: 0, max: 0 }],
    extra: (c) => {
      const e = c.of("ecouteur")[0];
      const sim = c.time();
      const v = sim.across(e.id);
      const son = tone(sim.t, v, 500, 0.002), porteuse = tone(sim.t, v, 20000, 0.002);
      return [
        chk(son >= 0.5, `Le son arrive avec ${fV(son)} : on l'entend.`, `Le son n'arrive qu'avec ${fV(son)} : un écouteur de faible impédance écrase le détecteur, ou le condensateur filtre aussi le son.`),
        chk(porteuse * 4 <= son, "La porteuse est bien filtrée.", `La porteuse siffle encore (${fV(porteuse)} contre ${fV(son)}) : τ = R × C doit être bien plus long qu'une période de porteuse (50 µs).`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "alarme-chaud", title: "Le relais thermique de l'émetteur", client: "Radio-club", difficulty: "difficile", chapitre: 10,
    brief: (v) => `L'émetteur du club chauffe. Une thermistance CTN de ${v.p!.ctn} Ω (à 25 °C) commande la bobine d'un relais ${v.volts} V ; le contact du relais fait sonner un buzzer. Rien d'autre : c'est la CTN qui laisse passer assez de courant quand il fait chaud.`,
    specs: () => ["À 25 °C et à 40 °C : le buzzer se tait.", "À 75 °C : le buzzer sonne.", "Le relais colle à 70 % de sa tension nominale."],
    palette: { ctn: 1, relais: 1, buzzer: 1, resistances: 1 }, need: { ctn: 1, relais: 1, buzzer: 1 }, logics: [() => ({})],
    variants: [{ volts: 12, min: 0, max: 0, p: { ctn: 470 } }, { volts: 9, min: 0, max: 0, p: { ctn: 330 } }],
    extra: (c) => {
      const out: Check[] = [];
      for (const [t, want] of [[25, false], [40, false], [75, true]] as const) {
        const s = c.dc({ temp: t });
        const on = Object.values(s.buzz).some(Boolean);
        out.push(chk(on === want, `À ${t} °C, le buzzer ${on ? "sonne" : "se tait"}.`, `À ${t} °C, le buzzer devrait ${want ? "sonner" : "se taire"}. La CTN est en série avec la bobine du relais ; le contact, en série avec le buzzer.`));
      }
      return out;
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "fusible-protection", title: "Le fusible du module", client: "Radio-club", difficulty: "moyen", chapitre: 10,
    brief: (v) => `Le module de la radio (${v.load} Ω) est alimenté par la pile ${v.volts} V. Protège-le par un fusible : il doit tenir en marche normale, et fondre si le module se met en court-circuit. Les pros prennent un calibre de 1,5 à 3 fois le courant normal, côté +.`,
    specs: () => ["Le module fonctionne, le fusible tient.", "Calibre entre 1,5 et 3 fois le courant normal.", "Fusible côté + de la pile, en série avec le module.", "Module en court-circuit : le fusible fond."],
    palette: { charge: true, fusible: 1, fuseValues: [0.05, 0.1, 0.25, 0.5, 1, 2], resistances: 0 }, need: { charge: 1, fusible: 1 }, logics: [() => ({})],
    variants: [{ volts: 9, min: 0, max: 0, load: 180 }, { volts: 9, min: 0, max: 0, load: 90 }, { volts: 9, min: 0, max: 0, load: 470 }],
    extra: (c) => {
      const f = c.of("fusible")[0], ch = c.of("charge")[0];
      const s = c.dc();
      const i = (s.currents[ch.id] ?? 0) / 1000, rating = f.rating ?? 0.5;
      const plus = c.node(c.of("pile")[0].a);
      const shorted = simulate({ parts: c.sheet.parts.map((p) => (p.id === ch.id ? { ...p, ohms: 0.01 } : p)) }, c.v.volts);
      return [
        chk(!s.blown.length && i > 0.001, `Le module tire ${fmA(i * 1000)}, le fusible tient.`, s.blown.length ? "Le fusible fond en marche normale : calibre trop petit." : "Le module n'est pas alimenté."),
        chk(rating >= 1.5 * i && rating <= 3 * i, `Calibre ${rating} A pour ${fmA(i * 1000)} : bien choisi.`, `Calibre ${String(rating).replace(".", ",")} A pour ${fmA(i * 1000)} : vise entre ${fmA(1.5 * i * 1000)} et ${fmA(3 * i * 1000)}.`),
        chk(c.node(f.a) === plus || c.node(f.b) === plus, "Le fusible est côté +.", "Le fusible se place côté + de la pile : un court-circuit à la masse en aval est alors coupé."),
        chk(shorted.blown.includes(f.id), "Module en court-circuit : le fusible fond.", "Module en court-circuit, le fusible ne fond pas : il doit être en série avec le module."),
      ];
    },
    xpPerStar: XP.moyen,
  },
  // ——— v4.5 : sections équilibrées, chaque élément du cours pratiqué ———
  {
    id: "cable-accord", title: "Le cadran à étalonner", client: "Radio-club", difficulty: "moyen", chapitre: 9,
    brief: (v) => `Le condensateur variable en butée et le câblage du cadran présentent déjà ${formatFarads(v.p!.m * 1e-10)} en parallèle sur la bobine (déjà dessinés). La bobine de 10 mH est imposée. Ajoute le condensateur d'étalonnage qui ramène l'accord sur ${formatHz(v.p!.f0)}, la graduation du cadran.`,
    specs: (v) => [`Résonance de l'ensemble (capacité du cadran comprise) sur ${formatHz(v.p!.f0)}, à 4 % près.`, "La bobine de 10 mH et la capacité du cadran restent en place.", "Tous les condensateurs en parallèle sur la bobine s'additionnent."],
    palette: { bobine: 1, condensateur: 2, resistances: 0 }, need: { pile: 0, bobine: 1, condensateur: 2 }, logics: [() => ({})],
    variants: [{ volts: 0, min: 0, max: 0, p: { m: 22, f0: 19160 } }, { volts: 0, min: 0, max: 0, p: { m: 22, f0: 14410 } }, { volts: 0, min: 0, max: 0, p: { m: 47, f0: 13130 } }],
    start: (v) => [{ kind: "bobine", henries: 0.01, a: [4, 0], b: [4, 8] }, fil([4, 0], [6, 0]), { kind: "condensateur", farads: v.p!.m * 1e-10, a: [6, 0], b: [6, 8] }, fil([4, 8], [6, 8])],
    extra: (c) => {
      const l = c.of("bobine")[0];
      const ends = [c.node(l.a), c.node(l.b)].sort().join();
      const par = c.of("condensateur").filter((k) => [c.node(k.a), c.node(k.b)].sort().join() === ends);
      const cable = c.v.p!.m * 1e-10;
      const tot = par.reduce((x, k) => x + (k.farads ?? 0), 0);
      const f0 = 1 / (2 * Math.PI * Math.sqrt((l.henries ?? 0) * tot));
      return [
        chk(near(l.henries ?? 0, 0.01, 0.01), "La bobine de 10 mH est en place.", "La bobine est imposée : 10 mH."),
        chk(par.some((k) => near(k.farads ?? 0, cable, 0.01)), "La capacité du cadran est toujours là.", `La capacité du cadran (${formatFarads(cable)}) ne disparaît pas parce qu'on l'oublie : elle reste en parallèle sur la bobine.`),
        chk(par.length >= 2 && near(f0, c.v.p!.f0, 0.04), `L'ensemble résonne à ${formatHz(f0)} (${formatFarads(tot)} en tout).`, par.length < 2 ? "Ajoute un condensateur en parallèle sur la bobine." : `L'ensemble résonne à ${formatHz(f0)} au lieu de ${formatHz(c.v.p!.f0)} : compte la capacité du cadran dans le total.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "seuil-logique", title: "Du 5 V vers une entrée 3,3 V", client: "Radio-club", difficulty: "moyen", chapitre: 4,
    brief: (v) => `Le module d'affichage de la radio sort un HAUT de ${v.volts} V, mais l'entrée du microcontrôleur n'accepte que ${fV(v.target!, 1)} au plus. Ramène le niveau HAUT à ${fV(v.target!, 1)} avec deux résistances et prouve-le au voltmètre, sans tirer plus de ${v.total} mA.`,
    specs: (v) => [`Le voltmètre lit ${fV(v.target!, 1)} à 5 % près : un HAUT franc, sans dépasser le maximum de l'entrée.`, `Courant tiré sur la sortie : ${v.total} mA au plus.`, "Le voltmètre remplace l'entrée : entre le point milieu et le −."],
    palette: { voltmetre: true, resistances: 2 }, need: { voltmetre: 1 }, minR: 2, volt: true, total: true, logics: [() => ({})],
    variants: [{ volts: 5, min: 0, max: 0, total: 1, target: 3.3 }, { volts: 12, min: 0, max: 0, total: 1, target: 5 }, { volts: 5, min: 0, max: 0, total: 0.5, target: 2.5 }],
    xpPerStar: XP.moyen,
  },
  {
    id: "derivateur", title: "Le dérivateur RC", client: "Radio-club", difficulty: "moyen", chapitre: 5,
    brief: (v) => `Un créneau de 0 à 10 V à ${formatHz(v.p!.f)} doit devenir une suite de pics, un par front : c'est le dérivateur. Le condensateur en série, la résistance vers la masse.`,
    specs: (v) => ["Juste après chaque front, le pic atteint au moins 8 V.", `Avant le front suivant, la sortie est retombée sous 1 V : τ = RC bien plus court que ${fs(0.5 / v.p!.f)}.`, "Voie 1 aux bornes de la résistance."],
    palette: { secteur: (v) => ({ label: "GBF carré", wave: { shape: "square", peak: 5, offset: 5, freq: v.p!.f } }), condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 3 / v.p!.f, dt: 1 / v.p!.f / 2000 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f: 1000 } }, { volts: 0, min: 0, max: 0, p: { f: 200 } }],
    extra: (c) => {
      const out: Check[] = [needScope(c, 1, "resistance", "aux bornes de la résistance")];
      if (!out[0].ok) return out;
      const sim = c.time(), s = sim.scopes[0], f = c.v.p!.f, t0 = 2 / f;
      const win = sim.t.map((t, k) => [t, s.v[k]] as const).filter(([t]) => t >= t0 && t < t0 + 0.5 / f);
      const pic = Math.max(...win.map(([, x]) => x)), fin = Math.abs(win[win.length - 1]?.[1] ?? 0);
      out.push(chk(pic >= 8, `Pic de ${fV(pic, 1)} au front.`, `Le pic n'atteint que ${fV(pic, 1)} : τ est trop court pour la résolution, ou le montage n'est pas un dérivateur.`));
      out.push(chk(fin <= 1, "La sortie retombe à zéro avant le front suivant.", `La sortie vaut encore ${fV(fin, 1)} avant le front suivant : τ = RC est trop long.`));
      return out;
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "integrateur", title: "L'intégrateur RC", client: "Radio-club", difficulty: "difficile", chapitre: 5,
    brief: (v) => `Un créneau de ± 5 V à ${formatHz(v.p!.f)} doit devenir un triangle : c'est l'intégrateur. La résistance en série, le condensateur vers la masse. Pour que la charge reste presque linéaire, τ = RC doit être bien plus long que la période, mais le triangle doit rester lisible.`,
    specs: () => ["Triangle entre 0,3 et 2 V crête à crête.", "Centré sur 0 V (moyenne sous 0,2 V).", "Voie 1 aux bornes du condensateur."],
    palette: { secteur: (v) => ({ label: "GBF carré ± 5 V", wave: { shape: "square", peak: 5, freq: v.p!.f } }), condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 40 / v.p!.f, dt: 1 / v.p!.f / 200 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f: 1000 } }, { volts: 0, min: 0, max: 0, p: { f: 500 } }],
    extra: (c) => {
      const out: Check[] = [needScope(c, 1, "condensateur", "aux bornes du condensateur")];
      const sc = scope(c, 1);
      if (!sc || !out[0].ok) return out;
      const m = measureSignal(tail(sc.t, 0.3), tail(sc.v, 0.3));
      out.push(chk(m.pp >= 0.3 && m.pp <= 2, `Triangle de ${fV(m.pp, 2)} crête à crête.`, `Le triangle fait ${fV(m.pp, 2)} crête à crête : ${m.pp > 2 ? "τ trop court, la charge s'arrondit" : "τ trop long, il ne reste presque rien"}.`));
      out.push(chk(Math.abs(m.mean) < 0.2, "Il est centré sur 0 V.", `Il n'est pas encore centré (moyenne ${fV(m.mean, 2)}) : τ si long que le condensateur n'a pas fini de s'installer.`));
      return out;
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "retard-logique", title: "Retarder un signal logique", client: "Radio-club", difficulty: "moyen", chapitre: 5,
    brief: (v) => `Le signal de mise en marche (0 à 5 V) doit arriver ${fs(v.p!.d)} plus tard au module suivant, qui bascule à 2,5 V. Un réseau RC retarde le front : la sortie franchit 2,5 V au bout de 0,7 RC.`,
    specs: (v) => [`La sortie franchit 2,5 V ${fs(v.p!.d)} après le front, à 10 % près.`, "La résistance en série, le condensateur vers la masse.", "Voie 1 aux bornes du condensateur."],
    palette: { secteur: (v) => ({ label: "Signal logique", wave: { shape: "square", peak: 2.5, offset: 2.5, freq: 1 / (20 * v.p!.d) } }), condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 2.5 * 20 * v.p!.d, dt: v.p!.d / 200 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { d: 1e-3 } }, { volts: 0, min: 0, max: 0, p: { d: 0.2e-3 } }, { volts: 0, min: 0, max: 0, p: { d: 5e-3 } }],
    extra: (c) => {
      const out: Check[] = [needScope(c, 1, "condensateur", "aux bornes du condensateur")];
      if (!out[0].ok) return out;
      const sim = c.time(), s = sim.scopes[0], d = c.v.p!.d, t0 = 20 * d;
      const k = sim.t.findIndex((t, i) => t >= t0 && s.v[i] >= 2.5);
      const r = k >= 0 ? sim.t[k] - t0 : Infinity;
      out.push(chk(near(r, d, 0.1), `La sortie franchit 2,5 V après ${fs(r)}.`, Number.isFinite(r) ? `La sortie franchit 2,5 V après ${fs(r)} au lieu de ${fs(d)} : retard = 0,7 × R × C.` : "La sortie ne franchit jamais 2,5 V : vérifie le montage."));
      return out;
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "rl-passe-bas", title: "La bobine qui coupe les aigus", client: "Radio-club", difficulty: "moyen", chapitre: 7,
    brief: (v) => `Une bobine en série, une résistance vers la masse : la bobine laisse passer les basses et freine les aigus. Garde le son à ${formatHz(v.p!.f1)}, coupe le sifflement à ${formatHz(v.p!.f2)}.`,
    specs: (v) => [`À ${formatHz(v.p!.f1)} : au moins 80 % passe.`, `À ${formatHz(v.p!.f2)} : au plus 30 %.`, "fc = R(total) / (2π L), avec le fil de la bobine dans R(total). Voie 1 sur la résistance."],
    palette: { secteur: (v) => ({ label: "Source audio", wave: { shape: "sine", peak: 1, freq: v.p!.f1 } }), bobine: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, bobine: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 8 / v.p!.f1, dt: 1 / v.p!.f1 / 100 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f1: 300, f2: 10000 } }, { volts: 0, min: 0, max: 0, p: { f1: 1000, f2: 20000 } }],
    extra: (c) => gainChecks(c, [[c.v.p!.f1, 0.8, "min"], [c.v.p!.f2, 0.3, "max"]], "resistance"),
    xpPerStar: XP.moyen,
  },
  {
    id: "restauration-continu", title: "Remonter le signal", client: "Radio-club", difficulty: "moyen", chapitre: 6,
    brief: (v) => `Un sinus de ${fV(v.p!.a, 0)} crête oscille autour de 0 V, mais le module suivant ne supporte pas les tensions négatives. Un condensateur en série et une diode vers la masse remontent tout le signal au-dessus de 0 : c'est la restauration du continu.`,
    specs: (v) => ["La sortie ne descend pas sous −1 V.", `Sa moyenne dépasse ${fV(0.6 * v.p!.a, 1)}.`, "Une résistance de charge (100 kΩ par exemple) entre la sortie et la masse. Voie 1 sur la sortie."],
    palette: { secteur: (v) => ({ label: "Signal", wave: { shape: "sine", peak: v.p!.a, freq: 1000 } }), condensateur: 1, diode: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, diode: 1, oscillo: 1 }, minR: 1,
    time: () => ({ tEnd: 0.03, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { a: 3 } }, { volts: 0, min: 0, max: 0, p: { a: 5 } }],
    extra: (c) => {
      const out: Check[] = [needScope(c, 1, "diode", "aux bornes de la diode (la sortie)")];
      const sc = scope(c, 1);
      if (!sc || !out[0].ok) return out;
      const m = measureSignal(tail(sc.t, 0.3), tail(sc.v, 0.3));
      out.push(chk(m.min >= -1, "La sortie reste au-dessus de −1 V.", `La sortie descend à ${fV(m.min, 1)} : la diode est-elle dans le bon sens (anode à la masse) ?`));
      out.push(chk(m.mean >= 0.6 * c.v.p!.a, `Moyenne de ${fV(m.mean, 1)} : le signal est remonté.`, `Moyenne de ${fV(m.mean, 1)} seulement : la charge vide le condensateur trop vite (RC trop court).`));
      return out;
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "doubleur", title: "Le doubleur de tension", client: "Radio-club", difficulty: "difficile", chapitre: 6,
    brief: (v) => `Le transformateur ne donne que ${fV(v.p!.a, 0)} crête, il en faudrait presque le double. Deux diodes, deux condensateurs : le doubleur (montage de Greinacher). Le premier condensateur et la première diode remontent le signal, la seconde diode charge le second condensateur sur la crête.`,
    specs: (v) => [`Tension continue de sortie d'au moins ${fV(1.6 * v.p!.a, 1)} (presque 2 × crête − 2 seuils de diode).`, "Ondulation sous 10 % de la sortie.", "Voie 1 aux bornes du condensateur de sortie."],
    palette: { secteur: (v) => ({ label: "Secondaire du transformateur", wave: { shape: "sine", peak: v.p!.a, freq: 1000 } }), condensateur: 2, diode: 2, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 2, diode: 2, oscillo: 1 },
    time: () => ({ tEnd: 0.05, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { a: 6 } }, { volts: 0, min: 0, max: 0, p: { a: 9 } }],
    extra: (c) => {
      const out: Check[] = [needScope(c, 1, "condensateur", "aux bornes du condensateur de sortie")];
      const sc = scope(c, 1);
      if (!sc || !out[0].ok) return out;
      const m = measureSignal(tail(sc.t, 0.3), tail(sc.v, 0.3));
      out.push(chk(m.mean >= 1.6 * c.v.p!.a, `Sortie de ${fV(m.mean, 1)}.`, `Sortie de ${fV(m.mean, 1)} seulement : vérifie le sens des diodes et où se branche la voie 1.`));
      out.push(chk(m.pp <= 0.1 * Math.max(m.mean, 0.1), "L'ondulation est faible.", `Ondulation de ${fV(m.pp, 1)} : des condensateurs plus gros, ou moins de charge.`));
      return out;
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "anti-ronflement", title: "Le petit haut-parleur qui sature", client: "Radio-club", difficulty: "moyen", chapitre: 10,
    brief: () => "Le haut-parleur de 5 cm de la radio ne sait pas reproduire les graves : sous 200 Hz, il bat en butée, grésille, et gaspille la pile. Un passe-haut RC devant l'ampli doit écarter ces graves inutiles et garder la voix : point à −3 dB vers 200 Hz. L'ampli qui suit présente 47 kΩ : pour qu'il ne fausse pas le filtre, R reste à 4,7 kΩ au plus.",
    specs: () => ["À 200 Hz : entre 60 et 80 % passe (le coude).", "À 50 Hz : au plus 30 %.", "À 2 kHz : au moins 95 %.", "R de 4,7 kΩ au plus. Voie 1 sur la résistance."],
    palette: { secteur: () => ({ label: "Audio", wave: { shape: "sine", peak: 1, freq: 200 } }), condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: () => ({ tEnd: 0.04, dt: 2e-5 }),
    variants: [{ volts: 0, min: 0, max: 0 }],
    extra: (c) => {
      const r = c.of("resistance")[0];
      const out = gainChecks(c, [[200, 0.6, "min"], [200, 0.8, "max"], [50, 0.3, "max"], [2000, 0.95, "min"]], "resistance");
      out.push(chk(!!r && (r.ohms ?? 0) <= 4700, "R reste à 4,7 kΩ au plus : l'ampli ne gêne pas.", "R dépasse 4,7 kΩ : l'entrée de 47 kΩ de l'ampli fausserait le filtre."));
      return out;
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "passe-bande-rc", title: "Le mode « météo marine »", client: "Radio-club", difficulty: "difficile", chapitre: 10,
    brief: () => "Pour écouter le bulletin météo dans le bruit d'un bateau, la radio a un mode « parole » : il ne garde que 300 Hz à 4 kHz environ, là où se trouve l'intelligibilité de la voix. Réalise-le avec un passe-haut (coude vers 300 Hz) puis un passe-bas (coude vers 4 kHz), le second assez « léger » pour ne pas charger le premier.",
    specs: () => ["À 1 kHz : au moins 80 % passe.", "À 50 Hz : au plus 20 %.", "À 40 kHz : au plus 15 %.", "Voie 1 aux bornes du condensateur de sortie (le second, vers la masse)."],
    palette: { secteur: () => ({ label: "Audio", wave: { shape: "sine", peak: 1, freq: 1000 } }), condensateur: 2, oscillo: 1, resistances: 2 }, need: { gbf: 1, condensateur: 2, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.008, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0 }],
    extra: (c) => gainChecks(c, [[1000, 0.8, "min"], [50, 0.2, "max"], [40000, 0.15, "max"]], "condensateur"),
    xpPerStar: XP.difficile,
  },
  {
    id: "marquages-filtre", title: "Le filtre du schéma d'usine", client: "Radio-club", difficulty: "moyen", chapitre: 10,
    brief: (v) => `Le schéma d'usine de ta radio ne donne pas les valeurs, seulement les marquages lus sur la carte : la résistance porte les anneaux « ${v.p!.rc === 1 ? "jaune, violet, rouge" : v.p!.rc === 2 ? "marron, noir, rouge" : "rouge, rouge, rouge"} » et le condensateur céramique est marqué « ${v.p!.cc === 1 ? "103" : v.p!.cc === 2 ? "473" : "223"} ». Décode-les et remonte le passe-bas du schéma.`,
    specs: () => ["La résistance et le condensateur ont exactement les valeurs des marquages.", "Passe-bas : R en série, C vers la masse. Au-dessus de la coupure, le signal s'effondre.", "Voie 1 aux bornes du condensateur."],
    palette: { secteur: () => ({ label: "Audio", wave: { shape: "sine", peak: 1, freq: 300 } }), condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: () => ({ tEnd: 0.03, dt: 3e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { rc: 1, cc: 1 } }, { volts: 0, min: 0, max: 0, p: { rc: 2, cc: 2 } }, { volts: 0, min: 0, max: 0, p: { rc: 3, cc: 3 } }],
    extra: (c) => {
      const R = c.v.p!.rc === 1 ? 4700 : c.v.p!.rc === 2 ? 1000 : 2200, Cf = c.v.p!.cc === 1 ? 1e-8 : c.v.p!.cc === 2 ? 4.7e-8 : 2.2e-8;
      const r = c.of("resistance")[0], k = c.of("condensateur")[0];
      const fc = 1 / (2 * Math.PI * R * Cf);
      const out: Check[] = [
        chk(!!r && Math.abs((r.ohms ?? 0) - R) < 1, `R = ${R.toLocaleString("fr-FR")} Ω : marquage bien lu.`, "La résistance n'a pas la valeur de ses anneaux : 1er chiffre, 2e chiffre, puis le multiplicateur."),
        chk(!!k && Math.abs((k.farads ?? 0) - Cf) < Cf * 0.01, `C = ${formatFarads(Cf)} : marquage bien lu.`, "Le condensateur n'a pas la valeur de son code : deux chiffres, puis le nombre de zéros, en picofarads."),
      ];
      return [...out, ...gainChecks(c, [[300, 0.9, "min"], [10 * fc, 0.15, "max"]], "condensateur")];
    },
    xpPerStar: XP.moyen,
  },
  // ——— Chapitres 13 et 14 : circuit accordé, radio AM ———
  {
    id: "circuit-accorde", title: "Accorder la radio", client: "Club de radioamateurs", difficulty: "difficile", chapitre: 9,
    brief: (v) => `Le circuit d'accord d'un récepteur doit résonner sur ${formatHz(v.p!.f0)}. Une bobine et un condensateur en parallèle.`,
    specs: (v) => [`f0 = 1 / (2π √(L C)) = ${formatHz(v.p!.f0)}, à 5 % près.`, "La bobine et le condensateur sont branchés aux deux mêmes points.", "Pas de source : c'est l'antenne qui l'excitera."],
    palette: { bobine: 1, condensateur: 1, resistances: 0 }, need: { pile: 0, bobine: 1, condensateur: 1 }, logics: [() => ({})],
    variants: [{ volts: 0, min: 0, max: 0, p: { f0: 503000 } }, { volts: 0, min: 0, max: 0, p: { f0: 159000 } }, { volts: 0, min: 0, max: 0, p: { f0: 15900 } }],
    extra: (c) => {
      const l = c.of("bobine")[0], k = c.of("condensateur")[0];
      const par = (c.node(l.a) === c.node(k.a) && c.node(l.b) === c.node(k.b)) || (c.node(l.a) === c.node(k.b) && c.node(l.b) === c.node(k.a));
      const f0 = 1 / (2 * Math.PI * Math.sqrt((l.henries ?? 0.1) * (k.farads ?? 1e-6)));
      return [
        chk(par, "Bobine et condensateur en parallèle.", "La bobine et le condensateur doivent être branchés aux deux mêmes points."),
        chk(near(f0, c.v.p!.f0, 0.05), `Résonance à ${formatHz(f0)} (${formatHenries(l.henries ?? 0.1)}, ${formatFarads(k.farads ?? 1e-6)}).`, `Résonance à ${formatHz(f0)} au lieu de ${formatHz(c.v.p!.f0)}.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  {
    id: "detecteur-am", title: "Écouter la station", client: "Récepteur à galène du musée", difficulty: "difficile", chapitre: 9,
    brief: () => "Le circuit d'accord fournit une porteuse à 20 kHz modulée par un son à 500 Hz. Récupère le son : une diode et un filtre RC qui suit l'enveloppe sans suivre la porteuse.",
    specs: () => ["La sortie suit l'enveloppe (le son) à 15 % près.", "τ = R × C : bien plus long qu'une période de porteuse (50 µs), bien plus court qu'une période du son (2 ms).", "Voie 1 de l'oscilloscope sur la sortie."],
    palette: { secteur: (v) => ({ label: "Antenne accordée", wave: { shape: "sine", peak: 3, freq: 20000, am: { freq: 500, depth: v.p?.depth ?? 0.5 } } }), diode: 1, condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, diode: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: () => ({ tEnd: 0.006, dt: 2.5e-6 }),
    variants: [{ volts: 0, min: 0, max: 0 }, { volts: 0, min: 0, max: 0, p: { depth: 0.3 } }],
    extra: (c) => {
      const depth = c.v.p?.depth ?? 0.5;
      const sim = c.time();
      const s = sim.scopes[0];
      if (!s) return [needScope(c, 1, "condensateur", "sur la sortie")];
      const k0 = Math.floor(sim.t.length / 3);
      const env = sim.t.map((t) => 3 * (1 + depth * Math.sin(2 * Math.PI * 500 * t)) - 0.7);
      const out = s.v.map(Math.abs);
      let err = 0, ref = 0;
      for (let k = k0; k < out.length; k++) { err += (out[k] - env[k]) ** 2; ref += env[k] ** 2; }
      const e = Math.sqrt(err / Math.max(ref, 1e-9));
      return [chk(e <= 0.15, `La sortie suit l'enveloppe (écart ${Math.round(e * 100)} %).`, `La sortie s'écarte de l'enveloppe de ${Math.round(e * 100)} %. Vérifie τ = R × C : entre 50 µs et 2 ms.`)];
    },
    xpPerStar: XP.difficile,
  },
  // ——— v4.118 : une seconde mission pour les composants peu servis ———
  {
    id: "voyant-reglable", title: "La luminosité du voyant", client: "Radio-club", difficulty: "moyen", chapitre: 3,
    brief: (v) => `Le voyant rouge de la façade éblouit le soir. Sur la pile ${v.volts} V, un potentiomètre monté en résistance variable, en série avec la LED et sa résistance de protection, doit régler la luminosité. À fond : ${v.min} à ${v.max} mA. Au minimum : une simple lueur, moins de 2 mA.`,
    specs: (v) => [`Potentiomètre à fond : LED entre ${v.min} et ${v.max} mA.`, "Potentiomètre au minimum : LED sous 2 mA, sans s'éteindre tout à fait.", "La résistance fixe protège la LED quand le potentiomètre est à zéro.", "Le courant passe par le curseur : une extrémité de la piste et le curseur."],
    palette: { led: ["rouge"], pot: 1, potValues: [1000, 10000], resistances: 1 }, need: { "led:rouge": 1, pot: 1 }, minR: 1, logics: [() => ({})],
    variants: [{ volts: 9, min: 10, max: 20 }, { volts: 6, min: 8, max: 16 }, { volts: 12, min: 10, max: 20 }],
    extra: (c) => {
      const pot = c.of("pot")[0], led = c.of("led")[0];
      const at = (ratio: number) => simulate({ parts: c.sheet.parts.map((p) => (p.id === pot.id ? { ...p, ratio } : p)) }, c.v.volts).currents[led.id] ?? 0;
      const i0 = at(0), i1 = at(1), hi = Math.max(i0, i1), lo = Math.min(i0, i1);
      return [
        chk(hi - lo > 1, "Tourner le potentiomètre change bien le courant de la LED.", "Tourner le potentiomètre ne change rien : le courant doit entrer par une extrémité de la piste et ressortir par le curseur."),
        chk(hi >= c.v.min && hi <= c.v.max, `À fond : ${fmA(hi)}.`, `À fond : ${fmA(hi)} au lieu de ${c.v.min} à ${c.v.max} mA. Potentiomètre à zéro, seule la résistance fixe limite le courant : R = (U − 1,8 V) / I.`),
        chk(lo < 2 && lo > 0.1, `Au minimum : ${fmA(lo)}, une lueur.`, lo >= 2 ? `Au minimum il reste ${fmA(lo)} : la piste est trop courte, prends le potentiomètre de plus forte valeur.` : "Au minimum la LED s'éteint tout à fait : on demande une lueur."),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "sonnette-club", title: "La sonnette du local", client: "Radio-club", difficulty: "facile", chapitre: 3,
    brief: (v) => `À la porte du local, un bouton doit faire sonner un buzzer et allumer en même temps un voyant rouge à l'intérieur, sur la pile ${v.volts} V. Le buzzer se branche directement sur la pile (il sonne dès 3 V) ; la LED, elle, veut sa résistance. Si la LED lâche, le buzzer doit continuer de sonner.`,
    specs: (v) => ["Bouton appuyé : le buzzer sonne et la LED s'allume. Relâché : silence, LED éteinte.", `LED entre ${v.min} et ${v.max} mA.`, "Buzzer et voyant sur deux branches en parallèle, après le bouton.", "LED retirée : le buzzer sonne encore."],
    palette: { inter: 1, buzzer: 1, led: ["rouge"], resistances: 1 }, need: { inter: 1, buzzer: 1, "led:rouge": 1 }, minR: 1,
    logics: [(s) => ({ buzzer: s[0], "led:rouge": s[0] })], range: true,
    hint: "Le bouton vient en premier, sur le fil du + : il coupe les deux branches à la fois.",
    variants: [{ volts: 9, min: 8, max: 20 }, { volts: 12, min: 8, max: 20 }, { volts: 6, min: 8, max: 20 }],
    extra: (c) => {
      const led = c.of("led")[0];
      const closed = Object.fromEntries(c.of("inter").map((p) => [p.id, true]));
      const s = c.dc({ closed, without: [led.id] });
      const on = Object.values(s.buzz).some(Boolean);
      return [chk(on, "LED retirée, le buzzer sonne encore : les deux branches sont indépendantes.", "LED retirée, le buzzer se tait : il est en série avec elle. Donne-lui sa propre branche, en parallèle.")];
    },
    xpPerStar: XP.facile,
  },
  {
    id: "prise-casque", title: "La prise casque", client: "Radio-club", difficulty: "moyen", chapitre: 4,
    brief: (v) => `La sortie de ligne délivre ${fV(v.p!.vin, 1)} crête à 1 kHz. Un écouteur de 32 Ω branché directement recevrait trop : il lui faut entre ${fV(v.p!.lo)} et ${fV(v.p!.hi)} crête. Une résistance en série avec l'écouteur forme un pont diviseur : calcule-la.`,
    specs: (v) => [`L'écouteur reçoit entre ${fV(v.p!.lo)} et ${fV(v.p!.hi)} crête.`, "Une seule résistance, en série avec l'écouteur.", "La résistance en haut du pont, l'écouteur (32 Ω) en bas.", "L'oscilloscope est aux bornes de l'écouteur."],
    palette: { secteur: (v) => ({ label: `Sortie de ligne ${fV(v.p!.vin, 1)} crête, 1 kHz`, wave: { shape: "sine", peak: v.p!.vin, freq: 1000 } }), ecouteur: 1, ecouteurValues: [32], resistances: 1, oscillo: 1 }, need: { gbf: 1, ecouteur: 1, oscillo: 1 }, minR: 1,
    time: () => ({ tEnd: 0.005, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { vin: 2, lo: 0.1, hi: 0.15 } }, { volts: 0, min: 0, max: 0, p: { vin: 3, lo: 0.17, hi: 0.23 } }, { volts: 0, min: 0, max: 0, p: { vin: 1, lo: 0.1, hi: 0.15 } }],
    extra: (c) => {
      const u = tail(across(c, "ecouteur"), 0.6);
      const pk = u.length ? Math.max(...u.map(Math.abs)) : 0;
      return [
        needScope(c, 1, "ecouteur", "aux bornes de l'écouteur"),
        chk(pk >= c.v.p!.lo && pk <= c.v.p!.hi, `L'écouteur reçoit ${fV(pk)} crête.`, `L'écouteur reçoit ${fV(pk)} crête au lieu de ${fV(c.v.p!.lo)} à ${fV(c.v.p!.hi)}. Pont diviseur : U = Usource × 32 / (R + 32).`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "capteur-temperature", title: "Le thermomètre du local", client: "Radio-club", difficulty: "moyen", chapitre: 4,
    brief: (v) => `Une thermistance CTN de 10 kΩ (à 25 °C) voit sa résistance baisser quand il fait chaud. Sur la pile ${v.volts} V, monte-la en pont diviseur avec une résistance fixe, et lis le résultat au voltmètre : ${fV(v.volts / 2, 1)} à 25 °C, et une tension qui monte quand la température monte.`,
    specs: (v) => [`À 25 °C : ${fV(v.volts / 2, 1)} au voltmètre, à 5 % près.`, `À 60 °C : au moins ${fV(0.2 * v.volts, 1)} de plus.`, "Le voltmètre est aux bornes de la résistance fixe, pas de la thermistance.", "Un pont à moitié : la résistance fixe vaut celle de la thermistance à 25 °C."],
    palette: { ctn: 1, ctnValues: [10000], resistances: 1, voltmetre: true }, need: { ctn: 1, voltmetre: 1 }, minR: 1, logics: [() => ({})],
    variants: [{ volts: 9, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }],
    extra: (c) => {
      const vm = c.of("voltmetre")[0];
      const at = (temp: number) => Math.abs(c.dc({ temp }).volts[vm.id] ?? 0);
      const froid = at(25), chaud = at(60);
      return [
        chk(near(froid, c.v.volts / 2, 0.05), `À 25 °C : ${fV(froid)}.`, `À 25 °C : ${fV(froid)} au lieu de ${fV(c.v.volts / 2, 1)}. Le pont coupe en deux quand la résistance fixe vaut celle de la thermistance : 10 kΩ.`),
        chk(chaud - froid >= 0.2 * c.v.volts, `À 60 °C : ${fV(chaud)}, la tension monte avec la température.`, chaud < froid ? `À 60 °C la tension baisse (${fV(chaud)}) : le voltmètre est sur la thermistance. Mets-le aux bornes de la résistance fixe.` : `À 60 °C : ${fV(chaud)}, la tension ne monte pas assez.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "petit-signal", title: "Redresser un petit signal", client: "Radio-club", difficulty: "moyen", chapitre: 6,
    brief: (v) => `Le signal à redresser est faible : ${fV(v.p!.vin, 1)} crête à 1 kHz. Tu veux en tirer une tension continue d'au moins ${fV(v.p!.out)} aux bornes du module (${(v.load! / 1000).toLocaleString("fr-FR")} kΩ). Une diode ordinaire prélève 0,7 V : il ne resterait presque rien. Choisis la bonne diode, puis le condensateur qui lisse.`,
    specs: (v) => [`Tension continue d'au moins ${fV(v.p!.out)} aux bornes du module.`, "Ondulation inférieure à 20 % de cette tension.", "Une diode en série, un condensateur en parallèle sur le module.", "L'oscilloscope est aux bornes du module."],
    palette: { secteur: (v) => ({ label: `Signal faible ${fV(v.p!.vin, 1)} crête, 1 kHz`, wave: { shape: "sine", peak: v.p!.vin, freq: 1000 } }), diode: 1, schottky: 1, condensateur: 1, charge: true, oscillo: 1, resistances: 0 }, need: { gbf: 1, condensateur: 1, charge: 1, oscillo: 1 },
    time: () => ({ tEnd: 0.02, dt: 1e-5 }),
    variants: [{ volts: 0, min: 0, max: 0, load: 10000, p: { vin: 1, out: 0.55 } }, { volts: 0, min: 0, max: 0, load: 22000, p: { vin: 1.2, out: 0.7 } }, { volts: 0, min: 0, max: 0, load: 10000, p: { vin: 0.8, out: 0.4 } }],
    extra: (c) => {
      const u = tail(across(c, "charge"), 0.5);
      const mean = u.reduce((s, x) => s + x, 0) / Math.max(1, u.length);
      const pp = u.length ? Math.max(...u) - Math.min(...u) : 0;
      const m = Math.abs(mean);
      return [
        needScope(c, 1, "charge", "aux bornes du module"),
        chk(m >= c.v.p!.out, `Le module reçoit ${fV(m)} en continu.`, `Le module ne reçoit que ${fV(m)} en continu${c.of("diode").length ? " : la diode ordinaire prélève 0,7 V sur un signal qui n'en fait guère plus. Une Schottky ne prend que 0,3 V." : " : vérifie le sens de la diode et la place du condensateur."}`),
        chk(pp <= 0.2 * m, `Ondulation de ${fV(pp)} : bien lissé.`, `Ondulation de ${fV(pp)} : le condensateur se vide trop entre deux crêtes. R × C doit valoir plusieurs périodes (1 ms).`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "transfo-continu", title: "Du secteur au continu", client: "Radio-club", difficulty: "moyen", chapitre: 6,
    brief: (v) => `L'alimentation du banc d'essai part du secteur 230 V. Un transformateur abaisse et isole, une diode redresse, un condensateur lisse. Le module (${(v.load! / 1000).toLocaleString("fr-FR")} kΩ) veut entre ${v.p!.lo} et ${v.p!.hi} V continus. Attention : le condensateur se charge à la crête du secondaire, soit 1,41 fois sa tension efficace, moins le péage de la diode.`,
    specs: (v) => [`Tension continue du module entre ${v.p!.lo} et ${v.p!.hi} V.`, "Ondulation inférieure à 1 V crête à crête.", "Le secteur va au primaire ; diode, condensateur et module sont au secondaire.", "L'oscilloscope est aux bornes du module."],
    palette: { secteur: () => ({ label: "Secteur 230 V~", wave: { shape: "sine", peak: 325, freq: 50 } }), transfo: true, diode: 1, condensateur: 1, charge: true, oscillo: 1, resistances: 0 }, need: { gbf: 1, transfo: 1, diode: 1, condensateur: 1, charge: 1, oscillo: 1 },
    time: () => ({ tEnd: 0.2, dt: 1e-4 }),
    variants: [{ volts: 0, min: 0, max: 0, load: 1000, p: { lo: 11, hi: 13 } }, { volts: 0, min: 0, max: 0, load: 1000, p: { lo: 7, hi: 8.5 } }, { volts: 0, min: 0, max: 0, load: 2200, p: { lo: 23, hi: 26 } }],
    extra: (c) => {
      const u = tail(across(c, "charge"), 0.4);
      const mean = Math.abs(u.reduce((s, x) => s + x, 0) / Math.max(1, u.length));
      const pp = u.length ? Math.max(...u) - Math.min(...u) : 0;
      return [
        needScope(c, 1, "charge", "aux bornes du module"),
        chk(mean >= c.v.p!.lo && mean <= c.v.p!.hi, `Le module reçoit ${fV(mean, 1)} continus.`, `Le module reçoit ${fV(mean, 1)} au lieu de ${c.v.p!.lo} à ${c.v.p!.hi} V. Tension lissée ≈ 1,41 × secondaire − 0,7 V : choisis le secondaire en conséquence.`),
        chk(pp < 1, `Ondulation de ${fV(pp)} crête à crête.`, `Ondulation de ${fV(pp)} crête à crête : le condensateur est trop petit. À 50 Hz il doit tenir 20 ms : ΔU ≈ I × 0,02 / C.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "fusible-general", title: "Le fusible général", client: "Radio-club", difficulty: "moyen", chapitre: 10,
    brief: (v) => `Sur l'établi du club, la pile ${v.volts} V alimente à la fois une lampe (2 W) et le moteur du ventilateur (3 W), en parallèle. Un seul fusible doit protéger les deux : il tient quand tout marche, il fond si l'un des deux se met en court-circuit. Calibre : 1,5 à 3 fois le courant total.`,
    specs: () => ["La lampe éclaire, le moteur tourne, le fusible tient.", "Calibre entre 1,5 et 3 fois le courant total (loi des nœuds : les deux courants s'ajoutent).", "Fusible sur le fil commun, côté + de la pile.", "Lampe ou moteur en court-circuit : le fusible fond."],
    palette: { lampe: 1, moteur: 1, fusible: 1, fuseValues: [0.25, 0.5, 1, 2, 5], resistances: 0 }, need: { lampe: 1, moteur: 1, fusible: 1 }, logics: [() => ({ lampe: true, moteur: true })],
    variants: [{ volts: 9, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    extra: (c) => {
      const f = c.of("fusible")[0];
      const s = c.dc();
      const i = s.sourceMA / 1000, rating = f.rating ?? 0.5;
      const court = (kind: "lampe" | "moteur") => simulate({ parts: c.sheet.parts.map((p) => (p.kind === kind ? { ...p, kind: "resistance" as const, ohms: 0.01 } : p)) }, c.v.volts).blown.includes(f.id);
      return [
        chk(!s.blown.length, `La pile débite ${fmA(i * 1000)}, le fusible tient.`, "Le fusible fond en marche normale : calibre trop petit."),
        chk(rating >= 1.5 * i && rating <= 3 * i, `Calibre ${String(rating).replace(".", ",")} A pour ${fmA(i * 1000)} : bien choisi.`, `Calibre ${String(rating).replace(".", ",")} A pour ${fmA(i * 1000)} : vise entre ${fmA(1.5 * i * 1000)} et ${fmA(3 * i * 1000)}.`),
        chk(court("lampe") && court("moteur"), "Lampe ou moteur en court-circuit : le fusible fond.", "Un court-circuit de la lampe ou du moteur ne fait pas fondre le fusible : il doit être sur le fil commun, avant la séparation des deux branches."),
      ];
    },
    xpPerStar: XP.moyen,
  },
];

/** Tension aux bornes d'un composant, en continu. */
function volt(c: Ctx, id: string): number {
  return voltOn(c.sheet, c, id);
}
function voltOn(sheet: Ctx["sheet"], c: Ctx, id: string): number {
  const p = sheet.parts.find((x) => x.id === id)!;
  // Un voltmètre virtuel : on relit la tension par différence de nœuds.
  const probe = { ...sheet, parts: [...sheet.parts, { id: "__v", kind: "voltmetre" as const, a: p.a, b: p.b }] };
  return simulateWith(probe, c.v).volts.__v ?? 0;
}

/** Gains d'un filtre, mesurés à l'oscilloscope pour plusieurs fréquences. */
function gainChecks(c: Ctx, pts: [number, number, "min" | "max"][], kind: string): Check[] {
  const out: Check[] = [needScope(c, 1, kind, kind === "condensateur" ? "aux bornes du condensateur" : "sur la sortie")];
  for (const [f, lim, dir] of pts) {
    const sc = scope(c, 1, { wave: { freq: f }, tEnd: 8 / f, dt: 1 / f / 100 });
    const g = sc ? measureSignal(sc.t, sc.v).pp / 2 : 0;
    const ok = dir === "min" ? g >= lim : g <= lim;
    out.push(chk(ok, `À ${formatHz(f)}, il passe ${Math.round(g * 100)} %.`, `À ${formatHz(f)}, il passe ${Math.round(g * 100)} % (${dir === "min" ? "au moins" : "au plus"} ${Math.round(lim * 100)} % demandés). Déplace fc = 1 / (2π R C).`));
  }
  return out;
}

const simulateWith = (sheet: Ctx["sheet"], v: Variant) => simulate(sheet, v.volts, { nominal: v.nominal });
