import type { SPart } from "@/engine/schema";
import type { Variant } from "@/engine/conceptions";
import { SOLUTIONS as N1_BASE } from "./n1-base";
import { SOL as N1_AVANCEES } from "./n1-avancees";
import { SOL as N2_BJT } from "./n2-bjt";
import { SOL as N2_AMPLI } from "./n2-ampli";
import { SOL as N3_FET } from "./n3-fet";
import { SOL as N3_NOMADE } from "./n3-nomade";
import { SOL as N4_AOP } from "./n4-aop";
import { SOL as N4_STUDIO } from "./n4-studio";

/** La correction de référence de chaque mission de schéma : la feuille juste pour une variante donnée. */
export const CORRECTIONS: Record<string, (v: Variant, i: number) => Omit<SPart, "id">[]> = {
  ...N1_BASE, ...N1_AVANCEES, ...N2_BJT, ...N2_AMPLI, ...N3_FET, ...N3_NOMADE, ...N4_AOP, ...N4_STUDIO,
};
