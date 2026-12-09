import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShareButton } from "./ShareButton";
import { NewProfile } from "@/types/profile";
import type { ShareSummary } from "@/logic/shareSummary";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("@/hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

vi.mock("@/logic/shareCard", () => ({
  createShareCardBlob: vi.fn(async () => new Blob(["png"], { type: "image/png" })),
  createShareCardDataUrl: vi.fn(async () => "data:image/png;base64,abc"),
  downloadShareCard: vi.fn(),
}));

const SUMMARY: ShareSummary = {
  accountName: "UOB One",
  yearlyDollars: 1_710,
  eirPercent: 3.42,
  asOfDate: "2026-12-08",
};

const MOBILE = {
  isMobile: true,
  isCompact: true,
  isShortLandscape: false,
};

async function readyShareButton(name: RegExp): Promise<HTMLElement> {
  const button = await screen.findByRole("button", { name });
  await waitFor(() =>
    expect((button as HTMLButtonElement).disabled).toBe(false),
  );
  return button;
}

beforeEach(() => {
  mockUseMobile.mockReturnValue(MOBILE);
});

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "canShare");
  Reflect.deleteProperty(navigator, "clipboard");
  vi.clearAllMocks();
});

describe("ShareButton on mobile", () => {
  it("opens the image options instead of sharing immediately", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: share,
    });
    Object.defineProperty(navigator, "canShare", {
      configurable: true,
      value: vi.fn(() => true),
    });

    render(
      <ShareButton
        profile={NewProfile({ Savings: 50_000 })}
        summary={SUMMARY}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    expect(await screen.findByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Share your result")).toBeTruthy();
    expect(share).not.toHaveBeenCalled();

    fireEvent.click(await readyShareButton(/Instagram Stories/));
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const data = share.mock.calls[0][0] as { files: File[]; text: string };
    expect(data.files).toHaveLength(1);
    expect(data.files[0].type).toBe("image/png");
    expect(data.text).toContain("S$1,710/yr");
  });

  it("computes a missing summary before opening the options", async () => {
    render(
      <ShareButton
        profile={NewProfile({
          Savings: 100_000,
          Age: 30,
          Salary: 3_000,
          Spending: 1_000,
          MonthlyAccIncrease: 500,
          GiroTransactions: 3,
        })}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    expect(await screen.findByRole("dialog")).toBeTruthy();
    expect(
      screen.getByText(/^S\$[\d,]+\/yr · \d+\.\d{2}% EIR$/),
    ).toBeTruthy();
    expect(screen.getByText(/rates as of \d{1,2} [A-Z][a-z]{2} \d{4}/)).toBeTruthy();
  });

  it("keeps the text-only fallback when no account can be computed", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<ShareButton profile={NewProfile({})} />);
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect((writeText.mock.calls[0][0] as string)).toMatch(
      /^Rates as of \d{1,2} [A-Z][a-z]{2} \d{4}\. What does your balance earn\?/,
    );
  });
});
