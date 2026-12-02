import { useEffect, useMemo, useState, type RefObject } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Box, Chip, Paper, Typography } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ClosedCaptionIcon from "@mui/icons-material/ClosedCaption";
import RecordVoiceOverIcon from "@mui/icons-material/RecordVoiceOver";
import {
  WALKTHROUGH_FPS,
  buildChapters,
  formatTimestamp,
  totalFrames,
} from "./timeline";
import { WalkthroughVideo } from "./WalkthroughVideo";
import type { WalkthroughTimeline } from "./types";
import {
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "../consts/theme";

export interface WalkthroughPlayerCardProps {
  timeline: WalkthroughTimeline;
  playerRef: RefObject<PlayerRef | null>;
}

/**
 * Remotion-powered player plus the clickable chapter rail.
 *
 * The composition itself is data-driven (`WalkthroughVideo`), so this
 * component only needs the generated timeline.
 */
export const WalkthroughPlayerCard = ({
  timeline,
  playerRef,
}: WalkthroughPlayerCardProps) => {
  const chapters = useMemo(() => buildChapters(timeline), [timeline]);
  const frames = totalFrames(timeline);
  const [activeIndex, setActiveIndex] = useState(0);
  const { width: compositionWidth, height: compositionHeight } =
    timeline.viewport;
  const isPortrait = compositionHeight > compositionWidth;

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onFrame = (event: { detail: { frame: number } }) => {
      const frame = event.detail.frame;
      const index = chapters.findIndex(
        (chapter) => frame >= chapter.from && frame < chapter.from + chapter.frames,
      );
      if (index >= 0) setActiveIndex(index);
    };

    player.addEventListener("frameupdate", onFrame);
    return () => player.removeEventListener("frameupdate", onFrame);
  }, [chapters, playerRef]);

  const seek = (index: number) => {
    const chapter = chapters[index];
    if (!chapter) return;
    setActiveIndex(index);
    playerRef.current?.seekTo(chapter.from);
    playerRef.current?.play();
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 320px" },
        gap: 2,
        alignItems: "start",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1, sm: 1.5 },
          backgroundColor: surfaceColor,
          border: `1px solid ${borderColor}`,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            flexWrap: "wrap",
            px: 0.5,
            pb: 1.25,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <PlayArrowIcon sx={{ color: primaryColor, fontSize: 20 }} />
            <Typography sx={{ color: textColor, fontWeight: 700, fontSize: "0.9rem" }}>
              Product tour
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Chip
              icon={<ClosedCaptionIcon sx={{ fontSize: "14px !important" }} />}
              label="Captions on"
              size="small"
              variant="outlined"
              sx={{ color: mutedColor, borderColor, fontSize: "0.66rem", height: 22 }}
            />
            <Chip
              icon={<RecordVoiceOverIcon sx={{ fontSize: "14px !important" }} />}
              label="Singlish"
              size="small"
              variant="outlined"
              sx={{ color: mutedColor, borderColor, fontSize: "0.66rem", height: 22 }}
            />
            {timeline.device === "mobile" && (
              <Chip
                label="Mobile"
                size="small"
                variant="outlined"
                sx={{
                  color: primaryColor,
                  borderColor: `${primaryColor}66`,
                  fontSize: "0.66rem",
                  height: 22,
                }}
              />
            )}
            <Chip
              label={formatTimestamp(timeline.totalDurationMs)}
              size="small"
              sx={{
                color: textColor,
                backgroundColor: `${primaryColor}22`,
                fontSize: "0.66rem",
                height: 22,
                fontVariantNumeric: "tabular-nums",
              }}
            />
          </Box>
        </Box>

        <Box
          sx={{
            position: "relative",
            width: isPortrait ? "auto" : "100%",
            height: isPortrait
              ? { xs: "min(68vh, 560px)", sm: "min(72vh, 680px)" }
              : undefined,
            maxWidth: "100%",
            mx: "auto",
            aspectRatio: `${compositionWidth} / ${compositionHeight}`,
            backgroundColor: "#000",
            borderRadius: isPortrait ? 3 : 1.5,
            overflow: "hidden",
            border: `1px solid ${borderColor}`,
          }}
        >
          <Player
            ref={playerRef}
            component={WalkthroughVideo}
            inputProps={{ timeline }}
            durationInFrames={frames}
            compositionWidth={compositionWidth}
            compositionHeight={compositionHeight}
            fps={WALKTHROUGH_FPS}
            controls
            clickToPlay
            doubleClickToFullscreen
            spaceKeyToPlayOrPause
            acknowledgeRemotionLicense
            numberOfSharedAudioTags={16}
            style={{ width: "100%", height: "100%" }}
          />
        </Box>

        <Box sx={{ px: 0.5, pt: 1 }}>
          <Typography sx={{ color: mutedColor, fontSize: "0.72rem" }}>
            Recorded on {timeline.capturedAt} at {compositionWidth}×
            {compositionHeight} with a demo profile. Your own numbers may
            differ.
          </Typography>
        </Box>
      </Paper>

      <Paper
        elevation={0}
        component="nav"
        aria-label="Walkthrough chapters"
        sx={{
          p: 1.5,
          backgroundColor: surfaceColor,
          border: `1px solid ${borderColor}`,
          maxHeight: { lg: 620 },
          overflow: "auto",
        }}
      >
        <Typography sx={{ color: mutedColor, fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", px: 0.75, mb: 1 }}>
          Chapters
        </Typography>
        <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
          {chapters.map((chapter, index) => {
            const active = index === activeIndex;
            return (
              <Box component="li" key={chapter.step.id}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => seek(index)}
                  aria-current={active ? "step" : undefined}
                  sx={{
                    width: "100%",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1,
                    textAlign: "left",
                    border: "none",
                    borderRadius: 1.25,
                    cursor: "pointer",
                    p: 0.9,
                    mb: 0.35,
                    color: textColor,
                    backgroundColor: active ? `${primaryColor}22` : "transparent",
                    "&:hover": { backgroundColor: `${primaryColor}14` },
                    transition: "background-color 0.15s ease",
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      color: active ? primaryColor : mutedColor,
                      fontWeight: 700,
                      fontSize: "0.7rem",
                      fontVariantNumeric: "tabular-nums",
                      mt: "2px",
                      minWidth: 30,
                    }}
                  >
                    {formatTimestamp(chapter.startMs)}
                  </Box>
                  <Box component="span" sx={{ minWidth: 0 }}>
                    <Box
                      component="span"
                      sx={{
                        display: "block",
                        fontSize: "0.78rem",
                        fontWeight: active ? 650 : 500,
                        lineHeight: 1.35,
                        color: active ? textColor : `${textColor}dd`,
                      }}
                    >
                      {chapter.step.caption}
                    </Box>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Paper>
    </Box>
  );
};

export default WalkthroughPlayerCard;
