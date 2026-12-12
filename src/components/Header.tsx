"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { Avatar } from "./Avatar";
import { Portrait } from "./boutique/Portrait";
import { monLook } from "@/lib/boutique";
import type { Progress } from "@/lib/progress";
import { titleOf } from "@/lib/progress";
import { currentLevel } from "@/lib/parcours";
import { fmtCr, solde } from "@/lib/credits";

/** Le logo d'Ohmnia : un Ω jaune sur une plaque noire, traversé d'un éclair. */
export function OhmLogo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="ohm-logo">
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#ffc700" />
      <rect x="4" y="4" width="32" height="32" rx="7.5" fill="#0f0f10" />
      <path
        d="M9.5 30.5h7v-3.2c-3.4-1.6-5.6-4.8-5.6-8.6 0-5.3 4-9.2 9.1-9.2s9.1 3.9 9.1 9.2c0 3.8-2.2 7-5.6 8.6v3.2h7"
        fill="none" stroke="#ffc700" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
      />
      <path d="M21.6 12.5 17.4 19.6h3.4l-1.6 6.1 5-8h-3.4z" fill="#ffc700" />
    </svg>
  );
}

/**
 * En-tête : le logo (retour à l'accueil) à gauche, la bourse puis le profil à droite.
 * Plus de menu latéral : l'accueil mène à tout, et le fil rouge a son propre petit fil de niveaux.
 */
export function Header() {
  const { progress, loaded, testMode, setTestMode } = useProgress();
  const t = titleOf(progress.xp);
  const profile = progress.profile;
  const level = currentLevel(progress);
  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="Ohmnia, accueil">
        <OhmLogo />
        <span>Ohmnia</span>
      </Link>
      {testMode && (
        <button className="test-chip" onClick={() => setTestMode(false)} title="Quitter le mode test : ta vraie progression revient">
          Mode test · quitter
        </button>
      )}
      {loaded && (
        <div className="top-right">
          <Link href="/boutique" className="wallet" title="Ta bourse : les crédits gagnés en versus. Clique pour ouvrir la boutique.">
            <span>{fmtCr(solde(progress))}</span>
          </Link>
          <Link
            href="/profil"
            className="me-card"
            aria-label={profile ? `Mon profil, ${profile.name}, niveau ${level}, ${t.name}` : "Créer mon profil"}
            title={t.next ? `${t.next.xp - progress.xp} XP avant « ${t.next.name} »` : t.motto}
          >
            <span className="me-txt">
              <small>Niveau {level} · {progress.xp.toLocaleString("fr-FR")} XP</small>
              <b>{t.name}</b>
              <span className="meter thin"><i style={{ width: `${t.ratio * 100}%` }} /></span>
            </span>
            {profile ? <TeteProfil progress={progress} /> : <span className="avatar ghost" aria-hidden="true">?</span>}
          </Link>
        </div>
      )}
    </header>
  );
}

/** La pastille du haut : la tête de ton personnage, cerclée de ta couleur ; tes initiales le temps qu'elle se dessine. */
function TeteProfil({ progress }: { progress: Progress }) {
  const p = progress.profile!;
  return (
    <span className="me-tete" style={{ borderColor: p.color }}>
      <Avatar name={p.name} color={p.color} size={42} />
      <Portrait look={monLook(progress)} />
    </span>
  );
}
