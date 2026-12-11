import { notFound } from "next/navigation";
import Capture from "./Capture";

/** Page d'outil, seulement en développement : l'image de chaque boss, schéma et établi séparés par un éclair (scripts/vignettes.cjs). */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Capture />;
}
