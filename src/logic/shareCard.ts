/**
 * Share-card image generation for the mobile social options.
 *
 * The card is a user-specific PNG rendered with Canvas. The visual language
 * mirrors the build-time Open Graph cards in `scripts/og/` (same top bar,
 * logo mark, date pill, green accent, theme tokens and footer/disclaimer),
 * because those cards are rendered by Playwright at build time and cannot be
 * produced for a user's live profile in the browser.
 */

import { SITE_LOGO_URL, SITE_URL } from "@/seo/site";
import {
  accentGreen,
  bgColor,
  mutedColor,
  primaryColor,
  surfaceColor,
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

/**
 * Same contract as the OG template: the domain, affiliation disclaimer and
 * advice disclaimer are mandatory on every sharing card.
 */
export const SHARE_CARD_FOOTER =
  "hysa.jh123x.com · Not affiliated with any bank · Not financial advice";

export interface ShareCardModel {
  platform: SharePlatform;
  brand: string;
  lead: string;
  amount: string;
  detail: string;
  asOf: string;
  dateLabel: string;
  question: string;
  site: string;
}

const BACKGROUND = bgColor;
const SURFACE = surfaceColor;
const TEXT = textColor;
const MUTED = mutedColor;
const ACCENT = primaryColor;
const GREEN = accentGreen;

/** Text shown on the card; exported so tests can assert the copy. */
export function buildShareCardModel(
  summary: ShareSummary,
  platform: SharePlatform,
  siteUrl: string = SITE_URL,
): ShareCardModel {
  const { amount, eir } = formatShareResult(summary);
  const date = formatShareDate(summary.asOfDate);
  return {
    platform,
    brand: "SG HYSA Calculator",
    lead: "I'd earn",
    amount,
    detail: `${eir}% EIR on ${summary.accountName}`,
    asOf: `rates as of ${date}`,
    dateLabel: `Rates as of ${date}`,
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
      if (lines.length >= maxLines - 1) break;
    }
  }

  if (line.length > 0 && lines.length < maxLines) lines.push(line);
  return lines;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, radius);
    return;
  }
  ctx.rect(x, y, width, height);
}

