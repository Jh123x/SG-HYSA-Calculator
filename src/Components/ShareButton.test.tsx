import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShareButton } from "./ShareButton";
import { buildShareText, formatShareDate } from "@/logic/shareCopy";
import type { ShareSummary } from "@/logic/shareSummary";
import { type Profile, NewProfile } from "@/types/profile";

const SUMMARY: ShareSummary = {
  accountName: "UOB One",
  yearlyDollars: 1_710,
  eirPercent: 3.42,
  asOfDate: "2026-12-08",
};

const SUMMARY_TEXT =
  "I'd earn S$1,710/yr (3.42% EIR) on UOB One. Rates as of 8 Dec 2026. What does your balance earn?";

const DATED_QUESTION =
  /^Rates as of \d{1,2} [A-Z][a-z]{2} \d{4}\. What does your balance earn\?$/;

function mockShare() {
  const share = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "share", {
    configurable: true,
    value: share,
  });
  return share;
}

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  return writeText;
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "clipboard");
  vi.useRealTimers();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("ShareButton", () => {
  it("should match snapshot", () => {
    const profile: Profile = NewProfile({});
    const { asFragment } = render(<ShareButton profile={profile}></ShareButton>);
    expect(asFragment()).toMatchSnapshot();
  });

  it("opens the native share sheet with a dated computed result", async () => {
    const share = mockShare();

    render(
      <ShareButton
        profile={NewProfile({ Savings: 50_000 })}
        summary={SUMMARY}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(share).toHaveBeenCalledWith({
      title: "SG HYSA Calculator",
      text: SUMMARY_TEXT,
      url: expect.stringContaining("Savings=50000"),
    });
  });

  it("keeps the message a question without advice framing", async () => {
    const share = mockShare();
    render(
      <ShareButton
        profile={NewProfile({ Savings: 50_000 })}
        summary={SUMMARY}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const text = share.mock.calls[0][0].text as string;

    expect(text.endsWith("What does your balance earn?")).toBe(true);
    expect(text).toContain("8 Dec 2026");
    expect(text).not.toMatch(/you should|guaranteed|best|recommend|I switched/i);
  });

  it("computes the summary on demand when the rate page has not published it", async () => {
    const share = mockShare();
    const profile = NewProfile({ Savings: 50_000, Age: 30 });

    render(<ShareButton profile={profile} />);
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const text = share.mock.calls[0][0].text as string;

    expect(text).toMatch(
      /^I'd earn S\$[\d,]+\/yr \(\d+\.\d{2}% EIR\) on .+\. Rates as of \d{1,2} [A-Z][a-z]{2} \d{4}\. What does your balance earn\?$/,
    );
    expect(text.startsWith("I'd earn")).toBe(true);
  });

  it("omits the summary clause gracefully when no account can be computed", async () => {
    const share = mockShare();

    render(<ShareButton profile={NewProfile({})} />);
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const text = share.mock.calls[0][0].text as string;

    expect(text).toMatch(DATED_QUESTION);
    expect(text).not.toContain("I'd earn");
    expect(text).not.toMatch(/you should|guaranteed|best|recommend/i);
  });

  it("copies the computed text plus URL and shows the copied state", async () => {
    vi.useFakeTimers();
    const writeText = mockClipboard();
    const onCopied = vi.fn();

    render(
      <ShareButton
        profile={NewProfile({ Savings: 50_000 })}
        summary={SUMMARY}
        onCopied={onCopied}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Share/ }));
    await act(async () => {
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = writeText.mock.calls[0][0] as string;
    expect(copied.startsWith(SUMMARY_TEXT)).toBe(true);
    expect(copied).toContain("Savings=50000");
    expect(onCopied).toHaveBeenCalledTimes(1);

    const copiedButton = screen.getByRole("button", { name: /Copied!/ });
    // Dark-theme affordance is unchanged: the copied button keeps the green fill.
    expect(getComputedStyle(copiedButton).backgroundColor).toBe(
      "rgb(46, 125, 50)",
    );

    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    expect(screen.getByRole("button", { name: /Share/ })).toBeTruthy();
  });

  it("does not write profile values into the sender's address bar", async () => {
    const writeText = mockClipboard();
    window.history.replaceState(null, "", "/?Savings=1234&flow=eir");
    const replaceState = vi.spyOn(window.history, "replaceState");
    const pushState = vi.spyOn(window.history, "pushState");

    render(
      <ShareButton
        profile={NewProfile({ Savings: 50_000 })}
        summary={SUMMARY}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(window.location.search).toBe("?Savings=1234&flow=eir");
    expect(replaceState).not.toHaveBeenCalled();
    expect(pushState).not.toHaveBeenCalled();
  });
});

describe("buildShareText", () => {
  it("formats the dated computed clause from the summary", () => {
    expect(buildShareText(SUMMARY)).toBe(SUMMARY_TEXT);
  });

  it("rounds the yearly amount and keeps two EIR decimals", () => {
    expect(
      buildShareText({
        accountName: "OCBC 360",
        yearlyDollars: 2_749.6,
        eirPercent: 2.7,
        asOfDate: "2026-12-01",
      }),
    ).toBe(
      "I'd earn S$2,750/yr (2.70% EIR) on OCBC 360. Rates as of 1 Dec 2026. What does your balance earn?",
    );
  });

  it("falls back to a dated question when the summary is unusable", () => {
    expect(
      buildShareText({
        accountName: "UOB One",
        yearlyDollars: 0,
        eirPercent: 0,
        asOfDate: "2026-12-08",
      }),
    ).toMatch(DATED_QUESTION);
  });

  it("formats an ISO rate date as a short en-SG date", () => {
    expect(formatShareDate("2026-12-08")).toBe("8 Dec 2026");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-10T06:00:00Z"));
    expect(formatShareDate("not-a-date")).toBe("10 Dec 2026");
  });
});
