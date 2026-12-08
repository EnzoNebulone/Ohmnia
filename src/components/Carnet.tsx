"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { CARNET_XP, KIND_NAMES, corrigees, ouvertes } from "@/lib/carnet";
import { formatDay, type Erreur, type ErreurKind } from "@/lib/progress";
import { checkAnswer, colorName, questionFromTpl, type DefiQuestion } from "@/engine/defi";
import type { Ecran } from "@/content/lecons/types";
import { EcranRejoue } from "./lecons/Player";
import { Rich, fr } from "./niveau1/ui";

const ORDER: ErreurKind[] = ["lecon", "defi", "mission", "etabli", "boss"];
const ACTION: Record<ErreurKind, string> = {
  lecon: "Revoir la leçon", defi: "Refaire le défi", mission: "Rejouer la mission", etabli: "Rejouer le montage", boss: "Retenter le boss",
};

/** Le carnet d'erreurs : tout ce qui a été raté, avec la correction, et de quoi le rejouer. */
export function CarnetPage() {
  const { progress, loaded } = useProgress();
  const [filtre, setFiltre] = useState<ErreurKind | "tout">("tout");
  // Une erreur rejouée reste affichée jusqu'au départ de la page, pour lire la correction.
  const [keep, setKeep] = useState<string[]>([]);
  const open = ouvertes(progress);
  const list = Object.entries(progress.erreurs ?? {})
    .filter(([k, e]) => !e.ok || keep.includes(k))
    .sort((a, b) => b[1].last.localeCompare(a[1].last) || b[1].n - a[1].n);
  const done = corrigees(progress);
  const shown = filtre === "tout" ? list : list.filter(([, e]) => e.kind === filtre);
  const count = (k: ErreurKind) => open.filter(([, e]) => e.kind === k).length;

  return (
    <section className="carnet">
      <header className="pick-head">
        <p className="kicker">Tes erreurs, pour ne plus les refaire</p>
        <h1>Carnet d&apos;erreurs</h1>
        <p className="muted">
          Chaque mauvaise réponse, mission ratée, panne sur l&apos;établi ou vie perdue contre un boss est notée ici, avec la correction.
          Une question se rejoue sur place, avec de nouvelles valeurs pour les défis : réussie, elle sort du carnet et rapporte {CARNET_XP} XP.
          Une mission, un montage ou un boss sort du carnet dès que tu le réussis.
        </p>
      </header>

      <dl className="dash-kpis carnet-kpis">
        <div><dt>À revoir</dt><dd>{open.length}</dd></div>
        <div><dt>Corrigées</dt><dd>{done.length}</dd></div>
        <div><dt>Refaites le plus</dt><dd>{open.length ? `×${Math.max(...open.map(([, e]) => e.n))}` : "—"}</dd></div>
        <div><dt>XP par correction</dt><dd>+{CARNET_XP}</dd></div>
      </dl>

      {loaded && list.length === 0 ? (
        <div className="carnet-empty">
          <b>Rien à revoir.</b>
          <p className="muted">{done.length ? "Toutes tes erreurs sont corrigées. Elles reviendront ici si tu les refais." : "Tes prochaines erreurs viendront s'écrire ici, avec leur correction."}</p>
        </div>
      ) : (
        <>
          <div className="carnet-filtres" role="tablist" aria-label="Filtrer par épreuve">
            <button role="tab" aria-selected={filtre === "tout"} className={filtre === "tout" ? "on" : ""} onClick={() => setFiltre("tout")}>Tout <span>{open.length}</span></button>
            {ORDER.filter((k) => count(k) > 0).map((k) => (
              <button key={k} role="tab" aria-selected={filtre === k} className={filtre === k ? "on" : ""} onClick={() => setFiltre(k)}>{KIND_NAMES[k]} <span>{count(k)}</span></button>
            ))}
          </div>
          <ul className="carnet-list">
            {shown.map(([key, e]) => <Entree key={key} id={key} e={e} onReplay={() => setKeep((k) => [...k, key])} />)}
          </ul>
        </>
      )}

      {done.length > 0 && (
        <details className="carnet-done">
          <summary>Corrigées récemment · {done.length}</summary>
          <ul>
            {done.slice(0, 30).map(([key, e]) => (
              <li key={key}><span className="tag ghost">{KIND_NAMES[e.kind]}</span> <b>{e.titre}</b> <span className="muted small">corrigée le {formatDay(e.ok!)}{e.n > 1 ? ` · ratée ${e.n} fois` : ""}</span></li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function Entree({ id, e, onReplay }: { id: string; e: Erreur; onReplay: () => void }) {
  const { corrige } = useProgress();
  const [replay, setReplay] = useState(false);
  const [fix, setFix] = useState(false);
  const canReplay = !!e.tpl || !!e.ecran;
  return (
    <li className={`carnet-item k-${e.kind}${e.ok ? " is-ok" : ""}`}>
      <div className="carnet-top">
        <span className="tag ghost">{KIND_NAMES[e.kind]}</span>
        <b>{e.titre}</b>
        <span className="carnet-n" title="Nombre de fois">{e.n > 1 ? `×${e.n}` : ""}</span>
        {e.ok && <span className="tag">Corrigée ✓</span>}
        <span className="muted small">{e.n > 1 ? `depuis le ${formatDay(e.first)} · ` : ""}le {formatDay(e.last)}</span>
      </div>
      {!replay && <p className="carnet-detail"><Rich text={e.detail} /></p>}
      {fix && !replay && e.fix && <p className="carnet-fix"><Rich text={e.fix} /></p>}
      {replay && (e.tpl
        ? <DefiRejoue tpl={e.tpl} onSolved={() => corrige(id, true)} />
        : <EcranRejoue e={e.ecran as Ecran} onSolved={() => corrige(id, true)} />)}
      <div className="carnet-actions">
        {canReplay && !replay && <button className="btn pri" onClick={() => { setReplay(true); onReplay(); }}>{e.tpl ? "Rejouer avec d'autres valeurs" : "Rejouer la question"}</button>}
        {!replay && e.fix && <button className="btn" onClick={() => setFix(!fix)}>{fix ? "Cacher la correction" : "Voir la correction"}</button>}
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
    <form className="carnet-replay" onSubmit={(ev) => { ev.preventDefault(); check(input); }}>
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
    </form>
  );
}
