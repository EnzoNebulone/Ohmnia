"use client";

import { useEffect, useRef } from "react";
import { holesOf, simulate, type Board } from "@/engine/breadboard";
import { MONTAGES } from "@/content/niveau-1/montages";
import { finalParts } from "@/components/etabli/Vignette";

const E12_TRAY = [100, 220, 330, 470, 680, 1000, 2200, 3300, 4700, 6800, 10000, 22000];

declare global {
  interface Window { __shots?: Record<string, string>; __shotsDone?: boolean }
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
        shots[m.id] = s.shoot(parts.flatMap((p) => holesOf(p)));
      }
      window.__shots = shots;
      window.__shotsDone = true;
    });
    return () => { alive = false; };
  }, []);
  return <div ref={host} style={{ position: "fixed", inset: 0, width: 480, height: 300 }} />;
}
