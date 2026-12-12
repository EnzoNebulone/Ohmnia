import { describe, expect, it } from "vitest";
import { grilleMur, rareteBadge, ORDRE_RARETE } from "./rarete";
import { allBadges } from "./recompenses";
import { EMPTY_PROGRESS } from "./progress";

describe("rareté des badges", () => {
  it("chaque rareté est représentée, et les communs restent les plus nombreux après les rares", () => {
    const all = allBadges(EMPTY_PROGRESS);
    const nb = Object.fromEntries(ORDRE_RARETE.map((k) => [k, all.filter((b) => b.rarete === k).length]));
    for (const k of ORDRE_RARETE) expect(nb[k]).toBeGreaterThan(0);
    expect(nb.legendaire).toBeLessThan(nb.epique);
    expect(nb.epique).toBeLessThan(nb.rare);
  });
  it("quelques repères", () => {
    expect(rareteBadge("lecon-1")).toBe("commun");
    expect(rareteBadge("section-2-4")).toBe("rare");
    expect(rareteBadge("etabli-all")).toBe("epique");
    expect(rareteBadge("lecon3-3e-all")).toBe("legendaire");
    expect(rareteBadge("vs-legende")).toBe("legendaire");
  });
});

describe("grille du mur des trophées", () => {
  it("tient toujours dans la zone, de 1 à 2 000 badges", () => {
    for (const n of [1, 18, 60, 183, 184, 250, 400, 800, 2000]) {
      const g = grilleMur(n, 2320, 520);
      expect(g.cols * g.cell).toBeLessThanOrEqual(2320 + 1e-6);
      expect(Math.ceil(n / g.cols) * g.pas).toBeLessThanOrEqual(520 + 1e-6);
    }
  });
  it("garde les noms tant qu'il y a la place", () => {
    expect(grilleMur(40, 2320, 520).noms).toBe(true);
    expect(grilleMur(183, 2320, 520).noms).toBe(false);
  });
});
