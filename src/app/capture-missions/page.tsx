import { notFound } from "next/navigation";
import Capture from "./Capture";

/** Page d'outil, seulement en développement : dessine chaque correction de mission pour en tirer la vignette floutée (scripts/vignettes.cjs). */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Capture />;
}
