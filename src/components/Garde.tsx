"use client";

import type { ReactNode } from "react";
import { useProgress } from "./ProgressProvider";
import { useDisponible } from "./useDisponible";
import { Locked } from "./Locked";
import { Attente } from "./Attente";
import type { Partie } from "@/lib/disponible";

const NOMS: Record<Partie, string> = {
  cours: "Cours", missions: "Missions", defis: "Défis", etabli: "Établi 3D", boss: "Boss",
  versus: "Versus", revision: "Révision", carnet: "Carnet d'erreurs",
};

/**
 * La garde d'une grande partie du site : tant que rien n'y est disponible (partie grisée dans la barre latérale
 * et sur l'accueil), son adresse tapée à la main mène à l'écran « Verrouillé », avec le retour au fil rouge.
 * Pendant le chargement de la progression, on attend : rien ne s'affiche avant de savoir.
 */
export function Garde({ partie, children }: { partie: Partie; children: ReactNode }) {
  const { loaded } = useProgress();
  const dispo = useDisponible()[partie];
  if (!loaded) return <Attente />;
  if (!dispo.open) return <main className="band"><Locked what={NOMS[partie]} reason={dispo.apres} /></main>;
  return <>{children}</>;
}
