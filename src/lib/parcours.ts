/**
 * Le fil rouge : un seul chemin, section après section. Dans une section, on avance par paliers :
 * la leçon, ses défis, les épreuves faciles, les moyennes, les difficiles, puis le boss.
 * Rien ne s'ouvre tant que tout ce qui est exigé avant n'est pas terminé ; le boss d'une section ouvre la suivante.
 * Les étapes difficiles hors module sont des sommets facultatifs : rien ne les exige.
 */
import { MONTAGES } from "@/content/niveau-1/montages";
import { COURS, coursRef, parseCoursRef } from "@/content/cours";
import { DEFIS, SERIE_LENGTH } from "@/engine/defi";
import { CONCEPTIONS, DIFFICULTES, type Difficulte } from "@/engine/conceptions";
import { courseOf, quizPassed, type Progress } from "./progress";

export type NodeKind = "cours" | "mission" | "defi" | "montage" | "certif";
export type Branch = "cours" | "schemas" | "etabli" | "defis" | "certif";

export interface PathNode {
  id: string;
  /** Niveau du parcours, à partir de 1. */
  level: number;
  kind: NodeKind;
  /** Chapitre, mission, défi ou montage visé. */
  ref: string;
  title: string;
  /** Ce qu'il faut faire pour valider l'étape. */
  goal: string;
  href: string;
  /** Étapes à valider avant d'ouvrir celle-ci, toutes. */
  after: string[];
  branch: Branch;
  difficulty?: Difficulte;
  /** Sommet facultatif : rapporte de l'XP, n'est pas exigé pour la certification. */
  optional?: boolean;
  /** Épreuve du module : l'épreuve difficile exigée avant le boss de la section. */
  module?: boolean;
  /** La section du niveau où l'étape est rangée (absente pour l'épreuve finale et la certification). */
  ch?: number;
  /** Le boss (numéro de section, même niveau) à battre avant d'ouvrir l'étape : la leçon d'une section attend le boss de la précédente. */
  boss?: number;
}

/** Un défi d'entraînement est validé à 7 bonnes réponses sur 10. */
export const DEFI_PASS = 7;
/** Un défi chronométré est validé à 6 bonnes réponses en 60 s. */
export const ECLAIR_PASS = 6;
/** Bonus d'XP à chaque étape validée. */
export const NODE_XP = 40;

export const defiPass = (id: string) => (DEFIS.find((d) => d.id === id)?.mode === "chrono" ? ECLAIR_PASS : DEFI_PASS);

type Opts = Partial<Pick<PathNode, "optional" | "module">>;

const cours = (level: number, ch: number, after: string[]): PathNode => {
  const c = COURS[level];
  return {
    id: level === 1 ? `cours-${ch}` : `n${level}-cours-${ch}`, level, kind: "cours", ref: coursRef(level, ch), title: c.chapitres[ch - 1],
    goal: `Lire les ${c.fiches.filter((f) => f.chapitre === ch && !f.plus).length} fiches et réussir le quiz sans faute`,
    href: `/niveau/${level}/cours?f=${(c.order.find((i) => c.fiches[i].chapitre === ch) ?? 0) + 1}`, after, branch: "cours",
  };
};
const schema = (id: string, after: string[], o: Opts = {}): PathNode => {
  const m = CONCEPTIONS.find((x) => x.id === id)!;
  const level = m.level ?? 1;
  return {
    id: `mission-${id}`, level, kind: "mission", ref: id, title: m.title, goal: "Concevoir le schéma, au moins 2 étoiles",
    href: `/niveau/${level}/missions?m=${id}`, after, branch: "schemas", difficulty: m.difficulty, optional: m.difficulty === "difficile", ...o,
  };
};
const defi = (id: string, after: string[], o: Opts = {}): PathNode => {
  const d = DEFIS.find((x) => x.id === id)!;
  const level = d.level ?? 1;
  const goal = d.mode === "chrono" ? `${ECLAIR_PASS} bonnes réponses en 60 secondes` : `${DEFI_PASS} bonnes réponses sur ${SERIE_LENGTH}`;
  return { id: `defi-${id}`, level, kind: "defi", ref: id, title: d.title, goal, href: `/niveau/${level}/defi?d=${id}`, after, branch: "defis", ...o };
};
const montage = (id: string, after: string[], o: Opts = {}): PathNode => {
  const m = MONTAGES.find((x) => x.id === id)!;
  const level = m.level ?? 1;
  return {
    id: `montage-${id}`, level, kind: "montage", ref: id, title: m.title, goal: "Valider le montage sur l'établi 3D",
    href: `/niveau/${level}/etabli?m=${id}`, after, branch: "etabli", difficulty: m.difficulty, optional: m.difficulty === "difficile", ...o,
  };
};

/** Identifiant de l'étape de cours d'une section. */
const CL = (level: number, k: number) => (level === 1 ? `cours-${k}` : `n${level}-cours-${k}`);
const C = (k: number) => CL(1, k);
const S = (...ids: string[]) => ids.map((i) => `mission-${i}`);
const MT = (...ids: string[]) => ids.map((i) => `montage-${i}`);

