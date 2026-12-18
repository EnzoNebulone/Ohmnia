"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type Ecran, type Lecon, etoiles, juste, parseValeur } from "@/content/lecons/types";
import { Rich, Stars } from "../niveau1/ui";
import { Schema } from "../schemas";
import { LABS } from "./labs/index";
import { useProgress } from "../ProgressProvider";
import type { NouvelleErreur } from "@/lib/carnet";
import { type Terme, lexiqueJusqua } from "@/content/lecons/lexique";

const KIND: Record<Ecran["k"], string> = {
  notion: "Notion",
  piege: "Piège classique",
  qcm: "À toi",
  calcul: "Calcul",
  exemple: "Exemple guidé",
  labo: "Labo",
  radio: "Fil rouge · la radio",
  bilan: "À retenir",
};

/** Un écran demande-t-il une action avant de pouvoir continuer ? */
const gated = (e: Ecran) => e.k === "qcm" || e.k === "calcul" || e.k === "exemple" || (e.k === "labo" && !!e.but);

export interface Resultat { erreurs: number; etoiles: number }

/** Une question ou un calcul raté, tel que le carnet d'erreurs le garde (l'écran se rejoue tel quel). */
export function ecranErreur(x: Extract<Ecran, { k: "qcm" | "calcul" }>, titre: string, href?: string, kind: "lecon" | "boss" = "lecon"): NouvelleErreur {
  const ecran = x;
  return x.k === "qcm"
    ? { kind, titre, detail: x.question, fix: `${x.options[x.answer]}. ${x.explain}`, href, ecran }
    : { kind, titre, detail: x.enonce, fix: x.solution.join(" "), href, ecran };
}

/** Rejoue un écran de question ou de calcul (carnet d'erreurs). */
export function EcranRejoue({ e, onSolved, onError = () => {} }: { e: Ecran; onSolved: () => void; onError?: () => void }) {
  const [solved, setSolved] = useState(false);
  const solve = () => { setSolved(true); onSolved(); };
  if (e.k !== "qcm" && e.k !== "calcul") return null;
  return (
    <div className={e.schema ? "carnet-replay two" : "carnet-replay"}>
      <div>{e.k === "qcm" ? <Qcm e={e} solved={solved} onSolved={solve} onError={onError} /> : <Calcul e={e} solved={solved} onSolved={solve} onError={onError} />}</div>
      {e.schema && <Visual schema={e.schema} legende={e.legende} />}
    </div>
  );
}

/**
 * Le lecteur de leçon, en plein écran : un écran à la fois, sans défilement.
 * Les questions, calculs et labos bloquent la suite tant qu'ils ne sont pas résolus.
 */
