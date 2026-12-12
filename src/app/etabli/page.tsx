import { Suspense } from "react";
import { Attente } from "@/components/Attente";
import { Recueil } from "@/components/Recueil";
import { Garde } from "@/components/Garde";

export const metadata = { title: "Établi 3D · Ohmnia" };

export default function Page() {
  return (
    <Suspense fallback={<Attente />}>
      <Garde partie="etabli"><Recueil kind="etabli" /></Garde>
    </Suspense>
  );
}
