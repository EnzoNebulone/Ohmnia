"use client";

import { useEffect, useRef } from "react";
import { CONCEPTIONS } from "@/engine/conceptions";
import { correctionOf } from "@/components/niveau1/Missions";
import { CorrectionMini } from "@/components/niveau1/Conception";
import { flou } from "../capture-etabli/Capture";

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
        // Les couleurs viennent de la feuille de style : on les recopie dans le dessin, qui devient une image à part.
        const copy = svg.cloneNode(true) as SVGSVGElement;
        const src = [svg, ...Array.from(svg.querySelectorAll("*"))], dst = [copy, ...Array.from(copy.querySelectorAll("*"))];
        src.forEach((n, i) => {
          const cs = getComputedStyle(n);
          for (const k of ["fill", "stroke", "stroke-width", "opacity", "font-size", "font-family", "font-weight"]) (dst[i] as SVGElement).style.setProperty(k, cs.getPropertyValue(k));
        });
        copy.setAttribute("width", "720"); copy.setAttribute("height", "340");
        const xml = new XMLSerializer().serializeToString(copy);
        const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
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