export function Player({ lecon, onClose, onFinish, next, libre, href, closeLabel }: {
  /** Où ramène la croix, si ce n'est pas la page d'où l'on vient d'habitude (un schéma en cours, par exemple). */
  closeLabel?: string;
  lecon: Lecon;
  /** Lien de la leçon, pour le carnet d'erreurs. */
  href?: string;
  /** Mode test : on peut avancer sans répondre. */
  libre?: boolean;
  onClose: () => void;
  onFinish: (r: Resultat) => void;
  /** La leçon suivante, proposée à la fin. */
  next?: { label: string; go: () => void };
}) {
  const [idx, setIdx] = useState(0);
  const [solved, setSolved] = useState<Set<number>>(() => new Set());
  const [erreurs, setErreurs] = useState(0);
  const [lex, setLex] = useState(false);
  const [fini, setFini] = useState<Resultat | null>(null);
  const total = lecon.ecrans.length;
  const e = lecon.ecrans[idx];
  const canGo = !!libre || !gated(e) || solved.has(idx);
  const top = useRef<HTMLDivElement>(null);

  const solve = useCallback((i: number) => setSolved((s) => (s.has(i) ? s : new Set(s).add(i))), []);
  const { erreur } = useProgress();
  const err = useCallback(() => {
    setErreurs((n) => n + 1);
    const x = lecon.ecrans[idx];
    if (x.k === "qcm" || x.k === "calcul") erreur(`lecon:${lecon.ref}#${idx}`, ecranErreur(x, `${lecon.ref} ${lecon.title}`, href));
  }, [lecon, idx, erreur, href]);

  const go = useCallback((d: number) => {
    if (d > 0 && !canGo) return;
    if (d > 0 && idx === total - 1) {
      const r = { erreurs, etoiles: etoiles(erreurs) };
      setFini(r);
      onFinish(r);
      return;
    }
    setIdx((i) => Math.min(Math.max(i + d, 0), total - 1));
  }, [canGo, idx, total, erreurs, onFinish]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") { if (lex) setLex(false); else onClose(); return; }
      const t = ev.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if (t && t.tagName === "BUTTON" && ev.key === "Enter") return;
      if (fini) return;
      if (ev.key === "ArrowRight" || ev.key === "Enter") { ev.preventDefault(); go(1); }
      if (ev.key === "ArrowLeft") { ev.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose, fini, lex]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  useEffect(() => { top.current?.scrollTo({ top: 0 }); top.current?.focus({ preventScroll: true }); }, [idx]);

  const mots = useMemo(() => lexiqueJusqua(lecon.ref.includes(".") ? Number(lecon.ref[0]) : 1, lecon), [lecon]);

  return (
    <div className="lp" role="dialog" aria-modal="true" aria-label={`Leçon ${lecon.ref} · ${lecon.title}`}>
      <header className="lp-top">
        <span className="lp-ref">{lecon.ref}</span>
        <b className="lp-title">{lecon.title}</b>
        <div className="lp-seg" aria-label={`Écran ${idx + 1} sur ${total}`}>
          {lecon.ecrans.map((x, i) => (
            <i key={i} className={`${i < idx || (fini && i <= idx) ? "on" : i === idx && !fini ? "cur" : ""} k-${x.k}`} />
          ))}
        </div>
        <span className="lp-err" title="Erreurs dans cette leçon">{erreurs === 0 ? "sans faute" : `${erreurs} erreur${erreurs > 1 ? "s" : ""}`}</span>
        {mots.length > 0 && <button className="lp-lex-btn" onClick={() => setLex(!lex)} aria-expanded={lex}>Lexique</button>}
        <button className="lp-x" onClick={onClose} aria-label={closeLabel ?? "Fermer la leçon"} title={closeLabel}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /></svg></button>
      </header>

      {lex && <Lexique mots={mots} onClose={() => setLex(false)} />}

      <div className="lp-body" ref={top} tabIndex={-1}>
        {fini ? (
          <Fin lecon={lecon} r={fini} onReplay={() => { setFini(null); setIdx(0); setErreurs(0); setSolved(new Set()); }} onClose={onClose} next={next} closeLabel={closeLabel} />
        ) : (
          <Screen key={idx} e={e} solved={solved.has(idx)} onSolved={() => solve(idx)} onError={err} />
        )}
      </div>

      {!fini && (
        <footer className="lp-foot">
          <button className="btn" onClick={() => go(-1)} disabled={idx === 0}>← Précédent</button>
          <span className="lp-kind">{KIND[e.k]} · {idx + 1}/{total}</span>
          <button className="btn pri big" onClick={() => go(1)} disabled={!canGo}>
            {idx === total - 1 ? "Terminer la leçon ✓" : canGo ? "Continuer →" : e.k === "labo" ? "Atteins le but" : e.k === "exemple" ? "Dévoile les étapes" : "Réponds pour continuer"}
          </button>
        </footer>
      )}
    </div>
  );
}

/** Sans casse ni accents : « resistance » trouve « Résistance », « noeud » trouve « nœud ». */
const plat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/æ/g, "ae").toLowerCase();

function Lexique({ mots, onClose }: { mots: Terme[]; onClose: () => void }) {
  const [q, setQ] = useState("");
  const trouves = useMemo(() => {
    const cles = plat(q).split(/\s+/).filter(Boolean);
    if (!cles.length) return mots;
    const avec = mots.map((m) => ({ m, mot: plat(m.mot), tout: plat(`${m.mot} ${m.def}`) }))
      .filter((x) => cles.every((c) => x.tout.includes(c)));
    // Le mot exact d'abord, puis les mots dont le nom correspond, avant ceux trouvés seulement dans la définition.
    const q0 = cles.join(" ");
    const rang = (x: (typeof avec)[number]) => (x.mot === q0 || x.mot.startsWith(`${q0} (`) ? -1 : x.mot.startsWith(cles[0]) ? 0 : cles.every((c) => x.mot.includes(c)) ? 1 : 2);
    return avec.sort((a, b) => rang(a) - rang(b)).map((x) => x.m);
  }, [mots, q]);
  return (
    <aside className="lp-lex" aria-label="Lexique des mots déjà vus">
      <header><b>Lexique</b><span>{q ? `${trouves.length} sur ${mots.length} mots` : `${mots.length} mots déjà expliqués`}</span><button onClick={onClose} aria-label="Fermer le lexique">✕</button></header>
      <div className="lp-lex-q">
        <input type="search" value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Chercher un mot ou une idée…" aria-label="Chercher dans le lexique" autoFocus spellCheck={false} />
        {q && <button onClick={() => setQ("")} aria-label="Effacer la recherche">✕</button>}
      </div>
      <dl aria-live="polite">
        {trouves.map((m) => (
          <div key={m.mot}><dt>{m.mot}<small>leçon {m.ref}</small></dt><dd>{m.def}</dd></div>
        ))}
        {trouves.length === 0 && <p className="lp-lex-vide">Aucun mot déjà vu ne correspond à « {q} ». Il arrive peut-être dans une leçon plus loin.</p>}
      </dl>
    </aside>
  );
}

