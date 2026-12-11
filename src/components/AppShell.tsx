"use client";

import type { ReactNode } from "react";
import { Header } from "./Header";
import { EnHaut } from "./EnHaut";

/** La coque : l'en-tête en haut, la page dessous, sur toute la largeur. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <Header />
      <div className="main-col">{children}</div>
      <EnHaut />
    </div>
  );
}
