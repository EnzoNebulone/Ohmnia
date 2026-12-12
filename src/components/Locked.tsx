"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { setFilAt } from "@/lib/origine";
import { nextNode, type PathNode } from "@/lib/parcours";

export const Lock = () => (
  <svg className="lock" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
    <path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

/**
 * L'écran d'un contenu verrouillé (atteint en forçant l'adresse, par exemple) : un cadenas, « Verrouillé »,
 * ce qui l'ouvre, et un seul bouton qui ramène là où l'on en est sur le fil rouge.
 */
export function Locked({ reason, what }: { after?: PathNode; reason?: string; what: string }) {
  const { progress } = useProgress();
  const ici = nextNode(progress);
  return (
    <section className="locked-screen">
      <div className="locked-icon"><Lock /></div>
      <h2>Verrouillé</h2>
      <p className="locked-quoi">{what}</p>
      {reason && <p className="muted">{reason}.</p>}
      <Link className="btn pri big" href="/fil-rouge" onClick={() => { if (ici) setFilAt(ici.id); }}>Où j&apos;en suis sur le fil rouge →</Link>
    </section>
  );
}

/** Mention « se débloque après … » sur une carte verrouillée. */
export const LockedNote = ({ after, reason }: { after?: PathNode; reason?: string }) => (
  <span className="card-meta locked-note"><Lock /> {reason ?? `Après « ${after?.title} »`}</span>
);
