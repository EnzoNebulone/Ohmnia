import { Suspense } from "react";
import { Attente } from "@/components/Attente";
import { Recueil } from "@/components/Recueil";

export const metadata = { title: "Cours · Ohmnia" };

export default function Page() {
  return (
    <Suspense fallback={<Attente />}>
      <Recueil kind="cours" />
    </Suspense>
  );
}
