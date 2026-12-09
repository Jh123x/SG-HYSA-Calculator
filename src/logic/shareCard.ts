/**
 * Share-card image generation for the mobile social options.
 *
 * The card is a user-specific PNG rendered with Canvas. It follows the
 * build-time Open Graph cards in `scripts/og/`: same 1200x630 landscape
 * composition for LinkedIn/Reddit, same top bar, logo mark, date pill, stat
 * card, green accent, theme tokens and footer/disclaimer. Instagram Stories
 * uses a 9:16 adaptation of the same components.
 *
 * The OG cards are rendered by Playwright at build time for a demo profile;
 * they cannot be produced for a user's live profile in the browser, so this
 * module mirrors their layout at runtime.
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
  formatShareYearly,
  SHARE_QUESTION,
} from "./shareCopy";
import type { ShareSummary } from "./shareSummary";

export type SharePlatform = "instagram" | "linkedin" | "reddit";

export interface ShareCardSize {
  width: number;
  height: number;
}

/**
 * LinkedIn and Reddit use the exact OG card size. Stories use a 9:16
 * adaptation of the same composition.
 */
export const SHARE_CARD_SIZE: Record<SharePlatform, ShareCardSize> = {
  instagram: { width: 1080, height: 1920 },
  linkedin: { width: 1200, height: 630 },
  reddit: { width: 1200, height: 630 },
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
  eyebrow: string;
  title: string;
  subtitle: string;
  meta: string;
  dateLabel: string;
  statLabel: string;
  statValue: string;
  statUnit: string;
  amount: string;
  detail: string;
  asOf: string;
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
    eyebrow: "Your yearly interest",
    title: summary.accountName,
    subtitle: SHARE_QUESTION,
    meta: "Calculated from your savings profile. EIR after bonus conditions and balance caps.",
    dateLabel: `Rates as of ${date}`,
    statLabel: "Yearly interest",
    statValue: `S$${formatShareYearly(summary.yearlyDollars)}`,
    statUnit: `${eir}% EIR`,
    amount,
    detail: `${eir}% EIR on ${summary.accountName}`,
    asOf: `rates as of ${date}`,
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

interface TopBarMetrics {
  padding: number;
  topY: number;
  logoSize: number;
  brandSize: number;
  pillFont: number;
  pillHeight: number;
}

function topBarMetrics(
  platform: SharePlatform,
  width: number,
  height: number,
): TopBarMetrics {
  if (platform === "instagram") {
    return {
      padding: width * 0.09,
      topY: height * 0.075,
      logoSize: 64,
      brandSize: 30,
      pillFont: 26,
      pillHeight: 56,
    };
  }
  // Values taken from scripts/og/template.html for the 1200x630 card.
  return {
    padding: 64,
    topY: 75,
    logoSize: 46,
    brandSize: 21,
    pillFont: 17,
    pillHeight: 44,
  };
}

/** Draws the OG card's top bar: logo + brand on the left, date pill right. */
function drawTopBar(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  width: number,
  metrics: TopBarMetrics,
  logo: HTMLImageElement | null,
): void {
  const { padding, topY, logoSize, brandSize, pillFont, pillHeight } = metrics;

  if (logo !== null) {
    ctx.drawImage(logo, padding, topY - logoSize / 2, logoSize, logoSize);
  } else {
    // Keep the layout stable if the mark cannot be loaded.
    ctx.fillStyle = SURFACE;
    roundedRect(ctx, padding, topY - logoSize / 2, logoSize, logoSize, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
    ctx.lineWidth = 2;
    roundedRect(ctx, padding, topY - logoSize / 2, logoSize, logoSize, 12);
    ctx.stroke();
    setFont(ctx, logoSize * 0.36, "700");
    ctx.fillStyle = ACCENT;
    ctx.textAlign = "center";
    ctx.fillText("S$", padding + logoSize / 2, topY);
  }

  ctx.textAlign = "left";
  setFont(ctx, brandSize, "600");
  ctx.fillStyle = TEXT;
  ctx.fillText(model.brand, padding + logoSize + 16, topY);

  // Date pill (same shape as the OG card).
  setFont(ctx, pillFont, "600");
  const dot = pillFont * 0.42;
  const gap = pillFont * 0.6;
  const padX = pillFont * 1.1;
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
  ctx.fillText(model.dateLabel, pillX + padX + dot * 2 + gap, topY);
  ctx.textAlign = "center";
}

interface StatCardMetrics {
  labelSize: number;
  valueMax: number;
  valueMin: number;
  unitSize: number;
  padding: number;
}

function drawStatCard(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  x: number,
  y: number,
  width: number,
  height: number,
  metrics: StatCardMetrics,
): void {
  const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
  gradient.addColorStop(0, "rgba(91, 91, 214, 0.20)");
  gradient.addColorStop(0.56, "rgba(19, 19, 22, 0.94)");
  gradient.addColorStop(1, SURFACE);

  ctx.fillStyle = gradient;
  roundedRect(ctx, x, y, width, height, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.lineWidth = 2;
  roundedRect(ctx, x, y, width, height, 24);
  ctx.stroke();

  ctx.textAlign = "left";
  setFont(ctx, metrics.labelSize, "600");
  ctx.fillStyle = MUTED;
  ctx.fillText(
    model.statLabel.toUpperCase(),
    x + metrics.padding,
    y + height * 0.16,
  );

  const valueSize = fitFontSize(
    ctx,
    model.statValue,
    width - metrics.padding * 2,
    metrics.valueMax,
    metrics.valueMin,
    "700",
  );
  setFont(ctx, valueSize, "700");
  ctx.fillStyle = GREEN;
  ctx.fillText(
    model.statValue,
    x + metrics.padding,
    y + height * 0.45,
  );

  setFont(ctx, metrics.unitSize, "400");
  ctx.fillStyle = TEXT;
  ctx.fillText(
    model.statUnit,
    x + metrics.padding,
    y + height * 0.70,
  );
  ctx.textAlign = "center";
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  width: number,
  padding: number,
  lineY: number,
  textY: number,
  maxSize: number,
): void {
  ctx.textAlign = "left";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding, lineY);
  ctx.lineTo(width - padding, lineY);
  ctx.stroke();

  const size = fitFontSize(
    ctx,
    SHARE_CARD_FOOTER,
    width - padding * 2,
    maxSize,
    12,
    "400",
  );
  setFont(ctx, size, "400");
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.fillText(SHARE_CARD_FOOTER, padding, textY);
  ctx.textAlign = "center";
}

/** 1200x630 layout, mirroring the generated OG cards. */
function drawLandscapeCard(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  width: number,
  height: number,
  logo: HTMLImageElement | null,
): void {
  const metrics = topBarMetrics(model.platform, width, height);
  const { padding } = metrics;
  const statWidth = 344;
  const gap = 46;
  const leftWidth = width - padding * 2 - statWidth - gap;

  drawTopBar(ctx, model, width, metrics, logo);

  ctx.textAlign = "left";

  // Eyebrow.
  setFont(ctx, 16, "600");
  ctx.fillStyle = "#9b9bf2";
  ctx.fillText(model.eyebrow.toUpperCase(), padding, 190);

  // Title.
  const titleSize = fitFontSize(
    ctx,
    model.title,
    leftWidth,
    76,
    40,
    "700",
  );
  setFont(ctx, titleSize, "700");
  ctx.fillStyle = TEXT;
  ctx.fillText(model.title, padding, 250);

  // Question/subtitle.
  setFont(ctx, 30, "400");
  ctx.fillStyle = MUTED;
  const subtitleLines = wrapLines(ctx, model.subtitle, leftWidth, 2);
  subtitleLines.forEach((line, index) => {
    ctx.fillText(line, padding, 330 + index * 36);
  });

  // Context/meta.
  setFont(ctx, 17, "400");
  ctx.fillStyle = "#a1a1a8";
  const metaLines = wrapLines(ctx, model.meta, leftWidth, 2);
  metaLines.forEach((line, index) => {
    ctx.fillText(line, padding, 420 + index * 25);
  });

  drawStatCard(
    ctx,
    model,
    width - padding - statWidth,
    170,
    statWidth,
    300,
    {
      labelSize: 16,
      valueMax: 84,
      valueMin: 54,
      unitSize: 20,
      padding: 30,
    },
  );

  drawFooter(ctx, width, padding, 560, 590, 16);
  ctx.textAlign = "center";
}

/** 1080x1920 adaptation for Instagram Stories. */
function drawStoryCard(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  width: number,
  height: number,
  logo: HTMLImageElement | null,
): void {
  const metrics = topBarMetrics(model.platform, width, height);
  const { padding } = metrics;
  const contentWidth = width - padding * 2;

  drawTopBar(ctx, model, width, metrics, logo);

  ctx.textAlign = "left";

  setFont(ctx, 30, "600");
  ctx.fillStyle = "#9b9bf2";
  ctx.fillText(model.eyebrow.toUpperCase(), padding, height * 0.15);

  const titleSize = fitFontSize(
    ctx,
    model.title,
    contentWidth,
    96,
    54,
    "700",
  );
  setFont(ctx, titleSize, "700");
  ctx.fillStyle = TEXT;
  ctx.fillText(model.title, padding, height * 0.19);

  setFont(ctx, 40, "400");
  ctx.fillStyle = MUTED;
  const subtitleLines = wrapLines(ctx, model.subtitle, contentWidth, 2);
  subtitleLines.forEach((line, index) => {
    ctx.fillText(line, padding, height * 0.285 + index * 48);
  });

  setFont(ctx, 26, "400");
  ctx.fillStyle = "#a1a1a8";
  const metaLines = wrapLines(ctx, model.meta, contentWidth, 2);
  metaLines.forEach((line, index) => {
    ctx.fillText(line, padding, height * 0.36 + index * 38);
  });

  drawStatCard(
    ctx,
    model,
    padding,
    height * 0.44,
    contentWidth,
    height * 0.28,
    {
      labelSize: 26,
      valueMax: 150,
      valueMin: 90,
      unitSize: 36,
      padding: 50,
    },
  );

  drawFooter(ctx, width, padding, height * 0.88, height * 0.92, 26);
  ctx.textAlign = "center";
}

function drawShareCard(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  width: number,
  height: number,
  logo: HTMLImageElement | null,
): void {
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

  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  if (model.platform === "instagram") {
    drawStoryCard(ctx, model, width, height, logo);
  } else {
    drawLandscapeCard(ctx, model, width, height, logo);
  }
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