/**
 * Niveau 1 · Fondements (sections 1 à 10, rangées par module de la radio), fil rouge : la radio AM.
 * Chaque section suit le même rythme : la leçon, ses défis, puis les épreuves faciles,
 * moyennes (ouvertes après deux faciles de la section) et difficiles (facultatives, après deux moyennes).
 * Le niveau se termine par l'assemblage de la radio complète, qui vaut certification.
 */
export interface Section1 {
  ch: number; defis: string[]; missions: string[]; montages: string[];
  /** L'épreuve du module : difficile, exigée avant le boss. */
  module: string;
  /** Autres épreuves difficiles exigées malgré tout (le cœur de la radio). */
  requis?: string[];
}
export const SECTIONS_1: Section1[] = [
  { ch: 1, defis: ["unites", "schemas"], missions: ["sch-torche", "sch-tension", "sch-deux-boucles", "sch-plan-club"], montages: ["mesure-pile", "torche-etabli", "courant"], module: "sch-plan-club" },
  { ch: 2, defis: ["ohm", "assoc", "diviseur"], missions: ["sch-courant-voulu", "deux-lampes", "reglage-volume", "diviseur-charge", "sch-valeur-introuvable", "pont-mesure"], montages: ["mailles", "diviseur", "noeuds", "testeur-pile", "ctn-etabli", "thevenin-etabli"], module: "pont-mesure" },
  { ch: 3, defis: ["led", "passifs"], missions: ["veilleuse", "voyant-radio", "sonnette-club", "alarme-portiere", "voyant-reglable", "sch-relais-lampe", "va-et-vient", "couloir-temoin", "sch-guirlande", "trois-postes"], montages: ["voyant-radio", "led-verte", "led-bleue", "pot-etabli", "ventilo-etabli", "va-et-vient-etabli"], module: "trois-postes" },
  { ch: 4, defis: ["signaux", "decibels"], missions: ["gbf-efficace", "capteur-temperature", "horloge-carre", "prise-casque", "oscillo-deux-voies", "seuil-logique", "niveau-ligne"], montages: ["ohmmetre", "gbf-oscillo", "led-clignote", "attenuateur-oscillo", "ldr-etabli"], module: "niveau-ligne" },
  { ch: 5, defis: ["rc", "condos"], missions: ["rc-tau", "retard-logique", "derivateur", "minuterie", "integrateur"], montages: ["condo-remanence", "derivateur-oscillo", "rc-oscillo"], module: "minuterie" },
  { ch: 6, defis: ["alim", "autonomie"], missions: ["transfo-lampe", "zener-5v", "redresseur", "secours-schottky", "petit-signal", "transfo-continu", "restauration-continu", "pont-graetz", "doubleur"], montages: ["schottky-etabli", "zener-etabli", "redresseur-oscillo", "ecreteur-etabli", "alim-stable-etabli"], module: "pont-graetz" },
  { ch: 7, defis: ["bobines", "magnetisme"], missions: ["roue-libre", "relais-moteur", "rl-tau"], montages: ["bobine-continu", "bobine-oscillo", "bobine-filtre", "relais-etabli"], module: "rl-tau" },
  { ch: 8, defis: ["filtres", "impedance"], missions: ["passe-bas", "rl-passe-bas", "passe-haut", "passe-bande", "rejecteur"], montages: ["passe-haut-oscillo", "passe-bas-oscillo", "coude-3db"], module: "rejecteur" },
  { ch: 9, defis: ["radio", "accord"], missions: ["circuit-accorde", "detecteur-am", "ecoute-casque", "cable-accord", "selectivite"], montages: ["accord-etabli", "detecteur-etabli"], module: "selectivite", requis: ["circuit-accorde", "detecteur-am"] },
  { ch: 10, defis: ["couleurs", "depannage", "eclair"], missions: ["marquages-filtre", "fusible-protection", "fusible-general", "anti-ronflement", "alarme-chaud", "passe-bande-rc"], montages: ["code-couleur", "fusible-etabli", "alarme-chaud-etabli", "resistance-court", "led-inversee", "panne", "p1-voyant", "p1-alim", "p1-accord"], module: "panne" },
];
/** L'épreuve finale : assembler la radio. Elle vaut certification du niveau 1. */
export const RADIO_FINALE = "radio-complete";

/**
 * Un niveau construit section par section, palier par palier : la leçon, ses défis, les épreuves faciles, moyennes, difficiles.
 * Chaque palier attend toutes les étapes exigées du palier d'avant ; la leçon d'une section attend le boss de la précédente.
 * Le niveau se termine par l'épreuve finale.
 */
