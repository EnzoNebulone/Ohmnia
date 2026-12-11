/**
 * Les portraits 3D en vignette (boutique, versus) : une file d'attente et un cache.
 *
 * Avant, chaque vignette était rendue en 3D dès son affichage, toutes dans la même tâche : cinquante coupes de
 * cheveux = plusieurs secondes de page gelée. Ici, une seule vignette est rendue à la fois, puis la page respire
 * (une image affichée, les clics traités) avant la suivante. Chaque image est gardée en mémoire et dans le
 * navigateur (IndexedDB) : à la visite suivante, elle s'affiche sans rien recalculer.
 *
 * Ce fichier ne dépend pas de three.js : le moteur de rendu (portraitRender.ts) n'est chargé que s'il faut
 * vraiment dessiner une vignette absente du cache.
 */
import type { Look } from "@/content/boutique";

export type Zone = "tete" | "buste" | "dos" | "mains" | "poignet" | "aura" | "jambes" | "taille" | "pieds";

/** Une nouvelle version peut changer le dessin du personnage : ses vignettes sont refaites. */
const VERSION = process.env.NEXT_PUBLIC_OHMNIA_VERSION ?? "dev";
const DB = "ohmnia-cache", STORE = "portraits", MAX = 900;

const memoire = new Map<string, string>();
export const cleDe = (look: Look, zone: Zone) => JSON.stringify([look, zone]);
/** L'image déjà connue de cette session, sinon rien. */
export const dejaLa = (cle: string) => memoire.get(cle) ?? null;

// ── Le cache du navigateur (IndexedDB) : clé = version + tenue + zone ──
let base: Promise<IDBDatabase | null> | null = null;
function ouvrir(): Promise<IDBDatabase | null> {
  base ??= new Promise((ok) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
      req.onsuccess = () => { ok(req.result); menage(req.result); };
      req.onerror = req.onblocked = () => ok(null);
    } catch { ok(null); }
  });
  return base;
}
/** Retire les vignettes des versions d'avant et, au-delà de MAX, les plus anciennes. */
function menage(db: IDBDatabase) {
  try {
    const tx = db.transaction(STORE, "readwrite"), st = tx.objectStore(STORE);
    const req = st.getAllKeys();
    req.onsuccess = () => {
      const keys = req.result as string[];
      const vieux = keys.filter((k) => !k.startsWith(VERSION + "|"));
      for (const k of vieux) st.delete(k);
      const reste = keys.length - vieux.length;
      if (reste > MAX) for (const k of keys.filter((k) => k.startsWith(VERSION + "|")).slice(0, reste - MAX)) st.delete(k);
    };
  } catch { /* cache indisponible : on s'en passe */ }
}
async function lire(cle: string): Promise<string | null> {
  const db = await ouvrir();
  if (!db) return null;
  return new Promise((ok) => {
    try {
      const req = db.transaction(STORE).objectStore(STORE).get(VERSION + "|" + cle);
      req.onsuccess = () => ok(typeof req.result === "string" ? req.result : null);
      req.onerror = () => ok(null);
    } catch { ok(null); }
  });
}
async function ecrire(cle: string, url: string) {
  const db = await ouvrir();
  try { db?.transaction(STORE, "readwrite").objectStore(STORE).put(url, VERSION + "|" + cle); } catch { /* plein ou privé */ }
}

// ── La file d'attente ──
interface Job { cle: string; look: Look; zone: Zone; pour: Set<(url: string | null) => void> }
const file: Job[] = [];
let enCours = false;

/** La page respire entre deux vignettes : une image s'affiche et les clics passent. */
const souffle = () => new Promise<void>((ok) => {
  if (typeof requestAnimationFrame === "undefined" || document.hidden) setTimeout(ok, 30);
  else requestAnimationFrame(() => setTimeout(ok, 0));
});

async function pomper() {
  if (enCours) return;
  enCours = true;
  try {
    while (file.length) {
      const job = file[0];
      let url = memoire.get(job.cle) ?? null;
      // Plus personne n'attend cette vignette (on a changé de rayon) : on ne la dessine pas.
      if (!url && !job.pour.size) { file.shift(); continue; }
      let dessine = false;
      if (!url) {
        try {
          const { rendre, preparer } = await import("./portraitRender");
          for (const j of file.slice(1, 9)) if (j.pour.size && !memoire.has(j.cle)) preparer(j.look);
          const r = await rendre(job.look, job.zone);
          url = r.url;
          dessine = true;
          // Modèle indisponible (réseau coupé) : la vignette de secours s'affiche, mais n'est pas gardée.
          if (r.garder) { memoire.set(job.cle, url); void ecrire(job.cle, url); }
        } catch { url = null; }
      }
      const i = file.indexOf(job);
      if (i >= 0) file.splice(i, 1);
      for (const f of job.pour) f(url);
      if (dessine) await souffle();
    }
  } finally { enCours = false; }
}

/**
 * Demande une vignette : `pret` reçoit son image (ou null si le rendu a échoué). Rend de quoi annuler la demande.
 */
export function demander(look: Look, zone: Zone, pret: (url: string | null) => void): () => void {
  const cle = cleDe(look, zone);
  const hit = memoire.get(cle);
  if (hit) { pret(hit); return () => {}; }
  let annule = false, job: Job | undefined;
  // Le cache du navigateur d'abord, sans passer par la file : les vignettes déjà dessinées lors d'une visite
  // précédente arrivent toutes ensemble, sans attendre celles qui restent à dessiner.
  void lire(cle).then((url) => {
    if (annule) return;
    if (url) { memoire.set(cle, url); pret(url); return; }
    job = file.find((j) => j.cle === cle);
    if (!job) file.push((job = { cle, look, zone, pour: new Set() }));
    job.pour.add(pret);
    void pomper();
  });
  return () => { annule = true; job?.pour.delete(pret); };
}

/** Charge d'avance le moteur de rendu des vignettes (au survol d'un lien vers la boutique ou le versus). */
export function prechargerPortraits() {
  if (typeof window !== "undefined") void import("./portraitRender").then((m) => m.preparer()).catch(() => {});
}
