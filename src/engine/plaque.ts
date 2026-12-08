/**
 * Un petit atelier pour câbler une plaque en nommant les nœuds : « H12 » (colonne 12, rangées a à e),
 * « L12 » (rangées f à j), ou un rail (« T+ », « B- »…). Chaque patte prend un trou libre de son nœud.
 * Sert aux corrigés (tests) et au bot du mode versus.
 */
import type { LedColor } from "./leds";
import { COLS, dipHoles, railHasHole, type Board, type Part } from "./breadboard";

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
  board(): Board { return { parts: this.parts, power: true, volts: 9, supply: true }; }
}