function niveauSections(level: number, sections: Section1[], finale: string, first: string[]): PathNode[] {
  const out: PathNode[] = [];
  for (const sec of sections) {
    const lecon = cours(level, sec.ch, sec.ch === 1 ? first : [CL(level, sec.ch - 1)]);
    // Chaque section a son boss (vérifié par un test) : il garde l'entrée de la suivante.
    if (sec.ch > 1) lecon.boss = sec.ch - 1;
    const etapes: PathNode[] = [lecon];
    let avant = [lecon.id];
    const defis = sec.defis.map((id) => defi(id, avant));
    etapes.push(...defis);
    if (defis.length) avant = defis.map((d) => d.id);
    const items = [
      ...sec.missions.map((id) => ({ id, node: (o: Opts, after: string[]) => schema(id, after, o), d: CONCEPTIONS.find((m) => m.id === id)!.difficulty })),
      ...sec.montages.map((id) => ({ id, node: (o: Opts, after: string[]) => montage(id, after, o), d: MONTAGES.find((m) => m.id === id)!.difficulty })),
    ];
    for (const tier of ["facile", "moyen", "difficile"] as const) {
      const palier = items.filter((y) => y.d === tier).map((x) => {
        const o: Opts = {};
        if (sec.requis?.includes(x.id)) o.optional = false;
        if (sec.module === x.id) { o.optional = false; o.module = true; }
        return x.node(o, avant);
      });
      etapes.push(...palier);
      const exiges = palier.filter((n) => !n.optional).map((n) => n.id);
      if (exiges.length) avant = exiges;
    }
    for (const n of etapes) n.ch = sec.ch;
    out.push(...etapes);
  }
  const requis = out.filter((n) => !n.optional).map((n) => n.id);
  out.push(schema(finale, requis, { optional: false }));
  return out;
}
const niveau1 = () => niveauSections(1, SECTIONS_1, RADIO_FINALE, []);

const NIVEAU_1_ALL = niveau1();

const certif = (level: number, title: string, nodes: PathNode[]): PathNode => ({
  id: level === 1 ? "certif" : `n${level}-certif`, level, kind: "certif", ref: `niveau${level}`, title,
  goal: level === 1 ? "Assembler ta radio AM : elle doit capter la bonne station" : level === 2 ? "Assembler ton ampli : la radio doit sonner dans le haut-parleur" : level === 3 ? "Assembler ta radio nomade : elle doit vivre sur sa batterie" : level === 4 ? "Assembler ton studio : la voix doit arriver propre au casque" : "Toutes les étapes du niveau validées, sommets facultatifs",
  href: level === 1 ? `/niveau/1/missions?m=${RADIO_FINALE}` : level === 2 ? `/niveau/2/missions?m=${AMPLI_FINALE}` : level === 3 ? `/niveau/3/missions?m=${NOMADE_FINALE}` : level === 4 ? `/niveau/4/missions?m=${STUDIO_FINALE}` : "/profil", after: nodes.filter((n) => !n.optional).map((n) => n.id), branch: "certif",
});

const NIVEAU_1: PathNode[] = [...NIVEAU_1_ALL, certif(1, "Certification · Ta radio AM", NIVEAU_1_ALL)];

/**
 * Niveau 2 · L'ampli de la radio (sections 1 à 10, une par module de l'ampli), même rythme que le niveau 1.
 * Chaque boss installe un module ; l'assemblage de l'ampli complet vaut certification.
 */
export const SECTIONS_2: Section1[] = [
  { ch: 1, defis: ["b-em"], missions: ["b-commande"], montages: ["a-m-tri", "a-m-brochage", "b-m-beta", "a-m-regimes"], module: "b-m-beta" },
  { ch: 2, defis: ["b-inter"], missions: ["b-lampe", "b-jour", "b-relais", "a-sourdine", "a-anti-ploc"], montages: ["b-m-inter", "a-m-relais", "a-m-sourdine", "a-m-moteur"], module: "a-anti-ploc" },
  { ch: 3, defis: ["b-suiveur"], missions: ["b-suiveur", "a-tampon"], montages: ["b-m-suiveur", "a-m-tampon"], module: "a-tampon" },
  { ch: 4, defis: ["b-source"], missions: ["b-source", "b-miroir"], montages: ["b-m-source", "b-m-miroir", "a-m-miroir-double"], module: "b-miroir" },
  { ch: 5, defis: ["b-ec"], missions: ["b-ec", "b-ec-stable"], montages: ["a-m-preampli", "a-m-re-deux"], module: "b-ec-stable" },
  { ch: 6, defis: ["b-diff"], missions: ["a-diff-repos", "a-diff"], montages: ["a-m-paire", "a-m-commun", "a-m-penche"], module: "a-diff" },
  { ch: 7, defis: ["b-push"], missions: ["b-bip", "b-darlington", "b-pushpull"], montages: ["b-m-darlington", "a-m-sortie", "a-m-emballement"], module: "a-m-sortie" },
  { ch: 8, defis: ["b-cr"], missions: ["a-boucle"], montages: ["a-m-boucle", "a-m-retour", "a-m-gain5"], module: "a-boucle" },
  { ch: 9, defis: ["b-alim"], missions: ["b-regul", "a-limite"], montages: ["a-m-zener", "a-m-regul"], module: "a-m-regul" },
  { ch: 10, defis: ["b-panne", "b-eclair"], missions: ["a-panne"], montages: ["a-m-carnet", "a-m-panne", "a-m-panne2", "p2-inter", "p2-preampli", "p2-relais"], module: "a-m-panne" },
];
/** L'épreuve finale du niveau 2 : assembler l'ampli. Elle vaut certification. */
export const AMPLI_FINALE = "ampli-complet";
const NIVEAU_2_ALL = niveauSections(2, SECTIONS_2, AMPLI_FINALE, ["certif"]);
const NIVEAU_2: PathNode[] = [...NIVEAU_2_ALL, certif(2, "Certification · L'ampli de la radio", NIVEAU_2_ALL)];

