import { Suspense } from "react";
import { Hub } from "@/components/Hub";

export const metadata = { title: "Missions · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Hub kind="missions" />
    </Suspense>
  );
}
