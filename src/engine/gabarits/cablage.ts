/**
 * Les gabarits « câblage » : des montages qu'on juge à l'arrêt, dans chaque situation du client
 * (pile neuve ou usée, froid ou chaud, jour ou nuit, interrupteur au repos ou basculé).
 */
import { boardRig, type Challenge, type Env, type OutKey } from "../challenge";
import type { LedColor } from "../leds";
import { Plaque } from "../plaque";
import {
  ALIM, FIN, sait, alim, budget, CLIENTS, COLOR_NAME, FROID_CHAUD, fV, JOUR_NUIT, lampe9, moteur, NEUVE, outputsOf, pick, PILES, plural,
  RANGES_PILES, RANGES_SERRES, resistorFor, sizeOf, SW, VF, voyant, VS_RESISTORS, type Gabarit, type Gen, type Rand,
} from "./outils";

function feux(r: Rand, u: Set<string>, d: number): Gen | null {
  const k = Math.min(8, 3 + Math.floor(d * 4 + r() * 2));
  const colors = Array.from({ length: k }, () => pick(r, ["rouge", "jaune", "vert", "blanc"] as LedColor[]));
  const piles = sait(u, "2K") && r() < 0.3 + 0.5 * d;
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
    etapes: [
      ALIM(fuse),
      `Monte ${colors.length} branches en parallèle entre le rail + et le rail − : dans chacune, une résistance puis une LED, patte longue du côté +.`,
      `Calcule chaque résistance pour que sa LED reçoive entre ${range[0]} et ${range[1]} mA : R = (tension de la pile − seuil de la LED) / courant.${piles ? " Le calcul doit tenir à 9,6 V comme à 7,5 V." : ""}`,
      ...(buzzer ? ["Branche le buzzer directement entre les deux rails."] : []),
      FIN,
    ],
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
    etapes: [
      ALIM(fuse),
      "Mets les LED de même couleur en série, l'une derrière l'autre, avec une seule résistance pour le groupe : le même courant les traverse toutes.",
      "L'étoile, la LED blanche, a sa propre branche avec sa résistance.",
      "Calcule chaque résistance avec la somme des seuils du groupe : R = (tension de la pile − somme des seuils) / courant. Vérifie à 9,6 V et à 7,5 V.",
      FIN,
    ],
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
  const piles = sait(u, "2K") && r() < 0.4 + 0.5 * d;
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
    etapes: [
      ALIM(fuse),
      `Voyants (${count(voyants)}) : une branche par LED, résistance puis LED, pour ${range[0]} à ${range[1]} mA.`,
      `Bandeaux (${count(bandeaux)}) : deux LED de même couleur en série derrière une seule résistance, calculée avec la somme des deux seuils.`,
      ...(buzzer ? ["Branche le buzzer directement entre les deux rails."] : []),
      FIN,
    ],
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

/** L'alarme de chaleur : thermistance, relais et diodes, sans transistor (sur le modèle de l'alarme d'un local radio). */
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
    etapes: [
      ALIM(true),
      "Voyant jaune : une branche résistance puis LED, toujours alimentée.",
      "Mets la thermistance CTN de 100 Ω en série avec la bobine du relais 9 V : à froid elle freine trop le courant, à chaud le relais colle.",
      "Pose une diode de roue libre aux bornes de la bobine, bague du côté +.",
      `Fais revenir au − les ${reds} LED rouges (chacune avec sa résistance) et le buzzer par le contact du relais : ils ne marchent que lorsqu'il colle.`,
      "Voyant vert : sa branche, et une diode qui l'éteint quand le relais colle.",
      FIN,
    ],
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
    etapes: [
      ALIM(),
      inv ? "Pose l'inverseur : sa patte du milieu (le commun) au rail +, chacune des deux autres vers une charge." : "Pose l'interrupteur en série : une patte au rail +, l'autre vers la charge.",
      inv ? "Relie le moteur à une sortie de l'inverseur et l'ampoule 9 V à l'autre, dans l'ordre que demande la fiche ; l'autre borne de chaque charge va au rail −." : `Relie l'ampoule 9 V${outputs.some((o) => o.key === "moteur") ? " et le moteur, en parallèle," : ""} entre la sortie de l'interrupteur et le rail −.`,
      `Ajoute le voyant (${COLOR_NAME[c][0]}) : une résistance et la LED, directement entre les deux rails, pour 6 à 16 mA.`,
      FIN,
    ],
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
    etapes: [
      ALIM(),
      `Fabrique un petit rail stable : une résistance depuis le rail +, puis la zener de ${String(vz).replace(".", ",")} V vers le rail −, bague (cathode) du côté de la résistance.`,
      "Branche chaque LED entre ce rail stable et le rail −, avec sa propre résistance.",
      `Calcule avec la tension de la zener, pas avec celle de la pile : R = (tension de la zener − seuil) / courant, pour ${lo} à ${hi} mA.`,
      FIN,
    ],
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
  const nuit = u.has("bc547") && sait(u, "2.2H") && d > 0.4 && r() < 0.4 + 0.5 * d;
  const pnp = !nuit && u.has("bc557") && sait(u, "2.2G") && (!u.has("bc547") || r() < 0.5);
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
    etapes: [
      ALIM(),
      pnp ? "Pose le BC557 : son émetteur au rail +. Les LED, chacune avec sa résistance, vont de son collecteur au rail −." : "Pose le BC547 : son émetteur au rail −. Les LED, chacune avec sa résistance, vont du rail + à son collecteur.",
      nuit ? "Pose un second BC547 devant le premier : la photorésistance, depuis le rail +, nourrit sa base quand il fait jour ; son collecteur tire alors vers le − la base du transistor des LED." : pnp ? "Relie la photorésistance entre la base et le rail − : à la lumière, elle tire la base vers le bas et le transistor conduit." : "Relie la photorésistance entre le rail + et la base : à la lumière, elle laisse passer le courant de base.",
      nuit ? "Une 10 kΩ du rail + vers la base du transistor des LED le sature dès que le premier se bloque, dans le noir. Une 10 kΩ entre base et émetteur de chaque transistor le tient bloqué au repos." : "Ajoute 10 kΩ entre la base et l'émetteur : dans le noir, elle garde le transistor bloqué.",
      "Calcule la résistance de chaque LED pour 8 à 18 mA.",
      FIN,
    ],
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
  return { famille: "crepuscule", challenge, solution, lecons: nuit ? ["2.2H"] : pnp ? ["2.2G"] : [] };
}

