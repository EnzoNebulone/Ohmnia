import { BOSS_1 } from "./niveau-1";
import { BOSS_2 } from "./niveau-2";
import { BOSS_2_AMPLI } from "./niveau-2-ampli";
import { BOSS_3 } from "./niveau-3";
import { BOSS_3_NOMADE } from "./niveau-3-nomade";
import { BOSS_4 } from "./niveau-4";
import { BOSS_4_STUDIO } from "./niveau-4-studio";
import type { BossContent } from "./types";

/** Tous les boss de fin de chapitre, niveau par niveau. */
export const BOSSES: BossContent[] = [...BOSS_1, ...BOSS_2, ...BOSS_2_AMPLI, ...BOSS_3, ...BOSS_3_NOMADE, ...BOSS_4, ...BOSS_4_STUDIO];
