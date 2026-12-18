/**
 * Brouillons des missions de schéma, gardés d'une visite à l'autre (localStorage).
 * Un brouillon d'avant une refonte de la mission peut garder des pièces qu'elle ne fournit plus
 * (la résistance de 47 Ω de l'ancien « plan faux du club », par exemple) : on ne le rouvre que s'il colle
 * encore à la mission d'aujourd'hui.
 */
import type { ConceptionMission } from "./conceptions";
import { sheetOf, type SKind, type Sheet } from "./schema";

/** Nombre de pièces de ce type que la palette de la mission fournit. */
export function paletteLimit(m: ConceptionMission, k: SKind): number {
  const pal = m.palette, src = pal.gbf || pal.secteur;
  return {
    pile: pal.piles ?? (m.need.pile ? m.need.pile : src || m.need.pile === 0 ? 0 : 1), inter: pal.inter ?? 0, inverseur: pal.inverseur ?? 0, lampe: pal.lampe ?? 0, moteur: pal.moteur ?? 0,
    voltmetre: typeof pal.voltmetre === "number" ? pal.voltmetre : pal.voltmetre ? 1 : 0, amperemetre: pal.amperemetre ? 1 : 0, resistance: pal.resistances ?? 3, led: pal.ledMax ?? 1, fil: Infinity,
    condensateur: pal.condensateur ?? 0, diode: pal.diode ?? 0, zener: pal.zener ?? 0, bobine: pal.bobine ?? 0, gbf: src ? 1 : 0, oscillo: pal.oscillo ?? 0,
    transfo: pal.transfo ? 1 : 0, charge: pal.charge ? 1 : 0, npn: pal.npn ?? 0, pnp: pal.pnp ?? 0, nmos: pal.nmos ?? 0, pmos: pal.pmos ?? 0, njfet: pal.njfet ?? 0, aop: pal.aop ?? 0,
    pot: pal.pot ?? 0, ctn: pal.ctn ?? 0, ldr: pal.ldr ?? 0, relais: pal.relais ?? 0, ecouteur: pal.ecouteur ?? 0, fusible: pal.fusible ?? 0, schottky: pal.schottky ?? 0, buzzer: pal.buzzer ?? 0,
  }[k];
}

/** Empreinte du schéma de départ : elle change quand la mission est refaite. */
export function departSig(m: ConceptionMission): string | undefined {
  if (!m.start) return undefined;
  const s = JSON.stringify(m.start(m.variants[0]));
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Le brouillon n'emploie que des pièces que la mission fournit (palette, ou schéma de départ). */
export function draftFits(m: ConceptionMission, sheet: Sheet): boolean {
  const depart = m.start ? sheetOf(m.start(m.variants[0])).parts : [];
  // Les LED se comptent par couleur (la palette en fournit `ledMax` de chaque couleur proposée).
  const kindOf = (p: Sheet["parts"][number]) => (p.kind === "led" ? `led:${p.color ?? "rouge"}` : p.kind);
  const count = (parts: Sheet["parts"], k: string) => parts.filter((p) => kindOf(p) === k).length;
  const fournies = (k: string) => {
    if (!k.startsWith("led:")) return paletteLimit(m, k as SKind) ?? 0;
    return (m.palette.led ?? []).includes(k.slice(4) as never) ? paletteLimit(m, "led") : 0;
  };
  for (const k of new Set(sheet.parts.map(kindOf))) if (count(sheet.parts, k) > Math.max(fournies(k), count(depart, k))) return false;
  return true;
}

/**
 * Le brouillon gardé est-il encore valable ? Il a été pris sur le schéma de départ d'aujourd'hui
 * (s'il porte son empreinte) et n'emploie que des pièces fournies.
 */
export function draftValid(m: ConceptionMission, sheet: Sheet, sig?: string): boolean {
  if (sig !== undefined && sig !== departSig(m)) return false;
  return draftFits(m, sheet);
}
