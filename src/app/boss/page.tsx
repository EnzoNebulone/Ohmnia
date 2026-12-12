import { Suspense } from "react";
import { Attente } from "@/components/Attente";
import { Recueil } from "@/components/Recueil";
import { Garde } from "@/components/Garde";

export const metadata = { title: "Boss · Ohmnia" };

export default function Page() {
  return (
    <Suspense fallback={<Attente />}>
      <Garde partie="boss"><Recueil kind="boss" /></Garde>
    </Suspense>
  );
}