/**
 * Niveau 3 · La radio nomade (sections 1 à 10, une par module de la radio sur batterie), même rythme que les niveaux 1 et 2.
 * Chaque boss installe un module ; l'assemblage de la radio nomade vaut certification.
 */
export const SECTIONS_3: Section1[] = [
  { ch: 1, defis: ["f-mos"], missions: ["f-commande"], montages: ["f-m-inter", "n-m-jour", "f-m-pluie", "f-m-seuil"], module: "f-m-pluie" },
  { ch: 2, defis: ["f-antenne"], missions: ["f-suiveur", "f-apparie"], montages: ["f-m-suiveur", "f-m-deux-jfet"], module: "f-apparie" },
  { ch: 3, defis: ["f-jfet"], missions: ["f-jfet-led", "f-jfet-regle"], montages: ["f-m-idss", "f-m-jfet-led", "f-m-vp"], module: "f-m-jfet-led" },
  { ch: 4, defis: ["f-lin"], missions: ["n-repos", "f-ampli"], montages: ["n-m-repos", "n-m-deux-etages"], module: "f-ampli" },
  { ch: 5, defis: ["f-select"], missions: ["f-analog", "n-selecteur"], montages: ["n-m-selecteur", "n-m-voie-haute", "n-m-reglable", "n-m-memoire"], module: "n-selecteur" },
  { ch: 6, defis: ["f-com"], missions: ["f-lampe", "f-mli"], montages: ["f-m-bandeau", "f-m-grille-faible"], module: "f-mli" },
  { ch: 7, defis: ["f-general"], missions: ["f-high-side", "f-protection", "n-general"], montages: ["f-m-high", "n-m-grille", "n-m-np"], module: "n-general" },
  { ch: 8, defis: ["f-veille"], missions: ["f-cmos", "n-nand"], montages: ["f-m-cmos", "n-m-rebonds", "f-m-nand"], module: "n-nand" },
  { ch: 9, defis: ["f-puiss"], missions: ["f-gache", "f-pont-h"], montages: ["n-m-moteur", "n-m-logique", "n-m-accord"], module: "f-pont-h" },
  { ch: 10, defis: ["f-soa", "f-eclair"], missions: ["n-panne", "f-puits"], montages: ["n-m-controle", "n-m-chaleur", "n-m-puits", "n-m-limite", "p3-general", "p3-jour", "p3-np"], module: "f-puits" },
];
/** L'épreuve finale du niveau 3 : assembler la radio nomade. Elle vaut certification. */
export const NOMADE_FINALE = "nomade-complete";
const NIVEAU_3_ALL = niveauSections(3, SECTIONS_3, NOMADE_FINALE, ["n2-certif"]);
const NIVEAU_3: PathNode[] = [...NIVEAU_3_ALL, certif(3, "Certification · La radio nomade", NIVEAU_3_ALL)];

/**
 * Niveau 4 · Le studio de la radio (sections 1 à 10, une par module du studio), même rythme que les niveaux 1 à 3.
 * Chaque boss installe un module ; l'assemblage du studio vaut certification.
 */
export const SECTIONS_4: Section1[] = [
  { ch: 1, defis: ["o-antenne"], missions: ["a-suiveur", "a-comparateur"], montages: ["o-m-suiveur", "o-m-comparateur", "o-m-hysteresis"], module: "o-m-comparateur" },
  { ch: 2, defis: ["o-gain"], missions: ["a-noninv", "a-inverseur", "st-micro"], montages: ["o-m-noninv", "o-m-continu"], module: "st-micro" },
  { ch: 3, defis: ["o-montage"], missions: ["a-cna", "st-mixage"], montages: ["st-m-deux-voies", "st-m-mixage", "st-m-console"], module: "st-mixage" },
  { ch: 4, defis: ["o-ligne"], missions: ["a-difference", "st-ligne"], montages: ["st-m-ecart", "st-m-ligne", "st-m-commun", "o-m-741", "st-m-instru"], module: "st-ligne" },
  { ch: 5, defis: ["o-unique"], missions: ["a-rail", "a-unique", "a-alim-labo"], montages: ["o-m-inverseur", "st-m-rail", "o-m-alim"], module: "a-unique" },
  { ch: 6, defis: ["o-reel"], missions: ["a-sature", "a-slew", "a-741", "a-booster", "a-source-courant", "a-bande"], montages: ["o-m-dynamique", "o-m-source"], module: "a-booster" },
  { ch: 7, defis: ["o-tonalite"], missions: ["a-filtre", "st-grondement"], montages: ["st-m-tonalite", "st-m-sallen"], module: "st-grondement" },
  { ch: 8, defis: ["o-precis"], missions: ["a-redresseur"], montages: ["st-m-diode", "st-m-vumetre", "st-m-sans-seuil"], module: "a-redresseur" },
  { ch: 9, defis: ["o-typique"], missions: ["a-schmitt", "a-integrateur", "a-oscillateur"], montages: ["o-m-cadence", "o-m-oscillateur", "o-m-triangle"], module: "a-oscillateur" },
  { ch: 10, defis: ["o-stab", "o-eclair"], missions: ["st-panne"], montages: ["st-m-decalage", "o-m-tl071", "st-m-cable", "st-m-depannage", "st-m-courant", "p4-suiveur", "p4-tonalite", "p4-mixage"], module: "st-panne" },
];
/** L'épreuve finale du niveau 4 : assembler le studio. Elle vaut certification. */
export const STUDIO_FINALE = "studio-complet";
const NIVEAU_4_ALL = niveauSections(4, SECTIONS_4, STUDIO_FINALE, ["n3-certif"]);
const NIVEAU_4: PathNode[] = [...NIVEAU_4_ALL, certif(4, "Certification · Le studio de la radio", NIVEAU_4_ALL)];

