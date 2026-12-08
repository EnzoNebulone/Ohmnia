import { Suspense } from "react";
import { Hub } from "@/components/Hub";

export const metadata = { title: "Défis · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Hub kind="defis" />
    </Suspense>
  );
}
