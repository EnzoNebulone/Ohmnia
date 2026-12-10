/**
 * Niveau 2 · L'ampli de la radio : les missions de schéma ajoutées pour que chaque module de l'ampli
 * (sourdine, anti-ploc, tampon, paire différentielle, boucle, limitation, dépannage) ait son épreuve,
 * et la certification : assembler l'ampli complet, du signal de la radio au haut-parleur de 8 Ω.
 */
import type { ConceptionMission, Ctx } from "./conceptions";
import { bjtPins as pins, simulate, type Pt, type Sheet, type SPart } from "./schema";
import { XP, ampSource, allClosed, chk, dcAcross, fV, fmA, fr, gainChecks, near, scopeTrace, tail, withBeta } from "./conceptions-bjt";

/** La tension aux bornes d'un composant, interrupteurs dans l'état donné. */
function across(c: Ctx, id: string, closed: Record<string, boolean>, sheet: Sheet = c.sheet): number {
  const p = sheet.parts.find((x) => x.id === id)!;
  const probe: Sheet = { parts: [...sheet.parts, { id: "__v", kind: "voltmetre", a: p.a, b: p.b }] };
  return simulate(probe, c.v.volts, { closed }).volts.__v ?? 0;
}
const allOpen = (c: Ctx) => Object.fromEntries(c.of("inter").map((p) => [p.id, false]));
/** Une résistance relie-t-elle ces deux nœuds ? */
const resBetween = (c: Ctx, a: string, b: string) => c.of("resistance").some((r) => { const x = c.node(r.a), y = c.node(r.b); return (x === a && y === b) || (x === b && y === a); });
/** Tension d'un point par rapport au − de la pile. */
function nodeV(c: Ctx, at: Pt): number {
  const pile = c.of("pile")[0];
  if (!pile) return 0;
  const probe: Sheet = { parts: [...c.sheet.parts, { id: "__v", kind: "voltmetre", a: at, b: pile.b }] };
  return simulate(probe, c.v.volts).volts.__v ?? 0;
}
/** Amplitude crête du courant alternatif dans un composant, une fois le régime établi. */
function acPeakMA(xs: number[]): number {
  const t = tail(xs);
  const mean = t.reduce((s, x) => s + x, 0) / Math.max(1, t.length);
  return Math.max(0, ...t.map((x) => Math.abs(x - mean)));
}
/** Corrélation de la sortie avec le signal d'entrée (sinus à la fréquence f) : positive si elle est en phase. */
function phase(t: number[], v: number[], f: number): number {
  const tt = tail(t), vv = tail(v);
  const mean = vv.reduce((s, x) => s + x, 0) / Math.max(1, vv.length);
  return vv.reduce((s, x, k) => s + (x - mean) * Math.sin(2 * Math.PI * f * tt[k]), 0);
}

