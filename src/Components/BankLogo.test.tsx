import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { BankLogo } from "./BankLogo";

describe("BankLogo", () => {
  it("serves a sized WebP with descriptive alt text", () => {
    render(<BankLogo bankSlug="ocbc-360-account" size={26} />);

    const image = screen.getByRole("img", { name: "OCBC logo" });
    expect(image.getAttribute("src")).toMatch(/logo\.webp$/);
    expect(image.getAttribute("width")).toBe("26");
    expect(image.getAttribute("height")).toBe("26");
    expect(image.getAttribute("loading")).toBe("lazy");
    expect(image.getAttribute("decoding")).toBe("async");
  });

  it("uses the institution logo by default", () => {
    render(<BankLogo bankSlug="dbs-multiplier-account" size={24} />);

    const image = screen.getByRole("img", { name: "DBS logo" });
    expect(image.getAttribute("src")).toMatch(/dbs\/info\/logo\.webp$/);
  });

  it("prefers an account-specific logo when one is defined", () => {
    render(<BankLogo bankSlug="posb-savings-account" size={24} />);

    const image = screen.getByRole("img", { name: "POSB Savings logo" });
    expect(image.getAttribute("src")).toMatch(/posb-savings\/logo\.webp$/);
  });
});
