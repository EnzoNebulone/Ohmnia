"use client";

import Link from "next/link";

/** Temps de lecture du sujet avant le départ automatique du match (secondes). */
const LECTURE_S = 30;
import { Portrait } from "../boutique/Portrait";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { MontageView, VS_POUR_RIEN, type MontageVersus } from "../etabli/Etabli";
import type { OppInput } from "../etabli/scene";
import type { Trophees } from "../etabli/trophees";
import { EMPTY_PROGRESS, LEVELS } from "@/lib/progress";
import { allBadges } from "@/lib/recompenses";
import { etoilesMax } from "@/lib/mur";
import type { Montage } from "@/content/niveau-1/montages";
import { simulate } from "@/engine/breadboard";
import { boardChecks } from "@/engine/challenge";
import { FAMILLES, acquis, botBoard, botPlan, botProgress, canPlay, famillesOf, genererBot, primeOf, signature, VS_MIN, type Bot, type Epreuve, type Piege, type Step, type Sujet } from "@/engine/versus";
import { EPREUVES, genererMatch, tacheFaite } from "@/engine/epreuves";
import { nets, type Check, type MontageCtx } from "@/content/niveau-1/montages";
import { ciblesOf } from "@/engine/dynamique";
import { crediter, fmtCr } from "@/lib/credits";
import { addXpTo, dayKey } from "@/lib/progress";
import { carteNom } from "@/lib/collection";
import { leconDe } from "@/content/cours";
import { monLook } from "@/lib/boutique";
import { conclure, difficulte, engager, enjeuOf, rangOf, rangState, solderAbandon, type Bilan } from "@/lib/rang";
import { RangEmblem } from "./Rang";

type Phase = "search" | "found" | "count" | "race" | "won" | "lost" | "review";
export const VS_XP_WIN = 40;
const SANDBOX_CARTES = ["pile", "resistance", "led", "diode", "fusible", "buzzer", "ctn", "relais"];

