/**
 * Les récompenses : étoiles des défis et des boss, badges gagnés d'après tout le contenu du niveau 1,
 * et statistiques du profil. Tout se calcule à partir de la progression enregistrée.
 */
import { ITEM } from "@/content/boutique";
import { COMPOSANTS } from "@/content/composants";
import { joursRevision, serieRevision } from "./revision";
import { LECONS_1 } from "@/content/lecons/niveau-1";
import { CONCEPTIONS } from "@/engine/conceptions";
import { MONTAGES } from "@/content/niveau-1/montages";
import { DEFIS, SERIE_LENGTH, type DefiDef } from "@/engine/defi";
import { CHALLENGES, phaseStars } from "@/content/challenges";
import { COURS } from "@/content/cours";
import { BADGES, quizPassed, streak, type Badge, type Progress } from "./progress";
import { defiRecord, levelNodes, nodeDone, pathSections } from "./parcours";
import { bossOf, bossRecord } from "./boss";

const lvl = (x: { level?: number }) => x.level ?? 1;

// ——— Étoiles des défis ———

/** Seuils d'étoiles d'un défi : chronométré (bonnes réponses en 60 s) ou série de 10 questions. */
export const defiThresholds = (d: Pick<DefiDef, "mode">): [number, number, number] => (d.mode === "chrono" ? [6, 8, 10] : [7, 9, SERIE_LENGTH]);

export function starsForScore(d: Pick<DefiDef, "mode">, score: number): number {
  const [a, b, c] = defiThresholds(d);
  return score >= c ? 3 : score >= b ? 2 : score >= a ? 1 : 0;
}

export function defiStars(p: Progress, id: string): number {
  const d = DEFIS.find((x) => x.id === id);
  return d ? starsForScore(d, defiRecord(p, id)) : 0;
}

/** XP de chaque étoile de défi gagnée pour la première fois. */
export const DEFI_STAR_XP = 20;

// ——— Étoiles des boss : une par vie gardée ———

export const bossStars = (p: Progress, level: number, ch: number) => bossRecord(p, level, ch)?.lives ?? 0;

/** Étoiles d'une famille d'épreuves d'un niveau, pour le menu latéral. */
export function starsOfLevel(p: Progress, level: number, kind: "defi" | "boss"): { stars: number; total: number } {
  if (kind === "defi") {
    const ids = levelNodes(level).filter((n) => n.kind === "defi").map((n) => n.ref);
    return { stars: ids.reduce((s, id) => s + defiStars(p, id), 0), total: ids.length * 3 };
  }
  const chs = pathSections(level).map((s) => s.chapter).filter((ch) => bossOf(level, ch));
  return { stars: chs.reduce((s, ch) => s + bossStars(p, level, ch), 0), total: chs.length * 3 };
}

export function challengeStars(p: Progress, level?: number): { stars: number; total: number; done: number; count: number } {
  const cs = CHALLENGES.filter((c) => level === undefined || c.level === level);
  let stars = 0, done = 0;
  for (const c of cs) {
    const st = phaseStars(c, p);
    stars += st.schema + st.etabli;
    if (st.schema >= 1 && st.etabli >= 1) done++;
  }
  return { stars, total: cs.length * 6, done, count: cs.length };
}

// ——— Badges ———

export type BadgeCat = "cours" | "schema" | "etabli" | "defi" | "boss" | "radio" | "challenge" | "regularite" | "xp" | "carnet" | "collection" | "versus" | "divers";
export const BADGE_CATS: Record<BadgeCat, string> = {
  radio: "Fil rouge · la radio AM", cours: "Cours", schema: "Missions de schéma", etabli: "Établi 3D", defi: "Défis", boss: "Boss",
  challenge: "Challenges", regularite: "Régularité", xp: "Expérience", carnet: "Carnet d'erreurs", collection: "Collection de composants", versus: "Versus et boutique", divers: "Coulisses de l'atelier",
};

export interface AutoBadge extends Badge {
  cat: BadgeCat;
  /** Avancement : fait, sur combien. */
  prog: (p: Progress) => [number, number];
}

