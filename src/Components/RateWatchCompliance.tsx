import { useMemo } from "react";
import { Box, Link as MuiLink, Paper, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { formatArticleDate } from "@/Components/ArticleCard";
import {
    AffiliationNotice,
    Disclaimer,
    VerificationNotice,
} from "@/Components/LegalNote";
import type { Article } from "@/data/articles";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";
import { latestRateDate } from "@/seo/accounts";

const labelSx = {
    color: mutedColor,
    fontSize: "0.68rem",
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
} as const;

const valueSx = {
    color: textColor,
    fontSize: "0.82rem",
    lineHeight: 1.55,
} as const;

const noteSx = {
    color: mutedColor,
    fontSize: "0.72rem",
    lineHeight: 1.55,
    m: 0,
} as const;

const linkSx = {
    color: primaryColor,
    textDecoration: "none",
    fontWeight: 500,
    "&:hover": { textDecoration: "underline" },
} as const;

/**
 * Standard compliance footer for every rate-watch article.
 *
 * Shows the dated snapshot, the primary sources, the reference profile and the
 * canonical legal notes. The data date comes from the live rate history, so a
 * later rate change is visible without editing the article.
 */
export const RateWatchCompliance = ({ article }: { article: Article }) => {
    const dataDate = useMemo(() => latestRateDate(), []);

    if (article.category !== "rate-watch") return null;

    const sources = article.sources ?? [];

    return (
        <Paper
            component="section"
            aria-label="Rate-watch compliance"
            data-walkthrough="rate-watch-compliance"
            sx={{
                mt: 4,
                p: { xs: 2, sm: 2.5 },
                backgroundColor: surfaceColor,
                border: `1px solid ${borderColor}`,
            }}
        >
            <Typography
                component="h2"
                sx={{
                    color: textColor,
                    fontWeight: 700,
                    fontSize: { xs: "1.1rem", sm: "1.2rem" },
                    mb: 1.5,
                }}
            >
                Rates, sources and dates
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "auto 1fr" },
                    columnGap: 2,
                    rowGap: 0.75,
                    mb: 2,
                }}
            >
                <Typography component="span" sx={labelSx}>
                    Effective date
                </Typography>
                <Typography component="span" sx={valueSx}>
                    {article.effectiveDate ? (
                        <Box
                            component="time"
                            dateTime={article.effectiveDate}
                        >
                            {formatArticleDate(article.effectiveDate)} (
                            {article.effectiveDate})
                        </Box>
                    ) : (
                        "Not recorded"
                    )}
                </Typography>

                <Typography component="span" sx={labelSx}>
                    Data date
                </Typography>
                <Typography component="span" sx={valueSx}>
                    <Box component="time" dateTime={dataDate}>
                        {formatArticleDate(dataDate)} ({dataDate})
                    </Box>{" "}
                    <MuiLink component={RouterLink} to="/data" sx={linkSx}>
                        Dated dataset
                    </MuiLink>
                </Typography>

                {article.referenceProfile && (
                    <>
                        <Typography component="span" sx={labelSx}>
                            Reference profile
                        </Typography>
                        <Typography component="span" sx={valueSx}>
                            {article.referenceProfile}
                        </Typography>
                    </>
                )}
            </Box>

            <Typography
                component="h3"
                sx={{
                    color: textColor,
                    fontWeight: 650,
                    fontSize: "0.88rem",
                    mb: 0.75,
                }}
            >
                Sources
            </Typography>
            {sources.length > 0 ? (
                <Box
                    component="ul"
                    sx={{
                        color: textColor,
                        fontSize: "0.8rem",
                        lineHeight: 1.6,
                        m: 0,
                        mb: 2,
                        pl: 2.25,
                    }}
                >
                    {sources.map((source) => (
                        <li key={source.url}>
                            <MuiLink
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={linkSx}
                            >
                                {source.label}
                            </MuiLink>
                        </li>
                    ))}
                </Box>
            ) : (
                <Typography sx={{ ...valueSx, mb: 2 }}>
                    No source links recorded.
                </Typography>
            )}

            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.75,
                    pt: 1.5,
                    borderTop: `1px solid ${borderColor}`,
                }}
            >
                <Typography component="p" sx={noteSx}>
                    <VerificationNotice />
                </Typography>
                <Typography component="p" sx={noteSx}>
                    <Disclaimer />
                </Typography>
                <Typography component="p" sx={noteSx}>
                    <AffiliationNotice />
                </Typography>
            </Box>
        </Paper>
    );
};
