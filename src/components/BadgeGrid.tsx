"use client";

import { BADGES, formatDay } from "@/lib/progress";
import { useProgress } from "./ProgressProvider";

export function BadgeIcon({ on }: { on: boolean }) {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 2l15 8v20l-15 8-15-8V10z" fill={on ? "#4f7b86" : "none"} stroke={on ? "#d7eef3" : "currentColor"} strokeWidth="2" />
      <path d="M22 9l-7 12h5l-2 10 8-13h-5z" fill={on ? "#d7eef3" : "currentColor"} />
    </svg>
  );
}

/** Tous les badges : obtenus en couleur avec leur date, les autres en grisé avec la façon de les obtenir. */
export function BadgeGrid() {
  const { progress } = useProgress();
  return (
    <div className="badges">
      {BADGES.map((b) => {
        const on = progress.badges.includes(b.id);
        const date = progress.badgeDates[b.id];
        return (
          <div key={b.id} className={`bd${on ? "" : " off"}`}>
            <BadgeIcon on={on} />
            <div>
              <b>{b.name}</b>
              <small>{on ? (date ? `Obtenu le ${formatDay(date)}` : "Obtenu") : b.description}</small>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Une date de certificat : AAAA-MM-JJ depuis la version 1.0, texte libre avant. */
export const certDate = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? formatDay(d) : d);
