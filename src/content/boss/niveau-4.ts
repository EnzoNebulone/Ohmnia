/**
 * Les boss du niveau 4 · le studio de la radio (anciens chapitres 4.1 à 4.9, rangés dans leur section).
 * Questions, schémas et montages inédits.
 */
import type { Ctx } from "@/engine/conceptions";
import { aopPins } from "@/engine/schema";
import { fetHoles, midHole, opPins, type Part } from "@/engine/breadboard";
import type { MontageCtx } from "../niveau-1/montages";
import type { BossContent } from "./types";
import { XP, alive, chk, fV, fmA, fr, groundOf, litLeds, mA, mc, measured, near, nets, noDead, pointVolt, tail, withLoad } from "./kit";

const fHz = (f: number) => (f >= 1000 ? `${fr(f / 1000, 2)} kHz` : `${fr(f, 0)} Hz`);
type TimeSim = ReturnType<Ctx["time"]>;
const scopeV = (sim: TimeSim) => (sim.scopes.find((s) => s.ch === 1) ?? sim.scopes[0])?.v ?? null;
/** Le signal du générateur, entre ses deux bornes. */
function inputOf(c: Ctx, sim: TimeSim): number[] {
  const g = c.of("gbf")[0];
  const z = sim.t.map(() => 0);
  const a = sim.trace.v[c.node(g.a)] ?? z, b = sim.trace.v[c.node(g.b)] ?? z;
  return a.map((x, k) => x - b[k]);
}
/** Amplitude et phase d'un signal à la fréquence f (projection sur sin et cos). */
function phasor(t: number[], y: number[], f: number) {
  let s = 0, co = 0;
  for (let k = 0; k < t.length; k++) { s += y[k] * Math.sin(2 * Math.PI * f * t[k]); co += y[k] * Math.cos(2 * Math.PI * f * t[k]); }
  return { amp: (2 * Math.hypot(s, co)) / Math.max(1, t.length), ph: Math.atan2(co, s) };
}
/** Gain et retard de phase (en degrés) de la sortie sur l'entrée, à la fréquence f. */
function response(c: Ctx, f: number) {
  const sim = c.time({ wave: { freq: f }, tEnd: 10 / f, dt: 1 / f / 200 });
  const y = scopeV(sim);
  if (!y) return { gain: 0, lag: 0 };
  const n = Math.floor(sim.t.length / 2), keep = (xs: number[]) => xs.slice(n);
  const t = keep(sim.t), i = phasor(t, keep(inputOf(c, sim)), f), o = phasor(t, keep(y), f);
  let lag = ((i.ph - o.ph) * 180) / Math.PI;
  while (lag < 0) lag += 360;
  while (lag >= 360) lag -= 360;
  return { gain: i.amp > 0 ? o.amp / i.amp : 0, lag };
}
/** Pente et écart à une droite y = k x. */
function fit(x: number[], y: number[]) {
  let sxy = 0, sxx = 0;
  for (let i = 0; i < x.length; i++) { sxy += x[i] * y[i]; sxx += x[i] * x[i]; }
  const k = sxx > 0 ? sxy / sxx : 0;
  let se = 0, sy = 0;
  for (let i = 0; i < x.length; i++) { se += (y[i] - k * x[i]) ** 2; sy += (k * x[i]) ** 2; }
  return { k, err: sy > 0 ? Math.sqrt(se / sy) : 1 };
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const ac = (xs: number[]) => { const m = mean(xs); return xs.map((x) => x - m); };
const noScope = (where: string) => chk(false, "", `Branche l'oscilloscope ${where} : pointe sur le point à mesurer, pince à la masse.`);

// ——— Établi ———
const ops = (c: MontageCtx) => alive(c, "opamp");
const amp = (c: MontageCtx) => { const u = ops(c)[0]; return u ? { u, q: opPins(u) } : null; };
const powered = (c: MontageCtx, a: ReturnType<typeof amp>) => { const n = nets(c.board); return !!a && n(a.q.vp) === n("T+") && n(a.q.vn) === n("T-"); };
const resBetween = (c: MontageCtx, x: string, y: string, lo = 0, hi = Infinity) => {
  const n = nets(c.board);
  return alive(c, "resistor").filter((r) => (r.ohms ?? 0) >= lo && (r.ohms ?? 0) <= hi && ((n(r.a) === n(x) && n(r.b) === n(y)) || (n(r.a) === n(y) && n(r.b) === n(x))));
};
const vTo0 = (c: MontageCtx, node: string) => { const n = nets(c.board); return c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === n(node) && n(m.black) === n("T-")).map((m) => m.value); };
const anyIn = (c: MontageCtx, node: string, lo: number, hi: number) => vTo0(c, node).some((v) => v >= lo && v <= hi);
const sgd = (p: Part) => fetHoles(p);
const TRAY = (resistors: number[], extra: Partial<{ leds: ("rouge" | "vert" | "jaune")[]; caps: number[]; diodes: boolean; transistors: ("npn" | "nmos")[]; opamps: ("lm358" | "ua741" | "mcp6002")[] }> = {}) => ({ resistors, leds: [], opamps: ["lm358"] as ("lm358" | "ua741" | "mcp6002")[], ...extra });

