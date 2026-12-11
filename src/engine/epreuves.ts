/**
 * Les épreuves du versus (v4.41), au-delà du câblage d'une plaque vide :
 * - dépannage : la plaque est livrée câblée avec 1 à 3 pannes (LED à l'envers, mauvaise résistance, fil manquant) ;
 * - mesure : la plaque marche, il faut relever au multimètre des tensions, des courants et des résistances ;
 * - optimisation : la plaque marche mais consomme trop et compte trop de pièces ; il faut la refaire, plus sobre.
 * Chaque épreuve part d'un sujet de câblage (genererSujet) dont le corrigé passe la correction.
 */
import { boardRig, gradeChallenge } from "./challenge";
import { dipHoles, holesOfStrip, simulate, stripOf, type Board, type Part } from "./breadboard";
import { Plaque } from "./plaque";
import type { LedColor } from "./leds";
import { FIN } from "./gabarits/outils";
import { genererSujet, rngOf, sait, signature, VS_RESISTORS, type Epreuve, type Rand, type Sujet, type SujetOpts, type Tache } from "./versus";

export const EPREUVES: Record<Epreuve, { nom: string; verbe: string }> = {
  cablage: { nom: "Câblage", verbe: "Câble le montage sur la plaque vide." },
  depannage: { nom: "Dépannage", verbe: "Le montage livré ne marche pas : trouve les pannes et répare-les." },
  mesure: { nom: "Mesure", verbe: "Le montage marche : fais les relevés demandés au multimètre." },
  optimisation: { nom: "Optimisation", verbe: "Le montage marche mais il est trop gourmand : refais-le plus sobre." },
};

