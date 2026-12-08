"use client";

import Link from "next/link";
import { Portrait } from "../boutique/Portrait";
import { ITEM } from "@/content/boutique";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { MontageView, type MontageVersus } from "../etabli/Etabli";
import type { OppInput } from "../etabli/scene";
import type { Trophees } from "../etabli/trophees";
import { EMPTY_PROGRESS, LEVELS } from "@/lib/progress";
import { allBadges } from "@/lib/recompenses";
import { etoilesMax } from "@/lib/mur";
import type { Montage } from "@/content/niveau-1/montages";
import { boardChecks } from "@/content/challenges";
import { simulate } from "@/engine/breadboard";
import { BOTS, FAMILLES, botBoard, botOf, botPlan, canPlay, genererSujet, primeOf, VS_MIN, type Bot, type Step, type Sujet } from "@/engine/versus";
import { crediter, fmtCr, noterMatch, solde } from "@/lib/credits";
import { addXpTo, dayKey } from "@/lib/progress";
import { carteNom } from "@/lib/collection";

type Phase = "ready" | "count" | "race" | "won" | "lost" | "review";
export const VS_XP_WIN = 40;

const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Le hall du versus : choisir son adversaire, voir sa bourse et son palmarès. */
export function VersusLobby() {
  const { progress, loaded } = useProgress();
  const [match, setMatch] = useState<{ bot: Bot; seed: number } | null>(null);
  const unlocked = useMemo(() => new Set(Object.keys(progress.composants ?? {})), [progress.composants]);
  const ok = canPlay(unlocked) || !!progress.sandbox;
  const v = progress.versus;

  if (match) return <VersusMatch key={match.seed} bot={match.bot} seed={match.seed} unlocked={progress.sandbox ? new Set([...unlocked, "pile", "resistance", "led", "diode", "fusible", "buzzer", "ctn", "relais"]) : unlocked} onExit={() => setMatch(null)} onAgain={() => setMatch({ bot: match.bot, seed: Date.now() })} />;

  return (
    <section className="vs-lobby">
      <header className="pick-head">
        <p className="kicker">Mode versus · établi 3D</p>
        <h1>Versus</h1>
        <p className="muted">
          Un sujet tiré au hasard est posé sur la table, avec seulement les composants de ta collection. En face, ton adversaire câble le même sujet sur son établi.
          Le premier dont le montage passe toute la fiche de contrôle gagne la prime.
        </p>
      </header>
      <dl className="dash-kpis">
        <div><dt>Ta bourse</dt><dd className="vs-cr">{fmtCr(solde(progress))}</dd></div>
        <div><dt>Matchs</dt><dd>{v?.joues ?? 0}</dd></div>
        <div><dt>Victoires</dt><dd>{v?.gagnes ?? 0}</dd></div>
        <div><dt>Composants en jeu</dt><dd>{unlocked.size}</dd></div>
      </dl>
      {loaded && !ok ? (
        <div className="carnet-empty" style={{ marginTop: 18 }}>
          <b>Il te faut d&apos;abord des cartes.</b>
          <p className="muted">Le versus se joue avec tes composants : débloque au moins {VS_MIN.map(carteNom).join(" et ")} en les posant dans une mission ou sur l&apos;établi.</p>
          <Link className="btn pri" href="/collection">Voir ma collection</Link>
        </div>
      ) : (
        <>
          <h2 className="vs-h2">Choisis ton adversaire</h2>
          <ul className="vs-bots">
            {BOTS.map((b) => {
              const r = v?.parBot[b.id];
              return (
                <li key={b.id}>
                  <button className="vs-bot" onClick={() => setMatch({ bot: b, seed: Date.now() })}>
                    <Portrait look={b.look} className="vs-face" />
                    <span className="vs-bot-txt">
                      <small>{b.titre}</small>
                      <b>{b.nom}</b>
                      <span className="muted small">{b.desc}</span>
                      <span className="muted small">Son poste : plaque {ITEM[b.setup.plaque]?.nom.toLowerCase()}, tapis {ITEM[b.setup.tapis]?.nom.toLowerCase()}. Le décor de la salle, c&apos;est le tien.</span>
                      <span className="vs-meta">Prime de base <b>{fmtCr(b.prime)}</b>{r ? ` · ${r.gagnes}/${r.joues} gagnés${r.best ? ` · record ${fmtClock(r.best)}` : ""}` : ""}</span>
                    </span>
                    <span className="vs-go">Défier →</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="muted small">Les sujets : {Object.values(FAMILLES).join(", ")}. L&apos;alarme de chaleur n&apos;arrive qu&apos;avec la thermistance, le relais, la diode, le buzzer et le fusible dans ta collection ; elle rapporte plus.</p>
          {(progress.credits?.journal.length ?? 0) > 0 && (
            <details className="carnet-done">
              <summary>Dernières opérations</summary>
              <ul>{progress.credits!.journal.slice(0, 12).map((j, i) => <li key={i}><b className={j.n >= 0 ? "vs-plus" : "vs-minus"}>{j.n >= 0 ? "+" : ""}{fmtCr(j.n)}</b> <span className="muted small">{j.raison}</span></li>)}</ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}

/** Le match, en plein écran : le sujet, le décompte, puis la course contre le bot. */
function VersusMatch({ bot, seed, unlocked, onExit, onAgain }: { bot: Bot; seed: number; unlocked: Set<string>; onExit: () => void; onAgain: () => void }) {
  const { update, toast } = useProgress();
  const sujet = useMemo(() => genererSujet(unlocked, seed), [unlocked, seed]);
  const plan = useMemo<Step[]>(() => (sujet ? botPlan(sujet, bot, seed) : []), [sujet, bot, seed]);
  const [phase, setPhase] = useState<Phase>("ready");
  const [count, setCount] = useState(3);
  const [elapsed, setElapsed] = useState(0);
  const start = useRef(0);
  const [result, setResult] = useState<{ secs: number; prime: number } | null>(null);
  const prime = sujet ? primeOf(sujet, bot) : 0;

  // Plein écran et défilement bloqué pendant le match.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    if (phase !== "count") return;
    if (count <= 0) { start.current = performance.now(); setPhase("race"); return; }
    const t = setTimeout(() => setCount((c) => c - 1), 800);
    return () => clearTimeout(t);
  }, [phase, count]);

  useEffect(() => {
    if (phase !== "race") return;
    const t = setInterval(() => setElapsed((performance.now() - start.current) / 1000), 250);
    return () => clearInterval(t);
  }, [phase]);

  const bb = botBoard(plan, phase === "ready" || phase === "count" ? 0 : elapsed);
  const finish = useCallback((won: boolean) => {
    const secs = Math.round((performance.now() - start.current) / 1000);
    const today = dayKey();
    update((p) => {
      let q = noterMatch(p, bot.id, won, secs);
      if (won) q = addXpTo(crediter(q, prime, `Versus gagné contre ${bot.nom} (${sujet ? FAMILLES[sujet.famille] : ""})`, today), VS_XP_WIN, "versus");
      return q;
    });
    if (won) toast(`+${fmtCr(prime)} · +${VS_XP_WIN} XP`);
    setResult({ secs, prime: won ? prime : 0 });
    setPhase(won ? "won" : "lost");
  }, [update, toast, bot, prime, sujet]);

  // Le bot a fini avant toi.
  useEffect(() => { if (phase === "race" && bb.done) finish(false); }, [phase, bb.done, finish]);

  const partsKey = bb.parts.map((p) => p.id).join(",") + (bb.power ? "+" : "");
  const mood = phase === "won" ? "lost" : phase === "lost" || phase === "review" ? "won" : phase === "race" ? (bb.next ? "work" : "think") : "idle";
  const opp = useMemo<OppInput>(() => {
    const board = { parts: bb.parts, power: bb.power, volts: 9, supply: true };
    return { parts: bb.parts, sim: simulate(board), power: bb.power, look: bot.look, setup: bot.setup, name: bot.nom, sub: bot.titre, mood, next: phase === "race" ? bb.next : null, trophees: palmaresOf(bot) };
  }, [partsKey, mood, bot, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const montage = useMemo<Montage | null>(() => sujet && ({
    id: `vs-${seed}`, level: 1, difficulty: "difficile", title: sujet.challenge.title, client: sujet.challenge.client,
    brief: `${sujet.challenge.story} Cahier des charges : ${sujet.challenge.specs.join(" ")}`,
    tips: sujet.challenge.tips, start: [], tray: sujet.tray,
    checks: (x) => boardChecks(sujet.challenge, x.board), xpPerStar: 1,
  }), [sujet, seed]);

  if (!sujet || !montage) {
    return <section className="locked-screen"><h2>Aucun sujet possible</h2><p className="muted">Débloque plus de composants dans ta collection.</p><button className="btn pri" onClick={onExit}>Retour</button></section>;
  }

  const total = sujet.solution.parts.length;
  const botDone = bb.parts.filter((p) => sujet.solution.parts.some((s) => s.id === p.id)).length;
  const versus: MontageVersus = { opp, over: phase === "won" || phase === "lost" || phase === "review" };
  const hud = (
    <div className="vs-hud" role="status">
      <span className="vs-side me"><b>Toi</b></span>
      <span className="vs-clock">⏱ {fmtClock(phase === "race" ? elapsed : result?.secs ?? 0)}</span>
      <span className="vs-side them">
        <b>{bot.nom}</b>
        <span className="vs-bar"><i style={{ width: `${(botDone / total) * 100}%` }} /></span>
        <small>{bb.done ? "a fini" : bb.power ? "vérifie sa fiche" : `${botDone}/${total} pièces`}</small>
      </span>
      <span className="vs-prime">Prime {fmtCr(prime)}</span>
    </div>
  );

  return (
    <div className="vs-arena">
      <MontageView m={montage} versus={versus} boss={{ hud, exit: "/versus", onIncident: () => {}, onDone: () => { if (phase === "race") finish(true); } }} />
      {phase === "ready" && (
        <div className="vs-overlay">
          <div className="vs-card">
            <p className="kicker">Sujet tiré au hasard · {FAMILLES[sujet.famille]}</p>
            <h2>{sujet.challenge.title}</h2>
            <p className="muted">{sujet.challenge.client}</p>
            <p>{sujet.challenge.story}</p>
            <ul className="vs-specs">{sujet.challenge.specs.map((s, i) => <li key={i}>{s}</li>)}</ul>
            <p className="muted small">Environ {sujet.challenge.size.parts} pièces et {sujet.challenge.size.wires} fils. La fiche de contrôle sur la table vérifie tout en direct ; tamponne-la dès qu&apos;elle est toute verte.</p>
            <div className="vs-vs">
              <span>Toi</span><b>VS</b><span>{bot.nom} · {bot.titre}</span>
            </div>
            <div className="seg center">
              <button className="btn pri big" onClick={() => { setCount(3); setPhase("count"); }}>Prêt · lancer le match</button>
              <button className="btn big" onClick={onExit}>Changer d&apos;adversaire</button>
            </div>
            <p className="muted small">Prime si tu gagnes : <b className="vs-plus">{fmtCr(prime)}</b> et {VS_XP_WIN} XP.</p>
          </div>
        </div>
      )}
      {phase === "review" && <button className="btn pri vs-reopen" onClick={() => setPhase("lost")}>Bilan du match</button>}
      {phase === "count" && <div className="vs-overlay clear"><div className="vs-count">{count || "Go !"}</div></div>}
      {(phase === "won" || phase === "lost") && (
        <div className="vs-overlay">
          <div className={`vs-card end ${phase}`}>
            <p className="kicker">{phase === "won" ? "Victoire" : "Défaite"}</p>
            <h2>{phase === "won" ? `Tu as battu ${bot.nom} !` : `${bot.nom} a terminé avant toi`}</h2>
            <p className="vs-big">{phase === "won" ? `+${fmtCr(result?.prime ?? 0)}` : fmtClock(result?.secs ?? 0)}</p>
            <p className="muted">{phase === "won" ? `Montage validé en ${fmtClock(result?.secs ?? 0)}. +${VS_XP_WIN} XP.` : `Son montage passait toute la fiche. Il avait posé ${total} pièces.`}</p>
            <div className="seg center">
              <button className="btn pri big" onClick={onAgain}>Nouveau sujet contre {bot.nom}</button>
              <button className="btn big" onClick={onExit}>Changer d&apos;adversaire</button>
              {phase === "lost" && <button className="btn big" onClick={() => setPhase("review")}>Regarder sa plaque</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Le mur d'un bot : ses certificats, ses badges (les premiers de la liste) et ses étoiles. */
function palmaresOf(bot: Bot): Trophees {
  const { certs, badges, etoiles } = bot.palmares;
  return {
    nom: bot.nom,
    etoiles,
    etoilesMax: etoilesMax(),
    certs: LEVELS.map((l, i) => ({ n: i + 1, nom: l.cert, date: i < certs ? `2026-1${Math.min(2, i + 1)}-0${i + 2}` : undefined })),
    badges: allBadges(EMPTY_PROGRESS).map((b, i) => ({ nom: b.name, ok: i < badges })),
  };
}
