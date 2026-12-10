/**
 * Les récompenses : étoiles des défis et des boss, badges gagnés d'après tout le contenu du niveau 1,
 * et statistiques du profil. Tout se calcule à partir de la progression enregistrée.
 */
import { ITEM } from "@/content/boutique";
import { COMPOSANTS, cartesDuNiveau } from "@/content/composants";
import { joursRevision, serieRevision } from "./revision";
import { LECONS_1 } from "@/content/lecons/niveau-1";
import { LECONS_2 } from "@/content/lecons/niveau-2";
import { LECONS_3 } from "@/content/lecons/niveau-3";
import { LECONS_4 } from "@/content/lecons/niveau-4";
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

export type BadgeCat = "ampli" | "nomade" | "studio" | "cours" | "schema" | "etabli" | "defi" | "boss" | "radio" | "challenge" | "regularite" | "xp" | "carnet" | "collection" | "versus" | "divers";
export const BADGE_CATS: Record<BadgeCat, string> = {
  radio: "Fil rouge · la radio AM", ampli: "Fil rouge · l'ampli de la radio", nomade: "Fil rouge · la radio nomade", studio: "Fil rouge · le studio de la radio", cours: "Cours", schema: "Missions de schéma", etabli: "Établi 3D", defi: "Défis", boss: "Boss",
  challenge: "Challenges", regularite: "Régularité", xp: "Expérience", carnet: "Carnet d'erreurs", collection: "Collection de composants", versus: "Versus et boutique", divers: "Coulisses de l'atelier",
};

export interface AutoBadge extends Badge {
  cat: BadgeCat;
  /** Avancement : fait, sur combien. */
  prog: (p: Progress) => [number, number];
}

/** Le contenu noté d'un niveau : leçons, missions, montages et défis. */
const contenu = (level: number, lecons: typeof LECONS_1) => ({
  lecons,
  missions: CONCEPTIONS.filter((m) => lvl(m) === level),
  montages: MONTAGES.filter((m) => lvl(m) === level && m.xpPerStar > 0),
  defis: DEFIS.filter((d) => lvl(d) === level),
});
const L1 = contenu(1, LECONS_1);
const L2 = contenu(2, LECONS_2);
const L3 = contenu(3, LECONS_3);
const L4 = contenu(4, LECONS_4);
const DU_NIVEAU: Record<number, typeof L1> = { 1: L1, 2: L2, 3: L3, 4: L4 };
/** Les niveaux qui ont leurs statistiques au profil. */
export const NIVEAUX_STATS = [1, 2, 3, 4];

const count = <T,>(xs: T[], ok: (x: T, i: number) => boolean) => xs.filter(ok).length;
const leconsDone = (p: Progress, min = 1) => count(L1.lecons, (l) => (p.lecons?.[l.ref] ?? 0) >= min);
const missionsAt = (p: Progress, min: number) => count(L1.missions, (m) => (p.missions[m.id] ?? 0) >= min);
const montagesAt = (p: Progress, min: number) => count(L1.montages, (m) => (p.montages[m.id] ?? 0) >= min);
const defisAt = (p: Progress, min: number) => count(L1.defis, (d) => defiStars(p, d.id) >= min);
const bossesL1 = (p: Progress, min = 1) => count(SECTION_TITLES, (_, i) => bossStars(p, 1, i + 1) >= min);
const bossesOf = (p: Progress, level: number) => count(Array.from({ length: 10 }), (_, i) => bossStars(p, level, i + 1) >= 1);
const done2 = {
  lecons: (p: Progress, min = 1) => count(L2.lecons, (l) => (p.lecons?.[l.ref] ?? 0) >= min),
  missions: (p: Progress, min: number) => count(L2.missions, (m) => (p.missions[m.id] ?? 0) >= min),
  montages: (p: Progress, min: number) => count(L2.montages, (m) => (p.montages[m.id] ?? 0) >= min),
  defis: (p: Progress, min: number) => count(L2.defis, (d) => defiStars(p, d.id) >= min),
};
const done3 = {
  lecons: (p: Progress, min = 1) => count(L3.lecons, (l) => (p.lecons?.[l.ref] ?? 0) >= min),
  missions: (p: Progress, min: number) => count(L3.missions, (m) => (p.missions[m.id] ?? 0) >= min),
  montages: (p: Progress, min: number) => count(L3.montages, (m) => (p.montages[m.id] ?? 0) >= min),
  defis: (p: Progress, min: number) => count(L3.defis, (d) => defiStars(p, d.id) >= min),
};
const done4 = {
  lecons: (p: Progress, min = 1) => count(L4.lecons, (l) => (p.lecons?.[l.ref] ?? 0) >= min),
  missions: (p: Progress, min: number) => count(L4.missions, (m) => (p.missions[m.id] ?? 0) >= min),
  montages: (p: Progress, min: number) => count(L4.montages, (m) => (p.montages[m.id] ?? 0) >= min),
  defis: (p: Progress, min: number) => count(L4.defis, (d) => defiStars(p, d.id) >= min),
};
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

