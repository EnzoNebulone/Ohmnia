"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { useProgress } from "./ProgressProvider";
import { CARNET_XP, KIND_NAMES, ouvertes } from "@/lib/carnet";
import { setOrigine } from "@/lib/origine";
import { formatDay, type Erreur, type ErreurKind } from "@/lib/progress";
import { checkAnswer, colorName, questionFromTpl, type DefiQuestion } from "@/engine/defi";
import type { Ecran } from "@/content/lecons/types";
import { EcranRejoue } from "./lecons/Player";
import { Fig } from "./schemas/td";
import { ecranLecon } from "@/lib/revision";
import { Rich, fr } from "./niveau1/ui";

const ACTION: Record<ErreurKind, string> = {
  lecon: "Revoir la leçon", defi: "Refaire le défi", mission: "Rejouer la mission", etabli: "Rejouer le montage", boss: "Retenter le boss",
};

/** Le carnet d'erreurs : tout ce qui a été raté et pas encore corrigé, avec de quoi le rejouer. */
export function CarnetPage() {
  const { progress, loaded } = useProgress();
  const list = ouvertes(progress);
  // Une mission, un défi, une leçon ou un boss ouvert d'ici : sa flèche retour ramène au carnet.
  const retenir = (ev: MouseEvent) => { if ((ev.target as HTMLElement).closest("a")) setOrigine({ href: "/carnet", label: "Carnet d'erreurs" }); };

  return (
    <section className="carnet" onClickCapture={retenir}>
      <header className="pick-head">
        <p className="kicker">Tes erreurs, pour ne plus les refaire</p>
        <h1>Carnet d&apos;erreurs</h1>
        <p className="muted">
          Chaque mauvaise réponse, mission ratée, panne sur l&apos;établi ou vie perdue contre un boss est notée ici.
          Une question se rejoue sur place, avec de nouvelles valeurs pour les défis : réussie, elle sort du carnet et rapporte {CARNET_XP} XP.
          Une mission, un montage ou un boss sort du carnet dès que tu le réussis.
        </p>
      </header>

      <dl className="dash-kpis carnet-kpis">
        <div><dt>À revoir</dt><dd>{list.length}</dd></div>
        <div><dt>XP par correction</dt><dd>+{CARNET_XP}</dd></div>
      </dl>

      {loaded && list.length === 0 ? (
        <div className="carnet-empty">
          <b>Rien à revoir.</b>
          <p className="muted">Tes prochaines erreurs viendront s&apos;écrire ici.</p>
        </div>
      ) : (
        <ul className="carnet-list">
          {list.map(([key, e]) => <Entree key={key} id={key} e={e} />)}
        </ul>
      )}
    </section>
  );
}

/** Le temps de lire « Juste » avant que l'erreur corrigée quitte le carnet. */
const SORTIE_MS = 1200;

function Entree({ id, e }: { id: string; e: Erreur }) {
  const { corrige } = useProgress();
  const [replay, setReplay] = useState(false);
  const fini = useRef<() => void>(undefined);
  // Réussie : on laisse lire le verdict, puis l'erreur est corrigée et disparaît. Page quittée avant : corrigée quand même.
  const resolu = () => {
    if (fini.current) return;
    let fait = false;
    const go = () => { if (!fait) { fait = true; corrige(id, true); } };
    fini.current = go;
    setTimeout(go, SORTIE_MS);
  };
  useEffect(() => () => fini.current?.(), []);
  const canReplay = !!e.tpl || !!e.ecran;
  return (
    <li className={`carnet-item k-${e.kind}`}>
      <div className="carnet-top">
        <span className="tag ghost">{KIND_NAMES[e.kind]}</span>
        <b>{e.titre}</b>
        <span className="carnet-n" title="Nombre de fois">{e.n > 1 ? `×${e.n}` : ""}</span>
        <span className="muted small">{e.n > 1 ? `depuis le ${formatDay(e.first)} · ` : ""}le {formatDay(e.last)}</span>
      </div>
      {!replay && <p className="carnet-detail"><Rich text={e.detail} /></p>}
      {replay && (e.tpl
        ? <DefiRejoue tpl={e.tpl} onSolved={resolu} />
        : <EcranRejoue e={ecranLecon(id) ?? (e.ecran as Ecran)} onSolved={resolu} />)}
      <div className="carnet-actions">
        {canReplay && !replay && <button className="btn pri" onClick={() => setReplay(true)}>{e.tpl ? "Rejouer avec d'autres valeurs" : "Rejouer la question"}</button>}
        {e.href && <Link className="btn" href={e.href}>{ACTION[e.kind]} →</Link>}
      </div>
    </li>
  );
}

/** Une variante neuve du même modèle de question de défi. */
export function DefiRejoue({ tpl, onSolved, onFail, retry = true }: { tpl: string; onSolved: () => void; onFail?: () => void; retry?: boolean }) {
  const [n, setN] = useState(0);
  const q = useMemo<DefiQuestion | null>(() => questionFromTpl(tpl), [tpl, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const [input, setInput] = useState("");
  const [res, setRes] = useState<boolean | null>(null);
  if (!q) return <p className="muted">Cette question n&apos;existe plus.</p>;
  const check = (v: string) => {
    if (res === true) return;
    const ok = checkAnswer(q, v);
    if (ok === null) return;
    setRes(ok);
    if (ok) onSolved(); else onFail?.();
  };
  const digits = Math.abs(q.answer) >= 100 ? 0 : Math.abs(q.answer) >= 10 ? 1 : 2;
  const right = q.options ? q.options[q.answer] : `${fr(q.answer, digits)} ${q.unit}`;
  return (
    <form className={q.fig ? "carnet-replay two" : "carnet-replay"} onSubmit={(ev) => { ev.preventDefault(); check(input); }}>
      <div>
      {q.bands && (
        <div className="bigres" aria-hidden="true">
          {q.bands.map((c, i) => <span key={i} style={{ background: c }} title={colorName(c)} />)}
        </div>
      )}
      <p className="lp-q">{q.text}</p>
      {q.options ? (
        <div className="qopts">
          {q.options.map((o, k) => (
            <button key={k} type="button" disabled={res !== null} onClick={() => check(String(k))}
              className={res === null ? "" : k === q.answer ? "good" : ""}>{o}</button>
          ))}
        </div>
      ) : (
        <div className="ansrow">
          <input inputMode="decimal" autoComplete="off" aria-label="Réponse" value={input} readOnly={res !== null} onChange={(ev) => setInput(ev.target.value)} autoFocus />
          <span>{q.unit}</span>
          {res === null && <button className="btn pri" type="submit">Valider</button>}
        </div>
      )}
      {res !== null && (
        <p className={`qexp ${res ? "ok" : "bad"}`}>
          {res ? "Juste : l'erreur est corrigée. " : `Raté : c'était ${right}. `}{q.explain}
        </p>
      )}
      {res === false && retry && <button type="button" className="btn" onClick={() => { setN(n + 1); setInput(""); setRes(null); }}>Une autre variante</button>}
      </div>
      {q.fig && <div className="lp-vis"><Fig fig={q.fig} /></div>}
    </form>
  );
}
