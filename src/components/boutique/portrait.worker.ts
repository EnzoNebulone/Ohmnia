/**
 * Le worker des vignettes : il dessine les portraits 3D hors du fil principal (voir portraitRender.ts).
 * Messages reçus : { id, look, zone } pour une vignette, { prep: look } pour charger d'avance ses modèles.
 * Réponses : { pret: boolean } au démarrage (WebGL disponible ou non), puis { id, url, garder } ou { id, erreur }.
 */
import { possible, preparer, rendre } from "./portraitRender";
import type { Look } from "@/content/boutique";
import type { Zone } from "./portraits";

const moi = self as unknown as { postMessage: (m: unknown) => void; onmessage: ((e: MessageEvent) => void) | null };
type Demande = { id: number; look: Look; zone: Zone } | { prep: Look | null };

moi.postMessage({ pret: possible() });
// Une vignette à la fois : le studio n'a qu'un canevas.
let chaine: Promise<void> = Promise.resolve();
moi.onmessage = (e: MessageEvent<Demande>) => {
  const d = e.data;
  if ("prep" in d) { preparer(d.prep ?? undefined); return; }
  chaine = chaine.then(async () => {
    try { moi.postMessage({ id: d.id, ...(await rendre(d.look, d.zone)) }); }
    catch (err) { moi.postMessage({ id: d.id, erreur: String(err) }); }
  });
};
