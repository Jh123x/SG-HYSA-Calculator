/**
 * Share-card image generation for the mobile social options.
 *
 * The card is a plain branded PNG rendered with Canvas: account, yearly
 * amount, EIR, the rate date, the question and the site address. No QR library
 * or network image is needed, so it works offline and never leaks the sender's
 * profile query string.
 */

import { SITE_URL } from "@/seo/site";
import {
  bgColor,
  mutedColor,
  primaryColor,
  textColor,
} from "@/consts/theme";
import {
  formatShareDate,
  formatShareResult,
  SHARE_QUESTION,
} from "./shareCopy";
import type { ShareSummary } from "./shareSummary";

export type SharePlatform = "instagram" | "linkedin" | "reddit";

export interface ShareCardSize {
  width: number;
  height: number;
}

/** Stories get 9:16; LinkedIn and Reddit get a square that crops well. */
export const SHARE_CARD_SIZE: Record<SharePlatform, ShareCardSize> = {
  instagram: { width: 1080, height: 1920 },
  linkedin: { width: 1200, height: 1200 },
  reddit: { width: 1200, height: 1200 },
};

export interface ShareCardModel {
  platform: SharePlatform;
  brand: string;
  lead: string;
  amount: string;
  detail: string;
  asOf: string;
  question: string;
  site: string;
}

const BACKGROUND = bgColor;
const TEXT = textColor;
const MUTED = mutedColor;
const ACCENT = primaryColor;

/** Text shown on the card; exported so tests can assert the copy. */
export function buildShareCardModel(
  summary: ShareSummary,
  platform: SharePlatform,
  siteUrl: string = SITE_URL,
): ShareCardModel {
  const { amount, eir } = formatShareResult(summary);
  return {
    platform,
    brand: "SG HYSA Calculator",
    lead: "I'd earn",
    amount,
    detail: `${eir}% EIR on ${summary.accountName}`,
    asOf: `rates as of ${formatShareDate(summary.asOfDate)}`,
    question: SHARE_QUESTION,
    site: siteUrl.replace(/^https?:\/\//, "").replace(/\/+$/, ""),
  };
}

function setFont(
  ctx: CanvasRenderingContext2D,
  size: number,
  weight: "400" | "600" | "700" = "400",
): void {
  ctx.font = `${weight} ${Math.round(size)}px Arial, "Helvetica Neue", sans-serif`;
}

/** Largest font size <= `maxSize` at which `text` fits `maxWidth`. */
function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxSize: number,
  minSize: number,
  weight: "400" | "600" | "700" = "400",
): number {
  let size = maxSize;
  while (size > minSize) {
    setFont(ctx, size, weight);
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

/** Split a line into at most `maxLines` lines that fit `maxWidth`. */
function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line.length === 0 ? word : `${line} ${word}`;
    if (ctx.measureText(candidate).width <= maxWidth || line.length === 0) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    }
  }

  if (line.length > 0 && lines.length < maxLines) lines.push(line);
  return lines;
}


function drawShareCard(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  width: number,
  height: number,
): void {
  const story = model.platform === "instagram";
  const padding = story ? width * 0.09 : width * 0.08;
  const maxWidth = width - padding * 2;

  // Background and brand accent.
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 0, width, Math.round(height * 0.012));

  // A soft purple glow behind the amount.
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.38,
    0,
    width / 2,
    height * 0.38,
    width * 0.55,
  );
  glow.addColorStop(0, "rgba(91, 91, 214, 0.26)");
  glow.addColorStop(1, "rgba(91, 91, 214, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Brand.
  const brandSize = story ? 46 : 38;
  setFont(ctx, brandSize, "600");
  ctx.fillStyle = ACCENT;
  ctx.fillText(model.brand, width / 2, height * 0.085);

  // "I'd earn".
  const leadSize = story ? 76 : 54;
  setFont(ctx, leadSize, "400");
  ctx.fillStyle = MUTED;
  ctx.fillText(model.lead, width / 2, height * 0.285);

  // The hero amount.
  const amountSize = fitFontSize(
    ctx,
    model.amount,
    maxWidth,
    story ? 220 : 150,
    story ? 110 : 80,
    "700",
  );
  setFont(ctx, amountSize, "700");
  ctx.fillStyle = TEXT;
  ctx.fillText(model.amount, width / 2, height * 0.385);

  // Account and EIR.
  const detailSize = story ? 64 : 48;
  setFont(ctx, detailSize, "600");
  ctx.fillStyle = TEXT;
  const detailLines = wrapLines(ctx, model.detail, maxWidth, 2);
  const detailLineHeight = detailSize * 1.25;
  const detailStart = height * 0.485 - ((detailLines.length - 1) * detailLineHeight) / 2;
  detailLines.forEach((line, index) => {
    ctx.fillText(line, width / 2, detailStart + index * detailLineHeight);
  });

  // Rate date — always present.
  const asOfSize = story ? 48 : 38;
  setFont(ctx, asOfSize, "400");
  ctx.fillStyle = MUTED;
  ctx.fillText(model.asOf, width / 2, height * 0.575);

  // Divider.
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width * 0.3, height * 0.635);
  ctx.lineTo(width * 0.7, height * 0.635);
  ctx.stroke();

  // Question.
  const questionSize = story ? 62 : 48;
  setFont(ctx, questionSize, "600");
  ctx.fillStyle = TEXT;
  const questionLines = wrapLines(ctx, model.question, maxWidth, 2);
  const questionLineHeight = questionSize * 1.3;
  const questionStart =
    height * 0.71 - ((questionLines.length - 1) * questionLineHeight) / 2;
  questionLines.forEach((line, index) => {
    ctx.fillText(line, width / 2, questionStart + index * questionLineHeight);
  });

  // Site address.
  const siteSize = story ? 44 : 36;
  setFont(ctx, siteSize, "600");
  ctx.fillStyle = ACCENT;
  ctx.fillText(model.site, width / 2, height * 0.9);

  // Quiet footer.
  setFont(ctx, story ? 30 : 26, "400");
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.fillText("Rates change — check the site for the latest.", width / 2, height * 0.955);
}

function createCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function draw(
  summary: ShareSummary,
  platform: SharePlatform,
  siteUrl: string,
): HTMLCanvasElement | null {
  const { width, height } = SHARE_CARD_SIZE[platform];
  const canvas = createCanvas(width, height);
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return null;
  drawShareCard(ctx, buildShareCardModel(summary, platform, siteUrl), width, height);
  return canvas;
}

/** PNG data URL for the dialog preview; `null` when Canvas is unavailable. */
export function createShareCardDataUrl(
  summary: ShareSummary,
  platform: SharePlatform,
  siteUrl: string = SITE_URL,
): string | null {
  const canvas = draw(summary, platform, siteUrl);
  if (canvas === null) return null;
  try {
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

/** PNG blob for the native share sheet. */
export function createShareCardBlob(
  summary: ShareSummary,
  platform: SharePlatform,
  siteUrl: string = SITE_URL,
): Promise<Blob | null> {
  const canvas = draw(summary, platform, siteUrl);
  if (canvas === null || typeof canvas.toBlob !== "function") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}

/** Save a generated card for browsers without file sharing. */
export function downloadShareCard(blob: Blob, filename: string): void {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