export const AMPLI_CONCEPTIONS: ConceptionMission[] = [
  // ——— Section 2 · L'interrupteur : sourdine et anti-ploc ———
  {
    id: "a-sourdine", level: 2, chapitre: 2, title: "Le bouton marche du préampli", client: "Ton ampli · sourdine", difficulty: "moyen",
    radio: "Le préampli ne doit être alimenté que quand tu appuies sur « marche ». Un PNP côté haut coupe le + sans toucher à la masse commune de l'ampli.",
    brief: (v) => `Le préampli (module de ${v.load} Ω) ne reçoit la pile de ${v.volts} V que quand le bouton est fermé. Un PNP BC557 côté haut : émetteur au +, le module dans son collecteur. Le bouton tire la base vers la masse à travers une résistance ; une autre résistance, entre base et émetteur, bloque le PNP au repos.`,
    specs: (v) => [`Bouton fermé : le module reçoit au moins ${fV(v.volts - 0.4, 1)}.`, "Bouton ouvert : le module reçoit moins de 0,2 V.", "Le bouton porte 5 mA au plus.", "Une résistance entre la base et l'émetteur du PNP."],
    palette: { charge: true, voltmetre: true, pnp: 1, pnpRef: "BC557", inter: 1, resistances: 2 }, need: { pnp: 1, inter: 1, charge: 1 }, minR: 2, logics: [() => ({})],
    hint: "Un PNP conduit quand sa base est tirée sous son émetteur de 0,65 V.",
    variants: [{ volts: 9, min: 0, max: 0, load: 330 }, { volts: 12, min: 0, max: 0, load: 470 }, { volts: 6, min: 0, max: 0, load: 220 }],
    extra: (c) => {
      const rl = c.of("charge")[0], q = c.of("pnp")[0];
      const on = Math.abs(across(c, rl.id, allClosed(c))), off = Math.abs(across(c, rl.id, allOpen(c)));
      const s = c.dc({ closed: allClosed(c) });
      const ib = Math.max(0, ...c.of("inter").map((p) => Math.abs(s.currents[p.id] ?? 0)));
      const pull = resBetween(c, c.node(q.a), c.node(pins(q).e));
      return [
        chk(on >= c.v.volts - 0.4, `Bouton fermé : le module reçoit ${fV(on)}.`, `Bouton fermé : le module ne reçoit que ${fV(on)}. Le PNP doit être saturé : émetteur au +, module dans le collecteur, base tirée vers la masse.`),
        chk(off < 0.2, "Bouton ouvert : le module est éteint.", `Bouton ouvert : le module reçoit encore ${fV(off)}.`),
        chk(ib <= 5, `Le bouton porte ${fmA(ib)}.`, `Le bouton porte ${fmA(ib)} : augmente la résistance de base.`),
        chk(pull, "La résistance base-émetteur bloque le PNP au repos.", "Ajoute une résistance entre la base et l'émetteur : sans elle, une base en l'air peut laisser passer un peu de courant.", false),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "a-anti-ploc", level: 2, chapitre: 2, title: "Le relais anti-ploc", client: "Épreuve du module · Sourdine et anti-ploc", difficulty: "difficile",
    radio: "À la mise sous tension, l'ampli fait « ploc » dans le haut-parleur. Le relais qui branche le haut-parleur doit attendre que tout soit stable.",
    brief: (v) => `La bobine du relais (${v.volts} V) est dans le collecteur d'un NPN. À la mise sous tension, le transistor doit rester bloqué un moment, puis saturer : une résistance charge un condensateur, qui ouvre peu à peu la base. Une diode de roue libre protège le transistor.`,
    specs: (v) => ["20 ms après la mise sous tension, la bobine reçoit moins de 20 % de son courant.", `Au bout de ${fr(v.p!.t)} s, elle en reçoit au moins 75 %.`, "Une diode de roue libre aux bornes de la bobine, cathode côté +.", "Le retard : R vers le +, C vers la masse, puis une résistance vers la base."],
    palette: { bobine: 1, npn: 1, npnRef: "BC547", diode: 1, condensateur: 1, resistances: 3 }, need: { bobine: 1, npn: 1, diode: 1, condensateur: 1 }, minR: 1,
    time: (v) => ({ tEnd: v.p!.t, dt: 1e-3 }),
    variants: [{ volts: 12, min: 0, max: 0, p: { t: 0.5 } }, { volts: 9, min: 0, max: 0, p: { t: 0.5 } }, { volts: 6, min: 0, max: 0, p: { t: 0.6 } }],
    extra: (c) => {
      const sim = c.time();
      const l = c.of("bobine")[0], d = c.of("diode")[0];
      const nominal = (c.v.volts / (l.ohms ?? 50)) * 1000;
      const i = sim.mA(l.id).map(Math.abs);
      const k20 = sim.t.findIndex((t) => t >= 0.02);
      const early = i[k20] ?? 0, late = i[i.length - 1] ?? 0;
      const para = !!d && new Set([c.node(d.a), c.node(d.b)]).size === 2 && [c.node(d.a), c.node(d.b)].every((n) => n === c.node(l.a) || n === c.node(l.b));
      return [
        chk(early < 0.2 * nominal, `20 ms après la mise sous tension : ${fmA(early)}, le relais attend.`, `20 ms après la mise sous tension, la bobine reçoit déjà ${fmA(early)} : le relais colle tout de suite. Agrandis R ou C sur la base.`),
        chk(late >= 0.75 * nominal, `Au bout de ${fr(c.v.p!.t)} s : ${fmA(late)}, le relais a collé.`, `Au bout de ${fr(c.v.p!.t)} s, la bobine ne reçoit que ${fmA(late)} : le retard est trop long, ou le courant de base trop faible pour saturer.`),
        chk(para, "La diode de roue libre est aux bornes de la bobine.", "La diode doit être branchée aux bornes de la bobine, cathode côté +."),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 3 · Le suiveur : le tampon d'entrée ———
  {
    id: "a-tampon", level: 2, chapitre: 3, title: "Le tampon entre la radio et l'ampli", client: "Épreuve du module · Tampon d'entrée", difficulty: "difficile",
    radio: "Le détecteur de ta radio ne fournit presque pas de courant. Un suiveur d'émetteur le relaie sans le charger, et attaque l'étage suivant.",
    brief: (v) => `Le générateur joue le détecteur : ${fV(v.p!.vin)} crête, 1 kHz, mais il ne doit pas débiter plus de ${fr(v.p!.imax, 2)} mA. L'étage suivant (le module, ${v.load} Ω) se branche sur l'émetteur d'un suiveur. Liaison par condensateur, pont de base.`,
    specs: (v) => ["Sur le module, au moins 90 % de l'amplitude d'entrée.", `Le générateur débite au plus ${fr(v.p!.imax, 2)} mA crête : le pont doit rester léger.`, "Pas d'écrêtage : émetteur au repos vers le milieu de la pile.", "Oscilloscope aux bornes du module."],
    palette: { secteur: ampSource("Détecteur"), piles: 1, npn: 1, npnRef: "BC547", resistances: 2, condensateur: 1, charge: true, oscillo: 1 },
    need: { pile: 1, gbf: 1, npn: 1, condensateur: 1, charge: 1, oscillo: 1 }, minR: 2,
    time: () => ({ tEnd: 0.004, dt: 2e-5, dcStart: true }),
    variants: [{ volts: 9, min: 0, max: 0, load: 470, p: { vin: 0.5, imax: 0.1 } }, { volts: 12, min: 0, max: 0, load: 1000, p: { vin: 1, imax: 0.1 } }, { volts: 9, min: 0, max: 0, load: 220, p: { vin: 0.3, imax: 0.15 } }],
    extra: (c) => {
      const sim = c.time();
      const m = scopeTrace(sim);
      if (!m) return [chk(false, "", "Branche l'oscilloscope aux bornes du module.")];
      const g = m.pp / (2 * c.v.p!.vin);
      const up = m.max - m.mean, down = m.mean - m.min;
      const sym = up > 0 && down > 0 && Math.min(up, down) / Math.max(up, down) > 0.8;
      const gen = c.of("gbf")[0];
      const ig = gen ? acPeakMA(sim.mA(gen.id)) : 0;
      return [
        chk(g >= 0.9, `Le module reçoit ${fr(g * 100, 0)} % du signal.`, `Le module ne reçoit que ${fr(g * 100, 0)} % du signal : le module doit être dans l'émetteur, le collecteur au +.`),
        chk(ig <= c.v.p!.imax, `Le détecteur ne débite que ${fr(ig, 3)} mA crête.`, `Le détecteur débite ${fr(ig, 3)} mA crête : ton pont de base le charge trop. Prends des résistances plus grandes.`),
        chk(sym, "Le signal n'est pas écrêté.", "Le signal est écrêté d'un côté : place l'émetteur au repos vers le milieu de la pile.", false),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 6 · Le différentiel : l'entrée de l'ampli ———
  {
    id: "a-diff-repos", level: 2, chapitre: 6, title: "La paire au repos", client: "Ton ampli · entrée", difficulty: "moyen",
    radio: "L'entrée de l'ampli compare le signal de la radio à ce qui sort de l'ampli. Avant tout signal, la paire doit être équilibrée.",
    brief: (v) => `Deux NPN, émetteurs reliés, une résistance de queue vers la masse, sur la pile de ${v.volts} V. Chaque base est tenue à mi-pile par son propre pont, un RC dans chaque collecteur. Au repos, la queue tire ${fr(v.p!.it)} mA, partagés à égalité.`,
    specs: (v) => [`Courant de queue : ${fr(v.p!.it)} mA à 15 % près (les deux collecteurs ensemble).`, "Les deux transistors conduisent le même courant, à 5 % près.", `Collecteurs au repos entre 40 et 75 % de la pile, au-dessus de la masse.`, "Rappel : les émetteurs sont 0,65 V sous les bases."],
    palette: { piles: 1, npn: 2, npnRef: "BC547", resistances: 7 }, need: { pile: 1, npn: 2 }, minR: 5, logics: [() => ({})],
    variants: [{ volts: 9, min: 0, max: 0, p: { it: 1 } }, { volts: 12, min: 0, max: 0, p: { it: 2 } }, { volts: 6, min: 0, max: 0, p: { it: 0.5 } }],
    extra: (c) => {
      const s = c.dc();
      const [a, b] = s.bjts;
      const [qa, qb] = c.of("npn");
      if (!a || !b) return [chk(false, "", "Il faut deux transistors qui conduisent.")];
      const it = a.icMA + b.icMA, want = c.v.p!.it;
      const same = Math.min(a.icMA, b.icMA) > 0.05 && Math.min(a.icMA, b.icMA) / Math.max(a.icMA, b.icMA) > 0.95;
      const va = nodeV(c, pins(qa).c), vb = nodeV(c, pins(qb).c);
      const inRange = [va, vb].every((x) => x >= 0.4 * c.v.volts && x <= 0.75 * c.v.volts);
      return [
        chk(near(it, want, 0.15), `Courant de queue : ${fmA(it)}.`, `Courant de queue : ${fmA(it)} au lieu de ${fmA(want)}. Rqueue ≈ (VB − 0,65) / I.`),
        chk(same, `Les deux transistors conduisent ${fmA(a.icMA)} et ${fmA(b.icMA)}.`, `Courants : ${fmA(a.icMA)} et ${fmA(b.icMA)}. Même pont sur chaque base, même RC sur chaque collecteur, émetteurs reliés.`),
        chk(inRange, `Collecteurs à ${fV(va, 1)} et ${fV(vb, 1)} : la paire a de la marge.`, `Collecteurs à ${fV(va, 1)} et ${fV(vb, 1)} : vise entre ${fV(0.4 * c.v.volts, 1)} et ${fV(0.75 * c.v.volts, 1)} avec RC.`),
      ];
    },
    xpPerStar: XP.moyen,
  },
  {
    id: "a-diff", level: 2, chapitre: 6, title: "L'entrée différentielle", client: "Épreuve du module · Entrée différentielle", difficulty: "difficile",
    radio: "Le signal de la radio entre d'un côté de la paire ; l'autre côté recevra plus tard le retour de l'ampli. Ici, il est à la masse.",
    brief: (v) => `Paire différentielle sur la pile de ${v.volts} V, chaque base tenue à mi-pile par son pont, une résistance de queue vers la masse. Le signal (${fr(v.p!.vin * 1000)} mV crête) entre sur la base de gauche par un condensateur ; la base de droite ne reçoit que son pont. Sur le collecteur de droite, la sortie doit être en phase avec l'entrée et ${v.p!.gain} fois plus grande. Une petite résistance dans chaque émetteur élargit la plage linéaire.`,
    specs: (v) => [`Gain mesuré : ${v.p!.gain} à 20 % près (G ≈ RC / (2 (RE + re))).`, "Sortie sur le collecteur de droite, en phase avec l'entrée.", "Pas d'écrêtage.", "Oscilloscope : pointe sur le collecteur de droite, pince à la masse."],
    palette: { secteur: (v) => ({ label: `Signal ${fr(v.p!.vin * 1000)} mV crête, 1 kHz`, wave: { shape: "sine" as const, peak: v.p!.vin, freq: 1000 } }), piles: 1, npn: 2, npnRef: "BC547", resistances: 9, condensateur: 1, oscillo: 1 },
    need: { pile: 1, gbf: 1, npn: 2, condensateur: 1, oscillo: 1 }, minR: 5,
    time: () => ({ tEnd: 0.004, dt: 2e-5, dcStart: true }),
    variants: [{ volts: 9, min: 0, max: 0, p: { vin: 0.02, gain: 10 } }, { volts: 12, min: 0, max: 0, p: { vin: 0.02, gain: 15 } }, { volts: 9, min: 0, max: 0, p: { vin: 0.05, gain: 6 } }],
    extra: (c) => {
      const sim = c.time();
      const s = sim.scopes[0];
      const m = scopeTrace(sim);
      if (!s || !m) return [chk(false, "", "Branche l'oscilloscope sur le collecteur de droite.")];
      const g = m.pp / (2 * c.v.p!.vin), want = c.v.p!.gain;
      const up = m.max - m.mean, down = m.mean - m.min;
      const sym = up > 0 && down > 0 && Math.min(up, down) / Math.max(up, down) > 0.75;
      return [
        chk(g > 1.5, `La sortie varie de ${fV(m.pp)} crête à crête.`, `La sortie ne varie que de ${fV(m.pp)} : une des branches est bloquée ou saturée. Vérifie la queue et les RC.`),
        chk(near(g, want, 0.2), `Gain mesuré : ${fr(g, 1)}, pour ${want} demandé.`, `Gain mesuré : ${fr(g, 1)} au lieu de ${want}. Ajuste RC ou les résistances d'émetteur.`),
        chk(phase(sim.t, s.v, 1000) > 0, "La sortie est en phase avec l'entrée.", "La sortie est en opposition de phase : prends le collecteur de l'autre côté de la paire."),
        chk(sym, "Pas d'écrêtage.", "La sortie est écrêtée d'un côté : recentre les collecteurs au repos.", false),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 8 · La contre-réaction ———
  {
    id: "a-boucle", level: 2, chapitre: 8, title: "Un repos qui se tient tout seul", client: "Épreuve du module · Contre-réaction", difficulty: "difficile",
    radio: "Le préampli doit marcher quel que soit le transistor du sachet. Une résistance qui ramène le collecteur sur la base corrige toute seule le point de repos.",
    brief: (v) => `Un NPN, une résistance de collecteur, et une résistance de retour du collecteur vers la base : rien d'autre ne polarise la base. Sur ${v.volts} V, le collecteur doit rester au milieu de sa plage avec un transistor de β = 50 comme avec β = 300.`,
    specs: () => ["Avec β = 50 et avec β = 300, VCE entre 30 et 80 % de la pile.", "La base n'est polarisée que par la résistance de retour, depuis le collecteur.", "Si le collecteur monte, la base reçoit plus de courant et le ramène : c'est la contre-réaction."],
    palette: { npn: 1, npnRef: "BC547", resistances: 3, voltmetre: true }, need: { npn: 1 }, minR: 2, logics: [() => ({})],
    variants: [{ volts: 9, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }, { volts: 15, min: 0, max: 0 }],
    extra: (c) => {
      const q = c.of("npn")[0];
      const fb = resBetween(c, c.node(q.a), c.node(pins(q).c));
      const run = (beta: number) => simulate(withBeta(c.sheet, beta), c.v.volts).bjts[0];
      const lo = run(50), hi = run(300);
      const ok = (x?: { vce: number }) => !!x && x.vce >= 0.3 * c.v.volts && x.vce <= 0.8 * c.v.volts;
      return [
        chk(fb, "Une résistance ramène le collecteur sur la base.", "Il manque la résistance de retour entre le collecteur et la base."),
        chk(ok(lo), `β = 50 : VCE = ${fV(lo?.vce ?? 0)}.`, `β = 50 : VCE = ${fV(lo?.vce ?? 0)}, hors de la plage ${fV(0.3 * c.v.volts, 1)} à ${fV(0.8 * c.v.volts, 1)}.`),
        chk(ok(hi), `β = 300 : VCE = ${fV(hi?.vce ?? 0)}.`, `β = 300 : VCE = ${fV(hi?.vce ?? 0)}, hors de la plage. ${fb ? "Ajuste le rapport entre la résistance de retour et RC." : "Une base polarisée depuis le + ne se corrige pas : le transistor sature."}`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 9 · L'alimentation régulée ———
  {
    id: "a-limite", level: 2, chapitre: 9, title: "L'alimentation qui survit au court-circuit", client: "Ton ampli · alimentation", difficulty: "difficile",
    radio: "Un fil du haut-parleur qui touche la masse ne doit rien détruire. La limitation de courant protège le ballast et la pile.",
    brief: (v) => `Régulateur à ballast : zener sur la base, sortie sur l'émetteur. En plus : une résistance de mesure Rs en série dans la sortie, et un second NPN dont la base et l'émetteur sont aux bornes de Rs. Dès 0,65 V sur Rs, il détourne le courant de base du ballast.`,
    specs: (v) => [`Charge normale (${v.load} Ω) : ${fV(v.target!, 2)} à 8 % près.`, `Sortie en court-circuit : courant limité autour de ${v.p!.ilim} mA (entre ${fr(v.p!.ilim * 0.6, 0)} et ${fr(v.p!.ilim * 1.3, 0)} mA).`, "Imax ≈ 0,65 V / Rs.", "Aucun transistor ne grille en court-circuit."],
    palette: { charge: true, voltmetre: true, npn: 2, npnRef: "BD139 / BC547", zener: 1, resistances: 3 }, need: { npn: 2, zener: 1, charge: 1 }, minR: 2, logics: [() => ({})],
    variants: [{ volts: 9, min: 0, max: 0, load: 330, target: 4.45, p: { ilim: 40 } }, { volts: 12, min: 0, max: 0, load: 470, target: 5.55, p: { ilim: 50 } }, { volts: 15, min: 0, max: 0, load: 1000, target: 8.45, p: { ilim: 30 } }],
    extra: (c) => {
      const rl = c.of("charge")[0];
      const u = Math.abs(dcAcross(c, rl.id));
      const shorted: Sheet = { parts: c.sheet.parts.map((p) => (p.id === rl.id ? { ...p, ohms: 0.5 } : p)) };
      const s = simulate(shorted, c.v.volts);
      const ishort = Math.abs(s.currents[rl.id] ?? 0);
      const burnt = s.bjts.some((q) => q.burnt);
      const lim = c.v.p!.ilim;
      return [
        chk(near(u, c.v.target!, 0.08), `Charge normale : ${fV(u)}.`, `Charge normale : ${fV(u)} au lieu de ${fV(c.v.target!)}. VS ≈ VZ − 0,65 V − la petite chute dans Rs.`),
        chk(!burnt, "En court-circuit, aucun transistor ne grille.", "En court-circuit, un transistor grille : le courant n'est pas limité."),
        chk(ishort >= 0.6 * lim && ishort <= 1.3 * lim, `En court-circuit : ${fmA(ishort)}, la limitation tient.`, `En court-circuit : ${fmA(ishort)}. Choisis Rs ≈ 0,65 / ${fr(lim / 1000, 3)} A, et branche le second transistor aux bornes de Rs, collecteur sur la base du ballast.`),
      ];
    },
    xpPerStar: XP.difficile,
  },
  // ——— Section 10 · Contrôler et dépanner ———
  {
    id: "a-panne", level: 2, chapitre: 10, title: "Le préampli muet", client: "Épreuve du module · Contrôle et dépannage", difficulty: "moyen",
    radio: "Un préampli monté par un autre membre du club ne sort rien. Trois erreurs se cachent dans le schéma : à toi de le remettre en état.",
    brief: (v) => `Le préampli devrait amplifier ${v.p!.gain} fois le signal de ${fV(v.p!.vin)} crête. Il est muet. Trouve les trois erreurs : une dans la polarisation, une dans le gain, une dans la mesure.`,
    specs: (v) => [`Gain mesuré à l'oscilloscope : ${v.p!.gain} à 20 % près (G ≈ RC / RE).`, "Collecteur au repos vers le milieu de sa plage.", "L'oscilloscope mesure par rapport à la masse : pointe et pince bien branchées."],
    palette: { secteur: ampSource("Radio"), piles: 1, npn: 1, npnRef: "BC547", resistances: 4, condensateur: 1, oscillo: 1 },
    need: { pile: 1, gbf: 1, npn: 1, condensateur: 1, oscillo: 1 }, minR: 4,
    start: (v) => {
      const [r1, , rc, re] = PANNE_OK[v.volts] ?? PANNE_OK[12];
      const w = (a: [number, number], b: [number, number]): Omit<SPart, "id"> => ({ kind: "fil", a, b });
      return [
        { kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8]),
        { kind: "resistance", a: [2, 0], b: [2, 4], ohms: r1 }, { kind: "resistance", a: [2, 4], b: [2, 8], ohms: 100 }, w([2, 4], [5, 4]),
        { kind: "npn", a: [5, 4], b: [6, 4] }, { kind: "resistance", a: [6, 0], b: [6, 3], ohms: rc / 10 }, { kind: "resistance", a: [6, 5], b: [6, 8], ohms: re },
        { kind: "condensateur", a: [4, 4], b: [4, 6], farads: 1e-5 }, { kind: "gbf", a: [4, 6], b: [4, 8] },
        w([6, 3], [8, 3]), { kind: "oscillo", a: [8, 3], b: [8, 5], ch: 1 },
      ];
    },
    time: () => ({ tEnd: 0.004, dt: 2e-5, dcStart: true }),
    variants: [{ volts: 12, min: 0, max: 0, p: { vin: 0.1, gain: 10 } }, { volts: 9, min: 0, max: 0, p: { vin: 0.2, gain: 5 } }, { volts: 15, min: 0, max: 0, p: { vin: 0.05, gain: 20 } }],
    extra: (c) => gainChecks(c, c.time(), c.v.p!.gain, 0.2),
    xpPerStar: XP.moyen,
  },
  // ——— Certification ———
  {
    id: "ampli-complet", level: 2, chapitre: 10, title: "Assemble ton ampli", client: "Certification · L'ampli de la radio", difficulty: "difficile",
    radio: "Tous les modules réunis : préampli, étage de sortie, haut-parleur. La radio doit enfin sonner dans la pièce : c'est ta certification.",
    brief: (v) => `L'épreuve finale du niveau 2. Le signal de la radio (${fV(v.p!.vin)} crête, 1 kHz) doit faire sonner le haut-parleur de 8 Ω, sur la pile de ${v.volts} V. Assemble les modules : un préampli BC547 dont le collecteur est chargé par une résistance et deux diodes, un push-pull BD139 / BD140 dont les bases sont aux deux bouts de ces diodes, et le haut-parleur derrière un gros condensateur de sortie.`,
    specs: (v) => [
      "Préampli : pont de base, RE vers la masse ; son collecteur tire le courant de la chaîne résistance + deux diodes depuis le +.",
      "Push-pull : base du BD139 en haut des diodes, base du BD140 en bas ; émetteurs reliés au point milieu.",
      `Point milieu au repos entre 35 et 65 % de la pile (${fV(0.35 * v.volts, 1)} à ${fV(0.65 * v.volts, 1)}).`,
      `Haut-parleur de 8 Ω derrière un condensateur : au moins ${fV(v.p!.out)} crête à crête, sans écrêtage. Oscilloscope à ses bornes.`,
    ],
    palette: { secteur: ampSource("Radio"), piles: 1, npn: 2, npnRef: "BC547 / BD139", pnp: 1, pnpRef: "BD140", diode: 2, resistances: 5, condensateur: 2, ecouteur: 1, ecouteurValues: [8], oscillo: 1 },
    need: { pile: 1, gbf: 1, npn: 2, pnp: 1, diode: 2, condensateur: 2, ecouteur: 1, oscillo: 1 }, minR: 4,
    grid: { cols: 19, rows: 11 },
    time: () => ({ tEnd: 0.004, dt: 2e-5, dcStart: true }),
    variants: [{ volts: 12, min: 0, max: 0, p: { vin: 0.2, out: 1.6 } }, { volts: 9, min: 0, max: 0, p: { vin: 0.15, out: 1.2 } }],
    extra: (c) => {
      const sim = c.time();
      const hp = c.of("ecouteur")[0];
      const pnp = c.of("pnp")[0];
      const mid = pnp ? nodeV(c, pins(pnp).e) : 0;
      const m = scopeTrace(sim);
      const onHp = !!hp && !!sim.scopes[0] && c.sheet.parts.some((p) => p.kind === "oscillo" && [c.node(p.a), c.node(p.b)].sort().join() === [c.node(hp.a), c.node(hp.b)].sort().join());
      const up = m ? m.max - m.mean : 0, down = m ? m.mean - m.min : 0;
      const sym = up > 0 && down > 0 && Math.min(up, down) / Math.max(up, down) > 0.75;
      return [
        chk(mid >= 0.35 * c.v.volts && mid <= 0.65 * c.v.volts, `Point milieu au repos : ${fV(mid)}.`, `Point milieu au repos : ${fV(mid)}. Règle le courant du préampli (pont de base, RE) ou la résistance de la chaîne pour le ramener vers ${fV(c.v.volts / 2, 1)}.`),
        chk(onHp, "Oscilloscope aux bornes du haut-parleur.", "Branche l'oscilloscope aux bornes du haut-parleur."),
        chk(!!m && m.pp >= c.v.p!.out, `Le haut-parleur reçoit ${fV(m?.pp ?? 0)} crête à crête : la radio sonne.`, `Le haut-parleur ne reçoit que ${fV(m?.pp ?? 0)} crête à crête : il faut plus de gain au préampli (RE plus petite) ou un push-pull qui suit.`),
        chk(sym, "Pas d'écrêtage.", "Le son est écrêté d'un côté : recentre le point milieu.", false),
      ];
    },
    xpPerStar: 150,
  },
];

/** Le préampli juste (pont haut, pont bas, RC, RE), par tension de pile : le schéma fautif en part. */
export const PANNE_OK: Record<number, [number, number, number, number]> = { 12: [56000, 10000, 4700, 470], 9: [33000, 10000, 4700, 1000], 15: [120000, 10000, 4700, 220] };

