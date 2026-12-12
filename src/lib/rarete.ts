/**
 * La rareté des badges, du plus courant au plus rare, et sa couleur : bronze, argent, or, puis flamme.
 * Fichier sans dépendance : il sert à l'interface, au mur des trophées 3D et aux tests.
 */
export type RareteBadge = "commun" | "rare" | "epique" | "legendaire";

export const RARETES_BADGE: Record<RareteBadge, { nom: string; color: string; dark: string; ink: string }> = {
  commun: { nom: "Commun", color: "#c8834f", dark: "#6e4526", ink: "#1a1009" },
  rare: { nom: "Rare", color: "#d9d9de", dark: "#77777f", ink: "#151517" },
  epique: { nom: "Épique", color: "#ffc700", dark: "#8a6d12", ink: "#0f0f10" },
  legendaire: { nom: "Légendaire", color: "#ff5a2a", dark: "#8f2408", ink: "#1a0703" },
};
export const ORDRE_RARETE: RareteBadge[] = ["commun", "rare", "epique", "legendaire"];

const LEGENDAIRE = /-3e-all$|^boss\d?-30e$|^(vs-legende|vs-tous|xp-30000|defi-1000|studio-certif)$/;
const EPIQUE = /-all$|^(radio|ampli|nomade|studio)-10$|-certif$|-dur$|^(radio-am|boss-niveau|boss-3e-5|vs-expert|xp-15000|jours-30|collec-epique|bq-legende|carnet-30|revision-30|quiz)$/;
const COMMUN = /-1$|^(lumiere|grille|parfait|eclair|etabli|mesureur|assidu|boss|defi-3e-1|revision-serie-3|collec-8|xp-1000)$/;

/**
 * La rareté d'un badge, déduite de son identifiant : un nouveau badge reçoit la sienne sans rien déclarer.
 * Légendaire : tout un niveau à 3 étoiles, les 30 étoiles de boss, le sommet du versus.
 * Épique : tout un type d'épreuve fini, une certification, les gros paliers.
 * Commun : les premières fois. Rare : tout le reste (sections bouclées, paliers intermédiaires, exploits précis).
 */
export function rareteBadge(id: string): RareteBadge {
  if (LEGENDAIRE.test(id)) return "legendaire";
  if (EPIQUE.test(id)) return "epique";
  if (COMMUN.test(id)) return "commun";
  return "rare";
}

/**
 * La grille des badges sur le mur des trophées : le plus grand médaillon qui fait tenir `n` badges dans la zone.
 * Tant qu'il y a la place, chaque badge garde son nom dessous ; sinon les noms tombent et les médaillons se serrent.
 * Quel que soit `n`, rangées × pas ≤ hauteur : rien ne sort du panneau.
 */
export function grilleMur(n: number, largeur: number, hauteur: number): { cols: number; cell: number; pas: number; noms: boolean } {
  const essai = (ratio: number, min: number) => {
    for (let cols = 6; cols <= 400; cols++) {
      const cell = largeur / cols, rows = Math.ceil(Math.max(1, n) / cols);
      if (rows * cell * ratio <= hauteur) return cell >= min ? { cols, cell, pas: cell * ratio } : null;
    }
    return null;
  };
  const avec = essai(0.95, 96);
  if (avec) return { ...avec, noms: true };
  const sans = essai(0.74, 0) ?? { cols: 400, cell: largeur / 400, pas: (largeur / 400) * 0.74 };
  return { ...sans, noms: false };
}