const L1 = {
  lecons: LECONS_1,
  missions: CONCEPTIONS.filter((m) => lvl(m) === 1),
  montages: MONTAGES.filter((m) => lvl(m) === 1 && m.xpPerStar > 0),
  defis: DEFIS.filter((d) => lvl(d) === 1),
};

const count = <T,>(xs: T[], ok: (x: T, i: number) => boolean) => xs.filter(ok).length;
const leconsDone = (p: Progress, min = 1) => count(L1.lecons, (l) => (p.lecons?.[l.ref] ?? 0) >= min);
const missionsAt = (p: Progress, min: number) => count(L1.missions, (m) => (p.missions[m.id] ?? 0) >= min);
const montagesAt = (p: Progress, min: number) => count(L1.montages, (m) => (p.montages[m.id] ?? 0) >= min);
const defisAt = (p: Progress, min: number) => count(L1.defis, (d) => defiStars(p, d.id) >= min);
const bossesL1 = (p: Progress, min = 1) => count(SECTION_TITLES, (_, i) => bossStars(p, 1, i + 1) >= min);
const bestStreak = (days: string[]) => {
  let best = 0, cur = 0, prev = 0;
  for (const d of [...days].sort()) {
    const t = Date.parse(`${d}T12:00:00`);
    cur = prev && Math.round((t - prev) / 86400000) === 1 ? cur + 1 : 1;
    prev = t;
    best = Math.max(best, cur);
  }
  return best;
};

/** Les dix sections du niveau 1 et le badge qui les ferme : toutes les épreuves exigées et le boss. */
const SECTION_TITLES: [string, string][] = [
  ["Bienvenue au club", "1.1 bouclée : le schéma faux du club corrigé, le Contrôleur battu"],
  ["Maître d'Ohm", "1.2 bouclée : tension, courant, résistance et ponts diviseurs"],
  ["Œil d'oscilloscope", "1.3 bouclée : signaux, décibels et atténuateurs"],
  ["Charge et décharge", "1.4 bouclée : condensateurs et constantes de temps"],
  ["Dompteur de bobines", "1.5 bouclée : inductances, relais et transformateurs"],
  ["Redresseur", "1.6 bouclée : diodes, zener, ponts de Graetz"],
  ["Filtre vivant", "1.7 bouclée : impédance, passe-bas, passe-haut, réjecteur"],
  ["Sur la bonne fréquence", "1.8 bouclée : accord LC et détection AM"],
  ["Collectionneur de composants", "1.9 bouclée : LED, potentiomètres, CTN, LDR, buzzers"],
  ["Déchiffreur de marquages", "1.10 bouclée : codes couleur, fusibles et dépannage"],
];

function sectionProg(p: Progress, ch: number): [number, number] {
  const sec = pathSections(1).find((s) => s.chapter === ch);
  const req = (sec?.rows.flat() ?? []).filter((n) => !n.optional);
  return [count(req, (n) => nodeDone(p, n)) + (bossRecord(p, 1, ch) ? 1 : 0), req.length + 1];
}

const n = (x: number, k: number): [number, number] => [Math.min(x, k), k];