/** La ventilation commandée : un interrupteur, un BD139 et un moteur qui tire un demi-ampère (un BC547 grillerait). */
function ventilation(r: Rand, u: Set<string>, d: number): Gen | null {
  const c = pick(r, ["vert", "rouge", "jaune"] as LedColor[]);
  const temoin = r() < 0.5 + 0.4 * d;
  // v4.46 : avec la carte BD140, le moteur peut être commandé côté + par un PNP (l'interrupteur tire la base vers le −).
  const pnp = u.has("bd140") && sait(u, "2.2G") && (!u.has("bd139") || r() < 0.5);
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
    etapes: [
      ALIM(),
      pnp ? "Pose le BD140 : émetteur au rail +, le moteur entre son collecteur et le rail −." : "Pose le BD139 : émetteur au rail −, le moteur entre le rail + et son collecteur.",
      pnp ? "L'interrupteur relie la base au rail − à travers une résistance de quelques centaines d'ohms : fermé, il sature le transistor." : "L'interrupteur relie le rail + à la base à travers une résistance de quelques centaines d'ohms : fermé, il sature le transistor.",
      "Pose la diode de roue libre aux bornes du moteur, bague du côté le plus positif.",
      temoin ? `Ajoute le témoin (${COLOR_NAME[c][0]}) avec sa résistance, en parallèle sur le moteur : il s'allume avec lui.` : `Ajoute le voyant (${COLOR_NAME[c][0]}) avec sa résistance, directement entre les deux rails.`,
      FIN,
    ],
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
  return { famille: "ventilation", challenge, solution, lecons: pnp ? ["2.2G"] : [] };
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
    etapes: [
      ALIM(),
      `Mets en série, du rail + au rail − : une résistance de garde, le potentiomètre de 10 kΩ, puis la ${nom}.`,
      "Câble le potentiomètre en résistance variable : une patte d'extrémité et le curseur (la patte du milieu).",
      `Choisis la résistance de garde pour le courant maximal, potentiomètre à 0 Ω : entre ${fort[0]} et ${fort[1]} mA.`,
      ...(avecVoyant ? [`Ajoute le voyant (${COLOR_NAME[c2][0]}) sur sa propre branche, pour 6 à 16 mA.`] : []),
      FIN,
    ],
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
    etapes: [
      "Fais passer le + de la pile par la diode Schottky avant le rail + : anode du côté de la pile, bague du côté du montage. Le − va directement au rail −.",
      `Pose l'électrolytique de ${fCap(C)} entre les deux rails, patte + au rail +, et sa résistance de 10 kΩ en parallèle.`,
      `Monte une branche par LED, résistance puis LED, pour ${range[0]} à ${range[1]} mA : compte 9 − 0,3 V, la Schottky garde 0,3 V.`,
      "La fiche essaie aussi la pile à l'envers : rien ne doit s'allumer ni claquer.",
      FIN,
    ],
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

// ——— v4.106 : des sujets pour les premières leçons (boucle, interrupteurs, relais, transistor en interrupteur) ———

const inter = { kind: "resistor", role: "inter", closed: false } as const;
const AUTRES = (pris: LedColor[]) => (["vert", "jaune", "rouge", "blanc"] as LedColor[]).filter((c) => !pris.includes(c));

/** L'éclairage : un interrupteur, une ou deux ampoules 9 V en parallèle, et une LED (témoin ou veilleuse). */
function eclairage(r: Rand, u: Set<string>, d: number): Gen | null {
  const deux = r() < 0.3 + 0.5 * d;
  const temoin = r() < 0.5;
  const c = pick(r, ["vert", "jaune", "rouge", "blanc"] as LedColor[]);
  const range: [number, number] = d > 0.5 ? pick(r, RANGES_SERRES) : [6, 16];
  const ohms = resistorFor([c], range, [9]);
  if (!ohms) return null;
  const p = alim(new Plaque("b"), false);
  p.add(inter, "B+", "L3").add(lampe9, "L3", "B-");
  if (deux) p.add(lampe9, "L3", "B-");
  if (temoin) p.r(ohms, "L3", "L10").led(c, "L10", "L11").wire("L11", "B-", "#222");
  else p.r(ohms, "B+", "L20").led(c, "L20", "L21").wire("L21", "B-", "#222");
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.2);
  const client = pick(r, CLIENTS);
  const amp = deux ? "les deux ampoules 9 V" : "l'ampoule 9 V";
  const nom = COLOR_NAME[c][0];
  const challenge: Challenge = {
    id: "vs", level: 1, title: deux ? "L'éclairage de l'atelier" : "La lampe de l'établi", client,
    pitch: "Une boucle qu'on ouvre et qu'on ferme, et une LED qui renseigne.",
    etapes: [
      ALIM(),
      "Pose l'interrupteur en série : une patte au rail +, l'autre sur une rangée libre de la plaque.",
      deux ? "Branche les deux ampoules 9 V en parallèle : chacune va de la sortie de l'interrupteur au rail −. Si l'une claque, l'autre reste allumée." : "Branche l'ampoule 9 V entre la sortie de l'interrupteur et le rail −. Prends bien celle de 9 V : celle de 6 V claquerait.",
      temoin
        ? `Témoin (${nom}) : une résistance puis la LED, patte longue du côté +, de la sortie de l'interrupteur au rail −. Il s'allume avec ${deux ? "les ampoules" : "l'ampoule"}.`
        : `Veilleuse (${nom}) : une résistance puis la LED, patte longue du côté +, directement entre le rail + et le rail −. Elle ne dépend pas de l'interrupteur.`,
      `Calcule la résistance de la LED pour ${range[0]} à ${range[1]} mA : R = (9 V − seuil de la LED) / courant.`,
      FIN,
    ],
    story: `${client} veut un éclairage simple : ${amp} ${deux ? "commandées" : "commandée"} par un interrupteur, et ${temoin ? "un témoin qui montre de loin que la lumière est restée allumée" : "une veilleuse qui reste allumée pour retrouver l'interrupteur dans le noir"}.`,
    specs: [
      `Interrupteur ouvert : ${deux ? "les deux ampoules sont éteintes" : "l'ampoule est éteinte"}. Fermé : ${deux ? "elles brillent toutes les deux" : "elle brille"}, sans claquer.`,
      temoin ? `La ${nom} s'allume et s'éteint avec ${deux ? "les ampoules" : "l'ampoule"}.` : `La ${nom} reste allumée dans les deux positions de l'interrupteur.`,
      `La LED reçoit entre ${range[0]} et ${range[1]} mA quand elle est allumée.`,
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: "lampe", count: deux ? 2 : 1, name: deux ? "ampoules" : "ampoule" }, { key: `led:${c}`, count: 1, name: nom }],
    envs: SW, want: (e) => ({ lampe: !!e.sw, [`led:${c}`]: temoin ? !!e.sw : true }),
    led: range, maxMA, needs: { inter: 1 },
    size: sizeOf(solution),
    tips: ["L'interrupteur se pose en série, entre le rail + et ce qu'il commande.", temoin ? "Le témoin se branche après l'interrupteur, en parallèle sur l'ampoule." : "La veilleuse se branche avant l'interrupteur, directement sur les rails."],
    xpPerStar: 0,
  };
  return { famille: "eclairage", challenge, solution, lecons: deux ? ["2G"] : [] };
}

