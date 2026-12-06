import { act } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InstallAppPrompt } from "./InstallAppPrompt";
import { INSTALL_DISMISSED_KEY } from "@/consts/keys";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("@/hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IPHONE_CHROME_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1";
const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";

function setUserAgent(ua: string) {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(ua);
}

beforeEach(() => {
  localStorage.clear();
  mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("InstallAppPrompt", () => {
  it("stays hidden on desktop", () => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
    const { container } = render(<InstallAppPrompt />);
    expect(container.childElementCount).toBe(0);
  });

  it("offers Add to Home Screen instructions on iPhone", () => {
    vi.useFakeTimers();
    setUserAgent(IPHONE_UA);
    render(<InstallAppPrompt />);

    expect(screen.queryByText(/Add to Home Screen/)).toBeNull();
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText(/Add to Home Screen/)).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Install" }),
    ).toBeNull();
  });

  it("points iPhone browsers other than Safari to Safari", () => {
    vi.useFakeTimers();
    setUserAgent(IPHONE_CHROME_UA);
    render(<InstallAppPrompt />);
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText(/Open this page in Safari/)).toBeTruthy();
    expect(screen.queryByText(/Tap Share/)).toBeNull();
  });

  it("remembers an iPhone dismissal", () => {
    vi.useFakeTimers();
    setUserAgent(IPHONE_UA);
    render(<InstallAppPrompt />);
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Dismiss install prompt" }),
    );

    expect(localStorage.getItem(INSTALL_DISMISSED_KEY)).toBe("1");
    expect(screen.queryByText("Install HYSA Calculator")).toBeNull();
  });

  it("triggers the native install prompt on Android", async () => {
    setUserAgent(ANDROID_UA);
    render(<InstallAppPrompt />);

    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(
      new Event("beforeinstallprompt", { cancelable: true }),
      {
        prompt,
        userChoice: Promise.resolve({
          outcome: "accepted" as const,
          platform: "web",
        }),
      },
    );

    act(() => {
      window.dispatchEvent(event);
    });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Install" }));
    });

    await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("button", { name: "Install" })).toBeNull();
  });

  it("hides the banner once the app is installed", () => {
    setUserAgent(ANDROID_UA);
    render(<InstallAppPrompt />);

    const event = Object.assign(
      new Event("beforeinstallprompt", { cancelable: true }),
      {
        prompt: vi.fn().mockResolvedValue(undefined),
        userChoice: Promise.resolve({
          outcome: "accepted" as const,
          platform: "web",
        }),
      },
    );

    act(() => {
      window.dispatchEvent(event);
    });
    expect(screen.getByText("Install HYSA Calculator")).toBeTruthy();

    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(screen.queryByText("Install HYSA Calculator")).toBeNull();
  });
});
