import { Suspense } from "react";
import { Attente } from "@/components/Attente";
import { Recueil } from "@/components/Recueil";

export const metadata = { title: "Établi 3D · Ohmnia" };

export default function Page() {
  return (
    <Suspense fallback={<Attente />}>
      <Recueil kind="etabli" />
    </Suspense>
  );
}
