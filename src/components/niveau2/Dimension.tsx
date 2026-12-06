"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { circuitVariant } from "@/engine/variant";
import { useProgress } from "../ProgressProvider";
import { Rich, Stars, fr } from "../niveau1/ui";
import { LockedNote } from "../Locked";
import { MISSIONS_2 } from "@/content/niveau-2/missions";
import { CALIBRES, RCDS, SECTIONS, checkCircuit, dropLimit, gradeCircuit, minimalSection, type CircuitChoice, type CircuitMission, type Rcd, type Section } from "@/engine/circuitDim";
import { access } from "@/lib/parcours";

/** Les missions du niveau 2 : un client, un appareil, un câble à dimensionner. */
export function DimensionList() {
  const { progress } = useProgress();
  const next = MISSIONS_2.find((m) => (progress.missions[m.id] ?? 0) < 2 && access(progress, "mission", m.id).open)?.id;
  return (
    <section className="pick">
      <header className="pick-head">
        <h2>Missions</h2>
        <p className="muted">Un client, un appareil, une distance. Choisis la section du câble, le disjoncteur et le différentiel, puis mets le circuit en service.</p>
      </header>
      <ul className="cards">
        {MISSIONS_2.map((m, i) => {
          const a = access(progress, "mission", m.id);
          const stars = progress.missions[m.id] ?? 0;
          if (!a.open) {
            return (
              <li key={m.id}>
                <div className="card is-locked" aria-disabled="true">
                  <span className="card-top"><span className="card-num">{i + 1}</span></span>
                  <b className="card-title">{m.title}</b>
                  <span className="muted small">{m.client}</span>
                  <LockedNote after={a.after} reason={a.reason} />
                </div>
              </li>
            );
          }
          return (
            <li key={m.id}>
              <Link href={`/niveau/2/missions?m=${m.id}`} className={`card${m.id === next ? " hot" : ""}`}>
                <span className="card-top">
                  <span className="card-num">{i + 1}</span>
                  {m.id === next ? <span className="tag">À faire</span> : <Stars n={stars} />}
                </span>
                <b className="card-title">{m.title}</b>
                <span className="muted small">{m.client}</span>
                <span className="card-meta">{m.load} · {m.length} m</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type Result = { checks: ReturnType<typeof checkCircuit>; ok: boolean; stars: number; oversized: boolean };

/** Une mission se rejoue autant qu'on veut : chaque nouvel essai change la longueur du câble et repart de zéro. */
export function DimensionView({ m: base }: { m: CircuitMission }) {
  const { progress, loaded } = useProgress();
  const [run, setRun] = useState<{ m: CircuitMission; failed: number; n: number } | null>(null);
  useEffect(() => {
    if (loaded) setRun((r) => r ?? { m: (progress.tries[base.id] ?? 0) > 0 || (progress.missions[base.id] ?? 0) > 0 ? circuitVariant(base) : base, failed: 0, n: 1 });
  }, [loaded, base, progress.tries, progress.missions]);
  if (!run) return null;
  return (
    <DimensionRun
      key={run.n} m={run.m} n={run.n} failed={run.failed}
      onFail={() => setRun((r) => r && { ...r, failed: r.failed + 1 })}
      onReplay={() => setRun((r) => ({ m: circuitVariant(base), failed: 0, n: (r?.n ?? 0) + 1 }))}
    />
  );
}

function DimensionRun({ m, n, failed, onFail, onReplay }: { m: CircuitMission; n: number; failed: number; onFail: () => void; onReplay: () => void }) {
  const { progress, update, award, badge, bump } = useProgress();
  const [section, setSection] = useState<Section | null>(null);
  const [calibre, setCalibre] = useState<number | null>(null);
  const [rcd, setRcd] = useState<Rcd | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const ready = section !== null && calibre !== null && rcd !== null;
  const nextMission = MISSIONS_2[MISSIONS_2.findIndex((x) => x.id === m.id) + 1];

  const pick = <T,>(set: (v: T) => void) => (v: T) => { set(v); setResult(null); };

  const commission = () => {
    if (!ready) return;
    const c: CircuitChoice = { section, calibre, rcd };
    const checks = checkCircuit(m, c);
    const g = gradeCircuit(m, c, failed);
    setResult({ checks, ...g });
    bump("missionAttempts");
    if (!g.ok) {
      onFail();
      update((p) => ({ ...p, tries: { ...p.tries, [m.id]: (p.tries[m.id] ?? 0) + 1 } }));
      return;
    }
    const prev = progress.missions[m.id] ?? 0;
    update((p) => ({ ...p, missions: { ...p.missions, [m.id]: Math.max(p.missions[m.id] ?? 0, g.stars) } }));
    if (g.stars > prev) award((g.stars - prev) * 30, `mission ${m.title}`);
    if (g.stars === 3) badge("dimension");
  };

  const state = result === null ? "idle" : result.ok ? "ok" : "ko";
  const firstKo = result?.checks.find((c) => !c.ok);

  return (
    <div className="dim">
      <div className="dim-stage">
        <Link href="/niveau/2/missions" className="back">← Toutes les missions</Link>
        <p className="kicker">{m.client} · essai {n} · record <Stars n={progress.missions[m.id] ?? 0} /></p>
        <h2>{m.title}</h2>
        <p className="lead">{m.brief}</p>
        <Plan m={m} section={section} calibre={calibre} rcd={rcd} state={state} />
        <dl className="dim-facts">
          <div><dt>Appareil</dt><dd>{m.load}</dd></div>
          <div><dt>Longueur</dt><dd>{m.length} m</dd></div>
          <div><dt>Usage</dt><dd>{m.usage === "eclairage" ? "Éclairage (ΔU ≤ 3 %)" : `Autre usage (ΔU ≤ ${dropLimit(m)} %)`}</dd></div>
        </dl>
        <details className="tips">
          <summary>Indices</summary>
          <ul>{m.tips.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>
        </details>
      </div>

      <aside className="dim-panel">
        <h3>1. Section du câble</h3>
        <div className="seg">{SECTIONS.map((s) => <button key={s} aria-pressed={section === s} onClick={() => pick(setSection)(s)}>{fr(s, 1)} mm²</button>)}</div>
        <h3>2. Disjoncteur</h3>
        <div className="seg">{CALIBRES.map((c) => <button key={c} aria-pressed={calibre === c} onClick={() => pick(setCalibre)(c)}>{c} A</button>)}</div>
        <h3>3. Différentiel</h3>
        <div className="seg col">{RCDS.map((r) => <button key={r} aria-pressed={rcd === r} onClick={() => pick(setRcd)(r)}>{r}</button>)}</div>
        <button className="btn pri big" disabled={!ready} onClick={commission}>Mettre en service</button>

        {result && (
          <div className={`dim-result ${result.ok ? "ok" : "ko"}`} role="status">
            {result.ok ? (
              <>
                <p className="st ok"><Stars n={result.stars} /> Circuit conforme, en service.</p>
                {result.oversized && <p className="small">Ça marche, mais {fr(minimalSection(m) ?? 0, 1)} mm² suffisait : un câble plus gros coûte plus cher et se pose moins bien.</p>}
                {failed > 0 && !result.oversized && <p className="small">Juste ! Une étoile de moins pour l'essai raté avant.</p>}
              </>
            ) : (
              <p className="st bad">{consequence(firstKo?.label ?? "")}</p>
            )}
            <ul className="checks">
              {result.checks.map((c) => (
                <li key={c.label} className={c.ok ? "ok" : "ko"}><b>{c.ok ? "✓" : "✗"} {c.label}</b><span>{c.why}</span></li>
              ))}
            </ul>
            <p className="small muted">{m.ibHow}.</p>
            {result.ok && (
              <button className={`btn${result.stars < 3 ? " pri" : ""}`} onClick={onReplay}>
                {result.stars < 3 ? "Rejouer avec une autre longueur, pour les 3 étoiles" : "Rejouer avec une autre longueur"}
              </button>
            )}
            {result.ok && nextMission && access(progress, "mission", nextMission.id).open && (
              <Link className="btn pri" href={`/niveau/2/missions?m=${nextMission.id}`}>Mission suivante : {nextMission.title} →</Link>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

function consequence(label: string): string {
  if (label.startsWith("Section")) return "Le contrôleur refuse le circuit : la section n'est pas conforme.";
  if (label.includes("Ib ≤ In")) return "Clac ! Le disjoncteur saute dès que l'appareil démarre.";
  if (label.includes("protège le câble")) return "Le câble chauffe sous la charge et rien ne coupe : risque d'incendie.";
  if (label.startsWith("Chute")) return "Au bout du câble, la tension est trop basse : l'appareil fonctionne mal.";
  return "Le circuit n'est pas protégé comme il faut.";
}

/** Le schéma du circuit : tableau, câble, appareil. Il réagit à la mise en service. */
function Plan({ m, section, calibre, rcd, state }: { m: CircuitMission; section: Section | null; calibre: number | null; rcd: Rcd | null; state: "idle" | "ok" | "ko" }) {
  const wire = state === "ok" ? "#4fd685" : state === "ko" ? "#ff5a4a" : "#9a9aa0";
  return (
    <svg className={`plan ${state}`} viewBox="0 0 640 220" role="img" aria-label={`Tableau, ${m.length} m de câble, ${m.load}`}>
      <rect x="16" y="30" width="150" height="160" rx="12" fill="#1a1a1c" stroke="#2e2e33" strokeWidth="2" />
      <text x="91" y="56" textAnchor="middle" fill="#9a9aa0" fontSize="14">Tableau</text>
      <rect x="40" y="70" width="44" height="80" rx="6" fill="#f2f2f2" />
      <text x="62" y="118" textAnchor="middle" fill="#0f0f10" fontSize="11" fontWeight="700">{rcd ? (rcd === "Aucun" ? "—" : rcd.split(" ").slice(0, 2).join(" ")) : "?"}</text>
      <text x="62" y="168" textAnchor="middle" fill="#9a9aa0" fontSize="11">différentiel</text>
      <rect x="98" y="70" width="44" height="80" rx="6" fill="#f2f2f2" />
      <text x="120" y="118" textAnchor="middle" fill="#0f0f10" fontSize="14" fontWeight="700">{calibre ? `${calibre} A` : "?"}</text>
      <text x="120" y="168" textAnchor="middle" fill="#9a9aa0" fontSize="11">disjoncteur</text>
      <path d="M166 110 C 260 110, 300 150, 380 150 S 470 110, 494 110" fill="none" stroke={wire} strokeWidth={section ? 3 + section : 4} strokeLinecap="round" className="plan-wire" />
      <text x="330" y="196" textAnchor="middle" fill="#f2f2f2" fontSize="15">{m.length} m · {section ? `${fr(section, 1)} mm²` : "section ?"}</text>
      <rect x="494" y="60" width="130" height="100" rx="12" fill={state === "ok" ? "#1f3a29" : state === "ko" ? "#3a1f1f" : "#1a1a1c"} stroke={state === "ok" ? "#4fd685" : state === "ko" ? "#ff5a4a" : "#2e2e33"} strokeWidth="2" />
      <text x="559" y="100" textAnchor="middle" fill="#f2f2f2" fontSize="13" fontWeight="700">{m.title.split(" ")[0]}</text>
      <text x="559" y="124" textAnchor="middle" fill="#9a9aa0" fontSize="12">{state === "idle" ? "Ib = ?" : `Ib = ${fr(m.ib, 1)} A`}</text>
      <text x="559" y="146" textAnchor="middle" fill={state === "ok" ? "#4fd685" : state === "ko" ? "#ff5a4a" : "#9a9aa0"} fontSize="12">{state === "ok" ? "En service" : state === "ko" ? "Défaut" : "Hors service"}</text>
    </svg>
  );
}
