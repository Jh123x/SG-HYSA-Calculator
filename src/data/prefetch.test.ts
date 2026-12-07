import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Simulate a chunk that fails to load (offline, deploy, or environment
// teardown). Prefetching must never turn that into an unhandled rejection.
vi.mock("@/pages/HistoryTab", () => {
  throw new Error("history chunk failed");
});

async function loadPrefetch() {
  vi.resetModules();
  return import("./prefetch");
}

beforeEach(() => {
  vi.useRealTimers();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(window, "requestIdleCallback");
  Reflect.deleteProperty(window, "cancelIdleCallback");
});

describe("prefetchRoute", () => {
  it("swallows a failed lazy chunk load", async () => {
    const { prefetchRoute } = await loadPrefetch();
    await expect(prefetchRoute("/history")).resolves.toBeUndefined();
  });

  it("resolves for paths without a loader", async () => {
    const { prefetchRoute } = await loadPrefetch();
    await expect(prefetchRoute("/not-a-route")).resolves.toBeUndefined();
  });
});

describe("prefetchLikelyRoutes", () => {
  it("cancels the idle callback when the shell unmounts", async () => {
    const requestIdleCallback = vi.fn(() => 42);
    const cancelIdleCallback = vi.fn();
    vi.stubGlobal("requestIdleCallback", requestIdleCallback);
    vi.stubGlobal("cancelIdleCallback", cancelIdleCallback);

    const { prefetchLikelyRoutes } = await loadPrefetch();
    const cleanup = prefetchLikelyRoutes();

    expect(requestIdleCallback).toHaveBeenCalledTimes(1);
    cleanup();
    expect(cancelIdleCallback).toHaveBeenCalledWith(42);
  });

  it("clears the fallback timer when the shell unmounts", async () => {
    vi.useFakeTimers();
    const { prefetchLikelyRoutes } = await loadPrefetch();
    const cleanup = prefetchLikelyRoutes();

    expect(vi.getTimerCount()).toBe(1);
    cleanup();
    expect(vi.getTimerCount()).toBe(0);
  });
});
