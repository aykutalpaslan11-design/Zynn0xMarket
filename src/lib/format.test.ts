import { describe, expect, it } from "vitest";
import { discountPercent, formatRobux, slugify } from "./format";

describe("marketplace formatting", () => {
  it("formats prices as Robux without a fiat currency symbol", () => {
    expect(formatRobux(1250)).toBe("1,250 Robux");
    expect(formatRobux(-3)).toBe("0 Robux");
  });

  it("calculates bounded sale percentages", () => {
    expect(discountPercent(500, 350)).toBe(30);
    expect(discountPercent(100, 150)).toBe(0);
    expect(discountPercent(0, 10)).toBe(0);
  });

  it("creates stable slugs", () => {
    expect(slugify("Neon Grid — Combat Kit")).toBe("neon-grid-combat-kit");
  });
});
