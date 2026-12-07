import { afterEach, describe, expect, it, vi } from "vitest";
import { isInstalledApp } from "./useInstalledApp";

const setDisplayMode = (matches: boolean) => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn().mockReturnValue({ matches }),
  });
};

const setIOSStandalone = (standalone: boolean) => {
  Object.defineProperty(navigator, "standalone", {
    configurable: true,
    value: standalone,
  });
};

afterEach(() => {
  Reflect.deleteProperty(window, "matchMedia");
  Reflect.deleteProperty(navigator, "standalone");
});

describe("isInstalledApp", () => {
  it("is true when the display mode is standalone", () => {
    setDisplayMode(true);
    expect(isInstalledApp()).toBe(true);
  });

  it("is true for an iOS home-screen app", () => {
    setDisplayMode(false);
    setIOSStandalone(true);
    expect(isInstalledApp()).toBe(true);
  });

  it("is false in a normal browser tab", () => {
    setDisplayMode(false);
    setIOSStandalone(false);
    expect(isInstalledApp()).toBe(false);
  });

  it("does not throw when matchMedia is unavailable", () => {
    setIOSStandalone(false);
    expect(isInstalledApp()).toBe(false);
  });
});
