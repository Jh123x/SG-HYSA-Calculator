import { Suspense, lazy, useCallback, useEffect, useRef } from "react";
import type { PlayerRef } from "@remotion/player";
import { Link, useSearchParams } from "react-router";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutlineOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import MovieOutlinedIcon from "@mui/icons-material/MovieOutlined";
import SmartphoneIcon from "@mui/icons-material/Smartphone";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import {
  WALKTHROUGH_FLOWS,
  getWalkthroughFlow,
  getWalkthroughSteps,
} from "../walkthrough/flows";
import {
  WALKTHROUGH_DEVICES,
  getWalkthroughDevice,
} from "../walkthrough/devices";
import {
  buildChapters,
  formatRuntime,
  formatTimestamp,
  getTimeline,
  timelineKey,
} from "../walkthrough/timeline";
import {
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
  TOGGLE_SX,
} from "../consts/theme";
import { useMobile } from "../hooks/useMobile";
import { scrollToElement } from "../Components/scrollToElement";
import type { WalkthroughTimeline } from "../walkthrough/types";

const WalkthroughPlayerCard = lazy(
  () => import("../walkthrough/WalkthroughPlayerCard"),
);

const FLOW_TIMELINES: Record<string, WalkthroughTimeline | null> =
  Object.fromEntries(
    WALKTHROUGH_FLOWS.flatMap((entry) =>
      WALKTHROUGH_DEVICES.map((device) => [
        timelineKey(entry.id, device.id),
        getTimeline(entry.id, device.id),
      ]),
    ),
  );

const TOTAL_RUNTIME_MS = Object.values(FLOW_TIMELINES).reduce(
  (sum, entry) => sum + (entry?.totalDurationMs ?? 0),
  0,
);

const TITLE = "Walkthrough — See the HYSA Calculator in Action";
const DESCRIPTION =
  "Short, narrated walkthroughs of the SG HYSA Calculator: compare EIR and yearly interest, track historical rates, and optimize your savings accounts step by step.";

const HOW_TO_USE = [
  {
    title: "Pick a tour",
    body: `Choose ${WALKTHROUGH_FLOWS.map((flow) => flow.shortTitle).join(", ")}. Each tour is around a minute and starts on the matching page.`,
  },
  {
    title: "Switch viewport",
    body: "Toggle between the desktop and phone recordings. Both replay the same encoded flow against the live app, so the mobile tour doubles as an end-to-end test of the phone layout.",
  },
  {
    title: "Press play",
    body: "Captions are always on and each chapter is narrated. Use the player controls for pause, seek, volume and fullscreen.",
  },
  {
    title: "Jump to a chapter",
    body: "Click any chapter in the rail (or a step in the written guide) to jump straight to that moment.",
  },
  {
    title: "Try it with your numbers",
    body: "Open the live page from the end of each guide. The demo profile is only there to keep the recording stable — your own inputs drive the real results.",
  },
];

/** Scroll the player into view without ever scrolling the locked document. */
const scrollPlayerIntoView = () => {
  const player = document.getElementById("walkthrough-player");
  if (player) scrollToElement(player);
};

