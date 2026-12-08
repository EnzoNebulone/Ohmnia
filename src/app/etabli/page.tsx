import { Suspense } from "react";
import { Hub } from "@/components/Hub";

export const metadata = { title: "Établi 3D · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Hub kind="etabli" />
    </Suspense>
  );
}
