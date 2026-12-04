import { useEffect, useMemo } from "react";
import { Chip, Typography, Box, Link as MuiLink, Button, Paper } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayCircleOutlineOutlinedIcon from "@mui/icons-material/PlayCircleOutlineOutlined";
import { Link as RouterLink } from "react-router";
import { FULL_FAQ, FAQ_LAST_VERIFIED } from "@/data/faq";
import { useMobile } from "@/hooks/useMobile";
import { bgColor, borderColor, mutedColor, surfaceColor, textColor, primaryColor } from "@/consts/theme";
import { FaqToc, questionId } from "@/Components/FaqToc";
import { scrollToElement } from "@/Components/scrollToElement";
import { PageMeta, PageShell } from "@/Components/PageShell";
import { WALKTHROUGH_FLOWS } from "@/walkthrough/flows";
import type { FaqEntry } from "@/data/faq";
import { useSeo } from "@/seo/useSeo";
import {
  FAQ_TITLE,
  FAQ_DESCRIPTION,
  buildFaqStructuredData,
} from "@/seo/site";

const WALKTHROUGH_BY_ID = new Map(
  WALKTHROUGH_FLOWS.map((flow) => [flow.id, flow]),
);

const questionSx = {
  color: textColor,
  fontWeight: 650,
  fontSize: { xs: "1rem", sm: "1.05rem" },
  mb: 0.75,
  pt: 0,
  pb: 0,
};

const answerSx = {
  color: textColor,
  opacity: 0.82,
  fontSize: { xs: "0.9rem", sm: "0.94rem" },
  mb: 1,
  lineHeight: 1.75,
};

const sourceLinkSx = {
  color: primaryColor,
  textDecoration: "none",
  fontWeight: 500,
  "&:hover": { textDecoration: "underline" },
};

