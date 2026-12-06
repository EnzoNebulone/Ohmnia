"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "./ProgressProvider";
import { LEVELS, levelProgress } from "@/lib/progress";
import { SECTIONS, nextStep, sectionOpen, sectionStatus } from "@/lib/nextStep";
import { Lock } from "./Locked";

/** Menu latéral : le fil rouge du parcours, chaque section à un clic. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { progress } = useProgress();
  const step = nextStep(progress);
  const l1 = Math.round(levelProgress(progress)[0] * 100);
  const inLevel1 = path.startsWith("/niveau/1");
  const section = SECTIONS.find((s) => path === s.href)?.id ?? (path === "/niveau/1" ? "atelier" : null);

  return (
    <nav className="sidebar" aria-label="Parcours">
      <Link href="/" className="logo" onClick={onNavigate}>
        <svg width="32" height="32" viewBox="0 0 34 34" aria-hidden="true">
          <rect width="34" height="34" rx="8" fill="#ffc700" />
          <path d="M19 4 9 19h7l-2 11 11-16h-7z" fill="#0f0f10" />
        </svg>
        Ohmnia
      </Link>

      <Link href={step.href} className="next" onClick={onNavigate}>
        <small>Prochaine étape</small>
        <b>{step.title}</b>
      </Link>

      <Link href="/" className={`nav-item${path === "/" ? " on" : ""}`} aria-current={path === "/" ? "page" : undefined} onClick={onNavigate}>
        Tableau de bord
      </Link>

      <p className="nav-title">Parcours</p>
      <ol className="nav-levels">
        {LEVELS.map((l, i) =>
          i === 0 ? (
            <li key={l.name} className="open">
              <Link href="/niveau/1/atelier" className={`nav-item level${inLevel1 ? " on" : ""}`} onClick={onNavigate}>
                <span className="lnum">1</span>
                <span className="lname">{l.name}</span>
                <span className="lpct">{l1} %</span>
              </Link>
              <ul className="nav-sub">
                {SECTIONS.map((s) => {
                  const st = sectionStatus(progress, s.id);
                  const on = section === s.id;
                  if (!sectionOpen(progress, s.id)) {
                    return (
                      <li key={s.id}>
                        <span className="nav-item sub is-locked" aria-disabled="true"><Lock /><span className="lname">{s.label}</span><span className="lpct">verrouillé</span></span>
                      </li>
                    );
                  }
                  return (
                    <li key={s.id}>
                      <Link href={s.href} className={`nav-item sub${on ? " on" : ""}`} aria-current={on ? "page" : undefined} onClick={onNavigate}>
                        <span className={`dot${st.ratio >= 1 ? " full" : st.ratio > 0 ? " half" : ""}`} aria-hidden="true" />
                        <span className="lname">{s.label}</span>
                        <span className="lpct">{st.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ) : (
            <li key={l.name} className="nav-item level locked" aria-disabled="true">
              <span className="lnum">{i + 1}</span>
              <span className="lname">{l.name}</span>
              <span className="lpct">verrouillé</span>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
