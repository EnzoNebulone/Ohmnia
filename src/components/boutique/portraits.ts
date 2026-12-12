/**
 * Les portraits 3D en vignette (boutique, versus) : une file d'attente et un cache.
 *
 * Avant, chaque vignette était rendue en 3D dès son affichage, toutes dans la même tâche : cinquante coupes de
 * cheveux = plusieurs secondes de page gelée. Ici, une seule vignette est rendue à la fois, puis la page respire
 * (une image affichée, les clics traités) avant la suivante. Chaque image est gardée en mémoire et dans le
 * navigateur (IndexedDB) : à la visite suivante, elle s'affiche sans rien recalculer.
 *
 * Ce fichier ne dépend pas de three.js : le moteur de rendu (portraitRender.ts) n'est lancé que s'il faut vraiment
 * dessiner une vignette absente du cache, et il tourne dans un worker : l'aperçu 3D de la boutique reste fluide
 * pendant que les vignettes arrivent.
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

// ── Le moteur de rendu : un worker (hors du fil principal), sinon la page ──
type Rendu = { url: string; garder: boolean };
interface Moteur { rendre: (look: Look, zone: Zone) => Promise<Rendu>; preparer: (look?: Look) => void; surPage: boolean }
let moteur: Promise<Moteur> | null = null;

const surPage = async (): Promise<Moteur> => { const m = await import("./portraitRender"); return { rendre: m.rendre, preparer: m.preparer, surPage: true }; };

function demarrer(): Promise<Moteur> {
  return (moteur ??= new Promise<Moteur>((ok) => {
    let w: Worker;
    try {
      if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") throw new Error("pas de worker");
      w = new Worker(new URL("./portrait.worker.ts", import.meta.url), { type: "module" });
    } catch { ok(surPage()); return; }
    const attente = new Map<number, { ok: (r: Rendu) => void; ko: (e: unknown) => void }>();
    let n = 0, decide = false;
    // Le worker ne démarre pas ou n'a pas de WebGL : on dessine sur la page, comme avant.
    const repli = () => { if (decide) return; decide = true; w.terminate(); ok(surPage()); };
    const delai = setTimeout(repli, 8000);
    w.onerror = () => { clearTimeout(delai); if (!decide) repli(); else for (const a of attente.values()) a.ko(new Error("worker")); attente.clear(); };
    w.onmessage = (e: MessageEvent<{ pret?: boolean; id?: number; url?: string; garder?: boolean; erreur?: string }>) => {
      const d = e.data;
      if (d.pret !== undefined) {
        clearTimeout(delai);
        if (!d.pret) { repli(); return; }
        if (decide) return;
        decide = true;
        ok({
          surPage: false,
          preparer: (look) => w.postMessage({ prep: look ?? null }),
          rendre: (look, zone) => new Promise<Rendu>((ok2, ko) => { const id = ++n; attente.set(id, { ok: ok2, ko }); w.postMessage({ id, look, zone }); }),
        });
        return;
      }
      const a = attente.get(d.id!);
      if (!a) return;
      attente.delete(d.id!);
      if (d.url) a.ok({ url: d.url, garder: !!d.garder }); else a.ko(new Error(d.erreur));
    };
  }));
}

// ── La file d'attente ──
interface Job { cle: string; look: Look; zone: Zone; pour: Set<(url: string | null) => void> }
const file: Job[] = [];
let enCours = false;

/** Rendu sur la page (secours) : elle respire entre deux vignettes, une image s'affiche et les clics passent. */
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
          const m = await demarrer();
          for (const j of file.slice(1, 9)) if (j.pour.size && !memoire.has(j.cle)) m.preparer(j.look);
          const r = await m.rendre(job.look, job.zone);
          url = r.url;
          dessine = m.surPage;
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
  if (typeof window !== "undefined") void demarrer().then((m) => m.preparer()).catch(() => {});
}
