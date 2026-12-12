import { Suspense } from "react";
import { Attente } from "@/components/Attente";
import { notFound } from "next/navigation";
import { Level } from "@/components/Level";
import { LEVELS } from "@/lib/progress";
import { LAST_LEVEL } from "@/lib/parcours";

export const dynamicParams = false;
export function generateStaticParams() {
  return Array.from({ length: LAST_LEVEL }, (_, i) => ({ n: String(i + 1) }));
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  return { title: `Niveau ${n} · ${LEVELS[n - 1]?.name ?? ""} · Ohmnia` };
}

/** Un niveau garde son état (missions, établi) quand on change de section. */
export default async function NiveauLayout({ children, params }: { children: React.ReactNode; params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  if (!(n >= 1 && n <= LAST_LEVEL)) notFound();
  return (
    <main className="band">
      <div className="wrap">
        <Suspense fallback={<Attente />}>
          <Level level={n} />
        </Suspense>
        {children}
      </div>
    </main>
  );
}
