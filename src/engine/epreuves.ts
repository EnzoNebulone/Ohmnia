/**
 * Les épreuves du versus (v4.41), au-delà du câblage d'une plaque vide :
 * - dépannage : la plaque est livrée câblée avec 1 à 3 pannes (LED à l'envers, mauvaise résistance, fil manquant) ;
 * - mesure : la plaque marche, il faut relever au multimètre des tensions, des courants et des résistances ;
 * - optimisation : la plaque marche mais consomme trop et compte trop de pièces ; il faut la refaire, plus sobre.
 * Chaque épreuve part d'un sujet de câblage (genererSujet) dont le corrigé passe la correction.
 */
import { boardPartName, boardRig, gradeChallenge } from "./challenge";
import { dipHoles, holesOfStrip, measure, PANNES, relayPins, simulate, stripOf, type Board, type PanneKind, type Part } from "./breadboard";
import { Plaque } from "./plaque";
import type { LedColor } from "./leds";
import { FIN } from "./gabarits/outils";
import { genererSujet, rngOf, sait, signature, VS_RESISTORS, type Epreuve, type Piege, type Rand, type Sujet, type SujetOpts, type Tache } from "./versus";

export const EPREUVES: Record<Epreuve, { nom: string; verbe: string }> = {
  cablage: { nom: "Câblage", verbe: "Câble le montage sur la plaque vide." },
  depannage: { nom: "Dépannage", verbe: "Le montage livré ne marche pas : trouve les pannes et répare-les." },
  mesure: { nom: "Mesure", verbe: "Le montage marche : fais les relevés demandés au multimètre." },
  optimisation: { nom: "Optimisation", verbe: "Le montage marche mais il est trop gourmand : refais-le plus sobre." },
  sabotage: { nom: "Sabotage", verbe: "Chacun cache une panne dans la carte de l'autre, puis répare la sienne." },
};

