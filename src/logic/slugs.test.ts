import { describe, it, expect } from "vitest";
import {
  slugToBankName,
  ERROR_SLUG,
  isValidSlug,
} from "./slugs";
import { bankRegistry } from "../banks";

describe("slugToBankName", () => {
  it("maps slugs to display names", () => {
    for (const account of bankRegistry.accounts) {
      expect(slugToBankName(account.slug)).toBe(account.name);
    }
  });

  it("returns ERROR_SLUG sentinel for unknown slug", () => {
    expect(slugToBankName("nonexistent-bank")).toBe(ERROR_SLUG);
  });

  it("returns ERROR_SLUG for empty slug", () => {
    expect(slugToBankName("")).toBe(ERROR_SLUG);
  });

  it("ERROR_SLUG cannot collide with real slugs", () => {
    const allSlugs = bankRegistry.accounts.map((account) => account.slug);
    expect(allSlugs).not.toContain(ERROR_SLUG);
  });
});

describe("isValidSlug", () => {
  it("returns true for known slugs", () => {
    expect(isValidSlug("uob-one-account")).toBe(true);
    expect(isValidSlug("gxs-savings-account")).toBe(true);
  });

  it("returns false for unknown slugs", () => {
    expect(isValidSlug("fake-bank")).toBe(false);
    expect(isValidSlug("")).toBe(false);
  });
});
