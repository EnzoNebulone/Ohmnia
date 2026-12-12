/**
 * Un petit atelier pour câbler une plaque en nommant les nœuds : « H12 » (colonne 12, rangées a à e),
 * « L12 » (rangées f à j), ou un rail (« T+ », « B- »…). Chaque patte prend un trou libre de son nœud.
 * Sert aux corrigés (tests) et aux montages précâblés.
 */
import type { LedColor } from "./leds";
import { COLS, dipHoles, railHasHole, type Board, type Part, type Q8 } from "./breadboard";

export class Plaque {
  parts: Part[] = [];
  private used = new Set<string>();
  private n = 0;
  constructor(private prefix = "p") {}
  hole(strip: string): string {
    if (/^[TB][+-]$/.test(strip)) {
      for (let c = 1; c <= COLS; c++) { const h = `${strip}:${c}`; if (railHasHole(c) && !this.used.has(h)) { this.used.add(h); return h; } }
    } else {
      const col = strip.slice(1), rows = strip[0] === "H" ? "abcde" : "jihgf";
      for (const r of rows) { const h = `${r}${col}`; if (!this.used.has(h)) { this.used.add(h); return h; } }
    }
    throw new Error(`Plus de trou libre dans ${strip}`);
  }
  add(p: Omit<Part, "id" | "a" | "b">, a: string, b: string) { this.parts.push({ ...p, id: `${this.prefix}${++this.n}`, a: this.hole(a), b: this.hole(b) } as Part); return this; }
  wire(a: string, b: string, color?: string) { return this.add({ kind: "wire", ...(color ? { wire: color } : {}) }, a, b); }
  r(ohms: number, a: string, b: string) { return this.add({ kind: "resistor", ohms }, a, b); }
  led(color: LedColor, a: string, b: string) { return this.add({ kind: "led", color }, a, b); }
  /** Relais à la colonne c : bobine H c / L c, contact COM H c+3, NO L c+3. */
  relay(c: number, rating: number) {
    const p: Part = { id: `${this.prefix}${++this.n}`, kind: "relay", a: `e${c}`, b: `f${c}`, rating };
    for (const h of dipHoles(p)) this.used.add(h);
    this.parts.push(p);
    return this;
  }
  /** AOP en DIP-8 à la colonne c : broches 1 à 4 en H c…c+3 (rangée e), 8 à 5 en L c…c+3 (rangée f). */
  opamp(c: number, op: Q8) {
    const p: Part = { id: `${this.prefix}${++this.n}`, kind: "opamp", a: `e${c}`, b: `f${c}`, op };
    for (const h of dipHoles(p)) this.used.add(h);
    this.parts.push(p);
    return this;
  }
  /** Pièce à trois pattes voisines (transistor, inverseur) : colonnes c, c+1, c+2 d'une même rangée de la moitié H ou L. */
  tri(p: Omit<Part, "id" | "a" | "b">, c: number, half: "H" | "L") {
    for (const r of half === "H" ? "abcde" : "jihgf") {
      const hs = [`${r}${c}`, `${r}${c + 1}`, `${r}${c + 2}`];
      if (hs.some((h) => this.used.has(h))) continue;
      for (const h of hs) this.used.add(h);
      this.parts.push({ ...p, id: `${this.prefix}${++this.n}`, a: hs[0], b: hs[2] } as Part);
      return this;
    }
    throw new Error(`Plus de rangée libre en ${half}${c}`);
  }
  board(): Board { return { parts: this.parts, power: true, volts: 9, supply: true }; }
}
