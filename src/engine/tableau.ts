/**
 * Le tableau électrique de l'établi du niveau 2 : appareils de coupure, circuits, défaut d'isolement.
 * Logique pure, sans affichage.
 */

export type DeviceKind = "agcp" | "id" | "dj";

export interface Device {
  id: string;
  kind: DeviceKind;
  /** Texte de l'étiquette sous l'appareil (elle peut mentir). */
  label: string;
  rating: string;
  parent: string | null;
}

/** Tableau d'un petit logement : disjoncteur de branchement, deux interrupteurs différentiels, huit départs. */
export const DEVICES: Device[] = [
  { id: "agcp", kind: "agcp", label: "Disjoncteur de branchement", rating: "500 mA", parent: null },
  { id: "id1", kind: "id", label: "Différentiel 1", rating: "30 mA AC", parent: "agcp" },
  { id: "d1", kind: "dj", label: "Éclairage séjour", rating: "16 A", parent: "id1" },
  { id: "d2", kind: "dj", label: "Prises séjour", rating: "16 A", parent: "id1" },
  { id: "d3", kind: "dj", label: "Prises chambre", rating: "16 A", parent: "id1" },
  { id: "d4", kind: "dj", label: "Lave-linge", rating: "20 A", parent: "id1" },
  { id: "id2", kind: "id", label: "Différentiel 2", rating: "30 mA A", parent: "agcp" },
  { id: "d5", kind: "dj", label: "Plaque", rating: "32 A", parent: "id2" },
  { id: "d6", kind: "dj", label: "Four", rating: "20 A", parent: "id2" },
  { id: "d7", kind: "dj", label: "Chauffe-eau", rating: "20 A", parent: "id2" },
  { id: "d8", kind: "dj", label: "Prises cuisine", rating: "20 A", parent: "id2" },
];

export const device = (id: string) => DEVICES.find((d) => d.id === id)!;

export function ancestors(id: string): string[] {
  const out: string[] = [];
  let d: Device | undefined = device(id);
  while (d) { out.push(d.id); d = d.parent ? device(d.parent) : undefined; }
  return out;
}

export interface PanelState {
  closed: Record<string, boolean>;
  /** Appareil sur lequel est posé le cadenas de consignation. */
  lock: string | null;
  /** Départ affecté d'un défaut d'isolement (le différentiel au-dessus déclenche quand il est alimenté). */
  fault: string | null;
}

export const allClosed = (): Record<string, boolean> => Object.fromEntries(DEVICES.map((d) => [d.id, true]));

export const isLive = (s: PanelState, id: string) => ancestors(id).every((a) => s.closed[a]);

/** Si un départ en défaut est alimenté, son différentiel déclenche. Renvoie l'état après et l'appareil qui a déclenché. */
export function settlePanel(s: PanelState): { s: PanelState; tripped: string | null } {
  if (!s.fault || !isLive(s, s.fault)) return { s, tripped: null };
  const id = ancestors(s.fault).find((a) => device(a).kind === "id")!;
  return { s: { ...s, closed: { ...s.closed, [id]: false } }, tripped: id };
}

export type Manoeuvre = { ok: true; s: PanelState; tripped: string | null } | { ok: false; why: string };

/** Ouvrir ou fermer un appareil. Un appareil cadenassé ne se manœuvre pas. */
export function toggle(s: PanelState, id: string): Manoeuvre {
  if (s.lock === id) return { ok: false, why: "L'appareil est condamné par ton cadenas : retire-le d'abord." };
  const next = { ...s, closed: { ...s.closed, [id]: !s.closed[id] } };
  const r = settlePanel(next);
  return { ok: true, ...r };
}

export type Terminal = "L" | "N" | "PE";
export const TERMINAL_NAMES: Record<Terminal, string> = { L: "phase", N: "neutre", PE: "terre" };

/** Ce qu'affiche le VAT entre deux bornes de la prise, selon que son départ est alimenté. */
export function vatReading(live: boolean, a: Terminal, b: Terminal): number {
  if (!live || a === b) return 0;
  return a === "L" || b === "L" ? 230 : 0;
}

export const pairKey = (a: Terminal, b: Terminal) => [a, b].sort().join("-");
export const ALL_PAIRS = ["L-N", "L-PE", "N-PE"];
