/**
 * Niveau 4 · Amplificateurs opérationnels : montages de l'établi 3D.
 * L'AOP en boîtier DIP-8 enjambe la tranchée centrale : broches 1 à 4 sur la rangée e, 5 à 8 sur la rangée f.
 * Tout est alimenté par la pile 9 V : c'est de l'alimentation unique, comme dans un vrai appareil à pile.
 */
import type { HoleId, Part, Q8 } from "@/engine/breadboard";
import { midHole, opPins } from "@/engine/breadboard";
import { nets, type Measure, type Montage, type MontageCtx } from "../niveau-1/montages";
import { MONTAGES_STUDIO } from "./fil-rouge";
import { SUJETS_MONTAGES } from "../sujets";
import { CARTES_4, cartesPanne } from "../cartes-panne";

const alive = (c: MontageCtx, k: Part["kind"]) => c.board.parts.filter((p) => p.kind === k && !p.dead);
const ops = (c: MontageCtx, t?: Q8) => alive(c, "opamp").filter((p) => !t || p.op === t);
const noDead = (c: MontageCtx) => !c.board.parts.some((p) => p.dead);
const litLeds = (c: MontageCtx) => alive(c, "led").filter((p) => c.sim.parts[p.id]?.lit);
/** L'AOP (canal A pour un double) et ses broches. */
const amp = (c: MontageCtx, t?: Q8) => { const u = ops(c, t)[0]; return u ? { u, q: opPins(u) } : null; };
/** Alimenté dans le bon sens : V+ au rail +, V− au rail −. */
const powered = (c: MontageCtx, a: ReturnType<typeof amp>) => { const n = nets(c.board); return !!a && n(a.q.vp) === n("T+") && n(a.q.vn) === n("T-"); };
const V = (c: MontageCtx, h: HoleId | string) => { const n = nets(c.board); const want = n(h); const s = Object.keys(c.sim.volts).find((k) => n(k) === want); return s ? c.sim.volts[s] : 0; };
/** Tensions mesurées entre un nœud et le rail −. */
const vTo0 = (c: MontageCtx, node: string) => { const n = nets(c.board); return c.log.filter((m: Measure) => m.mode === "V" && m.power && n(m.red) === n(node) && n(m.black) === n("T-")).map((m) => m.value); };
/** Résistances entre deux nœuds. */
const resBetween = (c: MontageCtx, x: string, y: string) => { const n = nets(c.board); return alive(c, "resistor").filter((r) => (n(r.a) === n(x) && n(r.b) === n(y)) || (n(r.a) === n(y) && n(r.b) === n(x))); };
const sameNet = (c: MontageCtx, x: string, y: string) => { const n = nets(c.board); return n(x) === n(y); };
const anyMeasureIn = (c: MontageCtx, node: string, lo: number, hi: number) => vTo0(c, node).some((v) => v >= lo && v <= hi);

const FAC = "Pour aller plus loin · facultatif";
const TRAY = (resistors: number[], opamps: Q8[], extra: Partial<Montage["tray"]> = {}): Montage["tray"] => ({ resistors, leds: [], opamps, ...extra });

