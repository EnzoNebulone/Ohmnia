import { Suspense } from "react";
import { ChallengesPage } from "@/components/challenges/Challenges";

export const metadata = { title: "Challenges · Ohmnia" };

export default function Challenges() {
  return (
    <main className="band">
      <div className="wrap">
        <Suspense>
          <ChallengesPage />
        </Suspense>
      </div>
    </main>
  );
}