/** Le sélecteur : un inverseur allume un groupe de LED ou l'autre, jamais les deux. */
function selecteur(r: Rand, u: Set<string>, d: number): Gen | null {
  const [c1, c2] = pick(r, [["vert", "rouge"], ["jaune", "rouge"], ["vert", "jaune"], ["blanc", "rouge"], ["vert", "blanc"]] as [LedColor, LedColor][]);
  const n = 1 + Math.floor(r() * (1 + 1.6 * d));
  const garde = r() < 0.25 + 0.5 * d;
  const c3 = pick(r, AUTRES([c1, c2]));
  const range: [number, number] = d > 0.5 ? pick(r, RANGES_SERRES) : pick(r, [[6, 16], [8, 16], [6, 14]] as [number, number][]);
  const p = alim(new Plaque("b"), false);
  // Commun (patte du milieu) au rail + ; patte de gauche au repos, patte de droite une fois basculé.
  p.tri({ kind: "resistor", role: "inverseur", closed: false }, 3, "L").wire("B+", "L4", "#d33");
  let col = 8;
  for (const [c, from] of [[c1, "L3"], [c2, "L5"]] as [LedColor, string][]) {
    const ohms = resistorFor([c], range, [9]);
    if (!ohms) return null;
    for (let k = 0; k < n; k++, col += 3) p.r(ohms, from, `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
  }
  if (garde) { const ohms = resistorFor([c3], range, [9]); if (!ohms) return null; p.r(ohms, "B+", `L${col}`).led(c3, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222"); }
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.2);
  const client = pick(r, CLIENTS);
  const g1 = plural(n, c1), g2 = plural(n, c2);
  const s = n > 1 ? "s" : "";
  const challenge: Challenge = {
    id: "vs", level: 1, title: pick(r, ["Le signal de voie", "Le voyant « libre / occupé »", "Le sélecteur de régie"]), client,
    pitch: "Un inverseur : soit l'un, soit l'autre, jamais les deux.",
    etapes: [
      ALIM(),
      "Pose l'inverseur sur la plaque et relie sa patte du milieu (le commun) au rail +.",
      `Patte de gauche (position de repos) : ${g1}, ${n > 1 ? "chacune sur sa branche avec sa résistance" : "avec sa résistance"}, jusqu'au rail −.`,
      `Patte de droite (position basculée) : ${g2}, ${n > 1 ? "chacune sur sa branche avec sa résistance" : "avec sa résistance"}, jusqu'au rail −.`,
      ...(garde ? [`Voyant de présence (${COLOR_NAME[c3][0]}) : une résistance puis la LED, directement entre les deux rails.`] : []),
      `Calcule chaque résistance pour ${range[0]} à ${range[1]} mA : R = (9 V − seuil de la LED) / courant. Le seuil change avec la couleur.`,
      FIN,
    ],
    story: `${client} veut un signal à deux états : ${g1} quand l'inverseur est au repos, ${g2} quand on le bascule${garde ? `, et une ${COLOR_NAME[c3][0]} qui prouve que la pile est branchée` : ""}.`,
    specs: [
      `Inverseur au repos : ${g1} allumée${s}, ${g2} éteinte${s}.`,
      `Inverseur basculé : ${g2} allumée${s}, ${g1} éteinte${s}.`,
      ...(garde ? [`La ${COLOR_NAME[c3][0]} reste allumée dans les deux positions.`] : []),
      `Chaque LED allumée reçoit entre ${range[0]} et ${range[1]} mA.`,
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: `led:${c1}`, count: n, name: COLOR_NAME[c1][n > 1 ? 1 : 0] }, { key: `led:${c2}`, count: n, name: COLOR_NAME[c2][n > 1 ? 1 : 0] }, ...(garde ? [{ key: `led:${c3}` as OutKey, count: 1, name: COLOR_NAME[c3][0] }] : [])],
    envs: SW, want: (e) => ({ [`led:${c1}`]: !e.sw, [`led:${c2}`]: !!e.sw, ...(garde ? { [`led:${c3}`]: true } : {}) }),
    led: range, maxMA, needs: { inverseur: 1 },
    size: sizeOf(solution),
    tips: ["Le commun de l'inverseur est sa patte du milieu : c'est lui qui reçoit le +.", "Une LED rouge et une LED blanche n'ont pas le même seuil : leur résistance n'est pas la même pour un même courant."],
    xpPerStar: 0,
  };
  return { famille: "selecteur", challenge, solution, lecons: n > 1 ? ["2G"] : [] };
}

