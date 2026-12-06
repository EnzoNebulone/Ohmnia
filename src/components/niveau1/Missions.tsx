"use client";

import Link from "next/link";
import { useProgress } from "../ProgressProvider";
import { E12 } from "@/engine/e12";
import { LEDS } from "@/engine/leds";
import { gradeMission, type Grade, type Mission } from "@/engine/mission";
import { MISSIONS } from "@/content/niveau-1";
import { ResistorPicker, Stars, fr } from "./ui";
import { access } from "@/lib/parcours";
import { LockedNote } from "../Locked";
import { CONCEPTIONS } from "@/engine/schema";

/** Toutes les missions du niveau, en cartes : un clic ouvre la mission en plein écran. */
export function MissionList() {
  const { progress } = useProgress();
  const next = MISSIONS.find((m) => (progress.missions[m.id] ?? 0) < 2)?.id;
  return (
    <section className="pick">
      <header className="pick-head">
        <h2>Missions</h2>
        <p className="muted">Un client, un besoin, un banc. Calcule la bonne résistance avant de mettre sous tension.</p>
      </header>
      <ul className="cards">
        {MISSIONS.map((m, i) => {
          const stars = progress.missions[m.id] ?? 0;
          const a = access(progress, "mission", m.id);
          if (!a.open) {
            return (
              <li key={m.id}>
                <div className="card is-locked" aria-disabled="true">
                  <span className="card-top"><span className="card-num">{i + 1}</span></span>
                  <b className="card-title">{m.title}</b>
                  <span className="muted small">{m.client}</span>
                  <LockedNote after={a.after} />
                </div>
              </li>
            );
          }
          return (
            <li key={m.id}>
              <Link href={`/niveau/1/missions?m=${m.id}`} className={`card${m.id === next ? " hot" : ""}`}>
                <span className="card-top">
                  <span className="card-num">{i + 1}</span>
                  {m.id === next ? <span className="tag">À faire</span> : <Stars n={stars} />}
                </span>
                <b className="card-title">{m.title}</b>
                <span className="muted small">{m.client}</span>
                <span className="card-meta">{m.setup.volts} V · {m.setup.ledCount > 1 ? `${m.setup.ledCount} × ` : ""}LED {LEDS[m.setup.ledColor].name.toLowerCase()} · {m.target.minMilliamps} à {m.target.maxMilliamps} mA</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <header className="pick-head">
        <h2>Concevoir le schéma</h2>
        <p className="muted">Une feuille blanche et un cahier des charges : tu dessines tout le schéma, de la pile au dernier fil, puis tu le mets sous tension.</p>
      </header>
      <ul className="cards">
        {CONCEPTIONS.map((m, i) => {
          const stars = progress.missions[m.id] ?? 0;
          const a = access(progress, "mission", m.id);
          const v = m.variants[0];
          if (!a.open) {
            return (
              <li key={m.id}>
                <div className="card is-locked" aria-disabled="true">
                  <span className="card-top"><span className="card-num">{i + 1}</span></span>
                  <b className="card-title">{m.title}</b>
                  <span className="muted small">{m.client}</span>
                  <LockedNote after={a.after} />
                </div>
              </li>
            );
          }
          return (
            <li key={m.id}>
              <Link href={`/niveau/1/missions?m=${m.id}`} className="card">
                <span className="card-top"><span className="card-num">{i + 1}</span><Stars n={stars} /></span>
                <b className="card-title">{m.title}</b>
                <span className="muted small">{m.client}</span>
                <span className="card-meta">{m.specs(v)[0]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function MissionPanel(props: {
  m: Mission; run: { tries: number; n: number }; onTry: () => void; onReplay: () => void; ri: number; setRi: (ri: number) => void;
  reversed: boolean; toggleRev: () => void; grade: Grade | null; setGrade: (g: Grade) => void;
}) {
  const { progress, update, award, badge, bump } = useProgress();
  const { m } = props;
  const led = LEDS[m.setup.ledColor];
  const idx = MISSIONS.findIndex((x) => x.id === m.id);
  const nextMission = MISSIONS[idx + 1];

  const test = () => {
    // La 3e étoile se gagne au premier essai de l'essai en cours : rejouer donne une nouvelle chance, avec d'autres valeurs.
    const tryNumber = props.run.tries + 1;
    props.onTry();
    const g = gradeMission(m, { ohms: E12[props.ri], reversed: props.reversed, tryNumber });
    props.setGrade(g);
    const prev = progress.missions[m.id] ?? 0;
    const missions = { ...progress.missions, [m.id]: Math.max(prev, g.stars) };
    update((p) => ({ ...p, tries: { ...p.tries, [m.id]: (p.tries[m.id] ?? 0) + 1 }, missions: { ...p.missions, [m.id]: Math.max(p.missions[m.id] ?? 0, g.stars) } }));
    if (g.stars > prev) award((g.stars - prev) * m.xpPerStar, `mission ${m.title}`);
    if (g.stars >= 1) badge("lumiere");
    if (g.stars === 3) badge("parfait");
    bump("missionAttempts");
    if (g.reading.burnt) {
      badge("grille");
      bump("ledsBurnt");
    }
    if (MISSIONS.every((x) => (missions[x.id] ?? 0) >= 2)) badge("mainsure");
  };

  return (
    <>
      <Link href="/niveau/1/missions" className="back">← Toutes les missions</Link>
      <div className="brief">
        <p className="kicker">Mission {idx + 1} sur {MISSIONS.length} · essai {props.run.n} · record <Stars n={progress.missions[m.id] ?? 0} /></p>
        <h2>{m.title}</h2>
        <p className="muted small">Client : {m.client}</p>
        <p>{m.brief}</p>
        <dl className="spec">
          <dt>Source</dt><dd>{m.setup.volts} V</dd>
          <dt>LED</dt><dd>{m.setup.ledCount > 1 ? `${m.setup.ledCount} × ` : ""}{led.name} (Uf {fr(led.forwardVolts, 1)} V)</dd>
          <dt>Courant visé</dt><dd>{m.target.minMilliamps} à {m.target.maxMilliamps} mA</dd>
          <dt>Résistance</dt><dd>{fr(m.resistorWatts, 2)} W, série E12</dd>
        </dl>
      </div>
      <ResistorPicker ri={props.ri} onChange={props.setRi} />
      <div className="ctl seg">
        <button aria-pressed={props.reversed} onClick={props.toggleRev}>Retourner la LED</button>
        <button className="btn pri" onClick={test}>Mettre sous tension</button>
      </div>
      {props.grade ? (
        <div className={`st ${props.grade.stars >= 2 ? "ok" : props.grade.stars ? "warn" : "bad"}`}>
          <Stars n={props.grade.stars} />
          <br />
          {props.grade.message}
        </div>
      ) : (
        <div className="st warn">Calcule ta résistance, puis mets sous tension.</div>
      )}
      {props.grade && (
        <button className={`btn big${props.grade.stars < 3 ? " pri" : ""}`} onClick={props.onReplay}>
          {props.grade.stars < 3 ? "Rejouer avec d'autres valeurs, pour les 3 étoiles" : "Rejouer avec d'autres valeurs"}
        </button>
      )}
      {props.grade && props.grade.stars >= 2 && nextMission && access(progress, "mission", nextMission.id).open && (
        <Link className="btn pri big next-btn" href={`/niveau/1/missions?m=${nextMission.id}`}>Mission suivante : {nextMission.title} →</Link>
      )}
      <p className="muted small">
        ★ ça marche · ★★ courant dans la plage et résistance non surchargée · ★★★ réussi du premier coup. Chaque nouvel essai change le courant demandé et te redonne ta chance.
      </p>
    </>
  );
}
