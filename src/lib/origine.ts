"use client";

import { useEffect, useState } from "react";

/**
 * D'où l'on a lancé un élément : le fil rouge, ou la page globale d'un type (Cours, Missions…).
 * La flèche retour d'un cours, d'une mission, d'un défi, d'un montage ou d'un boss y ramène.
 * Gardé pour l'onglet en cours seulement (sessionStorage).
 */
export interface Origine { href: string; label: string }

const KEY = "ohmnia-origine";
const AT = "ohmnia-fil-at";

export function setOrigine(o: Origine): void {
  try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch { /* stockage indisponible */ }
}

function getOrigine(): Origine | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    const o = raw ? (JSON.parse(raw) as Origine) : null;
    return o && typeof o.href === "string" && o.href.startsWith("/") ? o : null;
  } catch {
    return null;
  }
}

/** Le retour à afficher : l'origine enregistrée, sinon la page globale par défaut. */
export function useOrigine(fallback: Origine): Origine {
  const [o, setO] = useState(fallback);
  useEffect(() => { setO(getOrigine() ?? fallback); }, [fallback.href, fallback.label]); // eslint-disable-line react-hooks/exhaustive-deps
  return o;
}

/** La bulle du fil rouge qu'on vient d'ouvrir : on y revient au retour. */
export function setFilAt(id: string): void {
  try { sessionStorage.setItem(AT, id); } catch { /* stockage indisponible */ }
}
export function takeFilAt(): string | null {
  try {
    const id = sessionStorage.getItem(AT);
    sessionStorage.removeItem(AT);
    return id;
  } catch {
    return null;
  }
}

/** Les pages globales, par section de niveau. */
export const HUB_OF = { cours: ["/cours", "Cours"], missions: ["/missions", "Missions"], defi: ["/defis", "Défis"], etabli: ["/etabli", "Établi 3D"], boss: ["/boss", "Boss"] } as const;
export const hubOrigine = (s: keyof typeof HUB_OF, level: number): Origine => ({ href: `${HUB_OF[s][0]}?n=${level}`, label: HUB_OF[s][1] });

/**
 * Une leçon ouverte depuis un schéma en cours (« Leçons utiles ») : la flèche retour du cours ramène au schéma.
 * Oubliée dès qu'on quitte les pages de cours (voir useOublieRetourLecon).
 */
const LECON = "ohmnia-retour-lecon";
export function setRetourLecon(o: Origine): void {
  try { sessionStorage.setItem(LECON, JSON.stringify(o)); } catch { /* stockage indisponible */ }
}
export function getRetourLecon(): Origine | null {
  try {
    const raw = sessionStorage.getItem(LECON);
    const o = raw ? (JSON.parse(raw) as Origine) : null;
    return o && typeof o.href === "string" && o.href.startsWith("/") && !o.href.startsWith("//") ? o : null;
  } catch {
    return null;
  }
}
/** Le retour d'un cours : le schéma d'où l'on vient, sinon l'origine habituelle. */
export function useOrigineCours(fallback: Origine): Origine & { lecon?: boolean } {
  const o = useOrigine(fallback);
  const [r, setR] = useState<Origine | null>(null);
  useEffect(() => { setR(getRetourLecon()); }, []);
  return r ? { ...r, lecon: true } : o;
}
/** Hors des pages de cours, le retour vers le schéma n'a plus lieu d'être. */
export function oublieRetourLecon(path: string): void {
  if (/^\/niveau\/\d+\/cours/.test(path)) return;
  try { sessionStorage.removeItem(LECON); } catch { /* stockage indisponible */ }
}
