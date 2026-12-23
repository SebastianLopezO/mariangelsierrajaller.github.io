import { describe, expect, it } from "vitest";
import { cabinX, cableY, SUPPORTS } from "./valley";

describe("Aburrá Valley geometry helpers", () => {
  it("matches exact cable tower heights at support coordinates and sags smoothly mid-span", () => {
    for (const [x, y] of SUPPORTS) {
      expect(cableY(x)).toBeCloseTo(y, 5);
    }
    const midX = (SUPPORTS[1][0] + SUPPORTS[2][0]) / 2;
    expect(cableY(midX)).toBeGreaterThan(SUPPORTS[1][1]);
  });

  it("wraps evenly spaced Metrocable cabins continuously along the loop", () => {
    const count = 6;
    const xs = Array.from({ length: count }, (_, i) => cabinX(i, count, 0));
    expect(new Set(xs.map((v) => Math.round(v))).size).toBe(count);
    const moved = cabinX(0, count, 150);
    expect(moved).not.toBe(xs[0]);
  });
});