const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const pts = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)} pts`;

/**
 * Le versus contre un bot : on arrive directement sur la recherche d'adversaire.
 * Pas de choix de bot : il est généré à ton rang, avec sa tenue, son poste et sa vitesse.
 */
export function VersusArene() {
  const { progress, loaded, update, toast } = useProgress();
  const [match, setMatch] = useState<{ seed: number; points: number; serie: number; vus: string[] } | null>(null);
  const unlocked = useMemo(() => new Set(Object.keys(progress.composants ?? {})), [progress.composants]);
  // v4.106 : seuls comptent les composants et les notions déjà vus en cours (le mode test sait tout).
  const jeu = useMemo(
    () => (progress.sandbox ? new Set([...unlocked, ...SANDBOX_CARTES]) : acquis(unlocked, Object.entries(progress.lecons ?? {}).filter(([, n]) => n > 0).map(([ref]) => ref))),
    [unlocked, progress.sandbox, progress.lecons],
  );
  const ok = canPlay(jeu) && famillesOf(jeu).length > 0;
  const progRef = useRef(progress);
  progRef.current = progress;

  const lancer = useCallback(() => {
    const r = rangState(progRef.current);
    setMatch({ seed: Date.now(), points: r.points, serie: r.serie, vus: r.vus ?? [] });
  }, []);

  // À l'arrivée : un match laissé en plan (page fermée en pleine course) est soldé, puis la recherche démarre.
  const started = useRef(false);
  useEffect(() => {
    if (!loaded || started.current) return;
    started.current = true;
    const ab = solderAbandon(progRef.current);
    if (ab) { update((p) => solderAbandon(p)?.p ?? p); toast(`Match abandonné : ${pts(-ab.perte)}`); }
    if (ok) lancer();
  }, [loaded, ok, lancer, update, toast]);

  if (loaded && !ok) {
    return (
      <main className="band"><div className="wrap">
        <div className="carnet-empty" style={{ marginTop: 18 }}>
          <b>Encore un peu de cours avant ton premier match.</b>
          <p className="muted">Le versus ne tire que des sujets faits de composants et de notions que tu as déjà vus. Pour le premier, il te faut les cartes {VS_MIN.map(carteNom).join(" et ")} (pose-les dans une mission ou sur l&apos;établi) et le cours du niveau 1 jusqu&apos;à la leçon 3D, « La LED et sa résistance ». Chaque leçon suivante ouvre de nouveaux sujets.</p>
          <div className="seg"><Link className="btn pri" href="/niveau/1/cours">Ouvrir le cours</Link><Link className="btn" href="/collection">Voir ma collection</Link><Link className="btn" href="/">Accueil</Link></div>
        </div>
      </div></main>
    );
  }
  if (!match) return <div className="vs-arena"><Recherche points={rangState(progress).points} name={progress.profile?.name} /></div>;
  return <VersusMatch key={match.seed} {...match} unlocked={jeu} onAgain={lancer} />;
}

/** L'écran de recherche : ton emblème au centre, des ondes, une trace d'oscilloscope et des adversaires qui défilent. */
function Recherche({ points, name, found, prepare }: { points: number; name?: string; found?: Bot | null; /** L'adversaire est trouvé, l'établi finit de se préparer. */ prepare?: boolean }) {
  const r = rangOf(points);
  const [t, setT] = useState(0);
  const [k, setK] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    const i = setInterval(() => { setT((performance.now() - t0) / 1000); setK((x) => x + 1); }, 110);
    return () => clearInterval(i);
  }, []);
  const lo = rangOf(Math.max(0, points - 45)).nom, hi = rangOf(points + 45).nom;
  const leurre = useMemo(() => Array.from({ length: 12 }, (_, i) => genererBot(i * 977 + (points | 0), points)), [points]);
  const cur = leurre[k % leurre.length];
  return (
    <div className={`vs-search${found ? " found" : ""}`} role="status" aria-live="polite" style={{ ["--rc" as string]: r.palier.color }}>
      <div className="vs-radar" aria-hidden="true">
        <span className="ring a" /><span className="ring b" /><span className="ring c" />
        <svg className="vs-scope" viewBox="0 0 400 80" preserveAspectRatio="none">
          <path d="M0 40 Q25 5 50 40 T100 40 T150 40 T200 40 T250 40 T300 40 T350 40 T400 40" />
        </svg>
        <span className="vs-sweep" />
      </div>
      <div className="vs-search-me">
        <RangEmblem rang={r} size={120} />
        <b>{name ?? "Toi"}</b>
        <small>{r.nom} · {r.points.toLocaleString("fr-FR")} pts</small>
      </div>
      <div className="vs-search-txt">
        <p className="kicker">{found ? "Adversaire trouvé" : prepare ? "Adversaire trouvé · préparation de l'établi" : "Recherche d'un adversaire"}</p>
        <p className="vs-search-name">{found ? found.nom : <span className="flick">{cur.nom} · {cur.titre}</span>}</p>
        <p className="muted small">{found ? found.titre : `Fourchette ${lo === hi ? lo : `${lo} – ${hi}`} · ${fmtClock(t)}`}</p>
      </div>
    </div>
  );
}

/** Le match, en plein écran : recherche, adversaire trouvé, décompte, puis la course contre le bot. */
function VersusMatch({ seed, points, serie, vus, unlocked, onAgain }: { seed: number; points: number; serie: number; vus: string[]; unlocked: Set<string>; onAgain: () => void }) {
  const { progress, update, toast } = useProgress();
  const bot = useMemo(() => genererBot(seed, points), [seed, points]);
  const diff = Math.min(1, difficulte(points));
  // Mode test : « ?epreuve=depannage » force l'épreuve et « ?famille=accord » le gabarit, pour tout essayer.
  const force = useMemo(() => {
    if (!progress.sandbox || typeof window === "undefined") return {};
    const q = new URLSearchParams(window.location.search), e = q.get("epreuve"), f = q.get("famille");
    return { epreuve: e && e in EPREUVES ? (e as Epreuve) : undefined, famille: f && f in FAMILLES ? f : undefined };
  }, [progress.sandbox]);
  const sujet = useMemo(() => genererMatch(unlocked, seed, { diff, avoid: vus, ...force }), [unlocked, seed, diff, vus, force]);
  // Sabotage : le piège que tu poses dans la carte du bot (tiré au hasard si tu lances sans choisir).
  const [contre, setContre] = useState<Piege | null>(null);
  const plan = useMemo<Step[]>(() => (sujet ? botPlan(contre ? { ...sujet, contre } : sujet, bot, seed) : []), [sujet, bot, seed, contre]);
  const enjeu = enjeuOf(points, serie);
  const moi = rangOf(points), lui = rangOf(bot.points);
  const [phase, setPhase] = useState<Phase>("search");
  const [count, setCount] = useState(3);
  const [elapsed, setElapsed] = useState(0);
  const start = useRef(0);
  const [result, setResult] = useState<{ secs: number; prime: number; bilan: Bilan } | null>(null);
  const prime = sujet ? primeOf(sujet, bot) : 0;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const progRef = useRef(progress);
  progRef.current = progress;

  // Plein écran et défilement bloqué pendant le match.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  // La recherche dure le temps que l'établi se prépare derrière (modèles, shaders compilés en tâche de fond) :
  // au moins 1,5 s pour l'animation, au plus 12 s si la 3D ne répond pas. Rien ne gèle quand l'adversaire apparaît.
  const [scenePrete, setScenePrete] = useState(false);
  const [duree, setDuree] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDuree(true), 1500 + (seed % 700));
    const max = setTimeout(() => setScenePrete(true), 12000);
    return () => { clearTimeout(t); clearTimeout(max); };
  }, [seed]);
  useEffect(() => { if (phase === "search" && duree && scenePrete) setPhase("found"); }, [phase, duree, scenePrete]);
  const onScene = useCallback(() => setScenePrete(true), []);

  const go = useCallback(() => {
    if (!sujet) return;
    if (sujet.epreuve === "sabotage" && sujet.pieges?.length) setContre((c) => c ?? sujet.pieges![seed % sujet.pieges!.length]);
    update((p) => engager(p, signature(sujet)));
    setCount(3);
    setPhase("count");
  }, [sujet, update, seed]);

  // 30 s pour lire le sujet : à zéro, le match part tout seul ; « Prêt » le lance avant.
  const [lecture, setLecture] = useState(LECTURE_S);
  useEffect(() => { if (phase === "found") setLecture(LECTURE_S); }, [phase]);
  useEffect(() => {
    if (phase !== "found") return;
    if (lecture <= 0) { go(); return; }
    const t = setTimeout(() => setLecture((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, lecture, go]);

  // Entrée pour lancer le match.
  useEffect(() => {
    if (phase !== "found") return;
    const k = (e: KeyboardEvent) => { if (e.key === "Enter") go(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [phase, go]);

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

  // Quitter en pleine course (← ou navigation) : c'est une défaite.
  useEffect(() => () => {
    if (phaseRef.current === "race" || phaseRef.current === "count") update((p) => conclure(p, false).p);
  }, [update]);

  const bb = botBoard(plan, phase === "race" || phase === "won" || phase === "lost" || phase === "review" ? elapsed : 0);
  const finish = useCallback((won: boolean) => {
    const secs = Math.round((performance.now() - start.current) / 1000);
    const today = dayKey();
    // Le bilan s'affiche tout de suite, d'après la progression actuelle ; la mise à jour suit le même calcul.
    const bilan = conclure(progRef.current, won).bilan;
    update((p) => {
      let q = conclure(p, won).p;
      if (won) {
        q = { ...q, versus: { ...q.versus!, best: Math.min(q.versus?.best ?? Infinity, secs) } };
        q = addXpTo(crediter(q, prime, `Versus gagné contre ${bot.nom} (${sujet ? FAMILLES[sujet.famille] : ""})`, today), VS_XP_WIN, "versus");
      }
      return q;
    });
    if (won) toast(`+${fmtCr(prime)} · +${VS_XP_WIN} XP`);
    setResult({ secs, prime: won ? prime : 0, bilan });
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
    radio: sujet.challenge.story, brief: EPREUVES[sujet.epreuve ?? "cablage"].verbe, points: sujet.challenge.etapes, lecons: sujet.lecons,
    tips: sujet.challenge.tips, start: sujet.start ?? [], tray: sujet.tray,
    checks: checksOf(sujet), xpPerStar: 1, gen: sujet.gen, scope: !!sujet.scope,
  }), [sujet, seed]);

  if (!sujet || !montage) {
    return <div className="vs-arena"><section className="locked-screen"><h2>Aucun sujet possible</h2><p className="muted">Débloque plus de composants dans ta collection.</p><Link className="btn pri" href="/">Accueil</Link></section></div>;
  }

  const prog = botProgress(plan, phase === "race" || phase === "won" || phase === "lost" || phase === "review" ? elapsed : 0);
  const epreuve = sujet.epreuve ?? "cablage";
  const unite = epreuve === "mesure" ? "relevés" : epreuve === "depannage" || epreuve === "sabotage" ? "réparations" : "pièces";
  // Dépannage : une pièce saine changée pour rien avance l'horloge, donc le bot, de quelques secondes.
  const pourRien = () => { if (phaseRef.current !== "race") return; start.current -= VS_POUR_RIEN * 1000; toast(`Pièce saine changée : +${VS_POUR_RIEN} s`); };
  const versus: MontageVersus = { opp, over: phase === "won" || phase === "lost" || phase === "review", couvert: phase === "search" || phase === "found", onPourRien: pourRien };
  const hud = (
    <div className="vs-hud" role="status">
      <span className="vs-side me"><RangEmblem rang={moi} size={30} /><b>Toi</b></span>
      <span className="vs-clock">⏱ {fmtClock(phase === "race" ? elapsed : result?.secs ?? 0)}</span>
      <span className="vs-side them">
        <RangEmblem rang={lui} size={30} />
        <b>{bot.nom}</b>
        <span className="vs-bar"><i style={{ width: `${(prog.fait / Math.max(1, prog.total)) * 100}%` }} /></span>
        <small>{bb.done ? "a fini" : bb.power ? "vérifie sa fiche" : `${prog.fait}/${prog.total} ${unite}`}</small>
      </span>
      <span className="vs-prime"><span className="vs-plus">{pts(enjeu.gain)}</span> / <span className="vs-minus">{pts(-enjeu.perte)}</span></span>
    </div>
  );
  const myName = progress.profile?.name ?? "Toi";

  return (
    <div className="vs-arena">
      <MontageView m={montage} versus={versus} onReady={onScene} boss={{ hud, exit: "/", onIncident: () => {}, onDone: () => { if (phase === "race") finish(true); } }} />
      {(phase === "search" || phase === "found") && (
        <div className={`vs-mm${phase === "found" ? " found" : ""}`}>
          {phase === "search" ? (
            <>
              <Recherche points={points} name={myName} prepare={duree && !scenePrete} />
              <Link className="btn vs-mm-cancel" href="/">Annuler</Link>
            </>
          ) : (
            <div className="vs-found">
              <div className="vs-duel">
                <div className="vs-fighter me">
                  <Portrait look={monLook(progress)} className="vs-face big" />
                  <RangEmblem rang={moi} size={64} />
                  <b>{myName}</b>
                  <small>{moi.nom} · {moi.points.toLocaleString("fr-FR")} pts</small>
                </div>
                <b className="vs-vs-big">VS</b>
                <div className="vs-fighter them">
                  <Portrait look={bot.look} className="vs-face big" />
                  <RangEmblem rang={lui} size={64} />
                  <b>{bot.nom}</b>
                  <small>{lui.nom} · {lui.points.toLocaleString("fr-FR")} pts</small>
                </div>
              </div>
              <div className="vs-card vs-brief">
                <p className="kicker">Épreuve · {EPREUVES[epreuve].nom} · {FAMILLES[sujet.famille]}{epreuve === "cablage" ? ` · ${sujet.challenge.size.parts} pièces, ${sujet.challenge.size.wires} fils` : ""}</p>
                <h2>{sujet.challenge.title}</h2>
                <p className="muted">{sujet.challenge.story}</p>
                <div className="vs-cols">
                  {!!sujet.challenge.etapes?.length && <div>
                    <p className="vs-titre">Ce que tu dois faire</p>
                    <ol className="vs-etapes">{sujet.challenge.etapes.map((s, i) => <li key={i}>{s}</li>)}</ol>
                  </div>}
                  <div>
                    <p className="vs-titre">La fiche de contrôle vérifiera</p>
                    <ul className="vs-specs">{sujet.challenge.specs.map((s, i) => <li key={i}>{s}</li>)}</ul>
                  </div>
                </div>
                {epreuve === "sabotage" && sujet.pieges && (
                  <div className="vs-piege">
                    <p className="vs-titre">Pose ton piège dans la carte de {bot.nom}</p>
                    <p className="muted small">Choisis une pièce et sa panne cachée. Plus elle est rusée (★), plus {bot.nom} cherchera longtemps. Sans choix, un piège est tiré au hasard.</p>
                    <div className="vs-pieges">
                      {[...sujet.pieges].sort((a, b) => b.ruse - a.ruse).map((pg) => (
                        <button key={`${pg.id}:${pg.panne}`} className={`vs-piege-btn${contre?.id === pg.id && contre.panne === pg.panne ? " on" : ""}`} aria-pressed={contre?.id === pg.id && contre.panne === pg.panne} onClick={() => setContre(pg)}>
                          <span>{pg.nom}</span>
                          <em>{"★".repeat(pg.ruse >= 1.65 ? 3 : pg.ruse >= 1.2 ? 2 : 1)}</em>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {!!sujet.lecons.length && <p className="muted small">Leçons utiles : {sujet.lecons.map((ref) => leconDe(ref)).filter((l) => l).map((l) => `${l!.ref} ${l!.title}`).join(" · ")}</p>}
                <div className="vs-pied">
                <div className="vs-stakes">
                  <span><small>Victoire</small><b className="vs-plus">{pts(enjeu.gain)}</b>{enjeu.gain > moi.palier.gain && <em>bonus de série</em>}</span>
                  <span><small>Défaite ou abandon</small><b className="vs-minus">{pts(-enjeu.perte)}</b></span>
                  <span><small>Prime</small><b>{fmtCr(prime)}</b><em>+{VS_XP_WIN} XP</em></span>
                </div>
                <div className="seg">
                  <button className="btn pri big vs-pret" onClick={go} autoFocus style={{ "--lecture": `${(lecture / LECTURE_S) * 100}%` } as React.CSSProperties}>Prêt · lancer le match <span className="vs-lecture">{lecture} s</span></button>
                  <Link className="btn big" href="/">Quitter</Link>
                </div>
                </div>
                <p className="muted small vs-note">Quitter une fois le match lancé compte comme une défaite.</p>
              </div>
            </div>
          )}
        </div>
      )}
      {phase === "review" && <button className="btn pri vs-reopen" onClick={() => setPhase("lost")}>Bilan du match</button>}
      {phase === "count" && <div className="vs-overlay clear"><div className="vs-count">{count || "Go !"}</div></div>}
      {(phase === "won" || phase === "lost") && result && (
        <div className="vs-overlay">
          <div className={`vs-card end ${phase}`}>
            <p className="kicker">{phase === "won" ? "Victoire" : "Défaite"}</p>
            <h2>{phase === "won" ? `Tu as battu ${bot.nom} !` : `${bot.nom} a terminé avant toi`}</h2>
            <BilanRang bilan={result.bilan} />
            <p className="muted">
              {phase === "won" ? `Montage validé en ${fmtClock(result.secs)}. +${fmtCr(result.prime)} · +${VS_XP_WIN} XP.` : `Son montage passait toute la fiche, en ${fmtClock(result.secs)}. Il avait fait ses ${prog.total} ${unite}.`}
              {result.bilan.serie >= 2 ? ` Série de ${result.bilan.serie} victoires.` : ""}
            </p>
            {epreuve === "sabotage" && sujet.subi && <p className="muted">Son piège dans ta carte : {sujet.subi.nom}.{contre ? ` Ton piège dans la sienne : ${contre.nom}.` : ""}</p>}
            <div className="seg center">
              <button className="btn pri big" onClick={onAgain}>Match suivant</button>
              {phase === "lost" && <button className="btn big" onClick={() => setPhase("review")}>Regarder sa plaque</button>}
              <Link className="btn big" href="/">Accueil</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Le rang après le match : l'emblème, les points gagnés ou perdus, la barre qui se remplit ou se vide, la promotion. */
function BilanRang({ bilan }: { bilan: Bilan }) {
  const a = rangOf(bilan.avant), b = rangOf(bilan.apres);
  const legende = b.palier.id === "legende";
  const from = bilan.monte ? 0 : bilan.descend ? 100 : (legende ? 1 : a.ratio) * 100;
  const to = (legende ? 1 : b.ratio) * 100;
  const [w, setW] = useState(from);
  useEffect(() => { const t = setTimeout(() => setW(to), 350); return () => clearTimeout(t); }, [to]);
  return (
    <div className={`vs-bilan${bilan.monte ? " up" : bilan.descend ? " down" : ""}`} style={{ ["--rc" as string]: b.palier.color }}>
      {bilan.monte && <p className="vs-promo">Promotion · {b.palier.id !== a.palier.id ? `palier ${b.palier.nom}` : b.nom}</p>}
      {bilan.descend && <p className="vs-demo">Rétrogradé en {b.nom}</p>}
      <div className="vs-bilan-row">
        <RangEmblem rang={b} size={92} className={bilan.monte ? "pop" : ""} />
        <div>
          <b className={`vs-big ${bilan.delta >= 0 ? "vs-plus" : "vs-minus"}`}>{pts(bilan.delta)}</b>
          <span className="vs-bilan-name">{b.nom} · {b.points.toLocaleString("fr-FR")} pts</span>
          <div className="rang-bar big" aria-hidden="true"><i style={{ width: `${w}%` }} /></div>
          <small className="muted">{legende ? "Tu es en Légende." : `${b.manque} pts avant ${b.suivant}`}</small>
        </div>
      </div>
    </div>
  );
}

/** Le mur d'un bot : ses certificats, ses badges, ses étoiles, et son rang. */
function palmaresOf(bot: Bot): Trophees {
  const { certs, badges, etoiles } = bot.palmares;
  const all = allBadges(EMPTY_PROGRESS);
  const max = etoilesMax();
  return {
    nom: bot.nom,
    etoiles: Math.round(etoiles * max),
    etoilesMax: max,
    rang: rangOf(bot.points),
    certs: LEVELS.map((l, i) => ({ n: i + 1, nom: l.cert, date: i < certs ? `2026-1${Math.min(2, i + 1)}-0${i + 2}` : undefined })),
    badges: all.map((b, i) => ({ nom: b.name, ok: i < Math.round(badges * all.length), rarete: b.rarete })),
  };
}

/** La fiche de contrôle du match, selon l'épreuve. */
function checksOf(s: Sujet): (c: MontageCtx) => Check[] {
  if (s.epreuve === "mesure") {
    // Un relevé fait reste acquis, même s'il sort du carnet de mesures.
    const faits = new Set<number>();
    return (c) => {
      s.taches!.forEach((t, i) => { if (c.log.some((m) => tacheFaite(t, m))) faits.add(i); });
      const marche = boardChecks(s.challenge, c.board).filter((x, i) => i < 3).every((x) => x.ok);
      return [
        ...s.taches!.map((t, i) => ({ label: t.texte, ok: faits.has(i) })),
        { label: "Le montage fonctionne toujours (rien de débranché, rien de grillé)", ok: marche },
      ];
    };
  }
  if (s.epreuve === "optimisation") {
    return (c) => {
      const n = c.board.parts.filter((p) => p.kind !== "wire").length;
      return [...boardChecks(s.challenge, c.board), { label: `Au plus ${s.maxParts} composants (${n} sur la plaque)`, ok: n <= s.maxParts! }];
    };
  }
  if (s.scope) {
    // L'oscilloscope : sonde et pince de masse aux deux bornes de la pièce visée, et un signal à l'écran.
    const { sur, texte } = s.scope;
    return (c) => {
      const net = nets(c.board);
      const sc = c.scope;
      const branche = !!sc?.tip && !!sc.gnd && ciblesOf(c.board, sur).some((p) => {
        const ends = [net(p.a), net(p.b)];
        return ends[0] !== ends[1] && ends.includes(net(sc.tip!)) && ends.includes(net(sc.gnd!)) && net(sc.tip!) !== net(sc.gnd!);
      });
      return [...boardChecks(s.challenge, c.board), { label: texte, ok: c.board.power && branche && (sc?.stats?.pp ?? 0) > 0.02 }];
    };
  }
  return (c) => boardChecks(s.challenge, c.board);
}
