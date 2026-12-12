import { Garde } from "@/components/Garde";
import { RevisionPage } from "@/components/Revision";

export const metadata = { title: "Révision du jour · Ohmnia" };

export default function Revision() {
  return (
    <Garde partie="revision">
      <main className="band">
        <div className="wrap">
          <RevisionPage />
        </div>
      </main>
    </Garde>
  );
}
