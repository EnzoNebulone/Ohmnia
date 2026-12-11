/**
 * Corrections de référence des missions de schéma (n3-nomade) : une feuille juste par mission et par variante.
 * Les tests s'en servent pour vérifier chaque mission ; la page Missions en dessine la vignette.
 */
import { sheetOf, type Pt, type SPart } from "@/engine/schema";
import { CONCEPTIONS, gradeConception, type Variant } from "@/engine/conceptions";
import { NOMADE_CONCEPTIONS } from "@/engine/conceptions-nomade";

export type P = Omit<SPart, "id">;
export const w = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
export const R = (a: Pt, b: Pt, ohms: number): P => ({ kind: "resistance", a, b, ohms });
/** Pile à gauche, rail + en haut (ligne 0), masse en bas (ligne 8). */
export const RAILS: P[] = [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8])];
/** FET : grille en (x − 1, y), drain (x, y − 1), source (x, y + 1) ; pos 1 les échange. */
export const fet = (x: number, y: number, kind: SPart["kind"] = "nmos", pos: 0 | 1 = 0): P => ({ kind, a: [x - 1, y], b: [x, y], pos });
export const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;

/** L'interrupteur général juste : MOSFET P côté haut, rappel, petit MOSFET N commandé par le bouton. */
export const general = (v: Variant): P[] => [...RAILS,
  fet(8, 2, "pmos", 1), w([8, 0], [8, 1]), w([8, 3], [8, 4]), { kind: "charge", a: [8, 4], b: [8, 6], ohms: v.load! }, w([8, 6], [8, 8]),
  R([6, 0], [6, 2], 100000), w([6, 2], [7, 2]), w([6, 2], [6, 4]), fet(6, 5), w([6, 6], [6, 8]),
  { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, R([2, 2], [2, 5], 10000), w([2, 5], [5, 5]), R([2, 5], [2, 8], 100000)];

export const SOL: Record<string, (v: Variant, i: number) => P[]> = {
  "n-repos": (v, i) => [...RAILS, R([2, 4], [2, 8], 1e6), w([2, 4], [5, 4]), fet(6, 4, "njfet"),
    R([6, 0], [6, 3], [2700, 5600, 1500][i]), R([6, 5], [6, 8], [330, 680, 150][i])],
  "n-selecteur": (v, i) => [...RAILS,
    R([1, 0], [1, 4], 10000), R([1, 4], [1, 8], [3300, 3300, 2200][i]), w([1, 4], [4, 4]), { kind: "nmos", a: [5, 5], b: [4, 5], pos: 1 }, R([5, 5], [5, 8], 100000),
    R([12, 0], [12, 4], 10000), R([12, 4], [12, 8], [10000, 6800, 4700][i]), w([12, 4], [9, 4]), { kind: "nmos", a: [10, 5], b: [9, 5], pos: 1 }, R([10, 5], [10, 8], 100000),
    w([4, 6], [4, 7]), w([9, 6], [9, 7]), w([4, 7], [9, 7]), { kind: "charge", a: [6, 7], b: [6, 8], ohms: v.load! },
    { kind: "inverseur", a: [6, 1], b: [6, 3] }, w([6, 1], [6, 0]), w([5, 3], [5, 5]),
    w([6, 3], [13, 3]), w([13, 3], [13, 5]), w([13, 5], [10, 5])],
  "n-general": (v) => general(v),
  "n-nand": (v, i) => [...RAILS,
    fet(5, 2, "pmos", 1), w([5, 0], [5, 1]), { kind: "pmos", a: [10, 2], b: [9, 2], pos: 0 }, w([9, 0], [9, 1]), w([5, 3], [9, 3]),
    fet(7, 5), w([7, 3], [7, 4]), { kind: "nmos", a: [8, 7], b: [7, 7], pos: 1 },
    { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, w([2, 2], [4, 2]), R([2, 2], [2, 8], 100000), w([4, 2], [4, 5]), w([4, 5], [6, 5]),
    { kind: "inter", a: [12, 0], b: [12, 2], closed: false }, w([12, 2], [10, 2]), R([12, 2], [12, 8], 100000), w([10, 2], [10, 7]), w([10, 7], [8, 7]),
    R([9, 3], [9, 5], [560, 390, 680][i]), { kind: "led", a: [9, 5], b: [9, 8], color: "vert" }],
  "n-panne": (v) => general(v),
  "nomade-complete": (v) => [{ kind: "pile", a: [0, 3], b: [0, 7] }, w([0, 0], [0, 3]), w([0, 7], [0, 10]), w([0, 10], [18, 10]), w([0, 0], [3, 0]),
    fet(3, 2, "pmos"), w([3, 0], [3, 1]), w([2, 2], [2, 10]),
    w([3, 3], [7, 3]), fet(7, 5, "pmos", 1), w([7, 3], [7, 4]),
    R([5, 3], [5, 5], 100000), w([5, 5], [6, 5]), R([5, 5], [5, 8], 10000), { kind: "inter", a: [5, 8], b: [5, 10], closed: false },
    w([7, 6], [12, 6]), { kind: "charge", a: [9, 6], b: [9, 10], ohms: v.load! },
    { kind: "led", a: [12, 6], b: [12, 8], color: "rouge" }, fet(12, 9, "njfet"), w([11, 9], [11, 10])],
};
