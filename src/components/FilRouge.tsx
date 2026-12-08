"use client";

import { Chemin } from "./Chemin";
import { FilRail } from "./FilRail";
import { LAST_LEVEL } from "@/lib/parcours";
import { useEffect } from "react";
import { setOrigine } from "@/lib/origine";

const LEVEL_LIST = Array.from({ length: LAST_LEVEL }, (_, i) => i + 1);

/** Le fil rouge : rien que la grande route, de niveau en niveau, et le fil léger des niveaux à gauche. */
export function FilRouge() {
  useEffect(() => setOrigine({ href: "/fil-rouge", label: "Fil rouge" }), []);
  return (
    <main className="band">
      <div className="fil-frame">
        <FilRail />
        <section className="fil-body dash-fil" aria-label="Le fil rouge, de niveau en niveau">
          <Chemin levels={LEVEL_LIST} />
        </section>
      </div>
    </main>
  );
}
