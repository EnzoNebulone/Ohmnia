"use client";
/**
 * Le portrait d'un personnage, rendu une fois en 3D puis gardé en image : la tête, ou la zone de l'article
 * (jambes, taille, pieds). L'image vient du cache quand elle y est ; sinon elle est dessinée à son tour dans la file
 * d'attente (portraits.ts), seulement quand la vignette approche de l'écran. En attendant : un reflet qui balaie.
 */
import { useEffect, useRef, useState } from "react";
import { lookOf, type Look } from "@/content/boutique";
import { cleDe, dejaLa, demander, type Zone } from "./portraits";

export type { Zone };

export function Portrait({ look, className, zone = "tete" }: { look: Partial<Look> | undefined; className?: string; zone?: Zone }) {
  const key = JSON.stringify(lookOf(look));
  const [vu, setVu] = useState<{ cle: string; src: string | null } | null>(null);
  const ref = useRef<HTMLSpanElement>(null);
  const cle = cleDe(JSON.parse(key), zone);
  const src = vu?.cle === cle ? vu.src : dejaLa(cle);
  useEffect(() => {
    const el = ref.current;
    if (!el || dejaLa(cle)) return;
    let annuler: (() => void) | null = null;
    const lancer = () => { annuler ??= demander(JSON.parse(key), zone, (url) => setVu({ cle, src: url })); };
    // Pas avant d'approcher de l'écran : une liste de cinquante coupes ne dessine que celles qu'on regarde.
    if (typeof IntersectionObserver === "undefined") { lancer(); return () => annuler?.(); }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); lancer(); } }, { rootMargin: "240px" });
    io.observe(el);
    return () => { io.disconnect(); annuler?.(); };
  }, [key, zone, cle]);
  return <span ref={ref} className={`portrait ${className ?? ""}${src ? "" : " wait"}`} aria-hidden="true">{src && <img src={src} alt="" decoding="async" />}</span>;
}
