import { useMemo, useState } from "react";
import { Box, Button, Chip, Paper, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import { Link as RouterLink } from "react-router";
import { ArticleCard } from "@/Components/ArticleCard";
import { formatMediumDate } from "@/logic/dates";
import { PageContentLayout } from "@/Components/PageContentLayout";
import { PageMeta, PageShell } from "@/Components/PageShell";
import {
    ARTICLES,
    type ArticleCategory,
} from "@/data/articles";
import { ARTICLE_CATEGORY_LABELS } from "@/data/articleMeta";
import { latestChangelogDate } from "@/data/changelog";
import { useSeo } from "@/seo/useSeo";
import { articlesSeo } from "@/seo/routes";
import { GUIDE_DESCRIPTION, GUIDE_PATH } from "@/seo/site";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";

type Filter = ArticleCategory | "all";

const CATEGORY_ORDER: ArticleCategory[] = [
    "comparison",
    "explainer",
    "rate-watch",
    "data",
];

const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "All articles" },
    ...CATEGORY_ORDER.filter((category) =>
        ARTICLES.some((article) => article.category === category),
    ).map((category) => ({
        value: category,
        label: ARTICLE_CATEGORY_LABELS[category],
    })),
];

const sortedArticles = [...ARTICLES].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
);

interface PinnedPostProps {
    title: string;
    meta: string;
    description: string;
    to: string;
    cta: string;
}

/** One pinned post above the article feed. */
function PinnedPost({ title, meta, description, to, cta }: PinnedPostProps) {
    return (
        <Paper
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
                    gap: 1,
                    flexWrap: "wrap",
                    mb: 0.5,
                }}
            >
                <Chip
                    icon={
                        <PushPinOutlinedIcon
                            sx={{ fontSize: "14px !important" }}
                        />
                    }
                    label="Pinned"
                    size="small"
                    variant="outlined"
                    sx={{
                        height: 22,
                        color: primaryColor,
                        borderColor: `${primaryColor}55`,
                        backgroundColor: `${primaryColor}12`,
                        fontSize: "0.64rem",
                        fontWeight: 700,
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                        "& .MuiChip-label": { px: 0.75 },
                        "& .MuiChip-icon": { color: primaryColor, ml: 0.75 },
                    }}
                />
                <Typography
                    component="h2"
                    sx={{
                        color: textColor,
                        fontWeight: 700,
                        fontSize: { xs: "1rem", sm: "1.15rem" },
                        lineHeight: 1.35,
                    }}
                >
                    {title}
                </Typography>
            </Box>
            <Typography
                sx={{ color: mutedColor, fontSize: "0.72rem", mb: 0.75 }}
            >
                {meta}
            </Typography>
            <Typography
                sx={{ color: mutedColor, fontSize: "0.82rem", lineHeight: 1.6 }}
            >
                {description}
            </Typography>
            <Box sx={{ mt: "auto", pt: 2 }}>
                <Button
                    component={RouterLink}
                    to={to}
                    variant="outlined"
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                        color: primaryColor,
                        borderColor: `${primaryColor}70`,
                        textTransform: "none",
                        fontWeight: 600,
                        "&:hover": {
                            borderColor: primaryColor,
                            backgroundColor: `${primaryColor}12`,
                        },
                    }}
                >
                    {cta}
                </Button>
            </Box>
        </Paper>
    );
}

export const ArticlesPage = () => {
    const [filter, setFilter] = useState<Filter>("all");
    const latestChangelog = latestChangelogDate();

    const seo = useMemo(
        () => articlesSeo(ARTICLES, latestChangelog),
        [latestChangelog],
    );
    useSeo(seo);

    const visible =
        filter === "all"
            ? sortedArticles
            : sortedArticles.filter((article) => article.category === filter);

    return (
        <PageShell
            eyebrow="Articles"
            title="Savings articles & rate updates"
            description="Explainers, comparisons and dated rate updates for Singapore high-yield savings accounts. Use these when you want the reasoning; use the calculator when you want the number for your own balance."
            meta={
                <>
                    <PageMeta>{ARTICLES.length} articles</PageMeta>
                    <PageMeta>Updated after every tracked rate change</PageMeta>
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
                        Compare rates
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
                { label: "Articles" },
            ]}
            wideContent
        >
            <PageContentLayout gap={3}>
                <Box
                    component="nav"
                    aria-label="Filter articles"
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1,
                    }}
                >
                    {FILTERS.map((option) => {
                        const selected = filter === option.value;
                        return (
                            <Chip
                                key={option.value}
                                label={option.label}
                                onClick={() => setFilter(option.value)}
                                variant={selected ? "filled" : "outlined"}
                                sx={{
                                    height: 28,
                                    fontSize: "0.76rem",
                                    fontWeight: 600,
                                    color: selected ? "#fff" : textColor,
                                    backgroundColor: selected
                                        ? primaryColor
                                        : "transparent",
                                    borderColor: selected
                                        ? primaryColor
                                        : `${textColor}25`,
                                    "&:hover": {
                                        backgroundColor: selected
                                            ? primaryColor
                                            : `${primaryColor}18`,
                                        borderColor: primaryColor,
                                    },
                                }}
                            />
                        );
                    })}
                    <Typography
                        sx={{
                            color: mutedColor,
                            fontSize: "0.72rem",
                            alignSelf: "center",
                            ml: { xs: 0, sm: "auto" },
                        }}
                    >
                        {visible.length} shown
                    </Typography>
                </Box>

                <PageContentLayout
                    component="section"
                    aria-label="Pinned posts"
                    columns={{ xs: 1, md: 2 }}
                    gap={2}
                >
                    <PinnedPost
                        title="High Yield Savings Account Singapore"
                        meta="Start here"
                        description={GUIDE_DESCRIPTION}
                        to={GUIDE_PATH}
                        cta="Read the guide"
                    />
                    <PinnedPost
                        title="Calculator changelog"
                        meta={`Latest ${formatMediumDate(latestChangelog)}`}
                        description="Every feature merged into the calculator, newest first, with the day it shipped and a link to each pull request."
                        to="/changelog"
                        cta="View changelog"
                    />
                </PageContentLayout>

                <PageContentLayout
                    columns={{ xs: 1, md: 2 }}
                    gap={2}
                    sx={{ alignItems: "start" }}
                >
                    {visible.map((article) => (
                        <ArticleCard key={article.slug} article={article} />
                    ))}
                </PageContentLayout>

                {visible.length === 0 && (
                    <Paper
                        sx={{
                            p: 4,
                            textAlign: "center",
                            backgroundColor: surfaceColor,
                            border: `1px solid ${borderColor}`,
                        }}
                    >
                        <Typography sx={{ color: textColor, fontWeight: 600 }}>
                            No articles in this category yet.
                        </Typography>
                        <Typography
                            sx={{ color: mutedColor, fontSize: "0.85rem", mt: 0.5 }}
                        >
                            Try “All articles” or start with the calculator.
                        </Typography>
                    </Paper>
                )}

                <Paper
                    sx={{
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
                            Want the number for your own balance?
                        </Typography>
                        <Typography
                            sx={{ color: mutedColor, fontSize: "0.82rem", mt: 0.25 }}
                        >
                            The calculator applies every account&apos;s tiering to your
                            savings, age, salary and spending.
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
            </PageContentLayout>
        </PageShell>
    );
};

export default ArticlesPage;
