"use client";
/**
 * L'écran d'attente d'une scène 3D (établi, boutique, éditeur de personnage) : un anneau jaune qui tourne autour
 * du Ω, un titre et une barre qui balaie. Il couvre la scène tant qu'elle se prépare, puis s'efface en fondu.
 * Ses animations ne passent que par transform et opacity : elles restent fluides même quand la page calcule.
 */
import { useEffect, useState } from "react";

export function Chargement3D({ on, titre, sous, compact }: { on: boolean; titre: string; sous?: string; compact?: boolean }) {
  // Reste monté le temps du fondu de sortie, puis disparaît (plus aucune animation ne tourne).
  const [monte, setMonte] = useState(on);
  useEffect(() => {
    if (on) { setMonte(true); return; }
    const t = setTimeout(() => setMonte(false), 450);
    return () => clearTimeout(t);
  }, [on]);
  if (!on && !monte) return null;
  return (
    <div className={`load3d${on ? "" : " off"}${compact ? " compact" : ""}`} role="status" aria-live="polite" aria-hidden={!on}>
      <span className="load3d-mark" aria-hidden="true">
        <i className="load3d-ring" />
        <i className="load3d-ring b" />
        <b>Ω</b>
      </span>
      <strong>{titre}</strong>
      {sous && <small>{sous}</small>}
      <span className="load3d-bar" aria-hidden="true"><i /></span>
    </div>
  );
}
