import { Boutique } from "@/components/boutique/Boutique";

export const metadata = { title: "Boutique · Ohmnia" };

export default function BoutiquePage() {
  return (
    <main className="band">
      <div className="wrap">
        <Boutique />
      </div>
    </main>
  );
}
