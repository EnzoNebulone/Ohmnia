import { notFound } from "next/navigation";
import Capture from "./Capture";

/** Page d'outil, seulement en développement : rend chaque montage réussi dans la scène 3D (scripts/vignettes-etabli.cjs). */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Capture />;
}
