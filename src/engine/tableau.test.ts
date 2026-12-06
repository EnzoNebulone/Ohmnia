import { describe, expect, it } from "vitest";
import { allClosed, isLive, toggle, vatReading, type PanelState } from "./tableau";

const start = (): PanelState => ({ closed: allClosed(), lock: null, fault: null });

describe("tableau", () => {
  it("un départ est alimenté si tout l'amont est fermé", () => {
    const s = start();
    expect(isLive(s, "d2")).toBe(true);
    const r = toggle(s, "id1");
    expect(r.ok && isLive(r.s, "d2")).toBe(false);
    expect(r.ok && isLive(r.s, "d5")).toBe(true);
  });
  it("un appareil cadenassé ne se manœuvre pas", () => {
    const s = { ...start(), closed: { ...allClosed(), d2: false }, lock: "d2" };
    expect(toggle(s, "d2").ok).toBe(false);
  });
  it("le différentiel saute quand on alimente le départ en défaut", () => {
    let s: PanelState = { closed: { ...allClosed(), id1: false }, lock: null, fault: "d4" };
    let r = toggle(s, "id1");
    expect(r.ok && r.tripped).toBe("id1");
    s = { ...s, closed: { ...s.closed, d4: false } };
    r = toggle(s, "id1");
    expect(r.ok && r.tripped).toBeNull();
    if (r.ok) {
      const again = toggle(r.s, "d4");
      expect(again.ok && again.tripped).toBe("id1");
    }
  });
  it("le VAT lit 230 V seulement avec la phase, et rien hors tension", () => {
    expect(vatReading(true, "L", "N")).toBe(230);
    expect(vatReading(true, "L", "PE")).toBe(230);
    expect(vatReading(true, "N", "PE")).toBe(0);
    expect(vatReading(false, "L", "N")).toBe(0);
  });
});
