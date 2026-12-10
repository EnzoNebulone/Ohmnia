/**
 * Les gabarits « câblage » : des montages qu'on juge à l'arrêt, dans chaque situation du client
 * (pile neuve ou usée, froid ou chaud, jour ou nuit, interrupteur au repos ou basculé).
 */
import { boardRig, type Challenge, type Env, type OutKey } from "../challenge";
import type { LedColor } from "../leds";
import { Plaque } from "../plaque";
import {
  alim, budget, CLIENTS, COLOR_NAME, FROID_CHAUD, fV, JOUR_NUIT, lampe9, moteur, NEUVE, outputsOf, pick, PILES, plural,
  RANGES_PILES, RANGES_SERRES, resistorFor, sizeOf, SW, VF, voyant, VS_RESISTORS, type Gabarit, type Gen, type Rand,
} from "./outils";

function feux(r: Rand, u: Set<string>, d: number): Gen | null {
  const k = Math.min(8, 3 + Math.floor(d * 4 + r() * 2));
  const colors = Array.from({ length: k }, () => pick(r, ["rouge", "jaune", "vert", "blanc"] as LedColor[]));
  const piles = r() < 0.3 + 0.5 * d;
  const range = pick(r, piles || r() > d ? RANGES_PILES : RANGES_SERRES);
  const envs = piles ? PILES : NEUVE;
  const volts = envs.map((e) => e.volts ?? 9);
  const fuse = u.has("fusible") && (d > 0.4 || r() < 0.5);
  const buzzer = u.has("buzzer") && r() < 0.3 + 0.5 * d;
  const p = alim(new Plaque("b"), fuse);
  for (const [i, c] of colors.entries()) {
    const ohms = resistorFor([c], range, volts);
    if (!ohms) return null;
    const col = 3 + i * 4;
    p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
  }
  if (buzzer) p.add({ kind: "resistor", role: "buzzer" }, "B+", "L37").wire("L37", "B-", "#222");
  const solution = p.board();
  const maxMA = budget(solution, envs, 1.25 - 0.15 * d);
  const client = pick(r, CLIENTS);
  const list = [...new Set(colors)].map((c) => plural(colors.filter((x) => x === c).length, c)).join(", ");
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Le tableau de signalisation", client,
    pitch: "Un voyant par fonction, chacun sur sa branche.",
    story: `${client} veut un tableau de voyants sur pile : ${list}${buzzer ? ", et un buzzer d'appel" : ""}. Chaque voyant doit rester allumé même si un autre grille.`,
    specs: [
      `${list}, toutes allumées${buzzer ? ", et le buzzer qui sonne" : ""}.`,
      `Chaque LED a sa propre branche : en retirer une n'éteint pas les autres.`,
      `Chaque LED reçoit entre ${range[0]} et ${range[1]} mA${piles ? `, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)})` : ""}.`,
      ...(fuse ? ["Tout le courant de la pile passe par un fusible."] : []),
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: outputsOf(colors, buzzer),
    envs, want: () => Object.fromEntries(outputsOf(colors, buzzer).map((o) => [o.key, true])),
    led: range, maxMA, fuse, independent: [...new Set(colors)].map((c) => `led:${c}` as OutKey), needs: fuse ? { fusible: 1 } : undefined,
    size: sizeOf(solution),
    tips: ["Une branche par LED : une résistance depuis le rail +, la LED, puis le rail −.", "Calcule R = (U − seuil) / I, et vérifie la plage avec chaque pile."],
    xpPerStar: 0,
  };
  return { famille: "feux", challenge, solution };
}

