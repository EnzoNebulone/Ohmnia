import { Suspense } from "react";
import { Recueil } from "@/components/Recueil";

export const metadata = { title: "Cours · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Recueil kind="cours" />
    </Suspense>
  );
}
