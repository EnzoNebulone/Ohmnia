import { Suspense } from "react";
import { Attente } from "@/components/Attente";
import { Recueil } from "@/components/Recueil";
import { Garde } from "@/components/Garde";

export const metadata = { title: "Cours · Ohmnia" };

export default function Page() {
  return (
    <Suspense fallback={<Attente />}>
      <Garde partie="cours"><Recueil kind="cours" /></Garde>
    </Suspense>
  );
}