function guirlande(r: Rand, u: Set<string>, d: number): Gen | null {
  const pal = (["rouge", "jaune", "vert"] as LedColor[]).sort(() => r() - 0.5).slice(0, 2 + Math.floor(r() * 2));
  // Plus haut dans le classement : des LED par trois, et parfois deux bandeaux de la même couleur.
  const n = d > 0.5 && r() < 0.35 + 0.4 * d ? 3 : 2;
  const twice = d > 0.6 && r() < d ? pal[0] : null;
  const range: [number, number] = [5, 20];
  const fuse = u.has("fusible") && (d > 0.5 || r() < 0.5);
  const p = alim(new Plaque("b"), fuse);
  const colors: LedColor[] = [];
  let col = 3;
  for (const c of twice ? [...pal, twice] : pal) {
    // Trois LED en série ne tiennent pas toujours la pile usée : on retombe alors sur deux.
    let m = n, ohms = resistorFor(Array.from({ length: m }, () => c), range, [9.6, 7.5]);
    if (!ohms && m === 3) { m = 2; ohms = resistorFor([c, c], range, [9.6, 7.5]); }
    if (!ohms) return null;
    p.r(ohms, "B+", `L${col}`);
    for (let k = 0; k < m; k++) p.led(c, `L${col + k}`, `L${col + k + 1}`);
    p.wire(`L${col + m}`, "B-", "#222");
    colors.push(...Array.from({ length: m }, () => c));
    col += m + 2;
  }
  const star = resistorFor(["blanc"], range, [9.6, 7.5]);
  if (!star || col + 1 > 39) return null;
  p.r(star, "B+", `L${col}`).led("blanc", `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
  colors.push("blanc");
  const solution = p.board();
  const maxMA = budget(solution, PILES, 1.12 - 0.06 * d);
  const client = pick(r, CLIENTS);
  const list = [...new Set(colors)].map((c) => plural(colors.filter((x) => x === c).length, c)).join(", ");
  const challenge: Challenge = {
    id: "vs", level: 1, title: "La guirlande économe", client,
    pitch: "Plus de lumière que de courant : il faut des LED en série.",
    story: `${client} veut une guirlande sur pile : ${list} (l'étoile). Le budget de courant est serré : chaque LED sur sa résistance ne tiendrait pas.`,
    specs: [
      `${list}, toutes allumées.`,
      `Chaque LED reçoit entre 5 et 20 mA, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)}).`,
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
      ...(fuse ? ["Tout le courant de la pile passe par un fusible."] : []),
    ],
    outputs: outputsOf(colors, false),
    envs: PILES, want: () => Object.fromEntries(outputsOf(colors, false).map((o) => [o.key, true])),
    led: range, maxMA, fuse, needs: fuse ? { fusible: 1 } : undefined,
    size: sizeOf(solution),
    tips: ["Des LED de même couleur en série partagent un seul courant.", "Calcule R avec la somme des seuils, et vérifie les deux piles."],
    xpPerStar: 0,
  };
  return { famille: "guirlande", challenge, solution };
}

/**
 * Le pupitre de régie (rangs moyens et hauts) : des voyants indépendants, chacun sur sa branche, et des bandeaux
 * de LED en série, sur la même pile, avec un budget serré. Les couleurs des voyants et des bandeaux sont distinctes.
 */
function pupitre(r: Rand, u: Set<string>, d: number): Gen | null {
  const all = (["rouge", "jaune", "vert", "blanc"] as LedColor[]).sort(() => r() - 0.5);
  const nv = 1 + Math.floor(r() * 2);
  const voyants = all.slice(0, nv);
  const bandeaux = all.slice(nv, nv + 1 + Math.floor(r() * 2)).filter((c) => c !== "blanc");
  if (!bandeaux.length) return null;
  const piles = r() < 0.4 + 0.5 * d;
  const envs = piles ? PILES : NEUVE;
  const volts = envs.map((e) => e.volts ?? 9);
  const range = pick(r, piles ? RANGES_PILES : RANGES_SERRES);
  const band: [number, number] = [5, 20];
  const fuse = u.has("fusible");
  const buzzer = u.has("buzzer") && r() < 0.5;
  const p = alim(new Plaque("b"), fuse);
  const colors: LedColor[] = [];
  let col = 3;
  for (const c of voyants) {
    const count = 1 + Math.floor(r() * (1 + d * 2));
    const ohms = resistorFor([c], range, volts);
    if (!ohms) return null;
    for (let k = 0; k < count; k++) {
      p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
      colors.push(c);
      col += 3;
    }
  }
  for (const c of bandeaux) {
    const chain: LedColor[] = [c, c];
    const ohms = resistorFor(chain, band, volts);
    if (!ohms) return null;
    p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).led(c, `L${col + 1}`, `L${col + 2}`).wire(`L${col + 2}`, "B-", "#222");
    colors.push(c, c);
    col += 4;
  }
  if (buzzer) { p.add({ kind: "resistor", role: "buzzer" }, "B+", `L${col}`).wire(`L${col}`, "B-", "#222"); col += 2; }
  if (col > 40) return null;
  const solution = p.board();
  const maxMA = budget(solution, envs, 1.14 - 0.06 * d);
  const client = pick(r, CLIENTS);
  const count = (cs: LedColor[]) => cs.map((c) => plural(colors.filter((x) => x === c).length, c)).join(", ");
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Le pupitre de régie", client,
    pitch: "Des voyants qui ne dépendent de personne, des bandeaux qui économisent.",
    story: `${client} veut un pupitre sur pile : des voyants (${count(voyants)}), chacun indépendant, et des bandeaux lumineux (${count(bandeaux)}) montés en série pour tenir le budget${buzzer ? ", plus un buzzer d'appel" : ""}.`,
    specs: [
      `Voyants : ${count(voyants)}. Chacun a sa propre branche : en retirer un n'éteint pas les autres.`,
      `Voyants : entre ${range[0]} et ${range[1]} mA chacun${piles ? `, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)})` : ""}.`,
      `Bandeaux : ${count(bandeaux)}, par deux en série, entre 5 et 20 mA.`,
      ...(buzzer ? ["Le buzzer sonne."] : []),
      ...(fuse ? ["Tout le courant de la pile passe par un fusible."] : []),
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: outputsOf(colors, buzzer),
    envs, want: () => Object.fromEntries(outputsOf(colors, buzzer).map((o) => [o.key, true])),
    led: band, ledBy: Object.fromEntries(voyants.map((c) => [c, range])), maxMA, fuse,
    independent: voyants.map((c) => `led:${c}` as OutKey), needs: fuse ? { fusible: 1 } : undefined,
    size: sizeOf(solution),
    tips: ["Voyants : une résistance et une LED par branche.", "Bandeaux : deux LED en série sur une seule résistance, calculée avec la somme des seuils."],
    xpPerStar: 0,
  };
  return { famille: "pupitre", challenge, solution };
}