export const AUTO_BADGES: AutoBadge[] = [
  // Fil rouge : la radio, module par module.
  { id: "radio-1", cat: "radio", name: "Premier module", description: "Battre un boss du niveau 1 : il installe un module de la radio", prog: (p) => n(bossesL1(p), 1) },
  { id: "radio-5", cat: "radio", name: "Radio à moitié montée", description: "Installer 5 modules de la radio (5 boss du niveau 1)", prog: (p) => n(bossesL1(p), 5) },
  { id: "radio-10", cat: "radio", name: "Tous les modules", description: "Installer les 10 modules de la radio", prog: (p) => n(bossesL1(p), 10) },
  { id: "radio-am", cat: "radio", name: "Radio AM", description: "Assembler ta radio : certification du niveau 1", prog: (p) => n(p.certificates.niveau1 ? 1 : 0, 1) },
  ...SECTION_TITLES.map(([name, description], i): AutoBadge => ({ id: `section-1-${i + 1}`, cat: "radio", name, description, prog: (p) => sectionProg(p, i + 1) })),
  // Cours.
  { id: "lecon-1", cat: "cours", name: "Première leçon", description: "Terminer une leçon interactive", prog: (p) => n(leconsDone(p), 1) },
  { id: "lecon-10", cat: "cours", name: "Élève appliqué", description: "Terminer 10 leçons du niveau 1", prog: (p) => n(leconsDone(p), 10) },
  { id: "lecon-25", cat: "cours", name: "Rat de bibliothèque", description: "Terminer 25 leçons du niveau 1", prog: (p) => n(leconsDone(p), 25) },
  { id: "lecon-all", cat: "cours", name: "Tout le chapitre 1", description: `Terminer les ${L1.lecons.length} leçons du niveau 1`, prog: (p) => n(leconsDone(p), L1.lecons.length) },
  { id: "lecon-3e-10", cat: "cours", name: "Premier de la classe", description: "10 leçons à 3 étoiles", prog: (p) => n(leconsDone(p, 3), 10) },
  { id: "lecon-3e-all", cat: "cours", name: "Major de promo", description: "Toutes les leçons du niveau 1 à 3 étoiles", prog: (p) => n(leconsDone(p, 3), L1.lecons.length) },
  { id: "quiz-1", cat: "cours", name: "Premier sans-faute", description: "Réussir un quiz de chapitre sans faute", prog: (p) => n(count(COURS[1].chapitres, (_, i) => quizPassed(p, 1, i + 1)), 1) },
  // Schémas.
  { id: "schema-1", cat: "schema", name: "Premier schéma", description: "Réussir une première mission de schéma", prog: (p) => n(missionsAt(p, 1), 1) },
  { id: "schema-10", cat: "schema", name: "Dessinateur", description: "10 missions du niveau 1 à 2 étoiles ou plus", prog: (p) => n(missionsAt(p, 2), 10) },
  { id: "schema-25", cat: "schema", name: "Bureau d'études", description: "25 missions du niveau 1 à 2 étoiles ou plus", prog: (p) => n(missionsAt(p, 2), 25) },
  { id: "schema-all", cat: "schema", name: "Toutes les planches", description: `Les ${L1.missions.length} missions du niveau 1 à 2 étoiles ou plus`, prog: (p) => n(missionsAt(p, 2), L1.missions.length) },
  { id: "schema-3e-10", cat: "schema", name: "Perfectionniste", description: "10 missions réussies du premier coup (3 étoiles)", prog: (p) => n(missionsAt(p, 3), 10) },
  { id: "schema-dur", cat: "schema", name: "Sommets du schéma", description: "5 missions difficiles du niveau 1 réussies", prog: (p) => n(count(L1.missions, (m) => m.difficulty === "difficile" && (p.missions[m.id] ?? 0) >= 2), 5) },
  // Établi.
  { id: "etabli-10", cat: "etabli", name: "Câbleur", description: "10 montages 3D du niveau 1 validés", prog: (p) => n(montagesAt(p, 1), 10) },
  { id: "etabli-25", cat: "etabli", name: "Atelier rodé", description: "25 montages 3D du niveau 1 validés", prog: (p) => n(montagesAt(p, 1), 25) },
  { id: "etabli-all", cat: "etabli", name: "Tout l'établi", description: `Les ${L1.montages.length} montages 3D du niveau 1`, prog: (p) => n(montagesAt(p, 1), L1.montages.length) },
  { id: "etabli-3e-10", cat: "etabli", name: "Mains d'or", description: "10 montages sans incident (3 étoiles)", prog: (p) => n(montagesAt(p, 3), 10) },
  // Défis.
  { id: "defi-1", cat: "defi", name: "Premier défi", description: "Gagner une étoile à un défi", prog: (p) => n(defisAt(p, 1), 1) },
  { id: "defi-10", cat: "defi", name: "Calculateur", description: "10 défis du niveau 1 réussis", prog: (p) => n(defisAt(p, 1), 10) },
  { id: "defi-all", cat: "defi", name: "Tous les défis", description: `Les ${L1.defis.length} défis du niveau 1 réussis`, prog: (p) => n(defisAt(p, 1), L1.defis.length) },
  { id: "defi-3e-1", cat: "defi", name: "Sans une erreur", description: "3 étoiles à un défi", prog: (p) => n(defisAt(p, 3), 1) },
  { id: "defi-3e-10", cat: "defi", name: "Génie du calcul", description: "3 étoiles à 10 défis", prog: (p) => n(defisAt(p, 3), 10) },
  { id: "defi-100", cat: "defi", name: "Cent bonnes réponses", description: "100 bonnes réponses aux défis", prog: (p) => n(p.stats.defiCorrect, 100) },
  { id: "defi-1000", cat: "defi", name: "Mille bonnes réponses", description: "1 000 bonnes réponses aux défis", prog: (p) => n(p.stats.defiCorrect, 1000) },
  { id: "defi-runs-50", cat: "defi", name: "Marathonien", description: "Jouer 50 défis", prog: (p) => n(p.stats.defiRuns, 50) },
  // Boss.
  { id: "boss-5", cat: "boss", name: "Chasseur de boss", description: "Battre 5 boss", prog: (p) => n(Object.keys(p.bosses ?? {}).length, 5) },
  { id: "boss-3e-5", cat: "boss", name: "Sans une égratignure", description: "5 boss battus avec leurs 3 vies", prog: (p) => n(Object.values(p.bosses ?? {}).filter((b) => b.lives >= 3).length, 5) },
  { id: "boss-30e", cat: "boss", name: "Légende du niveau 1", description: "Les 30 étoiles des boss du niveau 1", prog: (p) => n(starsOfLevel(p, 1, "boss").stars, 30) },
  { id: "boss-rapide", cat: "boss", name: "Expéditif", description: "Battre un boss en moins de 3 minutes", prog: (p) => n(Object.values(p.bosses ?? {}).some((b) => b.best > 0 && b.best < 180) ? 1 : 0, 1) },
  // Challenges.
  { id: "challenge-1", cat: "challenge", name: "Premier chantier", description: "Finir un challenge : schéma puis câblage", prog: (p) => n(challengeStars(p).done, 1) },
  { id: "challenge-l1", cat: "challenge", name: "Ingénieur de terrain", description: "Finir les 4 challenges du niveau 1", prog: (p) => n(challengeStars(p, 1).done, challengeStars(p, 1).count) },
  { id: "challenge-3e", cat: "challenge", name: "Cahier des charges tenu", description: "Un challenge à 3 étoiles en schéma et en câblage", prog: (p) => n(CHALLENGES.some((c) => { const s = phaseStars(c, p); return s.schema >= 3 && s.etabli >= 3; }) ? 1 : 0, 1) },
  // Régularité.
  { id: "serie-7", cat: "regularite", name: "Une semaine au banc", description: "S'entraîner 7 jours d'affilée", prog: (p) => n(bestStreak(p.activeDays), 7) },
  { id: "jours-14", cat: "regularite", name: "Habitué", description: "14 jours d'entraînement", prog: (p) => n(p.activeDays.length, 14) },
  { id: "jours-30", cat: "regularite", name: "Un mois d'atelier", description: "30 jours d'entraînement", prog: (p) => n(p.activeDays.length, 30) },
  // XP.
  { id: "xp-1000", cat: "xp", name: "Mille volts", description: "Gagner 1 000 XP", prog: (p) => n(p.xp, 1000) },
  { id: "xp-5000", cat: "xp", name: "Cinq mille volts", description: "Gagner 5 000 XP", prog: (p) => n(p.xp, 5000) },
  { id: "xp-15000", cat: "xp", name: "Haute tension", description: "Gagner 15 000 XP", prog: (p) => n(p.xp, 15000) },
  { id: "xp-30000", cat: "xp", name: "Très haute tension", description: "Gagner 30 000 XP", prog: (p) => n(p.xp, 30000) },
  // Coulisses.
  { id: "tetu", cat: "divers", name: "Têtu", description: "50 mises sous tension de schéma", prog: (p) => n(p.stats.missionAttempts, 50) },
  { id: "pyromane", cat: "divers", name: "Pyromane repenti", description: "Griller 10 LED (on apprend en grillant)", prog: (p) => n(p.stats.ledsBurnt, 10) },
  // Carnet d'erreurs : une erreur corrigée est une notion acquise.
  { id: "carnet-1", cat: "carnet", name: "On apprend de ses erreurs", description: "Corriger une erreur du carnet", prog: (p) => n(fixed(p), 1) },
  { id: "carnet-10", cat: "carnet", name: "Correcteur", description: "Corriger 10 erreurs du carnet", prog: (p) => n(fixed(p), 10) },
  { id: "carnet-30", cat: "carnet", name: "Plus jamais ça", description: "Corriger 30 erreurs du carnet", prog: (p) => n(fixed(p), 30) },
  { id: "carnet-tetu", cat: "carnet", name: "Revanche", description: "Corriger une erreur faite au moins 3 fois", prog: (p) => n(Object.values(p.erreurs ?? {}).some((e) => e.ok && e.n >= 3) ? 1 : 0, 1) },
  // Révision du jour.
  { id: "revision-1", cat: "carnet", name: "Première révision", description: "Finir une révision du jour", prog: (p) => n(joursRevision(p), 1) },
  { id: "revision-serie-3", cat: "carnet", name: "Trois jours de suite", description: "Réviser 3 jours d'affilée", prog: (p) => n(serieRevision(p), 3) },
  { id: "revision-serie-7", cat: "carnet", name: "Une semaine sans trou", description: "Réviser 7 jours d'affilée", prog: (p) => n(serieRevision(p), 7) },
  { id: "revision-30", cat: "carnet", name: "Mémoire d'éléphant", description: "Réviser 30 jours au total", prog: (p) => n(joursRevision(p), 30) },
  { id: "revision-parfaite", cat: "carnet", name: "Rien n'a fui", description: "Une révision du jour sans faute", prog: (p) => n(Object.values(p.revision?.jours ?? {}).some((j) => j.n > 0 && j.ok === j.n) ? 1 : 0, 1) },
  // Versus.
  { id: "vs-1", cat: "versus", name: "Premier duel", description: "Gagner un match de versus", prog: (p) => n(p.versus?.gagnes ?? 0, 1) },
  { id: "vs-10", cat: "versus", name: "Duelliste", description: "Gagner 10 matchs de versus", prog: (p) => n(p.versus?.gagnes ?? 0, 10) },
  // Le rang classé (v4.39) ; les ids des anciens badges contre Marc et contre les trois bots sont gardés.
  { id: "vs-expert", cat: "versus", name: "Médaille d'or", description: "Atteindre le palier Or en versus", prog: (p) => n(p.versus?.rang?.best ?? 0, 900) },
  { id: "vs-tous", cat: "versus", name: "Diamant brut", description: "Atteindre le palier Diamant en versus", prog: (p) => n(p.versus?.rang?.best ?? 0, 1500) },
  { id: "vs-argent", cat: "versus", name: "Sorti du cuivre", description: "Atteindre le palier Argent en versus", prog: (p) => n(p.versus?.rang?.best ?? 0, 600) },
  { id: "vs-legende", cat: "versus", name: "Légende de l'atelier", description: "Atteindre le rang Légende en versus", prog: (p) => n(p.versus?.rang?.best ?? 0, 1800) },
  { id: "vs-serie", cat: "versus", name: "Sur une lancée", description: "Gagner 5 matchs de versus d'affilée", prog: (p) => n(p.versus?.rang?.serie ?? 0, 5) },
  { id: "cr-1000", cat: "versus", name: "Bourse pleine", description: "Avoir 1 000 crédits en poche", prog: (p) => n(p.credits?.solde ?? 0, 1000) },
  { id: "bq-1", cat: "versus", name: "Premier achat", description: "Acheter un article en boutique", prog: (p) => n(p.avatar?.owned.length ?? 0, 1) },
  { id: "bq-look", cat: "versus", name: "Tenue complète", description: "Porter une coupe, un vêtement, un couvre-chef et des lunettes achetés", prog: (p) => n(["coupe", "haut", "tete", "yeux"].filter((s) => { const id = (p.avatar?.look as Record<string, string> | undefined)?.[s]; return !!id && !!p.avatar?.owned.includes(id); }).length, 4) },
  { id: "bq-poste", cat: "versus", name: "Mon atelier", description: "Changer la plaque, le tapis et la table de ton poste", prog: (p) => n(["plaque", "tapis", "table"].filter((s) => { const id = (p.avatar?.setup as Record<string, string> | undefined)?.[s]; return !!id && !!p.avatar?.owned.includes(id); }).length, 3) },
  { id: "bq-legende", cat: "versus", name: "Légendaire", description: "Acheter un article légendaire", prog: (p) => n((p.avatar?.owned ?? []).filter((id) => ITEM[id]?.rarete === "legendaire").length, 1) },
  // Collection.
  { id: "collec-1", cat: "collection", name: "Première carte", description: "Découvrir un composant", prog: (p) => n(cards(p), 1) },
  { id: "collec-8", cat: "collection", name: "Tiroir bien rempli", description: "Découvrir 8 composants", prog: (p) => n(cards(p), 8) },
  { id: "collec-16", cat: "collection", name: "Collectionneur", description: "Découvrir 16 composants", prog: (p) => n(cards(p), 16) },
  { id: "collec-all", cat: "collection", name: "Collection complète", description: "Découvrir tous les composants du niveau 1", prog: (p) => n(cards(p), COMPOSANTS.length) },
  { id: "collec-epique", cat: "collection", name: "Pièces rares", description: "Découvrir toutes les cartes épiques", prog: (p) => n(COMPOSANTS.filter((c) => c.rarete === "epique" && p.composants?.[c.id]).length, COMPOSANTS.filter((c) => c.rarete === "epique").length) },
];

