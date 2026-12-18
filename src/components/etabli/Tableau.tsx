"use client";

/** Tableau blanc de l'établi : l'éditeur en grand (le tableau lui-même est un objet de la scène 3D). */
import { useEffect, useRef, useState } from "react";
import { TAB_H, TAB_W, drawTableau, hitStroke, tabFont, type Stroke } from "@/lib/tableau";

const COLORS: [string, string][] = [["#1b1b1d", "Noir"], ["#d1302b", "Rouge"], ["#1f8a3c", "Vert"], ["#c47a00", "Orange"]];
const SIZES: [number, string][] = [[5, "Fin"], [10, "Moyen"], [18, "Gros"]];
const TEXT_SIZE: Record<number, number> = { 5: 34, 10: 48, 18: 72 };
type Tool = "pen" | "text" | "erase";

/** Curseurs dessinés : les curseurs système (croix, « cell ») sont blancs sur certains systèmes, donc
 *  invisibles sur le tableau blanc. Chacun a un contour noir et un liseré blanc pour se voir partout. */
const svgCursor = (w: number, h: number, body: string, fallback: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}") ${w / 2} ${h / 2}, ${fallback}`;
const PEN_DOT: Record<number, number> = { 5: 6, 10: 10, 18: 16 };
function penCursor(color: string, size: number) {
  const d = PEN_DOT[size] ?? 10, w = 32, c = w / 2, r = d / 2;
  return svgCursor(w, w,
    `<path d='M${c} 1v${c - r - 4}M${c} ${c + r + 4}V${w - 1}M1 ${c}h${c - r - 4}M${c + r + 4} ${c}H${w - 1}' stroke='#fff' stroke-width='4' stroke-linecap='round'/>` +
    `<path d='M${c} 1v${c - r - 4}M${c} ${c + r + 4}V${w - 1}M1 ${c}h${c - r - 4}M${c + r + 4} ${c}H${w - 1}' stroke='#111' stroke-width='1.6' stroke-linecap='round'/>` +
    `<circle cx='${c}' cy='${c}' r='${r + 1.5}' fill='${color}' stroke='#fff' stroke-width='3'/>` +
    `<circle cx='${c}' cy='${c}' r='${r + 1.5}' fill='none' stroke='#111' stroke-width='1.2'/>`, "crosshair");
}
const ERASE_CURSOR = svgCursor(28, 28,
  `<rect x='3' y='3' width='22' height='22' rx='3' fill='#ffd84a' fill-opacity='.35' stroke='#fff' stroke-width='4'/>` +
  `<rect x='3' y='3' width='22' height='22' rx='3' fill='none' stroke='#111' stroke-width='1.6'/>` +
  `<circle cx='14' cy='14' r='2' fill='#111'/>`, "cell");
const TEXT_CURSOR = svgCursor(20, 32,
  `<path d='M6 3h8M6 29h8M10 3v26' stroke='#fff' stroke-width='5' stroke-linecap='round'/>` +
  `<path d='M6 3h8M6 29h8M10 3v26' stroke='#111' stroke-width='2' stroke-linecap='round'/>`, "text");

/** Dessine le tableau dans un canvas à la définition de l'écran. */
function usePaint(ref: React.RefObject<HTMLCanvasElement | null>, strokes: Stroke[], extra?: Stroke | null) {
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const paint = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
      const x = c.getContext("2d")!;
      drawTableau(x, extra ? [...strokes, extra] : strokes, w, h);
    };
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(c);
    return () => ro.disconnect();
  }, [ref, strokes, extra]);
}