/** Les sections de chaque niveau, dans l'ordre du parcours (pages Missions, Défis, Établi 3D, Boss). */
export const SECTIONS_OF: Record<number, Section1[]> = { 1: SECTIONS_1, 2: SECTIONS_2, 3: SECTIONS_3, 4: SECTIONS_4 };
/** L'épreuve finale de chaque niveau : l'assemblage qui vaut certification. */
export const FINALE_OF: Record<number, string> = { 1: RADIO_FINALE, 2: AMPLI_FINALE, 3: NOMADE_FINALE, 4: STUDIO_FINALE };

/** Le fil complet, tous niveaux à la suite : un niveau s'ouvre quand le précédent est certifié. */
export const PARCOURS: PathNode[] = [...NIVEAU_1, ...NIVEAU_2, ...NIVEAU_3, ...NIVEAU_4];
export const levelNodes = (level: number) => PARCOURS.filter((n) => n.level === level);
export const LAST_LEVEL = 4;

/** Contenus hors du fil, débloqués en bonus après une étape. */
const BONUS: Record<string, string> = {
  "defi:resistance": "montage-courant",
  "defi:couleurs": "cours-10",
  "defi:expert": "defi-eclair",
};

export function chapterDone(p: Progress, level: number, ch: number): boolean {
  const { fiches, quiz } = COURS[level];
  const c = courseOf(p, level);
  const lu = (level === 1 ? p.acquis : c.acquis)?.includes(ch) || fiches.every((f, i) => f.chapitre !== ch || f.plus || c.read.includes(i));
  return lu && quizPassed(p, level, ch);
}

export function defiRecord(p: Progress, id: string): number {
  return id === "eclair" ? Math.max(p.bestDefi, p.defiRecords?.eclair ?? 0) : p.defiRecords?.[id] ?? 0;
}

export function nodeDone(p: Progress, n: PathNode): boolean {
  switch (n.kind) {
    case "cours": return chapterDone(p, ...parseCoursRef(n.ref));
    case "mission": return (p.missions[n.ref] ?? 0) >= 2;
    case "defi": return defiRecord(p, n.ref) >= defiPass(n.ref);
    case "montage": return (p.montages?.[n.ref] ?? 0) >= 1;
    case "certif": return !!p.certificates[n.ref];
  }
}

/** Avancement d'une étape, de 0 à 1, pour les jauges. */
export function nodeRatio(p: Progress, n: PathNode): number {
  if (nodeDone(p, n)) return 1;
  switch (n.kind) {
    case "cours": {
      const [level, ch] = parseCoursRef(n.ref);
      const { fiches } = COURS[level];
      const c = courseOf(p, level);
      const items = fiches.filter((f) => f.chapitre === ch && !f.plus).length + 1;
      const ok = fiches.filter((f, i) => f.chapitre === ch && !f.plus && c.read.includes(i)).length + (quizPassed(p, level, ch) ? 1 : 0);
      return ok / items;
    }
    case "mission": return (p.missions[n.ref] ?? 0) / 2;
    case "defi": return Math.min(defiRecord(p, n.ref) / defiPass(n.ref), 1);
    default: return 0;
  }
}

export type NodeStatus = "done" | "current" | "locked";

const BY_ID = new Map(PARCOURS.map((n) => [n.id, n]));
export const nodeById = (id: string) => BY_ID.get(id);

const REACHED = new WeakMap<Progress, Set<string>>();

/** Les épreuves finales qui exigent tous les boss de leur niveau. */
const FINALES = [{ level: 1, ref: RADIO_FINALE, sections: SECTIONS_1 }, { level: 2, ref: AMPLI_FINALE, sections: SECTIONS_2 }, { level: 3, ref: NOMADE_FINALE, sections: SECTIONS_3 }, { level: 4, ref: STUDIO_FINALE, sections: SECTIONS_4 }];
const finaleOf = (n: PathNode) => FINALES.find((f) => f.level === n.level && f.ref === n.ref && n.kind === "mission");
const beaten = (p: Progress, level: number, ch: number) => !!p.bosses?.[`${level}.${ch}`];
/** Les boss qu'une étape attend : celui de la section d'avant pour une leçon, tous ceux du niveau pour l'épreuve finale. */
const bossesBefore = (n: PathNode): number[] => (n.boss ? [n.boss] : finaleOf(n)?.sections.map((x) => x.ch) ?? []);

