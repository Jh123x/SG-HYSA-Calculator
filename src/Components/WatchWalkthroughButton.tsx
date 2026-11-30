import { Button } from "@mui/material";
import PlayCircleOutlineOutlinedIcon from "@mui/icons-material/PlayCircleOutlineOutlined";
import { Link } from "react-router";
import { bgColor, primaryColor, textColor } from "../consts/theme";
import { getWalkthroughFlow } from "../walkthrough/flows";

interface WatchWalkthroughButtonProps {
  flowId: string;
  /** Icon + short label for narrow layouts. */
  compact?: boolean;
}

/**
 * Contextual escape hatch for anyone stuck on a page that has a demo.
 * Mirrors the Share / header outline treatment.
 */
export const WatchWalkthroughButton = ({
  flowId,
  compact = false,
}: WatchWalkthroughButtonProps) => {
  const flow = getWalkthroughFlow(flowId);

  return (
    <Button
      component={Link}
      to={`/walkthrough?flow=${flow.id}`}
      size="small"
      startIcon={<PlayCircleOutlineOutlinedIcon />}
      aria-label={`Watch the ${flow.shortTitle} walkthrough`}
      sx={{
        flexShrink: 0,
        minWidth: 0,
        px: compact ? 0.8 : 1.2,
        py: 0.4,
        backgroundColor: bgColor,
        color: textColor,
        border: `1px solid ${primaryColor}`,
        borderRadius: "8px",
        textTransform: "none",
        fontWeight: 500,
        fontSize: compact ? "0.7rem" : "0.75rem",
        whiteSpace: "nowrap",
        "&:hover": { backgroundColor: "rgba(255,255,255,0.08)" },
        "& .MuiButton-startIcon": { mr: 0.5 },
        "& .MuiSvgIcon-root": { fontSize: "1.05rem" },
      }}
    >
      {compact ? "Watch" : "Stuck? Watch walkthrough"}
    </Button>
  );
};
