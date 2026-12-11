/**
 * L'établi quand le temps compte : condensateurs qui se chargent, GBF, oscilloscope.
 * Le banc avance par petits pas ; on garde ce que l'œil voit (moyenne par image),
 * ce que l'oscilloscope trace, et quelques événements utiles aux contrôles.
 */
import { averageStates, stepBoard, stripOf, type Board, type BoardState, type HoleId, type Probes } from "./breadboard";
import type { SimMemory } from "./circuit";

export interface ScopeProbes { tip: HoleId | null; gnd: HoleId | null }
export interface LiveEvents {
  /** Une LED est restée allumée alimentation coupée (le condensateur se vide dedans). */
  afterglow: boolean;
  /** Nombre d'allumages d'une LED sous tension (clignotement). */
  blinks: number;
  /** L'oscilloscope a vu une montée progressive (courbe de charge). */
  chargeSeen: boolean;
  /** Sur un signal carré, l'oscilloscope a vu un dépassement : une amplitude au moins 1,3 fois celle du générateur. */
  overshoot?: boolean;
  /** Fronts montants (passage au-dessus de la mi-tension) vus par l'oscilloscope depuis le dernier appui sur un interrupteur qui rebondit. */
  fronts?: number;
  /** Un seul appui a donné plusieurs fronts à l'écran : des rebonds ont été vus. */
  rebonds?: boolean;
}

/** Contact d'un interrupteur qui rebondit, `s` secondes après sa fermeture : quatre fermetures en 2,6 ms, puis il tient. */
export const contactFerme = (s: number) => s < 0.0003 || (s >= 0.0008 && s < 0.0011) || (s >= 0.0016 && s < 0.002) || s >= 0.0026;
const rebondit = (board: Board) => board.parts.some((p) => p.rebondit && !p.dead);
export interface ScopeStats { max: number; min: number; pp: number; mean: number }

export class LiveBench {
  mem: SimMemory = { vc: {}, il: {} };
  t = 0;
  events: LiveEvents = { afterglow: false, blinks: 0, chargeSeen: false };
  private buf: number[] = [];
  private lit: Record<string, boolean> = {};
  private low = false;
  private ramp = 0;
  /** Interrupteurs qui rebondissent : leur position vue au dernier pas, et l'instant de leur dernière fermeture. */
  private pos: Record<string, boolean> = {};
  private appui: Record<string, number> = {};
  private dernierAppui = -1;
  private haut = false;

  /** Pas de calcul : 50 points par période du signal, 4 ms sinon. */
  dt(board: Board) { return board.gen ? 1 / (board.gen.wave.freq * (board.gen.points ?? 50)) : rebondit(board) ? 0.0001 : 0.004; }
  /** Largeur de l'écran de l'oscilloscope : 4 périodes, ou 2 s en défilement. */
  window(board: Board) { return board.gen ? 4 / board.gen.wave.freq : rebondit(board) ? 0.04 : 2; }

  /** Avance d'une image (`span` secondes au plus, ralenti si le signal est rapide). */
  tick(board: Board, o: { probes?: Probes; scope?: ScopeProbes; span?: number; maxSteps?: number } = {}): BoardState {
    const dt = this.dt(board);
    const n = Math.max(1, Math.min(Math.round((o.span ?? 0.06) / dt), o.maxSteps ?? 300));
    const states: BoardState[] = [];
    const tip = o.scope?.tip ? stripOf(o.scope.tip) : null;
    const gnd = o.scope?.gnd ? stripOf(o.scope.gnd) : null;
    const keep = Math.round((2 * this.window(board)) / dt);
    // Un interrupteur qui rebondit : à chaque fermeture, l'oscilloscope repart d'un écran vide et se fige une fois l'écran plein.
    const sauteurs = board.parts.filter((p) => p.rebondit && !p.dead);
    for (const p of sauteurs) {
      if (p.closed && !this.pos[p.id]) { this.appui[p.id] = this.t; this.dernierAppui = this.t; this.buf = []; this.events.fronts = 0; this.haut = false; }
      this.pos[p.id] = !!p.closed;
    }
    const fige = sauteurs.length > 0 && this.dernierAppui >= 0;
    for (let k = 0; k < n; k++) {
      this.t += dt;
      const b = sauteurs.length ? { ...board, parts: board.parts.map((p) => (p.rebondit && p.closed ? { ...p, closed: contactFerme(this.t - (this.appui[p.id] ?? -1)) } : p)) } : board;
      const s = stepBoard(b, this.mem, this.t, dt, o.probes);
      states.push(s);
      if (tip && gnd && !(fige && this.t - this.dernierAppui > this.window(board))) {
        const v = (s.volts[tip] ?? 0) - (s.volts[gnd] ?? 0);
        if (fige && board.power) {
          const h = v > (board.volts ?? 9) / 2;
          if (h && !this.haut) { this.events.fronts = (this.events.fronts ?? 0) + 1; if (this.events.fronts >= 2) this.events.rebonds = true; }
          this.haut = h;
        }
        this.buf.push(v);
        if (v < 1) { this.low = true; this.ramp = 0; }
        else if (this.low && v < 5) this.ramp++;
        else if (this.low && v >= 5 && this.ramp >= 20) this.events.chargeSeen = true;
      }
    }
    if (this.buf.length > keep) this.buf.splice(0, this.buf.length - keep);
    if (tip && gnd && board.power && board.gen?.wave.shape === "square" && !this.events.overshoot) {
      const st = this.stats(board);
      if (st && st.pp > 2.6 * board.gen.wave.peak) this.events.overshoot = true;
    }
    const avg = averageStates(states);
    for (const p of board.parts) {
      if (p.kind !== "led") continue;
      const on = !!avg.parts[p.id]?.lit;
      if (on && !this.lit[p.id] && board.power) this.events.blinks++;
      if (on && !board.power && !board.gen) this.events.afterglow = true;
      this.lit[p.id] = on;
    }
    return avg;
  }

  /** Oubli de la trace quand on déplace une sonde. */
  clearScope() { this.buf = []; this.low = false; this.ramp = 0; }

  /** Les points affichés : déclenchés sur un front montant si le signal est périodique. */
  screen(board: Board): number[] {
    const w = Math.round(this.window(board) / this.dt(board));
    const b = this.buf;
    if (!board.gen || b.length < w + 2) return b.slice(-w);
    const st = stats(b.slice(-w));
    const mid = (st.max + st.min) / 2;
    for (let i = Math.max(1, b.length - 2 * w); i < b.length - w; i++) if (b[i - 1] < mid && b[i] >= mid) return b.slice(i, i + w);
    return b.slice(-w);
  }

  /** Mesures de l'écran (sur la dernière fenêtre). */
  stats(board: Board): ScopeStats | null {
    const w = Math.round(this.window(board) / this.dt(board));
    if (this.buf.length < Math.min(w, 50)) return null;
    return stats(this.buf.slice(-w));
  }
}

export function stats(v: number[]): ScopeStats {
  let max = -Infinity, min = Infinity, sum = 0;
  for (const x of v) { if (x > max) max = x; if (x < min) min = x; sum += x; }
  return { max, min, pp: max - min, mean: sum / Math.max(v.length, 1) };
}
