/**
 * Une toile 2D pour dessiner une texture (yeux, motifs, étiquette) : un canevas de la page, ou un OffscreenCanvas
 * dans un worker (les vignettes de la boutique y sont dessinées, hors du fil principal). Hors navigateur (tests) : null.
 */
export const DANS_WORKER = typeof document === "undefined" && typeof OffscreenCanvas !== "undefined";

export function toile(w: number, h: number): { cv: HTMLCanvasElement; c: CanvasRenderingContext2D } | null {
  let cv: HTMLCanvasElement;
  if (typeof document !== "undefined") { cv = document.createElement("canvas"); cv.width = w; cv.height = h; }
  else if (typeof OffscreenCanvas !== "undefined") cv = new OffscreenCanvas(w, h) as unknown as HTMLCanvasElement;
  else return null;
  // Le contexte 2D d'un OffscreenCanvas a les mêmes méthodes de dessin que celui d'un canevas.
  const c = cv.getContext("2d") as CanvasRenderingContext2D | null;
  return c ? { cv, c } : null;
}