/**
 * Les étapes franchies, dans l'ordre du fil : une étape réussie ne compte que si tout ce qui la précède
 * est franchi aussi (étapes exigées et boss). Une mission réussie dans une ancienne version, avant la leçon
 * qui l'ouvre, ne s'allume donc pas au milieu d'un chemin encore gris : elle reste acquise et se rallume
 * quand le fil arrive jusqu'à elle. Un niveau certifié reste acquis en entier (contenu ajouté depuis compris).
 */
function reached(p: Progress): Set<string> {
  const hit = REACHED.get(p);
  if (hit) return hit;
  const s = new Set<string>();
  const done = PARCOURS.filter((n) => p.certificates[`niveau${n.level}`] || nodeDone(p, n));
  for (const n of done) if (p.certificates[`niveau${n.level}`]) s.add(n.id);
  // Le fil n'est pas rangé dans l'ordre des prérequis partout : on itère jusqu'à stabilité.
  for (let changed = true; changed; ) {
    changed = false;
    for (const n of done) {
      if (s.has(n.id) || !n.after.every((id) => s.has(id))) continue;
      if (bossesBefore(n).some((ch) => !beaten(p, n.level, ch))) continue;
      s.add(n.id);
      changed = true;
    }
  }
  REACHED.set(p, s);
  return s;
}

/** Une étape compte comme franchie si elle est validée et atteinte par le fil, ou si son niveau est certifié. */
const passed = (p: Progress, n: PathNode) => reached(p).has(n.id);

/** Une étape franchie, dans l'ordre du fil (celle que le chemin montre en vert). */
export const nodePassed = passed;

/** Le boss d'une section, vu comme une étape du fil (il n'est pas dans PARCOURS : il vit dans p.bosses). */
export const bossId = (level: number, ch: number) => `boss-${level}-${ch}`;
export const isBossNode = (n: PathNode) => n.id.startsWith("boss-");
export function bossNode(level: number, ch: number): PathNode {
  return { id: bossId(level, ch), level, kind: "cours", ref: `${level}.${ch}`, title: `Boss de la section ${level}.${ch}`, goal: "Battre le boss : quiz éclair, schéma, établi 3D", href: `/niveau/${level}/boss?c=${ch}`, after: sectionRequired(level, ch).map((n) => n.id), branch: "cours", ch };
}
/** Les étapes exigées d'une section : tout ce qu'il faut finir avant son boss. */
export const sectionRequired = (level: number, ch: number) => PARCOURS.filter((n) => n.level === level && n.ch === ch && !n.optional);
/** Un boss franchi : battu, et sa section atteinte par le fil (ou son niveau certifié). */
export const bossPassed = (p: Progress, level: number, ch: number) =>
  !!p.certificates[`niveau${level}`] || (beaten(p, level, ch) && passed(p, BY_ID.get(CL(level, ch))!));

/** Tout ce qu'une étape attend directement : ses étapes d'avant, et ses boss. */
function before(n: PathNode): PathNode[] {
  return [...n.after.map((id) => BY_ID.get(id)!), ...(isBossNode(n) ? [] : bossesBefore(n).map((ch) => bossNode(n.level, ch)))];
}
const stepPassed = (p: Progress, n: PathNode) => (isBossNode(n) ? bossPassed(p, n.level, n.ch!) : passed(p, n));

/**
 * Le premier prérequis qui manque, ou null si l'étape est ouverte.
 * Aucune exception : une étape déjà réussie hors de l'ordre reste fermée tant que le fil ne l'a pas atteinte.
 */
export function blocker(p: Progress, n: PathNode): PathNode | null {
  if (p.sandbox || stepPassed(p, n)) return null;
  return before(n).find((m) => !stepPassed(p, m)) ?? null;
}

export const isOpen = (p: Progress, n: PathNode) => blocker(p, n) === null;
const onPath = isOpen;

/** Ce qui manque pour ouvrir une étape, en clair. */
export function lockReason(p: Progress, n: PathNode): string {
  if (!blocker(p, n)) return "";
  const left = before(n).filter((m) => !stepPassed(p, m));
  const boss = left.filter(isBossNode);
  // L'épreuve finale : ses dix boss installent les dix modules.
  if (finaleOf(n) && boss.length) return boss.length > 1 ? `Bats les ${boss.length} boss qui restent : chacun installe un module` : `Bats le boss de la section ${boss[0].ref} : il installe le dernier module`;
  const first = left[0];
  const more = left.length - 1;
  return `Après ${isBossNode(first) ? `le boss de la section ${first.ref}` : `« ${first.title} »`}${more > 0 ? ` et ${more} autre${more > 1 ? "s" : ""}` : ""}`;
}

