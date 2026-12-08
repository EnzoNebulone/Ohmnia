"use client";

import { formatDay } from "@/lib/progress";
import { BADGE_CATS, allBadges, type BadgeCat } from "@/lib/recompenses";
import { useProgress } from "./ProgressProvider";

export function BadgeIcon({ on }: { on: boolean }) {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 2l15 8v20l-15 8-15-8V10z" fill={on ? "#ffc700" : "none"} stroke={on ? "#ffc700" : "currentColor"} strokeWidth="2" />
      <path d="M22 9l-7 12h5l-2 10 8-13h-5z" fill={on ? "#0f0f10" : "currentColor"} />
    </svg>
  );
}

/** Tous les badges, par catégorie : obtenus en couleur avec leur date, les autres grisés avec leur avancement. */
export function BadgeGrid() {
  const { progress } = useProgress();
  const all = allBadges(progress);
  const got = all.filter((b) => progress.badges.includes(b.id)).length;
  return (
    <>
      <p className="muted">{got} badge{got > 1 ? "s" : ""} sur {all.length}.</p>
      {(Object.keys(BADGE_CATS) as BadgeCat[]).map((cat) => {
        const list = all.filter((b) => b.cat === cat);
        if (!list.length) return null;
        const n = list.filter((b) => progress.badges.includes(b.id)).length;
        return (
          <div key={cat} className="badge-cat">
            <h3>{BADGE_CATS[cat]} <small className="muted">{n}/{list.length}</small></h3>
            <div className="badges">
              {list.map((b) => {
                const on = progress.badges.includes(b.id);
                const date = progress.badgeDates[b.id];
                return (
                  <div key={b.id} className={`bd${on ? "" : " off"}`}>
                    <BadgeIcon on={on} />
                    <div>
                      <b>{b.name}</b>
                      <small>{on ? (date ? `Obtenu le ${formatDay(date)}` : "Obtenu") : b.description}</small>
                      {!on && b.prog && b.prog[1] > 1 && (
                        <span className="bd-prog"><span className="meter thin"><i style={{ width: `${(b.prog[0] / b.prog[1]) * 100}%` }} /></span><em>{b.prog[0]}/{b.prog[1]}</em></span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}

/** Une date de certificat : AAAA-MM-JJ depuis la version 1.0, texte libre avant. */
export const certDate = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? formatDay(d) : d);
