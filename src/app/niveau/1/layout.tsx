import { Level1 } from "@/components/Level1";
import { Achievements } from "@/components/Achievements";

export const metadata = { title: "Niveau 1 · Fondamentaux · Ohmnia" };

/** Le niveau 1 garde son état (banc, missions) quand on change de section. */
export default function Niveau1Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="band">
        <div className="wrap">
          <Level1 />
          {children}
        </div>
      </main>
      <Achievements />
    </>
  );
}
