"use client";

import { useEffect, useRef, useState } from "react";

/** Plein écran d'une scène 3D : le canevas suit la taille de son hôte, Échap pour sortir. */
export function useFullscreen<T extends HTMLElement>(onError?: (why: string) => void) {
  const ref = useRef<T>(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const on = () => setFull(!!ref.current && document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggle = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else ref.current?.requestFullscreen?.().catch(() => onError?.("Le plein écran n'est pas disponible dans ce navigateur."));
  };
  return { ref, full, toggle };
}

export function FullscreenButton({ full, toggle }: { full: boolean; toggle: () => void }) {
  return (
    <button className="btn icon" aria-label={full ? "Quitter le plein écran" : "Plein écran"} title={full ? "Quitter le plein écran (Échap)" : "Plein écran"} onClick={toggle}>
      {full ? "⤡" : "⛶"}
    </button>
  );
}

/** L'élément en plein écran, s'il y en a un : seuls ses descendants restent visibles, les fenêtres globales s'y rendent. */
export function useCouchePleinEcran(): Element | null {
  const [el, setEl] = useState<Element | null>(null);
  useEffect(() => {
    const on = () => setEl(document.fullscreenElement);
    on();
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  return el;
}
