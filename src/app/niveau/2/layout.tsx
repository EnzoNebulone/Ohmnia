import { Suspense } from "react";
import { Level2 } from "@/components/niveau2/Level2";

export const metadata = { title: "Niveau 2 · Sécurité et matériel · Ohmnia" };

export default function Niveau2Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="band">
      <div className="wrap">
        <Suspense>
          <Level2 />
        </Suspense>
        {children}
      </div>
    </main>
  );
}