const pick = <T,>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const shuffle = <T,>(r: Rand, xs: T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const passe = (s: Sujet, b: Board) => gradeChallenge(s.challenge, boardRig(b)).every((c) => c.ok);
const composants = (ps: Part[]) => ps.filter((p) => p.kind !== "wire").length;
const COLOR: Record<LedColor, string> = { rouge: "rouge", jaune: "jaune", vert: "verte", bleu: "bleue", blanc: "blanche" };

// ——— Dépannage ———

/** Glisse 1 à 3 pannes dans le corrigé. Une pièce fautive prend l'id de la bonne suivi de « f ». */
export function depannage(s: Sujet, r: Rand, d: number, u: Set<string> = new Set()): Sujet | null {
  const n = Math.min(3, 1 + Math.floor(d * 2.2 + r() * 0.8));
  const leds = s.solution.parts.filter((p) => p.kind === "led");
  const rs = s.solution.parts.filter((p) => p.kind === "resistor" && !p.role && p.ohms);
  // Les fils vers le rail − d'une branche (pas l'alimentation).
  const fils = s.solution.parts.filter((p) => p.kind === "wire" && /-/.test(p.b) && !/^T/.test(p.a));
  const cibles = shuffle(r, [...leds.map((p) => ["led", p] as const), ...rs.map((p) => ["r", p] as const), ...fils.map((p) => ["fil", p] as const)]);
  const touche = new Set<string>();
  const start = s.solution.parts.map((p) => ({ ...p }));
  let pannes = 0;
  for (const [k, p] of cibles) {
    if (pannes >= n) break;
    if (touche.has(p.id)) continue;
    const i = start.findIndex((x) => x.id === p.id);
    if (k === "led") start[i] = { ...p, id: `${p.id}f`, a: p.b, b: p.a };
    else if (k === "r") {
      const j = VS_RESISTORS.indexOf(p.ohms!);
      const step = (r() < 0.5 ? -1 : 1) * (2 + Math.floor(r() * 2));
      const w = VS_RESISTORS[Math.min(VS_RESISTORS.length - 1, Math.max(0, j + step))];
      if (w === p.ohms) continue;
      start[i] = { ...p, id: `${p.id}f`, ohms: w };
    } else start.splice(i, 1);
    touche.add(p.id);
    pannes++;
  }
  if (!pannes) return null;
  // Il faut que la plaque livrée rate vraiment la fiche.
  if (passe(s, { ...s.solution, parts: start })) return null;
  const cache = d > 0.55;
  const challenge = {
    ...s.challenge,
    title: `Dépannage : ${s.challenge.title.replace(/^L[ae'] ?/i, "").replace(/^./, (c) => c.toLowerCase())}`,
    pitch: "Le montage est livré, mais il ne passe pas la fiche.",
    etapes: [
      "Ne démonte pas tout : la plaque est déjà câblée, seules quelques pièces sont fautives.",
      "Mets sous tension et lis la fiche de contrôle : les lignes rouges disent ce qui ne marche pas.",
      "Coupe la pile, puis inspecte la branche en cause : le sens de chaque LED (patte longue du côté +), la valeur de chaque résistance (ses anneaux), et le fil qui ramène la branche au rail −.",
      "Corrige la pièce fautive : retourne-la, remplace-la par la bonne valeur, ou repose le fil qui manque.",
      cache ? "Remets sous tension et recommence tant qu'une ligne de la fiche reste rouge : le nombre de pannes n'est pas donné." : `Remets sous tension et recommence jusqu'à avoir réparé ${pannes > 1 ? `les ${pannes} pannes` : "la panne"}.`,
      "Tamponne la fiche dès qu'elle est toute verte.",
    ],
    story: `${s.challenge.client} a reçu ce montage d'un sous-traitant : il ne respecte pas le cahier des charges. ${cache ? "Il y a au moins une panne." : `Il y a ${pannes} panne${pannes > 1 ? "s" : ""}.`} Trouve-${pannes > 1 && !cache ? "les" : "la"} et répare sans tout recâbler. Attention : mettre sous tension un montage en panne peut griller une LED.`,
    tips: ["Coupe l'alimentation et inspecte chaque branche : sens des LED (patte longue côté +), anneaux des résistances, fils de retour.", ...(sait(u, "4K") ? ["À l'ohmmètre, hors tension, une résistance se vérifie sans la retirer."] : [])],
  };
  return { ...s, epreuve: "depannage", start, challenge, bonus: Math.round(s.bonus * (1.1 + 0.1 * pannes) * 100) / 100 };
}

// ——— Mesure ———

/** Le montage est posé ; on demande 2 à 4 relevés tirés parmi tensions, courants et résistances. */
/** La leçon qui apprend chaque relevé : voltmètre (1C), ampèremètre (1D), ohmmètre (4K). */
const LECON_RELEVE = { V: "1C", A: "1D", ohm: "4K" } as const;

export function mesure(s: Sujet, r: Rand, d: number, u: Set<string> = new Set()): Sujet | null {
  // Relais, et montages jugés dans le temps (générateur, condensateurs) : pas de relevé à l'arrêt.
  if (s.solution.parts.some((p) => p.kind === "relay") || s.challenge.dyn || s.gen) return null;
  const board: Board = { ...s.solution, power: true, volts: 9 };
  const sim = simulate(board);
  const branche = (rp: Part) => s.solution.parts.find((p) => p.kind === "led" && (stripOf(p.a) === stripOf(rp.b) || stripOf(p.a) === stripOf(rp.a)));
  const rs = s.solution.parts.filter((p) => p.kind === "resistor" && !p.role && p.ohms && branche(p));
  if (!rs.length) return null;
  const nom = (rp: Part, i: number) => `R${i + 1} (branche de la LED ${COLOR[branche(rp)!.color ?? "rouge"]})`;
  const possibles: Tache[] = [];
  rs.forEach((rp, i) => {
    const iA = Math.abs(sim.parts[rp.id]?.current ?? 0);
    if (iA > 0.001) {
      possibles.push({ mode: "V", texte: `Tension aux bornes de ${nom(rp, i)}, sous tension`, strips: [stripOf(rp.a), stripOf(rp.b)], attendu: iA * rp.ohms! });
      possibles.push({ mode: "A", texte: `Courant qui traverse ${nom(rp, i)}, à l'ampèremètre`, strips: [], attendu: iA * 1000 });
    }
    possibles.push({ mode: "ohm", texte: `Valeur de ${nom(rp, i)}, à l'ohmmètre hors tension`, strips: [stripOf(rp.a), stripOf(rp.b)], attendu: rp.ohms! });
  });
  // Les courants de même valeur sont indiscernables : on n'en garde qu'un par valeur.
  const vus = new Set<string>();
  const uniques = possibles.filter((t) => sait(u, LECON_RELEVE[t.mode])).filter((t) => { const k = `${t.mode}${t.attendu.toFixed(1)}`; if (vus.has(k)) return false; vus.add(k); return true; });
  const nb = Math.min(uniques.length, 2 + Math.floor(d * 2 + r()));
  // Toujours au moins un courant quand c'est possible : c'est le relevé le plus délicat (il faut ouvrir le circuit).
  const melange = shuffle(r, uniques);
  const a = melange.find((t) => t.mode === "A");
  const taches = (a ? [a, ...melange.filter((t) => t !== a)] : melange).slice(0, nb);
  if (taches.length < 2) return null;
  const challenge = {
    ...s.challenge,
    title: `Relevés : ${s.challenge.title.replace(/^L[ae'] ?/i, "").replace(/^./, (c) => c.toLowerCase())}`,
    pitch: "Le montage marche ; il faut le prouver au multimètre.",
    etapes: [
      "Ne modifie pas le montage : il est juste. Repère les résistances R1, R2… en les comptant de gauche à droite sur la plaque.",
      ...(taches.some((t) => t.mode === "V") ? ["Tension : multimètre sur V, montage sous tension, une pointe de chaque côté de la résistance. Rien à débrancher."] : []),
      ...(taches.some((t) => t.mode === "A") ? ["Courant : multimètre sur A. Ouvre la branche (retire le fil qui la ramène au rail −) et ferme-la avec les deux pointes, montage sous tension."] : []),
      ...(taches.some((t) => t.mode === "ohm") ? ["Résistance : coupe la pile, multimètre sur Ω, une pointe de chaque côté de la résistance."] : []),
      "Chaque relevé juste se coche tout seul sur la fiche.",
      "Remets les fils retirés en place, mets sous tension et tamponne la fiche : le montage doit toujours marcher.",
    ],
    story: `${s.challenge.client} veut le procès-verbal de mesure de son montage. Fais les ${taches.length} relevés de la fiche, puis rends la plaque en état de marche.`,
    specs: [...taches.map((t) => t.texte + "."), "À la fin, le montage fonctionne toujours."],
    tips: ["Voltmètre : en parallèle, sous tension. Ampèremètre : en série, il faut ouvrir la branche. Ohmmètre : hors tension.", "Les résistances R1, R2… sont numérotées de gauche à droite sur la plaque."],
  };
  return { ...s, lecons: [...new Set([...s.lecons, ...taches.map((t) => LECON_RELEVE[t.mode])])], epreuve: "mesure", start: s.solution.parts.map((p) => ({ ...p })), taches, challenge, bonus: Math.round(s.bonus * 1.1 * 100) / 100 };
}

/** Un relevé du carnet de mesures correspond-il à la tâche ? */
export function tacheFaite(t: Tache, m: { mode: string; red: string; black: string; value: number; power: boolean }): boolean {
  if (!Number.isFinite(m.value)) return false;
  const v = Math.abs(m.value);
  const tol = t.mode === "A" ? 0.08 : 0.05;
  if (Math.abs(v - t.attendu) > Math.max(t.attendu * tol, t.mode === "V" ? 0.05 : 0.3)) return false;
  if (t.mode === "A") return m.mode === "A" && m.power;
  const st = [stripOf(m.red), stripOf(m.black)].sort().join("|");
  if (st !== [...t.strips].sort().join("|")) return false;
  return t.mode === "V" ? m.mode === "V" && m.power : m.mode === "ohm" && !m.power;
}

// ——— Optimisation ———

/** Construit la version « une résistance par LED » d'un sujet où des LED sont en série : elle marche, mais consomme trop. */
export function optimisation(s: Sujet, r: Rand, d: number, u: Set<string> = new Set()): Sujet | null {
  if (s.famille !== "guirlande" && s.famille !== "pupitre") return alourdi(s, r, d, u);
  const leds = s.solution.parts.filter((p) => p.kind === "led").map((p) => p.color ?? "rouge");
  const p = new Plaque("n");
  const fuse = s.solution.parts.some((x) => x.role === "fusible");
  if (fuse) p.add({ kind: "resistor", role: "fusible", rating: 0.5 }, "T+", "H1").wire("H1", "B+", "#d33");
  else p.wire("T+", "B+", "#d33");
  p.wire("T-", "B-", "#222");
  // Chaque LED sur sa branche, autour de 15 mA : ça brille, mais la pile s'épuise.
  let col = 3;
  for (const c of leds) {
    const vf = c === "blanc" ? 3 : c === "vert" ? 2.2 : c === "jaune" ? 2.1 : 2;
    const ohms = VS_RESISTORS.reduce((b, x) => (Math.abs((9 - vf) / x - 0.015) < Math.abs((9 - vf) / b - 0.015) ? x : b));
    p.r(ohms, "B+", `L${col}`).led(c as LedColor, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
    col += 3;
  }
  if (s.solution.parts.some((x) => x.role === "buzzer")) { p.add({ kind: "resistor", role: "buzzer" }, "B+", `L${col}`).wire(`L${col}`, "B-", "#222"); col += 2; }
  if (col > 40) return null;
  const naif = p.board();
  // Les pièces identiques au corrigé (alimentation, fusible) gardent son id : le bot ne les démonte pas.
  const same = (x: Part, y: Part) => x.kind === y.kind && x.a === y.a && x.b === y.b && x.ohms === y.ohms && x.color === y.color && x.role === y.role;
  naif.parts = naif.parts.map((x) => { const y = s.solution.parts.find((z) => same(x, z)); return y ? { ...x, id: y.id } : x; });
  // La version gourmande doit dépasser le budget, et seulement ça.
  if (passe(s, naif)) return null;
  const maxParts = composants(s.solution.parts) + (d < 0.4 ? 1 : 0);
  if (composants(naif.parts) <= maxParts) return null;
  const challenge = {
    ...s.challenge,
    title: `Optimisation : ${s.challenge.title.replace(/^L[ae'] ?/i, "").replace(/^./, (c) => c.toLowerCase())}`,
    pitch: "Ça marche, mais ça vide la pile.",
    etapes: [
      "Le montage livré allume tout, avec une résistance par LED : il tire trop de courant et compte trop de pièces.",
      "Repère les LED de même couleur : mises en série, l'une derrière l'autre, elles partagent le même courant et une seule résistance.",
      "Démonte ces branches et refais-les en série. Recalcule la résistance : R = (tension de la pile − somme des seuils) / courant.",
      "Laisse sur sa propre branche toute LED que la fiche veut indépendante.",
      `Compte tes pièces : ${maxParts} composants au plus, fils non comptés.`,
      FIN,
    ],
    story: `${s.challenge.client} a un prototype qui allume tout, mais la pile ne tient pas une soirée et la nomenclature coûte trop cher. Refais-le pour tenir le cahier des charges avec au plus ${maxParts} composants (fils non comptés).`,
    specs: [...s.challenge.specs, `Au plus ${maxParts} composants sur la plaque, fils non comptés.`],
    tips: ["Des LED de même couleur en série partagent une seule résistance et un seul courant.", ...s.challenge.tips.slice(1)],
  };
  return { ...s, epreuve: "optimisation", start: naif.parts, maxParts, challenge, bonus: Math.round(s.bonus * 1.25 * 100) / 100 };
}

/** Deux résistances du bac qui, en parallèle, valent à peu près celle-ci. */
const PAIRE: Record<number, [number, number]> = {
  22: [47, 47], 33: [47, 100], 47: [100, 100], 100: [220, 220], 150: [330, 330], 220: [470, 470], 330: [680, 680], 470: [1000, 1000],
  560: [1000, 1500], 680: [1000, 2200], 820: [1000, 4700], 1000: [2200, 2200], 1500: [2200, 4700], 2200: [4700, 4700], 4700: [10000, 10000],
};
/** Deux condensateurs du bac qui, en parallèle, valent à peu près celui-ci (les capacités s'ajoutent), en nF. */
const PAIRE_C: Record<number, [number, number]> = { 47: [22, 22], 100: [47, 47], 220: [100, 100], 470: [220, 220], 470000: [220000, 220000], 1000000: [470000, 470000] };
const fOhm = (x: number) => (x >= 1000 ? `${String(x / 1000).replace(".", ",")} kΩ` : `${x} Ω`);
const fNF = (x: number) => (x >= 1000 ? `${x / 1000} µF` : `${x} nF`);

/**
 * v4.107 : l'optimisation pour tous les gabarits. Le montage livré marche, mais il est alourdi : des pièces sont doublées
 * en parallèle là où une seule suffit et, sur pile, des résistances oubliées entre les deux rails tirent du courant pour rien.
 * Sur pile, le budget de courant est resserré au plus près du corrigé ; devant un générateur, seul le nombre de pièces compte.
 */
export function alourdi(s: Sujet, r: Rand, d: number, u: Set<string> = new Set()): Sujet | null {
  if (!sait(u, "2G")) return null;
  const sol = s.solution.parts;
  const signal = !!(s.challenge.dyn || s.gen);
  const rails = sol.some((p) => stripOf(p.a) === "B+" || stripOf(p.b) === "B+") && sol.some((p) => stripOf(p.a) === "B-" || stripOf(p.b) === "B-");
  if (!signal && !rails) return null;
  // Les trous pris : pattes, patte du milieu des transistors et inverseurs, boîtiers à cheval sur la rainure.
  const pris = new Set<string>();
  for (const p of sol) {
    pris.add(p.a); pris.add(p.b);
    if (p.kind === "relay" || p.kind === "opamp") for (const h of dipHoles(p)) pris.add(h);
    const ma = /^([a-j])(\d+)$/.exec(p.a), mb = /^([a-j])(\d+)$/.exec(p.b);
    if (ma && mb && ma[1] === mb[1] && (p.kind === "transistor" || p.role === "inverseur" || p.role === "pot")) for (let c = Math.min(+ma[2], +mb[2]); c <= Math.max(+ma[2], +mb[2]); c++) pris.add(`${ma[1]}${c}`);
  }
  const libre = (strip: string) => { const h = holesOfStrip(strip).find((x) => !pris.has(x)); if (h) pris.add(h); return h; };
  const start = sol.map((p) => ({ ...p }));
  // 1. Des pièces doublées en parallèle : deux résistances (ou deux condensateurs, si la leçon 5F est faite) pour une.
  const nf = (p: Part) => Math.round((p.farads ?? 0) * 1e9);
  const condos = sait(u, "5F");
  const simples = shuffle(r, sol.filter((p) => (p.kind === "resistor" && !p.role && p.ohms && PAIRE[p.ohms]) || (condos && p.kind === "capacitor" && PAIRE_C[nf(p)])));
  const nDouble = Math.min(simples.length, 1 + Math.floor(d * 1.6 + r() * 0.9));
  const doubles: Part[] = [];
  for (const p of simples) {
    if (doubles.length >= nDouble) break;
    const a = libre(stripOf(p.a)), b = a && libre(stripOf(p.b));
    if (!a || !b) continue;
    const i = start.findIndex((x) => x.id === p.id);
    if (p.kind === "capacitor") { const [x, y] = PAIRE_C[nf(p)]; start.splice(i, 1, { ...p, id: `${p.id}g`, farads: x * 1e-9 }, { ...p, id: `${p.id}h`, farads: y * 1e-9, a, b }); }
    else { const [x, y] = PAIRE[p.ohms!]; start.splice(i, 1, { ...p, id: `${p.id}g`, ohms: x }, { ...p, id: `${p.id}h`, ohms: y, a, b }); }
    doubles.push(p);
  }
  if (!doubles.length) return null;
  // 2. Sur pile : le budget se resserre autour du corrigé, et des résistances oubliées entre les rails le font dépasser.
  const tire = (parts: Part[]) => { const rig = boardRig({ ...s.solution, parts }); return Math.max(...s.challenge.envs.map((e) => rig.observe(e).sourceMA)); };
  const maxMA = signal ? s.challenge.maxMA : Math.ceil(tire(sol) + Math.max(3, tire(sol) * 0.06));
  const marche = (parts: Part[], plafond?: number) => gradeChallenge({ ...s.challenge, maxMA: plafond }, boardRig({ ...s.solution, parts })).every((c) => c.ok);
  // Avant d'ajouter les fuites, la plaque doublée doit remplir toute la fiche : il n'y a rien d'autre à réparer.
  if (!marche(start, signal ? maxMA : 1e6) || !marche(sol, maxMA)) return null;
  let fuites = 0;
  if (!signal) {
    while (tire(start) <= maxMA! * 1.04 && fuites < 4) {
      const a = libre("B+"), b = libre("B-");
      if (!a || !b) break;
      // 470 Ω : elle chauffe (près de 0,2 W) sans griller.
      start.push({ id: `fuite${++fuites}`, kind: "resistor", ohms: 470, a, b });
    }
    if (!fuites || marche(start, maxMA)) return null;
  }
  const maxParts = composants(sol) + (d < 0.4 && doubles.length + fuites > 1 ? 1 : 0);
  if (composants(start) <= maxParts) return null;
  const cache = d > 0.55;
  const pl = fuites > 1 || cache;
  const ex = doubles.find((p) => p.kind === "resistor") ?? doubles[0];
  const exemple = ex.kind === "capacitor"
    ? `un ${fNF(PAIRE_C[nf(ex)][0])} et un ${fNF(PAIRE_C[nf(ex)][1])} en parallèle se remplacent par un ${fNF(nf(ex))} (les capacités s'ajoutent)`
    : `une ${fOhm(PAIRE[ex.ohms!][0])} et une ${fOhm(PAIRE[ex.ohms!][1])} en parallèle se remplacent par une ${fOhm(ex.ohms!)}`;
  const nomPaires = doubles.every((p) => p.kind === "capacitor") ? "condensateurs" : doubles.some((p) => p.kind === "capacitor") ? "résistances ou de condensateurs" : "résistances";
  const budgetTxt = `La pile ne fournit jamais plus de ${maxMA} mA.`;
  const specs = signal ? s.challenge.specs : s.challenge.specs.some((x) => /ne fournit jamais plus de \d+ mA/.test(x)) ? s.challenge.specs.map((x) => x.replace(/La pile ne fournit jamais plus de \d+ mA\./, budgetTxt)) : [...s.challenge.specs, budgetTxt];
  const challenge = {
    ...s.challenge, maxMA,
    title: `Optimisation : ${s.challenge.title.replace(/^L[ae'] ?/i, "").replace(/^./, (c) => c.toLowerCase())}`,
    pitch: "Ça marche, mais il y a des pièces en trop.",
    etapes: [
      `Ne démonte pas tout : le montage livré marche déjà. Il a seulement des pièces en trop${signal ? "" : ", qui vident la pile"}.`,
      ...(signal ? [] : [`Cherche ${cache ? "les résistances branchées" : fuites > 1 ? `les ${fuites} résistances branchées` : "la résistance branchée"} directement entre le rail + et le rail − : ${pl ? "elles ne servent" : "elle ne sert"} à rien et ${pl ? "tirent" : "tire"} du courant en permanence. Retire-${pl ? "les" : "la"}.`]),
      `Cherche ${cache ? `les paires de ${nomPaires} montées` : doubles.length > 1 ? `les ${doubles.length} paires de ${nomPaires} montées` : `la paire de ${nomPaires} montée`} en parallèle, entre les deux mêmes rangées : une seule pièce suffit.`,
      `Remplace chaque paire par la pièce du bac qui vaut à peu près la même chose : ${exemple}.`,
      `Compte tes pièces : ${maxParts} composants au plus, fils non comptés.`,
      signal ? "Mets en marche et regarde la fiche de contrôle : tamponne-la dès qu'elle est toute verte." : FIN,
    ],
    story: `${s.challenge.client} a un prototype qui remplit sa fonction, mais il a été câblé à la hâte : des pièces en trop ${signal ? "alourdissent la nomenclature" : "vident la pile et alourdissent la nomenclature"}. Allège-le sans changer ce qu'il fait, avec au plus ${maxParts} composants (fils non comptés).`,
    specs: [...specs, `Au plus ${maxParts} composants sur la plaque, fils non comptés.`],
    tips: [
      ...(signal ? [] : ["Une résistance posée entre les deux rails ne fait que chauffer : 9 V sur 470 Ω, c'est près de 20 mA perdus."]),
      "Deux résistances en parallèle : R = R1 × R2 / (R1 + R2). Deux résistances égales valent la moitié de l'une d'elles.",
    ],
  };
  const lecons = [...new Set([...s.lecons, "2G", ...(doubles.some((p) => p.kind === "capacitor") ? ["5F"] : [])])];
  return { ...s, lecons, epreuve: "optimisation", start, maxParts, challenge, bonus: Math.round(s.bonus * 1.25 * 100) / 100 };
}

// ——— Le tirage ———

/** Le poids de chaque épreuve selon la difficulté : le câblage pur cède la place aux autres en montant. */
export function poidsEpreuves(d: number): Record<Epreuve, number> {
  return { cablage: 1 - 0.55 * d, depannage: 0.55 + 0.3 * d, mesure: 0.4 + 0.2 * d, optimisation: 0.25 + 0.5 * d };
}

export interface MatchOpts extends SujetOpts { epreuve?: Epreuve }

/** Tire le sujet du match : une épreuve, puis un sujet de câblage transformé pour elle. Repli sur le câblage si l'épreuve ne prend pas. */
export function genererMatch(unlocked: Set<string>, seed: number, o: MatchOpts = {}): Sujet | null {
  const d = Math.min(1, Math.max(0, o.diff ?? 0));
  const r = rngOf(seed ^ 0x2545f491);
  const w = poidsEpreuves(d);
  const ordre: Epreuve[] = [];
  if (o.epreuve) ordre.push(o.epreuve);
  else {
    let x = r() * Object.values(w).reduce((a, b) => a + b, 0);
    for (const [k, v] of Object.entries(w) as [Epreuve, number][]) { x -= v; if (x < 0) { ordre.push(k); break; } }
    if (!ordre.length) ordre.push("cablage");
  }
  const avoid = new Set(o.avoid ?? []);
  for (const e of ordre) {
    if (e === "cablage") break;
    for (let k = 0; k < 12; k++) {
      // v4.107 : l'optimisation prend tout gabarit sur pile (LED en série pour la guirlande et le pupitre, montage alourdi sinon).
      const base = genererSujet(unlocked, seed + k * 7919, { ...o, avoid });
      if (!base) break;
      const s = e === "depannage" ? depannage(base, r, d, unlocked) : e === "mesure" ? mesure(base, r, d, unlocked) : optimisation(base, r, d, unlocked);
      if (s && !avoid.has(signature(s))) return s;
    }
  }
  const s = genererSujet(unlocked, seed, o);
  return s && { ...s, epreuve: "cablage" };
}
