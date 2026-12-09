"use client";

/** Tableau blanc de l'établi : l'aperçu toujours visible pendant le câblage, et l'éditeur en grand. */
import { useEffect, useRef, useState } from "react";
import { SYMS, TAB_H, TAB_W, drawStroke, drawTableau, hitStroke, tabFont, type Stroke, type Sym } from "@/lib/tableau";

const COLORS: [string, string][] = [["#1b1b1d", "Noir"], ["#d1302b", "Rouge"], ["#1f8a3c", "Vert"], ["#c47a00", "Orange"]];
const SIZES: [number, string][] = [[5, "Fin"], [10, "Moyen"], [18, "Gros"]];
const TEXT_SIZE: Record<number, number> = { 5: 34, 10: 48, 18: 72 };
type Tool = "pen" | "text" | "erase" | Sym;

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

/** Aperçu punaisé en haut à gauche : lisible pendant qu'on câble. Un clic l'ouvre en grand. */
export function TableauMini({ strokes, open, versus, onInset }: { strokes: Stroke[]; open: () => void; versus?: boolean; /** Largeur occupée à gauche, pour décaler la scène. */ onInset?: (px: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<0 | 1 | 2>(1);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try {
      const v = localStorage.getItem("ohmnia-tableau-mini");
      if (v === "off") setHidden(true);
      else if (v === "0" || v === "2") setSize(Number(v) as 0 | 2);
    } catch { /* stockage indisponible */ }
  }, []);
  const remember = (v: string) => { try { localStorage.setItem("ohmnia-tableau-mini", v); } catch { /* stockage indisponible */ } };
  usePaint(ref, hidden ? [] : strokes);
  useEffect(() => {
    const el = box.current;
    if (!el || !onInset) { onInset?.(0); return; }
    const ro = new ResizeObserver(() => onInset(el.offsetLeft + el.offsetWidth));
    ro.observe(el);
    return () => { ro.disconnect(); onInset(0); };
  }, [hidden, onInset]);
  if (hidden) {
    return <button className="tab-mini-pill" onClick={() => { setHidden(false); remember(String(size)); }}>Mon tableau{strokes.length ? " ●" : ""}</button>;
  }
  return (
    <div ref={box} className={`tab-mini s${size}${versus ? " vs" : ""}`}>
      <div className="tab-mini-bar">
        <b>Mon tableau</b>
        <button aria-label="Taille de l'aperçu" title="Taille de l'aperçu" onClick={() => { const n = ((size + 1) % 3) as 0 | 1 | 2; setSize(n); remember(String(n)); }}>{size === 2 ? "⤡" : "⤢"}</button>
        <button aria-label="Écrire au tableau" title="Écrire au tableau" onClick={open}>✎</button>
        <button aria-label="Masquer l'aperçu" title="Masquer l'aperçu" onClick={() => { setHidden(true); remember("off"); }}>×</button>
      </div>
      <canvas ref={ref} onClick={open} title="Clique pour écrire au tableau" />
      {!strokes.length && <p className="tab-mini-empty" >Clique pour noter ton schéma, tes calculs, tes repères…</p>}
    </div>
  );
}

/** L'éditeur en grand : feutres, texte, symboles, gomme, annuler. */
export function TableauEditor({ strokes, change, close }: { strokes: Stroke[]; change: (s: Stroke[]) => void; close: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0][0]);
  const [size, setSize] = useState(10);
  const [vert, setVert] = useState(false);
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
    if (tool !== "pen") { commit([...strokes, { t: "sym", k: tool, c: color, x, y, v: vert, w: Math.max(4, size * 0.6) }]); return; }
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
      else if (e.key === "r" || e.key === "R") setVert((v) => !v);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const cursor = tool === "text" ? "text" : tool === "erase" ? "cell" : "crosshair";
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
      <div className="tab-syms" aria-label="Symboles">
        <span>Symboles</span>
        {SYMS.map((s) => <button key={s.k} aria-pressed={tool === s.k} title={s.nom} onClick={() => setTool(s.k)}><SymIcon k={s.k} />{s.nom}</button>)}
        <button aria-pressed={vert} title="Pivoter les symboles (R)" onClick={() => setVert((v) => !v)}>⟳ {vert ? "Vertical" : "Horizontal"}</button>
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
      <p className="tab-help">Feutre : dessine. Texte : clique où écrire, Entrée pour valider (Maj+Entrée = nouvelle ligne). Symbole : clique pour le poser, R pour le pivoter. Gomme : efface un trait entier. Tes notes restent sur ce montage.</p>
    </div>
  );
}

function SymIcon({ k }: { k: Sym }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const x = c.getContext("2d")!;
    x.clearRect(0, 0, c.width, c.height);
    x.save();
    x.translate(c.width / 2, c.height / 2 + 4);
    x.scale(0.26, 0.26);
    x.lineCap = "round";
    drawStroke(x, { t: "sym", k, c: "#f2f2f2", x: 0, y: 0, v: false, w: 7 });
    x.restore();
  }, [k]);
  return <canvas ref={ref} width={44} height={32} className="tab-symicon" aria-hidden />;
}
