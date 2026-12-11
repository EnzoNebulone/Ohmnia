"use client";
/**
 * L'aperçu 3D de la boutique. La scène (three.js, modèle, shaders) est chargée à la demande : la vitrine s'affiche
 * tout de suite, et un écran d'attente couvre l'aperçu jusqu'à sa première image.
 */
import { useEffect, useRef, useState } from "react";
import { Chargement3D } from "../Chargement3D";
import type { ApercuApi, Cadre } from "./apercuScene";
import type { Look, Setup } from "@/content/boutique";

export function Apercu({ look, setup, name, cadre, trophees }: { look: Look; setup: Setup; name: string; cadre: Cadre; trophees: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<ApercuApi | null>(null);
  const [pret, setPret] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    let a: ApercuApi | null = null;
    void import("./apercuScene").then(({ creerApercu }) => {
      if (!alive || !host.current) return;
      try { a = creerApercu(host.current, { pret: () => alive && setPret(true), occupe: (on) => alive && setOccupe(on) }); } catch { setPret(true); return; } // pas de WebGL
      api.current = a;
      setTick((t) => t + 1);
    });
    return () => { alive = false; a?.dispose(); api.current = null; };
  }, []);

  useEffect(() => { api.current?.frame(cadre); }, [cadre, tick]);
  useEffect(() => { api.current?.setLook(look, setup, name, trophees); }, [look, setup, name, trophees, tick]);

  return (
    <>
      <div ref={host} className="bq-apercu" />
      <Chargement3D on={!pret} titre="Ton poste se prépare" sous="Ton personnage enfile sa tenue" />
      <span className={`bq-busy${occupe && pret ? " on" : ""}`} aria-hidden="true" />
    </>
  );
}