/** L'alarme de chaleur : thermistance, relais et diodes, sans transistor (le modèle du challenge du local radio). */
function alarme(r: Rand, d: number): Gen | null {
  const reds = Math.min(4, 2 + Math.floor(r() * 2 + d * 1.5));
  const p = alim(new Plaque("b"), true).relay(20, 9)
    .add({ kind: "resistor", role: "ctn", ohms: 100 }, "B+", "H20").wire("L20", "B-", "#222")
    .add({ kind: "diode" }, "L20", "H20")
    .wire("H23", "B-", "#222")
    .r(560, "B+", "L3").led("jaune", "L3", "B-")
    .r(560, "B+", "L5").led("vert", "L5", "B-").add({ kind: "diode" }, "L5", "L23")
    .wire("L23", "L26").wire("L26", "L27");
  // Le retour commun (contact travail du relais, L23) : le gyrophare et le buzzer n'ont la masse que quand il colle.
  for (let i = 0; i < reds; i++) { const c = 8 + i * 3; p.r(560, "B+", `L${c}`).led("rouge", `L${c}`, i < 2 ? "L26" : "L27"); }
  p.add({ kind: "resistor", role: "buzzer" }, "B+", "L27");
  const solution = p.board();
  const maxMA = budget(solution, FROID_CHAUD, 1.25 - 0.12 * d);
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "L'alarme de chaleur", client,
    pitch: "La thermistance décide, le relais exécute.",
    story: `${client} veut une alarme de chaleur autonome, sans transistor : un voyant de marche, un voyant « tout va bien », et un gyrophare de ${reds} LED rouges avec un buzzer quand il fait chaud.`,
    specs: [
      "Un voyant jaune toujours allumé.",
      `À 25 °C : le voyant vert allumé, le gyrophare (${reds} LED rouges) éteint et le buzzer muet.`,
      "À 60 °C : le vert s'éteint, le gyrophare s'allume et le buzzer sonne.",
      "Chaque LED allumée reçoit entre 5 et 20 mA.",
      "Tout le courant passe par un fusible ; la bobine du relais a sa diode de roue libre.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: "led:jaune", count: 1, name: "LED jaune" }, { key: "led:vert", count: 1, name: "LED verte" }, { key: "led:rouge", count: reds, name: "LED rouges" }, { key: "buzzer", count: 1, name: "buzzer" }],
    envs: FROID_CHAUD,
    want: (e) => ({ "led:jaune": true, "led:vert": !e.hot, "led:rouge": e.hot, buzzer: e.hot }),
    led: [5, 20], maxMA, fuse: true, flyback: true, needs: { relais: 1, ctn: 1 },
    size: sizeOf(solution),
    tips: ["Une CTN de 100 Ω en série avec la bobine : le relais ne colle qu'à chaud.", "Le contact du relais donne la masse au gyrophare et au buzzer ; une diode tire le vert vers ce retour."],
    xpPerStar: 0,
  };
  return { famille: "alarme", challenge, solution };
}

