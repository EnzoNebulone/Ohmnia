import { Suspense } from "react";
import { Recueil } from "@/components/Recueil";

export const metadata = { title: "Missions · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Recueil kind="missions" />
    </Suspense>
  );
}
