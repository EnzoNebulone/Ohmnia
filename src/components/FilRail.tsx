"use client";

import { useEffect, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { LEVELS, levelProgress } from "@/lib/progress";
import { levelOpen } from "@/lib/nextStep";
import { LAST_LEVEL, currentLevel } from "@/lib/parcours";

/**
 * Le fil léger du fil rouge, à gauche : une bulle par niveau.
 * Un clic fait défiler la grande route jusqu'à la porte du niveau ; la bulle du niveau à l'écran s'allume.
 */
export function FilRail() {
  const { progress } = useProgress();
  const lp = levelProgress(progress);
  const cur = currentLevel(progress);
  const [seen, setSeen] = useState(1);

  useEffect(() => {
    const onScroll = () => {
      let k = 1;
      for (let n = 1; n <= LAST_LEVEL; n++) {
        const el = document.getElementById(`niveau-${n}`);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) k = n;
      }
      setSeen(k);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (n: number) => {
    const el = document.getElementById(`niveau-${n}`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 170, behavior: "smooth" });
  };

  return (
    <nav className="fil-rail" aria-label="Aller à un niveau du fil rouge">
      <ol>
        {LEVELS.map((l, i) => {
          const n = i + 1;
          const built = n <= LAST_LEVEL;
          const pct = Math.round(lp[i] * 100);
          const state = !built ? "soon" : !levelOpen(progress, n) ? "locked" : pct >= 100 ? "done" : n === cur ? "current" : "open";
          return (
            <li key={l.name} data-state={state} data-here={built && seen === n ? "" : undefined}>
              <button
                type="button"
                className="fr-pin"
                disabled={!built}
                onClick={() => go(n)}
                style={{ "--p": `${pct * 3.6}deg` } as React.CSSProperties}
                title={`Niveau ${n} · ${l.name}${built ? ` · ${pct} %` : " · bientôt"}`}
                aria-label={`Niveau ${n}, ${l.name}`}
              >
                {built && <i>{n}</i>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
