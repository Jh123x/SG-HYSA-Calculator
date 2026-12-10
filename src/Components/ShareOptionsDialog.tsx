import { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import RedditIcon from "@mui/icons-material/Reddit";
import DownloadIcon from "@mui/icons-material/Download";
import { SITE_URL } from "@/seo/site";
import {
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";
import {
  buildShareText,
  formatShareDate,
  formatShareResult,
} from "@/logic/shareCopy";
import {
  createShareCardBlob,
  createShareCardDataUrl,
  downloadShareCard,
  type SharePlatform,
} from "@/logic/shareCard";
import type { ShareSummary } from "@/logic/shareSummary";

interface ShareOptionsDialogProps {
  open: boolean;
  summary: ShareSummary;
  onClose: () => void;
}

interface PlatformChoice {
  id: SharePlatform;
  label: string;
  description: string;
  icon: typeof InstagramIcon;
  fallbackUrl: (text: string) => string;
}

const PLATFORM_CHOICES: PlatformChoice[] = [
  {
    id: "instagram",
    label: "Instagram Stories",
    description: "9:16 story image",
    icon: InstagramIcon,
    fallbackUrl: () => "https://www.instagram.com/",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    description: "1200x630 OG-style card",
    icon: LinkedInIcon,
    fallbackUrl: (text) =>
      `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(`${text}\n${SITE_URL}`)}`,
  },
  {
    id: "reddit",
    label: "Reddit",
    description: "1200x630 OG-style card",
    icon: RedditIcon,
    fallbackUrl: (text) =>
      `https://www.reddit.com/submit?title=${encodeURIComponent(text)}`,
  },
];

function canShareFiles(file: File): boolean {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.share !== "function"
  ) {
    return false;
  }
  if (typeof navigator.canShare === "function") {
    return navigator.canShare({ files: [file] });
  }
  return true;
}

/**
 * Mobile-only result card options.
 *
 * The card itself is generated locally. Instagram, LinkedIn and Reddit do not
 * offer a web API that attaches an image to a post, so the primary action
 * opens the phone share sheet with the PNG and caption (the user picks the
 * destination). When file sharing is unavailable, the image is saved and a
 * direct link to that platform is shown for manual posting.
 */
export const ShareOptionsDialog = ({
  open,
  summary,
  onClose,
}: ShareOptionsDialogProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [blobs, setBlobs] = useState<
    Partial<Record<SharePlatform, Blob>>
  >({});
  const [preparing, setPreparing] = useState(true);
  const [status, setStatus] = useState<string | null>(null);
  const [fallbackChoice, setFallbackChoice] = useState<PlatformChoice | null>(
    null,
  );
  const [pending, setPending] = useState<SharePlatform | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const formatted = formatShareResult(summary);
  const asOf = formatShareDate(summary.asOfDate);
  const caption = buildShareText(summary);

  useEffect(() => {
    if (!open) return;
    let active = true;

    setPreparing(true);
    setStatus(null);
    setFallbackChoice(null);
    setBlobs({});
    setPreviewUrl(null);
    void createShareCardDataUrl(summary, "linkedin").then((url) => {
      if (active) setPreviewUrl(url);
    });

    void Promise.all(
      PLATFORM_CHOICES.map(async ({ id }) => {
        const blob = await createShareCardBlob(summary, id);
        return [id, blob] as const;
      }),
    ).then((entries) => {
      if (!active) return;
      const next: Partial<Record<SharePlatform, Blob>> = {};
      for (const [id, blob] of entries) {
        if (blob !== null) next[id] = blob;
      }
      setBlobs(next);
      setPreparing(false);
      if (Object.keys(next).length === 0) {
        setStatus("Could not prepare the image in this browser.");
      }
    });

    return () => {
      active = false;
    };
  }, [open, summary]);

  useEffect(() => {
    // Scroll only the dialog body: scrolling the status into view directly
    // can move the whole dialog and hide its title.
    if (status === null || contentRef.current === null) return;
    contentRef.current.scrollTop = contentRef.current.scrollHeight;
  }, [status]);

  const handleShare = useCallback(
    async (choice: PlatformChoice) => {
      const blob = blobs[choice.id];
      if (!blob) {
        setStatus("The image is not ready yet. Please try again.");
        return;
      }

      setPending(choice.id);
      const filename = `sg-hysa-${choice.id}.png`;
      const file = new File([blob], filename, { type: "image/png" });
      // Put the link in the caption too: some targets ignore the share `url`
      // when a file is attached, and Stories cannot carry a clickable URL.
      const text = `${caption}\n${SITE_URL}`;

      if (canShareFiles(file)) {
        try {
          // iOS treats a share with `title` (and sometimes text) as a text
          // share, which makes Instagram drop the image. Share the generated
          // card alone for Instagram; the card already carries the result,
          // date and site address. Other targets keep the caption so the
          // clickable URL is available.
          await navigator.share(
            choice.id === "instagram"
              ? { files: [file] }
              : { files: [file], text },
          );
          onClose();
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            setPending(null);
            return;
          }
          // Fall through to saving the image + direct platform link.
        }
      }

      downloadShareCard(blob, filename);
      setFallbackChoice(choice);
      setStatus(
        choice.id === "instagram"
          ? "Image saved. Add it to your story and use the link sticker for hysa.jh123x.com."
          : `Image saved. Open ${choice.label}, attach it to your post, and add hysa.jh123x.com if the link is not attached.`,
      );
      setPending(null);
    },
    [blobs, caption, onClose],
  );

  const handleDownload = useCallback(() => {
    const blob = blobs.instagram;
    if (!blob) {
      setStatus("The image is not ready yet. Please try again.");
      return;
    }
    downloadShareCard(blob, "sg-hysa-story.png");
    setFallbackChoice(null);
    setStatus("Image saved with hysa.jh123x.com on it.");
  }, [blobs]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            bgcolor: surfaceColor,
            color: textColor,
            backgroundImage: "none",
            border: `1px solid ${borderColor}`,
          },
        },
      }}
    >
      <DialogTitle sx={{ pb: 0.5 }}>Share your result</DialogTitle>
      <DialogContent ref={contentRef}>
        <Typography sx={{ color: mutedColor, fontSize: "0.8rem", mb: 1.5 }}>
          Your phone&apos;s share sheet opens next. Choose Instagram Stories,
          LinkedIn or Reddit there. The image has the rate date and{" "}
          {SITE_URL.replace(/^https?:\/\//, "")} on it.
        </Typography>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mb: 1.5,
          }}
        >
          {previewUrl ? (
            <Box
              component="img"
              src={previewUrl}
              alt={`Summary card: ${formatted.amount}, ${formatted.eir}% EIR on ${summary.accountName}, rates as of ${asOf}`}
              sx={{
                maxHeight: { xs: "30vh", sm: "46vh" },
                maxWidth: "100%",
                width: "auto",
                borderRadius: 2,
                border: `1px solid ${borderColor}`,
                display: "block",
              }}
            />
          ) : (
            <Box
              sx={{
                width: "100%",
                borderRadius: 2,
                border: `1px solid ${borderColor}`,
                bgcolor: "rgba(255,255,255,0.02)",
                p: 2,
                textAlign: "center",
              }}
            >
              <Typography sx={{ color: textColor, fontWeight: 700 }}>
                {formatted.amount}
              </Typography>
              <Typography sx={{ color: mutedColor, fontSize: "0.8rem" }}>
                {formatted.eir}% EIR on {summary.accountName}
              </Typography>
            </Box>
          )}
        </Box>

        <Typography
          sx={{
            color: textColor,
            fontWeight: 700,
            textAlign: "center",
            fontSize: "0.95rem",
          }}
        >
          {formatted.amount} · {formatted.eir}% EIR
        </Typography>
        <Typography
          sx={{
            color: mutedColor,
            textAlign: "center",
            fontSize: "0.78rem",
            mb: 1.5,
          }}
        >
          on {summary.accountName} · rates as of {asOf}
        </Typography>

        <Typography sx={{ color: mutedColor, fontSize: "0.7rem", mt: 1.25 }}>
          Instagram Stories cannot carry a clickable link. The site address
          is on the image. Add a link sticker for a tappable one.
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>
          {PLATFORM_CHOICES.map((choice) => {
            const Icon = choice.icon;
            const disabled =
              preparing || pending !== null || blobs[choice.id] === undefined;
            return (
              <Button
                key={choice.id}
                fullWidth
                variant="outlined"
                startIcon={<Icon />}
                disabled={disabled}
                onClick={() => void handleShare(choice)}
                sx={{
                  justifyContent: "flex-start",
                  textTransform: "none",
                  color: textColor,
                  borderColor: `${primaryColor}66`,
                  "&:hover": {
                    borderColor: primaryColor,
                    backgroundColor: "rgba(255,255,255,0.04)",
                  },
                  "&.Mui-disabled": {
                    color: mutedColor,
                    borderColor,
                  },
                }}
              >
                <Box sx={{ textAlign: "left" }}>
                  <Typography
                    component="span"
                    sx={{ display: "block", fontWeight: 600 }}
                  >
                    {choice.label}
                  </Typography>
                  <Typography
                    component="span"
                    sx={{ display: "block", fontSize: "0.68rem", opacity: 0.7 }}
                  >
                    {preparing ? "Preparing image…" : choice.description}
                  </Typography>
                </Box>
              </Button>
            );
          })}
        </Box>

        <Box sx={{ textAlign: "center", mt: 1 }}>
          <Button
            size="small"
            startIcon={<DownloadIcon />}
            disabled={preparing || blobs.instagram === undefined}
            onClick={handleDownload}
            sx={{ color: primaryColor, textTransform: "none" }}
          >
            Save story image
          </Button>
        </Box>

        {status !== null && (
          <Box
            role="status"
            sx={{
              mt: 1.5,
              p: 1.25,
              borderRadius: 1.5,
              border: `1px solid ${primaryColor}55`,
              bgcolor: "rgba(91,91,214,0.12)",
            }}
          >
            <Typography sx={{ color: textColor, fontSize: "0.78rem" }}>
              {status}
            </Typography>
            {fallbackChoice !== null && !preparing && (
              <Button
                component="a"
                href={fallbackChoice.fallbackUrl(caption)}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{
                  mt: 0.5,
                  px: 0,
                  color: primaryColor,
                  textTransform: "none",
                  fontSize: "0.78rem",
                }}
              >
                Open {fallbackChoice.label}
              </Button>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit" sx={{ textTransform: "none" }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
