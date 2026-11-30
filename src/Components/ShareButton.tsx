import { useState, useCallback } from "react";
import { Button } from "@mui/material";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import CheckIcon from "@mui/icons-material/Check";
import { primaryColor, textColor, bgColor } from "../consts/theme";
import type {Profile} from "../types/profile";
import { profileToUrl } from "../logic/profileUrl";

interface ShareButtonProps {
  profile: Profile;
  onCopied?: () => void;
  compact?: boolean;
}

export const ShareButton = ({
  profile,
  onCopied,
  compact = false,
}: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleShare = useCallback(async () => {
    const url = profileToUrl(profile);
    await navigator.clipboard.writeText(url);
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 2000);
  }, [profile, onCopied]);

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
