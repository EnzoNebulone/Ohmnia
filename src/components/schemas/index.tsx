import { S1 } from "./s1";
import { S2 } from "./s2";
import { S3 } from "./s3";
import { S4 } from "./s4";
import { S5 } from "./s5";
import { S6 } from "./s6";
import { S7 } from "./s7";
import { S8 } from "./s8";
import { S9 } from "./s9";

const ALL: Record<string, () => React.ReactElement> = { ...S1, ...S2, ...S3, ...S4, ...S5, ...S6, ...S7, ...S8, ...S9 };
export const SCHEMA_IDS = Object.keys(ALL);

/** Un schéma du cours, avec sa légende. */
export function Schema({ id, legende }: { id: string; legende?: string }) {
  const Draw = ALL[id];
  if (!Draw) return null;
  return (
    <figure className="schema">
      <Draw />
      {legende && <figcaption>{legende}</figcaption>}
    </figure>
  );
}
