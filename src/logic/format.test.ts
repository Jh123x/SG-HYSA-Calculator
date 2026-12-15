import { describe, expect, it } from "vitest";
import { formatMoney, formatSgd } from "./format";

describe("formatMoney", () => {
  it("rounds to whole dollars and groups thousands", () => {
    expect(formatMoney(1234.4)).toBe("1,234");
    expect(formatMoney(1234.5)).toBe("1,235");
  });

  it("handles zero and negative values", () => {
    expect(formatMoney(0)).toBe("0");
    expect(formatMoney(-1500)).toBe("-1,500");
  });
});

describe("formatSgd", () => {
  it("defaults to two decimal places with the S$ prefix", () => {
    expect(formatSgd(1234.5)).toBe("S$1,234.50");
  });

  it("supports whole-dollar amounts", () => {
    expect(formatSgd(1234.5, 0)).toBe("S$1,235");
    expect(formatSgd(0, 0)).toBe("S$0");
  });
});
