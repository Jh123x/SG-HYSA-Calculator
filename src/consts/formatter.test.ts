import { describe, it, expect } from "vitest";
import { dateFormatter } from "./formatter";

describe("dateFormatter", () => {
  it("formats Date values", () => {
    expect(dateFormatter(new Date(2026, 10, 30))).toBe("2026-11-30");
  });

  it("formats numeric timestamps from time axes", () => {
    expect(dateFormatter(new Date(2026, 10, 30).getTime())).toBe("2026-11-30");
  });
});
