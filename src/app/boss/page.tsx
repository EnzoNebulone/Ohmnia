import { Suspense } from "react";
import { Hub } from "@/components/Hub";

export const metadata = { title: "Boss · Ohmnia" };

export default function Page() {
  return (
    <Suspense>
      <Hub kind="boss" />
    </Suspense>
  );
}
