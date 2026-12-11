import { Suspense } from "react";
import { Recueil } from "@/components/Recueil";

export const metadata = { title: "Défis · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Recueil kind="defis" />
    </Suspense>
  );
}
