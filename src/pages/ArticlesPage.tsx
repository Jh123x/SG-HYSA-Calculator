import { useMemo, useState } from "react";
import { Box, Button, Chip, Paper, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link as RouterLink } from "react-router";
import { ArticleCard } from "@/Components/ArticleCard";
import { PageMeta, PageShell } from "@/Components/PageShell";
import {
    ARTICLES,
    ARTICLE_CATEGORY_LABELS,
    articlePath,
    type ArticleCategory,
} from "@/data/articles";
import { useSeo } from "@/seo/useSeo";
import {
    ARTICLES_DESCRIPTION,
    ARTICLES_TITLE,
    buildArticleListStructuredData,
} from "@/seo/site";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";

type Filter = ArticleCategory | "all";

const CATEGORY_ORDER: ArticleCategory[] = ["explainer", "rate-watch", "data"];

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

export const ArticlesPage = () => {
    const [filter, setFilter] = useState<Filter>("all");

    const structuredData = useMemo(
        () =>
            buildArticleListStructuredData({
                title: ARTICLES_TITLE,
                description: ARTICLES_DESCRIPTION,
                path: "/articles",
                dateModified: sortedArticles[0]?.updatedAt ?? "2026-01-01",
                articles: sortedArticles.map((article) => ({
                    title: article.title,
                    path: articlePath(article.slug),
                    summary: article.summary,
                    datePublished: article.publishedAt,
                    section: ARTICLE_CATEGORY_LABELS[article.category],
                })),
            }),
        [],
    );

    useSeo({
        title: ARTICLES_TITLE,
        description: ARTICLES_DESCRIPTION,
        path: "/articles",
        structuredData,
    });

    const visible =
        filter === "all"
            ? sortedArticles
            : sortedArticles.filter((article) => article.category === filter);
    const featured = filter === "all" ? visible[0] : undefined;
    const rest = featured ? visible.slice(1) : visible;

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
        >
            <Box
                component="nav"
                aria-label="Filter articles"
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 1,
                    mb: 2.5,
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

            {featured && (
                <Box sx={{ mb: 2 }}>
                    <ArticleCard article={featured} featured />
                </Box>
            )}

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
                {rest.map((article) => (
                    <ArticleCard key={article.slug} article={article} />
                ))}
            </Box>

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
        </PageShell>
    );
};

export default ArticlesPage;
