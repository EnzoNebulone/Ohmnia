"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { nextStep } from "@/lib/nextStep";
import type { PathNode } from "@/lib/parcours";

export const Lock = () => (
  <svg className="lock" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
    <path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

/** Écran affiché sur un contenu pas encore débloqué. */
export function Locked({ after, reason, what }: { after: PathNode; reason?: string; what: string }) {
  const { progress } = useProgress();
  const step = nextStep(progress);
  return (
    <section className="locked-screen">
      <div className="locked-icon"><Lock /></div>
      <h2>{what} est encore verrouillé</h2>
      <p className="muted">{reason ? `${reason}.` : <>Il se débloque quand tu valides l&apos;étape « {after.title} ».</>}</p>
      <Link className="btn pri big" href={step.href}>Reprendre : {step.title} →</Link>
    </section>
  );
}

/** Mention « se débloque après … » sur une carte verrouillée. */
export const LockedNote = ({ after, reason }: { after?: PathNode; reason?: string }) => (
  <span className="card-meta locked-note"><Lock /> {reason ?? `Après « ${after?.title} »`}</span>
);
