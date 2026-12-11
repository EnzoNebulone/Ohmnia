/**
 * Les gabarits « signaux » (v4.46) : condensateur, bobine, GBF, oscilloscope, écouteur et haut-parleur.
 * Ces montages ne se jugent pas à l'arrêt : la correction les fait tourner dans le temps (engine/dynamique.ts)
 * et mesure ce qu'entend l'écouteur, ce que reçoit le haut-parleur, combien de temps la LED tient.
 * Les seuils viennent du corrigé lui-même, avec de la marge : toute autre façon juste de câbler passe.
 */
import type { Challenge, Dyn, DynCible } from "../challenge";
import { mesurer } from "../dynamique";
import { simulate, type Board, type Generator } from "../breadboard";
import type { Wave } from "../circuit";
import type { LedColor } from "../leds";
import { Plaque } from "../plaque";
import { FIN, CLIENTS, COLOR_NAME, pick, sait, SW, VF, VS_RESISTORS, sizeOf, type Gabarit, type Gen, type Rand } from "./outils";

const sine = (peak: number, freq: number, offset?: number): Wave => ({ shape: "sine", peak, freq, ...(offset ? { offset } : {}) });
const fHz = (f: number) => (f >= 1000 ? `${(f / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kHz` : `${f} Hz`);
const fNum = (x: number, d = 1) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
const fC = (f: number) => (f >= 1e-6 ? `${fNum(f * 1e6, 0)} µF` : `${fNum(f * 1e9, 0)} nF`);
const floorTo = (x: number, s: number) => Math.floor(x / s) * s;
const ceilTo = (x: number, s: number) => Math.ceil(x / s) * s;
const nearest = (xs: number[], x: number) => xs.reduce((b, y) => (Math.abs(Math.log(y / x)) < Math.abs(Math.log(b / x)) ? y : b));

/** Une mesure sur le corrigé : la plus défavorable des pièces visées, ou null si rien ne se mesure. */
function sur(board: Board, d: Omit<Dyn, "plage" | "texte">): number | null {
  const r = mesurer(board, { ...d, plage: [0, Infinity], texte: "" });
  return "why" in r ? null : Math.min(...r.values);
}
const NONPOL = [10e-9, 22e-9, 47e-9, 68e-9, 100e-9, 220e-9, 470e-9];
const scopeSur = (u: Set<string>, sur: DynCible, ou: string) => (u.has("oscillo") ? { sur, texte: `Montre le signal ${ou} à l'oscilloscope : sonde sur une borne, pince de masse sur l'autre.` } : undefined);
const vide = { hot: false, dark: false };

// ——— L'écoute filtrée : un filtre RC devant un écouteur ———