/** La télécommande : un interrupteur alimente la bobine d'un relais, dont le contact commande la charge. */
function telecommande(r: Rand, u: Set<string>, d: number): Gen | null {
  const roue = u.has("diode") && sait(u, "7E");
  const mot = u.has("moteur") && r() < 0.5;
  const c = pick(r, ["vert", "jaune", "rouge"] as LedColor[]);
  const temoin = r() < 0.4 + 0.5 * d;
  const ohms = resistorFor([c], [6, 16], [9]);
  if (!ohms) return null;
  const p = alim(new Plaque("b"), false).relay(20, 9);
  // Bobine : H20 / L20. Contact : commun H23, travail L23.
  p.add(inter, "B+", "H20").wire("L20", "B-", "#222");
  if (roue) p.add({ kind: "diode" }, "L20", "H20");
  p.wire("B+", "H23", "#d33").add(mot ? moteur : lampe9, "L23", "B-");
  if (temoin) p.r(ohms, "L23", "L28").led(c, "L28", "L29").wire("L29", "B-", "#222");
  else p.r(ohms, "B+", "L8").led(c, "L8", "L9").wire("L9", "B-", "#222");
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.2);
  const client = pick(r, CLIENTS);
  const charge = mot ? "le ventilateur" : "le projecteur (l'ampoule 9 V)";
  const nom = COLOR_NAME[c][0];
  const challenge: Challenge = {
    id: "vs", level: 1, title: mot ? "Le ventilateur télécommandé" : "Le projecteur télécommandé", client,
    pitch: "Un petit interrupteur commande le relais, le relais commande la charge.",
    etapes: [
      ALIM(),
      "Pose le relais 9 V à cheval sur la rainure. Circuit de commande : l'interrupteur va du rail + à une borne de l'électroaimant, l'autre borne de l'électroaimant va au rail −.",
      ...(roue ? ["Pose la diode de roue libre aux bornes de l'électroaimant, bague du côté +."] : []),
      `Circuit de puissance : le contact commun du relais au rail +, le contact « travail » vers ${mot ? "le moteur" : "l'ampoule 9 V"}, dont l'autre borne va au rail −.`,
      temoin
        ? `Témoin (${nom}) : une résistance puis la LED, du contact « travail » au rail −. Il s'allume quand le relais colle.`
        : `Voyant de présence (${nom}) : une résistance puis la LED, directement entre les deux rails.`,
      "Calcule la résistance de la LED pour 6 à 16 mA.",
      FIN,
    ],
    story: `${client} veut commander ${charge} depuis un petit interrupteur de pupitre : l'interrupteur ne porte que le courant du relais, c'est le contact du relais qui alimente la charge.`,
    specs: [
      `Interrupteur ouvert : ${mot ? "le moteur est à l'arrêt" : "l'ampoule est éteinte"}. Fermé : le relais colle et ${mot ? "le moteur tourne" : "l'ampoule brille"}.`,
      `L'interrupteur n'alimente que l'électroaimant du relais : ${mot ? "le moteur" : "l'ampoule"} passe par le contact.`,
      temoin ? `La ${nom} s'allume en même temps que ${mot ? "le moteur" : "l'ampoule"}, entre 6 et 16 mA.` : `La ${nom} reste allumée dans les deux positions, entre 6 et 16 mA.`,
      ...(roue ? ["L'électroaimant du relais a sa diode de roue libre."] : []),
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: mot ? "moteur" : "lampe", count: 1, name: mot ? "moteur" : "ampoule" }, { key: `led:${c}`, count: 1, name: nom }],
    envs: SW, want: (e) => ({ [mot ? "moteur" : "lampe"]: !!e.sw, [`led:${c}`]: temoin ? !!e.sw : true }),
    led: [6, 16], maxMA, ...(roue ? { flyback: true } : {}), needs: { relais: 1, inter: 1 },
    size: sizeOf(solution),
    tips: ["Deux circuits séparés : la commande (interrupteur et électroaimant) et la puissance (contact et charge).", "Prends le relais 9 V : celui de 5 V n'est pas fait pour la pile."],
    xpPerStar: 0,
  };
  return { famille: "telecommande", challenge, solution, lecons: roue ? ["7E"] : [] };
}

