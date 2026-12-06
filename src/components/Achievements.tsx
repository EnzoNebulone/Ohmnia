"use client";

import { useProgress } from "./ProgressProvider";
import { BADGES } from "@/lib/progress";

export function Achievements() {
  const { progress, certCriteria } = useProgress();
  const cert = progress.certificates.niveau1;
  return (
    <section className="band" style={{ paddingTop: 0 }}>
      <div className="wrap lower">
        <div>
          <h2>Badges</h2>
          <div className="badges">
            {BADGES.map((b) => {
              const on = progress.badges.includes(b.id);
              return (
                <div key={b.id} className={`bd${on ? "" : " off"}`}>
                  <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
                    <path d="M20 2l15 8v20l-15 8-15-8V10z" fill={on ? "#ffc21a" : "none"} stroke={on ? "#c18f00" : "currentColor"} strokeWidth="2" />
                    <path d="M22 9l-7 12h5l-2 10 8-13h-5z" fill={on ? "#12338a" : "currentColor"} />
                  </svg>
                  <div><b>{b.name}</b><small>{b.description}</small></div>
                </div>
              );
            })}
          </div>
        </div>
        <div>
          <h2>Certification</h2>
          {cert ? (
            <div className="cert got">
              <h3>Certificat · Bases de l&apos;électricité</h3>
              <p>Délivré le {cert.date}<br />Code de vérification {cert.code}</p>
              <p className="small">Certificat interne à Ohmnia : il ne remplace ni un diplôme ni une habilitation électrique.</p>
            </div>
          ) : (
            <div className="cert">
              <h3>Bases de l&apos;électricité</h3>
              <p className="muted">Débloque le niveau 2 · Sécurité et matériel.</p>
              <ul>
                {certCriteria.map((c) => (
                  <li key={c.label}>{c.ok ? "✓" : "○"} {c.label} <span className="muted">({c.detail})</span></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
