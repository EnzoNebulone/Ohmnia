/**
 * Les missions de conception des chapitres 5 à 14 : charges, piles, puissance,
 * signaux et oscilloscope, condensateurs, bobines et transformateur, diodes, filtres, radio AM.
 * La plupart se simulent dans le temps ; leurs contrôles propres sont dans `extra`.
 */
import type { Check, ConceptionMission, Ctx, Variant } from "./conceptions";
import { formatFarads, formatHenries, formatHz, measureSignal, simulate } from "./schema";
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
    id: "gbf-efficace", title: "Signal de test", client: "Atelier de réparation audio", difficulty: "facile", chapitre: 3,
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
    id: "horloge-carre", title: "Horloge pour un compteur", client: "Club de robotique", difficulty: "moyen", chapitre: 3,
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
    id: "oscillo-deux-voies", title: "Atténuateur à vérifier", client: "Studio de répétition", difficulty: "moyen", chapitre: 3,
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
    id: "rc-tau", title: "Démarrage en douceur", client: "Atelier de modélisme ferroviaire", difficulty: "moyen", chapitre: 4,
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
    id: "minuterie", title: "Minuterie de veilleuse", client: "Chambre d'enfant", difficulty: "difficile", chapitre: 4,
    brief: (v) => `On appuie sur le bouton, puis on le relâche : la LED rouge doit rester allumée encore ${fs(v.p!.min)} à ${fs(v.p!.max)}, puis s'éteindre d'elle-même. Un condensateur fait réservoir.`,
    specs: (v) => [`Après le relâchement, la LED reste allumée entre ${fs(v.p!.min)} et ${fs(v.p!.max)}.`, "Bouton appuyé : la LED à 20 mA au plus.", "Le condensateur se charge par le bouton et se vide dans la LED et sa résistance."],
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
    id: "roue-libre", title: "Protéger le contact du relais", client: "Portail automatique", difficulty: "moyen", chapitre: 5,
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
    id: "transfo-lampe", title: "Éclairage de jardin basse tension", client: "Jardin de M. Leroy", difficulty: "facile", chapitre: 5,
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
    id: "passe-bas", title: "Couper le sifflement", client: "Radio associative", difficulty: "moyen", chapitre: 7,
    brief: (v) => `Un sifflement à ${formatHz(v.p!.f2)} pollue la voix (autour de ${formatHz(v.p!.f1)}). Un filtre RC passe-bas doit laisser la voix et couper le sifflement.`,
    specs: (v) => [`À ${formatHz(v.p!.f1)} : au moins 80 % du signal passe.`, `À ${formatHz(v.p!.f2)} : au plus 25 % passe.`, "fc = 1 / (2π R C), entre les deux. Voie 1 de l'oscilloscope sur le condensateur (la sortie)."],
    palette: { secteur: (v) => ({ label: "Source audio", wave: { shape: "sine", peak: 1, freq: v.p!.f1 } }), condensateur: 1, oscillo: 1, resistances: 1 }, need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
    time: (v) => ({ tEnd: 8 / v.p!.f1, dt: 1 / v.p!.f1 / 100 }),
    variants: [{ volts: 0, min: 0, max: 0, p: { f1: 300, f2: 10000 } }, { volts: 0, min: 0, max: 0, p: { f1: 50, f2: 2000 } }, { volts: 0, min: 0, max: 0, p: { f1: 1000, f2: 20000 } }],
    extra: (c) => gainChecks(c, [[c.v.p!.f1, 0.8, "min"], [c.v.p!.f2, 0.25, "max"]], "condensateur"),
    xpPerStar: XP.moyen,
  },
  {
    id: "passe-haut", title: "Bloquer le continu", client: "Table de mixage", difficulty: "moyen", chapitre: 7,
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
  // ——— Section 1.9 : interrupteurs et voyants de la radio ———
  {
    id: "voyant-radio", title: "Le voyant de la radio", client: "Ta radio AM", difficulty: "facile", chapitre: 9,
    brief: (v) => `La façade de ta radio reçoit un interrupteur marche/arrêt et un voyant rouge, sur la pile de ${v.volts} V. Le livre conseille 2 à 10 mA pour un voyant : vise ${v.min} à ${v.max} mA, pour ménager la pile.`,
    specs: (v) => ["Interrupteur fermé : la LED rouge s'allume.", "Interrupteur ouvert : elle s'éteint.", `Courant de la LED entre ${v.min} et ${v.max} mA.`],
    palette: { led: ["rouge"], inter: 1, resistances: 2 }, need: { "led:rouge": 1, inter: 1 }, range: true,
    logics: [(s) => ({ "led:rouge": s[0] })],
    hint: "Pile, interrupteur, résistance et LED en série. R = (U − Uf) / I.",
    variants: [{ volts: 9, min: 5, max: 10 }, { volts: 12, min: 5, max: 10 }, { volts: 5, min: 4, max: 8 }],
    xpPerStar: XP.facile,
  },
  {
    id: "alarme-portiere", title: "L'alarme de portière", client: "Exemple du livre, voiture du club", difficulty: "moyen", chapitre: 9,
    brief: (v) => `Une alarme (LED rouge, sur ${v.volts} V) doit s'allumer si le conducteur est assis ET qu'une portière est ouverte. Trois interrupteurs : le siège, la porte gauche, la porte droite.`,
    specs: (v) => ["Siège fermé et au moins une porte fermée (ouverte côté voiture) : l'alarme s'allume.", "Siège ouvert : jamais d'alarme, quelles que soient les portes.", `Courant de la LED entre ${v.min} et ${v.max} mA.`],
    palette: { led: ["rouge"], inter: 3, resistances: 2 }, need: { "led:rouge": 1, inter: 3 }, range: true,
    logics: [0, 1, 2].map((k) => (s: boolean[]) => ({ "led:rouge": s[k] && s.some((x, j) => j !== k && x) })),
    hint: "Série = ET, parallèle = OU : le siège en série avec les deux portes mises en parallèle.",
    variants: [{ volts: 12, min: 8, max: 15 }, { volts: 9, min: 8, max: 15 }],
    xpPerStar: XP.moyen,
  },
  // ——— Certification du niveau 1 : la radio complète ———
  {
    id: "radio-complete", title: "Assemble ta radio AM", client: "Certification · Fondements", difficulty: "difficile", chapitre: 10,
    brief: (v) => `L'épreuve finale du niveau 1. L'antenne capte deux stations à la fois : Radio Labo (porteuse ${formatHz(RADIO.labo.freq)}, un son à ${RADIO.labo.am!.freq} Hz) et Radio Lingua (porteuse ${formatHz(RADIO.lingua.freq)}, un son à ${RADIO.lingua.am!.freq} Hz). Les fréquences sont ramenées à l'échelle du simulateur, mais tout fonctionne comme sur la vraie bande AM. Assemble les modules de ta radio pour écouter ${v.p!.cible === 1 ? "Radio Labo" : "Radio Lingua"} : une résistance d'antenne, le circuit d'accord LC, la diode, le filtre R1·C2, et le voyant de marche sur la pile.`,
    specs: (v) => [
      `Accord : LC parallèle vers la masse, résonance sur ${formatHz(v.p!.cible === 1 ? RADIO.labo.freq : RADIO.lingua.freq)} (une résistance en série depuis l'antenne).`,
      "Détecteur : diode, puis R1 et C2 en parallèle ; 1 période de porteuse ≪ R1·C2 ≪ 1 période du son.",
      `Voie 1 de l'oscilloscope sur la sortie : on entend ${v.p!.cible === 1 ? "Radio Labo" : "Radio Lingua"} au moins 4 fois plus fort que l'autre station, sans reste de porteuse.`,
      `Voyant : la LED rouge s'allume avec l'interrupteur, entre ${v.min} et ${v.max} mA.`,
    ],
    palette: { secteur: () => ({ label: "Antenne", wave: { ...RADIO.labo, others: [RADIO.lingua] } }), bobine: 1, condensateur: 2, diode: 1, oscillo: 1, resistances: 3, led: ["rouge"], inter: 1 },
    need: { pile: 1, gbf: 1, bobine: 1, condensateur: 2, diode: 1, oscillo: 1, "led:rouge": 1, inter: 1 }, minR: 3, range: true,
    logics: [(s) => ({ "led:rouge": s[0] })],
    time: () => ({ tEnd: 0.016, dt: 1e-6 }),
    variants: [{ volts: 9, min: 2, max: 10, p: { cible: 1 } }, { volts: 9, min: 2, max: 10, p: { cible: 2 } }],
    extra: (c) => {
      const cible = c.v.p!.cible === 1 ? RADIO.labo : RADIO.lingua, autre = c.v.p!.cible === 1 ? RADIO.lingua : RADIO.labo;
      const sim = c.time();
      const s = sim.scopes[0];
      if (!s) return [needScope(c, 1, "condensateur", "sur la sortie du détecteur")];
      const amp = (f: number) => {
        let re = 0, im = 0, n = 0;
        for (let k = 0; k < sim.t.length; k++) {
          const t = sim.t[k];
          if (t < 0.004) continue;
          re += s.v[k] * Math.cos(2 * Math.PI * f * t); im += s.v[k] * Math.sin(2 * Math.PI * f * t); n++;
        }
        return n ? (2 * Math.hypot(re, im)) / n : 0;
      };
      const son = amp(cible.am!.freq), parasite = amp(autre.am!.freq), porteuse = Math.max(amp(cible.freq), amp(autre.freq));
      const f2 = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`;
      return [
        chk(son >= 0.15, `On entend la station visée (${f2(son)} de son).`, `Le son de la station visée est trop faible (${f2(son)}). Vérifie l'accord LC et le sens de la diode.`),
        chk(son >= 4 * parasite, `L'autre station est bien rejetée (${f2(parasite)}).`, `L'autre station passe aussi (${f2(parasite)} contre ${f2(son)}) : l'accord n'est pas sur la bonne fréquence, ou la résistance d'antenne est trop faible pour un pic fin.`),
        chk(porteuse <= 0.3 * Math.max(son, 0.05), "La porteuse est lissée.", `Il reste de la porteuse (${f2(porteuse)}) : allonge R1·C2.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Chapitres 13 et 14 : circuit accordé, radio AM ———
  {
    id: "circuit-accorde", title: "Accorder la radio", client: "Club de radioamateurs", difficulty: "difficile", chapitre: 8,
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
    id: "detecteur-am", title: "Écouter la station", client: "Récepteur à galène du musée", difficulty: "difficile", chapitre: 8,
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
