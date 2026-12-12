/**
 * Cartes en panne (v4.144) : un montage du parcours arrive câblé, avec une ou deux pièces fautives qui ont l'air saines
 * (résistance coupée ou dérivée, condensateur sec, transistor claqué, fil en faux contact). Le joueur mesure, trouve la
 * coupable et la change par une pièce neuve. Moins de mesures, plus d'étoiles ; chaque pièce saine changée en coûte une.
 *
 * Chaque carte part d'un montage existant et de sa correction (corrections/montages.ts) : la plaque de départ est la
 * plaque réussie, pannes glissées ; la correction de la carte change les pièces fautives puis rejoue les relevés du montage.
 */
import { neuve, type PanneKind, type Part } from "@/engine/breadboard";
import { SOLUTIONS, type Step } from "./corrections/montages";
import type { Difficulte, Montage } from "./niveau-1/montages";

export interface CarteDef {
  id: string;
  /** Le montage réussi qui sert de carte. */
  base: string;
  difficulty: Difficulte;
  title: string;
  client: string;
  radio: string;
  brief: string;
  points: string[];
  lecons: string[];
  tips: string[];
  /** Les pièces fautives, par identifiant dans la correction du montage, et leur panne. */
  pannes: [string, PanneKind][];
  /** Nombre de mesures pour garder les trois étoiles (sinon calculé). */
  budget?: number;
}

/** La plaque réussie d'un montage : ses pièces de départ, puis la première étape qui pose des pièces. */
function plaqueReussie(base: Montage): { parts: Part[]; k: number } {
  const steps = SOLUTIONS[base.id] ?? [];
  const k = steps.findIndex((s) => s.parts);
  let parts = base.start.map((p) => ({ ...p }));
  if (k >= 0) parts = steps[k].parts!(parts);
  return { parts, k };
}

/** Change chaque pièce en panne par une neuve : la réparation attendue. */
export const reparer = (ps: Part[]) => ps.map((p) => (p.panne ? neuve(p) : p));

/** Fabrique les cartes d'un niveau à partir de ses montages, et inscrit leur correction. */
export function cartesPanne(defs: CarteDef[], bases: Montage[]): Montage[] {
  return defs.map((d) => {
    const base = bases.find((m) => m.id === d.base);
    if (!base) throw new Error(`Carte en panne ${d.id} : montage ${d.base} introuvable`);
    const { parts, k } = plaqueReussie(base);
    const fautives = new Map(d.pannes);
    for (const id of fautives.keys()) if (!parts.some((p) => p.id === id)) throw new Error(`Carte en panne ${d.id} : pièce ${id} absente`);
    const start = parts.map((p) => (fautives.has(p.id) ? { ...p, panne: fautives.get(p.id)! } : p));
    const steps = SOLUTIONS[base.id] ?? [];
    // La correction : on change les pièces fautives, puis on refait ce que faisait le montage (sous tension, relevés, écran).
    const sol: Step[] = steps.map((s, i) => (i === k ? { ...s, parts: reparer } : s));
    SOLUTIONS[d.id] = sol;
    const releves = steps.filter((s) => s.m || s.scope).length;
    return {
      id: d.id, level: base.level, difficulty: d.difficulty, title: d.title, client: d.client, radio: d.radio, brief: d.brief,
      points: d.points, lecons: d.lecons, tips: d.tips, start, tray: base.tray, gen: base.gen, pileOhms: base.pileOhms, scope: base.scope,
      checks: base.checks, xpPerStar: base.xpPerStar + 5,
      panne: { base: base.id, budget: d.budget ?? releves + 3 * d.pannes.length + 2, pannes: d.pannes.length },
    };
  });
}

const CLIENT = "Carte en panne · atelier de dépannage";
const POINTS_COMMUNS = [
  "Mets sous tension et lis la fiche : les lignes rouges disent quel effet manque.",
  "Mesure là où l'effet se perd (tension aux bornes, ohmmètre hors tension, écran) : chaque mesure compte.",
  "Coupe l'alimentation, prends la boîte RECHANGE (devant le multimètre) et clique la pièce coupable : elle est changée par une neuve. Une pièce saine changée coûte une étoile.",
];

