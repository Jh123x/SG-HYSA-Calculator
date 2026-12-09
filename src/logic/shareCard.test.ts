import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SHARE_CARD_FOOTER,
  SHARE_CARD_SIZE,
  buildShareCardModel,
  createShareCardBlob,
  createShareCardDataUrl,
} from "./shareCard";
import type { ShareSummary } from "./shareSummary";

const SUMMARY: ShareSummary = {
  accountName: "UOB One",
  yearlyDollars: 1_710,
  eirPercent: 3.42,
  asOfDate: "2026-12-08",
};

interface FakeContext {
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  font: string;
  textAlign: string;
  textBaseline: string;
  fillRect: ReturnType<typeof vi.fn>;
  fillText: ReturnType<typeof vi.fn>;
  measureText: ReturnType<typeof vi.fn>;
  createRadialGradient: ReturnType<typeof vi.fn>;
  createLinearGradient: ReturnType<typeof vi.fn>;
  beginPath: ReturnType<typeof vi.fn>;
  moveTo: ReturnType<typeof vi.fn>;
  lineTo: ReturnType<typeof vi.fn>;
  stroke: ReturnType<typeof vi.fn>;
  fill: ReturnType<typeof vi.fn>;
  arc: ReturnType<typeof vi.fn>;
  rect: ReturnType<typeof vi.fn>;
  drawImage: ReturnType<typeof vi.fn>;
}

function makeContext(): FakeContext {
  return {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    font: "",
    textAlign: "",
    textBaseline: "",
    fillRect: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 12 })),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    arc: vi.fn(),
    rect: vi.fn(),
    drawImage: vi.fn(),
  };
}

class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_value: string) {
    this.onload?.();
  }
}

beforeEach(() => {
  vi.stubGlobal("Image", FakeImage);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("buildShareCardModel", () => {
  it("states the computed result, rate date and question", () => {
    const model = buildShareCardModel(SUMMARY, "instagram");

    expect(model).toMatchObject({
      platform: "instagram",
      brand: "SG HYSA Calculator",
      eyebrow: "Your yearly interest",
      title: "UOB One",
      subtitle: "What does your balance earn?",
      meta:
        "Calculated from your savings profile. EIR after bonus conditions and balance caps.",
      dateLabel: "Rates as of 8 Dec 2026",
      statLabel: "Yearly interest",
      statValue: "S$1,710",
      statUnit: "3.42% EIR",
      amount: "S$1,710/yr",
      detail: "3.42% EIR on UOB One",
      asOf: "rates as of 8 Dec 2026",
      question: "What does your balance earn?",
      site: "hysa.jh123x.com",
    });
    expect(
      `${model.eyebrow} ${model.title} ${model.subtitle} ${model.meta} ${model.amount} ${model.asOf} ${model.question}`,
    ).not.toMatch(/you should|guaranteed|best|recommend|risk[-\s]?free/i);
  });

  it("keeps the OG card footer and disclaimer contract", () => {
    const template = readFileSync(
      resolve("scripts/og/template.html"),
      "utf8",
    );
    expect(template).toContain(SHARE_CARD_FOOTER);
    expect(SHARE_CARD_FOOTER).toContain("Not affiliated with any bank");
    expect(SHARE_CARD_FOOTER).toContain("Not financial advice");
  });

  it("uses a 9:16 story card and the 1200x630 OG size for social posts", () => {
    expect(SHARE_CARD_SIZE.instagram).toEqual({ width: 1080, height: 1920 });
    expect(SHARE_CARD_SIZE.linkedin).toEqual({ width: 1200, height: 630 });
    expect(SHARE_CARD_SIZE.reddit).toEqual({ width: 1200, height: 630 });
  });
});

describe("share card rendering", () => {
  it("draws the card and returns a PNG data URL", async () => {
    const ctx = makeContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      ctx as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/png;base64,abc",
    );

    expect(await createShareCardDataUrl(SUMMARY, "instagram")).toBe(
      "data:image/png;base64,abc",
    );
    expect(ctx.fillText).toHaveBeenCalledWith(
      "S$1,710",
      expect.any(Number),
      expect.any(Number),
    );
    expect(ctx.fillText).toHaveBeenCalledWith(
      "3.42% EIR",
      expect.any(Number),
      expect.any(Number),
    );
    expect(ctx.fillText).toHaveBeenCalledWith(
      "UOB One",
      expect.any(Number),
      expect.any(Number),
    );
    expect(ctx.fillText).toHaveBeenCalledWith(
      "What does your balance earn?",
      expect.any(Number),
      expect.any(Number),
    );
  });

  it("returns a PNG blob through canvas.toBlob", async () => {
    const ctx = makeContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      ctx as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
      (callback: BlobCallback) => {
        callback(new Blob(["png"], { type: "image/png" }));
      },
    );

    const blob = await createShareCardBlob(SUMMARY, "linkedin");
    expect(blob?.type).toBe("image/png");
  });

  it("returns null when Canvas is unavailable", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    expect(await createShareCardDataUrl(SUMMARY, "reddit")).toBeNull();
  });
});
