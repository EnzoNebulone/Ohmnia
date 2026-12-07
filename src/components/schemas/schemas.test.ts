import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { S4 } from "./s4";

describe("schémas du niveau 3", () => {
  it("se dessinent sans valeur manquante", () => {
    for (const [k, f] of Object.entries(S4)) expect(renderToStaticMarkup(f() as never), k).not.toMatch(/NaN|undefined/);
  });
});