/** Shared display for a single FAQ entry with scroll anchor. */
const FaqEntrySection = ({ entry }: { entry: FaqEntry }) => (
  <Paper
    component="section"
    id={questionId(entry.question)}
    sx={{
      p: { xs: 2, sm: 2.5 },
      mb: 1.5,
      backgroundColor: surfaceColor,
      border: `1px solid ${borderColor}`,
      borderRadius: 3,
      scrollMarginTop: { xs: "72px", sm: "80px" },
      transition: "border-color 0.18s ease",
      "&:hover": { borderColor: `${primaryColor}30` },
    }}
  >
    <Typography variant="h6" component="h2" sx={questionSx}>
      {entry.question}
    </Typography>
    <Typography variant="body1" sx={answerSx}>
      {entry.answer}
    </Typography>

    {/* Related walkthroughs */}
    {entry.walkthroughs && entry.walkthroughs.length > 0 && (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 0.75,
          mb: 1.5,
        }}
      >
        <Typography
          component="span"
          variant="caption"
          sx={{ color: textColor, opacity: 0.6, fontWeight: 600, mr: 0.25 }}
        >
          Watch:
        </Typography>
        {entry.walkthroughs.map((id) => {
          const flow = WALKTHROUGH_BY_ID.get(id);
          if (!flow) return null;
          return (
            <Chip
              key={id}
              component={RouterLink}
              to={`/walkthrough?flow=${id}`}
              clickable
              size="small"
              variant="outlined"
              icon={
                <PlayCircleOutlineOutlinedIcon
                  sx={{ fontSize: "15px !important" }}
                />
              }
              label={flow.shortTitle}
              aria-label={`Watch the ${flow.shortTitle} walkthrough`}
              sx={{
                color: primaryColor,
                borderColor: `${primaryColor}55`,
                fontWeight: 500,
                "&:hover": {
                  backgroundColor: `${primaryColor}18`,
                  borderColor: primaryColor,
                },
              }}
            />
          );
        })}
      </Box>
    )}

    {/* Sources */}
    {entry.sources.length > 0 && (
      <Box
        sx={{
          borderLeft: `2px solid ${primaryColor}`,
          backgroundColor: bgColor,
          borderRadius: "0 8px 8px 0",
          p: 1.5,
          mb: 1.5,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: textColor,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            display: "block",
            mb: 0.5,
          }}
        >
          Sources
        </Typography>
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {entry.sources.map((src, i) => (
            <Box component="li" key={i} sx={{ mb: 0.5 }}>
              <MuiLink
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                sx={sourceLinkSx}
              >
                {src.label}
                <OpenInNewIcon
                  sx={{ fontSize: "0.75rem", ml: 0.3, verticalAlign: "middle" }}
                />
              </MuiLink>
              <Typography
                variant="caption"
                component="span"
                sx={{ color: textColor, opacity: 0.55, ml: 0.5 }}
              >
                — {src.confirms}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    )}

    {/* Further Reading */}
    {entry.furtherReading && entry.furtherReading.length > 0 && (
      <Box
        sx={{
          borderLeft: "2px solid",
          borderColor: `${textColor}20`,
          backgroundColor: bgColor,
          borderRadius: "0 8px 8px 0",
          p: 1.5,
          mb: 1.5,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: textColor,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            display: "block",
            mb: 0.5,
          }}
        >
          Further Reading
        </Typography>
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {entry.furtherReading.map((src, i) => (
            <Box component="li" key={i} sx={{ mb: 0.5 }}>
              <MuiLink
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                sx={sourceLinkSx}
              >
                {src.label}
                <OpenInNewIcon
                  sx={{ fontSize: "0.75rem", ml: 0.3, verticalAlign: "middle" }}
                />
              </MuiLink>
              <Typography
                variant="caption"
                component="span"
                sx={{ color: textColor, opacity: 0.55, ml: 0.5 }}
              >
                — {src.confirms}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    )}
  </Paper>
);

/** Renders the full list of FAQ entries with scroll anchors. */
const FaqContent = ({ entries }: { entries: FaqEntry[] }) => (
  <Box component="section" aria-label="FAQ list">
    {entries.map((entry) => (
      <FaqEntrySection key={entry.question} entry={entry} />
    ))}
  </Box>
);

export const FaqPage = () => {
  const { isMobile } = useMobile();
  const structuredData = useMemo(
    () => buildFaqStructuredData(FULL_FAQ, FAQ_LAST_VERIFIED),
    [],
  );
  useSeo({
    title: FAQ_TITLE,
    description: FAQ_DESCRIPTION,
    path: "/faq",
    structuredData,
  });

  // Deep links from the lookup page and FAQ search results land on
  // /faq#faq-…; scroll inside the app's scroll container after render.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const timer = window.setTimeout(() => {
      const element = document.getElementById(id);
      if (element) scrollToElement(element);
    }, 50);
    return () => window.clearTimeout(timer);
  }, []);

  const reviewed = new Date(`${FAQ_LAST_VERIFIED}T00:00:00`).toLocaleDateString(
    "en-SG",
    { day: "numeric", month: "long", year: "numeric" },
  );

  return (
    <PageShell
      eyebrow="FAQ"
      title="High Yield Savings Account Singapore FAQ"
      description={
        <>
          Everything you need to know about high-yield and high-interest
          savings accounts in Singapore — how they work, how to compare rates,
          and how to earn more from your savings. Prefer a side-by-side
          comparison? Start with the{" "}
          <MuiLink
            component={RouterLink}
            to="/high-yield-savings-account-singapore"
            sx={{ color: primaryColor, fontWeight: 600 }}
          >
            high yield savings account Singapore guide
          </MuiLink>
          , or browse the{" "}
          <MuiLink
            component={RouterLink}
            to="/articles"
            sx={{ color: primaryColor, fontWeight: 600 }}
          >
            articles and rate updates
          </MuiLink>
          .
        </>
      }
      meta={
        <>
          <PageMeta>Last reviewed {reviewed}</PageMeta>
          <PageMeta>{FULL_FAQ.length} answered questions</PageMeta>
          <PageMeta>Every answer has a source</PageMeta>
        </>
      }
      actions={
        <>
          <Button
            component={RouterLink}
            to="/"
            variant="contained"
            startIcon={<ArrowBackIcon />}
            sx={{
              backgroundColor: primaryColor,
              color: "#fff",
              textTransform: "none",
              fontWeight: 600,
              "&:hover": {
                backgroundColor: primaryColor,
                opacity: 0.9,
              },
            }}
          >
            Back to calculator
          </Button>
          <Button
            component={RouterLink}
            to="/high-yield-savings-account-singapore"
            variant="outlined"
            sx={{
              color: textColor,
              borderColor: `${textColor}30`,
              textTransform: "none",
              fontWeight: 600,
              "&:hover": {
                borderColor: primaryColor,
                backgroundColor: `${primaryColor}10`,
              },
            }}
          >
            Read the guide
          </Button>
        </>
      }
      breadcrumbs={[
        { label: "Calculator", to: "/" },
        { label: "FAQ" },
      ]}
    >
      {isMobile ? (
        <>
          <FaqToc entries={FULL_FAQ} />
          <FaqContent entries={FULL_FAQ} />
        </>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "240px minmax(0, 1fr)",
            gap: 3,
            alignItems: "flex-start",
          }}
        >
          <FaqToc entries={FULL_FAQ} />
          <Box sx={{ minWidth: 0, maxWidth: 800 }}>
            <FaqContent entries={FULL_FAQ} />
          </Box>
        </Box>
      )}

      <Paper
        sx={{
          mt: 3,
          p: { xs: 2, sm: 2.5 },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
          backgroundColor: surfaceColor,
          border: `1px solid ${borderColor}`,
        }}
      >
        <Box>
          <Typography
            sx={{ color: textColor, fontWeight: 700, fontSize: "1rem" }}
          >
            Still deciding between accounts?
          </Typography>
          <Typography
            sx={{ color: mutedColor, fontSize: "0.82rem", mt: 0.25 }}
          >
            The calculator ranks every account by the EIR you would actually
            earn, not the advertised maximum.
          </Typography>
        </Box>
        <Button
          component={RouterLink}
          to="/"
          variant="outlined"
          sx={{
            color: primaryColor,
            borderColor: `${primaryColor}70`,
            textTransform: "none",
            fontWeight: 600,
            flexShrink: 0,
            "&:hover": {
              borderColor: primaryColor,
              backgroundColor: `${primaryColor}12`,
            },
          }}
        >
          Open the calculator
        </Button>
      </Paper>
    </PageShell>
  );
};

export default FaqPage;