/** Le boss d'une section s'ouvre quand toutes ses étapes exigées sont franchies ; battu, il reste rejouable. */
export function bossGate(p: Progress, level: number, ch: number): { open: boolean; done: number; total: number } {
  const req = sectionRequired(level, ch);
  const done = req.filter((n) => passed(p, n)).length;
  return { open: !!p.sandbox || done === req.length || bossPassed(p, level, ch), done, total: req.length };
}

/** La place d'une étape sur le fil rouge : ce qui reste à finir avant elle, et où elle se trouve dans sa section. */
export interface Place {
  node: PathNode;
  open: boolean;
  /** Ce qu'elle attend directement et qui n'est pas fini, dans l'ordre du fil. */
  avant: { node: PathNode; open: boolean }[];
  /** Toutes les étapes qui restent à finir avant elle, en remontant le fil (boss compris). */
  reste: number;
  /** Parmi elles, celles qu'on peut faire tout de suite : par où commencer, dans l'ordre du fil. */
  maintenant: PathNode[];
  /** Les étapes de sa section, dans l'ordre, boss en dernier ; `ici` marque l'étape visée. */
  section: { node: PathNode; status: NodeStatus; ici: boolean }[];
  /** Les sections du niveau : faites, en cours ou à venir, et celle de l'étape. */
  sections: { ch: number; status: NodeStatus; ici: boolean }[];
}

const statusOf = (p: Progress, n: PathNode): NodeStatus => (stepPassed(p, n) ? "done" : isOpen(p, n) ? "current" : "locked");

export function placeOf(p: Progress, n: PathNode): Place {
  const avant = before(n).filter((m) => !stepPassed(p, m)).map((node) => ({ node, open: isOpen(p, node) }));
  // On remonte le fil : tout ce qui n'est pas franchi avant l'étape.
  const seen = new Map<string, PathNode>();
  const walk = (m: PathNode) => {
    for (const b of before(m)) {
      if (seen.has(b.id) || stepPassed(p, b)) continue;
      seen.set(b.id, b);
      walk(b);
    }
  };
  walk(n);
  const rang = (m: PathNode) => (isBossNode(m) ? PARCOURS.findLastIndex((x) => x.level === m.level && x.ch === m.ch) + 0.5 : PARCOURS.indexOf(m));
  const maintenant = [...seen.values()].filter((m) => isOpen(p, m)).sort((a, b) => rang(a) - rang(b));
  const ch = n.ch;
  const steps = ch ? [...PARCOURS.filter((x) => x.level === n.level && x.ch === ch), bossNode(n.level, ch)] : [];
  const nb = SECTIONS_OF[n.level]?.length ?? 0;
  return {
    node: n, open: isOpen(p, n), avant, reste: seen.size, maintenant,
    section: steps.map((node) => ({ node, status: statusOf(p, node), ici: node.id === n.id })),
    sections: Array.from({ length: nb }, (_, i) => ({ ch: i + 1, status: bossPassed(p, n.level, i + 1) ? "done" as const : isOpen(p, BY_ID.get(CL(n.level, i + 1))!) ? "current" as const : "locked" as const, ici: ch === i + 1 })),
  };
}

/** Le boss qui attend : le premier, dans l'ordre du fil, dont la section est finie et qui n'est pas battu. */
export function pendingBoss(p: Progress): PathNode | null {
  for (const level of Object.keys(SECTIONS_OF).map(Number)) {
    if (p.certificates[`niveau${level}`]) continue;
    for (const sec of SECTIONS_OF[level]) {
      if (bossPassed(p, level, sec.ch)) continue;
      return sectionRequired(level, sec.ch).every((n) => passed(p, n)) ? bossNode(level, sec.ch) : null;
    }
  }
  return null;
}

/**
 * L'étape conseillée : la première étape exigée ouverte dans l'ordre du fil, sinon le boss qui attend,
 * et seulement ensuite un sommet facultatif. Null quand tout est fait.
 */
export function nextNode(p: Progress): PathNode | null {
  const open = (n: PathNode) => !passed(p, n) && onPath(p, n);
  return PARCOURS.find((n) => !n.optional && open(n)) ?? pendingBoss(p) ?? PARCOURS.find(open) ?? null;
}

/** La position de l'étape conseillée dans le fil (un boss compte à la place de la dernière étape de sa section). */
export function currentIndex(p: Progress): number {
  const n = nextNode(p);
  if (!n) return PARCOURS.length;
  if (!isBossNode(n)) return PARCOURS.indexOf(n);
  return PARCOURS.findLastIndex((x) => x.level === n.level && x.ch === n.ch && !x.optional);
}

export function pathState(p: Progress): { node: PathNode; status: NodeStatus; ratio: number }[] {
  return PARCOURS.map((node) => {
    const status: NodeStatus = passed(p, node) ? "done" : onPath(p, node) ? "current" : "locked";
    return { node, status, ratio: nodeRatio(p, node) };
  });
}

/** Les étapes ouvertes et pas encore validées : les défis disponibles maintenant. */
export const openNodes = (p: Progress) => PARCOURS.filter((n) => !passed(p, n) && onPath(p, n));