// ——— Niveau 1 · la radio AM ———
export const CARTES_1: CarteDef[] = [
  {
    id: "p1-voyant", base: "voyant-radio", difficulty: "facile", pannes: [["r", "coupee"]],
    title: "Carte en panne : le voyant mort", client: CLIENT,
    radio: "Un membre du club rapporte sa radio : le voyant de marche ne s'allume plus. La carte a l'air parfaite, rien n'est brûlé.",
    brief: "Trouve la pièce coupée à l'intérieur sans rien démonter, puis change-la.",
    points: [...POINTS_COMMUNS, "Une pièce coupée garde toute la tension de la pile à ses bornes : c'est elle qui la « prend »."],
    lecons: ["10D", "1C", "4K"],
    tips: ["Dans une boucle coupée, il ne passe aucun courant : toute la tension se retrouve aux bornes de la coupure."],
  },
  {
    id: "p1-alim", base: "redresseur-oscillo", difficulty: "moyen", pannes: [["c", "sec"]],
    title: "Carte en panne : l'alimentation qui ronfle", client: CLIENT,
    radio: "La radio ronfle dès qu'on la branche sur le secteur. Le transformateur et le pont ont été vérifiés : la panne est sur la carte de lissage.",
    brief: "Regarde la tension lissée à l'oscilloscope, trouve la pièce qui ne fait plus son travail et change-la.",
    points: [...POINTS_COMMUNS, "Une ondulation énorme après le lissage accuse le réservoir : un condensateur sec n'a plus sa capacité."],
    lecons: ["10E", "6G", "10D"],
    tips: ["L'ohmmètre ne voit pas un condensateur sec : c'est l'écran qui le trahit, par une ondulation trop grande."],
  },
  {
    id: "p1-accord", base: "accord-etabli", difficulty: "difficile", pannes: [["c", "sec"], ["w", "faux-contact"]], budget: 7,
    title: "Carte en panne : l'accord perdu", client: "Pour aller plus loin · facultatif",
    radio: "Le circuit d'accord d'une vieille radio ne capte plus rien. Deux défauts se cachent sur la carte, et l'un masque l'autre.",
    brief: "Trouve les deux pièces fautives, l'une après l'autre, et change-les.",
    points: [...POINTS_COMMUNS, "Répare d'abord ce qui coupe le circuit, puis regarde si l'accord tombe à la bonne fréquence."],
    lecons: ["10D", "9D", "10F"],
    tips: ["Un fil peut être posé sans toucher le ressort du trou : le testeur de continuité, hors tension, le dit tout de suite."],
  },
];

// ——— Niveau 2 · l'ampli ———
export const CARTES_2: CarteDef[] = [
  {
    id: "p2-inter", base: "b-m-inter", difficulty: "facile", pannes: [["rb", "coupee"]],
    title: "Carte en panne : le transistor qui ne s'ouvre pas", client: CLIENT,
    radio: "Sur la carte de l'ampli, le voyant commandé par le transistor reste éteint. Le transistor est neuf, le câblage est juste.",
    brief: "Mesure les tensions de repos, trouve pourquoi la base ne reçoit rien et change la pièce coupable.",
    points: [...POINTS_COMMUNS, "Une base à 0 V alors que la pile est là : le courant de base n'arrive pas."],
    lecons: ["2.10A", "2.10C", "2.2B"],
    tips: ["Note d'abord les tensions de repos : base, émetteur, collecteur. La première qui est fausse montre l'endroit."],
  },
  {
    id: "p2-preampli", base: "a-m-preampli", difficulty: "moyen", pannes: [["re", "derive"]],
    title: "Carte en panne : le préampli sans gain", client: CLIENT,
    radio: "Le préampli de la radio sort un son faible. Rien n'est coupé : une pièce a chauffé et n'a plus sa valeur, mais ses anneaux disent toujours la bonne.",
    brief: "Compare le gain vu à l'écran et les tensions de repos avec le calcul, trouve la pièce qui a dérivé et change-la.",
    points: [...POINTS_COMMUNS, "Une résistance qui a dérivé se trahit à l'ohmmètre, hors tension, sans la retirer."],
    lecons: ["2.10A", "2.10D", "2.5C"],
    tips: ["Le gain de l'étage dépend du rapport des résistances de collecteur et d'émetteur : si l'une a changé, le gain aussi."],
  },
  {
    id: "p2-relais", base: "a-m-relais", difficulty: "difficile", pannes: [["rb", "coupee"], ["rl", "coupee"]], budget: 8,
    title: "Carte en panne : le relais muet", client: "Pour aller plus loin · facultatif",
    radio: "Le relais du haut-parleur ne colle plus, et son voyant reste éteint même quand on le force. Deux pièces sont coupées à l'intérieur.",
    brief: "Trouve les deux pièces fautives, l'une dans la commande du transistor, l'autre dans le voyant, et change-les.",
    points: [...POINTS_COMMUNS, "Sépare les deux circuits : la commande (base, bobine) et le voyant (sa résistance, sa LED)."],
    lecons: ["2.10C", "2.10E", "2.2D"],
    tips: ["Une base à 0 V sous tension : le courant de base n'arrive pas. Cherche sur son chemin depuis le +."],
  },
];

