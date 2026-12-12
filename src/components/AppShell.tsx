"use client";

import { Suspense, type ReactNode } from "react";
import { Header } from "./Header";
import { EnHaut } from "./EnHaut";
import { BarreLaterale } from "./BarreLaterale";
import { BarreNavigation } from "./BarreNavigation";

/** La coque : l'en-tête en haut, puis la barre latérale (absente de l'accueil) et la page. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <Suspense><BarreNavigation /></Suspense>
      <Header />
      <div className="shell-corps">
        <BarreLaterale />
        <div className="main-col">{children}</div>
      </div>
      <EnHaut />
    </div>
  );
}
