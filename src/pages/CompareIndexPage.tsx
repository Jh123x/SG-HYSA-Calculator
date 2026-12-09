import { useMemo } from "react";
import { Link as RouterLink } from "react-router";
import {
    Box,
    Button,
    Chip,
    Paper,
    Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CompareArrowsOutlinedIcon from "@mui/icons-material/CompareArrowsOutlined";
import { PageMeta, PageShell } from "@/Components/PageShell";
import { formatArticleDate } from "@/Components/ArticleCard";
import { COMPARISONS, comparisonPath } from "@/data/comparisons";
import { bankRegistry } from "@/banks";
import { useSeo } from "@/seo/useSeo";
import { compareIndexSeo } from "@/seo/routes";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";

/**
 * Hub for the head-to-head pages at `/compare`.
 *
 * The comparison detail pages are the link magnets; this page gives them a
 * crawlable index and a single URL to share when the pair is not known yet.
 */
export const CompareIndexPage = () => {
    const seo = useMemo(() => compareIndexSeo(COMPARISONS), []);
    useSeo(seo);

    const updated = COMPARISONS.reduce(
        (latest, comparison) =>
            comparison.updatedAt > latest ? comparison.updatedAt : latest,
        "",
    );

    return (
        <PageShell
            eyebrow="Compare"
            title="Head-to-head savings account comparisons"
            description="The pairs savers actually argue about, compared on the effective interest rate you earn at realistic balances. Every table is generated from the same live rate data as the calculator."
            meta={
                <>
                    <PageMeta>{COMPARISONS.length} comparisons</PageMeta>
                    <PageMeta>
                        Updated {formatArticleDate(updated)}
                    </PageMeta>
                    <PageMeta>No affiliate recommendations</PageMeta>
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
                        Compare my rates
                    </Button>
                    <Button
                        component={RouterLink}
                        to="/articles"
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
                        Articles
                    </Button>
                </>
            }
            breadcrumbs={[
                { label: "Calculator", to: "/" },
                { label: "Compare" },
            ]}
            wideContent
        >
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        md: "repeat(2, minmax(0, 1fr))",
                    },
                    gap: 2,
                    alignItems: "start",
                }}
            >
                {COMPARISONS.map((comparison) => (
                    <Paper
                        key={comparison.slug}
                        component="article"
                        sx={{
                            position: "relative",
                            display: "flex",
                            flexDirection: "column",
                            p: { xs: 2, sm: 2.5 },
                            borderRadius: 3,
                            border: `1px solid ${borderColor}`,
                            backgroundColor: surfaceColor,
                            overflow: "hidden",
                            "&::before": {
                                content: '""',
                                position: "absolute",
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 2,
                                background: `linear-gradient(90deg, ${primaryColor}, transparent 80%)`,
                            },
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.75,
                                mb: 1,
                            }}
                        >
                            <CompareArrowsOutlinedIcon
                                sx={{ color: primaryColor, fontSize: 18 }}
                            />
                            <Typography
                                sx={{
                                    color: mutedColor,
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    letterSpacing: "0.08em",
                                    textTransform: "uppercase",
                                }}
                            >
                                Head-to-head
                            </Typography>
                        </Box>
                        <Typography
                            component="h2"
                            sx={{
                                color: textColor,
                                fontWeight: 700,
                                fontSize: { xs: "1.05rem", sm: "1.2rem" },
                                lineHeight: 1.35,
                                mb: 0.75,
                            }}
                        >
                            <Box
                                component={RouterLink}
                                to={comparisonPath(comparison.slug)}
                                sx={{
                                    color: "inherit",
                                    textDecoration: "none",
                                    "&:hover": { color: primaryColor },
                                }}
                            >
                                {comparison.title}
                            </Box>
                        </Typography>
                        <Typography
                            sx={{
                                color: mutedColor,
                                fontSize: "0.83rem",
                                lineHeight: 1.65,
                                mb: 1.5,
                            }}
                        >
                            {comparison.summary}
                        </Typography>
                        <Box
                            sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 0.75,
                                mb: 2,
                            }}
                        >
                            {comparison.accountSlugs.map((slug) => {
                                const account = bankRegistry.getAccount(slug);
                                if (!account) return null;
                                return (
                                    <Chip
                                        key={slug}
                                        label={account.name}
                                        size="small"
                                        variant="outlined"
                                        sx={{
                                            height: 22,
                                            color: textColor,
                                            borderColor: `${textColor}25`,
                                            fontSize: "0.66rem",
                                        }}
                                    />
                                );
                            })}
                        </Box>
                        <Box
                            sx={{
                                mt: "auto",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1,
                                flexWrap: "wrap",
                            }}
                        >
                            <Typography
                                sx={{
                                    color: mutedColor,
                                    fontSize: "0.7rem",
                                }}
                            >
                                Updated{" "}
                                {formatArticleDate(comparison.updatedAt)} ·{" "}
                                {comparison.readingMinutes} min read
                            </Typography>
                            <Button
                                component={RouterLink}
                                to={comparisonPath(comparison.slug)}
                                size="small"
                                endIcon={<ArrowForwardIcon />}
                                sx={{
                                    color: primaryColor,
                                    textTransform: "none",
                                    fontWeight: 600,
                                }}
                            >
                                Read comparison
                            </Button>
                        </Box>
                    </Paper>
                ))}
            </Box>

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
                        sx={{
                            color: textColor,
                            fontWeight: 700,
                            fontSize: "1rem",
                        }}
                    >
                        Want the number for your own profile?
                    </Typography>
                    <Typography
                        sx={{
                            color: mutedColor,
                            fontSize: "0.82rem",
                            mt: 0.25,
                        }}
                    >
                        These pages use illustrative profiles. The calculator
                        applies every account&apos;s tiering to your balance,
                        salary, spending and age.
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
                    Open the calculator
                </Button>
            </Paper>
        </PageShell>
    );
};

export default CompareIndexPage;
