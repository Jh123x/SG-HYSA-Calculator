/**
 * Share copy shared by the button, the image card and the mobile options.
 *
 * Pure text only: no DOM, React or bank-registry imports. The caller supplies
 * a computed `ShareSummary` (or omits it when no account can be computed).
 */

import { todayISO } from "./dates";
import type { ShareSummary } from "./shareSummary";

const SHARE_DATE_FORMAT = new Intl.DateTimeFormat("en-SG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The closing question used everywhere, so it can never drift. */
export const SHARE_QUESTION = "What does your balance earn?";

/** `2026-12-08` -> `8 Dec 2026`; falls back to today's date. */
export function formatShareDate(isoDate?: string): string {
  const iso =
    isoDate !== undefined && ISO_DATE.test(isoDate)
      ? isoDate
      : todayISO();
  return SHARE_DATE_FORMAT.format(new Date(`${iso}T00:00:00`));
}

/** True when the summary has a real account and a positive result. */
export function isUsableSummary(
  summary: ShareSummary | undefined,
): summary is ShareSummary {
  return Boolean(
    summary &&
      summary.accountName.trim().length > 0 &&
      Number.isFinite(summary.yearlyDollars) &&
      summary.yearlyDollars > 0 &&
      Number.isFinite(summary.eirPercent) &&
      summary.eirPercent > 0,
  );
}

/** `2750.4` -> `2,750`; shared by the message and the image. */
export function formatShareYearly(yearlyDollars: number): string {
  return Math.round(yearlyDollars).toLocaleString("en-SG");
}

/** Rounded yearly amount and two-decimal EIR, e.g. `S$2,750/yr` + `2.75`. */
export function formatShareResult(summary: ShareSummary): {
  amount: string;
  eir: string;
} {
  return {
    amount: `S$${formatShareYearly(summary.yearlyDollars)}/yr`,
    eir: summary.eirPercent.toFixed(2),
  };
}

/**
 * Share copy for a computed result.
 *
 * A question, never a recommendation: it states what the sender's own balance
 * would earn and asks what the recipient's earns. The rate date is always
 * present so the figure cannot be read as a standing promise.
 */
export function buildShareText(summary?: ShareSummary): string {
  if (!isUsableSummary(summary)) {
    // Without an account to point at, date the message with today so the
    // question is never shared without a date.
    return `Rates as of ${formatShareDate()}. ${SHARE_QUESTION}`;
  }

  const { amount, eir } = formatShareResult(summary);
  return `I'd earn ${amount} (${eir}% EIR) on ${summary.accountName} — rates as of ${formatShareDate(summary.asOfDate)}. ${SHARE_QUESTION}`;
}
