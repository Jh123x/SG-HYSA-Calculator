import { Box, Link as MuiLink, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import {
    CHANGELOG_ENTRIES,
    CHANGELOG_REPO_URL,
    changelogPrUrl,
    type ChangelogEntry,
} from "@/data/changelog";
import {
    borderColor,
    mutedColor,
    primaryColor,
    textColor,
} from "@/consts/theme";

const bodySx = {
    color: textColor,
    opacity: 0.82,
    lineHeight: 1.75,
    mb: 1.5,
} as const;

const linkSx = {
    color: primaryColor,
    textDecoration: "none",
    fontWeight: 500,
    "&:hover": { textDecoration: "underline" },
} as const;

const changelogDateFormatter = new Intl.DateTimeFormat("en-SG", {
    day: "numeric",
    month: "long",
    year: "numeric",
});

/** `2026-12-08` -> `8 December 2026`, in the reader's local calendar. */
function formatChangelogDate(isoDate: string): string {
    return changelogDateFormatter.format(new Date(`${isoDate}T00:00:00`));
}

export interface ChangelogTimelineProps {
    /** Anchor id when the timeline should be deep-linkable. */
    id?: string;
    /** Entries to render; defaults to the full changelog. */
    entries?: readonly ChangelogEntry[];
    /** Heading shown above the timeline. */
    heading?: string;
}

/**
 * Feature changelog rendered as a dated timeline, newest first.
 *
 * The dedicated `/changelog` page renders the full history; the articles page
 * links to it from its pinned teaser instead of duplicating the timeline.
 */
export const ChangelogTimeline = ({
    id,
    entries = CHANGELOG_ENTRIES,
    heading = "Feature history",
}: ChangelogTimelineProps) => (
    <Box component="section" id={id} sx={{ scrollMarginTop: "24px" }}>
        <Typography
            component="h2"
            variant="h4"
            sx={{
                color: textColor,
                fontWeight: 700,
                fontSize: { xs: "1.25rem", sm: "1.5rem" },
                mb: 1.5,
            }}
        >
            {heading}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
            The calculator is actively maintained. Each entry below is one
            feature pull request merged into the project&apos;s main branch,
            dated by the day it merged; the{" "}
            <MuiLink
                href={`${CHANGELOG_REPO_URL}/pulls?q=is%3Apr+is%3Amerged`}
                target="_blank"
                rel="noopener noreferrer"
                sx={linkSx}
            >
                full pull request history
            </MuiLink>{" "}
            is public. Bank rate changes are not listed here — the{" "}
            <MuiLink component={RouterLink} to="/history" sx={linkSx}>
                rate history
            </MuiLink>{" "}
            tracks each one with a source.
        </Typography>
        <Box
            component="ol"
            aria-label="Calculator feature changelog"
            sx={{ listStyle: "none", p: 0, m: 0, mt: 2.5 }}
        >
            {entries.map((entry) => (
                <Box
                    component="li"
                    key={`${entry.date}-${entry.pr}`}
                    sx={{
                        position: "relative",
                        borderLeft: `2px solid ${borderColor}`,
                        pl: 2.5,
                        pb: 2.5,
                        "&:last-of-type": { pb: 0 },
                        "&::before": {
                            content: '""',
                            position: "absolute",
                            left: -5,
                            top: 6,
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            backgroundColor: primaryColor,
                        },
                    }}
                >
                    <Box
                        component="time"
                        dateTime={entry.date}
                        sx={{
                            display: "block",
                            color: mutedColor,
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            letterSpacing: "0.05em",
                            textTransform: "uppercase",
                        }}
                    >
                        {formatChangelogDate(entry.date)}
                    </Box>
                    <Typography
                        sx={{
                            color: textColor,
                            fontWeight: 600,
                            fontSize: "0.95rem",
                            mt: 0.25,
                        }}
                    >
                        {entry.title}
                    </Typography>
                    <Typography
                        sx={{
                            color: textColor,
                            opacity: 0.78,
                            fontSize: "0.88rem",
                            lineHeight: 1.7,
                            mt: 0.25,
                        }}
                    >
                        {entry.description}
                    </Typography>
                    <Box
                        sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1.5,
                            mt: 0.75,
                        }}
                    >
                        {entry.links?.map((link) => (
                            <MuiLink
                                key={link.path}
                                component={RouterLink}
                                to={link.path}
                                sx={{ ...linkSx, fontSize: "0.78rem" }}
                            >
                                {link.label} →
                            </MuiLink>
                        ))}
                        <MuiLink
                            href={changelogPrUrl(entry)}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                                ...linkSx,
                                color: mutedColor,
                                fontSize: "0.78rem",
                                "&:hover": {
                                    color: primaryColor,
                                    textDecoration: "underline",
                                },
                            }}
                        >
                            PR #{entry.pr}
                        </MuiLink>
                    </Box>
                </Box>
            ))}
        </Box>
    </Box>
);
