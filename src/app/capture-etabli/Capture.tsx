"use client";

import { useEffect, useRef } from "react";
import { simulate, type Board } from "@/engine/breadboard";
import { MONTAGES } from "@/content/niveau-1/montages";
import { finalParts } from "@/components/etabli/Vignette";

const E12_TRAY = [100, 220, 330, 470, 680, 1000, 2200, 3300, 4700, 6800, 10000, 22000];

declare global {
  interface Window { __shots?: Record<string, string>; __shotsDone?: boolean }
}

/**
 * La version floutée, cuite dans l'image : avant la réussite, la page ne reçoit que celle-ci,
 * il n'y a donc pas de filtre à retirer dans l'inspecteur du navigateur.
 */
export async function flou(src: string, w = 640, h = 400, light = 0.6): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#141416";
  g.fillRect(0, 0, w, h);
  g.filter = `grayscale(1) brightness(${light}) blur(${Math.round(w / 32)}px)`;
  const k = 1.15;
  g.drawImage(img, (w - w * k) / 2, (h - h * k) / 2, w * k, h * k);
  // Et réduite : même agrandie, il n'y a plus rien à lire.
  const t = document.createElement("canvas");
  t.width = Math.round(w / 8); t.height = Math.round(h / 8);
  t.getContext("2d")!.drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL("image/jpeg", 0.8);
}

/** Un dessin SVG de la page, couleurs de la feuille de style recopiées dedans, en image à part. */
export function svgUrl(svg: SVGSVGElement, w: number, h: number): string {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const src = [svg, ...Array.from(svg.querySelectorAll("*"))], dst = [copy, ...Array.from(copy.querySelectorAll("*"))];
  src.forEach((n, i) => {
    const cs = getComputedStyle(n);
    for (const k of ["fill", "stroke", "stroke-width", "opacity", "font-size", "font-family", "font-weight"]) (dst[i] as SVGElement).style.setProperty(k, cs.getPropertyValue(k));
  });
  copy.setAttribute("width", String(w)); copy.setAttribute("height", String(h));
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
}

export default function Capture() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true;
    import("@/components/etabli/scene").then(async ({ EtabliScene }) => {
      if (!alive || !host.current) return;
      const s = new EtabliScene(host.current, { hover: () => {}, clickHole: () => {}, clickPart: () => {}, action: () => {} });
      s.view("board");
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      await wait(1500);
      const shots: Record<string, string> = {};
      const only = new URLSearchParams(location.search).get("id");
      for (const m of MONTAGES) {
        if (only && m.id !== only) continue;
        const parts = finalParts(m.id);
        if (!parts) continue;
        const board: Board = { parts, power: true, volts: 9, supply: true, gen: m.gen, pileOhms: m.pileOhms };
        let sim;
        try { sim = simulate(board); } catch { sim = simulate({ ...board, power: false }); }
        s.update({
          parts, sim, power: true, board: {}, red: null, black: null, pending: null, lcd: "", mode: "V", tool: "", fuse: true,
          tray: { ...m.tray, resistors: m.tray.resistors === "E12" ? E12_TRAY : m.tray.resistors },
          sheet: { title: m.title, brief: "", checks: [], footer: "", canValidate: false, done: null },
          gen: m.gen?.label ?? null, genAt: m.gen?.at ?? null, scope: null,
        });
        await wait(120);
        shots[m.id] = s.shoot();
        shots[`flou/${m.id}`] = await flou(shots[m.id]);
      }
      window.__shots = shots;
      window.__shotsDone = true;
    });
    return () => { alive = false; };
  }, []);
  return <div ref={host} style={{ position: "fixed", inset: 0, width: 640, height: 400 }} />;
}