function Fin({ lecon, r, onReplay, onClose, next, closeLabel }: { lecon: Lecon; r: Resultat; onReplay: () => void; onClose: () => void; next?: { label: string; go: () => void }; closeLabel?: string }) {
  const b = lecon.ecrans.find((x) => x.k === "bilan");
  return (
    <div className="lp-fin">
      <p className="lp-chip k-bilan">Leçon {lecon.ref} terminée</p>
      <h2>{lecon.title}</h2>
      <div className="lp-stars"><Stars n={r.etoiles} /></div>
      <p className="muted">{r.erreurs === 0 ? "Sans une seule erreur. Bravo." : `${r.erreurs} erreur${r.erreurs > 1 ? "s" : ""} en route. Refais la leçon sans faute pour les 3 étoiles.`}</p>
      {b && b.k === "bilan" && <ul className="lp-bilan">{b.points.slice(0, 4).map((t, k) => <li key={k}><Rich text={t} /></li>)}</ul>}
      <div className="lp-fin-act">
        <button className="btn big" onClick={onReplay}>Refaire la leçon</button>
        {next && closeLabel && <button className="btn big" onClick={onClose}>{closeLabel}</button>}
        {next ? <button className="btn pri big" onClick={next.go} autoFocus>{next.label} →</button>
          : <button className="btn pri big" onClick={onClose} autoFocus>{closeLabel ?? "Fermer"}</button>}
      </div>
    </div>
  );
}

function Visual({ schema, legende }: { schema?: string; legende?: string }) {
  if (!schema) return null;
  return <div className="lp-vis"><Schema id={schema} legende={legende} /></div>;
}

function Paras({ texte }: { texte: string[] }) {
  return <>{texte.map((t, k) => <p key={k}><Rich text={t} /></p>)}</>;
}

function Screen({ e, solved, onSolved, onError }: { e: Ecran; solved: boolean; onSolved: () => void; onError: () => void }) {
  const chip = <p className={`lp-chip k-${e.k}`}>{e.k === "notion" && e.rappel ? "On reprend" : KIND[e.k]}</p>;
  switch (e.k) {
    case "notion":
    case "piege":
    case "radio": {
      const vis = !!e.schema;
      return (
        <section className={`lp-screen${vis ? " two" : ""} k-${e.k}`}>
          <div className="lp-txt">
            {chip}
            <h2>{e.titre}</h2>
            <Paras texte={e.texte} />
            {e.k === "notion" && e.formule && (
              <div className="formula lp-formule"><span>{e.formule}</span>{e.sous && <small>{e.sous}</small>}</div>
            )}
          </div>
          <Visual schema={e.schema} legende={e.legende} />
        </section>
      );
    }
    case "qcm":
      return (
        <section className={`lp-screen${e.schema ? " two" : ""}`}>
          <div className="lp-txt">
            {chip}
            {e.titre && <h2>{e.titre}</h2>}
            <Qcm e={e} solved={solved} onSolved={onSolved} onError={onError} />
          </div>
          <Visual schema={e.schema} legende={e.legende} />
        </section>
      );
    case "calcul":
      return (
        <section className={`lp-screen${e.schema ? " two" : ""}`}>
          <div className="lp-txt">
            {chip}
            {e.titre && <h2>{e.titre}</h2>}
            <Calcul e={e} solved={solved} onSolved={onSolved} onError={onError} />
          </div>
          <Visual schema={e.schema} legende={e.legende} />
        </section>
      );
    case "exemple":
      return (
        <section className={`lp-screen${e.schema ? " two" : ""}`}>
          <div className="lp-txt">
            {chip}
            <h2>{e.titre}</h2>
            <Exemple e={e} solved={solved} onSolved={onSolved} />
          </div>
          <Visual schema={e.schema} legende={e.legende} />
        </section>
      );
    case "labo": {
      const Lab = LABS[e.labo];
      return (
        <section className="lp-screen lab">
          <div className="lp-txt">
            {chip}
            <h2>{e.titre}</h2>
            <p className="lp-consigne"><Rich text={e.consigne} /></p>
            {e.texte && <Paras texte={e.texte} />}
            {e.but && <p className={`lp-goal${solved ? " ok" : ""}`}>{solved ? "But atteint ✓" : "But à atteindre : règle le circuit."}</p>}
          </div>
          <div className="lp-lab">{Lab ? <Lab but={e.but} onGoal={onSolved} /> : <p className="muted">Labo introuvable : {e.labo}</p>}</div>
        </section>
      );
    }
    case "bilan":
      return (
        <section className="lp-screen">
          <div className="lp-txt wide">
            {chip}
            <h2>Ce qu&apos;il faut retenir</h2>
            <ul className="lp-bilan">{e.points.map((t, k) => <li key={k}><Rich text={t} /></li>)}</ul>
            {e.suite && <p className="lp-suite"><b>La suite</b> <Rich text={e.suite} /></p>}
          </div>
        </section>
      );
  }
}