function ecoute(r: Rand, u: Set<string>, d: number): Gen | null {
  const bas = r() < 0.55;
  // Passe-bas : garder la voix, couper le sifflement. Passe-haut : couper le ronflement du secteur.
  const [fPass, fStop] = bas ? pick(r, [[200, 5000], [300, 4000], [400, 8000], [250, 3000], [150, 2500]] as const) : pick(r, [[2000, 100], [3000, 150], [1500, 50], [4000, 200]] as const);
  const fc = Math.sqrt(fPass * fStop);
  const p = new Plaque("s");
  p.wire("T-", "B-", "#222");
  const ear = { kind: "resistor", role: "ecouteur", ohms: 2000 } as const;
  if (bas) {
    const R = pick(r, [1000, 2200, 4700]);
    const rth = ((R + 50) * 2000) / (R + 2050);
    const C = nearest(NONPOL, 1 / (2 * Math.PI * rth * fc));
    p.r(R, "T+", "L10").add({ kind: "capacitor", farads: C }, "L10", "B-").add(ear, "L10", "B-");
  } else {
    // Le condensateur en série, l'écouteur (et au besoin une résistance en parallèle) derrière.
    const R = d > 0.4 ? pick(r, [1000, 2200]) : null;
    const rl = R ? (R * 2000) / (R + 2000) : 2000;
    const C = nearest(NONPOL, 1 / (2 * Math.PI * (rl + 50) * fc));
    p.add({ kind: "capacitor", farads: C }, "T+", "L10").add(ear, "L10", "B-");
    if (R) p.r(R, "L10", "B-");
  }
  const gen: Generator = { wave: { ...sine(2, fPass), others: [sine(2, fStop)] }, ohms: 50, label: `GBF · ${fHz(fPass)} + ${fHz(fStop)}` };
  const solution: Board = { ...p.board(), gen };
  const per = (f: number) => Math.max(12, Math.ceil(f / 100));
  const pass = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(2, fPass), periodes: per(fPass) });
  const stop = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(2, fStop), periodes: per(fStop) });
  if (pass === null || stop === null) return null;
  // Sans filtre, l'écouteur reçoit presque tout : 4 V crête à crête moins la chute dans le GBF.
  const brut = (4 * 2000) / 2050;
  const min = floorTo(pass * 0.8, 0.1), max = ceilTo(Math.max(stop * 1.35, 0.05), 0.05);
  if (min < 1.2 || max > brut * 0.55 || min < max * 2) return null;
  const voix = bas ? "la voix" : "la musique", bruit = bas ? "le sifflement" : "le ronflement du secteur";
  const dyn: Dyn[] = [
    { mesure: "pp", cible: "ecouteur", wave: sine(2, fPass), periodes: per(fPass), plage: [min, 99], texte: `À ${fHz(fPass)} (${voix}), l'écouteur reçoit au moins ${fNum(min)} V crête à crête` },
    { mesure: "pp", cible: "ecouteur", wave: sine(2, fStop), periodes: per(fStop), plage: [0, max], texte: `À ${fHz(fStop)} (${bruit}), il reçoit au plus ${fNum(max, 2)} V crête à crête` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: bas ? "L'écoute sans sifflement" : "L'écoute sans ronflement", client,
    pitch: bas ? "Un filtre passe-bas devant l'écouteur." : "Un filtre passe-haut devant l'écouteur.",
    etapes: [
      "Le générateur est déjà branché entre T+ et T− : pas de pile dans ce sujet.",
      bas ? "Monte un passe-bas : une résistance en série depuis T+, puis un condensateur vers T−." : "Monte un passe-haut : un condensateur en série depuis T+, puis une résistance vers T−.",
      "Branche l'écouteur de 2 kΩ à la sortie du filtre, entre le point milieu et T−.",
      `Choisis R et C pour placer la coupure entre les deux sons : fc = 1 / (6,28 × R × C), entre ${fHz(Math.min(fPass, fStop))} et ${fHz(Math.max(fPass, fStop))}.`,
      "Mets en marche : la fiche essaie chaque son seul et mesure ce que reçoit l'écouteur.",
    ],
    story: `${client} enregistre ${voix} avec ${bruit} par-dessus. Le GBF rejoue les deux à la fois, ${fHz(fPass)} et ${fHz(fStop)}, 4 V crête à crête, entre T+ et T−. Branche l'écouteur de 2 kΩ derrière un filtre RC qui garde ${voix} et coupe ${bruit}.`,
    specs: [`Le GBF joue ${fHz(fPass)} et ${fHz(fStop)} ensemble entre T+ et T− ; l'écouteur de 2 kΩ est la sortie.`, ...dyn.map((x) => `${x.texte}.`)],
    outputs: [], envs: [vide], want: () => ({}), led: [0, 100], needs: { condensateur: 1, ecouteur: 1 }, dyn,
    size: sizeOf(solution),
    tips: [
      `Coupure d'un filtre RC : fc = 1 / (2π R C). Vise entre les deux sons, vers ${fHz(Math.round(fc / 10) * 10)}.`,
      bas ? "Passe-bas : la résistance en série, le condensateur en parallèle sur l'écouteur." : "Passe-haut : le condensateur en série ; l'écouteur (2 kΩ) sert lui-même de résistance.",
      "La fiche essaie chaque son seul et mesure la tension aux bornes de l'écouteur.",
    ],
    xpPerStar: 0,
  };
  return { famille: "ecoute", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

// ——— L'accord : un circuit LC qui choisit une station ———

function accord(r: Rand, u: Set<string>, d: number): Gen | null {
  const L = pick(r, [10e-3, 100e-3]);
  const C = pick(r, L === 0.1 ? [22e-9, 47e-9, 100e-9, 220e-9] : [220e-9, 470e-9]);
  const f0 = Math.round(1 / (2 * Math.PI * Math.sqrt(L * C)) / 10) * 10;
  const fAutre = Math.round((f0 * (r() < 0.5 ? 2.3 : 0.42)) / 10) * 10;
  const Rant = pick(r, [4700, 10000]);
  const p = new Plaque("s");
  p.wire("T-", "B-", "#222").r(Rant, "T+", "L10").add({ kind: "inductor", henries: L }, "L10", "B-").add({ kind: "capacitor", farads: C }, "L10", "B-");
  const gen: Generator = { wave: { ...sine(4, f0), others: [sine(4, fAutre)] }, ohms: 50, label: `Antenne · ${fHz(f0)} + ${fHz(fAutre)}` };
  const solution: Board = { ...p.board(), gen };
  const per = 30;
  const a = sur(solution, { mesure: "pp", cible: "bobine", wave: sine(4, f0), periodes: per });
  const b = sur(solution, { mesure: "pp", cible: "bobine", wave: sine(4, fAutre), periodes: per });
  if (a === null || b === null || a < 3 * b) return null;
  const min = floorTo(a * 0.75, 0.1), max = ceilTo(b * 1.4, 0.05);
  if (min < 0.5) return null;
  const st = pick(r, ["Radio Labo", "Radio Vallée", "Ondes du Port", "Radio Forges"]);
  const dyn: Dyn[] = [
    { mesure: "pp", cible: "bobine", wave: sine(4, f0), periodes: per, plage: [min, 99], texte: `${st} (${fHz(f0)}) sort au moins ${fNum(min)} V crête à crête aux bornes de la bobine` },
    { mesure: "pp", cible: "bobine", wave: sine(4, fAutre), periodes: per, plage: [0, max], texte: `La station voisine (${fHz(fAutre)}) n'y laisse pas plus de ${fNum(max, 2)} V crête à crête` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "L'accord sur une station", client,
    pitch: "Une bobine et un condensateur qui choisissent une fréquence.",
    etapes: [
      "Le générateur joue l'antenne entre T+ et T− : pas de pile dans ce sujet.",
      "Pose une résistance d'antenne en série depuis T+.",
      "Derrière elle, mets une bobine et un condensateur en parallèle, jusqu'à T− : c'est le circuit d'accord.",
      `Choisis la bobine et le condensateur dont la résonance tombe sur ${st} : f0 = 1 / (6,28 × √(L × C)).`,
      "Mets en marche : la fiche fait jouer chaque station seule et mesure la tension sur la bobine.",
    ],
    story: `${client} capte deux stations à la fois (le GBF joue l'antenne entre T+ et T−, 8 V crête à crête chacune). Monte un circuit d'accord : une résistance d'antenne depuis T+, puis une bobine et un condensateur en parallèle jusqu'à T−, accordés sur ${st}.`,
    specs: [`Bobine et condensateur en parallèle jusqu'à T−, derrière une résistance d'antenne.`, ...dyn.map((x) => `${x.texte}.`)],
    outputs: [], envs: [vide], want: () => ({}), led: [0, 100], needs: { condensateur: 1, bobine: 1 }, dyn,
    size: sizeOf(solution),
    tips: [
      `f0 = 1 / (2π √(L C)) : cherche le couple bobine et condensateur qui tombe sur ${fHz(f0)}.`,
      "La résistance d'antenne règle la finesse : trop faible, le circuit laisse tout passer ; trop forte, il ne reste presque rien.",
      "La fiche fait jouer chaque station seule et mesure la tension aux bornes de la bobine.",
    ],
    xpPerStar: 0,
  };
  return { famille: "accord", challenge, solution, gen, scope: scopeSur(u, "bobine", "du circuit d'accord") };
}

// ——— La liaison : un haut-parleur derrière un condensateur ———

function liaison(r: Rand, u: Set<string>, d: number): Gen | null {
  const f = pick(r, [400, 800, 1000, 1500]);
  const offset = pick(r, [2, 3, 4]);
  const C = pick(r, [220e-6, 470e-6, 1000e-6]);
  const p = new Plaque("s");
  // L'électrolytique : + côté ampli (le continu y est positif).
  p.wire("T-", "B-", "#222").add({ kind: "capacitor", farads: C }, "T+", "L10").add({ kind: "resistor", role: "ecouteur", ohms: 8 }, "L10", "B-");
  const gen: Generator = { wave: sine(1, f, offset), ohms: 2, label: `Ampli · ${fNum(offset)} V continu + ${fHz(f)}` };
  const solution: Board = { ...p.board(), gen };
  // Le temps que le condensateur se charge au continu de l'ampli : une dizaine de constantes de temps.
  const periodes = Math.ceil(10 * 10 * C * f) + 12;
  const pp = sur(solution, { mesure: "pp", cible: "hp", periodes });
  const dc = sur(solution, { mesure: "dc", cible: "hp", periodes });
  if (pp === null || dc === null) return null;
  const min = floorTo(pp * 0.85, 0.1);
  const maxDc = 5;
  if (min < 0.8 || dc > 1) return null;
  const dyn: Dyn[] = [
    { mesure: "pp", cible: "hp", periodes, plage: [min, 99], texte: `À ${fHz(f)}, le haut-parleur reçoit au moins ${fNum(min)} V crête à crête` },
    { mesure: "dc", cible: "hp", periodes, plage: [0, maxDc], texte: `Pas de continu dans sa bobine : moins de ${maxDc} mA en moyenne` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 2, title: "La liaison du haut-parleur", client,
    pitch: "Le son passe, le continu reste dehors.",
    etapes: [
      "La sortie de l'ampli est déjà branchée entre T+ et T− : pas de pile dans ce sujet.",
      "Mets un condensateur en série entre T+ et le haut-parleur de 8 Ω ; l'autre borne du haut-parleur va à T−.",
      `Prends-le assez gros pour laisser passer ${fHz(f)} : il doit opposer bien moins que 8 Ω à cette fréquence.`,
      "C'est un électrolytique : sa patte + du côté de l'ampli.",
      "Mets en marche : la fiche mesure le son et le continu que reçoit le haut-parleur.",
    ],
    story: `${client} branche un haut-parleur de 8 Ω sur une sortie d'ampli posée sur ${fNum(offset)} V de continu, avec le son par-dessus (2 V crête à crête à ${fHz(f)}), entre T+ et T−. En direct, ${fNum((offset / 10) * 1000, 0)} mA de continu chaufferaient sa bobine : relie-le pour que seul le son passe.`,
    specs: [`L'ampli sort ${fNum(offset)} V de continu et ${fHz(f)} entre T+ et T−.`, ...dyn.map((x) => `${x.texte}.`)],
    outputs: [], envs: [vide], want: () => ({}), led: [0, 100], needs: { condensateur: 1, hp: 1 }, dyn,
    size: sizeOf(solution),
    tips: [
      `Un condensateur en série bloque le continu. Il doit laisser passer ${fHz(f)} : 1 / (2π f C) bien plus petit que 8 Ω.`,
      "Électrolytique : la patte longue (+) côté ampli. À l'envers, il claque.",
      "Un trop petit condensateur coupe aussi le son.",
    ],
    xpPerStar: 0,
  };
  return { famille: "liaison", challenge, solution, gen, scope: scopeSur(u, "hp", "aux bornes du haut-parleur") };
}

// ——— Le lissage : redresser et lisser un transformateur pour une LED ———

function lissage(r: Rand, u: Set<string>, d: number): Gen | null {
  const c = pick(r, ["rouge", "vert", "jaune", "blanc"] as LedColor[]);
  const iVise = pick(r, [8, 10, 12, 15]);
  const R = nearest(VS_RESISTORS, (12 - 0.7 - VF(c) - 0.4) / (iVise / 1000));
  const C = pick(r, d > 0.5 ? [220e-6, 470e-6] : [470e-6, 1000e-6]);
  const p = new Plaque("s");
  p.wire("T-", "B-", "#222").add({ kind: "diode" }, "T+", "L6").add({ kind: "capacitor", farads: C }, "L6", "B-").r(R, "L6", "L10").led(c, "L10", "L11").wire("L11", "B-", "#222");
  const gen: Generator = { wave: sine(12, 50), ohms: 1, label: "Transfo · 12 V crête ∿ 50 Hz" };
  const solution: Board = { ...p.board(), gen };
  const lo = sur(solution, { mesure: "min", cible: "led", periodes: 12 });
  const moy = sur(solution, { mesure: "dc", cible: "led", periodes: 12 });
  if (lo === null || moy === null || lo < 3) return null;
  const min = floorTo(lo * 0.8, 0.5);
  const plage: [number, number] = [floorTo(moy * 0.8, 1), ceilTo(moy * 1.2, 1)];
  const nom = COLOR_NAME[c][0];
  const dyn: Dyn[] = [
    { mesure: "dc", cible: "led", periodes: 12, plage, texte: `La ${nom} reçoit en moyenne entre ${plage[0]} et ${plage[1]} mA` },
    { mesure: "min", cible: "led", periodes: 12, plage: [min, 999], texte: `Elle ne scintille pas : jamais moins de ${fNum(min)} mA, même au creux du secteur` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Le voyant sur transformateur", client,
    pitch: "Redresser, lisser, et plus de scintillement.",
    etapes: [
      "Le transformateur est déjà branché entre T+ et T− : pas de pile dans ce sujet.",
      "Pose une diode en série depuis T+, bague du côté du montage : elle ne laisse passer que les alternances positives.",
      "Derrière la diode, pose le condensateur réservoir vers T−, patte + du côté de la diode.",
      `Branche la ${nom} et sa résistance aux bornes du condensateur : compte environ 11 V.`,
      "Mets en marche : la fiche mesure le courant de la LED et son ondulation.",
    ],
    story: `${client} n'a qu'un transformateur : 12 V crête, alternatif à 50 Hz, entre T+ et T−. Il veut une ${nom} qui ne scintille pas : redresse avec une diode, lisse avec un condensateur réservoir, et limite le courant.`,
    specs: dyn.map((x) => `${x.texte}.`),
    outputs: [{ key: `led:${c}`, count: 1, name: nom }], envs: [vide], want: () => ({}), led: [0, 100], needs: { condensateur: 1 }, dyn,
    size: sizeOf(solution),
    tips: [
      "Diode depuis T+ : elle ne laisse passer que les alternances positives. Le condensateur se charge à la crête (12 V moins 0,7 V).",
      "Ondulation ≈ I / (f × C) : plus le condensateur est gros, moins la tension retombe entre deux crêtes.",
      "Électrolytique : le + côté cathode de la diode. Puis la résistance et la LED vers T−.",
    ],
    xpPerStar: 0,
  };
  return { famille: "lissage", challenge, solution, gen };
}

// ——— La minuterie : la LED reste allumée après l'ouverture de l'interrupteur ———

function minuterie(r: Rand, u: Set<string>, d: number): Gen | null {
  const c = pick(r, ["rouge", "vert", "jaune", "blanc"] as LedColor[]);
  const R2 = pick(r, [470, 1000, 2200, 4700]);
  const C = pick(r, [100e-6, 220e-6, 470e-6, 1000e-6]);
  const R1 = pick(r, [47, 100]);
  const p = new Plaque("s");
  p.wire("T+", "B+", "#d33").wire("T-", "B-", "#222");
  p.add({ kind: "resistor", role: "inter", closed: false }, "B+", "H4").r(R1, "H4", "L8").add({ kind: "capacitor", farads: C }, "L8", "B-")
    .r(R2, "L8", "L12").led(c, "L12", "L13").wire("L13", "B-", "#222");
  const solution = p.board();
  const t = sur(solution, { mesure: "tenue", cible: "led" });
  if (t === null || t < 1 || t > 7) return null;
  const s = simulate({ ...solution, parts: solution.parts.map((x) => (x.role === "inter" ? { ...x, closed: true } : x)) });
  const led = solution.parts.find((x) => x.kind === "led")!;
  const mA = (s.parts[led.id]?.current ?? 0) * 1000;
  if (mA < 1.2) return null;
  const tenue: [number, number] = d > 0.5 ? [floorTo(t * 0.8, 0.1), ceilTo(t * 1.2, 0.1)] : [floorTo(t * 0.7, 0.1), ceilTo(t * 1.3, 0.1)];
  const ledR: [number, number] = [Math.max(1, Math.floor(mA * 0.6)), Math.ceil(mA * 1.5) + 1];
  const nom = COLOR_NAME[c][0];
  const dyn: Dyn[] = [{ mesure: "tenue", cible: "led", plage: tenue, texte: `Interrupteur rouvert, la ${nom} reste allumée entre ${fNum(tenue[0])} et ${fNum(tenue[1])} s` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "La minuterie de couloir", client,
    pitch: "Un condensateur qui garde la lumière quelques secondes.",
    etapes: [
      "Relie la pile aux deux rails de la plaque : un fil pour le +, un fil pour le −.",
      "L'interrupteur part du rail + ; derrière lui, une petite résistance (quelques dizaines d'ohms) limite l'appel de courant.",
      `Pose ensuite le condensateur de ${fC(C)} vers le rail −, patte + du côté de l'interrupteur : il se charge quand on ferme.`,
      `Branche la ${nom} et sa résistance aux bornes du condensateur : interrupteur ouvert, c'est lui qui l'alimente, le temps de τ = R × C.`,
      FIN,
    ],
    story: `${client} veut une veilleuse de couloir : la ${nom} s'allume quand on ferme l'interrupteur, et reste allumée quelques secondes après qu'on l'a rouvert, sans autre pile que celle de 9 V.`,
    specs: [
      `Interrupteur fermé : la ${nom} est allumée, entre ${ledR[0]} et ${ledR[1]} mA.`,
      `${dyn[0].texte}.`,
      "Au repos depuis longtemps, tout est éteint.",
    ],
    outputs: [{ key: `led:${c}`, count: 1, name: nom }], envs: SW, want: (e) => ({ [`led:${c}`]: !!e.sw }), led: ledR,
    needs: { condensateur: 1, inter: 1 }, dyn,
    size: sizeOf(solution),
    tips: [
      "Le condensateur se charge quand l'interrupteur est fermé, puis se vide dans la LED : τ = R × C.",
      "Une petite résistance entre l'interrupteur et le condensateur évite l'appel de courant à la fermeture.",
      `Avec ${fC(C)}, la durée se règle par la résistance de la LED (et inversement).`,
    ],
    xpPerStar: 0,
  };
  return { famille: "minuterie", challenge, solution };
}

// ——— L'alimentation stabilisée : transformateur, redressement, lissage, zener (v4.116) ———

/**
 * Le transformateur, une diode, un condensateur réservoir, puis une zener de 4,7 V qui tient la tension du voyant
 * même quand le secteur faiblit. Variante (carte Schottky, leçon 6D) : un petit transformateur de 7 V crête,
 * où le seuil de la diode de redressement compte : la Schottky ne perd que 0,3 V.
 */
function alimStable(r: Rand, u: Set<string>, d: number): Gen | null {
  const sch = u.has("schottky") && sait(u, "6D") && r() < 0.35 + 0.3 * d;
  const vz = 4.7, crete = sch ? 7 : 12, faible = sch ? 6.5 : 10;
  const c = pick(r, ["rouge", "vert", "jaune", "blanc"] as LedColor[]);
  const iVise = pick(r, [6, 8, 10]);
  const R = nearest(VS_RESISTORS, (vz - VF(c)) / (iVise / 1000));
  const iLed = (vz - VF(c)) / (R + 2);
  // Au creux du secteur faible, la zener doit garder quelques milliampères.
  const creux = faible - (sch ? 0.3 : 0.7) - (sch ? 0.5 : 1);
  const Rz = [...VS_RESISTORS].reverse().find((x) => (creux - vz) / x >= iLed + 0.004);
  if (!Rz) return null;
  const C = sch ? 1000e-6 : pick(r, d > 0.5 ? [470e-6] : [470e-6, 1000e-6]);
  const p = new Plaque("s");
  p.wire("T-", "B-", "#222").add({ kind: "diode", ...(sch ? { schottky: true } : {}) }, "T+", "L6").add({ kind: "capacitor", farads: C }, "L6", "B-");
  p.r(Rz, "L6", "L12").add({ kind: "diode", zener: vz }, "B-", "L12").r(R, "L12", "L16").led(c, "L16", "L17").wire("L17", "B-", "#222");
  const gen: Generator = { wave: sine(crete, 50), ohms: 1, label: `Transfo · ${crete} V crête ∿ 50 Hz` };
  const solution: Board = { ...p.board(), gen };
  const bas: Wave = sine(faible, 50);
  const moy = sur(solution, { mesure: "dc", cible: "led", periodes: 12 });
  const moyBas = sur(solution, { mesure: "dc", cible: "led", periodes: 12, wave: bas });
  const lo = sur(solution, { mesure: "min", cible: "led", periodes: 12, wave: bas });
  if (moy === null || moyBas === null || lo === null || lo < 2 || moyBas < moy * 0.9) return null;
  const plage: [number, number] = [floorTo(Math.min(moy, moyBas) * 0.88, 0.5), ceilTo(Math.max(moy, moyBas) * 1.12, 0.5)];
  const min = floorTo(lo * 0.85, 0.5);
  const nom = COLOR_NAME[c][0];
  const fP = (a: number, b: number) => `entre ${fNum(a)} et ${fNum(b)} mA`;
  const dyn: Dyn[] = [
    { mesure: "dc", cible: "led", periodes: 12, plage, texte: `Secteur normal (${fNum(crete)} V crête) : la ${nom} reçoit en moyenne ${fP(plage[0], plage[1])}` },
    { mesure: "dc", cible: "led", periodes: 12, wave: bas, plage, texte: `Secteur faible (${fNum(faible)} V crête) : toujours ${fP(plage[0], plage[1])}` },
    { mesure: "min", cible: "led", periodes: 12, wave: bas, plage: [min, 999], texte: `Elle ne scintille pas : jamais moins de ${fNum(min)} mA, même au creux du secteur faible` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: sch ? "Le voyant du petit transformateur" : "L'alimentation stabilisée", client,
    pitch: "Redresser, lisser, puis stabiliser : le voyant ne voit plus les caprices du secteur.",
    etapes: [
      `Le transformateur est déjà branché entre T+ et T− (${fNum(crete)} V crête, 50 Hz) : pas de pile dans ce sujet.`,
      sch
        ? "Pose la diode Schottky en série depuis T+, bague du côté du montage. Avec si peu de tension, son seuil de 0,3 V laisse plus de marge qu'une diode ordinaire (0,7 V)."
        : "Pose une diode en série depuis T+, bague du côté du montage : elle ne laisse passer que les alternances positives.",
      `Derrière la diode, pose le condensateur réservoir de ${fC(C)} vers T−, patte + du côté de la diode.`,
      `Stabilise : une résistance de ${Rz} Ω depuis le condensateur, puis la zener de 4,7 V vers T−, bague du côté de la résistance.`,
      `Branche la ${nom} et sa résistance aux bornes de la zener : calcule avec 4,7 V, pour environ ${iVise} mA.`,
      "Mets en marche : la fiche mesure le courant de la LED avec le secteur normal, puis avec le secteur faible.",
    ],
    story: sch
      ? `${client} récupère un petit transformateur de ${fNum(crete)} V crête pour le voyant de son établi. Il veut une ${nom} dont l'éclat ne bouge pas quand le secteur faiblit. Il reste peu de tension au-dessus de la zener : redresse avec la Schottky, lisse, puis stabilise à 4,7 V.`
      : `${client} alimente le voyant de son établi par un transformateur de ${fNum(crete)} V crête. Le secteur de l'atelier faiblit dès qu'une machine démarre, et la ${nom} pâlit. Redresse, lisse, puis stabilise à 4,7 V avec une zener : l'éclat ne doit plus bouger.`,
    specs: dyn.map((x) => `${x.texte}.`),
    outputs: [{ key: `led:${c}`, count: 1, name: nom }], envs: [vide], want: () => ({}), led: [0, 100],
    needs: { condensateur: 1, zener: 1, ...(sch ? { schottky: 1 } : {}) }, dyn,
    size: sizeOf(solution),
    tips: [
      sch ? "Schottky depuis T+ : le condensateur se charge à la crête moins 0,3 V." : "Diode depuis T+ : le condensateur se charge à la crête moins 0,7 V.",
      "La zener, bague vers le +, garde 4,7 V à ses bornes tant qu'il lui reste du courant : sa résistance doit en laisser passer plus que la LED n'en prend.",
      "La LED se calcule avec 4,7 V, plus avec la tension du transformateur : R = (4,7 − seuil) / courant.",
    ],
    xpPerStar: 0,
  };
  return { famille: "alim-stable", challenge, solution, gen, lecons: sch ? ["6D"] : [] };
}

// ——— La self de filtrage : une bobine en série devant l'écouteur (v4.117) ———

/**
 * Un passe-bas à bobine : elle laisse passer les sons graves et freine les aigus. Seule la bobine de 100 mH coupe
 * dans la bande audible devant un écouteur de 2 kΩ ; une résistance en parallèle sur l'écouteur abaisse la coupure.
 */
function self(r: Rand, u: Set<string>, d: number): Gen | null {
  const L = 0.1;
  const [R, paires] = pick(r, [
    [null, [[800, 15000], [500, 14000], [1000, 16000]]],
    [2200, [[400, 8000], [500, 9000]]],
    [1000, [[300, 5000], [250, 6000], [350, 5500]]],
  ] as [number | null, [number, number][]][]);
  const [fPass, fStop] = pick(r, paires);
  const rl = R ? (R * 2000) / (R + 2000) : 2000;
  const fc = (rl + 50) / (2 * Math.PI * L);
  const p = new Plaque("s");
  p.wire("T-", "B-", "#222").add({ kind: "inductor", henries: L }, "T+", "L10").add({ kind: "resistor", role: "ecouteur", ohms: 2000 }, "L10", "B-");
  if (R) p.r(R, "L10", "B-");
  const gen: Generator = { wave: { ...sine(2, fPass), others: [sine(2, fStop)] }, ohms: 50, label: `GBF · ${fHz(fPass)} + ${fHz(fStop)}` };
  const solution: Board = { ...p.board(), gen };
  const per = (f: number) => Math.max(12, Math.ceil(f / 100));
  const pass = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(2, fPass), periodes: per(fPass) });
  const stop = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(2, fStop), periodes: per(fStop) });
  if (pass === null || stop === null) return null;
  const min = floorTo(pass * 0.8, 0.1), max = ceilTo(Math.max(stop * 1.35, 0.05), 0.05);
  if (min < 1.2 || min < max * 2) return null;
  const dyn: Dyn[] = [
    { mesure: "pp", cible: "ecouteur", wave: sine(2, fPass), periodes: per(fPass), plage: [min, 99], texte: `À ${fHz(fPass)} (la voix), l'écouteur reçoit au moins ${fNum(min)} V crête à crête` },
    { mesure: "pp", cible: "ecouteur", wave: sine(2, fStop), periodes: per(fStop), plage: [0, max], texte: `À ${fHz(fStop)} (le sifflement), il reçoit au plus ${fNum(max, 2)} V crête à crête` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "La self contre le sifflement", client,
    pitch: "Une bobine en série : elle laisse passer les graves et freine les aigus.",
    etapes: [
      "Le générateur est déjà branché entre T+ et T− : pas de pile dans ce sujet.",
      "Pose une bobine en série depuis T+ : plus la fréquence monte, plus elle freine le courant.",
      "Branche l'écouteur de 2 kΩ derrière la bobine, jusqu'à T−.",
      R ? `Une résistance de ${R} Ω en parallèle sur l'écouteur abaisse la coupure : fc = R / (6,28 × L), où R est ce que la bobine voit derrière elle.` : "Choisis la bobine pour placer la coupure entre les deux sons : fc = R / (6,28 × L), avec R = 2 kΩ, celle de l'écouteur.",
      `Vise une coupure entre ${fHz(fPass)} et ${fHz(fStop)}, vers ${fHz(Math.round(fc / 10) * 10)}.`,
      "Mets en marche : la fiche essaie chaque son seul et mesure ce que reçoit l'écouteur.",
    ],
    story: `${client} écoute une voix couverte par un sifflement aigu. Le GBF rejoue les deux à la fois, ${fHz(fPass)} et ${fHz(fStop)}, 4 V crête à crête, entre T+ et T−. Pas de condensateur cette fois : une bobine en série devant l'écouteur de 2 kΩ doit garder la voix et couper le sifflement.`,
    specs: [`Le GBF joue ${fHz(fPass)} et ${fHz(fStop)} ensemble entre T+ et T− ; l'écouteur de 2 kΩ est la sortie, une bobine le précède.`, ...dyn.map((x) => `${x.texte}.`)],
    outputs: [], envs: [vide], want: () => ({}), led: [0, 100], needs: { bobine: 1, ecouteur: 1 }, dyn,
    size: sizeOf(solution),
    tips: [
      "La bobine s'oppose aux variations rapides : sa réactance vaut 6,28 × f × L, elle grandit avec la fréquence.",
      "Coupure d'un filtre à bobine : fc = R / (6,28 × L). Avec 2 kΩ, la bobine de 10 mH couperait à 32 kHz, bien trop haut.",
      "La fiche essaie chaque son seul et mesure la tension aux bornes de l'écouteur.",
    ],
    xpPerStar: 0,
  };
  return { famille: "self", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

export const GABARITS_SIGNAUX: Gabarit[] = [
  { famille: "self", lecons: ["7A", "8B", "8C"], signaux: true, nom: "Self de filtrage", bonus: 1.5, gen: self, poids: (u, d) => (u.has("gbf") && u.has("bobine") && u.has("ecouteur") ? 0.3 + 0.5 * d : 0) },
  { famille: "ecoute", lecons: ["8C", "8E"], signaux: true, nom: "Écoute filtrée", bonus: 1.5, gen: ecoute, poids: (u, d) => (u.has("gbf") && u.has("condensateur") && u.has("ecouteur") ? 0.5 + 0.5 * d : 0) },
  { famille: "accord", lecons: ["8G"], signaux: true, nom: "Accord d'une station", bonus: 1.7, gen: accord, poids: (u, d) => (u.has("gbf") && u.has("condensateur") && u.has("bobine") ? 0.3 + 0.7 * d : 0) },
  { famille: "liaison", lecons: ["5G", "8E"], signaux: true, nom: "Liaison du haut-parleur", bonus: 1.4, gen: liaison, poids: (u, d) => (u.has("gbf") && u.has("condensateur") && u.has("hp8") ? 0.4 + 0.4 * d : 0) },
  { famille: "lissage", lecons: ["6E", "6G"], signaux: true, nom: "Voyant sur transformateur", bonus: 1.4, gen: lissage, poids: (u, d) => (u.has("diode") && u.has("condensateur") ? 0.4 + 0.4 * d : 0) },
  { famille: "alim-stable", lecons: ["6E", "6G", "6I"], signaux: true, nom: "Alimentation stabilisée", bonus: 1.6, bac: (u) => ({ zeners: [3.3, 4.7, 6.2], ...(u.has("schottky") ? { extras: [...(u.has("ecouteur") ? ["ecouteur:2000", "ecouteur:32"] : []), ...(u.has("hp8") ? ["ecouteur:8"] : []), ...(u.has("inter") ? ["inter"] : []), "schottky"] } : {}) }), gen: alimStable, poids: (u, d) => (u.has("diode") && u.has("condensateur") && u.has("zener") ? 0.3 + 0.5 * d : 0) },
  { famille: "minuterie", lecons: ["5H", "5I"], signaux: true, nom: "Minuterie de couloir", bonus: 1.3, gen: minuterie, poids: (u, d) => (u.has("condensateur") && u.has("inter") ? 0.5 + 0.3 * d : 0) },
];
