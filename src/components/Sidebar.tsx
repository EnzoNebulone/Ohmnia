"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "./ProgressProvider";
import { LEVELS, levelProgress, titleOf } from "@/lib/progress";
import { levelOpen, sectionOpen, sectionStatus, sectionsOf } from "@/lib/nextStep";
import { LAST_LEVEL, currentLevel } from "@/lib/parcours";
import { Lock } from "./Locked";
import { challengeStars, starsOfLevel } from "@/lib/recompenses";
import { nbOuvertes } from "@/lib/carnet";
import { revisionFaite } from "@/lib/revision";
import { fmtCr, solde } from "@/lib/credits";
import { nbCartes } from "@/lib/collection";
import { COMPOSANTS } from "@/content/composants";

/** Menu latéral : le fil rouge du parcours, chaque section à un clic. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { progress } = useProgress();
  const lp = levelProgress(progress);

  return (
    <nav className="sidebar" aria-label="Parcours">
      <Link href="/" className="logo" onClick={onNavigate}>
        <svg width="32" height="32" viewBox="0 0 34 34" aria-hidden="true">
          <rect width="34" height="34" rx="8" fill="#ffc700" />
          <path d="M19 4 9 19h7l-2 11 11-16h-7z" fill="#0f0f10" />
        </svg>
        Ohmnia
      </Link>

      {(() => {
        const t = titleOf(progress.xp);
        return (
          <Link href="/profil" className="side-title" onClick={onNavigate} title={t.next ? `${t.next.xp - progress.xp} XP avant « ${t.next.name} »` : t.motto}>
            <small>Titre · {progress.xp.toLocaleString("fr-FR")} XP</small>
            <b>{t.name}</b>
            <span className="meter thin"><i style={{ width: `${t.ratio * 100}%` }} /></span>
            {t.next && <em>Prochain : {t.next.name}</em>}
          </Link>
        );
      })()}

      <Link href="/" className={`nav-item${path === "/" ? " on" : ""}`} aria-current={path === "/" ? "page" : undefined} onClick={onNavigate}>
        Tableau de bord
      </Link>
      <Link href="/challenges" className={`nav-item${path.startsWith("/challenges") ? " on" : ""}`} aria-current={path.startsWith("/challenges") ? "page" : undefined} onClick={onNavigate}>
        <span className="lname">Challenges</span>
        <span className="lpct">{(({ stars, total }) => `${stars}/${total} ★`)(challengeStars(progress))}</span>
      </Link>
      <Link href="/versus" className={`nav-item${path.startsWith("/versus") ? " on" : ""}`} aria-current={path.startsWith("/versus") ? "page" : undefined} onClick={onNavigate}>
        <span className="lname">Versus</span>
        <span className="lpct">{fmtCr(solde(progress))}</span>
      </Link>
      <Link href="/boutique" className={`nav-item${path.startsWith("/boutique") ? " on" : ""}`} aria-current={path.startsWith("/boutique") ? "page" : undefined} onClick={onNavigate}>
        <span className="lname">Boutique</span>
        <span className="lpct">{progress.avatar?.owned.length ?? 0} achat{(progress.avatar?.owned.length ?? 0) > 1 ? "s" : ""}</span>
      </Link>
      <Link href="/revision" className={`nav-item${path.startsWith("/revision") ? " on" : ""}`} aria-current={path.startsWith("/revision") ? "page" : undefined} onClick={onNavigate}>
        <span className="lname">Révision du jour</span>
        {revisionFaite(progress) ? <span className="lpct">faite ✓</span> : <span className="lpct hot">à faire</span>}
      </Link>
      <Link href="/carnet" className={`nav-item${path.startsWith("/carnet") ? " on" : ""}`} aria-current={path.startsWith("/carnet") ? "page" : undefined} onClick={onNavigate}>
        <span className="lname">Carnet d&apos;erreurs</span>
        {(() => { const n = nbOuvertes(progress); return <span className={`lpct${n ? " hot" : ""}`}>{n ? `${n} à revoir` : "à jour"}</span>; })()}
      </Link>
      <Link href="/collection" className={`nav-item${path.startsWith("/collection") ? " on" : ""}`} aria-current={path.startsWith("/collection") ? "page" : undefined} onClick={onNavigate}>
        <span className="lname">Collection</span>
        <span className="lpct">{nbCartes(progress)}/{COMPOSANTS.length}</span>
      </Link>

      <p className="nav-title">Parcours</p>
      <ol className="nav-levels">
        {LEVELS.map((l, i) => {
          const level = i + 1;
          const base = `/niveau/${level}`;
          const built = level <= LAST_LEVEL;
          if (!built || !levelOpen(progress, level)) {
            return (
              <li key={l.name} className="nav-item level locked" aria-disabled="true">
                <span className="lnum">{level}</span>
                <span className="lname">{l.name}</span>
                <span className="lpct">{built ? "verrouillé" : "bientôt"}</span>
              </li>
            );
          }
          const inLevel = path.startsWith(base);
          const sections = sectionsOf(level);
          const section = sections.find((s) => path === s.href)?.id ?? (path === base ? sections[0].id : null);
          return (
            <li key={l.name} className="open">
              <Link href={sections[0].href} className={`nav-item level${inLevel ? " on" : ""}`} onClick={onNavigate}>
                <span className="lnum">{level}</span>
                <span className="lname">{l.name}</span>
                <span className="lpct">{Math.round(lp[i] * 100)} %</span>
              </Link>
              {(inLevel || currentLevel(progress) === level) && (
                <ul className="nav-sub">
                  {sections.map((s) => {
                    const st = s.id === "defi" ? (({ stars, total }) => ({ ratio: total ? stars / total : 0, label: `${stars}/${total} ★` }))(starsOfLevel(progress, level, "defi")) : sectionStatus(progress, s.id, level);
                    const on = section === s.id;
                    if (!sectionOpen(progress, s.id, level)) {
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
                  <li>
                    {(() => {
                      const bc = starsOfLevel(progress, level, "boss");
                      const on = path === `${base}/boss`;
                      return (
                        <Link href={`${base}/boss`} className={`nav-item sub boss${on ? " on" : ""}`} aria-current={on ? "page" : undefined} onClick={onNavigate}>
                          <span className={`dot${bc.stars >= bc.total ? " full" : bc.stars > 0 ? " half" : ""}`} aria-hidden="true" />
                          <span className="lname">Boss</span>
                          <span className="lpct">{bc.stars}/{bc.total} ★</span>
                        </Link>
                      );
                    })()}
                  </li>
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