function Qcm({ e, solved, onSolved, onError }: { e: Extract<Ecran, { k: "qcm" }>; solved: boolean; onSolved: () => void; onError: () => void }) {
  const [tried, setTried] = useState<number[]>([]);
  const pick = (j: number) => {
    if (solved || tried.includes(j)) return;
    setTried([...tried, j]);
    if (j === e.answer) onSolved(); else onError();
  };
  const wrong = !solved && tried.length > 0;
  return (
    <>
      <p className="lp-q"><Rich text={e.question} /></p>
      <div className="qopts lp-opts">
        {e.options.map((o, j) => (
          <button key={j} disabled={solved || tried.includes(j)} onClick={() => pick(j)}
            className={solved && j === e.answer ? "good" : tried.includes(j) && j !== e.answer ? "wrong" : ""}><Rich text={o} /></button>
        ))}
      </div>
      {wrong && <p className="qexp bad">Non. Réfléchis encore et essaie une autre réponse.</p>}
      {solved && <p className="qexp ok"><b>Juste.</b> <Rich text={e.explain} /></p>}
    </>
  );
}

function Calcul({ e, solved, onSolved, onError }: { e: Extract<Ecran, { k: "calcul" }>; solved: boolean; onSolved: () => void; onError: () => void }) {
  const [v, setV] = useState("");
  const [fails, setFails] = useState(0);
  const [msg, setMsg] = useState("");
  const [shown, setShown] = useState(false);
  const submit = () => {
    if (solved) return;
    const x = parseValeur(v);
    if (x === null) { setMsg("Écris un nombre, par exemple 4,7 ou 4,7k."); return; }
    if (juste(x, e.reponse, e.tol ?? 0.02)) { setMsg(""); onSolved(); return; }
    onError();
    setFails((n) => n + 1);
    setMsg(x > e.reponse ? "Trop grand." : "Trop petit.");
  };
  return (
    <>
      <p className="lp-q"><Rich text={e.enonce} /></p>
      <form className="lp-calc" onSubmit={(ev) => { ev.preventDefault(); submit(); }}>
        <input value={v} onChange={(ev) => setV(ev.target.value)} disabled={solved} inputMode="decimal" aria-label="Ta réponse" placeholder="ta réponse" autoFocus />
        <span className="lp-unit">{e.unite}</span>
        <button className="btn pri" disabled={solved}>Valider</button>
      </form>
      {msg && !solved && <p className="qexp bad">{msg}{fails >= 1 && <> Indice : <Rich text={e.aide} /></>}</p>}
      {!solved && fails >= 2 && !shown && <button className="btn" onClick={() => setShown(true)}>Voir la solution</button>}
      {(solved || shown) && (
        <div className={`lp-sol${solved ? " ok" : ""}`}>
          <p className="ex-title">{solved ? "Juste. La démarche :" : "Solution"}</p>
          <ol>{e.solution.map((t, k) => <li key={k}><Rich text={t} /></li>)}</ol>
          {!solved && <p className="muted">Tape maintenant la bonne valeur pour continuer.</p>}
        </div>
      )}
    </>
  );
}

function Exemple({ e, solved, onSolved }: { e: Extract<Ecran, { k: "exemple" }>; solved: boolean; onSolved: () => void }) {
  const [n, setN] = useState(solved ? e.etapes.length : 0);
  const more = () => {
    const k = n + 1;
    setN(k);
    if (k >= e.etapes.length) onSolved();
  };
  return (
    <>
      <p className="lp-q"><Rich text={e.enonce} /></p>
      <ol className="lp-steps">
        {e.etapes.slice(0, n).map((t, k) => <li key={k}><Rich text={t} /></li>)}
      </ol>
      {n < e.etapes.length && (
        <button className="btn pri" onClick={more} autoFocus>{n === 0 ? "Première étape" : "Étape suivante"} ({n + 1}/{e.etapes.length})</button>
      )}
    </>
  );
}
