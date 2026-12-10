import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShareOptionsDialog } from "./ShareOptionsDialog";
import {
  createShareCardBlob,
  createShareCardDataUrl,
  downloadShareCard,
} from "@/logic/shareCard";
import type { ShareSummary } from "@/logic/shareSummary";

vi.mock("@/logic/shareCard", () => ({
  createShareCardBlob: vi.fn(),
  createShareCardDataUrl: vi.fn(),
  downloadShareCard: vi.fn(),
}));

const SUMMARY: ShareSummary = {
  accountName: "UOB One",
  yearlyDollars: 1_710,
  eirPercent: 3.42,
  asOfDate: "2026-12-08",
};

const mockCreateBlob = vi.mocked(createShareCardBlob);
const mockCreateDataUrl = vi.mocked(createShareCardDataUrl);
const mockDownload = vi.mocked(downloadShareCard);

function renderDialog(onClose = vi.fn()) {
  return render(
    <ShareOptionsDialog open summary={SUMMARY} onClose={onClose} />,
  );
}

async function readyButton(name: RegExp): Promise<HTMLElement> {
  const button = await screen.findByRole("button", { name });
  await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
  return button;
}

beforeEach(() => {
  mockCreateBlob.mockResolvedValue(
    new Blob(["png"], { type: "image/png" }),
  );
  mockCreateDataUrl.mockResolvedValue("data:image/png;base64,abc");
});

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "canShare");
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("ShareOptionsDialog", () => {
  it("previews the summary card and offers all three platforms", async () => {
    renderDialog();

    expect(
      (
        await screen.findByAltText(
          /Summary card: S\$1,710\/yr, 3\.42% EIR on UOB One, rates as of 8 Dec 2026/,
        )
      ).getAttribute("src"),
    ).toBe("data:image/png;base64,abc");
    expect(screen.getByText("S$1,710/yr · 3.42% EIR")).toBeTruthy();
    expect(
      screen.getByText("on UOB One · rates as of 8 Dec 2026"),
    ).toBeTruthy();

    expect(
      await screen.findByRole("button", { name: /Instagram Stories/ }),
    ).toBeTruthy();
    expect(
      await screen.findByRole("button", { name: /LinkedIn/ }),
    ).toBeTruthy();
    expect(
      await screen.findByRole("button", { name: /Reddit/ }),
    ).toBeTruthy();
    expect(mockCreateDataUrl).toHaveBeenCalledWith(SUMMARY, "linkedin");
    await waitFor(() =>
      expect(mockCreateBlob).toHaveBeenCalledWith(SUMMARY, "instagram"),
    );
    expect(mockCreateBlob).toHaveBeenCalledWith(SUMMARY, "linkedin");
    expect(mockCreateBlob).toHaveBeenCalledWith(SUMMARY, "reddit");
  });

  it("shares only the generated image to Instagram", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: share,
    });
    Object.defineProperty(navigator, "canShare", {
      configurable: true,
      value: vi.fn(() => true),
    });
    const onClose = vi.fn();
    renderDialog(onClose);

    fireEvent.click(await readyButton(/Instagram Stories/));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const data = share.mock.calls[0][0] as {
      title?: string;
      text?: string;
      files: File[];
    };
    // iOS can treat a titled share as text and drop the image; Instagram gets
    // the generated card only.
    expect(data.title).toBeUndefined();
    expect(data.text).toBeUndefined();
    expect(data.files).toHaveLength(1);
    expect(data.files[0].name).toBe("sg-hysa-instagram.png");
    expect(data.files[0].type).toBe("image/png");
    expect(onClose).toHaveBeenCalled();
  });

  it("keeps the caption for LinkedIn while still sending the image", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: share,
    });
    Object.defineProperty(navigator, "canShare", {
      configurable: true,
      value: vi.fn(() => true),
    });
    renderDialog();

    fireEvent.click(await readyButton(/LinkedIn/));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const data = share.mock.calls[0][0] as {
      title?: string;
      text?: string;
      files: File[];
    };
    expect(data.title).toBeUndefined();
    expect(data.text).toContain(
      "I'd earn S$1,710/yr (3.42% EIR) on UOB One. Rates as of 8 Dec 2026. What does your balance earn?",
    );
    expect(data.text).toContain("https://hysa.jh123x.com");
    expect(data.files[0].name).toBe("sg-hysa-linkedin.png");
  });

  it("saves the image and shows the platform link when file sharing is unavailable", async () => {
    renderDialog();

    fireEvent.click(await readyButton(/LinkedIn/));

    await waitFor(() =>
      expect(mockDownload).toHaveBeenCalledWith(
        expect.any(Blob),
        "sg-hysa-linkedin.png",
      ),
    );
    expect(screen.getByText(/Image saved/)).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Open LinkedIn" }).getAttribute("href"),
    ).toContain("linkedin.com/feed/?shareActive=true");
  });

  it("saves the story image on demand", async () => {
    renderDialog();

    fireEvent.click(await readyButton(/Save story image/));

    await waitFor(() =>
      expect(mockDownload).toHaveBeenCalledWith(
        expect.any(Blob),
        "sg-hysa-story.png",
      ),
    );
    expect(screen.getByText(/Image saved with hysa\.jh123x\.com/)).toBeTruthy();
  });

  it("closes without sharing", async () => {
    const onClose = vi.fn();
    renderDialog(onClose);

    await readyButton(/Instagram Stories/);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });
});
