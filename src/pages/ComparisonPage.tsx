import { useMemo } from "react";
import { Link as RouterLink, useParams } from "react-router";
import {
    Box,
    Button,
    Chip,
    Link as MuiLink,
    Paper,
    Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CompareArrowsOutlinedIcon from "@mui/icons-material/CompareArrowsOutlined";
import { PageMeta, PageShell } from "@/Components/PageShell";
import { ContentBlocks } from "@/Components/ArticleBody";
import { ComparisonRateTable } from "@/Components/ComparisonRateTable";
import { RichText } from "@/Components/RichText";
import { formatArticleDate } from "@/Components/ArticleCard";
import { NotFoundPage } from "./NotFoundPage";
import {
    COMPARISONS,
    comparisonPath,
    getComparison,
    type Comparison,
} from "@/data/comparisons";
import { bankRegistry } from "@/banks";
import { useSeo } from "@/seo/useSeo";
import { comparisonSeo } from "@/seo/routes";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";

const linkButtonSx = {
    textTransform: "none",
    fontWeight: 600,
} as const;

export const ComparisonPage = () => {
    const { slug = "" } = useParams<{ slug: string }>();
    const comparison = getComparison(slug);

    if (!comparison) return <NotFoundPage />;

    return <ComparisonView comparison={comparison} />;
};

/**
 * One head-to-head page, e.g. `/compare/uob-one-vs-ocbc-360`.
 *
 * The rate table is generated from the bank registry; the prose and FAQ are
 * authored so the page can answer the query even without running the
 * calculator. FAQ answers are visible, which keeps the FAQPage schema honest.
 */
const ComparisonView = ({ comparison }: { comparison: Comparison }) => {
    const related = useMemo(
        () =>
            COMPARISONS.filter((entry) => entry.slug !== comparison.slug).slice(
                0,
                3,
            ),
        [comparison.slug],
    );

    const seo = useMemo(() => comparisonSeo(comparison), [comparison]);
    useSeo(seo);

    return (
        <PageShell
            eyebrow="Head-to-head"
            title={comparison.title}
            description={comparison.description}
            meta={
                <>
                    <PageMeta>
                        Updated {formatArticleDate(comparison.updatedAt)}
                    </PageMeta>
                    <PageMeta>
                        {comparison.accountSlugs.length} accounts compared
                    </PageMeta>
                    <PageMeta>{comparison.readingMinutes} min read</PageMeta>
                </>
            }
            actions={
                <>
                    <Button
                        component={RouterLink}
                        to="/"
                        variant="contained"
                        endIcon={<ArrowForwardIcon />}
                        sx={{
                            ...linkButtonSx,
                            backgroundColor: primaryColor,
                            color: "#fff",
                            "&:hover": {
                                backgroundColor: primaryColor,
                                opacity: 0.9,
                            },
                        }}
                    >
                        Compare my rates
                    </Button>
                    <Button
                        component={RouterLink}
                        to="/compare"
                        variant="outlined"
                        startIcon={<CompareArrowsOutlinedIcon />}
                        sx={{
                            ...linkButtonSx,
                            color: textColor,
                            borderColor: `${textColor}30`,
                            "&:hover": {
                                borderColor: primaryColor,
                                backgroundColor: `${primaryColor}10`,
                            },
                        }}
                    >
                        All comparisons
                    </Button>
                </>
            }
            breadcrumbs={[
                { label: "Calculator", to: "/" },
                { label: "Compare", to: "/compare" },
                { label: comparison.title },
            ]}
        >
            <Box sx={{ maxWidth: 900 }}>
                <Paper
                    sx={{
                        p: { xs: 2, sm: 2.5 },
                        mb: 3,
                        backgroundColor: `${primaryColor}0d`,
                        border: `1px solid ${primaryColor}35`,
                        borderLeft: `3px solid ${primaryColor}`,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                            mb: 0.75,
                        }}
                    >
                        <CompareArrowsOutlinedIcon
                            sx={{ color: primaryColor, fontSize: 18 }}
                        />
                        <Typography
                            sx={{
                                color: textColor,
                                fontWeight: 700,
                                fontSize: "0.92rem",
                            }}
                        >
                            The short answer
                        </Typography>
                    </Box>
                    <Typography
                        sx={{
                            color: textColor,
                            opacity: 0.82,
                            fontSize: { xs: "0.86rem", sm: "0.9rem" },
                            lineHeight: 1.7,
                        }}
                    >
                        {comparison.verdict}
                    </Typography>
                </Paper>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}>
                    {comparison.accountSlugs.map((accountSlug) => {
                        const account = bankRegistry.getAccount(accountSlug);
                        if (!account) return null;
                        return (
                            <Chip
                                key={accountSlug}
                                component={RouterLink}
                                to={
                                    bankRegistry.getAccountPath(accountSlug) ??
                                    "/"
                                }
                                clickable
                                label={account.name}
                                variant="outlined"
                                sx={{
                                    color: textColor,
                                    borderColor: `${textColor}30`,
                                    "&:hover": {
                                        borderColor: primaryColor,
                                        color: primaryColor,
                                    },
                                }}
                            />
                        );
                    })}
                </Box>

                <ComparisonRateTable comparison={comparison} />

                <Box sx={{ mt: 4 }}>
                    <ContentBlocks blocks={comparison.blocks} />
                </Box>

                {comparison.faq.length > 0 && (
                    <Box
                        component="section"
                        id="faq"
                        aria-label="Frequently asked questions"
                        sx={{ mt: 5, scrollMarginTop: "88px" }}
                    >
                        <Typography
                            component="h2"
                            sx={{
                                color: textColor,
                                fontWeight: 700,
                                fontSize: { xs: "1.3rem", sm: "1.45rem" },
                                mb: 2,
                            }}
                        >
                            Frequently asked questions
                        </Typography>
                        {comparison.faq.map((entry) => (
                            <Paper
                                key={entry.question}
                                sx={{
                                    p: { xs: 1.75, sm: 2 },
                                    mb: 1.25,
                                    backgroundColor: surfaceColor,
                                    border: `1px solid ${borderColor}`,
                                }}
                            >
                                <Typography
                                    component="h3"
                                    sx={{
                                        color: textColor,
                                        fontWeight: 650,
                                        fontSize: "0.95rem",
                                        mb: 0.75,
                                    }}
                                >
                                    {entry.question}
                                </Typography>
                                <Typography
                                    sx={{
                                        color: textColor,
                                        opacity: 0.8,
                                        fontSize: "0.87rem",
                                        lineHeight: 1.75,
                                    }}
                                >
                                    <RichText text={entry.answer} />
                                </Typography>
                            </Paper>
                        ))}
                    </Box>
                )}

                <Paper
                    sx={{
                        mt: 3,
                        p: { xs: 2, sm: 2.25 },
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
                            sx={{
                                color: textColor,
                                fontWeight: 700,
                                fontSize: "0.95rem",
                            }}
                        >
                            Check your own effective rate
                        </Typography>
                        <Typography
                            sx={{
                                color: mutedColor,
                                fontSize: "0.8rem",
                                mt: 0.25,
                            }}
                        >
                            The table uses illustrative profiles. Your balance,
                            salary and spending decide the real winner.
                        </Typography>
                    </Box>
                    <Button
                        component={RouterLink}
                        to="/"
                        variant="outlined"
                        endIcon={<ArrowForwardIcon />}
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
                        Open calculator
                    </Button>
                </Paper>

                <Box
                    component="section"
                    aria-label="Related comparisons"
                    sx={{ mt: 4 }}
                >
                    <Typography
                        component="h2"
                        sx={{
                            color: textColor,
                            fontWeight: 700,
                            fontSize: "1.15rem",
                            mb: 1.5,
                        }}
                    >
                        More head-to-head comparisons
                    </Typography>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                sm: "repeat(3, minmax(0, 1fr))",
                            },
                            gap: 1.5,
                        }}
                    >
                        {related.map((entry) => (
                            <Paper
                                key={entry.slug}
                                component={RouterLink}
                                to={comparisonPath(entry.slug)}
                                sx={{
                                    p: 1.75,
                                    textDecoration: "none",
                                    backgroundColor: surfaceColor,
                                    border: `1px solid ${borderColor}`,
                                    transition:
                                        "border-color 0.18s ease, transform 0.18s ease",
                                    "&:hover": {
                                        borderColor: `${primaryColor}66`,
                                        transform: "translateY(-2px)",
                                    },
                                }}
                            >
                                <Typography
                                    sx={{
                                        color: textColor,
                                        fontWeight: 700,
                                        fontSize: "0.88rem",
                                        lineHeight: 1.35,
                                        mb: 0.5,
                                    }}
                                >
                                    {entry.title}
                                </Typography>
                                <Typography
                                    sx={{
                                        color: mutedColor,
                                        fontSize: "0.74rem",
                                        lineHeight: 1.5,
                                    }}
                                >
                                    {entry.summary}
                                </Typography>
                            </Paper>
                        ))}
                    </Box>
                </Box>

                <Box sx={{ mt: 3 }}>
                    <Button
                        component={RouterLink}
                        to="/compare"
                        startIcon={<ArrowBackIcon />}
                        sx={{ color: mutedColor, textTransform: "none" }}
                    >
                        All comparisons
                    </Button>
                    <MuiLink
                        component={RouterLink}
                        to="/articles"
                        sx={{
                            ml: 2,
                            color: primaryColor,
                            fontSize: "0.8rem",
                            textDecoration: "none",
                            "&:hover": { textDecoration: "underline" },
                        }}
                    >
                        Articles and rate updates
                    </MuiLink>
                </Box>
            </Box>
        </PageShell>
    );
};

export default ComparisonPage;