/** Le voyant commandé : un interrupteur ne fournit que le courant de base, le BC547 allume les LED. */
function commande(r: Rand, u: Set<string>, d: number): Gen | null {
  const n = 1 + Math.floor(r() * (1.5 + 2 * d));
  const c = pick(r, ["rouge", "jaune", "vert", "blanc"] as LedColor[]);
  const range: [number, number] = d > 0.5 ? pick(r, [[8, 12], [10, 14], [12, 16]] as [number, number][]) : [8, 18];
  // Le transistor saturé garde environ 0,1 V : on calcule comme sur 9 V.
  const ohms = resistorFor([c], range, [8.9]);
  if (!ohms) return null;
  const p = alim(new Plaque("b"), false);
  p.tri({ kind: "transistor", bjt: "npn", model: "bc547" }, 3, "L").wire("L5", "B-", "#222").r(10000, "L4", "B-");
  p.add(inter, "B+", "H8").r(4700, "H8", "L4");
  let col = 14;
  for (let k = 0; k < n; k++, col += 4) p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "L3");
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.25);
  const client = pick(r, CLIENTS);
  const label = plural(n, c);
  const challenge: Challenge = {
    id: "vs", level: 2, title: n > 1 ? "La rampe commandée" : "Le voyant commandé", client,
    pitch: "Un petit courant de base, un courant de LED : le transistor sert d'interrupteur.",
    etapes: [
      ALIM(),
      "Pose le BC547 (face plate vers toi : collecteur, base, émetteur) et relie son émetteur au rail −.",
      `Monte ${n > 1 ? `les ${n} LED, chacune avec sa résistance,` : "la LED et sa résistance"} entre le rail + et le collecteur, patte longue du côté +.`,
      "Commande : l'interrupteur part du rail + et rejoint la base à travers une résistance de base de 4,7 kΩ.",
      "Ajoute 10 kΩ entre la base et le rail − : interrupteur ouvert, elle garde le transistor bloqué.",
      `Calcule la résistance de chaque LED pour ${range[0]} à ${range[1]} mA : le transistor saturé ne garde presque rien, compte 9 V.`,
      FIN,
    ],
    story: `${client} veut allumer ${label} depuis une commande qui ne peut fournir que 2 mA : un transistor doit faire l'interrupteur.`,
    specs: [
      `Interrupteur ouvert : ${label} éteinte${n > 1 ? "s" : ""}. Fermé : allumée${n > 1 ? "s" : ""}.`,
      "L'interrupteur ne fournit que le courant de base d'un transistor NPN : le courant des LED passe par le collecteur.",
      `Chaque LED allumée reçoit entre ${range[0]} et ${range[1]} mA.`,
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: outputsOf(Array.from({ length: n }, () => c), false),
    envs: SW, want: (e) => ({ [`led:${c}`]: !!e.sw }),
    led: range, maxMA, needs: { npn: 1, inter: 1 },
    size: sizeOf(solution),
    tips: ["BC547 : émetteur au −, la charge entre le + et le collecteur.", "Une résistance de base de 4,7 kΩ donne près de 2 mA : assez pour saturer franchement."],
    xpPerStar: 0,
  };
  return { famille: "commande", challenge, solution };
}

