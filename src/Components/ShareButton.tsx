import { useState, useCallback, useEffect, useRef } from "react";
import { Button } from "@mui/material";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import CheckIcon from "@mui/icons-material/Check";
import { primaryColor, textColor, bgColor } from "@/consts/theme";
import type {Profile} from "@/types/profile";
import { profileToUrl } from "@/logic/profileUrl";
import { todayISO } from "@/logic/dates";
import type { ShareSummary } from "@/logic/shareSummary";
import { track } from "@/logic/analytics";

type ShareSummaryModule = typeof import("@/logic/shareSummary");

interface ShareButtonProps {
  profile: Profile;
  /**
   * The computed result to state in the share copy. Omit it when no account
   * can be computed; the message then falls back to the dated question.
   */
  summary?: ShareSummary;
  onCopied?: () => void;
  compact?: boolean;
  /** Where the share action lives, e.g. "calculator" or "optimize". */
  surface?: string;
}

const SHARE_DATE_FORMAT = new Intl.DateTimeFormat("en-SG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** `2026-12-08` -> `8 Dec 2026`; falls back to today's date. */
export function formatShareDate(isoDate?: string): string {
  const iso =
    isoDate !== undefined && ISO_DATE.test(isoDate)
      ? isoDate
      : todayISO();
  return SHARE_DATE_FORMAT.format(new Date(`${iso}T00:00:00`));
}

function isUsableSummary(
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
    return `Rates as of ${formatShareDate()}. What does your balance earn?`;
  }

  const asOf = formatShareDate(summary.asOfDate);

  const yearly = Math.round(summary.yearlyDollars).toLocaleString("en-SG");
  const eir = summary.eirPercent.toFixed(2);
  return `I'd earn S$${yearly}/yr (${eir}% EIR) on ${summary.accountName} — rates as of ${asOf}. What does your balance earn?`;
}

export const ShareButton = ({
  profile,
  summary,
  onCopied,
  compact = false,
  surface = "calculator",
}: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);
  const summaryModuleRef = useRef<ShareSummaryModule | null>(null);

  // Warm the on-demand path while the button is idle. The rate page normally
  // publishes a summary shortly after mount; this covers the gap before it
  // does (and pages where it never mounts), without pulling the bank registry
  // into the entry chunk.
  useEffect(() => {
    if (summary !== undefined || summaryModuleRef.current !== null) return;
    let active = true;
    void import("@/logic/shareSummary")
      .then((mod) => {
        if (active) summaryModuleRef.current = mod;
      })
      .catch(() => {
        // The click handler retries; a failed preload is not fatal.
      });
    return () => {
      active = false;
    };
  }, [summary]);

  const handleShare = useCallback(async () => {
    track("share_clicked", { surface });

    // Prefer the summary the rate page already computed. If it has not
    // published one yet, compute it for the profile the user is sharing now.
    // This keeps the first click correct instead of silently falling back.
    let resolved = summary;
    if (resolved === undefined) {
      const loaded = summaryModuleRef.current;
      if (loaded !== null) {
        resolved = loaded.shareSummaryForProfile(profile);
      } else {
        const mod = await import("@/logic/shareSummary").catch(() => null);
        if (mod !== null) {
          summaryModuleRef.current = mod;
          resolved = mod.shareSummaryForProfile(profile);
        }
      }
    }

    const text = buildShareText(resolved);
    const url = profileToUrl(profile);

    // Installed apps (and modern mobile browsers) have a native share sheet,
    // which is far more useful on a phone than copying a URL.
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "SG HYSA Calculator",
          text,
          url,
        });
        return;
      } catch (error) {
        // A cancelled share sheet is a decision, not a failure.
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    await navigator.clipboard.writeText(`${text}\n${url}`);
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 2000);
  }, [profile, summary, onCopied, surface]);

  return (
    <Button
      type="button"
      onClick={handleShare}
      startIcon={copied ? <CheckIcon /> : <ShareOutlinedIcon />}
      sx={{
        backgroundColor: copied ? "#2e7d32" : bgColor,
        color: textColor,
        padding: compact ? "6px 12px" : "10px 20px",
        fontSize: compact ? "0.8rem" : undefined,
        borderRadius: "8px",
        border: `1px solid ${copied ? "#2e7d32" : primaryColor}`,
        "&:hover": {
          backgroundColor: copied
            ? "#2e7d32"
            : "rgba(255,255,255,0.08)",
        },
      }}
    >
      {copied ? "Copied!" : "Share"}
    </Button>
  );
};