/** Les étapes qu'une étape validée vient d'ouvrir. */
export function unlockedBy(p: Progress, id: string): PathNode[] {
  const out = PARCOURS.filter((n) => n.after.includes(id) && !passed(p, n) && onPath(p, n));
  // La dernière étape exigée d'une section ouvre son boss.
  const boss = pendingBoss(p);
  return boss?.after.includes(id) ? [...out, boss] : out;
}

export const doneCount = (p: Progress) => PARCOURS.filter((n) => passed(p, n)).length;

/** L'étape du fil d'un contenu (cours « niveau.section », mission, défi ou montage). */
export const nodeOf = (kind: Exclude<NodeKind, "certif">, ref: string) => PARCOURS.find((x) => x.kind === kind && x.ref === ref);

/** Un contenu bonus, hors du fil : il se place juste après l'étape qui l'ouvre. */
export function horsFil(kind: Exclude<NodeKind, "certif">, ref: string, title: string, level: number, after: PathNode): PathNode {
  return { id: `${kind}-${ref}`, level, kind, ref, title, goal: "", href: "", after: [after.id], branch: after.branch, optional: true, ch: after.ch };
}

/** Pour un contenu donné : est-il accessible, et sinon, quelle étape le débloque ? */
export function access(p: Progress, kind: Exclude<NodeKind, "certif">, ref: string): { open: true } | { open: false; after: PathNode; reason: string } {
  if (p.sandbox) return { open: true };
  const bonus = BONUS[`${kind}:${ref}`];
  if (bonus) {
    const b = BY_ID.get(bonus)!;
    return passed(p, b) ? { open: true } : { open: false, after: b, reason: `Après « ${b.title} »` };
  }
  const n = nodeOf(kind, ref);
  const b = n && blocker(p, n);
  if (!n || !b) return { open: true };
  return { open: false, after: b, reason: lockReason(p, n) };
}

/** Le chapitre d'une fiche ou d'un quiz est ouvert si son étape est atteinte. */
export const chapterOpen = (p: Progress, level: number, ch: number) => access(p, "cours", coursRef(level, ch)).open;

/** Le niveau de l'étape en cours (le dernier niveau quand tout est fait). */
export function currentLevel(p: Progress): number {
  return PARCOURS[currentIndex(p)]?.level ?? LAST_LEVEL;
}

/** Un chapitre du chemin : ses étapes, rangées en lignes (une ligne = des étapes ouvertes ensemble). */
export interface PathSection { level: number; chapter: number; title: string; rows: PathNode[][] }

const TIER: Record<Difficulte, number> = { facile: 1, moyen: 2, difficile: 3 };

/** Le chapitre d'une étape : le plus avancé des chapitres dont elle dépend. */
function chapterOf(n: PathNode, memo = new Map<string, number>()): number {
  if (memo.has(n.id)) return memo.get(n.id)!;
  let ch = 0;
  if (n.kind === "cours") ch = parseCoursRef(n.ref)[1];
  else for (const id of n.after) { const m = BY_ID.get(id)!; if (m.level === n.level) ch = Math.max(ch, chapterOf(m, memo)); }
  memo.set(n.id, ch || 1);
  return ch || 1;
}

/** Le chemin d'un niveau, chapitre par chapitre, comme une route qui serpente. */
const SECTIONS_CACHE = new Map<number, PathSection[]>();
export function pathSections(level: number): PathSection[] {
  const hit = SECTIONS_CACHE.get(level);
  if (hit) return hit;
  const out = buildSections(level);
  SECTIONS_CACHE.set(level, out);
  return out;
}

function buildSections(level: number): PathSection[] {
  const memo = new Map<string, number>();
  // L'assemblage de la radio est l'épreuve de certification : il est montré avec elle, au bout du chemin.
  const nodes = levelNodes(level).filter((n) => n.kind !== "certif" && !finaleOf(n));
  const byCh = new Map<number, PathNode[]>();
  for (const n of nodes) {
    const ch = chapterOf(n, memo);
    byCh.set(ch, [...(byCh.get(ch) ?? []), n]);
  }
  const titles = COURS[level].chapitres;
  return [...byCh.entries()].sort(([a], [b]) => a - b).map(([chapter, list]) => {
    const depth = new Map<string, number>();
    const d = (n: PathNode): number => {
      if (depth.has(n.id)) return depth.get(n.id)!;
      let x = n.kind === "cours" ? 0 : n.difficulty ? TIER[n.difficulty] : n.kind === "defi" && n.after.some((id) => !id.startsWith("cours") && !id.startsWith("n2-cours")) ? 2 : 1;
      for (const id of n.after) { const m = list.find((y) => y.id === id); if (m) x = Math.max(x, d(m) + 1); }
      depth.set(n.id, x);
      return x;
    };
    const rows: PathNode[][] = [];
    for (const n of list) (rows[d(n)] ??= []).push(n);
    // Pas plus de trois hexagones côte à côte : les lignes trop longues se replient.
    const folded = rows.filter(Boolean).flatMap((r) => Array.from({ length: Math.ceil(r.length / 3) }, (_, i) => r.slice(i * 3, i * 3 + 3)));
    return { level, chapter, title: titles[chapter - 1] ?? `Chapitre ${chapter}`, rows: folded };
  });
}
