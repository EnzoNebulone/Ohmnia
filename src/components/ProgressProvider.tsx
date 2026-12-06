"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { BADGES, EMPTY_PROGRESS, localStore, type Progress } from "@/lib/progress";
import { MISSIONS, QUIZ } from "@/content/niveau-1";

interface Ctx {
  progress: Progress;
  update: (fn: (p: Progress) => Progress) => void;
  award: (xp: number, why: string) => void;
  badge: (id: string) => void;
  toast: (msg: string) => void;
  certCriteria: { label: string; ok: boolean; detail: string }[];
}

const ProgressContext = createContext<Ctx | null>(null);

export function useProgress(): Ctx {
  const c = useContext(ProgressContext);
  if (!c) throw new Error("useProgress doit être utilisé dans ProgressProvider");
  return c;
}

export function criteriaLevel1(p: Progress) {
  const quizOk = QUIZ.filter((q, i) => p.quiz[i] === q.answer).length;
  const missionsOk = MISSIONS.filter((m) => (p.missions[m.id] ?? 0) >= 2).length;
  return [
    { label: "Lire les 4 fiches de cours", ok: p.read.length >= 4, detail: `${p.read.length}/4` },
    { label: "Réussir le quiz sans faute", ok: quizOk === QUIZ.length, detail: `${quizOk}/${QUIZ.length}` },
    { label: "4 missions à 2 étoiles ou plus", ok: missionsOk >= MISSIONS.length, detail: `${missionsOk}/${MISSIONS.length}` },
    { label: "6 bonnes réponses au défi", ok: p.bestDefi >= 6, detail: `record ${p.bestDefi}` },
  ];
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

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((p) => {
      const next = fn(p);
      // Certification du niveau 1 : délivrée dès que tous les critères sont remplis.
      if (!next.certificates.niveau1 && criteriaLevel1(next).every((c) => c.ok)) {
        const code = "OH-N1-" + Math.random().toString(36).slice(2, 8).toUpperCase();
        const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
        return { ...next, xp: next.xp + 200, certificates: { ...next.certificates, niveau1: { date, code } } };
      }
      return next;
    });
  }, []);

  const award = useCallback(
    (xp: number, why: string) => {
      update((p) => ({ ...p, xp: p.xp + xp }));
      toast(`+${xp} XP · ${why}`);
    },
    [update, toast],
  );

  const badge = useCallback(
    (id: string) => {
      setProgress((p) => {
        if (p.badges.includes(id)) return p;
        const b = BADGES.find((x) => x.id === id);
        if (b) setTimeout(() => toast(`Badge débloqué : ${b.name}`), 900);
        return { ...p, badges: [...p.badges, id] };
      });
    },
    [toast],
  );

  return (
    <ProgressContext.Provider value={{ progress, update, award, badge, toast, certCriteria: criteriaLevel1(progress) }}>
      {children}
      <div className={`toast${message ? " on" : ""}`} role="status">
        {message}
      </div>
    </ProgressContext.Provider>
  );
}