export const WalkthroughPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedFlow = searchParams.get("flow");
  const requestedDevice = searchParams.get("device");
  const flow = getWalkthroughFlow(requestedFlow);
  const playerRef = useRef<PlayerRef | null>(null);
  const { isMobile } = useMobile();

  const fallbackDevice = isMobile ? "mobile" : "desktop";
  const device =
    requestedDevice === "mobile" || requestedDevice === "desktop"
      ? requestedDevice
      : fallbackDevice;
  const deviceConfig = getWalkthroughDevice(device);
  const timeline = FLOW_TIMELINES[timelineKey(flow.id, device)] ?? null;
  const steps = getWalkthroughSteps(flow, device);

  // Keep the URL in sync so a tour and viewport can be linked directly.
  useEffect(() => {
    if (requestedFlow === flow.id && requestedDevice === device) return;
    const next = new URLSearchParams(searchParams);
    next.set("flow", flow.id);
    next.set("device", device);
    setSearchParams(next, { replace: true });
  }, [
    device,
    flow.id,
    requestedDevice,
    requestedFlow,
    searchParams,
    setSearchParams,
  ]);

  const selectFlow = useCallback(
    (id: string) => {
      const next = new URLSearchParams(searchParams);
      next.set("flow", id);
      next.set("device", device);
      setSearchParams(next, { replace: true });
      window.setTimeout(scrollPlayerIntoView, 0);
    },
    [device, searchParams, setSearchParams],
  );

  const selectDevice = useCallback(
    (nextDevice: string) => {
      if (nextDevice !== "desktop" && nextDevice !== "mobile") return;
      const next = new URLSearchParams(searchParams);
      next.set("flow", flow.id);
      next.set("device", nextDevice);
      setSearchParams(next, { replace: true });
      window.setTimeout(scrollPlayerIntoView, 0);
    },
    [flow.id, searchParams, setSearchParams],
  );

  const seekStep = useCallback(
    (index: number) => {
      if (!timeline) return;
      const chapter = buildChapters(timeline)[index];
      if (!chapter) return;
      playerRef.current?.seekTo(chapter.from);
      playerRef.current?.play();
    },
    [timeline],
  );

  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content="https://hysa.jh123x.com/walkthrough" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://hysa.jh123x.com/hysa_logo.webp" />
        <link rel="canonical" href="https://hysa.jh123x.com/walkthrough" />
      </Helmet>

      <Box
        component="article"
        sx={{
          maxWidth: 1220,
          mx: "auto",
          px: { xs: 1.5, sm: 2.5 },
          py: { xs: 2.5, sm: 4 },
          color: textColor,
        }}
      >
        {/* Hero */}
        <Box sx={{ mb: { xs: 3, sm: 4 } }}>
          <Chip
            icon={<MovieOutlinedIcon sx={{ fontSize: "15px !important" }} />}
            label="Walkthrough"
            size="small"
            sx={{
              color: primaryColor,
              backgroundColor: `${primaryColor}18`,
              border: `1px solid ${primaryColor}44`,
              fontWeight: 700,
              mb: 1.5,
            }}
          />
          <Typography
            component="h1"
            variant="h3"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.65rem", sm: "2.3rem" },
              letterSpacing: "-0.02em",
              mb: 1,
            }}
          >
            See the calculator in action
          </Typography>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: { xs: "0.9rem", sm: "1rem" },
              lineHeight: 1.65,
              maxWidth: 820,
            }}
          >
            {WALKTHROUGH_FLOWS.length} short, Singlish-narrated tours of the
            flows that matter most: finding the best EIR for your balance,
            reading how rates changed over time, and using Optimize to find
            one-step improvements. Every tour is generated from the same
            encoded script that this page documents.
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
            <Chip label={`${WALKTHROUGH_FLOWS.length} tours`} size="small" variant="outlined" sx={{ color: textColor, borderColor: `${textColor}25` }} />
            <Chip label="Captions on" size="small" variant="outlined" sx={{ color: textColor, borderColor: `${textColor}25` }} />
            <Chip label="Singlish narration" size="small" variant="outlined" sx={{ color: textColor, borderColor: `${textColor}25` }} />
            <Chip label="Desktop + mobile" size="small" variant="outlined" sx={{ color: textColor, borderColor: `${textColor}25` }} />
            {TOTAL_RUNTIME_MS > 0 && (
              <Chip label={`${formatRuntime(TOTAL_RUNTIME_MS)} total`} size="small" variant="outlined" sx={{ color: textColor, borderColor: `${textColor}25` }} />
            )}
          </Box>
        </Box>

        {/* Flow picker */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
            gap: 1.5,
            mb: 2.5,
          }}
        >
          {WALKTHROUGH_FLOWS.map((entry) => {
            const entryTimeline =
              FLOW_TIMELINES[timelineKey(entry.id, device)];
            const selected = entry.id === flow.id;
            return (
              <Box
                component="button"
                type="button"
                key={entry.id}
                aria-pressed={selected}
                onClick={() => selectFlow(entry.id)}
                sx={{
                  appearance: "none",
                  textAlign: "left",
                  cursor: "pointer",
                  p: 1.75,
                  borderRadius: 2,
                  color: textColor,
                  backgroundColor: selected ? `${primaryColor}16` : surfaceColor,
                  border: `1px solid ${selected ? primaryColor : borderColor}`,
                  boxShadow: selected ? `0 0 0 1px ${primaryColor}55` : "none",
                  transition: "border-color 0.15s ease, background-color 0.15s ease",
                  "&:hover": { borderColor: `${primaryColor}88` },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 0.5 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: "0.92rem" }}>
                    {entry.shortTitle}
                  </Typography>
                  {entryTimeline && (
                    <Typography sx={{ color: mutedColor, fontSize: "0.68rem", fontVariantNumeric: "tabular-nums" }}>
                      {formatRuntime(entryTimeline.totalDurationMs)}
                    </Typography>
                  )}
                </Box>
                <Typography sx={{ color: mutedColor, fontSize: "0.76rem", lineHeight: 1.45 }}>
                  {entry.tagline}
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* Player + chapters */}
        <Box id="walkthrough-player" sx={{ scrollMarginTop: 16, mb: 3 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              flexWrap: "wrap",
              mb: 1.5,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{ color: textColor, fontWeight: 700, fontSize: "0.82rem" }}
              >
                Recording viewport
              </Typography>
              <Typography sx={{ color: mutedColor, fontSize: "0.74rem" }}>
                {deviceConfig.description}
              </Typography>
            </Box>
            <ToggleButtonGroup
              value={device}
              exclusive
              size="small"
              onChange={(_event, next) => next && selectDevice(next)}
              aria-label="Walkthrough recording viewport"
            >
              {WALKTHROUGH_DEVICES.map((entry) => (
                <ToggleButton
                  key={entry.id}
                  value={entry.id}
                  data-walkthrough={`walkthrough-device-${entry.id}`}
                  sx={{
                    ...TOGGLE_SX,
                    px: 1.5,
                    display: "flex",
                    gap: 0.75,
                  }}
                >
                  {entry.id === "mobile" ? (
                    <SmartphoneIcon sx={{ fontSize: 17 }} />
                  ) : (
                    <DesktopWindowsIcon sx={{ fontSize: 17 }} />
                  )}
                  {entry.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>
          {timeline ? (
            <Suspense
              fallback={
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1.5,
                    backgroundColor: surfaceColor,
                    border: `1px solid ${borderColor}`,
                    minHeight: 300,
                  }}
                >
                  <CircularProgress size={22} sx={{ color: primaryColor }} />
                  <Typography sx={{ color: mutedColor, fontSize: "0.85rem" }}>
                    Loading the player…
                  </Typography>
                </Paper>
              }
            >
              <WalkthroughPlayerCard
                key={`${flow.id}-${device}`}
                timeline={timeline}
                playerRef={playerRef}
              />
            </Suspense>
          ) : (
            <Alert severity="info">
              This {device} tour has not been captured yet. Run{" "}
              <code>
                npm run walkthrough:capture -- --only={flow.id} --device=
                {device}
              </code>{" "}
              and then <code>npm run walkthrough:docs</code>.
            </Alert>
          )}
        </Box>

        {/* Written guide */}
        <Paper
          component="section"
          elevation={0}
          aria-labelledby="flow-guide-heading"
          sx={{
            p: { xs: 2, sm: 3 },
            backgroundColor: surfaceColor,
            border: `1px solid ${borderColor}`,
            mb: 3,
          }}
        >
          <Typography
            id="flow-guide-heading"
            component="h2"
            variant="h5"
            sx={{ fontWeight: 750, fontSize: { xs: "1.1rem", sm: "1.3rem" }, mb: 0.5 }}
          >
            {flow.title}
          </Typography>
          <Typography sx={{ color: mutedColor, fontSize: "0.85rem", lineHeight: 1.6, mb: 2 }}>
            {flow.summary}
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) minmax(0, 1.15fr)" },
              gap: { xs: 2, md: 3 },
            }}
          >
            <Box>
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: "0.85rem", mb: 1, display: "flex", alignItems: "center", gap: 0.75 }}>
                <CheckCircleOutlineIcon sx={{ fontSize: 17, color: primaryColor }} />
                What you&apos;ll learn
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
                {flow.learn.map((item) => (
                  <Box component="li" key={item} sx={{ color: `${textColor}dd`, fontSize: "0.82rem", lineHeight: 1.6, mb: 0.6 }}>
                    {item}
                  </Box>
                ))}
              </Box>

              <Typography component="h3" sx={{ fontWeight: 700, fontSize: "0.85rem", mt: 2.5, mb: 1, display: "flex", alignItems: "center", gap: 0.75 }}>
                <LightbulbOutlinedIcon sx={{ fontSize: 17, color: "#f5a623" }} />
                Good to know
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
                {flow.tips.map((tip) => (
                  <Box component="li" key={tip} sx={{ color: mutedColor, fontSize: "0.8rem", lineHeight: 1.6, mb: 0.6 }}>
                    {tip}
                  </Box>
                ))}
              </Box>
            </Box>

            <Box>
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: "0.85rem", mb: 1 }}>
                Step by step
              </Typography>
              <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
                {steps.map((step, index) => {
                  const chapter = timeline ? buildChapters(timeline)[index] : null;
                  return (
                    <Box
                      component="li"
                      key={step.id}
                      sx={{
                        display: "flex",
                        gap: 1.25,
                        alignItems: "flex-start",
                        py: 0.9,
                        borderBottom:
                          index < steps.length - 1
                            ? `1px solid ${borderColor}`
                            : "none",
                      }}
                    >
                      <Box
                        sx={{
                          minWidth: 24,
                          height: 24,
                          borderRadius: "50%",
                          display: "grid",
                          placeItems: "center",
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          color: primaryColor,
                          backgroundColor: `${primaryColor}18`,
                          mt: "1px",
                        }}
                      >
                        {index + 1}
                      </Box>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography sx={{ fontSize: "0.8rem", lineHeight: 1.5, color: `${textColor}dd` }}>
                          {step.caption}
                        </Typography>
                      </Box>
                      {chapter && (
                        <Button
                          size="small"
                          onClick={() => seekStep(index)}
                          aria-label={`Play chapter ${index + 1}`}
                          sx={{
                            color: primaryColor,
                            fontSize: "0.68rem",
                            minWidth: 0,
                            px: 0.75,
                            py: 0.25,
                            fontVariantNumeric: "tabular-nums",
                            textTransform: "none",
                            flexShrink: 0,
                          }}
                        >
                          {formatTimestamp(chapter.startMs)}
                        </Button>
                      )}
                    </Box>
                  );
                })}
              </Box>

              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
                <Button
                  component={Link}
                  to={flow.route}
                  size="small"
                  variant="contained"
                  endIcon={<OpenInNewIcon />}
                  sx={{ backgroundColor: primaryColor, textTransform: "none", fontWeight: 600, "&:hover": { backgroundColor: primaryColor, opacity: 0.9 } }}
                >
                  Open this page
                </Button>
                {timeline && (
                  <Button
                    size="small"
                    onClick={() => {
                      if (timeline) seekStep(0);
                    }}
                    startIcon={<PlayCircleOutlineIcon />}
                    sx={{ color: textColor, textTransform: "none" }}
                  >
                    Replay from the start
                  </Button>
                )}
              </Box>
            </Box>
          </Box>

          <Divider sx={{ borderColor, my: 2.5 }} />

          <Box component="details">
            <Box
              component="summary"
              sx={{
                cursor: "pointer",
                color: primaryColor,
                fontSize: "0.82rem",
                fontWeight: 600,
                "&::marker": { color: primaryColor },
              }}
            >
              Read the full transcript
            </Box>
            <Box component="ol" sx={{ mt: 1.5, pl: 2.5, color: mutedColor }}>
              {steps.map((step) => (
                <Box component="li" key={step.id} sx={{ mb: 1, fontSize: "0.8rem", lineHeight: 1.6 }}>
                  <Box component="span" sx={{ color: textColor, fontWeight: 600 }}>
                    {step.caption}
                  </Box>{" "}
                  {step.narration ?? step.caption}
                </Box>
              ))}
            </Box>
          </Box>
        </Paper>

        {/* How to use */}
        <Box component="section" aria-labelledby="how-to-use-heading" sx={{ mb: 3 }}>
          <Typography
            id="how-to-use-heading"
            component="h2"
            variant="h5"
            sx={{ fontWeight: 750, fontSize: { xs: "1.1rem", sm: "1.3rem" }, mb: 0.5 }}
          >
            How to use this page
          </Typography>
          <Typography sx={{ color: mutedColor, fontSize: "0.85rem", mb: 2 }}>
            Everything plays in your browser — there is nothing to install and
            nothing is uploaded.
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
              gap: 1.5,
            }}
          >
            {HOW_TO_USE.map((item, index) => (
              <Paper
                key={item.title}
                elevation={0}
                sx={{ p: 1.75, backgroundColor: surfaceColor, border: `1px solid ${borderColor}` }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                  <Box
                    sx={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      color: primaryColor,
                      backgroundColor: `${primaryColor}18`,
                    }}
                  >
                    {index + 1}
                  </Box>
                  <Typography sx={{ fontWeight: 700, fontSize: "0.82rem" }}>{item.title}</Typography>
                </Box>
                <Typography sx={{ color: mutedColor, fontSize: "0.78rem", lineHeight: 1.6 }}>
                  {item.body}
                </Typography>
              </Paper>
            ))}
          </Box>
          <Typography sx={{ color: mutedColor, fontSize: "0.75rem", lineHeight: 1.6, mt: 1.5 }}>
            <strong style={{ color: textColor }}>Accessibility:</strong> captions
            are baked into every frame, the chapter rail and transcript expose
            the narration as text, and the player supports keyboard playback
            (space to play or pause) and fullscreen.
          </Typography>
        </Box>

        {/* Notes for maintainers */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            backgroundColor: `${primaryColor}0d`,
            border: `1px solid ${primaryColor}33`,
          }}
        >
          <Typography component="h2" variant="h6" sx={{ fontWeight: 700, fontSize: "0.95rem", mb: 0.5 }}>
            How these demos stay in sync
          </Typography>
          <Typography sx={{ color: mutedColor, fontSize: "0.78rem", lineHeight: 1.65 }}>
            The tours, this written guide and the standalone walkthrough docs
            are generated from one encoded script in{" "}
            <Box component="code" sx={{ color: textColor }}>
              src/walkthrough/flows.ts
            </Box>
            . Playwright replays the actions and captures a screenshot per step on
            both a desktop and a phone viewport, local TTS narrates each caption,
            and Remotion composes the result in the browser. CI runs{" "}
            <Box component="code" sx={{ color: textColor }}>
              npm run docs:check
            </Box>{" "}
            to fail when a flow changes without regenerating the docs, timeline
            or screenshots. See{" "}
            <Box
              component="a"
              href="https://github.com/Jh123x/SG-HYSA-Calculator/blob/main/docs/WALKTHROUGH.md"
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: primaryColor, fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
            >
              docs/WALKTHROUGH.md
            </Box>{" "}
            for the capture commands.
          </Typography>
          {isMobile && (
            <Typography sx={{ color: mutedColor, fontSize: "0.72rem", mt: 1 }}>
              Tip: rotate your device for a larger player when watching the
              tours.
            </Typography>
          )}
        </Paper>
      </Box>
    </>
  );
};

export default WalkthroughPage;
