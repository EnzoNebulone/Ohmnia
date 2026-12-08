"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "./ProgressProvider";
import { LEVELS, levelProgress } from "@/lib/progress";
import { levelOpen, sectionOpen, sectionStatus, sectionsOf } from "@/lib/nextStep";
import { LAST_LEVEL, currentLevel } from "@/lib/parcours";
import { starsOfLevel } from "@/lib/recompenses";

const SHORT: Record<string, string> = { cours: "C", missions: "M", defi: "ϟ", etabli: "3D", boss: "☠" };

/**
 * Le petit fil du fil rouge, à gauche : un câble vertical où chaque niveau est une borne.
 * Replié, il ne montre que les bornes ; au survol (ou au focus), il s'ouvre par-dessus la page avec les noms.
 * Le niveau affiché (ou en cours) déroule ses sections : cours, missions, défi, établi 3D, boss.
 */
export function FilRail() {
  const path = usePathname();
  const { progress } = useProgress();
  const lp = levelProgress(progress);
  const cur = currentLevel(progress);
  const shown = Number(path.match(/^\/niveau\/(\d+)/)?.[1] ?? 0);
  const focus = shown || cur;

  return (
    <nav className="fil-rail" aria-label="Le fil rouge, niveau par niveau">
      <Link href="/fil-rouge" className={`fr-head${path === "/fil-rouge" ? " on" : ""}`} aria-current={path === "/fil-rouge" ? "page" : undefined}>
        <span className="fr-pin" aria-hidden="true">Ω</span>
        <span className="fr-lbl"><b>Fil rouge</b><small>toute la route</small></span>
      </Link>
      <ol>
        {LEVELS.map((l, i) => {
          const level = i + 1;
          const built = level <= LAST_LEVEL;
          const open = built && levelOpen(progress, level);
          const pct = Math.round(lp[i] * 100);
          const ring = { "--p": `${pct * 3.6}deg` } as React.CSSProperties;
          const state = !open ? "locked" : pct >= 100 ? "done" : level === cur ? "current" : "open";
          if (!open) {
            return (
              <li key={l.name} data-state={state}>
                <span className="fr-node" aria-disabled="true" title={`Niveau ${level} · ${l.name} (${built ? "verrouillé" : "bientôt"})`}>
                  <span className="fr-pin" style={ring}><i>{level}</i></span>
                  <span className="fr-lbl"><b>{l.name}</b><small>{built ? "verrouillé" : "bientôt"}</small></span>
                </span>
              </li>
            );
          }
          const secs = sectionsOf(level);
          const here = shown === level;
          return (
            <li key={l.name} data-state={state} data-here={here || undefined}>
              <Link href={secs[0].href} className="fr-node" aria-current={here ? "true" : undefined} title={`Niveau ${level} · ${l.name} · ${pct} %`}>
                <span className="fr-pin" style={ring}><i>{level}</i></span>
                <span className="fr-lbl"><b>{l.name}</b><small>Niveau {level} · {pct} %</small></span>
              </Link>
              {focus === level && (
                <ul className="fr-subs">
                  {[...secs, { id: "boss" as const, label: "Boss", href: `/niveau/${level}/boss` }].map((s) => {
                    const st = s.id === "boss" || s.id === "defi"
                      ? (({ stars, total }) => ({ ratio: total ? stars / total : 0, label: `${stars}/${total} ★` }))(starsOfLevel(progress, level, s.id))
                      : sectionStatus(progress, s.id, level);
                    const ok = s.id === "boss" || sectionOpen(progress, s.id, level);
                    const on = path === s.href;
                    const fill = st.ratio >= 1 ? "full" : st.ratio > 0 ? "half" : "";
                    return (
                      <li key={s.id}>
                        {ok ? (
                          <Link href={s.href} className={`fr-sub${on ? " on" : ""}`} aria-current={on ? "page" : undefined} data-fill={fill} title={`${s.label} · ${st.label}`}>
                            <span className="fr-dot">{SHORT[s.id]}</span>
                            <span className="fr-lbl"><b>{s.label}</b><small>{st.label}</small></span>
                          </Link>
                        ) : (
                          <span className="fr-sub is-locked" aria-disabled="true" title={`${s.label} · verrouillé`}>
                            <span className="fr-dot">{SHORT[s.id]}</span>
                            <span className="fr-lbl"><b>{s.label}</b><small>verrouillé</small></span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Une page du fil rouge : le petit fil à gauche, la page à droite. */
export function FilFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="fil-frame">
      <FilRail />
      <div className="fil-body">{children}</div>
    </div>
  );
}
