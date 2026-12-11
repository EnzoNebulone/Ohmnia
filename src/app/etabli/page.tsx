import { Suspense } from "react";
import { Recueil } from "@/components/Recueil";

export const metadata = { title: "Établi 3D · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Recueil kind="etabli" />
    </Suspense>
  );
}