/** Les dix sections du niveau 2, une par module de l'ampli, et le badge qui les ferme. */
const SECTION_TITLES_2: [string, string][] = [
  ["Robinet à électrons", "2.1 bouclée : régimes, brochage et gain du transistor"],
  ["Coupe-son", "2.2 bouclée : sourdine PNP, relais et anti-ploc"],
  ["Tampon", "2.3 bouclée : suiveurs et impédances d'entrée"],
  ["Débit constant", "2.4 bouclée : sources et miroirs de courant"],
  ["Gain dompté", "2.5 bouclée : l'émetteur commun stabilisé, le préampli"],
  ["Œil différentiel", "2.6 bouclée : la paire différentielle d'entrée"],
  ["Pousse-tire", "2.7 bouclée : Darlington, push-pull et haut-parleur"],
  ["Boucle bouclée", "2.8 bouclée : la contre-réaction"],
  ["Tension tenue", "2.9 bouclée : alimentation régulée et limitation de courant"],
  ["Médecin des amplis", "2.10 bouclée : contrôle, mesures et dépannage"],
];

/** Les dix sections du niveau 3, une par module de la radio nomade, et le badge qui les ferme. */
const SECTION_TITLES_3: [string, string][] = [
  ["Grille isolée", "3.1 bouclée : MOSFET, JFET et la grille qui ne consomme rien"],
  ["Fouet actif", "3.2 bouclée : suiveurs JFET et antenne active"],
  ["Courant de veilleur", "3.3 bouclée : JFET en source de courant, le voyant"],
  ["Pente maîtrisée", "3.4 bouclée : source commune, le préampli d'antenne"],
  ["Aiguilleur", "3.5 bouclée : interrupteurs analogiques et sélecteur de source"],
  ["Cadran tamisé", "3.6 bouclée : commutation côté bas et MLI"],
  ["Gardien du plus", "3.7 bouclée : MOSFET P côté haut et pile inversée"],
  ["Sommeil profond", "3.8 bouclée : CMOS, marche et veille"],
  ["Accordeur", "3.9 bouclée : pilotage de grille, pont en H, moteur d'accord"],
  ["Charge maîtrisée", "3.10 bouclée : MOSFET en linéaire, aire de sécurité, chargeur"],
];

/** Les dix sections du niveau 4, une par module du studio, et le badge qui les ferme. */
const SECTION_TITLES_4: [string, string][] = [
  ["Règles d'or", "4.1 bouclée : l'AOP, le comparateur et le voyant « À l'antenne »"],
  ["Voix portée", "4.2 bouclée : inverseur, non-inverseur et préampli micro"],
  ["Mains sur les faders", "4.3 bouclée : sommateur, dosage et mélangeur"],
  ["Ronflement banni", "4.4 bouclée : ampli de différence et ligne symétrique"],
  ["Masse virtuelle", "4.5 bouclée : le studio sur une seule batterie"],
  ["Casque sur les oreilles", "4.6 bouclée : courant de sortie, rails, balayage"],
  ["Oreille fine", "4.7 bouclée : filtres actifs et correcteur de tonalité"],
  ["Aiguille juste", "4.8 bouclée : redresseur de précision, VU-mètre et limiteur"],
  ["La note de référence", "4.9 bouclée : intégrateur, Schmitt et oscillateur de test"],
  ["Boucle apaisée", "4.10 bouclée : stabilité, compensation et dépannage"],
];