export const GABARITS_CABLAGE: Gabarit[] = [
  { famille: "feux", lecons: ["2B", "2G", "3D"], nom: "Signalisation", bonus: 1, poids: (u, d) => 1.1 - 0.7 * Math.min(1, d), gen: feux },
  { famille: "guirlande", lecons: ["2F", "2K", "3D"], nom: "Guirlande économe", bonus: 1.2, poids: () => 0.6, gen: guirlande },
  { famille: "pupitre", lecons: ["2F", "2G", "3D"], nom: "Pupitre de régie", bonus: 1.4, poids: (u, d) => (d >= 0.3 ? 0.3 + Math.min(1, d) : 0), gen: pupitre },
  {
    famille: "alarme", lecons: ["3C", "6J", "7E"], nom: "Alarme de chaleur", bonus: 1.6, gen: (r, u, d) => alarme(r, d),
    poids: (u, d) => (["ctn", "relais", "diode", "buzzer", "fusible"].every((k) => u.has(k)) ? 0.2 + Math.min(1, d) : 0),
  },
  // v4.106 : les sujets des premières leçons.
  { famille: "eclairage", lecons: ["1B", "3A", "3D"], nom: "Éclairage", bonus: 1, gen: eclairage, poids: (u, d) => (u.has("lampe") && u.has("inter") ? 0.9 - 0.6 * Math.min(1, d) : 0) },
  { famille: "selecteur", lecons: ["3A", "3D"], nom: "Signal à deux états", bonus: 1.1, gen: selecteur, poids: (u, d) => (u.has("inverseur") ? 0.8 - 0.4 * Math.min(1, d) : 0) },
  { famille: "telecommande", lecons: ["3A", "3C", "3D"], nom: "Relais télécommandé", bonus: 1.3, gen: telecommande, poids: (u) => (u.has("relais") && u.has("inter") && u.has("lampe") ? 0.6 : 0) },
  { famille: "commande", lecons: ["2.1C", "2.1G", "2.2A", "2.2B", "2.2C"], nom: "Transistor en interrupteur", bonus: 1.4, gen: commande, poids: (u, d) => (u.has("bc547") && u.has("inter") ? 0.5 + 0.3 * d : 0) },
  // v4.45 : interrupteurs, ampoules et moteur ; zener ; puis les transistors du niveau 2.
  { famille: "baie", lecons: ["3A", "3D"], nom: "Baie technique", bonus: 1.2, gen: baie, poids: (u, d) => (u.has("lampe") && u.has("moteur") && (u.has("inter") || u.has("inverseur")) ? 0.5 + 0.3 * d : 0) },
  { famille: "regulee", lecons: ["2K", "6I"], nom: "Voyants régulés", bonus: 1.5, gen: (r, u, d) => regulee(r, d), poids: (u, d) => (u.has("zener") ? 0.2 + 0.6 * d : 0) },
  { famille: "crepuscule", lecons: ["2.2C"], nom: "Interrupteur crépusculaire", bonus: 1.6, gen: crepuscule, poids: (u, d) => (u.has("ldr") && (u.has("bc547") || u.has("bc557")) ? 0.4 + 0.6 * d : 0) },
  { famille: "ventilation", lecons: ["2.2D", "7E"], nom: "Ventilation commandée", bonus: 1.5, gen: ventilation, poids: (u, d) => ((u.has("bd139") || u.has("bd140")) && u.has("inter") && u.has("moteur") && u.has("diode") ? 0.3 + 0.6 * d : 0) },
  // v4.46 : potentiomètre, diode Schottky.
  { famille: "variateur", lecons: ["3D", "3E"], nom: "Variateur de veilleuse", bonus: 1.3, gen: (r, u, d) => variateur(r, d), poids: (u, d) => (u.has("pot") ? 0.4 + 0.4 * d : 0) },
  { famille: "protection", lecons: ["5G", "6D", "6J"], nom: "Boîtier détrompé", bonus: 1.3, bac: () => ({ caps: [100e-9, 10e-6, 220e-6, 470e-6, 1000e-6] }), gen: (r, u, d) => protection(r, d), poids: (u, d) => (u.has("schottky") && u.has("condensateur") ? 0.4 + 0.4 * d : 0) },
];