export const MONTAGES_AOP: Montage[] = [
  {
    id: "st-m-cable", level: 4, chapitre: 10, difficulty: "moyen",
    title: "Le câble qui fait sonner le suiveur", client: "Le studio de la radio · contrôle",
    radio: "La sortie du studio part vers l'émetteur par un long câble blindé. Depuis qu'il est branché, un sifflement traîne. Un câble, vu de l'AOP, est un condensateur : il retarde la sortie et mange la marge de phase. Tu le montres avec un signal carré, puis tu calmes le montage.",
    brief: "Le câble jaune amène un signal carré de 20 kHz, 0,4 V d'amplitude, centré sur 4,5 V. Monte un TL071 en suiveur sur ce signal. Le câble de sortie est joué par un condensateur de 10 nF entre la sortie et le rail −. Regarde la sortie à l'oscilloscope : à chaque front, elle dépasse et oscille. Glisse ensuite 47 Ω entre la sortie de l'AOP et le condensateur, et regarde de nouveau côté condensateur.",
    points: [
      "Alimente le TL071 (broche 7 au rail +, broche 4 au rail −), relie la sortie (broche 6) à l'entrée − et amène le signal sur l'entrée +.",
      "Relie la sortie à une colonne libre par un fil, et pose 10 nF entre cette colonne et le rail − : c'est le câble.",
      "Oscilloscope sur cette colonne, masse au rail − : le carré de 0,4 V dépasse à chaque front. C'est le signe d'une marge de phase trop faible.",
      "Remplace le fil par 47 Ω : la résistance d'isolement sépare l'AOP du câble. Les fronts redeviennent propres.",
    ],
    lecons: ["4.10D", "4.10E", "4.10F"],
    tips: [
      "La sortie de l'AOP a une petite résistance interne : avec la capacité du câble, elle forme un filtre passe-bas qui retarde le retour.",
      "Un dépassement suivi de quelques oscillations : le montage n'oscille pas encore, mais il n'en est pas loin.",
      "La contre-réaction se prend avant la 47 Ω, directement sur la broche de sortie.",
    ],
    gen: { wave: { shape: "square", peak: 0.2, freq: 20000, offset: 4.5 }, ohms: 50, label: "Signal de test · carré 20 kHz, 0,4 V, autour de 4,5 V", at: "j3", points: 1000 },
    scope: true,
    start: [],
    tray: TRAY([47, 1000, 10000], ["tl071"], { caps: [10e-9, 10e-6] }),
    checks: (c) => {
      const a = amp(c, "tl071"), n = nets(c.board);
      const suiveur = powered(c, a) && sameNet(c, a!.q.out, a!.q.inm) && sameNet(c, a!.q.inp, "j3");
      const condo = alive(c, "capacitor").find((k) => (k.farads ?? 0) <= 100e-9 && (n(k.a) === n("T-") || n(k.b) === n("T-")));
      const bout = condo ? (n(condo.a) === n("T-") ? condo.b : condo.a) : "";
      const iso = !!a && !!bout && resBetween(c, a.q.out, bout).some((r) => (r.ohms ?? 0) >= 22 && (r.ohms ?? 0) <= 220);
      const st = c.scope?.stats;
      const surCable = !!bout && !!c.scope?.tip && n(c.scope.tip) === n(bout) && !!c.scope.gnd && n(c.scope.gnd) === n("T-");
      return [
        { label: "TL071 en suiveur sur le signal carré", ok: suiveur && noDead(c) },
        { label: "Condensateur de 10 nF entre le bout du câble et le rail −", ok: suiveur && !!condo },
        { label: "Dépassement vu à l'oscilloscope, câble branché sans résistance", ok: suiveur && !!c.events?.overshoot },
        { label: "47 Ω entre la sortie de l'AOP et le câble", ok: suiveur && iso },
        { label: "Oscilloscope côté câble : fronts propres, 0,3 à 0,5 V d'amplitude", ok: suiveur && iso && surCable && !!st && st.pp >= 0.3 && st.pp <= 0.5 },
      ];
    },
    xpPerStar: 90,
  },
  {
    id: "st-m-decalage", level: 4, chapitre: 10, difficulty: "facile",
    title: "Trois millivolts qui deviennent trois volts", client: "Le studio de la radio · contrôle",
    radio: "Le micro de reportage sort un son écrêté d'un seul côté. Tu soupçonnes la tension de décalage de l'AOP, multipliée par un gain énorme en continu. Tu la fais apparaître sur la plaque, puis tu la fais disparaître.",
    brief: "Monte un LM358 en amplificateur de gain 1 001 : 1 MΩ de la sortie à l'entrée −, 1 kΩ de l'entrée − au rail −. Relie l'entrée + au rail − : il n'y a aucun signal, la sortie devrait rester à 0 V. Mesure-la. Puis mets un condensateur de 10 µF en série avec la 1 kΩ : en continu le gain retombe à 1. Mesure de nouveau.",
    points: [
      "Alimente le LM358 (broche 8 au rail +, broche 4 au rail −) et relie l'entrée + au rail −.",
      "Pose 1 MΩ de la sortie à l'entrée − et 1 kΩ de l'entrée − au rail − : gain de 1 001.",
      "Mesure la sortie, pointe noire sur le rail − : environ 3 V, alors que l'entrée est à 0 V. C'est le décalage, 3 mV × 1 001.",
      "Déplace le pied de la 1 kΩ sur une colonne libre et relie cette colonne au rail − par 10 µF. Mesure de nouveau : la sortie est revenue près de 0 V.",
    ],
    lecons: ["4.2G", "4.10A"],
    tips: [
      "Erreur en sortie = tension de décalage × gain en continu.",
      "Le condensateur ne laisse pas passer le continu : la 1 kΩ ne compte plus, le gain en continu vaut 1.",
      "Pour le signal, le condensateur passe : le gain de 1 001 est gardé.",
    ],
    start: [],
    tray: TRAY([1000, 10000, 1000000], ["lm358"], { caps: [10e-6, 100e-9] }),
    checks: (c) => {
      const a = amp(c, "lm358"), n = nets(c.board);
      const rf = a ? resBetween(c, a.q.out, a.q.inm).find((r) => (r.ohms ?? 0) >= 500000) : undefined;
      const r1 = a ? alive(c, "resistor").find((r) => r !== rf && (r.ohms ?? 0) <= 2200 && (n(r.a) === n(a.q.inm) || n(r.b) === n(a.q.inm))) : undefined;
      const pied = a && r1 ? (n(r1.a) === n(a.q.inm) ? r1.b : r1.a) : "";
      const condo = !!pied && n(pied) !== n("T-") && alive(c, "capacitor").some((k) => (n(k.a) === n(pied) && n(k.b) === n("T-")) || (n(k.b) === n(pied) && n(k.a) === n("T-")));
      return [
        { label: "LM358 alimenté, entrée + au rail −", ok: powered(c, a) && sameNet(c, a!.q.inp, "T-") && noDead(c) },
        { label: "1 MΩ de la sortie à l'entrée −, 1 kΩ sous l'entrée −", ok: !!rf && !!r1 },
        { label: "Sans condensateur : sortie mesurée entre 2 et 4 V", ok: !!rf && anyMeasureIn(c, a!.q.out, 2, 4) },
        { label: "Condensateur en série avec la 1 kΩ : sortie mesurée sous 0,2 V", ok: !!rf && condo && anyMeasureIn(c, a!.q.out, -0.2, 0.2) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "st-m-courant", level: 4, chapitre: 10, difficulty: "difficile",
    title: "Dix mégohms à l'entrée", client: FAC,
    radio: "Pour mieux passer les graves, quelqu'un veut une résistance d'entrée de 10 MΩ. Avec un LM358, le repos se déplace ; avec un TL071, non. Tu le montres côte à côte avant de choisir l'AOP du préampli.",
    brief: "Fabrique le repos : deux résistances de 10 kΩ entre les rails, 4,5 V au milieu. Monte deux suiveurs, un LM358 et un TL071 (broche 7 au rail +, sortie broche 6). L'entrée + de chacun rejoint le repos par sa propre résistance de 10 MΩ. Mesure le repos, puis chaque sortie, pointe noire sur le rail −.",
    points: [
      "Câble le pont de 10 kΩ et mesure son milieu : c'est le repos.",
      "Monte le LM358 en suiveur, entrée + reliée au repos par 10 MΩ. Mesure sa sortie : elle s'écarte du repos d'un demi-volt environ.",
      "Monte le TL071 en suiveur, de la même façon. Mesure sa sortie : elle reste sur le repos.",
      "Conclus : erreur = courant d'entrée × résistance, 45 nA × 10 MΩ pour le LM358, mille fois moins pour le TL071.",
    ],
    lecons: ["4.2H", "4.10B"],
    tips: [
      "45 nA × 10 MΩ = 0,45 V. Avec 100 kΩ, ce ne serait que 4,5 mV.",
      "L'entrée du TL071 est faite de JFET : 0,05 nA, soit 0,5 mV dans 10 MΩ.",
      "Brochage du TL071 : entrées 2 et 3, alimentation − broche 4, sortie 6, alimentation + broche 7.",
    ],
    start: [],
    tray: TRAY([10000, 100000, 10000000], ["lm358", "tl071"]),
    checks: (c) => {
      const n = nets(c.board);
      const voie = (t: Q8) => {
        const a = amp(c, t);
        if (!a || !powered(c, a) || !sameNet(c, a.q.out, a.q.inm)) return null;
        const r = alive(c, "resistor").find((x) => (x.ohms ?? 0) >= 1e6 && (n(x.a) === n(a.q.inp) || n(x.b) === n(a.q.inp)));
        if (!r) return null;
        const repos = V(c, n(r.a) === n(a.q.inp) ? r.b : r.a);
        return repos > 3.5 && repos < 5.5 ? { out: a.q.out, repos, ecarts: vTo0(c, a.q.out).map((v) => Math.abs(v - repos)) } : null;
      };
      const l = voie("lm358"), t = voie("tl071");
      return [
        { label: "LM358 en suiveur, entrée + reliée au repos par 10 MΩ", ok: !!l && noDead(c) },
        { label: "TL071 en suiveur, entrée + reliée au repos par 10 MΩ", ok: !!t },
        { label: "Sortie du LM358 mesurée : 0,3 à 0,6 V d'écart avec le repos", ok: !!l && l.ecarts.some((e) => e >= 0.3 && e <= 0.6) },
        { label: "Sortie du TL071 mesurée : moins de 0,05 V d'écart avec le repos", ok: !!t && t.ecarts.some((e) => e < 0.05) },
      ];
    },
    xpPerStar: 120,
  },
  {
    id: "st-m-instru", level: 4, chapitre: 4, difficulty: "difficile",
    title: "Trois AOP pour un écart", client: FAC,
    radio: "Le micro de l'invité arrive par deux fils. Ce qui compte, c'est l'écart entre eux. L'amplificateur d'instrumentation le prend sans charger la source, et son gain se règle par une seule résistance. Tu le montes avec deux LM358 : trois AOP servent, le quatrième reste libre.",
    brief: "Les deux fils sont joués par une chaîne 10 kΩ, 1 kΩ, 10 kΩ entre les rails : A et B sont de part et d'autre du 1 kΩ, environ 0,43 V d'écart. Étage d'entrée, sur le premier LM358 : chaque AOP reçoit un fil sur son entrée +, une résistance R de 10 kΩ de sa sortie à son entrée −, et une seule résistance RG de 10 kΩ relie les deux entrées −. Gain = 1 + 2 × R / RG = 3. Soustracteur, sur le second LM358 : quatre résistances de 10 kΩ. Mesure la sortie : trois fois l'écart.",
    points: [
      "Câble la chaîne 10 kΩ, 1 kΩ, 10 kΩ et alimente les deux LM358 (broche 8 au rail +, broche 4 au rail −).",
      "Étage d'entrée : A sur l'entrée + d'un AOP, B sur l'entrée + de l'autre, R = 10 kΩ de chaque sortie à son entrée −, RG = 10 kΩ entre les deux entrées −.",
      "Soustracteur : la sortie du côté A va par 10 kΩ sur l'entrée +, elle-même reliée au rail − par 10 kΩ ; la sortie du côté B va par 10 kΩ sur l'entrée −, reliée à la sortie par 10 kΩ.",
      "Mesure l'écart entre A et B, puis la sortie, pointe noire sur le rail − : l'écart multiplié par 3.",
    ],
    lecons: ["4.3E", "4.4E"],
    tips: [
      "RG a le fil A d'un côté et le fil B de l'autre : elle ne porte que l'écart.",
      "Pour changer le gain, on ne change que RG : 4,7 kΩ donnerait un gain de 5,3.",
      "Le soustracteur est monté sur un LM358 parce que sa sortie doit descendre vers 1 V.",
    ],
    start: [],
    tray: TRAY([1000, 4700, 10000], ["lm358"]),
    checks: (c) => {
      const n = nets(c.board);
      const us = ops(c, "lm358");
      const chans = us.flatMap((u) => { const q = opPins(u); return [{ out: q.out, inm: q.inm, inp: q.inp }, ...(q.b ? [q.b] : [])]; });
      const alim = us.length >= 2 && us.every((u) => { const q = opPins(u); return n(q.vp) === n("T+") && n(q.vn) === n("T-"); });
      // L'étage d'entrée : deux voies non inverseuses dont les entrées − sont reliées par RG.
      let d = 0, g = 0, pris: typeof chans = [];
      for (const x of chans) for (const y of chans) {
        if (x === y || g) continue;
        const rx = resBetween(c, x.out, x.inm)[0], ry = resBetween(c, y.out, y.inm)[0], rg = resBetween(c, x.inm, y.inm)[0];
        const e = Math.abs(V(c, x.inp) - V(c, y.inp));
        if (rx && ry && rg && n(x.inm) !== n(y.inm) && e >= 0.3 && e <= 0.55) { d = e; g = 1 + ((rx.ohms ?? 0) + (ry.ohms ?? 0)) / (rg.ohms ?? 1); pris = [x, y]; }
      }
      const sortie = chans.find((o) => !pris.includes(o) && g >= 2 && Math.abs(V(c, o.out) - g * d) <= 0.15 * g * d);
      return [
        { label: "Deux LM358 alimentés", ok: alim && noDead(c) },
        { label: "Étage d'entrée : R de chaque sortie à son entrée −, RG entre les deux entrées −, écart d'entrée de 0,3 à 0,55 V", ok: alim && g >= 2 },
        { label: "Soustracteur : sa sortie vaut l'écart multiplié par 1 + 2 × R / RG", ok: alim && !!sortie },
        { label: "Sortie mesurée, pointe noire sur le rail −", ok: alim && !!sortie && anyMeasureIn(c, sortie.out, 0.85 * g * d, 1.15 * g * d) },
      ];
    },
    xpPerStar: 130,
  },
  {
    id: "o-m-741", level: 4, chapitre: 4, difficulty: "difficile",
    title: "L'ancêtre et le LM358", client: FAC,
    radio: "Au fond du tiroir du club, un quatrième sachet : des µA741, l'AOP que tout le monde utilisait il y a cinquante ans. Même brochage que le TL071. Peut-il servir dans le studio à pile ? Tu le compares au LM358 sur un signal proche de 0 V.",
    brief: "Fabrique une petite tension avec un pont 10 kΩ / 1 kΩ entre les rails : environ 0,8 V. Monte deux suiveurs sur cette même tension : un µA741 et une moitié de LM358. Mesure la sortie de chacun. Le LM358 recopie 0,8 V ; le µA741 reste bloqué bien plus haut, parce que sa sortie ne descend pas à moins de 2 V du rail du bas.",
    points: [
      "Câble le pont 10 kΩ / 1 kΩ : son point milieu est à 0,8 V environ.",
      "Pose le µA741 (broche 7 au rail +, broche 4 au rail −) en suiveur : sortie 6 reliée à l'entrée − 2, point milieu sur l'entrée + 3.",
      "Pose le LM358 (broche 8 au rail +, broche 4 au rail −) en suiveur : sortie 1 reliée à l'entrée − 2, point milieu sur l'entrée + 3.",
      "Mesure les deux sorties, pointe noire sur le rail −, et compare.",
    ],
    lecons: ["4.2F", "4.4G"],
    tips: [
      "Les deux boîtiers ont 8 broches, mais pas le même brochage : relis les points du sujet avant de câbler.",
      "Un suiveur devrait recopier son entrée. Quand il ne le fait pas, c'est que la tension demandée est hors de sa plage de sortie.",
      "Sur une seule pile, pour un signal proche de 0 V, on prend le LM358.",
    ],
    start: [],
    tray: TRAY([1000, 10000], ["ua741", "lm358"]),
    checks: (c) => {
      const a = amp(c, "ua741"), b = amp(c, "lm358");
      const suiveur = (x: ReturnType<typeof amp>) => powered(c, x) && !!x && sameNet(c, x.q.out, x.q.inm) && V(c, x.q.inp) >= 0.6 && V(c, x.q.inp) <= 1;
      return [
        { label: "Pont 10 kΩ / 1 kΩ : environ 0,8 V sur les deux entrées +", ok: !!a && !!b && sameNet(c, a.q.inp, b.q.inp) && V(c, a.q.inp) >= 0.6 && V(c, a.q.inp) <= 1 && noDead(c) },
        { label: "µA741 alimenté et monté en suiveur", ok: suiveur(a) },
        { label: "LM358 alimenté et monté en suiveur", ok: suiveur(b) },
        { label: "Sortie du µA741 mesurée : plus de 1,5 V, il ne recopie pas", ok: suiveur(a) && !!a && anyMeasureIn(c, a.q.out, 1.5, 9) },
        { label: "Sortie du LM358 mesurée : entre 0,6 et 1,0 V, il recopie", ok: suiveur(b) && !!b && anyMeasureIn(c, b.q.out, 0.6, 1) },
      ];
    },
    xpPerStar: 110,
  },
  {
    id: "o-m-suiveur", level: 4, chapitre: 1, difficulty: "facile",
    title: "Premier AOP : le suiveur", client: "Atelier du lycée",
    brief: "Pose un LM358 à cheval sur la tranchée et alimente-le : broche 8 au rail +, broche 4 au rail −. Un pont de deux 10 kΩ donne 4,5 V sur l'entrée + (broche 3) ; relie la sortie (broche 1) à l'entrée − (broche 2). Mesure la sortie : elle recopie le pont.",
    tips: [
      "L'encoche du boîtier est à gauche : la broche 1 est en bas à gauche (rangée e), on tourne ensuite dans le sens inverse des aiguilles d'une montre jusqu'à la 8, en haut à gauche (rangée f).",
      "Un AOP non alimenté ne fait rien : deux fils, broche 8 vers le rail +, broche 4 vers le rail −.",
      "Mesure : sonde rouge dans la bande de la sortie, noire sur le rail −.",
    ],
    start: [],
    tray: TRAY([10000], ["lm358"]),
    checks: (c) => {
      const a = amp(c);
      return [
        { label: "AOP alimenté : broche 8 au +, broche 4 au −", ok: powered(c, a) },
        { label: "Sortie reliée à l'entrée −", ok: !!a && sameNet(c, a.q.out, a.q.inm) },
        { label: "Sortie mesurée : 4,3 à 4,7 V", ok: !!a && anyMeasureIn(c, a.q.out, 4.3, 4.7) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "o-m-comparateur", level: 4, chapitre: 1, difficulty: "facile",
    title: "L'alarme à comparateur", client: "Serre municipale",
    brief: "Le capteur de la serre est simulé par un pont 10 kΩ (haut) / 22 kΩ (bas) : environ 6,2 V. Compare-le au seuil de 4,5 V (pont de deux 10 kΩ) avec un LM358 sans contre-réaction : capteur sur l'entrée +, seuil sur l'entrée −. La sortie allume une LED rouge (avec 470 Ω) vers le rail −. Mesure la sortie.",
    tips: [
      "Sans contre-réaction, la moindre différence envoie la sortie contre un rail : c'est un comparateur.",
      "Le LM358 monte à 1,5 V sous son rail + : environ 7,5 V. Avec 470 Ω, la LED prend une dizaine de mA.",
      "Si la LED reste éteinte, tu as peut-être inversé les entrées : broche 3 = +, broche 2 = −.",
    ],
    start: [],
    tray: TRAY([470, 10000, 22000], ["lm358"], { leds: ["rouge"] }),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const led = litLeds(c)[0];
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Pas de contre-réaction (sortie libre)", ok: !!a && !sameNet(c, a.q.out, a.q.inm) && resBetween(c, a.q.out, a.q.inm).length === 0 },
        { label: "Entrée + au-dessus de l'entrée −", ok: !!a && V(c, a.q.inp) > V(c, a.q.inm) + 0.5 },
        { label: "LED allumée par la sortie", ok: !!a && !!led && resBetween(c, a.q.out, led.a).length > 0 && n(led.b) === n("T-") },
        { label: "Sortie mesurée au niveau haut (plus de 6 V)", ok: !!a && anyMeasureIn(c, a.q.out, 6, 9) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "o-m-noninv", level: 4, chapitre: 2, difficulty: "facile",
    title: "Préampli de gain 3", client: "Laboratoire de capteurs",
    brief: "Un capteur délivre environ 1,2 V (pont 22 kΩ / 3,3 kΩ depuis la pile). Amplifie-le par 3 (±10 %) avec un non-inverseur : R1 de l'entrée − au rail −, Rf de la sortie à l'entrée −. Mesure l'entrée + puis la sortie. Attention au tiroir : lis bien les références avant de piquer un AOP sur la pile 9 V.",
    tips: [
      "Gain = 1 + Rf / R1 : pour 3, il faut Rf = 2 × R1. Ici 22 kΩ et 10 kΩ donnent 3,2.",
      "Le MCP6002 est rail à rail mais ne supporte que 6 V : sur la pile 9 V, il claque.",
      "Deux mesures : sonde rouge sur l'entrée + puis sur la sortie, noire sur le rail −.",
    ],
    start: [],
    tray: TRAY([3300, 10000, 22000, 47000], ["mcp6002", "lm358"]),
    checks: (c) => {
      const a = amp(c, "lm358");
      const vin = a ? vTo0(c, a.q.inp) : [], vout = a ? vTo0(c, a.q.out) : [];
      return [
        { label: "LM358 alimenté (le MCP6002 ne tient pas 9 V)", ok: powered(c, a) },
        { label: "Rf entre sortie et entrée −, R1 entre entrée − et rail −", ok: !!a && resBetween(c, a.q.out, a.q.inm).length > 0 && resBetween(c, a.q.inm, "T-").length > 0 },
        { label: "Entrée et sortie mesurées", ok: vin.length > 0 && vout.length > 0 },
        { label: "Gain mesuré entre 2,7 et 3,3", ok: vin.some((i) => i > 0.3 && vout.some((o) => o / i >= 2.7 && o / i <= 3.3)) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "o-m-tl071", level: 4, chapitre: 10, difficulty: "moyen",
    title: "Le brochage qui change", client: "Réparateur d'amplis",
    brief: "Le client n'a que des TL071 : refais le suiveur de 4,5 V avec un TL071. Son brochage n'est pas celui du LM358 : sortie broche 6, alimentation + broche 7, entrées 2 et 3, alimentation − broche 4. Mesure la sortie.",
    tips: [
      "Un TL071 est un AOP simple : les broches 1 et 5 servent au réglage d'offset, la 8 n'est pas connectée.",
      "Sur 9 V, sa sortie reste à 1,5 V des rails : 4,5 V est bien dans sa dynamique.",
      "Si la sortie reste collée en bas, vérifie que la broche 7 (et non la 8) va au rail +.",
    ],
    start: [],
    tray: TRAY([10000, 22000], ["tl071"]),
    checks: (c) => {
      const a = amp(c, "tl071");
      return [
        { label: "TL071 alimenté : broche 7 au +, broche 4 au −", ok: powered(c, a) },
        { label: "Sortie (broche 6) reliée à l'entrée − (broche 2)", ok: !!a && sameNet(c, a.q.out, a.q.inm) },
        { label: "Sortie mesurée : 4,3 à 4,7 V", ok: !!a && anyMeasureIn(c, a.q.out, 4.3, 4.7) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "o-m-inverseur", level: 4, chapitre: 5, difficulty: "moyen",
    title: "Inverseur sur une seule pile", client: "Fabricant de pédales d'effet",
    brief: "Sur une pile, l'inverseur travaille autour de la mi-tension : polarise l'entrée + à 4,5 V (deux 10 kΩ). Le signal d'entrée vient d'un pont 10 kΩ / 6,8 kΩ (≈ 3,6 V). R1 = 10 kΩ de ce pont à l'entrée −, Rf de l'entrée − à la sortie : vise un gain de −2 autour de 4,5 V (±15 %). Mesure l'entrée +, puis la sortie.",
    tips: [
      "Vs = 4,5 + (Rf / R1) × (4,5 − Ve) : l'écart à la mi-tension est amplifié et inversé.",
      "Ve est sous 4,5 V : la sortie doit monter au-dessus de 4,5 V.",
      "Le pont du signal et celui de la polarisation sont distincts : ne les relie pas.",
    ],
    start: [],
    tray: TRAY([6800, 10000, 22000, 47000], ["lm358"]),
    checks: (c) => {
      const a = amp(c);
      const r1 = a ? resBetween(c, a.q.inm, "T+").length === 0 : false;
      const vp = a ? V(c, a.q.inp) : 0, vo = a ? V(c, a.q.out) : 0;
      // Le nœud d'entrée : l'autre bout de la résistance qui arrive sur l'entrée − (pas la sortie).
      const n = nets(c.board);
      const rin = a ? alive(c, "resistor").find((r) => (n(r.a) === n(a.q.inm) || n(r.b) === n(a.q.inm)) && n(r.a) !== n(a.q.out) && n(r.b) !== n(a.q.out)) : undefined;
      const vin = rin && a ? V(c, n(rin.a) === n(a.q.inm) ? rin.b : rin.a) : vp;
      const g = Math.abs(vp - vin) > 0.2 ? (vo - vp) / (vp - vin) : 0;
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Entrée + polarisée à mi-tension (mesurée 4,3 à 4,7 V)", ok: !!a && r1 && anyMeasureIn(c, a.q.inp, 4.3, 4.7) },
        { label: "Rf entre sortie et entrée −", ok: !!a && resBetween(c, a.q.out, a.q.inm).length > 0 },
        { label: "Gain autour de la mi-tension : −1,7 à −2,3", ok: g >= 1.7 && g <= 2.3 },
        { label: "Sortie mesurée au-dessus de 4,5 V", ok: !!a && anyMeasureIn(c, a.q.out, 4.6, 8) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "o-m-source", level: 4, chapitre: 6, difficulty: "moyen",
    title: "LED à courant exact", client: "Éclairage de vitrine",
    brief: "Alimente une LED rouge à 16 mA (±3 mA) avec une source de courant de précision : référence de 1,6 V sur l'entrée + (pont 10 kΩ / 2,2 kΩ), sortie de l'AOP sur la base d'un NPN, émetteur relié à l'entrée − et au rail − par RE. La LED va du rail + au collecteur. Mesure la tension aux bornes de RE.",
    tips: [
      "L'AOP règle la base pour que l'émetteur soit à Vréf : I = Vréf / RE. Avec 100 Ω, 16 mA.",
      "Le VBE du transistor est dans la boucle : il ne compte plus.",
      "2N3904 face plate vers toi : émetteur, base, collecteur.",
    ],
    start: [],
    tray: TRAY([100, 220, 2200, 10000], ["lm358"], { leds: ["rouge"], transistors: ["npn"] }),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const q = alive(c, "transistor").find((p) => p.bjt === "npn");
      const led = litLeds(c)[0];
      const i = led ? (c.sim.parts[led.id]?.current ?? 0) * 1000 : 0;
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Émetteur du NPN relié à l'entrée −", ok: !!a && !!q && n(q.a) === n(a.q.inm) },
        { label: "LED allumée dans le collecteur", ok: !!q && !!led && n(led.b) === n(q.b) },
        { label: "Courant de LED : 13 à 19 mA", ok: i >= 13 && i <= 19 },
        { label: "Tension sur RE mesurée (1,3 à 1,9 V)", ok: !!q && anyMeasureIn(c, q.a, 1.3, 1.9) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "o-m-oscillateur", level: 4, chapitre: 9, difficulty: "difficile",
    title: "Le clignotant à AOP", client: "Balisage de chantier",
    brief: "Fais clignoter une LED avec un oscillateur à relaxation sur la pile : trois 100 kΩ sur l'entrée + (vers le +, vers le −, vers la sortie) placent les seuils à 3 et 6 V ; une 100 kΩ de la sortie à l'entrée −, et un 10 µF de l'entrée − au rail −. La LED (avec 1 kΩ) va de la sortie au rail −. Laisse tourner : au moins trois éclats.",
    tips: [
      "Période ≈ 1,39 × R × C = 1,39 × 100 kΩ × 10 µF ≈ 1,4 s.",
      "La réaction positive (sortie → entrée + par 100 kΩ) crée deux seuils ; sans elle, rien n'oscille.",
      "L'électrolytique a sa borne + (patte longue) côté entrée −.",
    ],
    start: [],
    tray: TRAY([1000, 10000, 100000], ["lm358"], { leds: ["vert"], caps: [10e-6, 100e-9] }),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Réaction positive : résistance de la sortie à l'entrée +", ok: !!a && resBetween(c, a.q.out, a.q.inp).length > 0 },
        { label: "Condensateur sur l'entrée −, chargé depuis la sortie", ok: !!a && alive(c, "capacitor").some((k) => n(k.a) === n(a.q.inm) || n(k.b) === n(a.q.inm)) && resBetween(c, a.q.out, a.q.inm).length > 0 },
        { label: "Au moins trois éclats de la LED", ok: (c.events?.blinks ?? 0) >= 3 },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "o-m-alim", level: 4, chapitre: 5, difficulty: "difficile",
    title: "Alimentation stabilisée 5,5 V", client: "Club de robotique",
    brief: "Construis une alimentation de 5,3 à 5,9 V qui débite dans une charge de 220 Ω : référence par pont 22 kΩ / 10 kΩ sur l'entrée +, sortie de l'AOP sur la base d'un NPN ballast (collecteur au rail +), contre-réaction prise sur l'émetteur par un pont de deux 10 kΩ vers l'entrée −. Mesure la sortie chargée.",
    tips: [
      "Vs = Vréf × (1 + R2 / R1) = 2,8 × 2 ≈ 5,6 V.",
      "La contre-réaction part de l'émetteur, après le ballast : le VBE et la charge sont corrigés.",
      "Le LM358 monte à 7,5 V : la base peut atteindre 5,6 + 0,7 V sans souci.",
    ],
    start: [],
    tray: TRAY([220, 1000, 10000, 22000], ["lm358"], { transistors: ["npn"] }),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const q = alive(c, "transistor").find((p) => p.bjt === "npn");
      const e = q?.a ?? "";
      const load = q ? resBetween(c, e, "T-").some((r) => (r.ohms ?? 0) <= 330) : false;
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Sortie de l'AOP sur la base, collecteur au rail +", ok: !!a && !!q && sameNet(c, a.q.out, midHole(q)) && n(q.b) === n("T+") },
        { label: "Contre-réaction prise sur l'émetteur (pont vers l'entrée −)", ok: !!a && !!q && resBetween(c, e, a.q.inm).length > 0 },
        { label: "Charge de 220 Ω branchée sur la sortie", ok: load },
        { label: "Sortie chargée mesurée : 5,3 à 5,9 V", ok: !!q && load && anyMeasureIn(c, e, 5.3, 5.9) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "o-m-dynamique", level: 4, chapitre: 6, difficulty: "moyen",
    title: "Le plus de gain sans écrêter", client: "Studio d'enregistrement",
    brief: "Un micro délivre environ 0,6 V (pont 47 kΩ / 3,3 kΩ). Amplifie-le avec un LM358 non inverseur pour que la sortie soit entre 5 et 7,2 V, sans jamais toucher le plafond du LM358 (7,5 V sur 9 V). Trop peu de gain : signal faible ; trop : sortie collée au rail. Mesure la sortie.",
    tips: [
      "Sortie visée ≈ 6 V : gain ≈ 10. Rf = 100 kΩ et R1 = 10 kΩ donnent 11.",
      "Avec un gain de 23, la sortie voudrait 14 V : elle reste collée à 7,5 V et les deux entrées ne sont plus égales.",
      "Saturé, l'AOP ne suit plus les règles d'or : c'est le signe qu'on demande l'impossible.",
    ],
    start: [],
    tray: TRAY([3300, 10000, 47000, 100000, 220000], ["lm358"]),
    checks: (c) => {
      const a = amp(c);
      const linear = !!a && Math.abs(V(c, a.q.inp) - V(c, a.q.inm)) < 0.01;
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Non-inverseur : Rf vers l'entrée −, R1 vers le rail −", ok: !!a && resBetween(c, a.q.out, a.q.inm).length > 0 && resBetween(c, a.q.inm, "T-").length > 0 },
        { label: "AOP en zone linéaire (entrées égales, pas d'écrêtage)", ok: linear && V(c, a!.q.out) < 7.4 },
        { label: "Sortie mesurée entre 5 et 7,2 V", ok: !!a && linear && anyMeasureIn(c, a.q.out, 5, 7.2) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "o-m-triangle", level: 4, chapitre: 9, difficulty: "difficile",
    title: "Générateur de triangles", client: "Fabricant de synthétiseurs",
    brief: "Avec les deux AOP d'un LM358, fabrique un générateur de triangles autour de 4,5 V. AOP A en intégrateur : entrée + à 4,5 V (deux 10 kΩ), 1 MΩ de la sortie B vers l'entrée − A, 470 nF de l'entrée − A à la sortie A. AOP B en trigger de Schmitt : entrée − B à 4,5 V, 10 kΩ de la sortie A vers l'entrée + B, 22 kΩ de la sortie B vers l'entrée + B. À l'oscilloscope, sur la sortie A : un triangle de 2 à 5 V crête à crête.",
    tips: [
      "Brochage du LM358 : sortie B broche 7, entrée − B broche 6, entrée + B broche 5 (rangée f).",
      "L'intégrateur transforme le créneau du trigger en rampe ; le trigger bascule quand la rampe atteint un seuil, et la rampe repart dans l'autre sens.",
      "Amplitude ≈ excursion du créneau × 10 k / 22 k. Le même pont de 4,5 V peut servir aux deux AOP.",
      "La tension aux bornes du condensateur change de signe à chaque rampe : un électrolytique (polarisé) y claquerait. Prends le 470 nF céramique.",
    ],
    start: [],
    tray: TRAY([10000, 22000, 100000, 1000000], ["lm358"], { caps: [10e-6, 470e-9] }),
    scope: true,
    checks: (c) => {
      const a = amp(c), n = nets(c.board), b = a?.q.b;
      const st = c.scope?.stats;
      const onOut = !!a && !!c.scope?.tip && n(c.scope.tip) === n(a.q.out) && !!c.scope.gnd && n(c.scope.gnd) === n("T-");
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Intégrateur : condensateur entre entrée − A et sortie A", ok: !!a && alive(c, "capacitor").some((k) => (n(k.a) === n(a.q.inm) && n(k.b) === n(a.q.out)) || (n(k.b) === n(a.q.inm) && n(k.a) === n(a.q.out))) },
        { label: "Trigger : réaction positive de la sortie B vers l'entrée + B", ok: !!b && resBetween(c, b.out, b.inp).length > 0 },
        { label: "Boucle fermée : sortie B vers l'intégrateur, sortie A vers le trigger", ok: !!a && !!b && resBetween(c, b.out, a.q.inm).length > 0 && resBetween(c, a.q.out, b.inp).length > 0 },
        { label: "Oscilloscope sur la sortie A : triangle de 2 à 5 V crête à crête", ok: onOut && !!st && st.pp >= 2 && st.pp <= 5 },
      ];
    },
    xpPerStar: 120,
  },
  // ——— Le studio de la radio : un montage pour le mélangeur, la ligne, la tonalité et le VU-mètre ———
  {
    id: "st-m-mixage", level: 4, chapitre: 3, difficulty: "moyen",
    title: "Le bus de mixage", client: "Ton studio · mélangeur",
    brief: "Sur la pile, le mélangeur travaille autour d'une masse virtuelle de 4,5 V : entrée + polarisée par deux 10 kΩ. Les voies se comptent à partir de 4,5 V : la voie A vient du rail + (+4,5 V) par 22 kΩ, la voie B du rail − (−4,5 V) par 10 kΩ, toutes deux vers l'entrée −. Rf = 10 kΩ de la sortie à l'entrée −. Mesure l'entrée − (elle doit rester à 4,5 V), puis la sortie (6,6 à 7,3 V).",
    tips: [
      "Vs = 4,5 − Rf × (Va − 4,5) / Ra − Rf × (Vb − 4,5) / Rb : chaque voie a son poids, Rf / R.",
      "L'entrée − ne bouge pas : c'est une masse virtuelle, les voies ne se voient pas entre elles.",
      "La voie A pèse 10 / 22 ≈ 0,45 et tire vers le bas ; la voie B pèse 1 et pousse vers le haut.",
    ],
    start: [],
    tray: TRAY([4700, 10000, 22000, 47000], ["lm358"]),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const voies = a ? alive(c, "resistor").filter((r) => (n(r.a) === n(a.q.inm) || n(r.b) === n(a.q.inm)) && n(r.a) !== n(a.q.out) && n(r.b) !== n(a.q.out)) : [];
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Entrée + à mi-tension, Rf entre sortie et entrée −", ok: !!a && Math.abs(V(c, a.q.inp) - 4.5) < 0.2 && resBetween(c, a.q.out, a.q.inm).length > 0 },
        { label: "Deux voies arrivent sur l'entrée −", ok: voies.length >= 2 },
        { label: "Masse virtuelle mesurée sur l'entrée − : 4,3 à 4,7 V", ok: !!a && anyMeasureIn(c, a.q.inm, 4.3, 4.7) },
        { label: "Sortie mesurée : 6,6 à 7,3 V", ok: !!a && voies.length >= 2 && anyMeasureIn(c, a.q.out, 6.6, 7.3) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "st-m-ligne", level: 4, chapitre: 4, difficulty: "difficile",
    title: "Le récepteur de ligne", client: "Ton studio · ligne symétrique",
    brief: "La ligne arrive sur deux fils qui portent le même décalage : le chaud (pont 1 kΩ / 2,2 kΩ, environ 6,2 V) et le froid (pont 1 kΩ / 1 kΩ, 4,5 V). Seul l'écart compte. Ampli de différence de gain 2,2 avec un LM358 : 10 kΩ du froid vers l'entrée −, 22 kΩ de l'entrée − à la sortie ; 10 kΩ du chaud vers l'entrée +, 22 kΩ de l'entrée + au rail −. Mesure la sortie : 3,2 à 3,9 V.",
    tips: [
      "Vs = (Rf / R) × (chaud − froid) quand les deux rapports sont égaux : 22 k / 10 k des deux côtés.",
      "Un rapport différent de l'autre côté, et le décalage commun passe à la sortie : la ligne ronfle.",
      "Les ponts de 1 kΩ sont un peu chargés par les 32 kΩ de l'ampli : la sortie est un peu sous 3,7 V.",
    ],
    start: [],
    tray: TRAY([1000, 2200, 4700, 10000, 22000], ["lm358"]),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const rf = a ? resBetween(c, a.q.out, a.q.inm)[0] : undefined, r4 = a ? resBetween(c, a.q.inp, "T-")[0] : undefined;
      const into = (pin: string, not: string) => alive(c, "resistor").find((r) => (n(r.a) === n(pin) || n(r.b) === n(pin)) && n(r.a) !== n(not) && n(r.b) !== n(not));
      const r1 = a ? into(a.q.inm, a.q.out) : undefined, r3 = a ? into(a.q.inp, "T-") : undefined;
      const k1 = rf && r1 ? (rf.ohms ?? 0) / (r1.ohms ?? 1) : 0, k2 = r4 && r3 ? (r4.ohms ?? 0) / (r3.ohms ?? 1) : -1;
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Côté −, R du froid et Rf vers la sortie ; côté +, R du chaud et R vers le rail −", ok: !!rf && !!r1 && !!r4 && !!r3 },
        { label: "Rapports appariés des deux côtés (Rf / R1 = R4 / R3)", ok: k1 > 0 && Math.abs(k1 - k2) <= 0.05 * k1 },
        { label: "Sortie mesurée : 3,2 à 3,9 V", ok: !!a && anyMeasureIn(c, a.q.out, 3.2, 3.9) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "st-m-tonalite", level: 4, chapitre: 7, difficulty: "difficile",
    title: "Le filtre anti-souffle", client: "Ton studio · correcteur de tonalité",
    gen: { wave: { shape: "sine", peak: 0.5, freq: 1000, offset: 4.5, others: [{ shape: "sine", peak: 0.5, freq: 8000 }] }, ohms: 50, label: "Micro · voix 1 kHz + souffle 8 kHz, autour de 4,5 V", at: "j3" },
    scope: true,
    brief: "Le câble jaune amène le micro, déjà centré sur 4,5 V : la voix (1 kHz) et un souffle aigu (8 kHz) de même amplitude, environ 2 V crête à crête au total. Fais un passe-bas actif : une résistance de l'ENTRÉE vers l'entrée + d'un LM358, un condensateur de l'entrée + au rail −, et l'AOP en suiveur. À l'oscilloscope, sur la sortie : 0,6 à 1,3 V crête à crête, centré sur 4,5 V.",
    tips: [
      "fc = 1 / (6,28 × R × C) : 10 kΩ et 10 nF coupent vers 1,6 kHz. La voix passe presque entière, le souffle est divisé par cinq.",
      "Avec 100 nF, la coupure tombe à 160 Hz : la voix est étouffée elle aussi.",
      "Le suiveur isole le filtre : le casque ou l'étage suivant ne déplacent pas la coupure.",
    ],
    start: [],
    tray: TRAY([1000, 10000, 100000], ["lm358"], { caps: [10e-9, 100e-9, 10e-6] }),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const st = c.scope?.stats;
      const onOut = !!a && !!c.scope?.tip && n(c.scope.tip) === n(a.q.out) && !!c.scope.gnd && n(c.scope.gnd) === n("T-");
      return [
        { label: "AOP alimenté, en suiveur", ok: powered(c, a) && !!a && sameNet(c, a.q.out, a.q.inm) },
        { label: "Résistance de l'entrée vers l'entrée +", ok: !!a && resBetween(c, "j3", a.q.inp).length > 0 },
        { label: "Condensateur de l'entrée + au rail −", ok: !!a && alive(c, "capacitor").some((k) => (n(k.a) === n(a.q.inp) && n(k.b) === n("T-")) || (n(k.b) === n(a.q.inp) && n(k.a) === n("T-"))) },
        { label: "Oscilloscope sur la sortie : 0,6 à 1,3 V crête à crête, centré sur 4,5 V", ok: onOut && !!st && st.pp >= 0.6 && st.pp <= 1.3 && Math.abs(st.mean - 4.5) < 0.3 },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "st-m-vumetre", level: 4, chapitre: 8, difficulty: "moyen",
    title: "Le VU-mètre à deux LED", client: "Ton studio · VU-mètre",
    brief: "Le niveau du signal est simulé par un pont de deux 10 kΩ : 4,5 V. Une échelle de trois 10 kΩ entre les rails donne deux seuils, 3 V et 6 V. Les deux AOP du LM358 sont des comparateurs : niveau sur les entrées + (broches 3 et 5), seuil bas sur l'entrée − A (broche 2), seuil haut sur l'entrée − B (broche 6). Sortie A : LED verte avec 1 kΩ ; sortie B : LED rouge avec 1 kΩ. Au niveau de 4,5 V, la verte s'allume, la rouge reste éteinte. Mesure le niveau.",
    tips: [
      "Échelle : rail + → 10 kΩ → seuil haut (6 V) → 10 kΩ → seuil bas (3 V) → 10 kΩ → rail −.",
      "Brochage du LM358 côté B : entrée + broche 5, entrée − broche 6, sortie broche 7 (rangée f).",
      "Pas de contre-réaction : chaque sortie part contre un rail, la LED est franchement allumée ou éteinte.",
    ],
    start: [],
    tray: TRAY([470, 1000, 10000, 22000], ["lm358"], { leds: ["vert", "rouge"] }),
    checks: (c) => {
      const a = amp(c), b = a?.q.b;
      const leds = alive(c, "led");
      const lit = (col: string) => leds.some((p) => p.color === col && c.sim.parts[p.id]?.lit);
      const dark = (col: string) => leds.some((p) => p.color === col) && !lit(col);
      const libre = !!a && !!b && !sameNet(c, a.q.out, a.q.inm) && !sameNet(c, b.out, b.inm) && resBetween(c, a.q.out, a.q.inm).length === 0 && resBetween(c, b.out, b.inm).length === 0;
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Deux comparateurs, sans contre-réaction", ok: libre },
        { label: "Même niveau sur les deux entrées +, deux seuils différents", ok: !!a && !!b && Math.abs(V(c, a.q.inp) - V(c, b.inp)) < 0.05 && Math.abs(V(c, a.q.inm) - V(c, b.inm)) > 1 },
        { label: "LED verte allumée, LED rouge éteinte", ok: lit("vert") && dark("rouge") },
        { label: "Niveau mesuré : 4,3 à 4,7 V", ok: !!a && anyMeasureIn(c, a.q.inp, 4.3, 4.7) },
      ];
    },
    xpPerStar: 80,
  },
  // Échelle complète : une épreuve facile et un sujet facultatif dans chaque section.
  {
    id: "o-m-hysteresis", level: 4, chapitre: 1, difficulty: "difficile",
    title: "Un voyant qui ne papillote pas", client: FAC,
    radio: "Quand la commande traîne près du seuil, le voyant « À l'antenne » papillote. Une résistance de la sortie vers l'entrée + déplace le seuil dès que la sortie bascule : il y a maintenant deux seuils, et le voyant ne tremble plus.",
    brief: "Comparateur sur un LM358 : le seuil de 4,5 V (pont de deux 10 kΩ) est sur l'entrée +, et une 47 kΩ va de la sortie à l'entrée +. La sortie allume une LED rouge avec 470 Ω. Mets l'entrée − au rail − : la sortie monte, mesure le seuil sur l'entrée +. Mets l'entrée − au rail + : la sortie tombe, mesure encore. Les deux seuils sont différents.",
    points: [
      "Câble le seuil : un pont de deux 10 kΩ sur l'entrée +.",
      "Ajoute la résistance de la sortie vers l'entrée + : c'est elle qui crée l'hystérésis.",
      "Entrée − au rail − : mesure le seuil, sortie haute.",
      "Entrée − au rail + : mesure le seuil, sortie basse, et compare.",
    ],
    lecons: ["4.1E", "4.1G"],
    tips: [
      "Sortie haute, la 47 kΩ tire le seuil vers le haut ; sortie basse, elle le tire vers le bas.",
      "L'entrée − est un fil que tu piques au rail − puis au rail + : jamais en l'air.",
      "Mesure : sonde rouge dans la bande de l'entrée + (broche 3), noire sur le rail −.",
    ],
    start: [],
    tray: TRAY([470, 10000, 47000], ["lm358"], { leds: ["rouge"] }),
    checks: (c) => {
      const a = amp(c);
      const vs = a ? vTo0(c, a.q.inp) : [];
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Seuil : un pont sur l'entrée +", ok: !!a && resBetween(c, a.q.inp, "T+").length > 0 && resBetween(c, a.q.inp, "T-").length > 0 },
        { label: "Une résistance de la sortie à l'entrée +", ok: !!a && resBetween(c, a.q.out, a.q.inp).length > 0 },
        { label: "Sortie haute : seuil mesuré à plus de 4,6 V", ok: vs.some((v) => v > 4.6 && v < 6.5) },
        { label: "Sortie basse : seuil mesuré à moins de 4,4 V", ok: vs.some((v) => v < 4.4 && v > 2.5) },
      ];
    },
    xpPerStar: 110,
  },
  {
    id: "o-m-continu", level: 4, chapitre: 2, difficulty: "difficile",
    title: "Ne pas amplifier le continu", client: FAC,
    radio: "Le micro arrive avec une tension continue en plus de la voix. Un préampli de gain 11 l'amplifie elle aussi, et la sortie part en butée. Un condensateur sous R1 règle l'affaire : le continu n'est plus amplifié, la voix garde son gain.",
    brief: "Le micro est joué par un pont 22 kΩ / 3,3 kΩ : 1,2 V de continu sur l'entrée +. Non-inverseur de gain 11 : Rf = 100 kΩ, R1 = 10 kΩ vers le rail −. Mesure la sortie : elle est en butée. Mets ensuite un condensateur de 10 µF en série avec R1, entre R1 et le rail −, et mesure encore : la sortie revient à la tension de l'entrée.",
    points: [
      "Câble le non-inverseur de gain 11 et le pont qui joue le micro.",
      "Mesure la sortie : le continu, multiplié par 11, l'envoie en butée.",
      "Place le condensateur en série avec R1, côté rail −.",
      "Mesure de nouveau : pour le continu, le gain est retombé à 1.",
    ],
    lecons: ["4.2B", "4.2G"],
    tips: [
      "Le condensateur ne laisse pas passer le continu : pour lui, R1 n'existe plus, et le montage devient un suiveur.",
      "Pour la voix, le condensateur est un simple fil : le gain reste 1 + Rf / R1.",
      "L'électrolytique a sa borne + côté R1.",
    ],
    start: [],
    tray: TRAY([3300, 10000, 22000, 100000], ["lm358"], { caps: [100e-9, 10e-6] }),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const vo = a ? vTo0(c, a.q.out) : [];
      const serie = !!a && alive(c, "resistor").some((r) => {
        const x = n(r.a) === n(a.q.inm) ? r.b : n(r.b) === n(a.q.inm) ? r.a : "";
        return !!x && n(x) !== n("T-") && n(x) !== n(a.q.out) && alive(c, "capacitor").some((k) => (n(k.a) === n(x) && n(k.b) === n("T-")) || (n(k.b) === n(x) && n(k.a) === n("T-")));
      });
      return [
        { label: "AOP alimenté, Rf de la sortie à l'entrée −", ok: powered(c, a) && !!a && resBetween(c, a.q.out, a.q.inm).length > 0 },
        { label: "Sans condensateur : sortie mesurée en butée (plus de 7 V)", ok: vo.some((v) => v > 7) },
        { label: "R1 en série avec un condensateur vers le rail −", ok: serie },
        { label: "Avec le condensateur : sortie mesurée entre 1,0 et 1,4 V", ok: serie && vo.some((v) => v >= 1 && v <= 1.4) && !!a && V(c, a.q.out) < 1.5 },
      ];
    },
    xpPerStar: 110,
  },
  {
    id: "st-m-deux-voies", level: 4, chapitre: 3, difficulty: "facile",
    title: "Deux voies sur le même fil", client: "Ton studio · mélangeur",
    radio: "Avant de construire le mélangeur, regarde ce qui se passe sans lui : deux voies reliées au même fil se gênent. Brancher la seconde change le niveau de la première.",
    brief: "La voie A (le rail +) arrive par 10 kΩ sur un fil commun, chargé par 10 kΩ vers le rail − : c'est l'entrée de l'émetteur. Mesure le fil commun. Ajoute la voie B, muette (le rail −), par 4,7 kΩ sur le même fil, et mesure encore : le niveau de A a baissé, alors que tu n'as pas touché à A.",
    points: [
      "Câble la voie A : 10 kΩ du rail + au fil commun.",
      "Charge le fil commun par 10 kΩ vers le rail −, et mesure-le.",
      "Ajoute la voie B : 4,7 kΩ du fil commun au rail −.",
      "Mesure de nouveau le fil commun, et compare.",
    ],
    lecons: ["4.3A"],
    tips: [
      "Sans la voie B : un simple pont de deux 10 kΩ, donc 4,5 V.",
      "Avec la voie B, la 4,7 kΩ se met en parallèle sur la charge : le pont est déséquilibré.",
      "Mesure : sonde rouge sur le fil commun, noire sur le rail −.",
    ],
    start: [],
    tray: TRAY([4700, 10000], []),
    checks: (c) => {
      const n = nets(c.board);
      const ra = alive(c, "resistor").find((r) => (n(r.a) === n("T+")) !== (n(r.b) === n("T+")));
      const bus = ra ? (n(ra.a) === n("T+") ? ra.b : ra.a) : "";
      const vs = bus ? vTo0(c, bus) : [];
      return [
        { label: "Voie A : une résistance du rail + au fil commun", ok: !!ra && n(bus) !== n("T-") },
        { label: "Voie A seule : fil commun mesuré entre 4,2 et 4,8 V", ok: vs.some((v) => v >= 4.2 && v <= 4.8) },
        { label: "Voie B ajoutée : deux résistances du fil commun au rail −", ok: !!bus && resBetween(c, bus, "T-").length >= 2 },
        { label: "Avec la voie B : fil commun mesuré entre 1,8 et 2,6 V", ok: vs.some((v) => v >= 1.8 && v <= 2.6) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "st-m-console", level: 4, chapitre: 3, difficulty: "difficile",
    title: "Le mélangeur complet sur la plaque", client: FAC,
    radio: "Le bus de mixage sort le mélange à l'envers. Le second AOP du boîtier le remet à l'endroit : tu as sur la plaque le mélangeur entier du studio.",
    brief: "AOP A, le bus de mixage : entrée + à 4,5 V (deux 10 kΩ), voie A du rail + par 22 kΩ, voie B du rail − par 10 kΩ, Rf = 10 kΩ. AOP B, l'inverseur de gain −1 autour de 4,5 V : son entrée + sur la même mi-tension, 10 kΩ de la sortie A à l'entrée − B, 10 kΩ de la sortie B à l'entrée − B. Mesure la sortie A, puis la sortie B : elles sont symétriques autour de 4,5 V.",
    points: [
      "Câble le bus de mixage sur l'AOP A, avec ses deux voies.",
      "Relie l'entrée + de l'AOP B à la même mi-tension.",
      "Monte l'AOP B en inverseur de gain −1 : deux 10 kΩ.",
      "Mesure la sortie A, puis la sortie B.",
    ],
    lecons: ["4.3C", "4.3D", "4.3H"],
    tips: [
      "Brochage du LM358 côté B : entrée + broche 5, entrée − broche 6, sortie broche 7 (rangée f).",
      "La sortie A vaut environ 6,9 V : 2,4 V au-dessus de la mi-tension. La sortie B doit être 2,4 V en dessous.",
      "Un seul pont de 4,5 V sert aux deux AOP.",
    ],
    start: [],
    tray: TRAY([10000, 22000], ["lm358"]),
    checks: (c) => {
      const a = amp(c), b = a?.q.b;
      const bus = !!a && resBetween(c, a.q.inm, "T+").length > 0 && resBetween(c, a.q.inm, "T-").length > 0 && resBetween(c, a.q.out, a.q.inm).length > 0;
      const inv = !!a && !!b && resBetween(c, a.q.out, b.inm).length > 0 && resBetween(c, b.out, b.inm).length > 0 && Math.abs(V(c, b.inp) - V(c, a.q.inp)) < 0.05;
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "AOP A : deux voies et Rf sur l'entrée −", ok: bus },
        { label: "AOP B : inverseur attaqué par la sortie A, entrée + à la mi-tension", ok: inv },
        { label: "Sortie A mesurée entre 6,5 et 7,4 V", ok: !!a && anyMeasureIn(c, a.q.out, 6.5, 7.4) },
        { label: "Sortie B mesurée entre 1,6 et 2,5 V", ok: !!b && inv && anyMeasureIn(c, b.out, 1.6, 2.5) },
      ];
    },
    xpPerStar: 120,
  },
  {
    id: "st-m-ecart", level: 4, chapitre: 4, difficulty: "facile",
    title: "L'écart entre deux fils", client: "Ton studio · ligne symétrique",
    radio: "Sur une ligne symétrique, la voix n'est sur aucun des deux fils : elle est dans l'écart entre eux. Tu le vérifies au voltmètre, avant de confier le travail à un AOP.",
    brief: "Deux ponts jouent les deux fils de la ligne : le chaud (1 kΩ en haut, 2,2 kΩ en bas) et le froid (1 kΩ, 1 kΩ). Mesure chaque fil par rapport au rail −, puis mesure directement l'écart : sonde rouge sur le chaud, noire sur le froid.",
    points: [
      "Câble le pont du fil chaud : 1 kΩ en haut, 2,2 kΩ en bas.",
      "Câble le pont du fil froid : deux 1 kΩ.",
      "Mesure chaque fil par rapport au rail −.",
      "Mesure l'écart, d'un fil à l'autre.",
    ],
    lecons: ["4.4A", "4.4B"],
    tips: [
      "Chaud : 9 × 2,2 / 3,2 ≈ 6,2 V. Froid : 4,5 V.",
      "L'écart vaut environ 1,7 V. Les 4,5 V que les deux fils ont en commun ne portent aucune information.",
      "Un voltmètre mesure toujours un écart : il suffit de poser la sonde noire sur l'autre fil.",
    ],
    start: [],
    tray: TRAY([1000, 2200], []),
    checks: (c) => {
      const n = nets(c.board);
      const mids = [...new Set(alive(c, "resistor").filter((r) => (n(r.a) === n("T+")) !== (n(r.b) === n("T+"))).map((r) => n(n(r.a) === n("T+") ? r.b : r.a)))].filter((x) => x !== n("T-") && resBetween(c, x, "T-").length > 0);
      return [
        { label: "Deux ponts entre les rails", ok: mids.length >= 2 },
        { label: "Fil chaud mesuré entre 5,8 et 6,6 V", ok: mids.some((x) => anyMeasureIn(c, x, 5.8, 6.6)) },
        { label: "Fil froid mesuré entre 4,2 et 4,8 V", ok: mids.some((x) => anyMeasureIn(c, x, 4.2, 4.8)) },
        { label: "Écart mesuré d'un fil à l'autre : 1,4 à 2,0 V", ok: c.log.some((m: Measure) => m.mode === "V" && m.power && mids.includes(n(m.red)) && mids.includes(n(m.black)) && Math.abs(m.value) >= 1.4 && Math.abs(m.value) <= 2) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "st-m-commun", level: 4, chapitre: 4, difficulty: "difficile",
    title: "Ce que les deux fils ont en commun", client: FAC,
    radio: "Un bon récepteur de ligne ne sort rien quand ses deux fils portent la même tension. Tu le prouves, puis tu dérègles une résistance pour voir ce qui se met à passer.",
    brief: "Un seul pont de deux 1 kΩ (4,5 V) attaque les deux entrées de l'ampli de différence : 10 kΩ vers l'entrée −, 10 kΩ vers l'entrée +, 22 kΩ de l'entrée + au rail −, et Rf = 22 kΩ. Mesure la sortie : presque rien. Remplace Rf par 10 kΩ : les rapports ne sont plus égaux, mesure encore. Remets enfin 22 kΩ.",
    points: [
      "Câble l'ampli de différence, ses deux entrées sur le même pont.",
      "Rapports égaux : mesure la sortie.",
      "Remplace Rf par 10 kΩ, et mesure de nouveau.",
      "Remets la bonne valeur : la sortie doit retomber.",
    ],
    lecons: ["4.3F", "4.4C"],
    tips: [
      "Les deux entrées voient la même tension : l'écart est nul, la sortie aussi, tant que 22 / 10 est le même des deux côtés.",
      "Avec Rf = 10 kΩ, la tension commune passe en partie : c'est le ronflement d'une ligne mal équilibrée.",
      "Mesure : sonde rouge sur la sortie (broche 1), noire sur le rail −.",
    ],
    start: [],
    tray: TRAY([1000, 10000, 22000], ["lm358"]),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const vo = a ? vTo0(c, a.q.out) : [];
      const src = !!a && alive(c, "resistor").some((r) => {
        const x = n(r.a) === n(a.q.inm) ? r.b : n(r.b) === n(a.q.inm) ? r.a : "";
        return !!x && n(x) !== n(a.q.out) && n(x) !== n("T-") && resBetween(c, x, a.q.inp).length > 0;
      });
      const rf = a ? resBetween(c, a.q.out, a.q.inm)[0] : undefined, r4 = a ? resBetween(c, a.q.inp, "T-")[0] : undefined;
      return [
        { label: "AOP alimenté, Rf de la sortie à l'entrée −", ok: powered(c, a) && !!rf },
        { label: "Les deux entrées prennent la même tension, chacune par sa résistance", ok: src },
        { label: "Rapports égaux : sortie mesurée sous 0,3 V", ok: src && vo.some((v) => v >= 0 && v < 0.3) },
        { label: "Rapports inégaux : sortie mesurée à plus de 1 V", ok: src && vo.some((v) => v > 1) },
        { label: "À la fin, les rapports sont de nouveau égaux", ok: src && !!rf && !!r4 && rf.ohms === r4.ohms && c.board.power && !!a && V(c, a.q.out) < 0.3 },
      ];
    },
    xpPerStar: 110,
  },
  {
    id: "st-m-sallen", level: 4, chapitre: 7, difficulty: "difficile",
    title: "Le Sallen et Key sur la plaque", client: FAC,
    gen: { wave: { shape: "sine", peak: 0.5, freq: 1000, offset: 4.5, others: [{ shape: "sine", peak: 0.5, freq: 8000 }] }, ohms: 50, label: "Micro · voix 1 kHz + souffle 8 kHz, autour de 4,5 V", at: "j3" },
    scope: true,
    radio: "Un filtre simple abîme un peu la voix pour diviser le souffle par cinq. Le filtre de Sallen et Key coupe deux fois plus raide : la voix passe entière, et le souffle est divisé par dix.",
    brief: "Le câble jaune amène le micro, centré sur 4,5 V : la voix (1 kHz) et un souffle aigu (8 kHz) de même amplitude. Filtre de Sallen et Key autour d'un LM358 en suiveur : deux résistances égales en série, de l'ENTRÉE à l'entrée + ; un condensateur de 22 nF de leur point milieu à la sortie ; un condensateur de 10 nF de l'entrée + au rail −. Choisis les résistances pour couper vers 2,3 kHz. À l'oscilloscope, sur la sortie : 0,95 à 1,2 V crête à crête, centré sur 4,5 V.",
    points: [
      "Monte le LM358 en suiveur.",
      "Place les deux résistances égales en série, de l'entrée à l'entrée +.",
      "Place le 22 nF du point milieu à la sortie, le 10 nF de l'entrée + au rail −.",
      "Choisis les résistances pour la coupure, et regarde la sortie à l'oscilloscope.",
    ],
    lecons: ["4.7C", "4.7D"],
    tips: [
      "fc = 1 / (6,28 × R × √(C1 × C2)) : avec 22 nF et 10 nF, √(C1 × C2) ≈ 15 nF.",
      "4,7 kΩ donnent 2,3 kHz ; 10 kΩ donnent 1,1 kHz et entament la voix.",
      "C'est le condensateur qui revient de la sortie qui redresse la courbe juste avant la coupure.",
    ],
    start: [],
    tray: TRAY([4700, 10000], ["lm358"], { caps: [10e-9, 22e-9, 100e-9] }),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const st = c.scope?.stats;
      const caps = alive(c, "capacitor");
      const cap = (x: string, y: string) => caps.some((k) => (n(k.a) === n(x) && n(k.b) === n(y)) || (n(k.b) === n(x) && n(k.a) === n(y)));
      const r1 = alive(c, "resistor").find((r) => (n(r.a) === n("j3")) !== (n(r.b) === n("j3")));
      const mid = r1 ? (n(r1.a) === n("j3") ? r1.b : r1.a) : "";
      const chain = !!a && !!r1 && n(mid) !== n(a.q.inp) && resBetween(c, mid, a.q.inp).length > 0;
      const onOut = !!a && !!c.scope?.tip && n(c.scope.tip) === n(a.q.out) && !!c.scope.gnd && n(c.scope.gnd) === n("T-");
      return [
        { label: "AOP alimenté, en suiveur", ok: powered(c, a) && !!a && sameNet(c, a.q.out, a.q.inm) },
        { label: "Deux résistances en série de l'entrée à l'entrée +", ok: chain },
        { label: "Un condensateur du point milieu à la sortie, un autre de l'entrée + au rail −", ok: chain && !!a && cap(mid, a.q.out) && cap(a.q.inp, "T-") },
        { label: "Oscilloscope sur la sortie : 0,95 à 1,2 V crête à crête, centré sur 4,5 V", ok: chain && onOut && !!st && st.pp >= 0.95 && st.pp <= 1.2 && Math.abs(st.mean - 4.5) < 0.3 },
      ];
    },
    xpPerStar: 120,
  },
  {
    id: "st-m-diode", level: 4, chapitre: 8, difficulty: "facile",
    title: "Ce que la diode garde pour elle", client: "Ton studio · VU-mètre",
    radio: "Pour lire le niveau, il faut d'abord redresser le signal. Une diode seule le fait, mais elle garde 0,7 V au passage : sur un petit signal, il ne reste presque rien. Tu mesures ce qu'elle prend.",
    brief: "Un pont 10 kΩ / 2,2 kΩ joue un signal d'environ 1,5 V. Fais-le passer par une diode vers une charge de 10 kΩ reliée au rail −. Mesure la tension avant la diode, puis après : note ce qu'elle a gardé.",
    points: [
      "Câble le pont : 10 kΩ en haut, 2,2 kΩ en bas.",
      "Place la diode, anode sur le pont, cathode (bague) vers la charge.",
      "Relie la cathode au rail − par 10 kΩ.",
      "Mesure avant la diode, puis après.",
    ],
    lecons: ["4.8A"],
    tips: [
      "Une diode au silicium garde environ 0,7 V dès qu'elle conduit.",
      "Sur un signal de 0,2 V, il ne passerait rien du tout : c'est pour cela que le VU-mètre redresse avec un AOP.",
      "Mesures : sonde rouge avant la diode, puis après, noire sur le rail −.",
    ],
    start: [],
    tray: TRAY([2200, 10000], [], { diodes: true }),
    checks: (c) => {
      const n = nets(c.board);
      const d = alive(c, "diode").find((x) => resBetween(c, x.a, "T+").length > 0 && resBetween(c, x.a, "T-").length > 0);
      const vin = d ? vTo0(c, d.a) : [], vout = d ? vTo0(c, d.b) : [];
      return [
        { label: "Diode : anode sur le pont", ok: !!d },
        { label: "Charge de la cathode au rail −", ok: !!d && n(d.b) !== n("T-") && resBetween(c, d.b, "T-").length > 0 },
        { label: "Tension mesurée avant la diode (1,2 à 1,8 V)", ok: vin.some((v) => v >= 1.2 && v <= 1.8) },
        { label: "Tension mesurée après : 0,4 à 0,8 V de moins", ok: vin.some((i) => i >= 1.2 && vout.some((o) => i - o >= 0.4 && i - o <= 0.8)) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "st-m-sans-seuil", level: 4, chapitre: 8, difficulty: "difficile",
    title: "Redresser sans seuil, sur la plaque", client: FAC,
    radio: "La diode du VU-mètre passe dans la boucle d'un AOP. L'AOP monte sa sortie d'autant qu'il faut pour que la charge reçoive exactement la tension d'entrée : le seuil de la diode ne compte plus.",
    brief: "Un pont 10 kΩ / 1 kΩ donne environ 0,8 V sur l'entrée + d'un LM358. Sa sortie va vers une charge de 10 kΩ à travers une diode, cathode côté charge. La boucle est reprise après la diode : la cathode revient sur l'entrée −. Mesure l'entrée +, la charge, puis la sortie de l'AOP.",
    points: [
      "Câble le pont de 0,8 V sur l'entrée +.",
      "Place la diode de la sortie vers la charge, cathode côté charge.",
      "Reprends la boucle après la diode : cathode vers l'entrée −.",
      "Mesure l'entrée +, la charge, puis la sortie de l'AOP.",
    ],
    lecons: ["4.8B"],
    tips: [
      "La charge recopie l'entrée au millivolt près : la diode est dans la boucle.",
      "La sortie de l'AOP, elle, est 0,7 V plus haut : c'est lui qui paie le seuil.",
      "Le LM358 travaille jusqu'à 0 V en entrée : il convient sur la pile seule.",
    ],
    start: [],
    tray: TRAY([1000, 10000], ["lm358"], { diodes: true }),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const d = a ? alive(c, "diode").find((x) => n(x.a) === n(a.q.out)) : undefined;
      const boucle = !!a && !!d && n(d.b) === n(a.q.inm) && n(d.b) !== n(a.q.out) && resBetween(c, d.b, "T-").length > 0;
      const vi = a ? vTo0(c, a.q.inp) : [], vl = d ? vTo0(c, d.b) : [], vo = a ? vTo0(c, a.q.out) : [];
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Diode de la sortie vers la charge, boucle reprise sur la cathode", ok: boucle },
        { label: "Entrée + mesurée (0,6 à 1,0 V)", ok: vi.some((v) => v >= 0.6 && v <= 1) },
        { label: "La charge recopie l'entrée à 0,05 V près", ok: boucle && vi.some((i) => i >= 0.6 && vl.some((l) => Math.abs(i - l) < 0.05)) },
        { label: "Sortie de l'AOP mesurée : 0,4 à 0,9 V plus haut", ok: boucle && vl.some((l) => vo.some((o) => o - l >= 0.4 && o - l <= 0.9)) },
      ];
    },
    xpPerStar: 110,
  },
  {
    id: "o-m-cadence", level: 4, chapitre: 9, difficulty: "facile",
    title: "Régler la cadence du clignotant", client: "Ton studio · oscillateur de test",
    radio: "Le voyant « Enregistrement » est déjà câblé, mais il clignote trop lentement. Sa cadence ne tient qu'à une résistance et un condensateur : à toi de la doubler.",
    brief: "L'oscillateur est monté : trois 100 kΩ placent les seuils, une 100 kΩ va de la sortie à l'entrée −, un 10 µF de l'entrée − au rail −. Période ≈ 1,39 × R × C, soit 1,4 s. Remplace la résistance qui charge le condensateur pour clignoter au moins deux fois plus vite, mets sous tension et laisse tourner.",
    points: [
      "Repère la résistance qui va de la sortie à l'entrée − : c'est elle qui charge le condensateur.",
      "Calcule la valeur qui divise la période par deux, ou plus.",
      "Remplace-la, sans toucher aux trois résistances des seuils.",
      "Mets sous tension et compte les éclats.",
    ],
    lecons: ["4.9B", "4.9C"],
    tips: [
      "Période ≈ 1,39 × R × C : avec 47 kΩ et 10 µF, 0,65 s.",
      "Les trois 100 kΩ de l'entrée + fixent les seuils, pas la cadence.",
      "La résistance à changer est en colonnes 10 et 11, rangée d.",
    ],
    start: [
      { id: "u", kind: "opamp", a: "e10", b: "f10", op: "lm358" },
      { id: "vp", kind: "wire", a: "j10", b: "T+:10", wire: "#d33" },
      { id: "vn", kind: "wire", a: "a13", b: "T-:13", wire: "#222" },
      { id: "ra", kind: "resistor", a: "T+:14", b: "a12", ohms: 100000 },
      { id: "rb", kind: "resistor", a: "b12", b: "T-:15", ohms: 100000 },
      { id: "rc", kind: "resistor", a: "c12", b: "c10", ohms: 100000 },
      { id: "rt", kind: "resistor", a: "d10", b: "d11", ohms: 100000 },
      { id: "c", kind: "capacitor", a: "c11", b: "T-:11", farads: 10e-6 },
      { id: "rl", kind: "resistor", a: "a10", b: "a5", ohms: 1000 },
      { id: "d", kind: "led", a: "b5", b: "T-:4", color: "vert" },
    ],
    tray: TRAY([22000, 47000, 100000], []),
    checks: (c) => {
      const a = amp(c), n = nets(c.board);
      const rt = a ? resBetween(c, a.q.out, a.q.inm) : [];
      return [
        { label: "Une résistance de 47 kΩ au plus de la sortie à l'entrée −", ok: rt.length === 1 && (rt[0].ohms ?? 0) <= 47000 },
        { label: "Seuils intacts : trois résistances sur l'entrée +", ok: !!a && resBetween(c, a.q.inp, "T+").length > 0 && resBetween(c, a.q.inp, "T-").length > 0 && resBetween(c, a.q.inp, a.q.out).length > 0 },
        { label: "Condensateur toujours sur l'entrée −", ok: !!a && alive(c, "capacitor").some((k) => [n(k.a), n(k.b)].includes(n(a.q.inm))) },
        { label: "Au moins quatre éclats", ok: (c.events?.blinks ?? 0) >= 4 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "st-m-depannage", level: 4, chapitre: 10, difficulty: "difficile",
    title: "Le préampli en panne, sans schéma", client: FAC,
    radio: "Dernier contrôle du studio : ce préampli devait multiplier par 3 la tension du micro. Sa sortie reste collée en haut. Deux erreurs sont sur la plaque, et personne ne te dit lesquelles.",
    brief: "Le pont 22 kΩ / 3,3 kΩ donne 1,2 V sur l'entrée +. Le préampli non inverseur devait sortir environ 3,8 V (gain 3,2 : Rf = 22 kΩ, R1 = 10 kΩ). Trouve les deux erreurs au voltmètre, corrige-les, puis mesure l'entrée + et la sortie : 3,4 à 4,2 V.",
    points: [
      "Mesure les deux entrées : dans un montage bouclé qui travaille, elles sont à la même tension.",
      "Suis la résistance de retour : sur quelle entrée revient-elle ?",
      "Vérifie les valeurs : le gain doit être 1 + Rf / R1.",
      "Corrige, puis mesure l'entrée + et la sortie.",
    ],
    lecons: ["4.1I", "4.2B", "4.10H"],
    tips: [
      "Un retour qui arrive sur l'entrée + pousse la sortie dans le sens où elle va déjà : elle part en butée et y reste.",
      "Un gain trop grand envoie lui aussi la sortie en butée : compare R1 à ce qu'annonce l'énoncé.",
    ],
    start: [
      { id: "u", kind: "opamp", a: "e10", b: "f10", op: "lm358" },
      { id: "vp", kind: "wire", a: "j10", b: "T+:10", wire: "#d33" },
      { id: "vn", kind: "wire", a: "a13", b: "T-:13", wire: "#222" },
      { id: "r1", kind: "resistor", a: "T+:14", b: "a12", ohms: 22000 },
      { id: "r2", kind: "resistor", a: "b12", b: "T-:15", ohms: 3300 },
      { id: "rf", kind: "resistor", a: "a10", b: "c12", ohms: 22000 },
      { id: "rg", kind: "resistor", a: "b11", b: "T-:8", ohms: 1000 },
    ],
    tray: TRAY([1000, 10000, 22000], []),
    checks: (c) => {
      const a = amp(c);
      return [
        { label: "AOP alimenté", ok: powered(c, a) },
        { label: "Le retour arrive sur l'entrée −, et plus sur l'entrée +", ok: !!a && resBetween(c, a.q.out, a.q.inm).length > 0 && resBetween(c, a.q.out, a.q.inp).length === 0 },
        { label: "Entrée + mesurée entre 1,0 et 1,4 V", ok: !!a && anyMeasureIn(c, a.q.inp, 1, 1.4) },
        { label: "Sortie mesurée entre 3,4 et 4,2 V", ok: !!a && anyMeasureIn(c, a.q.out, 3.4, 4.2) && V(c, a.q.out) < 4.3 },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 120,
  },
  {
    id: "st-m-rail", level: 4, chapitre: 5, difficulty: "moyen",
    title: "Le rail à rail à sa place", client: "Studio de la radio",
    radio: "L'enregistreur de reportage a une petite carte qui vit sur 5 V. Son signal monte presque jusqu'à ce rail : il faut un AOP qui le suive jusque-là, et qui ne claque pas.",
    brief: "Fabrique un rail de 5,1 V avec une résistance de 470 Ω et une zener, et alimente le MCP6002 par ce rail, jamais par la pile. Monte-le en suiveur. Un pont 1 kΩ / 10 kΩ depuis le rail de 5,1 V donne une entrée vers 4,6 V : mesure l'entrée + puis la sortie, elles doivent se suivre à 0,1 V près.",
    points: [
      "Rail de 5,1 V : 470 Ω depuis le rail +, puis la zener vers le rail −, bague du côté de la résistance.",
      "MCP6002 : broche 8 sur le rail de 5,1 V, broche 4 au rail −.",
      "Suiveur : la sortie (broche 1) reliée à l'entrée − (broche 2).",
      "Entrée : un pont 1 kΩ en haut, 10 kΩ en bas, depuis le rail de 5,1 V, sur l'entrée + (broche 3).",
      "Mesure l'entrée + puis la sortie, pointe noire sur le rail −.",
    ],
    lecons: ["4.5F", "4.4G", "6I"],
    tips: [
      "Le MCP6002 ne supporte que 6 V : sur la pile de 9 V il claque. La zener de 5,1 V lui fait son rail.",
      "Rail à rail : son entrée et sa sortie vont presque d'un rail à l'autre. Un LM358 sur ce même rail s'arrêterait vers 3,6 V.",
      "La zener de 3,3 V donne un rail trop bas pour l'entrée demandée.",
    ],
    start: [],
    tray: TRAY([470, 1000, 10000], ["mcp6002", "lm358"], { zeners: [3.3, 5.1] }),
    checks: (c) => {
      const a = amp(c, "mcp6002");
      const n = nets(c.board);
      const z = alive(c, "diode").find((d) => d.zener && n(d.a) === n("T-"));
      const vp = a ? V(c, a.q.vp) : 0;
      const vin = a ? vTo0(c, a.q.inp) : [], vout = a ? vTo0(c, a.q.out) : [];
      return [
        { label: "Un rail de 4,6 à 5,6 V tenu par la zener", ok: !!z && c.board.power && V(c, z.b) >= 4.6 && V(c, z.b) <= 5.6 },
        { label: "MCP6002 alimenté par ce rail, broche 4 au rail −", ok: !!a && !!z && n(a.q.vp) === n(z.b) && n(a.q.vn) === n("T-") && vp <= 5.6 },
        { label: "Monté en suiveur : sortie reliée à l'entrée −", ok: !!a && sameNet(c, a.q.out, a.q.inm) },
        { label: "Entrée + mesurée à plus de 4,2 V", ok: vin.some((v) => v >= 4.2) },
        { label: "La sortie suit l'entrée à 0,1 V près", ok: vin.some((i) => i >= 4.2 && vout.some((o) => Math.abs(o - i) <= 0.1)) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 80,
  },
];

for (const m of MONTAGES_AOP) { const f = MONTAGES_STUDIO[m.id]; if (f) Object.assign(m, f); Object.assign(m, SUJETS_MONTAGES[m.id]); }
// Cartes en panne (v4.144) : des montages réussis du niveau, livrés avec des pièces fautives.
MONTAGES_AOP.push(...cartesPanne(CARTES_4, MONTAGES_AOP));
