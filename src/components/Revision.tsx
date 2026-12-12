"use client";

import Link from "next/link";
import { Retour } from "./Retour";
import { useState } from "react";
import { useProgress } from "./ProgressProvider";
import { EcranRejoue } from "./lecons/Player";
import { DefiRejoue } from "./Carnet";
import { dayKey } from "@/lib/progress";
import {
  INTERVALLES, REVISION_TAILLE, SOURCES, XP_BONNE, XP_FINIE, XP_PARFAITE,
  repondre, revisionFaite, serieRevision, terminer, tirage, type Item,
} from "@/lib/revision";
import { Stars } from "./niveau1/ui";

type Phase = "intro" | "run" | "fin";

/** La révision du jour : quelques questions, tes erreurs d'abord, puis les rappels et des questions neuves. */
export function RevisionPage() {
  const { progress, update, toast, loaded } = useProgress();
  const today = dayKey();
  const [phase, setPhase] = useState<Phase>("intro");
  const [items, setItems] = useState<Item[]>([]);
  const [i, setI] = useState(0);
  const [failed, setFailed] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [gain, setGain] = useState(0);
  const faite = revisionFaite(progress, today);
  const preview = loaded ? tirage(progress, today) : [];
  const jour = progress.revision?.jours[today];
  const serie = serieRevision(progress, today);
  const count = (s: Item["source"]) => preview.filter((x) => x.source === s).length;

  const start = () => {
    setItems(tirage(progress, today));
    setI(0); setScore(0); setFailed(false); setAnswered(false); setGain(0);
    setPhase("run");
  };

  /** Première réponse : c'est elle qui compte pour la boîte et le score. */
  const record = (ok: boolean) => {
    if (answered) return;
    setAnswered(true);
    if (ok) setScore((s) => s + 1);
    const item = items[i];
    update((p) => repondre(p, item, ok, today));
  };
  const onError = () => { if (!answered) { setFailed(true); record(false); } };
  const onSolved = () => { if (!failed) record(true); };

  const next = () => {
    if (i + 1 >= items.length) {
      const { xp } = terminer(progress, score, items.length, today);
      update((p) => terminer(p, score, items.length, today).p);
      setGain(xp);
      if (xp) toast(`+${xp} XP · révision du jour`);
      setPhase("fin");
      return;
    }
    setI(i + 1); setFailed(false); setAnswered(false);
  };

  if (phase === "run") {
    const it = items[i];
    return (
      <section className="revision arena">
        <div className="arena-bar">
          <Retour onClick={() => setPhase("intro")} label="Retour : Révision" />
          <b>Révision du jour</b>
        </div>
        <div className="qdots" aria-label={`Question ${i + 1} sur ${items.length}`}>
          {items.map((_, k) => <span key={k} className={k < i ? "good" : k === i ? "cur" : ""} />)}
        </div>
        <div className="rev-card" key={it.key + i}>
          <p className="rev-meta"><span className={`tag${it.source === "carnet" ? "" : " ghost"}`}>{SOURCES[it.source]}</span> <span className="muted small">{it.titre}</span></p>
          {it.kind === "lecon"
            ? <EcranRejoue e={it.ecran} onSolved={onSolved} onError={onError} />
            : <DefiRejoue tpl={it.tpl} onSolved={onSolved} onFail={onError} retry={false} />}
          {answered && (
            <div className="rev-next">
              <p className={`st ${failed ? "warn" : "ok"}`}>{failed ? "Elle part au carnet d'erreurs et revient demain." : `Juste. Prochain rappel dans ${INTERVALLES[Math.min((progress.revision?.boxes[it.key]?.b ?? 1), INTERVALLES.length - 1)]} jour(s).`}</p>
              <button className="btn pri big" onClick={next} autoFocus>{i + 1 >= items.length ? "Voir le bilan →" : "Question suivante →"}</button>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (phase === "fin") {
    return (
      <section className="revision arena">
        <div className="arena-end">
          <p className="kicker">Révision du jour · bilan</p>
          <div className="timer">{score}/{items.length}</div>
          <Stars n={score === items.length ? 3 : score >= items.length * 0.75 ? 2 : score > 0 ? 1 : 0} />
          <p>{gain ? `+${gain} XP.` : "Déjà faite aujourd'hui : pas d'XP de plus, mais tes rappels sont à jour."} Série de révisions : {serieRevision(progress, today)} jour{serieRevision(progress, today) > 1 ? "s" : ""}.</p>
          <p className="muted small">Les questions ratées sont au carnet d&apos;erreurs ; elles reviendront demain. Les bonnes reviennent de plus en plus tard : 1, 2, 4, 8, 16 puis 32 jours.</p>
          <div className="seg center">
            <Link className="btn pri big" href="/">Accueil</Link>
            <Link className="btn big" href="/carnet">Carnet d&apos;erreurs</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="revision">
      <header className="pick-head">
        <p className="kicker">Chaque jour, quelques minutes</p>
        <h1>Révision du jour</h1>
        <p className="muted">
          {REVISION_TAILLE} questions tirées de ce que tu as déjà vu : d&apos;abord tes erreurs du carnet, puis les questions dont le rappel tombe aujourd&apos;hui,
          puis des questions neuves de tes leçons et de tes défis. Une bonne réponse repousse le rappel (1, 2, 4, 8, 16 puis 32 jours) ; une erreur le ramène à demain.
        </p>
      </header>
      <dl className="dash-kpis">
        <div><dt>Aujourd&apos;hui</dt><dd>{jour ? `${jour.ok}/${jour.n} ✓` : "à faire"}</dd></div>
        <div><dt>Série de révisions</dt><dd>{serie} jour{serie > 1 ? "s" : ""}</dd></div>
        <div><dt>Questions suivies</dt><dd>{Object.keys(progress.revision?.boxes ?? {}).length}</dd></div>
        <div><dt>Gain</dt><dd>{faite ? "fait" : `jusqu'à ${REVISION_TAILLE * XP_BONNE + XP_FINIE + XP_PARFAITE} XP`}</dd></div>
      </dl>
      {preview.length === 0 ? (
        <div className="carnet-empty" style={{ marginTop: 18 }}>
          <b>Rien à réviser pour l&apos;instant.</b>
          <p className="muted">Fais une première leçon ou un premier défi : leurs questions viendront nourrir ta révision.</p>
          <Link className="btn pri" href="/niveau/1/cours">Ouvrir le cours</Link>
        </div>
      ) : (
        <div className="rev-start">
          <ul className="rev-mix">
            {count("carnet") > 0 && <li><b>{count("carnet")}</b> erreur{count("carnet") > 1 ? "s" : ""} du carnet</li>}
            {count("rappel") > 0 && <li><b>{count("rappel")}</b> rappel{count("rappel") > 1 ? "s" : ""}</li>}
            {count("nouvelle") > 0 && <li><b>{count("nouvelle")}</b> question{count("nouvelle") > 1 ? "s" : ""} neuve{count("nouvelle") > 1 ? "s" : ""}</li>}
          </ul>
          <button className="btn pri big" onClick={start}>{faite ? "Refaire la révision (sans XP)" : `Commencer · ${preview.length} questions`}</button>
          <p className="muted small">{XP_BONNE} XP par bonne réponse, {XP_FINIE} XP pour la révision finie, {XP_PARFAITE} XP de plus sans faute. Une fois par jour.</p>
        </div>
      )}
    </section>
  );
}
