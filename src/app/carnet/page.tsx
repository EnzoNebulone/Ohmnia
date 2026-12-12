import { Garde } from "@/components/Garde";
import { CarnetPage } from "@/components/Carnet";

export const metadata = { title: "Carnet d'erreurs · Ohmnia" };

export default function Carnet() {
  return (
    <Garde partie="carnet">
      <main className="band">
        <div className="wrap">
          <CarnetPage />
        </div>
      </main>
    </Garde>
  );
}
