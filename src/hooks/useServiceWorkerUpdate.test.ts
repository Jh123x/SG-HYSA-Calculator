import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockOnUpdate, mockActivate } = vi.hoisted(() => ({
  mockOnUpdate: vi.fn(),
  mockActivate: vi.fn(),
}));

vi.mock("@/logic/registerServiceWorker", () => ({
  onServiceWorkerUpdate: mockOnUpdate,
  activateServiceWorkerUpdate: mockActivate,
}));

import { useServiceWorkerUpdate } from "./useServiceWorkerUpdate";

let notifyUpdate: (() => void) | undefined;

beforeEach(() => {
  notifyUpdate = undefined;
  mockOnUpdate.mockImplementation((listener: () => void) => {
    notifyUpdate = listener;
    return () => {};
  });
  mockActivate.mockClear();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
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
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });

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
    act(() => onControllerChange?.());
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("reloads directly when service workers are unavailable", () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });

    const { result } = renderHook(() => useServiceWorkerUpdate());
    act(() => result.current.applyUpdate());

    expect(reload).toHaveBeenCalledTimes(1);
    expect(mockActivate).not.toHaveBeenCalled();
  });
});
