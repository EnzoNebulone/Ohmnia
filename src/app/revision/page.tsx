import { RevisionPage } from "@/components/Revision";

export const metadata = { title: "Révision du jour · Ohmnia" };

export default function Revision() {
  return (
    <main className="band">
      <div className="wrap">
        <RevisionPage />
      </div>
    </main>
  );
}
