"use client";

import { useMemo } from "react";
import { useProgress } from "./ProgressProvider";
import { disponible, type Dispo, type Partie } from "@/lib/disponible";

const OUVERT: Record<Partie, Dispo> = { cours: { open: true }, missions: { open: true }, defis: { open: true }, etabli: { open: true }, boss: { open: true }, revision: { open: true }, carnet: { open: true } };

/**
 * L'état des grandes parties pour le joueur. Tant que la progression n'est pas chargée, rien n'est grisé
 * (pas de clignotement gris puis jaune).
 */
export function useDisponible(): Record<Partie, Dispo> {
  const { progress, loaded } = useProgress();
  return useMemo(() => (loaded ? disponible(progress) : OUVERT), [loaded, progress]);
}