function baie(r: Rand, u: Set<string>, d: number): Gen | null {
  const inv = u.has("inverseur") && (!u.has("inter") || r() < 0.5 + 0.3 * d);
  const c = pick(r, ["vert", "jaune", "blanc"] as LedColor[]);
  const p = alim(new Plaque("b"), false);
  const ventFirst = r() < 0.5;
  let want: Challenge["want"], specs: string[], tips: string[], outputs: Challenge["outputs"];
  if (inv) {
    // Commun au rail +, sortie « repos » vers la première charge, sortie « basculée » vers l'autre.
    p.tri({ kind: "resistor", role: "inverseur", closed: false }, 3, "L").wire("B+", "L4", "#d33");
    p.add(ventFirst ? moteur : lampe9, "L3", "B-").add(ventFirst ? lampe9 : moteur, "L5", "B-");
    outputs = [{ key: "moteur", count: 1, name: "moteur" }, { key: "lampe", count: 1, name: "ampoule" }];
    want = (e) => ({ moteur: ventFirst !== !!e.sw, lampe: ventFirst === !!e.sw, [`led:${c}`]: true });
    specs = [
      `Un seul inverseur choisit : au repos, ${ventFirst ? "le ventilateur tourne et l'ampoule est éteinte" : "l'ampoule 9 V brille et le ventilateur est à l'arrêt"} ; basculé, c'est l'inverse.`,
      `Un voyant (${COLOR_NAME[c][0]}) reste allumé dans les deux positions, entre 6 et 16 mA.`,
      "Jamais les deux charges en même temps, et aucune ampoule claquée.",
    ];
    tips = ["Le commun de l'inverseur (patte du milieu) va au rail + ; chaque sortie alimente une charge.", "Prends l'ampoule faite pour la pile 9 V : celle de 6 V claque."];
  } else {
    const both = r() < 0.3 + 0.5 * d;
    p.add({ kind: "resistor", role: "inter", closed: false }, "B+", "L3").add(lampe9, "L3", "B-");
    if (both) p.add(moteur, "L3", "B-");
    outputs = [{ key: "lampe", count: 1, name: "ampoule" }, ...(both ? [{ key: "moteur" as OutKey, count: 1, name: "moteur" }] : [])];
    want = (e) => ({ lampe: !!e.sw, ...(both ? { moteur: !!e.sw } : {}), [`led:${c}`]: true });
    specs = [
      `Un interrupteur commande ${both ? "à la fois l'ampoule 9 V et le ventilateur" : "l'ampoule 9 V"} : posé ouvert, tout est éteint ; fermé, ${both ? "les deux marchent" : "elle brille"}.`,
      `Un voyant (${COLOR_NAME[c][0]}) reste allumé dans les deux positions, entre 6 et 16 mA.`,
    ];
    tips = ["L'interrupteur se pose en série, entre le rail + et la charge.", both ? "Ampoule et moteur en parallèle derrière le même interrupteur." : "Prends l'ampoule faite pour la pile 9 V."];
  }
  if (!voyant(p, c, 20)) return null;
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.2);
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "La baie technique", client,
    pitch: "Une commande, des charges qui obéissent.",
    story: `${client} équipe sa baie technique : ${inv ? "un ventilateur et un éclairage, jamais les deux à la fois" : "un projecteur commandé par un interrupteur"}, et un voyant de présence tension.`,
    specs: [...specs, `La pile ne fournit jamais plus de ${maxMA} mA.`],
    outputs: [...outputs, { key: `led:${c}`, count: 1, name: COLOR_NAME[c][0] }],
    envs: SW, want, led: [6, 16], maxMA, needs: inv ? { inverseur: 1 } : { inter: 1 },
    size: sizeOf(solution), tips, xpPerStar: 0,
  };
  return { famille: "baie", challenge, solution };
}

/**
 * Les voyants régulés : leur courant ne doit presque pas bouger entre la pile neuve et la pile usée.
 * Une résistance seule ne tient pas une plage aussi serrée : il faut une référence zener.
 */
