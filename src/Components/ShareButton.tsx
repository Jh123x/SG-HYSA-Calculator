import { useState, useCallback } from "react";
import { Button } from "@mui/material";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import CheckIcon from "@mui/icons-material/Check";
import { primaryColor, textColor, bgColor } from "@/consts/theme";
import type {Profile} from "@/types/profile";
import { profileToUrl } from "@/logic/profileUrl";
import { track } from "@/logic/analytics";

interface ShareButtonProps {
  profile: Profile;
  onCopied?: () => void;
  compact?: boolean;
  /** Where the share action lives, e.g. "calculator" or "optimize". */
  surface?: string;
}

export const ShareButton = ({
  profile,
  onCopied,
  compact = false,
  surface = "calculator",
}: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleShare = useCallback(async () => {
    track("share_clicked", { surface });
    const url = profileToUrl(profile);

    // Installed apps (and modern mobile browsers) have a native share sheet,
    // which is far more useful on a phone than copying a URL.
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "SG HYSA Calculator",
          text: "My savings profile on the SG HYSA Calculator",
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

    await navigator.clipboard.writeText(url);
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 2000);
  }, [profile, onCopied, surface]);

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
