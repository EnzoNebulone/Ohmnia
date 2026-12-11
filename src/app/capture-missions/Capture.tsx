"use client";

import { useEffect, useRef } from "react";
import { CONCEPTIONS } from "@/engine/conceptions";
import { correctionOf } from "@/components/niveau1/Missions";
import { CorrectionMini } from "@/components/niveau1/Conception";
import { flou, svgUrl } from "../capture-etabli/Capture";

/** Chaque correction dessinée dans un cadre de carte, puis passée en image floutée (window.__shots). */
export default function Capture() {
  const host = useRef<HTMLDivElement>(null);
  const list = CONCEPTIONS.filter((m) => correctionOf(m.id));
  useEffect(() => {
    (async () => {
      await new Promise((r) => setTimeout(r, 800));
      const shots: Record<string, string> = {};
      for (const el of Array.from(host.current!.querySelectorAll<HTMLElement>("[data-id]"))) {
        const svg = el.querySelector("svg");
        if (!svg) continue;
        const url = svgUrl(svg, 720, 340);
        shots[el.dataset.id!] = await flou(url, 720, 340, 1.6);
      }
      window.__shots = shots;
      window.__shotsDone = true;
    })();
  }, []);
  return (
    <div ref={host} style={{ display: "grid", gap: 8, background: "#141416", color: "#ddd" }}>
      {list.map((m) => (
        <div key={m.id} data-id={m.id} style={{ width: 720, height: 340 }}>
          <CorrectionMini parts={correctionOf(m.id)!} volts={m.variants[0].volts} revealed={false} />
        </div>
      ))}
    </div>
  );
}