/** Draws the OG card's top bar: logo + brand on the left, date pill right. */
function drawTopBar(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  width: number,
  height: number,
  padding: number,
  logo: HTMLImageElement | null,
): void {
  const story = model.platform === "instagram";
  const topY = story ? height * 0.075 : height * 0.085;
  const logoSize = story ? 64 : 52;

  if (logo !== null) {
    ctx.drawImage(
      logo,
      padding,
      topY - logoSize / 2,
      logoSize,
      logoSize,
    );
  } else {
    // Keep the layout stable if the mark cannot be loaded.
    ctx.fillStyle = SURFACE;
    roundedRect(ctx, padding, topY - logoSize / 2, logoSize, logoSize, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
    ctx.lineWidth = 2;
    roundedRect(ctx, padding, topY - logoSize / 2, logoSize, logoSize, 14);
    ctx.stroke();
    setFont(ctx, logoSize * 0.36, "700");
    ctx.fillStyle = ACCENT;
    ctx.textAlign = "center";
    ctx.fillText("S$", padding + logoSize / 2, topY);
  }

  ctx.textAlign = "left";
  setFont(ctx, story ? 36 : 30, "600");
  ctx.fillStyle = TEXT;
  ctx.fillText(model.brand, padding + logoSize + 16, topY);

  // Date pill (same shape as the OG card).
  const pillFont = story ? 28 : 24;
  setFont(ctx, pillFont, "600");
  const dot = story ? 8 : 7;
  const gap = story ? 12 : 10;
  const padX = story ? 20 : 16;
  const pillHeight = story ? 56 : 48;
  const textWidth = ctx.measureText(model.dateLabel).width;
  const pillWidth = padX * 2 + dot * 2 + gap + textWidth;
  const pillX = width - padding - pillWidth;
  const pillY = topY - pillHeight / 2;

  ctx.fillStyle = SURFACE;
  roundedRect(ctx, pillX, pillY, pillWidth, pillHeight, pillHeight / 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.lineWidth = 2;
  roundedRect(ctx, pillX, pillY, pillWidth, pillHeight, pillHeight / 2);
  ctx.stroke();

  ctx.fillStyle = GREEN;
  ctx.beginPath();
  ctx.arc(pillX + padX + dot, topY, dot, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = TEXT;
  ctx.fillText(
    model.dateLabel,
    pillX + padX + dot * 2 + gap,
    topY,
  );
  ctx.textAlign = "center";
}

function drawShareCard(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  width: number,
  height: number,
  logo: HTMLImageElement | null,
): void {
  const story = model.platform === "instagram";
  const padding = story ? width * 0.09 : width * 0.08;
  const maxWidth = width - padding * 2;

  // Background and brand accent, matching the OG card's dark gradient.
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 0, width, Math.round(height * 0.012));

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

  drawTopBar(ctx, model, width, height, padding, logo);

  // "I'd earn".
  const leadSize = story ? 76 : 54;
  setFont(ctx, leadSize, "400");
  ctx.fillStyle = MUTED;
  ctx.fillText(model.lead, width / 2, height * (story ? 0.315 : 0.30));

  // The hero amount uses the same green as the OG card's stat value.
  const amountSize = fitFontSize(
    ctx,
    model.amount,
    maxWidth,
    story ? 220 : 150,
    story ? 110 : 80,
    "700",
  );
  setFont(ctx, amountSize, "700");
  ctx.fillStyle = GREEN;
  ctx.fillText(model.amount, width / 2, height * (story ? 0.405 : 0.395));

  // Account and EIR.
  const detailSize = story ? 64 : 48;
  setFont(ctx, detailSize, "600");
  ctx.fillStyle = TEXT;
  const detailLines = wrapLines(ctx, model.detail, maxWidth, 2);
  const detailLineHeight = detailSize * 1.25;
  const detailStart =
    height * 0.50 - ((detailLines.length - 1) * detailLineHeight) / 2;
  detailLines.forEach((line, index) => {
    ctx.fillText(line, width / 2, detailStart + index * detailLineHeight);
  });

  // Divider.
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width * 0.3, height * (story ? 0.60 : 0.615));
  ctx.lineTo(width * 0.7, height * (story ? 0.60 : 0.615));
  ctx.stroke();

  // Question.
  const questionSize = story ? 62 : 48;
  setFont(ctx, questionSize, "600");
  ctx.fillStyle = TEXT;
  const questionLines = wrapLines(ctx, model.question, maxWidth, 2);
  const questionLineHeight = questionSize * 1.3;
  const questionStart =
    height * (story ? 0.685 : 0.69) -
    ((questionLines.length - 1) * questionLineHeight) / 2;
  questionLines.forEach((line, index) => {
    ctx.fillText(line, width / 2, questionStart + index * questionLineHeight);
  });

  // Site address.
  const siteSize = story ? 44 : 36;
  setFont(ctx, siteSize, "600");
  ctx.fillStyle = ACCENT;
  ctx.fillText(model.site, width / 2, height * 0.865);

  // Footer/disclaimer, same contract as the OG template.
  const footerSize = fitFontSize(
    ctx,
    SHARE_CARD_FOOTER,
    maxWidth,
    story ? 26 : 24,
    16,
    "400",
  );
  setFont(ctx, footerSize, "400");
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.fillText(SHARE_CARD_FOOTER, width / 2, height * 0.935);
}

let logoPromise: Promise<HTMLImageElement | null> | null = null;

/** Load the OG-card mark. Resolves `null` when the image cannot be used. */
export function loadShareCardLogo(): Promise<HTMLImageElement | null> {
  if (logoPromise !== null) return logoPromise;
  if (typeof document === "undefined" || typeof Image === "undefined") {
    return Promise.resolve(null);
  }

  logoPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (image: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(image);
    };
    const timer = setTimeout(() => finish(null), 1500);
    const image = new Image();
    image.onload = () => finish(image);
    image.onerror = () => finish(null);
    image.src = new URL(SITE_LOGO_URL).pathname;
  });
  return logoPromise;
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
  logo: HTMLImageElement | null,
): HTMLCanvasElement | null {
  const { width, height } = SHARE_CARD_SIZE[platform];
  const canvas = createCanvas(width, height);
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return null;
  drawShareCard(
    ctx,
    buildShareCardModel(summary, platform, siteUrl),
    width,
    height,
    logo,
  );
  return canvas;
}

/** PNG data URL for the dialog preview; `null` when Canvas is unavailable. */
export async function createShareCardDataUrl(
  summary: ShareSummary,
  platform: SharePlatform,
  siteUrl: string = SITE_URL,
): Promise<string | null> {
  const logo = await loadShareCardLogo();
  const canvas = draw(summary, platform, siteUrl, logo);
  if (canvas === null) return null;
  try {
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

/** PNG blob for the native share sheet. */
export async function createShareCardBlob(
  summary: ShareSummary,
  platform: SharePlatform,
  siteUrl: string = SITE_URL,
): Promise<Blob | null> {
  const logo = await loadShareCardLogo();
  const canvas = draw(summary, platform, siteUrl, logo);
  if (canvas === null || typeof canvas.toBlob !== "function") {
    return null;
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
