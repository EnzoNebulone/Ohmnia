/**
 * Préchauffage : télécharge d'avance, sans rien afficher, ce qu'une page 3D demandera (three.js, la scène, le modèle
 * du personnage). Appelé quand la page d'accueil est au repos, et au survol d'une tuile : le clic arrive sur du code
 * déjà en cache. Ce fichier n'importe rien de lourd lui-même.
 */
export type Chaud = "versus" | "etabli" | "boutique" | "personnage";
const fait = new Set<Chaud>();

/** Connexion économe (mode « économiseur de données ») : on ne télécharge rien d'avance. */
const econome = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (c.saveData === true || /2g/.test(c.effectiveType ?? ""));
};

export function prechauffer(quoi: Chaud) {
  if (typeof window === "undefined" || fait.has(quoi) || econome()) return;
  fait.add(quoi);
  const perso = () => import("@/components/etabli/perso/mesh").then((m) => m.loadPerso());
  const run = async () => {
    if (quoi === "versus" || quoi === "etabli") { await import("@/components/etabli/scene"); await perso(); }
    if (quoi === "versus") (await import("@/components/boutique/portraits")).prechargerPortraits();
    if (quoi === "boutique") { await import("@/components/boutique/apercuScene"); await perso(); (await import("@/components/boutique/portraits")).prechargerPortraits(); }
    if (quoi === "personnage") { await import("@/components/perso/Studio"); await perso(); }
  };
  void run().catch(() => { fait.delete(quoi); });
}

/** Préchauffe quand le navigateur n'a rien d'autre à faire (au plus tard après `max` ms). */
export function prechaufferAuRepos(quoi: Chaud, max = 4000): () => void {
  if (typeof window === "undefined") return () => {};
  if (window.requestIdleCallback) { const id = window.requestIdleCallback(() => prechauffer(quoi), { timeout: max }); return () => window.cancelIdleCallback(id); }
  const t = window.setTimeout(() => prechauffer(quoi), 1500);
  return () => window.clearTimeout(t);
}

/** La page que vise un lien, si elle se préchauffe. */
export function chaudDe(href: string): Chaud | null {
  if (href.startsWith("/versus")) return "versus";
  if (href.startsWith("/boutique")) return "boutique";
  if (href.startsWith("/personnage")) return "personnage";
  if (/\/etabli|\/boss/.test(href)) return "etabli";
  return null;
}
