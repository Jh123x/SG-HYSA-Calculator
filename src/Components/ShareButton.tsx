import {
  lazy,
  Suspense,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { Button } from "@mui/material";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import CheckIcon from "@mui/icons-material/Check";
import { primaryColor, textColor, bgColor } from "@/consts/theme";
import type {Profile} from "@/types/profile";
import { profileToUrl } from "@/logic/profileUrl";
import {
  buildShareText,
  formatShareDate,
} from "@/logic/shareCopy";
import type { ShareSummary } from "@/logic/shareSummary";
import { track } from "@/logic/analytics";
import { useMobile } from "@/hooks/useMobile";

// The image dialog and the canvas code are only needed after a phone user
// taps Share; keeping them out of the entry chunk matters more than the tiny
// load on first open.
const ShareOptionsDialog = lazy(() =>
  import("./ShareOptionsDialog").then((mod) => ({
    default: mod.ShareOptionsDialog,
  })),
);

export { buildShareText, formatShareDate };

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

export const ShareButton = ({
  profile,
  summary,
  onCopied,
  compact = false,
  surface = "calculator",
}: ShareButtonProps) => {
  const { isMobile } = useMobile();
  const [copied, setCopied] = useState(false);
  const [optionsSummary, setOptionsSummary] = useState<
    ShareSummary | undefined
  >(undefined);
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

    // On phones, offer a summary card for social posts. With no computed
    // result there is nothing to put on the card, so keep the text-only share.
    if (isMobile && resolved !== undefined) {
      setOptionsSummary(resolved);
      return;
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
  }, [isMobile, profile, summary, onCopied, surface]);

  return (
    <>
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

      {optionsSummary !== undefined && (
        <Suspense fallback={null}>
          <ShareOptionsDialog
            open
            summary={optionsSummary}
            onClose={() => setOptionsSummary(undefined)}
          />
        </Suspense>
      )}
    </>
  );
};
