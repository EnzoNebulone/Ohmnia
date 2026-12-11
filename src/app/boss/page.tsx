import { Suspense } from "react";
import { Recueil } from "@/components/Recueil";

export const metadata = { title: "Boss · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Recueil kind="boss" />
    </Suspense>
  );
}
