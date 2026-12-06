"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { XP_PER_LEVEL, levelOf } from "@/lib/progress";

export function Header() {
  const { progress } = useProgress();
  const lv = levelOf(progress.xp);
  const pct = ((progress.xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100;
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
        <div className="player">
          <span className="lvl">Niveau {lv}</span>
          <div>
            <div className="xpbar"><i style={{ width: `${pct}%` }} /></div>
            <div className="xptxt">{progress.xp} XP · {XP_PER_LEVEL - (progress.xp % XP_PER_LEVEL)} avant le niveau {lv + 1}</div>
          </div>
          <span className="xptxt">Rang : {progress.certificates.niveau1 ? "Apprenti certifié" : "Apprenti"}</span>
        </div>
      </div>
    </header>
  );
}
