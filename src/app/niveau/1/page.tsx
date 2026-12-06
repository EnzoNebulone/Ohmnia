import { Level1 } from "@/components/Level1";
import { Achievements } from "@/components/Achievements";

export const metadata = { title: "Niveau 1 · Fondamentaux · Ohmnia" };

export default function Niveau1() {
  return (
    <>
      <main className="band">
        <div className="wrap">
          <Level1 />
        </div>
      </main>
      <Achievements />
    </>
  );
}