export const BOSS_4: BossContent[] = [
  // ——— 4.1 Introduction ———
  {
    level: 4, chapter: 1, name: "Le Juge", pitch: "Il n'a pas de contre-réaction et ne connaît que deux réponses : trop haut, trop bas. À toi de lui donner une fenêtre.",
    quiz: [
      { question: "Un AOP sans contre-réaction, gain 200 000, reçoit 1 mV entre ses entrées. Sa sortie :", options: ["Sature contre un rail", "Vaut 200 mV", "Vaut 1 mV", "Oscille toujours"], answer: 0, explain: "200 000 × 1 mV = 200 V : impossible, la sortie colle au rail." },
      { question: "La règle « les entrées sont au même potentiel » n'est vraie que :", options: ["Avec une contre-réaction négative active", "Toujours", "Sans alimentation", "En comparateur"], answer: 0, explain: "C'est la boucle qui force l'égalité ; un comparateur a des entrées très différentes." },
      { question: "La règle « aucun courant n'entre dans les entrées » est :", options: ["Vraie pour toujours, à quelques nA ou pA près", "Fausse pour un TL071", "Vraie seulement en continu", "Vraie seulement en comparateur"], answer: 0, explain: "Les entrées ne prennent que leurs courants de polarisation : nA pour un bipolaire, pA pour un JFET." },
      { question: "Un comparateur à fenêtre signale une alarme quand l'entrée est :", options: ["Hors de l'intervalle entre deux seuils", "Au-dessus d'un seul seuil", "Nulle", "Alternative"], answer: 0, explain: "Deux comparateurs : l'un pour le seuil haut, l'autre pour le seuil bas, sorties combinées." },
      { question: "Pour combiner deux sorties d'AOP en « OU » sans les court-circuiter, on utilise :", options: ["Deux diodes vers une résistance de rappel", "Un fil entre les deux sorties", "Un condensateur", "Une seule résistance en série"], answer: 0, explain: "Chaque sortie haute fait conduire sa diode ; les diodes empêchent une sortie de forcer l'autre." },
      { question: "Avec des diodes OU et une rappel vers la masse, une sortie d'AOP à −11 V donne sur le nœud commun :", options: ["0 V (la diode bloque)", "−11 V", "−10,4 V", "+11 V"], answer: 0, explain: "La diode est en inverse : le nœud reste tiré à la masse par la résistance." },
      { question: "Trois résistances égales en série sur 9 V fournissent des seuils de :", options: ["3 V et 6 V", "4,5 V seulement", "1 V et 8 V", "2 V et 7 V"], answer: 0, explain: "Chaque résistance prend 3 V." },
      { question: "Le gain en boucle ouverte d'un AOP courant à basse fréquence est de l'ordre de :", options: ["10⁵ à 10⁶", "10", "1 000", "1"], answer: 0, explain: "Énorme, mais mal défini et dépendant de la fréquence : on ne s'en sert qu'en boucle fermée." },
      { question: "Un AOP utilisé en comparateur est souvent :", options: ["Lent à sortir de saturation", "Plus rapide qu'un vrai comparateur", "Incapable de saturer", "Destructif"], answer: 0, explain: "Il n'est pas prévu pour saturer : la récupération peut prendre des µs. Un vrai comparateur est fait pour ça." },
      { question: "Un triangle de 0 à 10 V attaque une fenêtre de 3 à 6 V. Fraction du temps hors fenêtre ?", options: ["70 %", "30 %", "50 %", "60 %"], answer: 0, explain: "La fenêtre couvre 3 V sur 10 : le triangle y passe 30 % du temps, et 70 % hors." },
      { question: "La « tension de mode commun » d'un AOP, c'est :", options: ["La moyenne des deux entrées", "Leur différence", "La sortie", "Le rail +"], answer: 0, explain: "Chaque AOP a une plage de mode commun admissible, souvent loin des rails." },
    ],
    mission: {
      id: "boss-4-1-m", level: 4, title: "Le voyant « hors fenêtre »", client: "Le Juge", difficulty: "difficile", chapitre: 1,
      radio: "Le Juge veut un voyant qui s'allume quand le niveau sort de la bonne plage, trop faible ou trop fort. Deux comparateurs, deux seuils, une sortie commune.",
      points: () => [
        "Fabrique les deux seuils par une chaîne de trois résistances sur la pile.",
        "Fais surveiller le seuil haut par un comparateur, le seuil bas par l'autre.",
        "Réunis les deux sorties par deux diodes, avec une résistance de rappel vers la masse.",
        "Vérifie à l'oscilloscope : sortie haute hors de la fenêtre, à 0 V dedans.",
      ],
      lecons: ["4.1E", "4.1H"],
      brief: (v) => `Le niveau balaie de 0 à 10 V. Deux AOP en comparateurs, deux diodes en OU : la sortie monte dès que le niveau sort de la fenêtre ${fV(v.p!.lo, 1)} à ${fV(v.p!.hi, 1)}, et retombe à 0 V dedans. Les seuils viennent de la pile de ${v.volts} V.`,
      specs: (v) => [`Sortie haute hors de la fenêtre ${fV(v.p!.lo, 1)}–${fV(v.p!.hi, 1)} : ${fr((1 - (v.p!.hi - v.p!.lo) / 10) * 100, 0)} % du temps, à 4 points près.`, "Sortie à 0 V dans la fenêtre (diodes et résistance de rappel).", "Oscilloscope sur la sortie commune."],
      palette: { secteur: () => ({ label: "Niveau, triangle 0–10 V, 100 Hz", wave: { shape: "triangle", peak: 5, offset: 5, freq: 100 } }), piles: 1, aop: 2, diode: 2, resistances: 5, oscillo: 1 },
      need: { gbf: 1, pile: 1, aop: 2, diode: 2, oscillo: 1 }, minR: 3, logics: [() => ({})],
      time: () => ({ tEnd: 0.03, dt: 2e-5, dcStart: true }),
      variants: [{ volts: 9, min: 0, max: 0, p: { lo: 3, hi: 6 } }, { volts: 9, min: 0, max: 0, p: { lo: 2, hi: 7 } }, { volts: 9, min: 0, max: 0, p: { lo: 4, hi: 5 } }],
      extra: (c) => {
        const sim = c.time();
        const y = scopeV(sim);
        if (!y) return [noScope("sur la sortie commune")];
        const ys = tail(y, 0.66);
        const duty = ys.filter((x) => x > 2).length / ys.length, want = 1 - (c.v.p!.hi - c.v.p!.lo) / 10;
        const low = Math.min(...ys);
        return [
          chk(Math.abs(duty - want) <= 0.04, `Alarme ${fr(duty * 100, 0)} % du temps.`, `Alarme ${fr(duty * 100, 0)} % du temps, pour ${fr(want * 100, 0)} %. Vérifie les seuils (voltmètre) et le sens des comparateurs.`),
          chk(low > -0.5, "La sortie ne descend jamais sous 0 V.", `La sortie descend à ${fV(low)} : il manque les diodes (ou elles sont à l'envers).`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-1-e", level: 4, difficulty: "difficile", chapitre: 1,
      title: "La LED dans la fenêtre", client: "Le Juge",
      radio: "Le Juge retourne la question sur la plaque : cette fois, la LED ne doit s'allumer que si le niveau est dans la fenêtre.",
      points: [
        "Câble la chaîne de trois 10 kΩ : elle donne 3 V et 6 V.",
        "Amène l'entrée sur les entrées + des deux AOP, les seuils sur les entrées −.",
        "Branche la LED et sa résistance entre les deux sorties.",
        "Mesure les deux seuils, puis l'entrée.",
      ],
      lecons: ["4.1H"],
      brief: "LM358 : les deux AOP en comparateurs. Trois 10 kΩ en série donnent 3 V et 6 V. Une entrée (pont de deux 10 kΩ, 4,5 V) va sur l'entrée + de A (− de A à 3 V) et sur l'entrée + de B (− de B à 6 V). La LED rouge, avec sa résistance côté sortie A, va de la sortie A à la sortie B : elle ne s'allume que dans la fenêtre. Mesure les deux seuils et l'entrée.",
      tips: [],
      start: [],
      tray: TRAY([1000, 10000], { leds: ["rouge"] }),
      checks: (c) => {
        const a = amp(c), n = nets(c.board);
        const q = a?.q;
        const led = alive(c, "led")[0];
        const between = !!q && !!q.b && !!led && n(led.b) === n(q.b.out) && resBetween(c, q.out, led.a).length > 0;
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("Seuil bas (− de A) mesuré entre 2,8 et 3,2 V", !!q && anyIn(c, q.inm, 2.8, 3.2)),
          mc("Seuil haut (− de B) mesuré entre 5,8 et 6,2 V", !!q?.b && anyIn(c, q.b.inm, 5.8, 6.2)),
          mc("Entrée + de A et + de B reliées, mesurées entre 3,5 et 5,5 V", !!q?.b && n(q.inp) === n(q.b.inp) && anyIn(c, q.inp, 3.5, 5.5)),
          mc("LED entre les deux sorties, allumée", between && litLeds(c).includes(led)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— 4.2 Amplificateurs de base ———
  {
    level: 4, chapter: 2, name: "Le Multiplicateur", pitch: "Un gain de cent avec une entrée de cent kilohms, et aucune résistance au-dessus de cent kilohms. Il a l'air impossible. Il ne l'est pas.",
    quiz: [
      { question: "Inverseur : R1 = 10 kΩ, Rf = 47 kΩ. Gain ?", options: ["−4,7", "+4,7", "+5,7", "−5,7"], answer: 0, explain: "G = −Rf / R1." },
      { question: "Non-inverseur : R1 = 10 kΩ vers la masse, Rf = 47 kΩ. Gain ?", options: ["+5,7", "+4,7", "−4,7", "+1"], answer: 0, explain: "G = 1 + Rf / R1." },
      { question: "L'impédance d'entrée d'un inverseur vaut :", options: ["R1", "Rf", "L'infini", "R1 × gain"], answer: 0, explain: "L'entrée − est une masse virtuelle : la source voit R1 seule." },
      { question: "Pour un inverseur de gain −100 avec R1 = 100 kΩ, il faudrait Rf = :", options: ["10 MΩ", "1 MΩ", "100 kΩ", "1 kΩ"], answer: 0, explain: "Une résistance énorme : bruit, fuites et capacités parasites. D'où le réseau en T." },
      { question: "Dans un réseau en T (Ra, Rb en série, Rc du milieu vers la masse), le gain vaut :", options: ["−(Ra + Rb + Ra·Rb / Rc) / R1", "−(Ra + Rb) / R1", "−Rc / R1", "−Ra·Rb / R1"], answer: 0, explain: "Rc divise la tension renvoyée : le réseau se comporte comme une résistance bien plus grande." },
      { question: "Ra = Rb = 100 kΩ, Rc = 1 kΩ, R1 = 100 kΩ. Gain du réseau en T ?", options: ["≈ −102", "−2", "−10", "−1 000"], answer: 0, explain: "(100 + 100 + 10 000) kΩ / 100 kΩ = 102." },
      { question: "Le prix du réseau en T :", options: ["Plus de bruit, et une tension de décalage plus amplifiée", "Moins de gain", "Une entrée plus faible", "Rien"], answer: 0, explain: "Le gain de bruit monte avec le rapport Ra/Rc : la tension de décalage est amplifiée davantage." },
      { question: "Le suiveur a un gain de 1 ; à quoi sert-il ?", options: ["Transformer une source fragile en source puissante", "Amplifier", "Inverser", "Filtrer"], answer: 0, explain: "Entrée quasi infinie, sortie quasi nulle : il isole la source de la charge." },
      { question: "La contre-réaction divise l'impédance de sortie d'un AOP par :", options: ["1 + A·B (le gain de boucle)", "Le gain", "2", "Rien"], answer: 0, explain: "75 Ω en boucle ouverte deviennent des milliohms dans un suiveur." },
      { question: "Un inverseur de gain −10 attaqué par une source de 1 kΩ, avec R1 = 10 kΩ. Gain réel ?", options: ["≈ −9,1", "−10", "−11", "−1"], answer: 0, explain: "La source s'ajoute à R1 : −100 k / 11 k ≈ −9,1." },
      { question: "La sortie d'un non-inverseur de gain 3, entrée 5 V, alimentation ±12 V :", options: ["Sature vers +10,5 V", "15 V", "5 V", "−15 V"], answer: 0, explain: "15 V dépasse la sortie possible (rail moins la marge)." },
    ],
    mission: {
      id: "boss-4-2-m", level: 4, title: "Le gain en T", client: "Le Multiplicateur", difficulty: "difficile", chapitre: 2,
      radio: "Le Multiplicateur veut un inverseur de gain 100 qui ne prenne presque rien à la source, sans aucune résistance géante. Le retour doit passer par un pont qui l'affaiblit.",
      points: () => [
        "Place R1 de 100 kΩ : c'est ce que voit la source.",
        "Remplace Rf par trois résistances en T : deux en série, une du point milieu vers la masse.",
        "Calcule la tension qu'il faut au point milieu pour le gain demandé.",
        "Vérifie le gain à l'oscilloscope.",
      ],
      lecons: ["4.2D", "4.2E"],
      brief: (v) => `Un inverseur de gain −${v.p!.gain}, dont l'entrée présente 100 kΩ. Aucune résistance ne doit dépasser 100 kΩ : la contre-réaction passe par un réseau en T. Signal de ${fr(v.p!.vin * 1000, 0)} mV crête.`,
      specs: (v) => [`Gain mesuré : −${v.p!.gain} à 5 % près.`, "Résistance d'entrée : 100 kΩ.", "Aucune résistance au-dessus de 100 kΩ.", "Oscilloscope sur la sortie."],
      palette: { secteur: (v) => ({ label: `Signal ${fr(v.p!.vin * 1000, 0)} mV crête, 1 kHz`, wave: { shape: "sine", peak: v.p!.vin, freq: 1000 } }), aop: 1, resistances: 4, oscillo: 1 },
      need: { gbf: 1, aop: 1, oscillo: 1 }, minR: 4, logics: [() => ({})],
      time: () => ({ tEnd: 0.004, dt: 1e-5, dcStart: true }),
      variants: [{ volts: 0, min: 0, max: 0, p: { gain: 100, vin: 0.02 } }, { volts: 0, min: 0, max: 0, p: { gain: 50, vin: 0.04 } }, { volts: 0, min: 0, max: 0, p: { gain: 150, vin: 0.015 } }],
      extra: (c) => {
        const big = c.of("resistance").filter((r) => (r.ohms ?? 1000) > 100000);
        const u = c.of("aop")[0];
        const g = c.of("gbf")[0];
        const inm = c.node(aopPins(u).inm);
        const rin = c.of("resistance").find((r) => [c.node(r.a), c.node(r.b)].includes(inm) && [c.node(r.a), c.node(r.b)].includes(c.node(g.a)));
        const sim = c.time();
        const y = scopeV(sim);
        if (!y) return [noScope("sur la sortie")];
        const f = fit(tail(inputOf(c, sim), 0.5), tail(y, 0.5));
        return [
          chk(!big.length, "Aucune résistance au-dessus de 100 kΩ.", "Une résistance dépasse 100 kΩ : utilise un réseau en T."),
          chk(!!rin && (rin.ohms ?? 1000) === 100000, "Entrée : 100 kΩ.", "La résistance d'entrée (du générateur à l'entrée −) doit valoir 100 kΩ."),
          chk(near(-f.k, c.v.p!.gain, 0.05), `Gain mesuré : ${fr(f.k, 1)}.`, `Gain mesuré : ${fr(f.k, 1)}, pour −${c.v.p!.gain}. G = −(Ra + Rb + Ra·Rb/Rc) / Rin.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-2-e", level: 4, difficulty: "difficile", chapitre: 2,
      title: "La sortie qui ne fléchit pas", client: "Le Multiplicateur",
      radio: "Le Multiplicateur charge ta sortie et regarde si elle plie. Une boucle bien fermée la tient.",
      points: [
        "Câble le non-inverseur de gain 2.",
        "Donne environ 2,1 V à l'entrée + par le pont.",
        "Mesure la sortie à vide.",
        "Ajoute la charge de 470 Ω, et mesure de nouveau.",
      ],
      lecons: ["4.2B", "4.2F"],
      brief: "LM358, non-inverseur de gain 2 (Rf = Rg = 10 kΩ). L'entrée + reçoit ≈ 2,1 V d'un pont 33 kΩ / 10 kΩ. Mesure la sortie, puis charge-la avec 470 Ω vers le rail − et mesure encore : la contre-réaction doit la tenir à 40 mV près.",
      tips: [],
      start: [],
      tray: TRAY([470, 1000, 10000, 33000]),
      checks: (c) => {
        const a = amp(c);
        const q = a?.q;
        const reads = q ? vTo0(c, q.out).filter((v) => v >= 3.9 && v <= 4.5) : [];
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("Rf de la sortie à l'entrée −, Rg de l'entrée − au rail −", !!q && resBetween(c, q.out, q.inm).length > 0 && resBetween(c, q.inm, "T-").length > 0),
          mc("Charge de 1 kΩ au plus de la sortie au rail −", !!q && resBetween(c, q.out, "T-", 0, 1000).length > 0),
          mc("Deux mesures de la sortie entre 3,9 et 4,5 V", reads.length >= 2),
          mc("Écart entre les deux mesures : moins de 40 mV", reads.length >= 2 && Math.max(...reads) - Math.min(...reads) < 0.04),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— 4.3 Montages de base ———
  {
    level: 4, chapter: 3, name: "Le Mixeur", pitch: "Une tension continue et un signal alternatif, mélangés avec des poids précis dans une seule masse virtuelle.",
    quiz: [
      { question: "Sommateur inverseur : Rf = 10 kΩ, entrées par 10 kΩ et 5 kΩ. Sortie pour 1 V sur chaque entrée ?", options: ["−3 V", "−2 V", "+3 V", "−1,5 V"], answer: 0, explain: "−(10/10 × 1 + 10/5 × 1) = −3 V." },
      { question: "Pourquoi les entrées d'un sommateur inverseur ne s'influencent-elles pas ?", options: ["Elles arrivent toutes sur une masse virtuelle", "Les résistances sont grandes", "Les diodes les isolent", "Elles s'influencent"], answer: 0, explain: "L'entrée − reste à 0 V : chaque courant ne dépend que de sa source." },
      { question: "Pourquoi ne relie-t-on pas directement deux sorties sur le même fil ?", options: ["Chacune impose sa tension : elles se battent", "Le son devient trop fort", "On peut le faire sans conséquence", "Les fils sont trop fins"], answer: 0, explain: "Deux sorties reliées se chargent l'une l'autre. On les additionne par des résistances, sur une masse virtuelle." },
      { question: "Voie musique : 0,25 V, amenée par 10 kΩ sur un sommateur dont Rf vaut 22 kΩ. Sa part dans la sortie, au signe près ?", options: ["0,55 V", "0,25 V", "0,11 V", "5,5 V"], answer: 0, explain: "0,25 × 22 / 10 = 0,55 V : chaque voie pèse Rf divisée par sa résistance." },
      { question: "Le mélange sort à l'envers d'un sommateur inverseur. Pour le remettre à l'endroit, on ajoute :", options: ["Un inverseur de gain −1, à deux résistances égales", "Un suiveur", "Un condensateur de liaison", "Une diode"], answer: 0, explain: "Deux inversions à la suite remettent le signal dans le bon sens, sans changer son niveau." },
      { question: "Ampli de différence à quatre résistances égales : 2,3 V sur une entrée, 2,1 V sur l'autre. Sortie, au signe près ?", options: ["0,2 V", "4,4 V", "2,2 V", "0 V"], answer: 0, explain: "Il ne sort que l'écart entre les deux entrées : 2,3 − 2,1 = 0,2 V." },
      { question: "Pourquoi prendre des résistances à 1 % dans un ampli de différence ?", options: ["Un écart entre elles laisse passer une partie de ce que les deux entrées ont en commun", "Elles chauffent moins", "Elles augmentent le gain", "Elles durent plus longtemps"], answer: 0, explain: "Le montage ne rejette la partie commune que si ses deux rapports de résistances sont égaux." },
      { question: "Convertisseur courant-tension : 2 µA d'une photodiode, Rf = 1 MΩ. Sortie ?", options: ["2 V (au signe près)", "2 mV", "2 µV", "0,5 V"], answer: 0, explain: "V = I × Rf : le courant entier passe dans Rf." },
      { question: "Mélange : sortie = −(2 × signal + 0,33 × 9 V). Valeur moyenne de la sortie pour un signal sinusoïdal ?", options: ["≈ −3 V", "0 V", "−9 V", "+3 V"], answer: 0, explain: "Le sinus a une moyenne nulle : il reste −0,33 × 9 ≈ −3 V." },
      { question: "Dans un sommateur, Rf = 22 kΩ et une entrée de 4,7 kΩ donnent un poids de :", options: ["≈ 4,7", "≈ 0,21", "22", "1"], answer: 0, explain: "Poids = Rf / Ri = 22 / 4,7 ≈ 4,7." },
      { question: "Un AOP « pousseur » de courant ajoute souvent :", options: ["Un transistor de sortie dans la boucle", "Une diode en série", "Un condensateur de sortie", "Une seconde alimentation"], answer: 0, explain: "La boucle corrige le VBE du transistor : précision de l'AOP, courant du transistor." },
    ],
    mission: {
      id: "boss-4-3-m", level: 4, title: "Le mélange pondéré", client: "Le Mixeur", difficulty: "difficile", chapitre: 3,
      radio: "Le Mixeur mélange un signal et une tension continue, chacun avec son poids, sur une seule masse virtuelle.",
      points: () => [
        "Amène le signal et la pile sur l'entrée −, chacun par sa résistance.",
        "Place Rf de la sortie à l'entrée −.",
        "Calcule chaque résistance d'entrée : Rf divisée par le poids voulu.",
        "Vérifie l'amplitude et la valeur moyenne à l'oscilloscope.",
      ],
      lecons: ["4.3B", "4.3C"],
      brief: (v) => `Un sommateur inverseur reçoit le signal (sinus de 1 V crête) et la pile de ${v.volts} V. La sortie doit osciller de ${fV(v.p!.amp, 1)} crête autour de ${fV(v.p!.mean, 1)}.`,
      specs: (v) => [`Amplitude de sortie : ${fV(v.p!.amp, 1)} à 5 % près.`, `Valeur moyenne : ${fV(v.p!.mean, 1)} à 5 % près.`, "Une seule masse virtuelle : Rf commune, une résistance par entrée."],
      palette: { secteur: () => ({ label: "Signal 1 V crête, 1 kHz", wave: { shape: "sine", peak: 1, freq: 1000 } }), piles: 1, aop: 1, resistances: 3, oscillo: 1 },
      need: { gbf: 1, pile: 1, aop: 1, oscillo: 1 }, minR: 3, logics: [() => ({})],
      time: () => ({ tEnd: 0.004, dt: 1e-5, dcStart: true }),
      variants: [{ volts: 9, min: 0, max: 0, p: { amp: 2.13, mean: -2.73 } }, { volts: 9, min: 0, max: 0, p: { amp: 4.68, mean: -2.91 } }, { volts: 9, min: 0, max: 0, p: { amp: 1, mean: -6 } }],
      extra: (c) => {
        const sim = c.time();
        const y = scopeV(sim);
        if (!y) return [noScope("sur la sortie")];
        const ys = tail(y, 0.5);
        const m = mean(ys), a = (Math.max(...ys) - Math.min(...ys)) / 2;
        return [
          chk(near(a, c.v.p!.amp, 0.05), `Amplitude : ${fV(a)}.`, `Amplitude : ${fV(a)}, pour ${fV(c.v.p!.amp)}. Poids du signal = Rf / R1.`),
          chk(near(m, c.v.p!.mean, 0.05), `Moyenne : ${fV(m)}.`, `Moyenne : ${fV(m)}, pour ${fV(c.v.p!.mean)}. Poids de la pile = Rf / R2 (et le signe est inversé).`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-3-e", level: 4, difficulty: "difficile", chapitre: 3,
      title: "Le courant devient tension", client: "Le Mixeur",
      radio: "Le Mixeur n'envoie qu'un courant minuscule sur ta masse virtuelle. À toi d'en faire une tension lisible.",
      points: [
        "Tiens l'entrée + à mi-tension par deux 10 kΩ.",
        "Amène le courant sur l'entrée − par la résistance de 1 MΩ.",
        "Choisis la résistance de retour : l'écart de tension voulu, divisé par le courant.",
        "Mesure l'entrée +, puis la sortie.",
      ],
      lecons: ["4.2D", "4.3B"],
      brief: "Une source ne fournit qu'environ 4,5 µA : une résistance de 1 MΩ du rail + à l'entrée − du LM358. L'entrée + est tenue à mi-tension (deux 10 kΩ). Une résistance de contre-réaction, de la sortie à l'entrée −, convertit ce courant : la sortie doit descendre entre 1,2 et 1,8 V. Mesure l'entrée + puis la sortie.",
      tips: [],
      start: [],
      tray: TRAY([10000, 470000, 680000, 1000000]),
      checks: (c) => {
        const a = amp(c);
        const q = a?.q;
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("1 MΩ du rail + à l'entrée −", !!q && resBetween(c, "T+", q.inm, 1e6, 1e6).length > 0),
          mc("Entrée + mesurée à mi-tension (4,3 à 4,7 V)", !!q && anyIn(c, q.inp, 4.3, 4.7)),
          mc("Contre-réaction de 470 kΩ à 1 MΩ", !!q && resBetween(c, q.out, q.inm, 470000, 1e6).length > 0),
          mc("Sortie mesurée entre 1,2 et 1,8 V", !!q && anyIn(c, q.out, 1.2, 1.8)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— 4.4 Limites de l'AOP ———
  {
    level: 4, chapter: 6, name: "Le Plafond", pitch: "Vingt-cinq milliampères, pas un de plus. Plus de gain, c'est un sinus écrasé. Moins, c'est un sinus timide.",
    quiz: [
      { question: "Un AOP limité à 25 mA de sortie, charge de 220 Ω : amplitude maximale avant limitation ?", options: ["5,5 V crête", "25 V", "2,2 V", "11 V"], answer: 0, explain: "V = I × R = 0,025 × 220 = 5,5 V." },
      { question: "Sur ±12 V, un TL071 (marge 1,5 V) ne dépasse pas en sortie :", options: ["≈ ±10,5 V", "±12 V", "±15 V", "±6 V"], answer: 0, explain: "Il garde environ 1,5 V de marge sous chaque rail." },
      { question: "Un sinus « écrêté par le courant » se reconnaît à :", options: ["Ses sommets aplatis, même loin des rails", "Une fréquence doublée", "Un décalage continu", "Rien de visible"], answer: 0, explain: "La sortie ne peut pas fournir plus de courant : la tension plafonne là où I × R atteint la limite." },
      { question: "La tension de décalage d'entrée est :", options: ["La tension à appliquer entre les entrées pour une sortie nulle", "La tension d'alimentation", "La sortie au repos", "Le bruit"], answer: 0, explain: "Quelques mV pour un AOP courant, quelques µV pour un AOP de précision." },
      { question: "Une tension de décalage de 2 mV dans un non-inverseur de gain 101 donne en sortie :", options: ["≈ 0,2 V", "2 mV", "20 mV", "2 V"], answer: 0, explain: "Le décalage est amplifié par le gain de bruit : 101 × 2 mV." },
      { question: "Produit gain-bande 1 MHz, gain 50 : bande passante ?", options: ["≈ 20 kHz", "1 MHz", "50 kHz", "200 kHz"], answer: 0, explain: "f = GBW / G = 1 MHz / 50." },
      { question: "Vitesse de balayage 0,5 V/µs. Fréquence maximale d'un sinus de 10 V crête sans déformation ?", options: ["≈ 8 kHz", "≈ 80 kHz", "≈ 800 Hz", "≈ 500 kHz"], answer: 0, explain: "f = SR / (6,28 × V) = 0,5·10⁶ / (6,28 × 10) ≈ 8 kHz." },
      { question: "Un sinus limité par la vitesse de balayage devient :", options: ["Un triangle", "Un carré", "Un sinus plus grand", "Un continu"], answer: 0, explain: "La sortie monte et descend à la pente maximale : des droites." },
      { question: "Le courant de polarisation d'entrée d'un TL071 est de l'ordre de :", options: ["Quelques dizaines de pA", "Quelques µA", "Quelques mA", "Zéro exactement"], answer: 0, explain: "Entrée JFET : quelques pA à température ambiante." },
      { question: "Pour amplifier 0,5 V crête sur 150 Ω sans limitation (25 mA), le gain maximal est d'environ :", options: ["7,5", "50", "3", "20"], answer: 0, explain: "3,75 V crête au plus sur 150 Ω : 3,75 / 0,5 = 7,5." },
      { question: "La charge vue par la sortie d'un non-inverseur comprend aussi :", options: ["Le réseau de contre-réaction (Rf + R1)", "Rien d'autre", "L'impédance de la source", "Le condensateur d'entrée"], answer: 0, explain: "Rf + R1 est en parallèle sur la charge : à garder grand devant elle." },
    ],
    mission: {
      id: "boss-4-4-m", level: 4, title: "Le plus fort, sans écraser", client: "Le Plafond", difficulty: "difficile", chapitre: 6,
      radio: "Le Plafond te donne un AOP qui ne fournit que 25 mA et s'arrête à 1,5 V des rails. Il veut le plus fort possible, sans une ride.",
      points: () => [
        "Calcule la crête que permet le courant : 25 mA dans le module.",
        "Compare-la à la limite de tension de la sortie.",
        "Choisis le gain qui reste sous la plus basse des deux limites.",
        "Vérifie la forme du sinus à l'oscilloscope.",
      ],
      lecons: ["4.1C", "4.6B"],
      brief: (v) => `Un non-inverseur attaque un module de ${v.load} Ω avec le signal de 0,5 V crête. La sortie de l'AOP fournit 25 mA au plus et reste 1,5 V sous les rails (±12 V). Vise une amplitude entre ${fV(v.p!.lo, 1)} et ${fV(v.p!.hi, 1)}, sans la moindre déformation.`,
      specs: (v) => [`Amplitude sur le module : ${fV(v.p!.lo, 1)} à ${fV(v.p!.hi, 1)} crête.`, "Sinus fidèle : écart à un sinus parfait sous 3 %.", "Oscilloscope sur le module."],
      palette: { secteur: () => ({ label: "Signal 0,5 V crête, 1 kHz", wave: { shape: "sine", peak: 0.5, freq: 1000 } }), aop: 1, resistances: 3, charge: true, oscillo: 1 },
      need: { gbf: 1, aop: 1, charge: 1, oscillo: 1 }, minR: 2, logics: [() => ({})],
      time: () => ({ tEnd: 0.004, dt: 1e-5, dcStart: true }),
      variants: [{ volts: 0, min: 0, max: 0, load: 220, p: { lo: 4.2, hi: 5.4 } }, { volts: 0, min: 0, max: 0, load: 470, p: { lo: 9, hi: 10.4 } }, { volts: 0, min: 0, max: 0, load: 150, p: { lo: 3, hi: 3.7 } }],
      extra: (c) => {
        const sim = c.time();
        const y = scopeV(sim);
        if (!y) return [noScope("sur le module")];
        const x = tail(inputOf(c, sim), 0.5), ys = tail(y, 0.5);
        const f = fit(x, ys);
        const a = (Math.max(...ys) - Math.min(...ys)) / 2;
        return [
          chk(a >= c.v.p!.lo && a <= c.v.p!.hi, `Amplitude : ${fV(a)}.`, `Amplitude : ${fV(a)}, pour ${fV(c.v.p!.lo, 1)} à ${fV(c.v.p!.hi, 1)}.`),
          chk(f.err < 0.03, "Sinus fidèle.", `Le sinus est déformé (${fr(f.err * 100, 0)} %) : la sortie plafonne en courant ou en tension. Baisse le gain.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-4-e", level: 4, difficulty: "difficile", chapitre: 6,
      title: "Au ras des 25 mA", client: "Le Plafond",
      radio: "Le Plafond veut voir un AOP travailler juste sous sa limite de courant, sans que sa sortie s'affaisse.",
      points: [
        "Monte le suiveur de la mi-tension.",
        "Calcule la résistance de la LED pour 18 à 22 mA, depuis 4,5 V.",
        "Câble la LED et sa résistance sur la sortie.",
        "Mesure la sortie sous charge.",
      ],
      lecons: ["4.6B"],
      brief: "Le LM358 en suiveur recopie la mi-tension (deux 10 kΩ sur l'entrée +). Sa sortie alimente directement une LED rouge par une seule résistance : 18 à 22 mA, juste sous la limite de 25 mA du LM358. Mesure la sortie : elle doit rester à mi-tension malgré la charge.",
      tips: [],
      start: [],
      tray: TRAY([100, 120, 150, 220, 10000], { leds: ["rouge"] }),
      checks: (c) => {
        const a = amp(c), n = nets(c.board);
        const q = a?.q;
        const led = litLeds(c)[0];
        const i = led ? mA(c, led.id) : 0;
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("Suiveur : sortie reliée à l'entrée −", !!q && n(q.out) === n(q.inm)),
          mc("LED rouge entre 18 et 22 mA", i >= 18 && i <= 22),
          mc("LED alimentée par la sortie, à travers une résistance", !!q && !!led && (resBetween(c, q.out, led.a).length > 0 || resBetween(c, led.b, "T-").length > 0)),
          mc("Sortie mesurée entre 4,3 et 4,7 V", !!q && anyIn(c, q.out, 4.3, 4.7)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— 4.5 Circuits de précision ———
  {
    level: 4, chapter: 8, name: "La Crête", pitch: "Une diode perd 0,6 V. Mise dans la boucle d'un AOP, elle ne perd plus rien : même 0,2 V de crête se lit au millivolt.",
    quiz: [
      { question: "Un détecteur de crête à diode simple, sur un sinus de 0,5 V crête, donne :", options: ["Presque rien : la diode ne conduit pas", "0,5 V", "1 V", "0,35 V"], answer: 0, explain: "0,5 V ne suffit pas à ouvrir franchement une diode silicium." },
      { question: "En mettant la diode dans la boucle de contre-réaction d'un AOP, sa chute de tension :", options: ["Est divisée par le gain de boucle", "Double", "Reste 0,6 V", "Devient négative"], answer: 0, explain: "L'AOP monte sa sortie de ce qu'il faut pour que la sortie après la diode suive l'entrée." },
      { question: "Dans un détecteur de crête de précision, la contre-réaction est prise :", options: ["Après la diode, sur le condensateur", "Avant la diode", "Sur l'entrée +", "Nulle part"], answer: 0, explain: "C'est la tension du condensateur que l'AOP compare à l'entrée." },
      { question: "La résistance en parallèle sur le condensateur de crête sert à :", options: ["Laisser la mesure redescendre quand la crête baisse", "Augmenter la crête", "Filtrer l'entrée", "Protéger l'AOP"], answer: 0, explain: "Sans fuite, le condensateur garderait la plus haute crête jamais vue." },
      { question: "Constante de temps 0,1 s, sinus de 1 kHz : l'ondulation relative est d'environ :", options: ["1 %", "50 %", "10 %", "0,01 %"], answer: 0, explain: "Entre deux crêtes (1 ms), le condensateur perd environ T/τ = 1 %." },
      { question: "Entre deux crêtes, la sortie de l'AOP d'un détecteur de crête :", options: ["Part en saturation négative", "Suit l'entrée", "Reste à la crête", "Reste à 0 V"], answer: 0, explain: "L'entrée est sous la tension du condensateur : la diode bloque, la boucle est ouverte." },
      { question: "Ce passage en saturation limite le détecteur à cause de :", options: ["La vitesse de balayage pour revenir à chaque crête", "Le courant d'entrée", "La diode", "Le condensateur"], answer: 0, explain: "À haute fréquence, l'AOP n'a pas le temps de remonter : la crête est sous-estimée." },
      { question: "Un redresseur double alternance de précision donne :", options: ["La valeur absolue du signal", "La moitié du signal", "Le carré du signal", "La dérivée"], answer: 0, explain: "Chaque alternance négative est retournée, sans chute de diode." },
      { question: "Source de courant de précision : AOP, transistor, résistance de mesure R. Le courant vaut :", options: ["Vréf / R", "Vréf × R", "β × Vréf", "Vréf / (R + 0,6)"], answer: 0, explain: "L'AOP force la tension de R à Vréf ; VBE disparaît dans la boucle." },
      { question: "Pour mesurer 0,2 V crête avec 1 % d'erreur, le détecteur doit avoir une erreur de :", options: ["2 mV au plus", "0,2 V", "20 mV", "0,6 V"], answer: 0, explain: "1 % de 0,2 V = 2 mV : impossible sans la diode dans la boucle." },
      { question: "Un condensateur de crête trop gros :", options: ["Se charge lentement si l'AOP limite son courant", "Améliore tout", "Supprime la diode", "Augmente l'ondulation"], answer: 0, explain: "L'AOP ne fournit que 25 mA : la première charge prend plusieurs crêtes." },
    ],
    mission: {
      id: "boss-4-5-m", level: 4, title: "Le détecteur de crête de précision", client: "La Crête", difficulty: "difficile", chapitre: 8,
      radio: "La Crête veut le sommet d'un signal trop petit pour une diode seule : la diode passe dans la boucle, et un condensateur garde la crête.",
      points: () => [
        "Amène le signal sur l'entrée +.",
        "Place la diode en sortie de l'AOP, vers le condensateur.",
        "Reprends la boucle sur le condensateur, après la diode.",
        "Ajoute la résistance de fuite, assez grande pour que la tension tienne entre deux crêtes.",
      ],
      lecons: ["4.8B", "4.8C"],
      brief: (v) => `Le signal fait ${fV(v.p!.peak, 1)} crête. Mesure cette crête à 4 % près : un AOP, une diode dans sa boucle, un condensateur qui garde la crête et une résistance de fuite.`,
      specs: (v) => [`Valeur moyenne lue : ${fV(v.p!.peak, 1)} à 4 % près.`, "Ondulation sous 5 % de la crête.", "Contre-réaction prise après la diode.", "Oscilloscope sur le condensateur."],
      palette: { secteur: (v) => ({ label: `Signal ${fV(v.p!.peak, 1)} crête, 1 kHz`, wave: { shape: "sine", peak: v.p!.peak, freq: 1000 } }), aop: 1, diode: 1, condensateur: 1, resistances: 1, oscillo: 1 },
      need: { gbf: 1, aop: 1, diode: 1, condensateur: 1, oscillo: 1 }, minR: 1, logics: [() => ({})],
      time: () => ({ tEnd: 0.02, dt: 5e-6, dcStart: true }),
      variants: [{ volts: 0, min: 0, max: 0, p: { peak: 0.5 } }, { volts: 0, min: 0, max: 0, p: { peak: 0.2 } }, { volts: 0, min: 0, max: 0, p: { peak: 1 } }],
      extra: (c) => {
        const sim = c.time();
        const y = scopeV(sim);
        if (!y) return [noScope("sur le condensateur")];
        const ys = tail(y, 0.3);
        const m = mean(ys), r = Math.max(...ys) - Math.min(...ys);
        return [
          chk(near(m, c.v.p!.peak, 0.04), `Crête lue : ${fV(m, 3)}.`, `Crête lue : ${fV(m, 3)}, pour ${fV(c.v.p!.peak, 1)}. La diode doit être dans la boucle (contre-réaction après elle).`),
          chk(r <= 0.05 * c.v.p!.peak, `Ondulation : ${fr(r * 1000, 1)} mV.`, `Ondulation : ${fr(r * 1000, 1)} mV, trop forte : augmente R × C (au moins 50 ms).`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-5-e", level: 4, difficulty: "difficile", chapitre: 8,
      title: "Le puits de courant à MOSFET", client: "La Crête",
      radio: "La Crête change de terrain : deux LED en série, et un courant que l'AOP doit tenir au milliampère, en pilotant la grille d'un MOSFET.",
      points: [
        "Câble les deux LED du rail + au drain.",
        "Place la résistance de mesure sous la source, et ramène la source sur l'entrée −.",
        "Donne la consigne à l'entrée +, et relie la sortie de l'AOP à la grille.",
        "Calcule la résistance de mesure : consigne divisée par le courant, puis mesure sa tension.",
      ],
      lecons: ["3.10B", "4.6D"],
      brief: "Une LED rouge et une LED verte en série, du rail + au drain d'un MOSFET N. Sa source va au rail − par une résistance de mesure et revient sur l'entrée − du LM358 ; la sortie de l'AOP pilote la grille ; l'entrée + reçoit ≈ 0,82 V d'un pont 10 kΩ / 1 kΩ. Courant : 8,5 à 11,5 mA. Mesure la tension de la résistance de mesure.",
      tips: [],
      start: [],
      tray: TRAY([82, 100, 1000, 10000], { leds: ["rouge", "vert"], transistors: ["nmos"] }),
      checks: (c) => {
        const a = amp(c), n = nets(c.board);
        const q = a?.q;
        const f = alive(c, "transistor").find((p) => p.fet === "nmos");
        const p = f ? sgd(f) : null;
        const lit = litLeds(c);
        const cur = lit.map((l) => mA(c, l.id));
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("Sortie sur la grille, source sur l'entrée −", !!q && !!p && n(q.out) === n(p.g) && n(q.inm) === n(p.s)),
          mc("Deux LED allumées en série", lit.length >= 2 && Math.max(...cur) - Math.min(...cur) < 0.2),
          mc("Courant entre 8,5 et 11,5 mA", lit.length >= 2 && cur[0] >= 8.5 && cur[0] <= 11.5),
          mc("Tension de mesure lue entre 0,7 et 0,95 V", !!p && anyIn(c, p.s, 0.7, 0.95)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— 4.6 Alimentation unique ———
  {
    level: 4, chapter: 5, name: "Le Pivot", pitch: "Une seule pile, et il faut un zéro au milieu. Un pont de résistances plie sous la charge. Lui, non.",
    quiz: [
      { question: "Sur une pile de 9 V, la « masse virtuelle » d'un montage audio se place à :", options: ["4,5 V", "0 V", "9 V", "−4,5 V"], answer: 0, explain: "À mi-tension, le signal peut monter et descendre d'autant." },
      { question: "Pourquoi un simple pont de deux 10 kΩ ne suffit-il pas comme masse virtuelle chargée ?", options: ["Sa tension bouge dès qu'un courant y entre ou en sort", "Il chauffe", "Il oscille", "Il suffit toujours"], answer: 0, explain: "Sa résistance de sortie est de 5 kΩ : 1 mA le décale de 5 V." },
      { question: "Un suiveur derrière le pont donne une masse virtuelle de résistance de sortie :", options: ["Quelques milliohms, dans la limite du courant de l'AOP", "5 kΩ", "10 kΩ", "Infinie"], answer: 0, explain: "La contre-réaction écrase l'impédance de sortie." },
      { question: "Une masse virtuelle à AOP doit pouvoir :", options: ["Fournir ET absorber du courant", "Seulement fournir", "Seulement absorber", "Ni l'un ni l'autre"], answer: 0, explain: "Selon les charges, le courant entre ou sort : la sortie de l'AOP doit faire les deux." },
      { question: "Le LM358 peut faire descendre sa sortie jusqu'à :", options: ["Presque le rail −", "1,5 V au-dessus du rail −", "Le milieu seulement", "−1 V"], answer: 0, explain: "Son étage de sortie descend à quelques dizaines de mV du rail −, mais monte mal vers le rail +." },
      { question: "Le LM358 ne monte pas au-dessus d'environ :", options: ["Rail + − 1,5 V", "Rail +", "Rail + + 1 V", "La moitié"], answer: 0, explain: "Sur 9 V, sa sortie plafonne vers 7,5 V." },
      { question: "Un condensateur de liaison en entrée d'un ampli sur pile sert à :", options: ["Laisser passer le signal sans changer la polarisation à mi-tension", "Augmenter le gain", "Réduire le bruit", "Rien"], answer: 0, explain: "Le continu de la source ne déplace pas le point de repos." },
      { question: "Masse virtuelle à 4,5 V, une charge de 330 Ω entre elle et la masse réelle. Courant fourni par l'AOP ?", options: ["≈ 13,6 mA", "≈ 1,4 mA", "≈ 27 mA", "0"], answer: 0, explain: "4,5 / 330 ≈ 13,6 mA, sous la limite de 25 mA." },
      { question: "Un AOP « rail à rail » en sortie :", options: ["Va à quelques dizaines de mV de chaque rail", "Dépasse les rails", "Ne sature jamais", "N'existe pas"], answer: 0, explain: "Utile sur 3,3 ou 5 V, où chaque volt compte." },
      { question: "Un condensateur de 10 µF sur le pont de polarisation sert à :", options: ["Filtrer le bruit et l'ondulation de la pile", "Augmenter la tension", "Accélérer le démarrage", "Rien"], answer: 0, explain: "La mi-tension devient calme : le bruit de l'alimentation ne passe plus dans le signal." },
      { question: "Le diviseur de rail chargé par 470 Ω côté + (pile 9 V) doit absorber :", options: ["≈ 9,6 mA", "≈ 19 mA", "≈ 4,7 mA", "0"], answer: 0, explain: "(9 − 4,5) / 470 ≈ 9,6 mA, qui rentrent dans la sortie." },
    ],
    mission: {
      id: "boss-4-6-m", level: 4, title: "La masse du signal qui tient", client: "Le Pivot", difficulty: "difficile", chapitre: 5,
      radio: "Le Pivot n'a qu'une pile et veut un zéro au milieu. Il chargera ta masse du signal, puis doublera la charge : elle ne doit pas bouger.",
      points: () => [
        "Fabrique la mi-tension par un pont de deux résistances égales.",
        "Recopie-la avec un AOP en suiveur : sa sortie est la masse du signal.",
        "Branche le module comme demandé.",
        "Vérifie la tension avec le module, puis avec le module divisé par deux.",
      ],
      lecons: ["4.5D", "4.5E"],
      brief: (v) => `Fabrique une masse du signal à mi-tension de la pile de ${v.volts} V avec un LM358. Le module de ${v.load} Ω est branché ${v.p!.side ? "entre le + et la masse du signal" : "entre la masse du signal et la masse"}. Même si on divise le module par deux, la masse du signal ne doit pas bouger de plus de 2 %.`,
      specs: (v) => [`Masse du signal : ${fV(v.volts / 2, 2)} à 2 % près.`, `Module de ${v.load} Ω ou de ${v.load! / 2} Ω : toujours à 2 % près.`, `Module ${v.p!.side ? "entre le + et la masse du signal" : "entre la masse du signal et la masse"}.`],
      palette: { aop: 1, aopModels: ["lm358"], aopSupply: "single", resistances: 2, charge: true }, need: { aop: 1, charge: 1 }, minR: 2, logics: [() => ({})],
      variants: [{ volts: 9, min: 0, max: 0, load: 470, p: { side: 1 } }, { volts: 12, min: 0, max: 0, load: 680, p: { side: 0 } }, { volts: 9, min: 0, max: 0, load: 680, p: { side: 1 } }],
      extra: (c) => {
        const u = c.of("aop")[0], rl = c.of("charge")[0], g = groundOf(c)!;
        const out = aopPins(u).out;
        const half = c.v.volts / 2;
        const v1 = pointVolt(c.sheet, c.v, out, g), v2 = pointVolt(withLoad(c.sheet, c.v.load! / 2), c.v, out, g);
        const ends = [c.node(rl.a), c.node(rl.b)];
        const other = c.v.p!.side ? c.node(c.of("pile")[0].a) : c.node(g);
        const placed = ends.includes(c.node(out)) && ends.includes(other);
        return [
          chk(placed, "Module branché où il faut.", `Le module doit aller ${c.v.p!.side ? "du + à la sortie de l'AOP" : "de la sortie de l'AOP à la masse"}.`),
          chk(near(v1, half, 0.02) && near(v2, half, 0.02), `Masse virtuelle : ${fV(v1)}, puis ${fV(v2)} avec le module divisé par deux.`, `Masse virtuelle : ${fV(v1)}, puis ${fV(v2)}, pour ${fV(half)}. Un pont seul plie : un suiveur derrière.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-6-e", level: 4, difficulty: "difficile", chapitre: 5,
      title: "Le diviseur de rail qui absorbe", client: "Le Pivot",
      radio: "Le Pivot pousse du courant dans ta masse du signal : l'AOP doit l'absorber sans broncher.",
      points: [
        "Câble le pont de deux 10 kΩ, avec un condensateur sur la mi-tension.",
        "Monte le LM358 en suiveur.",
        "Charge la sortie par 470 Ω vers le rail +.",
        "Mesure la sortie.",
      ],
      lecons: ["4.5D", "4.5E"],
      brief: "LM358 en suiveur d'un pont de deux 10 kΩ : sa sortie est la masse du signal. Charge-la avec 470 Ω vers le rail + (l'AOP doit absorber près de 10 mA). Mesure la sortie : 4,4 à 4,6 V. Un condensateur sur le pont calme la mi-tension. Lis les références du bac : l'AOP rail à rail MCP6002 ne supporte que 6 V.",
      tips: [],
      start: [],
      tray: TRAY([470, 1000, 10000], { caps: [10e-6, 100e-9], opamps: ["lm358", "mcp6002"] }),
      checks: (c) => {
        const a = amp(c), n = nets(c.board);
        const q = a?.q;
        const capOnBridge = !!q && alive(c, "capacitor").some((k) => [n(k.a), n(k.b)].includes(n(q.inp)));
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("Suiveur d'un pont à mi-tension", !!q && n(q.out) === n(q.inm) && resBetween(c, q.inp, "T+").length > 0 && resBetween(c, q.inp, "T-").length > 0),
          mc("Charge de 1 kΩ au plus de la sortie au rail +", !!q && resBetween(c, q.out, "T+", 0, 1000).length > 0),
          mc("Condensateur sur le pont", capOnBridge),
          mc("Sortie mesurée entre 4,4 et 4,6 V", !!q && anyIn(c, q.out, 4.4, 4.6)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— 4.7 Instrumentation et galerie ———
  {
    level: 4, chapter: 4, name: "L'Instrumentiste", pitch: "Vingt millivolts perchés sur quatre volts et demi. Il veut les vingt millivolts, et rien des quatre volts et demi.",
    quiz: [
      { question: "Un amplificateur d'instrumentation se distingue d'un soustracteur à un AOP par :", options: ["Des entrées à très haute impédance, égales", "Un gain fixe de 1", "Une seule entrée", "Une sortie en courant"], answer: 0, explain: "Les entrées attaquent directement des entrées + d'AOP : la source n'est pas chargée." },
      { question: "Le taux de réjection du mode commun (TRMC) mesure :", options: ["La capacité à ignorer ce qui est commun aux deux entrées", "Le gain", "Le bruit", "La vitesse"], answer: 0, explain: "Un TRMC de 80 dB divise le mode commun par 10 000 par rapport au signal différentiel." },
      { question: "Dans l'ampli d'instrumentation à deux AOP (R1 = R4, R2 = R3), le gain vaut :", options: ["1 + R4 / R3", "R4 / R3", "2 R4 / R3", "1"], answer: 0, explain: "Avec ces égalités, le mode commun s'annule et la différence est amplifiée de 1 + R4/R3." },
      { question: "Un déséquilibre de 1 % dans les résistances d'un soustracteur de gain 1, mode commun 4,5 V, donne une erreur de :", options: ["≈ 22 mV", "≈ 4,5 V", "≈ 0,45 mV", "0"], answer: 0, explain: "Environ 0,5 % × 4,5 V : bien plus que le signal d'un capteur de quelques mV." },
      { question: "Un TL071 a une entrée :", options: ["À JFET, courants de polarisation en pA", "Bipolaire, courants en µA", "CMOS rail à rail", "Différentielle en courant"], answer: 0, explain: "D'où son usage pour les sources à haute impédance." },
      { question: "Le µA741 est aujourd'hui :", options: ["Historique : lent, gourmand, à marges de sortie larges", "Le plus rapide", "Rail à rail", "Interdit"], answer: 0, explain: "Il a fait école, mais tout AOP moderne fait mieux." },
      { question: "Un boîtier LM358 contient :", options: ["Deux AOP qui partagent l'alimentation", "Un AOP et un comparateur", "Quatre AOP", "Un seul AOP"], answer: 0, explain: "Broches 1-2-3 pour A, 5-6-7 pour B, 4 et 8 pour l'alimentation." },
      { question: "Un comparateur dédié (et non un AOP) a souvent une sortie :", options: ["À collecteur ouvert, avec une résistance de rappel", "Push-pull obligatoire", "En courant", "Sans saturation"], answer: 0, explain: "Le rappel choisit le niveau logique de sortie, indépendamment de l'alimentation." },
      { question: "Ampli de puissance audio : pourquoi mettre le push-pull dans la boucle de l'AOP ?", options: ["La boucle efface la distorsion de croisement", "Pour augmenter la tension", "Pour supprimer l'AOP", "Pour réduire le gain"], answer: 0, explain: "L'AOP saute la zone morte des ±0,6 V : la sortie reste fidèle." },
      { question: "Le gain d'un INA à trois AOP se règle par :", options: ["Une seule résistance RG", "Quatre résistances à apparier", "La tension d'alimentation", "Un condensateur"], answer: 0, explain: "G = 1 + 2R/RG : une résistance externe suffit, sans toucher à l'appariement interne." },
      { question: "Le signal différentiel d'un pont de jauge vaut 10 mV sous 4,5 V de mode commun. Pour 1 V en sortie, il faut un gain de :", options: ["100", "10", "0,22", "1 000"], answer: 0, explain: "1 V / 10 mV = 100, en rejetant les 4,5 V communs." },
    ],
    mission: {
      id: "boss-4-7-m", level: 4, title: "L'instrumentation à deux AOP", client: "L'Instrumentiste", difficulty: "difficile", chapitre: 4,
      radio: "L'Instrumentiste cache vingt millivolts sur quatre volts et demi. Il veut l'écart entre les deux fils, et rien de ce qu'ils ont en commun.",
      points: () => [
        "Fais arriver chaque fil sur l'entrée + d'un AOP : la source ne fournit rien.",
        "Relie les deux AOP par leurs résistances, pour que la tension commune s'annule.",
        "Calcule les résistances pour le gain demandé.",
        "Vérifie le gain, et que la sortie reste centrée sur 0 V.",
      ],
      lecons: ["4.4C", "4.4E", "4.4F"],
      brief: (v) => `Le micro donne 20 mV crête entre ses deux fils, perchés tous les deux sur 4,5 V (pont 100 kΩ / 100 kΩ sur la pile de ${v.volts} V). Deux AOP, quatre résistances : amplifie la différence ${fr(v.p!.gain, 1)} fois, et rejette ce que les deux fils ont en commun.`,
      specs: (v) => [`Gain différentiel : ${fr(v.p!.gain, 1)} à 5 % près.`, "Sortie centrée sur 0 V : moyenne inférieure à 5 % de l'amplitude.", "Les deux fils du micro attaquent des entrées + d'AOP."],
      palette: { secteur: () => ({ label: "Capteur 20 mV crête, 1 kHz (flottant)", wave: { shape: "sine", peak: 0.02, freq: 1000 } }), piles: 1, aop: 2, resistances: 6, oscillo: 1 },
      need: { gbf: 1, pile: 1, aop: 2, oscillo: 1 }, minR: 6, logics: [() => ({})],
      time: () => ({ tEnd: 0.004, dt: 1e-5, dcStart: true }),
      variants: [{ volts: 9, min: 0, max: 0, p: { gain: 9.2 } }, { volts: 9, min: 0, max: 0, p: { gain: 5.7 } }, { volts: 12, min: 0, max: 0, p: { gain: 3.2 } }],
      extra: (c) => {
        const sim = c.time();
        const y = scopeV(sim);
        if (!y) return [noScope("sur la sortie")];
        const ys = tail(y, 0.5);
        const f = fit(ac(tail(inputOf(c, sim), 0.5)), ac(ys));
        const a = (Math.max(...ys) - Math.min(...ys)) / 2, m = mean(ys);
        const g = c.of("gbf")[0];
        const plusOnly = c.of("aop").filter((u) => [c.node(g.a), c.node(g.b)].includes(c.node(aopPins(u).inp))).length >= 2;
        return [
          chk(plusOnly, "Chaque fil du micro arrive sur une entrée +.", "Chaque fil du micro doit attaquer une entrée + : elle ne lui prend rien."),
          chk(near(Math.abs(f.k), c.v.p!.gain, 0.05), `Gain différentiel : ${fr(Math.abs(f.k), 2)}.`, `Gain différentiel : ${fr(Math.abs(f.k), 2)}, pour ${fr(c.v.p!.gain, 1)}. G = 1 + R4/R3, avec R1 = R4 et R2 = R3.`),
          chk(Math.abs(m) <= 0.05 * a, "Mode commun rejeté.", `Sortie décalée de ${fV(m)} : le mode commun passe. Apparie R1 = R4 et R2 = R3.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-7-e", level: 4, difficulty: "difficile", chapitre: 4,
      title: "Les deux AOP du boîtier", client: "L'Instrumentiste",
      radio: "L'Instrumentiste veut voir deux étages à la suite dans un seul boîtier : un tampon, puis du gain.",
      points: [
        "Câble la chaîne de trois 10 kΩ et prends-y 3 V.",
        "Monte l'AOP A en suiveur de cette tension.",
        "Monte l'AOP B en non-inverseur de gain 2, attaqué par A.",
        "Mesure les deux sorties.",
      ],
      lecons: ["4.2B", "4.2F", "4.4F"],
      brief: "Utilise les deux AOP du LM358. A est un suiveur de la tension de 3 V tirée de trois 10 kΩ en série. B est un non-inverseur de gain 2 (deux 10 kΩ), dont l'entrée + reçoit la sortie de A. Mesure les deux sorties : 2,8 à 3,2 V, puis 5,7 à 6,3 V. Lis les références du bac : le µA741 ne contient qu'un seul AOP par boîtier, et sa sortie s'arrête à 2 V de chaque rail.",
      tips: [],
      start: [],
      tray: TRAY([1000, 10000, 22000], { opamps: ["lm358", "ua741"] }),
      checks: (c) => {
        const a = amp(c), n = nets(c.board);
        const q = a?.q;
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("A en suiveur", !!q && n(q.out) === n(q.inm)),
          mc("Sortie de A sur l'entrée + de B", !!q?.b && n(q.out) === n(q.b.inp)),
          mc("B : contre-réaction de sa sortie à son entrée −", !!q?.b && resBetween(c, q.b.out, q.b.inm).length > 0 && resBetween(c, q.b.inm, "T-").length > 0),
          mc("Sortie A mesurée entre 2,8 et 3,2 V", !!q && anyIn(c, q.out, 2.8, 3.2)),
          mc("Sortie B mesurée entre 5,7 et 6,3 V", !!q?.b && anyIn(c, q.b.out, 5.7, 6.3)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— 4.8 Applications ———
  {
    level: 4, chapter: 7, name: "Le Filtreur", pitch: "Deux résistances, deux condensateurs, un suiveur. Et une pente de quarante décibels par décade qui ne pardonne rien.",
    quiz: [
      { question: "Un filtre passe-bas du 2e ordre atténue, loin au-dessus de sa coupure, de :", options: ["40 dB par décade", "20 dB par décade", "6 dB par décade", "Rien"], answer: 0, explain: "Chaque ordre ajoute 20 dB par décade (12 dB par octave pour le 2e ordre)." },
      { question: "Sallen et Key à gain 1, R1 = R2 = R : pour Q = 0,707 (Butterworth), il faut :", options: ["C1 (vers la sortie) = 2 × C2 (vers la masse)", "C1 = C2", "C2 = 2 × C1", "C1 = 0"], answer: 0, explain: "Q = ½ √(C1/C2) : C1/C2 = 2 donne Q ≈ 0,707." },
      { question: "La fréquence de coupure d'un Sallen et Key à R égales vaut :", options: ["1 / (6,28 × R × √(C1 × C2))", "1 / (6,28 × R × C1)", "1 / (R C2)", "6,28 × R × C"], answer: 0, explain: "La moyenne géométrique des deux condensateurs fixe la fréquence." },
      { question: "À sa coupure, un Butterworth du 2e ordre a un gain de :", options: ["0,707 (−3 dB)", "0,5", "1", "0,1"], answer: 0, explain: "Comme tout Butterworth : −3 dB à fc, aucune bosse avant." },
      { question: "Avec C1/C2 = 2,2 au lieu de 2, le gain à la coupure devient :", options: ["≈ 0,74 (une très légère bosse)", "≈ 0,5", "≈ 2", "0"], answer: 0, explain: "Q = ½ √2,2 ≈ 0,74 : à fc, le gain vaut Q." },
      { question: "Le gain à 10 × fc d'un passe-bas du 2e ordre est d'environ :", options: ["1 / 100", "1 / 10", "1 / 2", "1 / 1 000"], answer: 0, explain: "−40 dB : un facteur 100." },
      { question: "Deux filtres identiques à la suite, bien séparés, divisent chacun le souffle par 5. Ensemble, ils le divisent par :", options: ["25", "10", "5", "2,5"], answer: 0, explain: "Les atténuations se multiplient : 5 × 5 = 25." },
      { question: "L'alimentation stabilisée à AOP compare la sortie à :", options: ["Une référence (zener) via un pont", "La masse", "Le rail +", "Rien"], answer: 0, explain: "L'AOP pilote le ballast pour que le pont de sortie égale la référence." },
      { question: "Un filtre actif a sur le filtre RC passif l'avantage de :", options: ["Ne pas être chargé par ce qui suit, et d'avoir des pôles complexes", "Ne pas avoir besoin d'alimentation", "Couper plus haut", "Ne pas déphaser"], answer: 0, explain: "Le suiveur isole le filtre ; la réaction par C1 crée un Q impossible en RC seul." },
      { question: "Pour un Sallen et Key de 1 kHz avec C2 = 10 nF et C1 = 22 nF, R vaut environ :", options: ["≈ 11 kΩ", "≈ 1,1 kΩ", "≈ 110 kΩ", "≈ 16 kΩ"], answer: 0, explain: "R = 1 / (6,28 × 1 000 × √(22·10⁻⁹ × 10⁻⁸)) ≈ 10,7 kΩ." },
      { question: "Dans un Sallen et Key à gain 1, l'AOP est monté en :", options: ["Suiveur", "Inverseur", "Intégrateur", "Comparateur"], answer: 0, explain: "Sa sortie renvoie le signal par C1 : c'est cette réaction qui crée la résonance." },
    ],
    mission: {
      id: "boss-4-8-m", level: 4, title: "Le Sallen et Key à réponse plate", client: "Le Filtreur", difficulty: "difficile", chapitre: 7,
      radio: "Le Filtreur veut une coupure deux fois plus raide qu'avec une résistance et un condensateur, et sans bosse avant la coupure.",
      points: () => [
        "Place les deux résistances égales en série, vers l'entrée +.",
        "Place C2 de l'entrée + à la masse, et C1 du milieu des résistances vers la sortie.",
        "Monte l'AOP en suiveur.",
        "Calcule les valeurs pour la coupure, avec C1 double de C2, et vérifie aux trois fréquences.",
      ],
      lecons: ["4.7C", "4.7D"],
      brief: (v) => `Construis un passe-bas de Sallen et Key, du 2e ordre, coupure ${fHz(v.p!.f)}, à réponse plate : deux résistances égales, deux condensateurs, un AOP en suiveur. Le Filtreur balaie trois fréquences.`,
      specs: (v) => [`À ${fHz(v.p!.f / 10)} : gain d'au moins 0,95.`, `À ${fHz(v.p!.f)} : gain entre 0,6 et 0,8.`, `À ${fHz(v.p!.f * 10)} : gain de 0,03 au plus.`, "Oscilloscope sur la sortie."],
      palette: { secteur: (v) => ({ label: `Balayage 1 V crête, autour de ${fHz(v.p!.f)}`, wave: { shape: "sine", peak: 1, freq: v.p!.f } }), aop: 1, resistances: 2, condensateur: 2, oscillo: 1 },
      need: { gbf: 1, aop: 1, condensateur: 2, oscillo: 1 }, minR: 2, logics: [() => ({})],
      time: (v) => ({ tEnd: 8 / v.p!.f, dt: 1 / v.p!.f / 100, dcStart: true }),
      variants: [{ volts: 0, min: 0, max: 0, p: { f: 1000 } }, { volts: 0, min: 0, max: 0, p: { f: 500 } }, { volts: 0, min: 0, max: 0, p: { f: 2000 } }],
      extra: (c) => {
        if (!c.of("oscillo").length) return [noScope("sur la sortie")];
        const f = c.v.p!.f;
        const lo = response(c, f / 10).gain, mid = response(c, f).gain, hi = response(c, f * 10).gain;
        return [
          chk(lo >= 0.95, `À ${fHz(f / 10)} : gain ${fr(lo, 2)}.`, `À ${fHz(f / 10)} : gain ${fr(lo, 2)}, trop bas. La bande passante doit rester plate.`),
          chk(mid >= 0.6 && mid <= 0.8, `À ${fHz(f)} : gain ${fr(mid, 2)}.`, `À ${fHz(f)} : gain ${fr(mid, 2)}, pour 0,6 à 0,8. fc = 1 / (6,28 × R × √(C1 × C2)), C1 ≈ 2 × C2.`),
          chk(hi <= 0.03, `À ${fHz(f * 10)} : gain ${fr(hi, 3)}.`, `À ${fHz(f * 10)} : gain ${fr(hi, 3)}, trop haut : il faut une vraie pente du 2e ordre.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-8-e", level: 4, difficulty: "difficile", chapitre: 7,
      title: "Deux filtres à la suite", client: "Le Filtreur",
      radio: "Le Filtreur trouve qu'un seul filtre laisse encore trop de souffle. Il en veut deux à la suite, et le second ne doit pas déranger le premier.",
      points: [
        "Place le premier filtre : une résistance depuis l'entrée, un condensateur vers le rail −.",
        "Prends le second filtre sur le premier, avec une résistance dix fois plus grande.",
        "Monte le LM358 en suiveur derrière le second filtre.",
        "Regarde la sortie à l'oscilloscope : la voix reste, le souffle a presque disparu.",
      ],
      lecons: ["4.7A", "4.7C"],
      gen: { wave: { shape: "sine", peak: 0.5, freq: 1000, offset: 4.5, others: [{ shape: "sine", peak: 0.5, freq: 8000 }] }, ohms: 50, label: "Micro · voix 1 kHz + souffle 8 kHz, autour de 4,5 V", at: "j3" },
      scope: true,
      brief: "Le câble jaune amène le micro, centré sur 4,5 V : la voix (1 kHz) et un souffle aigu (8 kHz) de même amplitude. Mets deux filtres à la suite devant un LM358 en suiveur. Premier filtre : une résistance de l'ENTRÉE vers un point milieu, un condensateur de ce point au rail −. Second filtre : une résistance dix fois plus grande, du point milieu vers l'entrée +, et un condensateur de l'entrée + au rail −. Chaque filtre coupe vers 1,6 kHz : fc = 1 / (6,28 × R × C). À l'oscilloscope, sur la sortie : 0,5 à 0,9 V crête à crête, centré sur 4,5 V.",
      tips: [],
      start: [],
      tray: TRAY([1000, 10000, 100000], { caps: [10e-9, 100e-9, 10e-6] }),
      checks: (c) => {
        const a = amp(c), n = nets(c.board);
        const q = a?.q;
        const caps = alive(c, "capacitor");
        const capTo0 = (node: string) => caps.some((k) => (n(k.a) === n(node) && n(k.b) === n("T-")) || (n(k.b) === n(node) && n(k.a) === n("T-")));
        const r1 = alive(c, "resistor").find((r) => (n(r.a) === n("j3")) !== (n(r.b) === n("j3")));
        const mid = r1 ? (n(r1.a) === n("j3") ? r1.b : r1.a) : "";
        const r2 = !!q && !!r1 && n(mid) !== n(q.inp) ? resBetween(c, mid, q.inp)[0] : undefined;
        const st = c.scope?.stats;
        const onOut = !!q && !!c.scope?.tip && n(c.scope.tip) === n(q.out) && !!c.scope.gnd && n(c.scope.gnd) === n("T-");
        return [
          mc("LM358 alimenté, en suiveur", powered(c, a) && !!q && n(q.out) === n(q.inm)),
          mc("Premier filtre : résistance depuis l'entrée, condensateur au rail −", !!r1 && capTo0(mid)),
          mc("Second filtre : résistance dix fois plus grande vers l'entrée +, condensateur au rail −", !!q && !!r1 && !!r2 && (r2.ohms ?? 0) >= 8 * (r1.ohms ?? 1) && capTo0(q.inp)),
          mc("Oscilloscope sur la sortie : 0,5 à 0,9 V crête à crête, centré sur 4,5 V", onOut && !!st && st.pp >= 0.5 && st.pp <= 0.9 && Math.abs(st.mean - 4.5) < 0.3),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— 4.9 Stabilité ———
  {
    level: 4, chapter: 10, name: "Le Déphaseur", pitch: "Le gain ne bouge pas d'un poil. Seule la phase tourne. Et c'est la phase qui fait osciller les boucles.",
    quiz: [
      { question: "Une boucle de contre-réaction oscille quand, au gain de boucle 1, le déphasage atteint :", options: ["180° de plus que l'inversion (−360° en tout)", "90°", "45°", "0°"], answer: 0, explain: "La contre-réaction devient réaction positive : critère de Barkhausen." },
      { question: "La marge de phase d'un montage stable et sans dépassement est d'environ :", options: ["60° ou plus", "5°", "0°", "180°"], answer: 0, explain: "Sous 45°, la réponse à un échelon dépasse et sonne ; à 0°, ça oscille." },
      { question: "La compensation interne d'un AOP consiste à :", options: ["Placer un pôle dominant très bas pour que le gain tombe à 1 avant le 2e pôle", "Augmenter le gain", "Supprimer la contre-réaction", "Ajouter une diode"], answer: 0, explain: "C'est pourquoi un AOP « compensé à gain unité » a un GBW fixe." },
      { question: "Un AOP en suiveur chargé par un gros condensateur peut osciller car :", options: ["La résistance de sortie et C ajoutent un pôle dans la boucle", "Le condensateur grille", "Le gain devient nul", "Il ne peut pas"], answer: 0, explain: "Ce pôle ajoute du déphasage là où le gain de boucle vaut encore 1." },
      { question: "Le remède classique à une charge capacitive :", options: ["Une petite résistance d'isolement en série à la sortie", "Un condensateur de plus", "Augmenter l'alimentation", "Enlever la contre-réaction"], answer: 0, explain: "Quelques dizaines d'ohms découplent la charge de la boucle." },
      { question: "Un déphaseur (passe-tout) du 1er ordre a un gain :", options: ["Égal à 1 à toutes les fréquences", "Qui chute de 20 dB/décade", "Infini à f0", "Nul à f0"], answer: 0, explain: "Seule la phase varie : de 0 à −180°, avec −90° à f0." },
      { question: "Le déphaseur R-C avec R1 = Rf donne à f0 = 1 / (6,28 × R × C) un retard de :", options: ["90°", "45°", "180°", "0°"], answer: 0, explain: "φ = −2 arctan(ωRC) : à ωRC = 1, −90°." },
      { question: "À 10 × f0, ce même déphaseur retarde de :", options: ["≈ 169°", "≈ 90°", "≈ 11°", "≈ 45°"], answer: 0, explain: "−2 arctan(10) ≈ −169°." },
      { question: "Un condensateur de découplage de 100 nF au plus près des broches d'alimentation sert à :", options: ["Fournir les courants rapides localement et éviter les oscillations", "Filtrer le signal", "Augmenter le gain", "Rien"], answer: 0, explain: "Les fils d'alimentation sont inductifs : sans découplage, l'AOP peut se mettre à osciller." },
      { question: "Un condensateur en parallèle sur Rf d'un inverseur :", options: ["Limite la bande passante et compense la capacité de l'entrée", "Augmente le gain aigu", "Ne sert à rien", "Inverse la phase"], answer: 0, explain: "Il crée un zéro dans la boucle qui rend de la marge de phase." },
      { question: "Le « gain de bruit » d'un montage, qui décide de sa stabilité, vaut pour un inverseur de gain −1 :", options: ["2", "1", "0", "−1"], answer: 0, explain: "1 + Rf/R1 : un inverseur −1 est aussi stable qu'un non-inverseur de gain 2." },
    ],
    mission: {
      id: "boss-4-9-m", level: 4, title: "Le déphaseur à 90°", client: "Le Déphaseur", difficulty: "difficile", chapitre: 10,
      radio: "Le Déphaseur te montre ce qui fait siffler une boucle : un montage dont le gain ne change pas, mais dont la sortie prend du retard. À la fréquence demandée, il veut un quart de tour.",
      points: () => [
        "Place deux résistances égales : de l'entrée à l'entrée −, et de l'entrée − à la sortie.",
        "Amène aussi l'entrée sur l'entrée + par une résistance, avec un condensateur vers la masse.",
        "Calcule R et C : le retard vaut 90° quand f = 1 / (6,28 × R × C).",
        "Vérifie le retard et l'amplitude aux trois fréquences.",
      ],
      lecons: ["4.10C", "4.10D"],
      brief: (v) => `Construis un déphaseur (passe-tout) du 1er ordre : un AOP, deux résistances égales autour de l'entrée −, et un R-C sur l'entrée +. À ${fHz(v.p!.f)}, la sortie doit retarder de 90° sur l'entrée, sans jamais changer d'amplitude.`,
      specs: (v) => [`Retard à ${fHz(v.p!.f)} : 90° à 10° près.`, `Gain entre 0,9 et 1,1 à ${fHz(v.p!.f / 10)}, ${fHz(v.p!.f)} et ${fHz(v.p!.f * 10)}.`, "Oscilloscope sur la sortie."],
      palette: { secteur: (v) => ({ label: `Signal 1 V crête, autour de ${fHz(v.p!.f)}`, wave: { shape: "sine", peak: 1, freq: v.p!.f } }), aop: 1, resistances: 3, condensateur: 1, oscillo: 1 },
      need: { gbf: 1, aop: 1, condensateur: 1, oscillo: 1 }, minR: 3, logics: [() => ({})],
      time: (v) => ({ tEnd: 8 / v.p!.f, dt: 1 / v.p!.f / 100, dcStart: true }),
      variants: [{ volts: 0, min: 0, max: 0, p: { f: 1000 } }, { volts: 0, min: 0, max: 0, p: { f: 300 } }, { volts: 0, min: 0, max: 0, p: { f: 3000 } }],
      extra: (c) => {
        if (!c.of("oscillo").length) return [noScope("sur la sortie")];
        const f = c.v.p!.f;
        const r = [response(c, f / 10), response(c, f), response(c, f * 10)];
        const flat = r.every((x) => x.gain >= 0.9 && x.gain <= 1.1);
        return [
          chk(Math.abs(r[1].lag - 90) <= 10, `Retard à ${fHz(f)} : ${fr(r[1].lag, 0)}°.`, `Retard à ${fHz(f)} : ${fr(r[1].lag, 0)}°, pour 90°. f0 = 1 / (6,28 × R × C).`),
          chk(flat, `Gain constant (${r.map((x) => fr(x.gain, 2)).join(", ")}).`, `Gain : ${r.map((x) => fr(x.gain, 2)).join(", ")}. Les deux résistances de l'entrée − doivent être égales.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-9-e", level: 4, difficulty: "difficile", chapitre: 10,
      title: "Le suiveur sur une charge capacitive", client: "Le Déphaseur",
      radio: "Le Déphaseur accroche un gros condensateur à ta sortie : de quoi faire siffler n'importe quel suiveur. Tu sais comment le calmer.",
      points: [
        "Monte le suiveur de la mi-tension.",
        "Place la résistance d'isolement entre la sortie et le condensateur.",
        "Reprends la boucle directement sur la sortie de l'AOP.",
        "Ajoute le 100 nF entre les broches d'alimentation, et mesure le condensateur.",
      ],
      lecons: ["4.10E", "4.10F", "4.10G"],
      brief: "Le LM358 en suiveur recopie la mi-tension (deux 10 kΩ) vers un gros condensateur de 10 µF. Pour garder la boucle stable : une résistance d'isolement de 47 à 220 Ω entre la sortie et le condensateur, la contre-réaction prise directement sur la sortie, et un 100 nF de découplage entre les broches d'alimentation. Mesure la tension du condensateur.",
      tips: [],
      start: [],
      tray: TRAY([47, 100, 220, 10000], { caps: [10e-6, 100e-9] }),
      checks: (c) => {
        const a = amp(c), n = nets(c.board);
        const q = a?.q;
        const big = alive(c, "capacitor").filter((k) => (k.farads ?? 0) >= 1e-6);
        const load = q && big.find((k) => n(k.a) !== n(q.out) && n(k.b) !== n(q.out) && resBetween(c, q.out, n(k.a) === n("T-") ? k.b : k.a, 47, 220).length > 0);
        const dec = !!q && alive(c, "capacitor").some((k) => (k.farads ?? 1) <= 1e-6 && [n(k.a), n(k.b)].includes(n(q.vp)) && [n(k.a), n(k.b)].includes(n(q.vn)));
        const top = load ? (n(load.a) === n("T-") ? load.b : load.a) : null;
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("Suiveur : la contre-réaction part de la sortie elle-même", !!q && n(q.out) === n(q.inm)),
          mc("10 µF derrière une résistance d'isolement de 47 à 220 Ω", !!load),
          mc("100 nF de découplage entre V+ et V−", dec),
          mc("Condensateur mesuré entre 4,3 et 4,7 V", !!top && anyIn(c, top, 4.3, 4.7)),
        ];
      },
      xpPerStar: 100,
    },
  },
];