function fixed(p: Progress) { return Object.values(p.erreurs ?? {}).filter((e) => e.ok).length; }
function cards(p: Progress) { return COMPOSANTS.filter((c) => p.composants?.[c.id]).length; }

/** Catégorie des badges historiques, gagnés sur le moment. */
const EVENT_CAT: Record<string, BadgeCat> = {
  lumiere: "etabli", grille: "divers", fiches: "cours", quiz: "cours", parfait: "schema", mainsure: "schema", eclair: "defi", etabli: "etabli",
  mesureur: "etabli", assidu: "regularite", certifie: "radio", consigne: "etabli", vat: "etabli", dimension: "schema", depanneur: "etabli",
  boss: "boss", intouchable: "boss", "boss-niveau": "boss",
};

export interface ShownBadge extends Badge { cat: BadgeCat; prog?: [number, number] }

/** Tous les badges, rangés par catégorie. */
export function allBadges(p: Progress): ShownBadge[] {
  return [
    ...BADGES.map((b) => ({ ...b, cat: EVENT_CAT[b.id] ?? "divers" })),
    ...AUTO_BADGES.map((b) => ({ id: b.id, name: b.name, description: b.description, cat: b.cat, prog: b.prog(p) })),
  ];
}

/** Les badges calculés que la progression mérite et n'a pas encore. */
export const newAutoBadges = (p: Progress) => AUTO_BADGES.filter((b) => !p.badges.includes(b.id) && (([a, k]) => a >= k)(b.prog(p))).map((b) => b.id);

