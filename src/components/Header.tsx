"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { Avatar } from "./Avatar";
import { XP_PER_LEVEL, levelOf, rankOf } from "@/lib/progress";

export function Header() {
  const { progress, loaded } = useProgress();
  const lv = levelOf(progress.xp);
  const pct = ((progress.xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100;
  const profile = progress.profile;
  return (
    <header className="top band">
      <div className="wrap">
        <Link href="/" className="logo">
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <rect width="34" height="34" rx="8" fill="#ffc21a" />
            <path d="M19 4 9 19h7l-2 11 11-16h-7z" fill="#12338a" />
          </svg>
          Ohmnia
        </Link>
        <nav className="topnav" aria-label="Navigation principale">
          <Link href="/">Parcours</Link>
          <Link href="/niveau/1">Niveau 1</Link>
        </nav>
        <div className="player">
          <span className="lvl">Niveau {lv}</span>
          <div>
            <div className="xpbar"><i style={{ width: `${pct}%` }} /></div>
            <div className="xptxt">{progress.xp} XP · {XP_PER_LEVEL - (progress.xp % XP_PER_LEVEL)} avant le niveau {lv + 1}</div>
          </div>
          {loaded && (
            <Link href="/profil" className="me" aria-label={profile ? `Mon profil, ${profile.name}` : "Créer mon profil"}>
              {profile ? (
                <>
                  <Avatar name={profile.name} color={profile.color} size={36} />
                  <span><b>{profile.name}</b><small>{rankOf(progress)}</small></span>
                </>
              ) : (
                <span className="create">Créer mon profil</span>
              )}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
