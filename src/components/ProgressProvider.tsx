"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  EMPTY_PROGRESS, criteria, criteriaLevel1, dayKey, localStore, markActive, streak,
  type Criterion, type Progress, type Stats, type XpSource,
} from "@/lib/progress";
import { badgeName, newAutoBadges } from "@/lib/recompenses";
import { cloudConfigured, supabase } from "@/lib/supabase";
import { LAST_LEVEL, NODE_XP, PARCOURS, currentIndex, nodeDone, unlockedBy } from "@/lib/parcours";
import { stepOf } from "@/lib/nextStep";
import { LEVELS, TITLES, addXpTo, titleOf } from "@/lib/progress";
import { CARNET_XP, corriger, noter, type NouvelleErreur } from "@/lib/carnet";
import { carteNom, cartesMeritees, decouvrir } from "@/lib/collection";
import { CARTE_XP, COLLECTION_IDS } from "@/content/composants";
import Link from "next/link";
import { choose, fetchRemote, pushRemote } from "@/lib/sync";
import { toutDebloque } from "@/lib/toutDebloque";

export interface CloudState {
  configured: boolean;
  email: string | null;
  status: "off" | "syncing" | "ok" | "error";
  lastSync: number | null;
  error: string | null;
  signIn: (email: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  syncNow: () => void;
}

interface Ctx {
  progress: Progress;
  /** false tant que la progression n'est pas lue depuis le navigateur. */
  loaded: boolean;
  update: (fn: (p: Progress) => Progress) => void;
  /** Remplace toute la progression (import, remise à zéro). */
  replace: (p: Progress) => void;
  /** XP gagnée, rangée dans sa catégorie (cours, mission, défi, établi, boss, challenge). */
  award: (xp: number, why: string, src: XpSource) => void;
  badge: (id: string) => void;
  bump: (stat: keyof Stats, by?: number) => void;
  toast: (msg: string) => void;
  /** Note une erreur au carnet (une fois par clé, recomptée ensuite). */
  erreur: (key: string, e: NouvelleErreur) => void;
  /** Corrige une erreur du carnet ; rejouée depuis le carnet, elle rapporte de l'XP. */
  corrige: (key: string, fromCarnet?: boolean) => void;
  /** Composants posés : les nouveaux entrent dans la collection. */
  decouvre: (ids: string[]) => void;
  certCriteria: Criterion[];
  cloud: CloudState;
  /** Mode test : tout est ouvert, les essais se font sur une copie qui n'est jamais enregistrée. */
  testMode: boolean;
  setTestMode: (on: boolean) => void;
}

const TEST_KEY = "ohmnia-test-mode";

const ProgressContext = createContext<Ctx | null>(null);

export function useProgress(): Ctx {
  const c = useContext(ProgressContext);
  if (!c) throw new Error("useProgress doit être utilisé dans ProgressProvider");
  return c;
}

/** Ajoute de l'XP en la rangeant dans sa catégorie. */
export const addXp = addXpTo;

function withBadge(p: Progress, id: string, today: string): Progress {
  if (p.badges.includes(id)) return p;
  return { ...p, badges: [...p.badges, id], badgeDates: { ...p.badgeDates, [id]: today } };
}

/** Règles appliquées après chaque changement : étapes validées, niveau, série, certification. */
function settle(next: Progress, prev: Progress): { p: Progress; events: string[] } {
  const today = dayKey();
  const events: string[] = [];
  let p = markActive({ ...next, updatedAt: Date.now() }, today);
  // Chaque étape du fil qui vient d'être validée rapporte un bonus et se fête.
  for (const n of PARCOURS) {
    if (n.kind !== "certif" && nodeDone(p, n) && !nodeDone(prev, n)) {
      p = addXp(p, NODE_XP, "etape");
      events.push(`node:${n.id}`);
    }
  }
  if (streak(p.activeDays, today) >= 3 && !p.badges.includes("assidu")) {
    p = withBadge(p, "assidu", today);
    events.push("badge:assidu");
  }
  for (let level = 1; level <= LAST_LEVEL; level++) {
    const key = `niveau${level}`;
    if (!p.certificates[key] && criteria(p, level).every((c) => c.ok)) {
      const code = `OH-N${level}-` + Math.random().toString(36).slice(2, 8).toUpperCase();
      p = { ...addXp(p, 200, "certif"), certificates: { ...p.certificates, [key]: { date: today, code } } };
      p = withBadge(p, "certifie", today);
      events.push(`cert:${key}`);
    }
  }
  // Les badges calculés d'après tout le contenu (sections, séries, étoiles, XP…).
  for (const id of newAutoBadges(p)) { p = withBadge(p, id, today); events.push(`badge:${id}`); }
  if (titleOf(p.xp).index > titleOf(prev.xp).index) events.push(`title:${titleOf(p.xp).name}`);
  return { p, events };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [sandbox, setSandbox] = useState<Progress | null>(null);
  const inSandbox = useRef(false);
  inSandbox.current = sandbox !== null;

  useEffect(() => {
    let p = localStore.load();
    // Les badges calculés déjà mérités (progression d'avant la v4.11) sont accordés dès l'arrivée.
    const today = dayKey();
    for (const id of newAutoBadges(p)) p = withBadge(p, id, today);
    // Collection (v4.12) : les composants des missions déjà réussies sont acquis.
    p = decouvrir(p, cartesMeritees(p), today).p;
    setProgress(p);
    try { if (localStorage.getItem(TEST_KEY) === "1") setSandbox(toutDebloque(p, today)); } catch { /* stockage indisponible */ }
    setLoaded(true);
  }, []);

  const progressRefReal = useRef(progress);
  progressRefReal.current = progress;

  const setTestMode = useCallback((on: boolean) => {
    setSandbox(on ? toutDebloque(progressRefReal.current, dayKey()) : null);
    try { if (on) localStorage.setItem(TEST_KEY, "1"); else localStorage.removeItem(TEST_KEY); } catch { /* stockage indisponible */ }
  }, []);

  useEffect(() => {
    if (loaded) localStore.save(progress);
  }, [progress, loaded]);

  const toast = useCallback((msg: string) => {
    setMessage(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2600);
  }, []);

  const [party, setParty] = useState<Party | null>(null);
  const announce = useCallback(
    (events: string[]) => {
      const node = events.findLast((e) => e.startsWith("node:"));
      const title = events.find((e) => e.startsWith("title:"));
      const cert = events.find((e) => e.startsWith("cert:"));
      if (cert) {
        const n = Number(cert.slice("cert:niveau".length));
        const next = LEVELS[n];
        const built = n + 1 <= LAST_LEVEL;
        setParty({
          kind: "cert", title: "Certification obtenue",
          sub: `${LEVELS[n - 1]?.cert ?? "Niveau " + n} · +200 XP.${next ? (built ? ` Le niveau ${n + 1}, ${next.name}, est débloqué.` : ` Le niveau ${n + 1}, ${next.name}, arrive bientôt.`) : " Tu as fini tout le parcours !"}`,
          ...(next && built ? { href: `/niveau/${n + 1}/cours`, cta: `Entrer dans le niveau ${n + 1}` } : {}),
        });
      }
      else if (node) setParty({ kind: "node", id: node.slice(5), title: title ? title.slice(6) : null });
      else if (title) {
        const name = title.slice(6);
        const motto = TITLES.find((t) => t.name === name)?.motto ?? "";
        setParty((prev) => (prev?.kind === "node" ? { ...prev, title: name } : { kind: "level", title: `Nouveau titre : ${name}`, sub: motto }));
      }
      const badges = events.filter((e) => e.startsWith("badge:")).map((e) => badgeName(e.slice(6))).filter(Boolean);
      if (badges.length) setTimeout(() => toast(badges.length === 1 ? `Badge débloqué : ${badges[0]}` : `${badges.length} badges débloqués : ${badges.join(", ")}`), 900);
    },
    [toast],
  );

  const update = useCallback(
    (fn: (p: Progress) => Progress) => {
      if (inSandbox.current) {
        setSandbox((prev) => {
          if (!prev) return prev;
          const { p, events } = settle(fn(prev), prev);
          if (events.length) announce(events);
          return { ...p, sandbox: true };
        });
        return;
      }
      setProgress((prev) => {
        const { p, events } = settle(fn(prev), prev);
        if (events.length) announce(events);
        return p;
      });
    },
    [announce],
  );

  const replace = useCallback((p: Progress) => setProgress({ ...p, updatedAt: Date.now() }), []);

  // --- Sauvegarde en ligne ---
  const [user, setUser] = useState<{ id: string; email: string | null } | null>(null);
  const [status, setStatus] = useState<CloudState["status"]>("off");
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const pushedAt = useRef(0);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      setUser(u ? { id: u.id, email: u.email ?? null } : null);
    });
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser((prev) => (u ? (prev?.id === u.id ? prev : { id: u.id, email: u.email ?? null }) : null));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const push = useCallback(async (p: Progress) => {
    const sb = supabase();
    if (!sb || !user) return;
    setStatus("syncing");
    try {
      await pushRemote(sb, user.id, p);
      pushedAt.current = p.updatedAt;
      setStatus("ok");
      setLastSync(Date.now());
      setCloudError(null);
    } catch (e) {
      setStatus("error");
      setCloudError(e instanceof Error ? e.message : String(e));
    }
  }, [user]);

  // À la connexion : on compare les deux versions et on garde la plus récente.
  useEffect(() => {
    const sb = supabase();
    setReady(false);
    if (!sb || !user || !loaded) {
      setStatus("off");
      return;
    }
    let cancelled = false;
    (async () => {
      setStatus("syncing");
      try {
        const remote = await fetchRemote(sb, user.id);
        if (cancelled) return;
        const local = progressRef.current;
        if (choose(local, remote) === "remote" && remote) {
          pushedAt.current = remote.updatedAt;
          setProgress(remote);
          setStatus("ok");
          setLastSync(Date.now());
          toast("Progression récupérée depuis ta sauvegarde en ligne");
        } else {
          await push(local);
        }
        setReady(true);
      } catch (e) {
        if (cancelled) return;
        setStatus("error");
        setCloudError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, loaded, push, toast]);

  // Ensuite : chaque changement est envoyé après 1,5 s de calme.
  useEffect(() => {
    if (!ready || !user || progress.updatedAt === pushedAt.current) return;
    const t = setTimeout(() => push(progress), 1500);
    return () => clearTimeout(t);
  }, [progress, ready, user, push]);

  const signIn = useCallback(async (email: string) => {
    const sb = supabase();
    if (!sb) return "La sauvegarde en ligne n'est pas configurée.";
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/profil` } });
    if (!error) return null;
    return /fetch/i.test(error.message) ? "Impossible de joindre Supabase. Vérifie l'adresse du projet et ta connexion." : error.message;
  }, []);

  const signOut = useCallback(async () => {
    await supabase()?.auth.signOut();
    setUser(null);
    setStatus("off");
  }, []);

  const cloud: CloudState = {
    configured: cloudConfigured,
    email: user?.email ?? null,
    status,
    lastSync,
    error: cloudError,
    signIn,
    signOut,
    syncNow: () => push(progressRef.current),
  };

  const award = useCallback(
    (xp: number, why: string, src: XpSource) => {
      update((p) => addXp(p, xp, src));
      toast(`+${xp} XP · ${why}`);
    },
    [update, toast],
  );

  const badge = useCallback(
    (id: string) => {
      update((p) => {
        if (p.badges.includes(id)) return p;
        announce([`badge:${id}`]);
        return withBadge(p, id, dayKey());
      });
    },
    [update, announce],
  );

  const bump = useCallback(
    (stat: keyof Stats, by = 1) => update((p) => ({ ...p, stats: { ...p.stats, [stat]: p.stats[stat] + by } })),
    [update],
  );

  const shown = useRef(progress);
  shown.current = sandbox ?? progress;

  const erreur = useCallback(
    (key: string, e: NouvelleErreur) => update((p) => noter(p, key, e, dayKey())),
    [update],
  );

  const corrige = useCallback(
    (key: string, fromCarnet = false) => {
      const e = shown.current.erreurs?.[key];
      if (!e || e.ok) return;
      update((p) => {
        const q = corriger(p, key, dayKey());
        return fromCarnet && q !== p ? addXpTo(q, CARNET_XP, "carnet") : q;
      });
      if (fromCarnet) toast(`+${CARNET_XP} XP · erreur corrigée`);
    },
    [update, toast],
  );

  const decouvre = useCallback(
    (ids: string[]) => {
      const fresh = ids.filter((id) => COLLECTION_IDS.has(id) && !shown.current.composants?.[id]);
      if (!fresh.length) return;
      update((p) => decouvrir(p, fresh, dayKey()).p);
      const names = [...new Set(fresh)].map(carteNom);
      toast(names.length === 1 ? `Nouvelle carte : ${names[0]} · +${CARTE_XP} XP` : `${names.length} nouvelles cartes : ${names.join(", ")}`);
    },
    [update, toast],
  );

  return (
    <ProgressContext.Provider
      value={{ progress: sandbox ?? progress, loaded, update, replace, award, badge, bump, toast, erreur, corrige, decouvre, certCriteria: criteriaLevel1(sandbox ?? progress), cloud, testMode: sandbox !== null, setTestMode }}
    >
      {children}
      {party && <Celebration party={party} progress={sandbox ?? progress} close={() => setParty(null)} />}
      <div className={`toast${message ? " on" : ""}`} role="status">
        {message}
      </div>
    </ProgressContext.Provider>
  );
}

type Party = { kind: "node"; id: string; title: string | null } | { kind: "level" | "cert"; title: string; sub: string; href?: string; cta?: string };

const CONFETTI = Array.from({ length: 36 }, (_, i) => i);

/** La fête : étape validée, ce qui vient de se débloquer, et la suite en un clic. */
function Celebration({ party, progress, close }: { party: Party; progress: Progress; close: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [close]);
  let title: string;
  let sub: string;
  let next: { href: string; title: string; cta: string } | null = null;
  let unlocked: string[] = [];
  if (party.kind === "node") {
    unlocked = unlockedBy(progress, party.id).map((n) => n.title);
    const i = PARCOURS.findIndex((n) => n.id === party.id);
    const done = PARCOURS[i];
    title = "Étape validée !";
    sub = `${done?.title ?? ""} · +${NODE_XP} XP${party.title ? ` · Nouveau titre : ${party.title}` : ""}`;
    const cur = currentIndex(progress);
    if (cur < PARCOURS.length) {
      const st = stepOf(progress, PARCOURS[cur]);
      next = { href: st.href, title: st.title, cta: st.cta };
    }
  } else {
    title = party.title;
    sub = party.sub;
    if (party.href) next = { href: party.href, title: party.cta ?? "", cta: party.cta ?? "Continuer" };
  }
  return (
    <div className="party" role="dialog" aria-modal="true" aria-label={title} onClick={close}>
      <div className="confetti" aria-hidden="true">
        {CONFETTI.map((i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.07}s`, background: ["#ffc700", "#f2f2f2", "#4fd685", "#ff5a4a", "#5a8bff"][i % 5] }} />)}
      </div>
      <div className="party-card" onClick={(e) => e.stopPropagation()}>
        <div className="party-icon" aria-hidden="true">{party.kind === "cert" ? "★" : party.kind === "level" ? "↑" : "✓"}</div>
        <h2>{title}</h2>
        <p className="muted">{sub}</p>
        {next && (
          <div className="party-next">
            <small>{party.kind === "node" ? "Prochaine étape conseillée" : "Débloqué"}</small>
            <b>{next.title}</b>
            {unlocked.length > 0 && (
              <p className="small muted party-unlocked">
                {unlocked.length > 1 ? `${unlocked.length} étapes s'ouvrent` : "S'ouvre"} : {unlocked.slice(0, 4).join(" · ")}{unlocked.length > 4 ? "…" : ""}
              </p>
            )}
          </div>
        )}
        <div className="seg center">
          {next ? <Link className="btn pri big" href={next.href} onClick={close}>{next.cta} →</Link> : <button className="btn pri big" onClick={close}>Continuer</button>}
          {next && <button className="btn big" onClick={close}>Plus tard</button>}
        </div>
      </div>
    </div>
  );
}