function sectionProg(p: Progress, ch: number, level = 1): [number, number] {
  const sec = pathSections(level).find((s) => s.chapter === ch);
  const req = (sec?.rows.flat() ?? []).filter((n) => !n.optional);
  return [count(req, (n) => nodeDone(p, n)) + (bossRecord(p, level, ch) ? 1 : 0), req.length + 1];
}

const n = (x: number, k: number): [number, number] => [Math.min(x, k), k];

export const AUTO_BADGES: AutoBadge[] = [
  // Fil rouge : la radio, module par module.
  { id: "radio-1", cat: "radio", name: "Premier module", description: "Battre un boss du niveau 1 : il installe un module de la radio", prog: (p) => n(bossesL1(p), 1) },
  { id: "radio-5", cat: "radio", name: "Radio à moitié montée", description: "Installer 5 modules de la radio (5 boss du niveau 1)", prog: (p) => n(bossesL1(p), 5) },
  { id: "radio-10", cat: "radio", name: "Tous les modules", description: "Installer les 10 modules de la radio", prog: (p) => n(bossesL1(p), 10) },
  { id: "radio-am", cat: "radio", name: "Radio AM", description: "Assembler ta radio : certification du niveau 1", prog: (p) => n(p.certificates.niveau1 ? 1 : 0, 1) },
  ...SECTION_TITLES.map(([name, description], i): AutoBadge => ({ id: `section-1-${i + 1}`, cat: "radio", name, description, prog: (p) => sectionProg(p, i + 1) })),
  // Fil rouge du niveau 2 : l'ampli, étage par étage.
  { id: "ampli-1", cat: "ampli", name: "Premier étage", description: "Battre un boss du niveau 2 : il installe un module de l'ampli", prog: (p) => n(bossesOf(p, 2), 1) },
  { id: "ampli-5", cat: "ampli", name: "Ampli à moitié câblé", description: "Installer 5 modules de l'ampli (5 boss du niveau 2)", prog: (p) => n(bossesOf(p, 2), 5) },
  { id: "ampli-10", cat: "ampli", name: "Tous les étages", description: "Installer les 10 modules de l'ampli", prog: (p) => n(bossesOf(p, 2), 10) },
  { id: "ampli-certif", cat: "ampli", name: "La radio dans la pièce", description: "Assembler ton ampli : certification du niveau 2", prog: (p) => n(p.certificates.niveau2 ? 1 : 0, 1) },
  { id: "ampli-hp", cat: "ampli", name: "Ça sonne !", description: "Faire sonner le haut-parleur 8 Ω sur l'établi (montage de l'étage de sortie)", prog: (p) => n((p.montages["a-m-sortie"] ?? 0) >= 1 ? 1 : 0, 1) },
  { id: "ampli-panne", cat: "ampli", name: "Réparé à la main", description: "Réparer le préampli en panne, en schéma et sur l'établi", prog: (p) => n(((p.missions["a-panne"] ?? 0) >= 1 ? 1 : 0) + ((p.montages["a-m-panne"] ?? 0) >= 1 ? 1 : 0), 2) },
  ...SECTION_TITLES_2.map(([name, description], i): AutoBadge => ({ id: `section-2-${i + 1}`, cat: "ampli", name, description, prog: (p) => sectionProg(p, i + 1, 2) })),
  // Fil rouge du niveau 3 : la radio nomade, module par module.
  { id: "nomade-1", cat: "nomade", name: "Premier module nomade", description: "Battre un boss du niveau 3 : il installe un module de la radio nomade", prog: (p) => n(bossesOf(p, 3), 1) },
  { id: "nomade-5", cat: "nomade", name: "À moitié sur batterie", description: "Installer 5 modules de la radio nomade (5 boss du niveau 3)", prog: (p) => n(bossesOf(p, 3), 5) },
  { id: "nomade-10", cat: "nomade", name: "Tous les modules nomades", description: "Installer les 10 modules de la radio nomade", prog: (p) => n(bossesOf(p, 3), 10) },
  { id: "nomade-certif", cat: "nomade", name: "Libre comme l'air", description: "Assembler ta radio nomade : certification du niveau 3", prog: (p) => n(p.certificates.niveau3 ? 1 : 0, 1) },
  { id: "nomade-veille", cat: "nomade", name: "Zéro microampère", description: "Construire la porte de veille, en schéma et sur l'établi", prog: (p) => n(((p.missions["n-nand"] ?? 0) >= 1 ? 1 : 0) + ((p.montages["f-m-cmos"] ?? 0) >= 1 ? 1 : 0), 2) },
  { id: "nomade-panne", cat: "nomade", name: "Rallumée", description: "Réparer la radio qui ne s'allume plus", prog: (p) => n((p.missions["n-panne"] ?? 0) >= 1 ? 1 : 0, 1) },
  { id: "nomade-moteur", cat: "nomade", name: "L'aiguille bouge", description: "Faire tourner le moteur d'accord sur l'établi, par son relais", prog: (p) => n((p.montages["n-m-accord"] ?? 0) >= 1 ? 1 : 0, 1) },
  ...SECTION_TITLES_3.map(([name, description], i): AutoBadge => ({ id: `section-3-${i + 1}`, cat: "nomade", name, description, prog: (p) => sectionProg(p, i + 1, 3) })),
  // Fil rouge du niveau 4 : le studio de la radio, module par module.
  { id: "studio-1", cat: "studio", name: "Premier module du studio", description: "Battre un boss du niveau 4 : il installe un module du studio", prog: (p) => n(bossesOf(p, 4), 1) },
  { id: "studio-5", cat: "studio", name: "Le studio prend forme", description: "Installer 5 modules du studio (5 boss du niveau 4)", prog: (p) => n(bossesOf(p, 4), 5) },
  { id: "studio-10", cat: "studio", name: "Pupitre complet", description: "Installer les 10 modules du studio", prog: (p) => n(bossesOf(p, 4), 10) },
  { id: "studio-certif", cat: "studio", name: "À l'antenne !", description: "Assembler ton studio : certification du niveau 4", prog: (p) => n(p.certificates.niveau4 ? 1 : 0, 1) },
  { id: "studio-voyant", cat: "studio", name: "Micro ouvert", description: "Allumer le voyant « À l'antenne », en schéma et sur l'établi", prog: (p) => n(((p.missions["a-comparateur"] ?? 0) >= 1 ? 1 : 0) + ((p.montages["o-m-comparateur"] ?? 0) >= 1 ? 1 : 0), 2) },
  { id: "studio-ligne", cat: "studio", name: "Zéro ronflement", description: "Construire le récepteur de ligne, en schéma et sur l'établi", prog: (p) => n(((p.missions["st-ligne"] ?? 0) >= 1 ? 1 : 0) + ((p.montages["st-m-ligne"] ?? 0) >= 1 ? 1 : 0), 2) },
  { id: "studio-panne", cat: "studio", name: "Plus de crachement", description: "Réparer le préampli qui crache", prog: (p) => n((p.missions["st-panne"] ?? 0) >= 1 ? 1 : 0, 1) },
  { id: "studio-test", cat: "studio", name: "Ça oscille !", description: "Faire osciller l'AOP, en schéma et sur l'établi (oscillateur de test)", prog: (p) => n(((p.missions["a-oscillateur"] ?? 0) >= 1 ? 1 : 0) + ((p.montages["o-m-oscillateur"] ?? 0) >= 1 ? 1 : 0), 2) },
  ...SECTION_TITLES_4.map(([name, description], i): AutoBadge => ({ id: `section-4-${i + 1}`, cat: "studio", name, description, prog: (p) => sectionProg(p, i + 1, 4) })),
  { id: "lecon4-all", cat: "cours", name: "Les AOP en théorie", description: `Terminer les ${L4.lecons.length} leçons du niveau 4`, prog: (p) => n(done4.lecons(p), L4.lecons.length) },
  { id: "lecon4-3e-all", cat: "cours", name: "Major des AOP", description: "Toutes les leçons du niveau 4 à 3 étoiles", prog: (p) => n(done4.lecons(p, 3), L4.lecons.length) },
  { id: "quiz4-all", cat: "cours", name: "Dix quiz d'AOP", description: "Réussir les 10 quiz du niveau 4", prog: (p) => n(count(COURS[4]?.chapitres ?? [], (_, i) => quizPassed(p, 4, i + 1)), COURS[4]?.chapitres.length ?? 10) },
  { id: "schema4-all", cat: "schema", name: "Planches du studio", description: `Les ${L4.missions.length} missions du niveau 4 à 2 étoiles ou plus`, prog: (p) => n(done4.missions(p, 2), L4.missions.length) },
  { id: "schema4-dur", cat: "schema", name: "Sommets des AOP", description: "5 missions difficiles du niveau 4 réussies", prog: (p) => n(count(L4.missions, (m) => m.difficulty === "difficile" && (p.missions[m.id] ?? 0) >= 2), 5) },
  { id: "etabli4-all", cat: "etabli", name: "Banc du studio", description: `Les ${L4.montages.length} montages 3D du niveau 4`, prog: (p) => n(done4.montages(p, 1), L4.montages.length) },
  { id: "etabli4-3e-all", cat: "etabli", name: "Aucun AOP claqué", description: "Tous les montages du niveau 4 sans incident (3 étoiles)", prog: (p) => n(done4.montages(p, 3), L4.montages.length) },
  { id: "defi4-all", cat: "defi", name: "Calculs de gain", description: `Les ${L4.defis.length} défis du niveau 4 réussis`, prog: (p) => n(done4.defis(p, 1), L4.defis.length) },
  { id: "defi4-3e-all", cat: "defi", name: "V+ = V− dans le sang", description: "3 étoiles à tous les défis du niveau 4", prog: (p) => n(done4.defis(p, 3), L4.defis.length) },
  { id: "lecon3-all", cat: "cours", name: "Les FET en théorie", description: `Terminer les ${L3.lecons.length} leçons du niveau 3`, prog: (p) => n(done3.lecons(p), L3.lecons.length) },
  { id: "lecon3-3e-all", cat: "cours", name: "Major des FET", description: "Toutes les leçons du niveau 3 à 3 étoiles", prog: (p) => n(done3.lecons(p, 3), L3.lecons.length) },
  { id: "quiz3-all", cat: "cours", name: "Dix quiz de FET", description: "Réussir les 10 quiz du niveau 3", prog: (p) => n(count(COURS[3]?.chapitres ?? [], (_, i) => quizPassed(p, 3, i + 1)), COURS[3]?.chapitres.length ?? 10) },
  { id: "schema3-all", cat: "schema", name: "Planches de la radio nomade", description: `Les ${L3.missions.length} missions du niveau 3 à 2 étoiles ou plus`, prog: (p) => n(done3.missions(p, 2), L3.missions.length) },
  { id: "schema3-dur", cat: "schema", name: "Sommets des FET", description: "5 missions difficiles du niveau 3 réussies", prog: (p) => n(count(L3.missions, (m) => m.difficulty === "difficile" && (p.missions[m.id] ?? 0) >= 2), 5) },
  { id: "etabli3-all", cat: "etabli", name: "Banc de la radio nomade", description: `Les ${L3.montages.length} montages 3D du niveau 3`, prog: (p) => n(done3.montages(p, 1), L3.montages.length) },
  { id: "etabli3-3e-all", cat: "etabli", name: "Aucune grille claquée", description: "Tous les montages du niveau 3 sans incident (3 étoiles)", prog: (p) => n(done3.montages(p, 3), L3.montages.length) },
  { id: "defi3-all", cat: "defi", name: "Calculs de grille", description: `Les ${L3.defis.length} défis du niveau 3 réussis`, prog: (p) => n(done3.defis(p, 1), L3.defis.length) },
  { id: "defi3-3e-all", cat: "defi", name: "VGS dans le sang", description: "3 étoiles à tous les défis du niveau 3", prog: (p) => n(done3.defis(p, 3), L3.defis.length) },
  { id: "lecon2-all", cat: "cours", name: "L'ampli en théorie", description: `Terminer les ${L2.lecons.length} leçons du niveau 2`, prog: (p) => n(done2.lecons(p), L2.lecons.length) },
  { id: "lecon2-3e-all", cat: "cours", name: "Major des transistors", description: "Toutes les leçons du niveau 2 à 3 étoiles", prog: (p) => n(done2.lecons(p, 3), L2.lecons.length) },
  { id: "quiz2-all", cat: "cours", name: "Dix quiz de transistors", description: "Réussir les 10 quiz du niveau 2", prog: (p) => n(count(COURS[2]?.chapitres ?? [], (_, i) => quizPassed(p, 2, i + 1)), COURS[2]?.chapitres.length ?? 10) },
  { id: "schema2-all", cat: "schema", name: "Planches de l'ampli", description: `Les ${L2.missions.length} missions du niveau 2 à 2 étoiles ou plus`, prog: (p) => n(done2.missions(p, 2), L2.missions.length) },
  { id: "schema2-dur", cat: "schema", name: "Sommets de l'ampli", description: "5 missions difficiles du niveau 2 réussies", prog: (p) => n(count(L2.missions, (m) => m.difficulty === "difficile" && (p.missions[m.id] ?? 0) >= 2), 5) },
  { id: "etabli2-all", cat: "etabli", name: "Banc de l'ampli", description: `Les ${L2.montages.length} montages 3D du niveau 2`, prog: (p) => n(done2.montages(p, 1), L2.montages.length) },
  { id: "etabli2-3e-all", cat: "etabli", name: "Rien n'a chauffé", description: "Tous les montages du niveau 2 sans incident (3 étoiles)", prog: (p) => n(done2.montages(p, 3), L2.montages.length) },
  { id: "defi2-all", cat: "defi", name: "Calculs de polarisation", description: `Les ${L2.defis.length} défis du niveau 2 réussis`, prog: (p) => n(done2.defis(p, 1), L2.defis.length) },
  { id: "defi2-3e-all", cat: "defi", name: "VBE dans le sang", description: "3 étoiles à tous les défis du niveau 2", prog: (p) => n(done2.defis(p, 3), L2.defis.length) },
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
  { id: "boss2-30e", cat: "boss", name: "Légende du niveau 2", description: "Les 30 étoiles des boss du niveau 2", prog: (p) => n(starsOfLevel(p, 2, "boss").stars, 30) },
  { id: "boss3-30e", cat: "boss", name: "Légende du niveau 3", description: "Les 30 étoiles des boss du niveau 3", prog: (p) => n(starsOfLevel(p, 3, "boss").stars, 30) },
  { id: "boss4-30e", cat: "boss", name: "Légende du niveau 4", description: "Les 30 étoiles des boss du niveau 4", prog: (p) => n(starsOfLevel(p, 4, "boss").stars, 30) },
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
  // Le rang classé (v4.40) ; les ids des anciens badges contre Marc et contre les trois bots sont gardés.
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
  { id: "collec-all", cat: "collection", name: "Collection complète", description: "Découvrir tous les composants du niveau 1", prog: (p) => n(cartesDuNiveau(1).filter((c) => p.composants?.[c.id]).length, cartesDuNiveau(1).length) },
  { id: "collec-2-all", cat: "collection", name: "Tiroir à transistors", description: "Découvrir tous les composants du niveau 2", prog: (p) => n(cartesDuNiveau(2).filter((c) => p.composants?.[c.id]).length, cartesDuNiveau(2).length) },
  { id: "collec-puissance", cat: "collection", name: "Gros calibres", description: "Découvrir le BD139 et le BD140", prog: (p) => n(["bd139", "bd140"].filter((id) => p.composants?.[id]).length, 2) },
  { id: "collec-3-all", cat: "collection", name: "Tiroir à FET", description: "Découvrir tous les composants du niveau 3", prog: (p) => n(cartesDuNiveau(3).filter((c) => p.composants?.[c.id]).length, cartesDuNiveau(3).length) },
  { id: "collec-irlz", cat: "collection", name: "Niveau logique", description: "Découvrir le MOSFET de puissance IRLZ44N", prog: (p) => n(p.composants?.irlz44n ? 1 : 0, 1) },
  { id: "collec-4-all", cat: "collection", name: "Tiroir à AOP", description: "Découvrir tous les composants du niveau 4", prog: (p) => n(cartesDuNiveau(4).filter((c) => p.composants?.[c.id]).length, cartesDuNiveau(4).length) },
  { id: "collec-rail", cat: "collection", name: "D'un rail à l'autre", description: "Découvrir l'AOP rail à rail MCP6002", prog: (p) => n(p.composants?.mcp6002 ? 1 : 0, 1) },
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

// ——— Statistiques par niveau ———

export interface StatGroup { title: string; rows: { label: string; value: string; ratio?: number }[] }

const frac = (a: number, b: number) => `${a}/${b}`;
const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

export function statsOf(p: Progress, level = 1): StatGroup[] {
  const L = DU_NIVEAU[level] ?? L1;
  const lec = L.lecons.map((l) => p.lecons?.[l.ref] ?? 0).filter((x) => x > 0);
  const ms = L.missions.map((m) => p.missions[m.id] ?? 0);
  const mo = L.montages.map((m) => p.montages[m.id] ?? 0);
  const triesDone = L.missions.filter((m) => (p.missions[m.id] ?? 0) >= 1).map((m) => p.tries[m.id] ?? 1);
  const dStars = starsOfLevel(p, level, "defi"), bStars = starsOfLevel(p, level, "boss"), ch = challengeStars(p, level);
  const bosses = Object.entries(p.bosses ?? {}).filter(([k]) => k.startsWith(`${level}.`)).map(([, b]) => b);
  const bestBoss = bosses.length ? Math.min(...bosses.map((b) => b.best)) : 0;
  const quiz = count(COURS[level]?.chapitres ?? [], (_, i) => quizPassed(p, level, i + 1));
  const nq = COURS[level]?.chapitres.length ?? 10;
  return [
    { title: "Cours", rows: [
      { label: "Leçons terminées", value: frac(lec.length, L.lecons.length), ratio: lec.length / L.lecons.length },
      { label: "Étoiles moyennes par leçon", value: lec.length ? avg(lec).toFixed(1).replace(".", ",") : "–" },
      { label: "Leçons à 3 étoiles", value: String(count(lec, (x) => x >= 3)) },
      { label: "Quiz de chapitre sans faute", value: frac(quiz, nq), ratio: quiz / nq },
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
      { label: "Étoiles", value: frac(dStars.stars, dStars.total), ratio: dStars.total ? dStars.stars / dStars.total : 0 },
      { label: "Défis joués", value: String(p.stats.defiRuns) },
      { label: "Bonnes réponses", value: String(p.stats.defiCorrect) },
      { label: "Moyenne par défi", value: p.stats.defiRuns ? (p.stats.defiCorrect / p.stats.defiRuns).toFixed(1).replace(".", ",") : "–" },
    ] },
    { title: "Boss", rows: [
      { label: "Boss battus", value: frac(bossesOf(p, level), 10), ratio: bossesOf(p, level) / 10 },
      { label: "Étoiles (vies gardées)", value: frac(bStars.stars, bStars.total), ratio: bStars.stars / bStars.total },
      { label: "Victoires sans perdre de vie", value: String(bosses.filter((b) => b.lives >= 3).length) },
      { label: "Combat le plus rapide", value: bestBoss ? `${Math.floor(bestBoss / 60)} min ${String(bestBoss % 60).padStart(2, "0")} s` : "–" },
    ] },
    { title: ch.count ? "Challenges et régularité" : "Régularité", rows: [
      ...(ch.count ? [
        { label: "Challenges finis", value: frac(ch.done, ch.count), ratio: ch.done / ch.count },
        { label: "Étoiles de challenge", value: frac(ch.stars, ch.total), ratio: ch.total ? ch.stars / ch.total : 0 },
      ] : []),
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
