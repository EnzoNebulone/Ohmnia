"use client";

import { useEffect, useMemo, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { disponible, type Dispo, type Partie } from "@/lib/disponible";

const OUVERT: Record<Partie, Dispo> = { cours: { open: true }, missions: { open: true }, defis: { open: true }, etabli: { open: true }, boss: { open: true }, revision: { open: true }, carnet: { open: true }, versus: { open: true } };

/**
 * L'état des grandes parties pour le joueur. Tant que la progression n'est pas chargée, rien n'est grisé
 * (pas de clignotement gris puis jaune). Le moteur du versus est lourd : il se charge à part, après coup.
 */
export function useDisponible(): Record<Partie, Dispo> {
  const { progress, loaded } = useProgress();
  const [versus, setVersus] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    if (!loaded || progress.sandbox) return;
    let vivant = true;
    import("@/engine/versus").then(({ acquis, canPlay, famillesOf }) => {
      const cartes = new Set(Object.keys(progress.composants ?? {}));
      const jeu = acquis(cartes, Object.entries(progress.lecons ?? {}).filter(([, n]) => n > 0).map(([ref]) => ref));
      if (vivant) setVersus(canPlay(jeu) && famillesOf(jeu).length > 0);
    }).catch(() => {});
    return () => { vivant = false; };
  }, [loaded, progress.sandbox, progress.composants, progress.lecons]);
  return useMemo(() => (loaded ? disponible(progress, versus) : OUVERT), [loaded, progress, versus]);
}
