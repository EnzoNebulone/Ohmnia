import { Introuvable } from "@/components/Locked";

export const metadata = { title: "Introuvable · Ohmnia" };

/** Toute adresse inconnue : l'écran « Introuvable », même allure que l'écran « Verrouillé », et le retour au fil rouge. */
export default function NotFound() {
  return (
    <main className="band">
      <Introuvable />
    </main>
  );
}
