"use client";

import type { Part } from "@/engine/breadboard";
import { MONTAGES } from "@/content/niveau-1/montages";
import { SOLUTIONS } from "@/content/corrections/montages";

const FINAL = new Map<string, Part[] | null>();
/** La plaque d'un montage une fois réussi : ses pièces de départ, puis chaque étape de la correction. */
export function finalParts(id: string): Part[] | null {
  if (!FINAL.has(id)) {
    const m = MONTAGES.find((x) => x.id === id);
    let parts: Part[] | null = null;
    try {
      if (m && SOLUTIONS[id]) {
        parts = m.start.map((p) => ({ ...p }));
        for (const s of SOLUTIONS[id]) if (s.parts) parts = s.parts(parts);
      }
    } catch { parts = null; }
    FINAL.set(id, parts);
  }
  return FINAL.get(id)!;
}

/** La vignette d'un montage : la plaque câblée vue dans l'établi 3D, floutée tant que le montage n'est pas réussi, nette ensuite. */
export function MontageVisual({ id, stars }: { id: string; stars: number }) {
  const parts = finalParts(id);
  if (!parts) return null;
  const done = stars >= 1;
  return (
    <span className={`card-sch card-plaque${done ? " is-done" : ""}`}>
      {/* Photo de la scène 3D de l'établi, rendue d'avance par scripts/vignettes.cjs. Avant la réussite, la version
          déjà floutée dans l'image : rien à retirer dans l'inspecteur du navigateur. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={done ? "mini-3d" : "mini-flou"} src={`/etabli/vignettes/${done ? "" : "flou/"}${id}.jpg`} alt="" loading="lazy" draggable={false} />
    </span>
  );
}
