/** Les leçons interactives du niveau 1, dans l'ordre du livre. */
import type { Lecon } from "../types";
import { S11 } from "./s11";
import { S12 } from "./s12";
import { S13 } from "./s13";
import { S14 } from "./s14";
import { S15 } from "./s15";

export const LECONS_1: Lecon[] = [...S11, ...S12, ...S13, ...S14, ...S15];
