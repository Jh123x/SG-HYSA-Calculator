import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PwaStatusBanner } from "./PwaStatusBanner";

const {
  mockUseInstalledApp,
  mockUseMobile,
  mockUseOnlineStatus,
  mockUseServiceWorkerUpdate,
} = vi.hoisted(() => ({
  mockUseInstalledApp: vi.fn(),
  mockUseMobile: vi.fn(),
  mockUseOnlineStatus: vi.fn(),
  mockUseServiceWorkerUpdate: vi.fn(),
}));

vi.mock("@/hooks/useInstalledApp", () => ({
  useInstalledApp: mockUseInstalledApp,
}));
vi.mock("@/hooks/useMobile", () => ({ useMobile: mockUseMobile }));
vi.mock("@/hooks/useOnlineStatus", () => ({
  useOnlineStatus: mockUseOnlineStatus,
}));
vi.mock("@/hooks/useServiceWorkerUpdate", () => ({
  useServiceWorkerUpdate: mockUseServiceWorkerUpdate,
}));

const applyUpdate = vi.fn();

beforeEach(() => {
  mockUseInstalledApp.mockReturnValue(true);
  mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
  mockUseOnlineStatus.mockReturnValue(true);
  mockUseServiceWorkerUpdate.mockReturnValue({
    updateAvailable: false,
    applyUpdate,
  });
  applyUpdate.mockClear();
});

describe("PwaStatusBanner", () => {
  it("is hidden when installed and online with no update", () => {
    const { container } = render(<PwaStatusBanner />);
    expect(container.childElementCount).toBe(0);
  });

  it("explains that cached rates are in use while offline", () => {
    mockUseOnlineStatus.mockReturnValue(false);
    render(<PwaStatusBanner />);
    expect(screen.getByText("You're offline")).toBeTruthy();
    expect(
      screen.getByText("Showing the rates saved on this device."),
    ).toBeTruthy();
  });

  it("offers a reload when a new version is waiting", () => {
    mockUseServiceWorkerUpdate.mockReturnValue({
      updateAvailable: true,
      applyUpdate,
    });
    render(<PwaStatusBanner />);

    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(applyUpdate).toHaveBeenCalledTimes(1);
  });

  it("offers the update reload in a normal browser tab too", () => {
    mockUseInstalledApp.mockReturnValue(false);
    mockUseServiceWorkerUpdate.mockReturnValue({
      updateAvailable: true,
      applyUpdate,
    });
    render(<PwaStatusBanner />);
    expect(screen.getByText("Update ready")).toBeTruthy();
  });

  it("is hidden in a browser tab", () => {
    mockUseInstalledApp.mockReturnValue(false);
    mockUseOnlineStatus.mockReturnValue(false);
    const { container } = render(<PwaStatusBanner />);
    expect(container.childElementCount).toBe(0);
  });
});