function regulee(r: Rand, d: number): Gen | null {
  const n = 1 + Math.floor(r() * (1 + 2 * d));
  const colors = Array.from({ length: n }, () => pick(r, ["rouge", "jaune", "vert"] as LedColor[]));
  const vz = 4.7;
  const p = alim(new Plaque("b"), false);
  const leds: { c: LedColor; ohms: number }[] = [];
  for (const c of colors) {
    const ohms = [180, 220, 270, 330].find((x) => { const i = (vz - VF(c)) / (x + 2) * 1000; return i >= 7 && i <= 13; });
    if (!ohms) return null;
    leds.push({ c, ohms });
  }
  const load = leds.reduce((s, l) => s + (vz - VF(l.c)) / l.ohms, 0);
  // La zener garde au moins 3 mA avec la pile usée.
  const rz = [...VS_RESISTORS].reverse().find((x) => (7.5 - vz) / x >= load + 0.003);
  if (!rz) return null;
  p.r(rz, "B+", "L3").add({ kind: "diode", zener: vz }, "B-", "L3");
  leds.forEach((l, i) => { const col = 6 + i * 4; p.r(l.ohms, "L3", `L${col}`).led(l.c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222"); });
  const solution = p.board();
  const rig = boardRig(solution);
  const mas = PILES.flatMap((e) => rig.observe(e).leds.map((l) => l.mA));
  const lo = Math.floor(Math.min(...mas)) - 1, hi = Math.ceil(Math.max(...mas)) + 1;
  // Sans zener, le courant varierait d'au moins 30 % : la plage doit être plus serrée que ça.
  if (hi / lo > 1.3) return null;
  const maxMA = budget(solution, PILES, 1.2);
  const client = pick(r, CLIENTS);
  const list = [...new Set(colors)].map((c) => plural(colors.filter((x) => x === c).length, c)).join(", ");
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Les voyants régulés", client,
    pitch: "Même éclat avec une pile neuve ou usée.",
    story: `${client} veut des voyants (${list}) dont l'éclat ne bouge pas quand la pile s'use : leur courant doit rester dans une plage serrée.`,
    specs: [
      `${list}, toutes allumées, chacune sur sa branche.`,
      `Chaque LED reçoit entre ${lo} et ${hi} mA, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)}).`,
      "Il faut une diode zener : une résistance seule laisserait le courant varier de plus de 30 %.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: outputsOf(colors, false),
    envs: PILES, want: () => Object.fromEntries(outputsOf(colors, false).map((o) => [o.key, true])),
    led: [lo, hi], maxMA, needs: { zener: 1 }, independent: [...new Set(colors)].map((c) => `led:${c}` as OutKey),
    size: sizeOf(solution),
    tips: [`Une zener de ${String(vz).replace(".", ",")} V, cathode côté +, avec sa résistance depuis la pile : elle fixe un petit rail stable.`, "Chaque LED prend son courant sur ce rail stable, par sa propre résistance."],
    xpPerStar: 0,
  };
  return { famille: "regulee", challenge, solution };
}

/**
 * L'interrupteur crépusculaire : une photorésistance pilote des LED par un transistor.
 * Rangs bas : témoin de jour (un NPN ou un PNP). Rangs hauts : veilleuse (deux NPN, le premier inverse le second).
 */
function crepuscule(r: Rand, u: Set<string>, d: number): Gen | null {
  const nuit = u.has("bc547") && d > 0.4 && r() < 0.4 + 0.5 * d;
  const pnp = !nuit && u.has("bc557") && (!u.has("bc547") || r() < 0.5);
  if (!nuit && !pnp && !u.has("bc547")) return null;
  const n = 1 + Math.floor(r() * (2 + 2 * d));
  const c = pick(r, ["jaune", "blanc", "vert"] as LedColor[]);
  const p = alim(new Plaque("b"), false);
  const ohms = resistorFor([c], [8, 18], [9]);
  if (!ohms) return null;
  const ldr = { kind: "resistor", role: "ldr" } as const;
  let col = 14;
  if (pnp) {
    // PNP : émetteur au +, la LDR tire la base vers le − à la lumière ; 10 kΩ base-émetteur le bloque dans le noir.
    p.tri({ kind: "transistor", bjt: "pnp", model: "bc557" }, 3, "L").wire("L5", "B+", "#d33").r(10000, "L4", "B+").add(ldr, "L4", "B-");
    for (let k = 0; k < n; k++, col += 4) p.r(ohms, "L3", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
  } else {
    // NPN : émetteur au −, collecteur sur les cathodes ; base par la LDR depuis le + (jour) ou par 10 kΩ, bloquée par un premier NPN (nuit).
    p.tri({ kind: "transistor", bjt: "npn", model: "bc547" }, 3, "L").wire("L5", "B-", "#222").r(10000, "L4", "B-");
    if (nuit) {
      p.r(10000, "B+", "L4").tri({ kind: "transistor", bjt: "npn", model: "bc547" }, 8, "L").wire("L8", "L4").wire("L10", "B-", "#222").add(ldr, "B+", "L9").r(10000, "L9", "B-");
    } else p.add(ldr, "B+", "L4");
    for (let k = 0; k < n; k++, col += 4) p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "L3");
  }
  const solution = p.board();
  const maxMA = budget(solution, JOUR_NUIT, 1.25);
  const client = pick(r, CLIENTS);
  const label = plural(n, c);
  const challenge: Challenge = {
    id: "vs", level: 2, title: nuit ? "La veilleuse automatique" : "Le témoin de jour", client,
    pitch: "La lumière décide, le transistor exécute.",
    story: nuit
      ? `${client} veut une veilleuse : ${label} qui s'allument d'elles-mêmes quand la nuit tombe et s'éteignent au jour.`
      : `${client} veut un témoin de jour : ${label} allumées quand la pièce est éclairée, éteintes dans le noir.`,
    specs: [
      nuit ? `Dans le noir, ${label} allumées ; en plein jour, éteintes.` : `En plein jour, ${label} allumées ; dans le noir, éteintes.`,
      "Une photorésistance décide, un transistor fait passer le courant des LED : la photorésistance ne les alimente pas directement.",
      `Chaque LED reçoit entre 8 et 18 mA quand elle est allumée.`,
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: outputsOf(Array.from({ length: n }, () => c), false),
    envs: JOUR_NUIT, want: (e) => ({ [`led:${c}`]: nuit ? e.dark : !e.dark }),
    led: [8, 18], maxMA, needs: { ldr: 1, ...(pnp ? { pnp: 1 } : { npn: nuit ? 2 : 1 }) },
    size: sizeOf(solution),
    tips: nuit
      ? ["Le premier NPN conduit au jour (LDR vers sa base) et tire vers le − la base du second.", "Dans le noir, le premier se bloque : une 10 kΩ depuis le + sature le second, qui allume les LED."]
      : pnp
        ? ["BC557 : émetteur au +. La LDR tire sa base vers le − à la lumière : il conduit.", "Une 10 kΩ entre base et émetteur le bloque quand la LDR devient très résistante, dans le noir."]
        : ["BC547 : émetteur au −. La LDR, depuis le +, nourrit sa base à la lumière.", "Une 10 kΩ entre base et émetteur le bloque dans le noir ; les LED et leurs résistances vont du + au collecteur."],
    xpPerStar: 0,
  };
  return { famille: "crepuscule", challenge, solution };
}

/** La ventilation commandée : un interrupteur, un BD139 et un moteur qui tire un demi-ampère (un BC547 grillerait). */
function ventilation(r: Rand, u: Set<string>, d: number): Gen | null {
  const c = pick(r, ["vert", "rouge", "jaune"] as LedColor[]);
  const temoin = r() < 0.5 + 0.4 * d;
  // v4.46 : avec la carte BD140, le moteur peut être commandé côté + par un PNP (l'interrupteur tire la base vers le −).
  const pnp = u.has("bd140") && (!u.has("bd139") || r() < 0.5);
  const p = alim(new Plaque("b"), false);
  if (pnp) {
    p.add({ kind: "resistor", role: "inter", closed: false }, "H3", "B-").r(470, "H3", "L12");
    // BD140, face imprimée vers soi : émetteur, collecteur, base. Émetteur au +, moteur entre collecteur et −.
    p.tri({ kind: "transistor", bjt: "pnp", model: "bd140" }, 10, "L").wire("L10", "B+", "#d33").add(moteur, "L11", "B-").add({ kind: "diode" }, "B-", "L11");
  } else {
    p.add({ kind: "resistor", role: "inter", closed: false }, "B+", "H3").r(470, "H3", "L12");
    // BD139, face imprimée vers soi : émetteur, collecteur, base.
    p.tri({ kind: "transistor", bjt: "npn", model: "bd139" }, 10, "L").wire("L10", "B-", "#222").add(moteur, "B+", "L11").add({ kind: "diode" }, "L11", "B+");
  }
  // Témoin de marche : une LED qui s'allume avec le ventilateur, sur le collecteur.
  if (temoin) {
    const ohms = resistorFor([c], [6, 16], [9]);
    if (!ohms) return null;
    if (pnp) p.r(ohms, "L11", "L20").led(c, "L20", "L21").wire("L21", "B-", "#222");
    else p.r(ohms, "B+", "L20").led(c, "L20", "L21").wire("L21", "L11");
  }
  else if (!voyant(p, c, 20)) return null;
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.2);
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 2, title: "La ventilation commandée", client,
    pitch: "Un petit courant de commande, un gros courant de moteur.",
    story: `${client} veut un ventilateur commandé par un petit interrupteur : l'interrupteur ne doit porter que le courant de commande, c'est un transistor qui alimente le moteur.`,
    specs: [
      "Interrupteur ouvert : moteur à l'arrêt. Fermé : il tourne.",
      temoin ? `Une ${COLOR_NAME[c][0]} s'allume avec le ventilateur, entre 6 et 16 mA.` : `Un voyant (${COLOR_NAME[c][0]}) reste allumé dans les deux positions, entre 6 et 16 mA.`,
      pnp ? "Le moteur est déjà relié au − : le transistor commande son côté +. Il tire plus d'un demi-ampère : choisis un transistor qui le tient, et une diode de roue libre." : "Le moteur tire plus d'un demi-ampère : choisis un transistor qui le tient, et protège-le par une diode de roue libre.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: "moteur", count: 1, name: "moteur" }, { key: `led:${c}`, count: 1, name: COLOR_NAME[c][0] }],
    envs: SW, want: (e) => ({ moteur: !!e.sw, [`led:${c}`]: temoin ? !!e.sw : true }),
    led: [6, 16], maxMA, needs: { inter: 1, [pnp ? "pnp" : "npn"]: 1 },
    size: sizeOf(solution),
    tips: pnp
      ? ["Le moteur est côté −, c'est le + qu'on commande : il faut un PNP de puissance. BD140 : 1,5 A ; un BC557 ne tient que 100 mA.", "Émetteur au +, moteur entre collecteur et − ; l'interrupteur tire la base vers le − par quelques centaines d'ohms. Diode aux bornes du moteur, cathode côté collecteur."]
      : ["BD139 : 1,5 A ; un BC547 ne tient que 100 mA et grillerait.", "Une résistance de quelques centaines d'ohms dans la base suffit à le saturer ; diode aux bornes du moteur, cathode au +."],
    xpPerStar: 0,
  };
  return { famille: "ventilation", challenge, solution };
}

/** Le variateur (v4.46) : un potentiomètre en résistance variable règle une LED entre deux courants. */
function variateur(r: Rand, d: number): Gen | null {
  const c = pick(r, ["rouge", "jaune", "vert", "blanc"] as LedColor[]);
  const iVise = pick(r, [10, 12, 14, 16, 18]);
  const R = VS_RESISTORS.reduce((b, x) => (Math.abs((9 - VF(c)) / x - iVise / 1000) < Math.abs((9 - VF(c)) / b - iVise / 1000) ? x : b));
  const p = alim(new Plaque("v"), false);
  // Potentiomètre de 10 kΩ : patte a au +, curseur vers la résistance de garde ; la patte b reste libre.
  p.tri({ kind: "resistor", role: "pot", ohms: 10000, ratio: 0.5 }, 5, "H").wire("B+", "H5", "#d33").r(R, "H6", "L10").led(c, "L10", "L11").wire("L11", "B-", "#222");
  const avecVoyant = d > 0.4 && r() < 0.6;
  const c2 = pick(r, (["rouge", "jaune", "vert", "blanc"] as LedColor[]).filter((x) => x !== c));
  if (avecVoyant && !voyant(p, c2, 20)) return null;
  const solution = p.board();
  const envs: Env[] = [{ hot: false, dark: false, pot: 0 }, { hot: false, dark: false, pot: 1 }];
  const rig = boardRig(solution);
  const led = solution.parts.find((x) => x.kind === "led" && x.color === c)!;
  const ma = envs.map((e) => rig.observe(e).leds.find((l) => l.id === led.id)?.mA ?? 0);
  const hi = Math.max(...ma), lo = Math.min(...ma);
  if (lo < 0.55 || hi > 20) return null;
  const tight = d > 0.6 ? 0.15 : 0.25;
  const fort: [number, number] = [Math.floor(hi * (1 - tight)), Math.ceil(hi * (1 + tight))];
  const faible: [number, number] = [0.5, Math.max(1, Math.ceil(lo * 2 * 10) / 10)];
  if (fort[1] > 20) fort[1] = 20;
  const client = pick(r, CLIENTS);
  const nom = COLOR_NAME[c][0];
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Le variateur de veilleuse", client,
    pitch: "Un potentiomètre qui règle la lumière, sans jamais griller la LED.",
    story: `${client} veut régler l'éclairage d'un plan de travail : un potentiomètre de 10 kΩ fait varier la ${nom}, de presque éteinte à pleine lumière. Même tourné à fond, il ne doit jamais la griller.`,
    specs: [
      `Potentiomètre à fond : la ${nom} reçoit entre ${fort[0]} et ${fort[1]} mA.`,
      `À l'autre bout de la course, elle reste à peine allumée : entre ${faible[0].toLocaleString("fr-FR")} et ${faible[1].toLocaleString("fr-FR")} mA.`,
      ...(avecVoyant ? [`Un voyant (${COLOR_NAME[c2][0]}) reste allumé quel que soit le réglage, entre 6 et 16 mA.`] : []),
    ],
    outputs: avecVoyant ? [{ key: `led:${c}`, count: 1, name: nom }, { key: `led:${c2}`, count: 1, name: COLOR_NAME[c2][0] }] : [{ key: `led:${c}`, count: 1, name: nom }],
    envs, want: () => ({ [`led:${c}`]: true, ...(avecVoyant ? { [`led:${c2}`]: true } : {}) }),
    led: [0.5, 20], ...(avecVoyant ? { ledBy: { [c2]: [6, 16] as [number, number] } } : {}), course: { fort, faible, couleur: c }, needs: { pot: 1 },
    size: sizeOf(solution),
    tips: [
      "Le potentiomètre en résistance variable : une patte d'extrémité et le curseur (la patte du milieu).",
      `Curseur en butée, il vaut 0 Ω : une résistance de garde en série fixe le courant maximal, (9 − ${VF(c).toLocaleString("fr-FR")}) / R.`,
      "La fiche essaie les deux butées du potentiomètre.",
    ],
    xpPerStar: 0,
  };
  return { famille: "variateur", challenge, solution };
}

/** La protection contre l'inversion de pile (v4.46) : une Schottky en série, qui ne perd que 0,3 V. */
function protection(r: Rand, d: number): Gen | null {
  const n = 1 + Math.floor(d * 2 + r());
  const colors = Array.from({ length: n }, () => pick(r, ["rouge", "jaune", "vert"] as LedColor[]));
  const C = pick(r, [10e-6, 220e-6, 470e-6]);
  const p = new Plaque("k");
  // La Schottky entre T+ et le rail + : anode côté pile, cathode côté montage.
  p.add({ kind: "diode", schottky: true }, "T+", "H2").wire("H2", "B+", "#d33").wire("T-", "B-", "#222");
  p.add({ kind: "capacitor", farads: C }, "B+", "B-").r(10000, "B+", "B-");
  const range = pick(r, RANGES_SERRES);
  let col = 6;
  for (const c of colors) {
    const vs = [9 - 0.35];
    const ohms = resistorFor([c], range, vs);
    if (!ohms) return null;
    p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
    col += 4;
  }
  const solution = p.board();
  const envs: Env[] = [{ hot: false, dark: false, volts: 9 }, { hot: false, dark: false, volts: -9 }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Le boîtier détrompé", client,
    pitch: "Une pile branchée à l'envers ne doit rien abîmer.",
    story: `${client} confie ses boîtiers à des débutants qui branchent parfois la pile à l'envers. Le boîtier a un condensateur de découplage électrolytique (${fCap(C)}) sur l'alimentation : à l'envers, il claquerait. Protège tout le montage par une diode Schottky en série, qui ne perd que 0,3 V.`,
    specs: [
      `Pile à l'endroit : ${outputsOf(colors, false).map((o) => `${o.count} ${o.name}`).join(", ")}, chacune sur sa branche, entre ${range[0]} et ${range[1]} mA.`,
      `Un électrolytique de ${fCap(C)} entre le + et le − du montage (patte + au +), avec sa résistance de décharge de 10 kΩ en parallèle.`,
      "Pile branchée à l'envers : tout reste éteint et rien ne claque.",
    ],
    outputs: outputsOf(colors, false), envs, want: (e) => Object.fromEntries(outputsOf(colors, false).map((o) => [o.key, (e.volts ?? 9) > 0])),
    led: range, needs: { schottky: 1, condensateur: 1 },
    size: sizeOf(solution),
    tips: [
      "Une diode en série dans le fil + ne laisse passer le courant que dans le bon sens.",
      "Schottky : 0,3 V de chute au lieu de 0,7 V, autant de tension gardée pour les LED. Anode côté pile, bague côté montage.",
      "Calcule chaque résistance avec 9 − 0,3 V.",
    ],
    xpPerStar: 0,
  };
  return { famille: "protection", challenge, solution };
}
const fCap = (f: number) => `${Math.round(f * 1e6)} µF`;

export const GABARITS_CABLAGE: Gabarit[] = [
  { famille: "feux", nom: "Signalisation", bonus: 1, poids: (u, d) => 1.1 - 0.7 * Math.min(1, d), gen: feux },
  { famille: "guirlande", nom: "Guirlande économe", bonus: 1.2, poids: () => 0.6, gen: guirlande },
  { famille: "pupitre", nom: "Pupitre de régie", bonus: 1.4, poids: (u, d) => (d >= 0.3 ? 0.3 + Math.min(1, d) : 0), gen: pupitre },
  {
    famille: "alarme", nom: "Alarme de chaleur", bonus: 1.6, gen: (r, u, d) => alarme(r, d),
    poids: (u, d) => (["ctn", "relais", "diode", "buzzer", "fusible"].every((k) => u.has(k)) ? 0.2 + Math.min(1, d) : 0),
  },
  // v4.45 : interrupteurs, ampoules et moteur ; zener ; puis les transistors du niveau 2.
  { famille: "baie", nom: "Baie technique", bonus: 1.2, gen: baie, poids: (u, d) => (u.has("lampe") && u.has("moteur") && (u.has("inter") || u.has("inverseur")) ? 0.5 + 0.3 * d : 0) },
  { famille: "regulee", nom: "Voyants régulés", bonus: 1.5, gen: (r, u, d) => regulee(r, d), poids: (u, d) => (u.has("zener") ? 0.2 + 0.6 * d : 0) },
  { famille: "crepuscule", nom: "Interrupteur crépusculaire", bonus: 1.6, gen: crepuscule, poids: (u, d) => (u.has("ldr") && (u.has("bc547") || u.has("bc557")) ? 0.4 + 0.6 * d : 0) },
  { famille: "ventilation", nom: "Ventilation commandée", bonus: 1.5, gen: ventilation, poids: (u, d) => ((u.has("bd139") || u.has("bd140")) && u.has("inter") && u.has("moteur") && u.has("diode") ? 0.3 + 0.6 * d : 0) },
  // v4.46 : potentiomètre, diode Schottky.
  { famille: "variateur", nom: "Variateur de veilleuse", bonus: 1.3, gen: (r, u, d) => variateur(r, d), poids: (u, d) => (u.has("pot") ? 0.4 + 0.4 * d : 0) },
  { famille: "protection", nom: "Boîtier détrompé", bonus: 1.3, bac: () => ({ caps: [100e-9, 10e-6, 220e-6, 470e-6, 1000e-6] }), gen: (r, u, d) => protection(r, d), poids: (u, d) => (u.has("schottky") && u.has("condensateur") ? 0.4 + 0.4 * d : 0) },
];