const pick = <T,>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const shuffle = <T,>(r: Rand, xs: T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const passe = (s: Sujet, b: Board) => gradeChallenge(s.challenge, boardRig(b)).every((c) => c.ok);
const composants = (ps: Part[]) => ps.filter((p) => p.kind !== "wire").length;
const COLOR: Record<LedColor, string> = { rouge: "rouge", jaune: "jaune", vert: "verte", bleu: "bleue", blanc: "blanche" };

// ——— Dépannage ———

/** Une panne possible : la pièce touchée, ce qu'elle devient (null = pièce retirée) et sa nature, pour l'énoncé. */
type Panne = { p: Part; devient: Part | null; nature: "led" | "resistance" | "fil" | "diode" | "condensateur" | "bobine" | "ampoule" | "cachee" };
const CAPS_PANNE = [22e-9, 100e-9, 470e-9, 10e-6, 220e-6, 1000e-6];

/**
 * Les pannes cachées (v4.144, cartes en panne) : la pièce a l'air saine, seule la mesure la trahit.
 * Chacune garde la bonne pièce sous la main : le bouton « Changer cette pièce » la remet en place.
 */
function pannesCachees(s: Sujet): Panne[] {
  const out: Panne[] = [];
  const cache = (p: Part, k: PanneKind) => out.push({ p, devient: { ...p, id: `${p.id}f`, panne: k }, nature: "cachee" });
  for (const p of s.solution.parts) {
    if (p.kind === "resistor" && !p.role && p.ohms) { cache(p, "coupee"); if (p.ohms <= 100000) cache(p, "derive"); }
    else if (p.kind === "capacitor") cache(p, "sec");
    else if (p.kind === "transistor") cache(p, "claque");
    else if (p.kind === "led" || p.kind === "inductor") cache(p, "coupee");
    else if (p.kind === "diode" && !p.zener) cache(p, "claque");
    else if (p.kind === "wire" && !/^T/.test(p.a) && !/^T/.test(p.b)) cache(p, "faux-contact");
  }
  return out;
}

/** Toutes les pannes plausibles d'un corrigé, selon les pièces qu'il porte (v4.108 : diodes, condensateurs, bobines, ampoule, tout fil de la plaque). */
function pannesPossibles(s: Sujet, r: Rand): Panne[] {
  const out: Panne[] = [];
  for (const p of s.solution.parts) {
    // Une panne visible garde la bonne pièce : le bouton « Changer cette pièce » (v4.144) la pose à la place.
    const f: Part = { ...p, id: `${p.id}f`, panne: "visible", bonne: p };
    if (p.kind === "led") out.push({ p, devient: { ...f, a: p.b, b: p.a }, nature: "led" });
    else if (p.kind === "diode") out.push({ p, devient: { ...f, a: p.b, b: p.a }, nature: "diode" });
    else if (p.kind === "resistor" && !p.role && p.ohms) {
      const k = VS_RESISTORS.indexOf(p.ohms);
      const w = VS_RESISTORS[Math.min(VS_RESISTORS.length - 1, Math.max(0, k + (r() < 0.5 ? -1 : 1) * (2 + Math.floor(r() * 2))))];
      if (w !== p.ohms) out.push({ p, devient: { ...f, ohms: w }, nature: "resistance" });
    } else if (p.kind === "capacitor" && p.farads) {
      // Une valeur très éloignée, du même type (film ou électrolytique) pour ne pas ajouter un problème de sens.
      const electro = p.farads >= 1e-6;
      const autres = CAPS_PANNE.filter((c) => (c >= 1e-6) === electro && (c > p.farads! * 4 || c < p.farads! / 4));
      if (autres.length) out.push({ p, devient: { ...f, farads: pick(r, autres) }, nature: "condensateur" });
    } else if (p.kind === "inductor") {
      const h = (p as Part & { henries?: number }).henries ?? 0;
      const autres = [1e-3, 10e-3, 100e-3].filter((x) => Math.abs(x - h) > h * 0.5);
      if (autres.length) out.push({ p, devient: { ...f, henries: pick(r, autres) } as Part, nature: "bobine" });
    } else if (p.role === "lampe" && (p.rating ?? 6) > 6) out.push({ p, devient: { ...f, rating: 6, ohms: 60 }, nature: "ampoule" });
    else if (p.kind === "wire" && !/^T/.test(p.a) && !/^T/.test(p.b)) out.push({ p, devient: null, nature: "fil" });
  }
  return shuffle(r, out);
}

/** Ce qu'il faut inspecter pour chaque nature de panne, dans les mots de l'énoncé. */
const INSPECTE: Record<Panne["nature"], string> = {
  led: "le sens de chaque LED (patte longue du côté +)",
  resistance: "la valeur de chaque résistance (ses anneaux)",
  fil: "les fils (il peut en manquer un)",
  diode: "le sens de chaque diode (la bague du côté où le courant sort)",
  condensateur: "la valeur de chaque condensateur (son marquage)",
  bobine: "la valeur de chaque bobine",
  ampoule: "la tension de l'ampoule (6 V ou 9 V)",
  cachee: "les pièces qui ont l'air saines : la tension à leurs bornes sous tension, et l'ohmmètre hors tension",
};
const REPARE: Record<Panne["nature"], string> = {
  led: "retourne la LED", resistance: "remplace la résistance par la bonne valeur", fil: "repose le fil qui manque", diode: "retourne la diode",
  condensateur: "remplace le condensateur par la bonne valeur", bobine: "remplace la bobine par la bonne valeur", ampoule: "remplace l'ampoule par celle de 9 V",
  cachee: "change la pièce qui a l'air saine mais ne fait plus son travail (clique-la, puis « Changer cette pièce »)",
};

/**
 * Glisse 1 à 3 pannes dans le corrigé. Une pièce fautive prend l'id de la bonne suivi de « f ».
 * v4.108 : chaque panne est essayée seule et n'est gardée que si elle fait vraiment rater la fiche ; les pannes
 * et l'énoncé suivent les pièces du sujet (diode à l'envers, condensateur ou bobine d'une autre valeur, ampoule 6 V…).
 */
export function depannage(s: Sujet, r: Rand, d: number, u: Set<string> = new Set()): Sujet | null {
  const n = Math.min(3, 1 + Math.floor(d * 2.2 + r() * 0.8));
  const applique = (parts: Part[], x: Panne) => parts.flatMap((q) => (q.id === x.p.id ? (x.devient ? [x.devient] : []) : [q]));
  const gardees: Panne[] = [];
  let start = s.solution.parts.map((p) => ({ ...p }));
  let essais = 0;
  // v4.144 : dès la méthode du dépanneur (10D), des pannes cachées se glissent parmi les visibles, d'autant plus que le rang monte.
  const cachees = sait(u, "10D") ? pannesCachees(s).filter(() => r() < 0.3 + 0.5 * d) : [];
  for (const x of shuffle(r, [...pannesPossibles(s, r), ...cachees])) {
    if (gardees.length >= n || essais >= 14) break;
    // Pas deux pannes de même nature tant qu'une autre nature est possible : la recherche reste variée.
    if (gardees.some((g) => g.nature === x.nature) && gardees.length < 2 && r() < 0.6) continue;
    essais++;
    if (passe(s, { ...s.solution, parts: applique(s.solution.parts, x) })) continue;
    gardees.push(x);
    start = applique(start, x);
  }
  const pannes = gardees.length;
  if (!pannes) return null;
  // Il faut que la plaque livrée rate vraiment la fiche.
  if (passe(s, { ...s.solution, parts: start })) return null;
  const cache = d > 0.55;
  const signal = !!s.gen;
  const present = (k: Panne["nature"]) => k === "fil" || k === "cachee" || s.solution.parts.some((p) => (k === "led" ? p.kind === "led" : k === "diode" ? p.kind === "diode" : k === "resistance" ? p.kind === "resistor" && !p.role : k === "condensateur" ? p.kind === "capacitor" : k === "bobine" ? p.kind === "inductor" : p.role === "lampe"));
  // Ce qu'on demande d'inspecter : les natures de pièces du montage (toutes quand le nombre de pannes est caché).
  const aVoir = (["led", "diode", "resistance", "condensateur", "bobine", "ampoule", "fil", "cachee"] as const).filter((k) => (k === "cachee" ? gardees.some((g) => g.nature === "cachee") || (cache && cachees.length > 0) : present(k)));
  const aCachee = gardees.some((g) => g.nature === "cachee");
  const natures = [...new Set(gardees.map((g) => g.nature))];
  const marche = signal ? "Mets en marche" : "Mets sous tension";
  const aLed = s.solution.parts.some((p) => p.kind === "led");
  const challenge = {
    ...s.challenge,
    title: `Dépannage : ${s.challenge.title.replace(/^L[ae'] ?/i, "").replace(/^./, (c) => c.toLowerCase())}`,
    pitch: "Le montage est livré, mais il ne passe pas la fiche.",
    etapes: [
      "Ne démonte pas tout : la plaque est déjà câblée, seules quelques pièces sont fautives.",
      `${marche} et lis la fiche de contrôle : les lignes rouges disent ce qui ne marche pas.`,
      `Coupe ${signal ? "le générateur" : "la pile"}, puis inspecte la partie en cause, en la comparant à ce que demande la fiche : ${aVoir.map((k) => INSPECTE[k]).join(" ; ")}.`,
      cache
        ? "Corrige chaque pièce fautive : retourne-la, remplace-la par la bonne valeur, repose le fil qui manque, ou change par une neuve celle qui a l'air saine mais ne marche plus."
        : `Corrige : ${natures.map((k) => REPARE[k]).join(", ")}.`,
      ...(aCachee || (cache && cachees.length) ? ["Une pièce peut avoir l'air saine et être coupée, dérivée, sèche, claquée ou en faux contact : mesure-la, puis coupe l'alimentation, clique-la et choisis « Changer cette pièce ». Chaque pièce saine changée te coûte 8 s."] : []),
      cache ? `${marche === "Mets en marche" ? "Remets en marche" : "Remets sous tension"} et recommence tant qu'une ligne de la fiche reste rouge : le nombre de pannes n'est pas donné.` : `${marche === "Mets en marche" ? "Remets en marche" : "Remets sous tension"} et recommence jusqu'à avoir réparé ${pannes > 1 ? `les ${pannes} pannes` : "la panne"}.`,
      "Tamponne la fiche dès qu'elle est toute verte.",
    ],
    story: `${s.challenge.client} a reçu ce montage d'un sous-traitant : il ne respecte pas le cahier des charges. ${cache ? "Il y a au moins une panne." : `Il y a ${pannes} panne${pannes > 1 ? "s" : ""}.`} Trouve-${pannes > 1 || cache ? "les" : "la"} et répare sans tout recâbler.${aLed && !signal ? " Attention : mettre sous tension un montage en panne peut griller une LED." : ""}`,
    tips: [
      `Coupe l'alimentation et inspecte chaque branche : ${aVoir.slice(0, 3).map((k) => INSPECTE[k]).join(", ")}.`,
      ...(sait(u, "4K") && present("resistance") ? ["À l'ohmmètre, hors tension, une résistance se vérifie sans la retirer."] : []),
    ],
  };
  // Dépanner, c'est appliquer la méthode des sections de contrôle : on les cite quand le joueur les a faites.
  const a = (k: Part["kind"]) => s.solution.parts.some((q) => q.kind === k);
  const methode = ["10D", ...(s.solution.parts.some((q) => q.kind === "transistor" && !q.fet) ? ["2.10C", "2.10E"] : []), ...(a("opamp") ? ["4.10H"] : [])].filter((x) => u.has(`lecon:${x}`));
  return { ...s, lecons: [...new Set([...s.lecons, ...methode])], epreuve: "depannage", start, challenge, bonus: Math.round(s.bonus * (1.1 + 0.1 * pannes) * 100) / 100 };
}

// ——— Sabotage (v4.145) ———

/** Combien une panne cachée est difficile à trouver : c'est ce qui ralentit l'adversaire. */
export const RUSE: Record<PanneKind, number> = { coupee: 1, "faux-contact": 1.25, claque: 1.5, derive: 1.7, sec: 1.9, visible: 0.6 };

/** La carte piégée : la pièce visée prend la panne (et l'identifiant suivi de « f », comme au dépannage). */
export const appliquerPiege = (parts: Part[], pg: Piege): Part[] => parts.map((p) => (p.id === pg.id ? { ...p, id: `${p.id}f`, panne: pg.panne } : p));

/**
 * Les pièges possibles d'un sujet : toutes les pannes cachées de ses pièces. `casse` dit si, seule, la panne fait vraiment
 * rater la fiche : le joueur ne le voit pas (c'est à lui de deviner) ; un piège qui ne casse rien laisse l'adversaire finir tout de suite.
 */
export function piegesDe(s: Sujet): Piege[] {
  const out: Piege[] = [];
  for (const x of pannesCachees(s)) {
    const pg = { id: x.p.id, panne: x.devient!.panne! };
    const casse = !passe(s, { ...s.solution, parts: appliquerPiege(s.solution.parts, { ...pg, nom: "", ruse: 0, casse: true }) });
    // Le nom montre la patte posée dans la plaque plutôt que celle d'un rail : « La résistance en b3 ».
    const ici = /^[TB][+-]/.test(x.p.a) && !/^[TB][+-]/.test(x.p.b) ? { ...x.p, a: x.p.b } : x.p;
    const nom = x.p.kind === "wire" ? `Le fil en ${ici.a}` : boardPartName(ici);
    out.push({ ...pg, nom: `${nom} : ${PANNES[pg.panne].nom}`, ruse: RUSE[pg.panne], casse });
  }
  return out;
}

/**
 * Sabotage : le joueur et le bot reçoivent le même montage réussi. Chacun cache une panne dans la carte de l'autre
 * (le joueur la choisit avant le décompte), puis chacun répare la sienne. Plus le piège est rusé, plus l'adversaire cherche.
 * Le bot choisit d'autant mieux que son rang est haut. Il faut avoir fait la méthode du dépanneur (10D).
 */
export function sabotage(s: Sujet, r: Rand, d: number, u: Set<string> = new Set()): Sujet | null {
  if (!sait(u, "10D")) return null;
  const pieges = piegesDe(s);
  const utiles = pieges.filter((p) => p.casse);
  if (utiles.length < 2) return null;
  // Le bot vise une panne qui casse vraiment, d'autant plus rusée qu'il est fort.
  const tries = [...utiles].sort((a, b) => a.ruse - b.ruse);
  const k = Math.min(tries.length - 1, Math.floor((0.25 + 0.75 * d) * tries.length * (0.55 + r() * 0.45)));
  const subi = tries[k];
  const start = appliquerPiege(s.solution.parts, subi);
  const signal = !!s.gen;
  const challenge = {
    ...s.challenge,
    title: `Sabotage : ${s.challenge.title.replace(/^L[ae'] ?/i, "").replace(/^./, (c) => c.toLowerCase())}`,
    pitch: "Ton adversaire a caché une panne dans ta carte ; tu en as caché une dans la sienne.",
    etapes: [
      "En début de partie, la carte de ton adversaire est sur ta breadboard : clique la pièce à piéger, puis choisis sa panne. À toi de deviner laquelle le ralentira le plus : une panne qui ne casse rien ne le gêne pas.",
      `${signal ? "Mets en marche" : "Mets sous tension"} et lis la fiche : les lignes rouges disent ce que le piège a cassé.`,
      "Mesure pour trouver la pièce piégée : elle a l'air saine (coupée, dérivée, sèche, claquée ou en faux contact).",
      "Coupe l'alimentation, clique la pièce, puis « Changer cette pièce ». Chaque pièce saine changée te coûte 8 s.",
      "Tamponne la fiche dès qu'elle est toute verte : le premier qui répare gagne.",
    ],
    story: `${s.challenge.client} vous confie le même montage, qui marchait. Chacun y a glissé une panne pour l'autre : il y en a une seule dans ta carte, cachée.`,
    tips: ["Commence par l'effet qui manque sur la fiche, puis remonte le chemin du courant en mesurant.", ...(s.challenge.tips ?? [])].slice(0, 3),
  };
  const methode = ["10D", ...(s.solution.parts.some((q) => q.kind === "transistor") ? ["2.10C"] : []), ...(s.solution.parts.some((q) => q.kind === "opamp") ? ["4.10H"] : [])].filter((x) => u.has(`lecon:${x}`));
  return { ...s, lecons: [...new Set([...s.lecons, ...methode])], epreuve: "sabotage", start, pieges, subi, challenge, bonus: Math.round(s.bonus * 1.35 * 100) / 100 };
}

// ——— Mesure ———

/** La leçon qui apprend chaque relevé : voltmètre (1C), ampèremètre (1D), ohmmètre (4K). */
const LECON_RELEVE = { V: "1C", A: "1D", ohm: "4K" } as const;
const colDe = (h: string) => +(/(\d+)$/.exec(h)?.[1] ?? 0);
const surRail = (h: string) => /^[TB][+-]/.test(h);
/** La colonne où se trouve une pièce sur la plaque (sa patte hors rail la plus à gauche). */
const colonne = (p: Part) => { const cs = [p.a, p.b].filter((h) => !surRail(h)).map(colDe); return cs.length ? Math.min(...cs) : Math.min(colDe(p.a), colDe(p.b)); };
const ordinal = (k: number) => (k === 1 ? "1re" : `${k}e`);
/** « de la LED », « du moteur », « de R2 ». */
const de = (nom: string) => (nom.startsWith("le ") ? `du ${nom.slice(3)}` : `de ${nom}`);

/**
 * Le montage est posé ; on demande 2 à 4 relevés tirés parmi tensions, courants et résistances.
 * v4.108 : tout sujet se mesure. Sur pile, les relevés portent sur toutes les pièces (résistances, LED, ampoule, moteur,
 * diode, relais, rails), interrupteur fermé. Devant un générateur ou dans un montage jugé dans le temps, le multimètre
 * ne lit rien de stable sous tension : les relevés se font à l'ohmmètre, hors tension.
 */
export function mesure(s: Sujet, r: Rand, d: number, u: Set<string> = new Set()): Sujet | null {
  const parts = s.solution.parts;
  const inter = parts.some((p) => p.role === "inter");
  const fermeTxt = parts.filter((p) => p.role === "inter").length > 1 ? ", les deux interrupteurs fermés" : ", interrupteur fermé";
  // L'état des relevés : la plaque livrée, interrupteur fermé (l'inverseur reste au repos).
  const ferme = parts.map((p) => (p.role === "inter" ? { ...p, closed: true } : { ...p }));
  const on: Board = { ...s.solution, parts: ferme, power: true, volts: 9, ...(s.gen ? { gen: s.gen } : {}) };
  const off: Board = { ...on, power: false };
  // Le multimètre lit le régime établi : devant un générateur, il ne voit que le continu (pas de relevé de courant).
  const sim = simulate(on);
  // Les noms : résistances numérotées de gauche à droite, LED par couleur (et par rang quand la couleur revient).
  const rs = parts.filter((p) => p.kind === "resistor" && !p.role && p.ohms).sort((a, b) => colonne(a) - colonne(b));
  const leds = parts.filter((p) => p.kind === "led").sort((a, b) => colonne(a) - colonne(b));
  const brancheLed = (rp: Part) => leds.find((l) => [l.a, l.b].some((h) => !surRail(h) && [rp.a, rp.b].some((g) => !surRail(g) && stripOf(g) === stripOf(h))));
  const nomLed = (l: Part) => { const c = l.color ?? "rouge"; const memes = leds.filter((x) => (x.color ?? "rouge") === c); return memes.length > 1 ? `la ${ordinal(memes.indexOf(l) + 1)} LED ${COLOR[c]} en partant de la gauche` : `la LED ${COLOR[c]}`; };
  const nomR = (rp: Part) => { const k = rs.indexOf(rp) + 1; const l = brancheLed(rp); return `R${k} (${l && leds.filter((x) => brancheLed(rp) === x).length ? `branche ${de(nomLed(l))}` : `${ordinal(k)} résistance en partant de la gauche`})`; };
  const seul = (f: (p: Part) => boolean) => { const xs = parts.filter(f); return xs.length === 1 ? xs[0] : null; };
  const uniques: [Part | null, string, string][] = [
    [seul((p) => p.role === "lampe"), "l'ampoule", "l'ampoule"], [seul((p) => p.role === "moteur"), "le moteur", "le moteur"],
    [seul((p) => p.role === "buzzer"), "le buzzer", "le buzzer"], [seul((p) => p.role === "ecouteur"), (seul((p) => p.role === "ecouteur")?.ohms ?? 2000) <= 8 ? "le haut-parleur" : "l'écouteur", ""],
    [seul((p) => p.kind === "diode" && !!(p as Part & { zener?: number }).zener), "la diode zener", "la diode zener"],
    [seul((p) => p.kind === "diode" && !(p as Part & { zener?: number }).zener), "la diode", "la diode"],
    [seul((p) => p.kind === "capacitor"), "le condensateur", "le condensateur"], [seul((p) => p.kind === "inductor"), "la bobine", "la bobine"],
  ];
  const possibles: Tache[] = [];
  const bornes = (p: Part) => [stripOf(p.a), stripOf(p.b)];
  const volt = (nom: string, st: string[]) => {
    const v = Math.abs((sim.volts[st[0]] ?? 0) - (sim.volts[st[1]] ?? 0));
    if (v >= 0.2) possibles.push({ mode: "V", texte: `Tension aux bornes ${de(nom)}, ${s.gen ? "générateur en marche" : "sous tension"}${inter ? fermeTxt : ""}`, strips: st, attendu: v });
  };
  const amp = (nom: string, id: string) => {
    if (s.gen) return;
    const mA = Math.abs(sim.parts[id]?.current ?? 0) * 1000;
    // Sous 350 mA : au-delà, le fusible de l'ampèremètre fond.
    if (mA > 1 && mA < 350) possibles.push({ mode: "A", texte: `Courant qui traverse ${nom}, à l'ampèremètre${inter ? fermeTxt : ""}`, strips: [], attendu: mA });
  };
  const ohm = (nom: string, p: Part) => {
    // La valeur lue en place, hors tension : elle ne doit pas dépendre de l'interrupteur.
    const lu = (b: Board) => { const hole = (st: string) => [p.a, p.b].find((h) => stripOf(h) === st)!; const [x, y] = bornes(p); return measure(b, "ohm", hole(x), hole(y)).value; };
    const v = lu(off), w = lu({ ...off, parts: parts.map((q) => ({ ...q })) });
    if (Number.isFinite(v) && Number.isFinite(w) && v >= 0.5 && Math.abs(v - w) <= v * 0.02) possibles.push({ mode: "ohm", texte: `Résistance lue aux bornes ${de(nom)}, à l'ohmmètre hors tension`, strips: bornes(p), attendu: v });
  };
  for (const rp of rs) { volt(nomR(rp), bornes(rp)); amp(nomR(rp), rp.id); ohm(nomR(rp), rp); }
  for (const l of leds) volt(nomLed(l), bornes(l));
  for (const [p, nom] of uniques) if (p) { volt(nom, bornes(p)); if (p.kind !== "diode" && p.kind !== "capacitor") { if (p.kind !== "inductor") amp(nom, p.id); ohm(nom, p); } }
  const relais = seul((p) => p.kind === "relay");
  if (relais) { const q = relayPins(relais); volt("l'électroaimant du relais", [stripOf(q.c1), stripOf(q.c2)]); amp("l'électroaimant du relais", relais.id); }
  if (parts.some((p) => bornes(p).includes("B+")) && parts.some((p) => bornes(p).includes("B-"))) volt("la pile, entre le rail + et le rail −", ["B+", "B-"]);
  // Deux courants trop proches sont indiscernables à l'ampèremètre, qui ne dit pas où il est branché : on les écarte.
  const gardes: Tache[] = [];
  // v4.109 : un montage qui oscille tout seul n'a pas de tension ni de courant fixes à relever : ohmmètre seul, pile coupée.
  const oscille = !!s.challenge.dyn?.some((x) => x.mesure === "freq");
  for (const t of shuffle(r, possibles.filter((t) => sait(u, LECON_RELEVE[t.mode]) && (!oscille || t.mode === "ohm")))) {
    if (t.mode === "A" ? gardes.some((g) => g.mode === "A" && Math.abs(g.attendu - t.attendu) <= Math.max(g.attendu, t.attendu) * 0.2) : gardes.some((g) => g.mode === t.mode && [...g.strips].sort().join() === [...t.strips].sort().join())) continue;
    gardes.push(t);
  }
  const nb = Math.min(gardes.length, 2 + Math.floor(d * 2 + r()));
  // Toujours au moins un courant quand c'est possible : c'est le relevé le plus délicat (il faut ouvrir le circuit).
  const a = gardes.find((t) => t.mode === "A");
  const taches = (a ? [a, ...gardes.filter((t) => t !== a)] : gardes).slice(0, nb);
  // Devant un générateur, le multimètre lit peu de choses : un seul relevé suffit alors.
  if (taches.length < (s.gen ? 1 : 2)) return null;
  const a1 = (m: Tache["mode"]) => taches.some((t) => t.mode === m);
  const challenge = {
    ...s.challenge,
    title: `Relevés : ${s.challenge.title.replace(/^L[ae'] ?/i, "").replace(/^./, (c) => c.toLowerCase())}`,
    pitch: "Le montage marche ; il faut le prouver au multimètre.",
    etapes: [
      `Ne modifie pas le montage : il est juste.${rs.length > 1 ? " Repère les résistances R1, R2… en les comptant de gauche à droite sur la plaque." : ""}`,
      ...(inter && (a1("V") || a1("A")) ? ["Pour les relevés sous tension, ferme d'abord l'interrupteur : clique dessus, il passe sur ON."] : []),
      ...(a1("V") ? [`Tension : multimètre sur V, ${s.gen ? "générateur en marche" : "montage sous tension"}, une pointe de chaque côté de la pièce. Rien à débrancher.${s.gen ? " Le multimètre ne lit que la part continue du signal." : ""}`] : []),
      ...(a1("A") ? ["Courant : multimètre sur A. Ouvre la branche (retire un fil ou une patte de la pièce) et ferme-la avec les deux pointes, montage sous tension. Jamais les pointes directement sur les deux rails."] : []),
      ...(a1("ohm") ? [`Résistance : coupe ${s.gen ? "le générateur" : "la pile"}, multimètre sur Ω, une pointe de chaque côté de la pièce, sans la retirer.`] : []),
      "Chaque relevé juste se coche tout seul sur la fiche.",
      `Remets en place ce que tu as retiré, ${s.gen ? "remets en marche" : "mets sous tension"} et tamponne la fiche : le montage doit toujours marcher.`,
    ],
    story: `${s.challenge.client} veut le procès-verbal de mesure de son montage. ${taches.length > 1 ? `Fais les ${taches.length} relevés de la fiche` : "Fais le relevé de la fiche"}, puis rends la plaque en état de marche.`,
    specs: [...taches.map((t) => t.texte + "."), "À la fin, le montage fonctionne toujours."],
    tips: [
      [a1("V") ? "Voltmètre : en parallèle, sous tension." : "", a1("A") ? "Ampèremètre : en série, il faut ouvrir la branche." : "", a1("ohm") ? "Ohmmètre : hors tension." : ""].filter(Boolean).join(" "),
      ...(rs.length > 1 ? ["Les résistances R1, R2… sont numérotées de gauche à droite sur la plaque."] : []),
    ],
  };
  // Relever les tensions de repos d'un étage à transistor : c'est la leçon 2.10A, citée quand le joueur l'a faite.
  const repos = parts.some((p) => p.kind === "transistor" && !p.fet) && taches.some((t) => t.mode === "V") && u.has("lecon:2.10A") ? ["2.10A"] : [];
  return { ...s, lecons: [...new Set([...s.lecons, ...repos, ...taches.map((t) => LECON_RELEVE[t.mode])])], epreuve: "mesure", start: parts.map((p) => ({ ...p })), taches, challenge, bonus: Math.round(s.bonus * 1.1 * 100) / 100 };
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
  return { cablage: 1 - 0.55 * d, depannage: 0.55 + 0.3 * d, mesure: 0.4 + 0.2 * d, optimisation: 0.25 + 0.5 * d, sabotage: 0.35 + 0.45 * d };
}

export interface MatchOpts extends SujetOpts { epreuve?: Epreuve }

/** Tire le sujet du match : une épreuve, puis un sujet de câblage transformé pour elle. Repli sur le câblage si l'épreuve ne prend pas. */
export function genererMatch(unlocked: Set<string>, seed: number, o: MatchOpts = {}): Sujet | null {
  const d = Math.min(1, Math.max(0, o.diff ?? 0));
  const r = rngOf(seed ^ 0x2545f491);
  const w = poidsEpreuves(d);
  // Le sabotage demande la méthode du dépanneur : sans elle, il ne sort pas.
  if (!sait(unlocked, "10D")) w.sabotage = 0;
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
      const s = e === "depannage" ? depannage(base, r, d, unlocked) : e === "mesure" ? mesure(base, r, d, unlocked) : e === "sabotage" ? sabotage(base, r, d, unlocked) : optimisation(base, r, d, unlocked);
      if (s && !avoid.has(signature(s))) return s;
    }
  }
  const s = genererSujet(unlocked, seed, o);
  return s && { ...s, epreuve: "cablage" };
}