export const badgeName = (id: string) => BADGES.find((b) => b.id === id)?.name ?? AUTO_BADGES.find((b) => b.id === id)?.name;

// ——— Statistiques du niveau 1 ———

export interface StatGroup { title: string; rows: { label: string; value: string; ratio?: number }[] }

const frac = (a: number, b: number) => `${a}/${b}`;
const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

export function statsOf(p: Progress): StatGroup[] {
  const lec = L1.lecons.map((l) => p.lecons?.[l.ref] ?? 0).filter((x) => x > 0);
  const ms = L1.missions.map((m) => p.missions[m.id] ?? 0);
  const mo = L1.montages.map((m) => p.montages[m.id] ?? 0);
  const triesDone = L1.missions.filter((m) => (p.missions[m.id] ?? 0) >= 1).map((m) => p.tries[m.id] ?? 1);
  const dStars = starsOfLevel(p, 1, "defi"), bStars = starsOfLevel(p, 1, "boss"), ch = challengeStars(p, 1);
  const bosses = Object.values(p.bosses ?? {});
  const bestBoss = bosses.length ? Math.min(...bosses.map((b) => b.best)) : 0;
  const quiz = count(COURS[1].chapitres, (_, i) => quizPassed(p, 1, i + 1));
  return [
    { title: "Cours", rows: [
      { label: "Leçons terminées", value: frac(lec.length, L1.lecons.length), ratio: lec.length / L1.lecons.length },
      { label: "Étoiles moyennes par leçon", value: lec.length ? avg(lec).toFixed(1).replace(".", ",") : "–" },
      { label: "Leçons à 3 étoiles", value: String(count(lec, (x) => x >= 3)) },
      { label: "Quiz de chapitre sans faute", value: frac(quiz, COURS[1].chapitres.length), ratio: quiz / COURS[1].chapitres.length },
    ] },
    { title: "Missions de schéma", rows: [
      { label: "Réussies (2 étoiles ou plus)", value: frac(count(ms, (x) => x >= 2), ms.length), ratio: count(ms, (x) => x >= 2) / ms.length },
      { label: "Du premier coup (3 étoiles)", value: String(count(ms, (x) => x >= 3)) },
      { label: "Étoiles", value: frac(ms.reduce((s, x) => s + x, 0), ms.length * 3), ratio: ms.reduce((s, x) => s + x, 0) / (ms.length * 3) },
      { label: "Essais par mission réussie", value: triesDone.length ? avg(triesDone).toFixed(1).replace(".", ",") : "–" },
      { label: "Mises sous tension", value: String(p.stats.missionAttempts) },
    ] },
    { title: "Établi 3D", rows: [
      { label: "Montages validés", value: frac(count(mo, (x) => x >= 1), mo.length), ratio: count(mo, (x) => x >= 1) / mo.length },
      { label: "Sans incident (3 étoiles)", value: String(count(mo, (x) => x >= 3)) },
      { label: "Étoiles", value: frac(mo.reduce((s, x) => s + x, 0), mo.length * 3), ratio: mo.reduce((s, x) => s + x, 0) / (mo.length * 3) },
      { label: "LED grillées", value: String(p.stats.ledsBurnt) },
    ] },
    { title: "Défis", rows: [
      { label: "Étoiles", value: frac(dStars.stars, dStars.total), ratio: dStars.stars / dStars.total },
      { label: "Défis joués", value: String(p.stats.defiRuns) },
      { label: "Bonnes réponses", value: String(p.stats.defiCorrect) },
      { label: "Moyenne par défi", value: p.stats.defiRuns ? (p.stats.defiCorrect / p.stats.defiRuns).toFixed(1).replace(".", ",") : "–" },
    ] },
    { title: "Boss", rows: [
      { label: "Boss battus", value: frac(bossesL1(p), 10), ratio: bossesL1(p) / 10 },
      { label: "Étoiles (vies gardées)", value: frac(bStars.stars, bStars.total), ratio: bStars.stars / bStars.total },
      { label: "Victoires sans perdre de vie", value: String(bosses.filter((b) => b.lives >= 3).length) },
      { label: "Combat le plus rapide", value: bestBoss ? `${Math.floor(bestBoss / 60)} min ${String(bestBoss % 60).padStart(2, "0")} s` : "–" },
    ] },
    { title: "Challenges et régularité", rows: [
      { label: "Challenges finis", value: frac(ch.done, ch.count), ratio: ch.count ? ch.done / ch.count : 0 },
      { label: "Étoiles de challenge", value: frac(ch.stars, ch.total), ratio: ch.total ? ch.stars / ch.total : 0 },
      { label: "Jours d'entraînement", value: String(p.activeDays.length) },
      { label: "Série en cours · meilleure", value: `${streak(p.activeDays)} · ${bestStreak(p.activeDays)} jours` },
    ] },
  ];
}

/** Toutes les étoiles gagnées : leçons, missions, montages, défis et boss (3 au plus par épreuve). */
export function etoilesTotales(p: Progress): number {
  const sum = (r: Record<string, number> | undefined) => Object.values(r ?? {}).reduce((s, v) => s + Math.min(3, Math.max(0, v || 0)), 0);
  return sum(p.lecons) + sum(p.missions) + sum(p.montages)
    + DEFIS.reduce((s, d) => s + defiStars(p, d.id), 0)
    + Object.values(p.bosses ?? {}).reduce((s, b) => s + Math.min(3, b.lives), 0);
}
