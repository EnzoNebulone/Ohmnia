import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { S4 } from "./s4";
import { S5 } from "./s5";

describe("schémas des niveaux 3 et 4", () => {
  it("se dessinent sans valeur manquante", () => {
    for (const [k, f] of Object.entries({ ...S4, ...S5 })) expect(renderToStaticMarkup(f() as never), k).not.toMatch(/NaN|undefined/);
  });
});
