import { Suspense } from "react";
import { Attente } from "@/components/Attente";
import { Recueil } from "@/components/Recueil";

export const metadata = { title: "Missions · Ohmnia" };

export default function Page() {
  return (
    <Suspense fallback={<Attente />}>
      <Recueil kind="missions" />
    </Suspense>
  );
}
