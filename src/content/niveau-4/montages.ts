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

const TRAY = (resistors: number[], opamps: Q8[], extra: Partial<Montage["tray"]> = {}): Montage["tray"] => ({ resistors, leds: [], opamps, ...extra });

export const MONTAGES_AOP: Montage[] = [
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
];

for (const m of MONTAGES_AOP) { const f = MONTAGES_STUDIO[m.id]; if (f) Object.assign(m, f); Object.assign(m, SUJETS_MONTAGES[m.id]); }
