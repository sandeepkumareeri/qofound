import { describe, expect, it } from "vitest";
import {
  totalRaise,
  minRaise,
  percentPerSeat,
  valuationCap,
  circleWarnings,
  formatInr,
} from "@/lib/circle-math";

describe("circle-math", () => {
  it("computes default derived values (₹5,00,000 / ₹3,00,000 / 0.5% / ₹1 crore cap)", () => {
    expect(totalRaise(10, 50000)).toBe(500000);
    expect(minRaise(6, 50000)).toBe(300000);
    expect(percentPerSeat(5, 10)).toBe(0.5);
    expect(valuationCap(500000, 5)).toBe(10000000);
  });

  it("formats INR with Indian grouping", () => {
    expect(formatInr(500000)).toBe("₹5,00,000");
    expect(formatInr(10000000)).toBe("₹1,00,00,000");
    expect(formatInr(300000)).toBe("₹3,00,000");
    expect(formatInr(50000)).toBe("₹50,000");
    expect(formatInr(5000)).toBe("₹5,000");
    expect(formatInr(0)).toBe("₹0");
  });

  it("warns only above a 7% pool", () => {
    expect(circleWarnings(5)).toEqual([]);
    expect(circleWarnings(7)).toEqual([]);
    expect(circleWarnings(8)).toHaveLength(1);
    expect(circleWarnings(8)[0]).toContain("7%");
  });
});
