import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockOnUpdate, mockActivate, mockReloadPage } = vi.hoisted(() => ({
  mockOnUpdate: vi.fn(),
  mockActivate: vi.fn(),
  mockReloadPage: vi.fn(),
}));

vi.mock("@/logic/registerServiceWorker", () => ({
  onServiceWorkerUpdate: mockOnUpdate,
  activateServiceWorkerUpdate: mockActivate,
}));

// The hook reloads through `@/logic/pageReload` rather than calling
// `window.location.reload()` directly: jsdom marks `location` unforgeable, so
// stubbing the global throws under the `vmThreads` pool.
vi.mock("@/logic/pageReload", () => ({ reloadPage: mockReloadPage }));

import { useServiceWorkerUpdate } from "./useServiceWorkerUpdate";

let notifyUpdate: (() => void) | undefined;

beforeEach(() => {
  notifyUpdate = undefined;
  mockOnUpdate.mockImplementation((listener: () => void) => {
    notifyUpdate = listener;
    return () => {};
  });
  mockActivate.mockClear();
  mockReloadPage.mockClear();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, "serviceWorker");
});

describe("useServiceWorkerUpdate", () => {
  it("starts hidden and flips when the worker reports an update", () => {
    const { result } = renderHook(() => useServiceWorkerUpdate());
    expect(result.current.updateAvailable).toBe(false);

    act(() => notifyUpdate?.());
    expect(result.current.updateAvailable).toBe(true);
  });

  it("activates the waiting worker and reloads on controllerchange", () => {
    vi.useFakeTimers();

    let onControllerChange: (() => void) | undefined;
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: {
        addEventListener(type: string, listener: () => void) {
          if (type === "controllerchange") onControllerChange = listener;
        },
      },
    });

    const { result } = renderHook(() => useServiceWorkerUpdate());
    act(() => result.current.applyUpdate());

    expect(mockActivate).toHaveBeenCalledTimes(1);
    expect(mockReloadPage).not.toHaveBeenCalled();

    act(() => onControllerChange?.());
    expect(mockReloadPage).toHaveBeenCalledTimes(1);
  });

  it("reloads directly when service workers are unavailable", () => {
    const { result } = renderHook(() => useServiceWorkerUpdate());
    act(() => result.current.applyUpdate());

    expect(mockReloadPage).toHaveBeenCalledTimes(1);
    expect(mockActivate).not.toHaveBeenCalled();
  });
});
