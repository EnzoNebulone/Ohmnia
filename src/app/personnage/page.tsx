import { Suspense } from "react";
import { Editeur } from "@/components/perso/Editeur";

export const metadata = { title: "Mon personnage · Ohmnia" };

export default function PersonnagePage() {
  return (
    <main className="ed-page">
      <Suspense>
        <Editeur />
      </Suspense>
    </main>
  );
}
