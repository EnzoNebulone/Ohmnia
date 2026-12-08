"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { Avatar } from "./Avatar";
import { titleOf } from "@/lib/progress";
import { fmtCr, solde } from "@/lib/credits";

/** Barre du haut : titre et XP, et le seul accès au profil. */
export function Header({ onMenu, menuOpen }: { onMenu: () => void; menuOpen: boolean }) {
  const { progress, loaded, testMode, setTestMode } = useProgress();
  const t = titleOf(progress.xp);
  const pct = t.ratio * 100;
  const profile = progress.profile;
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenu} aria-expanded={menuOpen} aria-controls="sidebar">
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <span className="sr">Menu</span>
      </button>
      <div className="player">
        <span className="lvl">{t.name}</span>
        <div className="xpwrap">
          <div className="xpbar"><i style={{ width: `${pct}%` }} /></div>
          <div className="xptxt">{progress.xp} XP{t.next ? ` · ${t.next.xp - progress.xp} avant ${t.next.name}` : ""}</div>
        </div>
      </div>
      {loaded && <Link href="/boutique" className="wallet" title="Ta bourse : les crédits gagnés en versus, à dépenser en boutique">{fmtCr(solde(progress))}</Link>}
      {testMode && (
        <button className="test-chip" onClick={() => setTestMode(false)} title="Quitter le mode test : ta vraie progression revient">
          Mode test · quitter
        </button>
      )}
      {loaded && (
        <Link href="/profil" className="me" aria-label={profile ? `Mon profil, ${profile.name}` : "Créer mon profil"}>
          {profile ? (
            <>
              <span className="me-txt"><b>{profile.name}</b><small>{progress.xp} XP</small></span>
              <Avatar name={profile.name} color={profile.color} size={38} />
            </>
          ) : (
            <span className="create">Créer mon profil</span>
          )}
        </Link>
      )}
    </header>
  );
}
