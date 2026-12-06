"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { BadgeGrid, certDate } from "./BadgeGrid";

export function Achievements() {
  const { progress, certCriteria } = useProgress();
  const cert = progress.certificates.niveau1;
  return (
    <section className="band" style={{ paddingTop: 0 }}>
      <div className="wrap lower">
        <div>
          <h2>Badges</h2>
          <BadgeGrid />
        </div>
        <div>
          <h2>Certification</h2>
          {cert ? (
            <div className="cert got">
              <h3>Certificat · Bases de l&apos;électricité</h3>
              <p>Délivré le {certDate(cert.date)}<br />Code de vérification {cert.code}</p>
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
          <p className="small" style={{ marginTop: 12 }}><Link href="/profil">Voir tout mon profil</Link></p>
        </div>
      </div>
    </section>
  );
}
