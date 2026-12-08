import { Suspense } from "react";
import { Hub } from "@/components/Hub";

export const metadata = { title: "Cours · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Hub kind="cours" />
    </Suspense>
  );
}
