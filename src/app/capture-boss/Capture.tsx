"use client";

import { useEffect, useRef } from "react";
import { simulate, type Board, type Part } from "@/engine/breadboard";
import { BOSSES } from "@/content/boss";
import { BOSS_SOL, BOSS_STEPS } from "@/content/boss/solutions";
import { CorrectionMini } from "@/components/niveau1/Conception";
import { flou, svgUrl } from "../capture-etabli/Capture";

const W = 720, H = 400;
const E12_TRAY = [100, 220, 330, 470, 680, 1000, 2200, 3300, 4700, 6800, 10000, 22000];
const key = (b: { level: number; chapter: number }) => `${b.level}-${b.chapter}`;

function schemaOf(b: (typeof BOSSES)[number]) {
  const sol = BOSS_SOL[b.mission.id as keyof typeof BOSS_SOL] as ((v: unknown, i: number) => Parameters<typeof CorrectionMini>[0]["parts"]) | undefined;
  try { return sol ? sol(b.mission.variants[0], 0) : null; } catch { return null; }
}

function partsOf(b: (typeof BOSSES)[number]): Part[] {
  let parts = b.montage.start.map((p) => ({ ...p }));
  for (const s of (BOSS_STEPS as Record<string, { parts?: (ps: Part[]) => Part[] }[]>)[b.montage.id] ?? []) if (s.parts) parts = s.parts(parts);
  return parts;
}

const load = async (src: string) => { const i = new Image(); i.src = src; await i.decode(); return i; };

/** Le schéma en haut à gauche, l'établi en bas à droite, et l'éclair jaune qui les sépare en diagonale. */
async function compose(schema: string | null, photo: string): Promise<string> {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#141416";
  g.fillRect(0, 0, W, H);
  // L'éclair : une ligne brisée d'en haut (aux deux tiers) jusqu'en bas (au tiers).
  const bolt: [number, number][] = [[W * 0.6, -10], [W * 0.5, H * 0.36], [W * 0.56, H * 0.38], [W * 0.38, H * 0.72], [W * 0.44, H * 0.74], [W * 0.3, H + 10]];
  const side = (right: boolean) => {
    g.beginPath();
    g.moveTo(right ? W + 10 : -10, -10);
    bolt.forEach(([x, y]) => g.lineTo(x, y));
    g.lineTo(right ? W + 10 : -10, H + 10);
    g.closePath();
  };
  const img = await load(photo);
  g.save(); side(true); g.clip();
  const k = 1.05, pw = img.width * k, ph = img.height * k;
  g.drawImage(img, 200, (H - ph) / 2 + 30, pw, ph);
  g.restore();
  if (schema) {
    const s = await load(schema);
    g.save(); side(false); g.clip();
    g.fillStyle = "#141416"; g.fillRect(0, 0, W, H);
    g.drawImage(s, 0, 4, W * 0.5, H * 0.78);
    g.restore();
  }
  g.lineJoin = "miter";
  g.beginPath(); bolt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.shadowColor = "#ffcc00"; g.shadowBlur = 24;
  g.strokeStyle = "#f5c400"; g.lineWidth = 12; g.stroke();
  g.shadowBlur = 0;
  g.strokeStyle = "#fff6c8"; g.lineWidth = 3; g.stroke();
  return c.toDataURL("image/jpeg", 0.78);
}

export default function Capture() {
  const host = useRef<HTMLDivElement>(null);
  const sch = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true;
    import("@/components/etabli/scene").then(async ({ EtabliScene }) => {
      if (!alive || !host.current) return;
      const s = new EtabliScene(host.current, { hover: () => {}, clickHole: () => {}, clickPart: () => {}, action: () => {} });
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      await wait(1500);
      const shots: Record<string, string> = {};
      const only = new URLSearchParams(location.search).get("id");
      for (const b of BOSSES) {
        if (only && key(b) !== only) continue;
        const parts = partsOf(b);
        const m = b.montage;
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
        const photo = s.shoot();
        const svg = sch.current!.querySelector<SVGSVGElement>(`[data-id="${key(b)}"] svg`);
        const img = await compose(svg ? svgUrl(svg, W * 0.5, H * 0.78) : null, photo);
        shots[key(b)] = img;
        shots[`flou/${key(b)}`] = await flou(img, W, H, 0.7);
      }
      window.__shots = shots;
      window.__shotsDone = true;
    });
    return () => { alive = false; };
  }, []);
  return (
    <>
      <div ref={host} style={{ position: "fixed", inset: 0, width: 640, height: 400 }} />
      <div ref={sch} style={{ position: "absolute", top: 420, left: 0 }}>
        {BOSSES.map((b) => {
          const parts = schemaOf(b);
          return parts && <div key={key(b)} data-id={key(b)} style={{ width: W * 0.5, height: H * 0.78 }}><CorrectionMini parts={parts} volts={b.mission.variants[0].volts} revealed /></div>;
        })}
      </div>
    </>
  );
}
