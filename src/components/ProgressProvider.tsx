"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  BADGES, EMPTY_PROGRESS, criteriaLevel1, dayKey, localStore, markActive, streak,
  type Criterion, type Progress, type Stats,
} from "@/lib/progress";

interface Ctx {
  progress: Progress;
  /** false tant que la progression n'est pas lue depuis le navigateur. */
  loaded: boolean;
  update: (fn: (p: Progress) => Progress) => void;
  /** Remplace toute la progression (import, remise à zéro). */
  replace: (p: Progress) => void;
  award: (xp: number, why: string) => void;
  badge: (id: string) => void;
  bump: (stat: keyof Stats, by?: number) => void;
  toast: (msg: string) => void;
  certCriteria: Criterion[];
}

const ProgressContext = createContext<Ctx | null>(null);

export function useProgress(): Ctx {
  const c = useContext(ProgressContext);
  if (!c) throw new Error("useProgress doit être utilisé dans ProgressProvider");
  return c;
}

function withBadge(p: Progress, id: string, today: string): Progress {
  if (p.badges.includes(id)) return p;
  return { ...p, badges: [...p.badges, id], badgeDates: { ...p.badgeDates, [id]: today } };
}

/** Règles appliquées après chaque changement : activité du jour, série, certification. */
function settle(next: Progress): { p: Progress; events: string[] } {
  const today = dayKey();
  const events: string[] = [];
  let p = markActive(next, today);
  if (streak(p.activeDays, today) >= 3 && !p.badges.includes("assidu")) {
    p = withBadge(p, "assidu", today);
    events.push("badge:assidu");
  }
  if (!p.certificates.niveau1 && criteriaLevel1(p).every((c) => c.ok)) {
    const code = "OH-N1-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    p = { ...p, xp: p.xp + 200, certificates: { ...p.certificates, niveau1: { date: today, code } } };
    p = withBadge(p, "certifie", today);
    events.push("cert:niveau1");
  }
  return { p, events };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setProgress(localStore.load());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStore.save(progress);
  }, [progress, loaded]);

  const toast = useCallback((msg: string) => {
    setMessage(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2600);
  }, []);

  const announce = useCallback(
    (events: string[]) => {
      for (const e of events) {
        if (e === "cert:niveau1") setTimeout(() => toast("Certification obtenue : Bases de l'électricité · +200 XP"), 1200);
        else if (e.startsWith("badge:")) {
          const b = BADGES.find((x) => x.id === e.slice(6));
          if (b) setTimeout(() => toast(`Badge débloqué : ${b.name}`), 900);
        }
      }
    },
    [toast],
  );

  const update = useCallback(
    (fn: (p: Progress) => Progress) => {
      setProgress((prev) => {
        const { p, events } = settle(fn(prev));
        if (events.length) announce(events);
        return p;
      });
    },
    [announce],
  );

  const replace = useCallback((p: Progress) => setProgress(p), []);

  const award = useCallback(
    (xp: number, why: string) => {
      update((p) => ({ ...p, xp: p.xp + xp }));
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

  return (
    <ProgressContext.Provider
      value={{ progress, loaded, update, replace, award, badge, bump, toast, certCriteria: criteriaLevel1(progress) }}
    >
      {children}
      <div className={`toast${message ? " on" : ""}`} role="status">
        {message}
      </div>
    </ProgressContext.Provider>
  );
}