// ——— Niveau 3 · la radio nomade ———
export const CARTES_3: CarteDef[] = [
  {
    id: "p3-general", base: "f-m-high", difficulty: "facile", pannes: [["rd", "coupee"]],
    title: "Carte en panne : l'interrupteur général muet", client: CLIENT,
    radio: "La radio nomade ne s'allume plus. Le MOSFET de l'interrupteur général conduit bien, mais le voyant reste éteint.",
    brief: "Suis la tension du drain jusqu'au voyant, trouve la pièce coupée et change-la.",
    points: [...POINTS_COMMUNS, "Si la tension est là d'un côté d'une pièce et pas de l'autre, sans courant, la pièce est coupée."],
    lecons: ["3.10I", "2.10D", "3.7A"],
    tips: ["Laisse la sonde noire sur le − de la pile et promène la rouge le long du chemin."],
  },
  {
    id: "p3-jour", base: "n-m-jour", difficulty: "moyen", pannes: [["q", "claque"]],
    title: "Carte en panne : le voyant qui ne s'éteint jamais", client: CLIENT,
    radio: "Le voyant de plein jour reste allumé même dans le noir. La photorésistance réagit bien à la main.",
    brief: "Vérifie la commande de grille, puis le MOSFET, et change la pièce fautive.",
    points: [...POINTS_COMMUNS, "Grille à 0 V et voyant allumé : le MOSFET ne commande plus rien, il est claqué."],
    lecons: ["3.10I", "3.1C", "2.10C"],
    tips: ["Cache la photorésistance et relève la tension de grille : si elle tombe bien, le défaut est après la grille."],
  },
  {
    id: "p3-np", base: "n-m-np", difficulty: "difficile", pannes: [["rg", "coupee"], ["k", "faux-contact"]], budget: 9,
    title: "Carte en panne : l'interrupteur à deux étages", client: "Pour aller plus loin · facultatif",
    radio: "L'interrupteur général à deux MOSFET ne répond plus au bouton. Deux défauts : l'un dans la commande, l'autre dans la puissance.",
    brief: "Trouve les deux pièces fautives et change-les.",
    points: [...POINTS_COMMUNS, "Teste la commande seule (le petit N et sa grille), puis le chemin du voyant après le P."],
    lecons: ["3.10I", "3.7C", "2.10D"],
    tips: ["Un fil peut être posé sans toucher le ressort du trou : le testeur de continuité, hors tension, le dit tout de suite."],
  },
];

// ——— Niveau 4 · le studio ———
export const CARTES_4: CarteDef[] = [
  {
    id: "p4-suiveur", base: "o-m-suiveur", difficulty: "facile", pannes: [["fb", "faux-contact"]],
    title: "Carte en panne : le tampon qui part en butée", client: CLIENT,
    radio: "Le tampon d'entrée du studio sort une tension collée à un rail, quel que soit le signal. Les pièces sont neuves.",
    brief: "Compare la sortie et l'entrée +, trouve ce qui ne ramène plus la sortie sur l'entrée − et répare.",
    points: [...POINTS_COMMUNS, "Un AOP sans contre-réaction part en butée : la sortie ne revient plus sur l'entrée −."],
    lecons: ["4.10H", "4.1B", "10D"],
    tips: ["Hors tension, le testeur de continuité entre la sortie et l'entrée − doit biper."],
  },
  {
    id: "p4-tonalite", base: "st-m-tonalite", difficulty: "moyen", pannes: [["c", "sec"]],
    title: "Carte en panne : le filtre qui ne filtre plus", client: CLIENT,
    radio: "Le filtre anti-souffle laisse passer tout l'aigu. L'AOP et ses résistances sont bons.",
    brief: "Regarde la sortie à l'écran, trouve la pièce qui ne fait plus le filtre et change-la.",
    points: [...POINTS_COMMUNS, "La fréquence de coupure vaut 1 / (6,28 × R × C) : si C fond, la coupure monte très haut."],
    lecons: ["4.10H", "4.7B", "10F"],
    tips: ["L'ohmmètre ne voit pas un condensateur sec : c'est l'écran qui le dit, l'aigu n'est plus atténué."],
  },
  {
    id: "p4-mixage", base: "st-m-mixage", difficulty: "difficile", pannes: [["rb", "coupee"], ["rf", "derive"]], budget: 9,
    title: "Carte en panne : le bus de mixage", client: "Pour aller plus loin · facultatif",
    radio: "Une voie du mélangeur est muette et l'autre sort beaucoup trop fort. Deux pièces sont en cause.",
    brief: "Trouve les deux pièces fautives et change-les.",
    points: [...POINTS_COMMUNS, "Une voie muette : sa résistance d'entrée. Tout trop fort : la résistance de contre-réaction."],
    lecons: ["4.10H", "4.3C", "2.10D"],
    tips: ["La masse virtuelle reste à la même tension : mesure de chaque côté des résistances d'entrée."],
  },
];