/** L'éditeur en grand, façon Paint à main levée : feutres, texte, gomme, annuler. */
export function TableauEditor({ strokes, change, close }: { strokes: Stroke[]; change: (s: Stroke[]) => void; close: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0][0]);
  const [size, setSize] = useState(10);
  const [live, setLive] = useState<Stroke | null>(null);
  const [typing, setTyping] = useState<{ x: number; y: number; txt: string } | null>(null);
  const [redo, setRedo] = useState<Stroke[][]>([]);
  const drawing = useRef<Stroke | null>(null);
  usePaint(ref, strokes, live);

  const commit = (s: Stroke[]) => { change(s); setRedo([]); };
  const pos = (e: React.PointerEvent | PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * TAB_W, ((e.clientY - r.top) / r.height) * TAB_H];
  };
  const textWidth = (s: Extract<Stroke, { t: "text" }>) => {
    const x = ref.current!.getContext("2d")!;
    x.font = tabFont(s.s);
    return Math.max(...s.txt.split("\n").map((l) => x.measureText(l).width)) * (ref.current!.width / TAB_W);
  };
  const erase = (x: number, y: number, list: Stroke[]) => {
    const i = hitStroke(list, x, y, 14, (s) => textWidth(s) / (ref.current!.width / TAB_W));
    return i < 0 ? list : list.filter((_, j) => j !== i);
  };
  const flushText = () => {
    if (typing && typing.txt.trim()) commit([...strokes, { t: "text", c: color, s: TEXT_SIZE[size], x: typing.x, y: typing.y, txt: typing.txt.replace(/\s+$/, "") }]);
    setTyping(null);
  };

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault(); // sinon le clic retire le focus de la zone de texte qu'on vient d'ouvrir
    const [x, y] = pos(e);
    if (typing) { flushText(); if (tool === "text") return; }
    if (tool === "text") { setTyping({ x, y: y - TEXT_SIZE[size] / 2, txt: "" }); return; }
    if (tool === "erase") {
      let cur = erase(x, y, strokes);
      if (cur !== strokes) commit(cur);
      ref.current!.setPointerCapture(e.pointerId);
      const move = (ev: PointerEvent) => { const [a, b] = pos(ev); const n = erase(a, b, cur); if (n !== cur) { cur = n; commit(n); } };
      const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      return;
    }
    ref.current!.setPointerCapture(e.pointerId);
    drawing.current = { t: "pen", c: color, w: size, p: [x, y] };
    setLive(drawing.current);
  };
  const move = (e: React.PointerEvent) => {
    const d = drawing.current;
    if (!d || d.t !== "pen") return;
    const [x, y] = pos(e);
    const n = d.p.length;
    if (Math.hypot(x - d.p[n - 2], y - d.p[n - 1]) < 2) return;
    drawing.current = { ...d, p: [...d.p, Math.round(x * 10) / 10, Math.round(y * 10) / 10] };
    setLive(drawing.current);
  };
  const up = () => {
    if (drawing.current) commit([...strokes, drawing.current]);
    drawing.current = null;
    setLive(null);
  };
  const undo = () => { if (!strokes.length) return; setRedo((r) => [...r, strokes]); change(strokes.slice(0, -1)); };
  const again = () => { const last = redo.at(-1); if (!last) return; setRedo((r) => r.slice(0, -1)); change(last); };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("textarea, input")) return;
      if (e.key === "Escape") close();
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) again(); else undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); again(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const cursor = tool === "text" ? TEXT_CURSOR : tool === "erase" ? ERASE_CURSOR : penCursor(color, size);
  return (
    <div className="tab-edit" role="dialog" aria-label="Tableau blanc">
      <div className="tab-tools">
        <b className="tab-title">Mon tableau</b>
        <div className="tab-group" aria-label="Outil">
          <button aria-pressed={tool === "pen"} onClick={() => setTool("pen")}>✎ Feutre</button>
          <button aria-pressed={tool === "text"} onClick={() => setTool("text")}>T Texte</button>
          <button aria-pressed={tool === "erase"} onClick={() => setTool("erase")}>⌫ Gomme</button>
        </div>
        <div className="tab-group" aria-label="Couleur">
          {COLORS.map(([c, n]) => <button key={c} className="tab-color" aria-label={n} title={n} aria-pressed={color === c} style={{ background: c }} onClick={() => { setColor(c); if (tool === "erase") setTool("pen"); }} />)}
        </div>
        <div className="tab-group" aria-label="Épaisseur">
          {SIZES.map(([s, n]) => <button key={s} aria-pressed={size === s} title={n} onClick={() => setSize(s)}><i className="tab-dot" style={{ width: s + 4, height: s + 4 }} /></button>)}
        </div>
        <div className="tab-group" aria-label="Annuler">
          <button onClick={undo} disabled={!strokes.length} title="Annuler (Ctrl+Z)">↶</button>
          <button onClick={again} disabled={!redo.length} title="Rétablir (Ctrl+Y)">↷</button>
          <button onClick={() => { if (strokes.length && window.confirm("Effacer tout le tableau ?")) { setRedo((r) => [...r, strokes]); change([]); } }} disabled={!strokes.length}>Tout effacer</button>
        </div>
        <button className="btn small pri tab-close" onClick={() => { flushText(); close(); }}>Retour au câblage</button>
      </div>
      <div className="tab-board">
        <div className="tab-frame">
          <canvas ref={ref} style={{ cursor }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
          {typing && (
            <textarea
              autoFocus
              className="tab-typing"
              style={{ left: `${(typing.x / TAB_W) * 100}%`, top: `${(typing.y / TAB_H) * 100}%`, color, fontSize: `${(TEXT_SIZE[size] / TAB_W) * 100}cqw` }}
              value={typing.txt}
              placeholder="Écris ici…"
              onChange={(e) => setTyping({ ...typing, txt: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); flushText(); } if (e.key === "Escape") { e.stopPropagation(); setTyping(null); } }}
              onBlur={flushText}
            />
          )}
        </div>
      </div>
      <p className="tab-help">Feutre : dessine. Texte : clique où écrire, Entrée pour valider (Maj+Entrée = nouvelle ligne). Gomme : efface un trait entier. Tes notes restent sur ce montage.</p>
    </div>
  );
}
