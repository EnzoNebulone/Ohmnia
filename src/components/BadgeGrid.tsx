"use client";

import { formatDay } from "@/lib/progress";
import { BADGE_CATS, allBadges, type BadgeCat } from "@/lib/recompenses";
import { useProgress } from "./ProgressProvider";
import { ORDRE_RARETE, RARETES_BADGE, type RareteBadge } from "@/lib/rarete";

/** Le médaillon d'un badge : à la couleur de sa rareté quand il est gagné (bronze, argent, or, flamme), en contour sinon. */
export function BadgeIcon({ on, rarete = "epique" }: { on: boolean; rarete?: RareteBadge }) {
  const r = RARETES_BADGE[rarete];
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" className={on && rarete === "legendaire" ? "bd-flamme" : undefined}>
      <path d="M20 2l15 8v20l-15 8-15-8V10z" fill={on ? r.color : "none"} stroke={on ? r.dark : r.color} strokeOpacity={on ? 1 : 0.55} strokeWidth="2" />
      <path d="M22 9l-7 12h5l-2 10 8-13h-5z" fill={on ? r.ink : r.color} fillOpacity={on ? 1 : 0.55} />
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
      <div className="bd-raretes" aria-label={`${got} badges sur ${all.length}, par rareté`}>
        {ORDRE_RARETE.map((k) => {
          const de = all.filter((b) => b.rarete === k);
          return (
            <div key={k} className={`bd-rarete r-${k}`}>
              <BadgeIcon on rarete={k} />
              <b>{RARETES_BADGE[k].nom}</b>
              <span>{de.filter((b) => progress.badges.includes(b.id)).length}/{de.length}</span>
            </div>
          );
        })}
      </div>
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
                  <div key={b.id} className={`bd r-${b.rarete}${on ? "" : " off"}`}>
                    <BadgeIcon on={on} rarete={b.rarete} />
                    <div>
                      <em className="bd-rar">{RARETES_BADGE[b.rarete].nom}</em>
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
