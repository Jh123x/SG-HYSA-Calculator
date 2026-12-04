import { useMemo } from "react";
import { useParams } from "react-router";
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
import { Link as RouterLink } from "react-router";
import { ArticleBody, articleSections } from "@/Components/ArticleBody";
import { PageMeta, PageShell } from "@/Components/PageShell";
import { RichText } from "@/Components/RichText";
import { CATEGORY_STYLE, formatArticleDate } from "@/Components/ArticleCard";
import { NotFoundPage } from "./NotFoundPage";
import {
    ARTICLE_CATEGORY_LABELS,
    articlePath,
    getArticle,
    type Article,
} from "@/data/articles";
import { scrollToElement } from "@/Components/scrollToElement";
import { useSeo } from "@/seo/useSeo";
import { buildArticleStructuredData } from "@/seo/site";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";

const ArticleView = ({ article }: { article: Article }) => {
    const sections = useMemo(() => articleSections(article), [article]);
    const style = CATEGORY_STYLE[article.category];

    const structuredData = useMemo(
        () =>
            buildArticleStructuredData({
                title: article.title,
                description: article.description,
                path: articlePath(article.slug),
                datePublished: article.publishedAt,
                dateModified: article.updatedAt,
                section: ARTICLE_CATEGORY_LABELS[article.category],
                keywords: article.keywords,
                faqEntries: article.faq,
            }),
        [article],
    );

    useSeo({
        title: article.seoTitle,
        description: article.description,
        path: articlePath(article.slug),
        ogType: "article",
        structuredData,
    });

    return (
        <PageShell
            eyebrow={ARTICLE_CATEGORY_LABELS[article.category]}
            title={article.title}
            description={article.description}
            meta={
                <>
                    <PageMeta>
                        By{" "}
                        <MuiLink
                            href="https://jh123x.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                                color: primaryColor,
                                textDecoration: "none",
                                "&:hover": { textDecoration: "underline" },
                            }}
                        >
                            Jh123x
                        </MuiLink>
                    </PageMeta>
                    <PageMeta>
                        Published {formatArticleDate(article.publishedAt)}
                    </PageMeta>
                    {article.updatedAt !== article.publishedAt && (
                        <PageMeta>
                            Updated {formatArticleDate(article.updatedAt)}
                        </PageMeta>
                    )}
                    <PageMeta>{article.readingMinutes} min read</PageMeta>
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
                        to="/articles"
                        variant="outlined"
                        startIcon={<ArrowBackIcon />}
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
                        All articles
                    </Button>
                </>
            }
            breadcrumbs={[
                { label: "Calculator", to: "/" },
                { label: "Articles", to: "/articles" },
                { label: ARTICLE_CATEGORY_LABELS[article.category] },
            ]}
        >
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "minmax(0, 1fr)",
                        md: "minmax(0, 1fr) 250px",
                    },
                    gap: { xs: 2, md: 4 },
                    alignItems: "start",
                }}
            >
                <Box
                    data-walkthrough="article-content"
                    sx={{ minWidth: 0, maxWidth: 820 }}
                >
                    <Box
                        component="nav"
                        aria-label="On this page"
                        sx={{
                            display: { xs: "flex", md: "none" },
                            gap: 0.75,
                            overflowX: "auto",
                            pb: 1,
                            mb: 2,
                            mx: -0.5,
                            px: 0.5,
                            scrollbarWidth: "none",
                            "&::-webkit-scrollbar": { display: "none" },
                        }}
                    >
                        {sections.map((section) => (
                            <Chip
                                key={section.id}
                                label={section.text}
                                size="small"
                                variant="outlined"
                                onClick={() => {
                                    const element = document.getElementById(
                                        section.id,
                                    );
                                    if (element) scrollToElement(element);
                                }}
                                sx={{
                                    flexShrink: 0,
                                    height: 26,
                                    color: textColor,
                                    borderColor: `${textColor}25`,
                                    fontSize: "0.72rem",
                                    "&:hover": {
                                        borderColor: primaryColor,
                                        backgroundColor: `${primaryColor}12`,
                                    },
                                }}
                            />
                        ))}
                    </Box>
                    <ArticleBody article={article} />

                    {article.faq && article.faq.length > 0 && (
                        <Box
                            component="section"
                            id="faq"
                            data-walkthrough="article-faq"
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
                            {article.faq.map((entry) => (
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
                                Enter your balance and profile to rank every
                                tracked account.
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
                </Box>

                <Box
                    component="nav"
                    aria-label="On this page"
                    sx={{
                        display: { xs: "none", md: "block" },
                        position: "sticky",
                        top: 24,
                        alignSelf: "start",
                        borderLeft: `1px solid ${borderColor}`,
                        pl: 2,
                    }}
                >
                    <Typography
                        sx={{
                            color: mutedColor,
                            fontSize: "0.66rem",
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            mb: 1,
                        }}
                    >
                        On this page
                    </Typography>
                    {sections.map((section) => (
                        <Typography
                            key={section.id}
                            component="button"
                            onClick={() => {
                                const element = document.getElementById(
                                    section.id,
                                );
                                if (element) scrollToElement(element);
                            }}
                            sx={{
                                display: "block",
                                width: "100%",
                                textAlign: "left",
                                border: 0,
                                background: "none",
                                cursor: "pointer",
                                color: textColor,
                                opacity: 0.66,
                                fontSize: "0.78rem",
                                lineHeight: 1.45,
                                py: 0.5,
                                px: 0,
                                "&:hover": {
                                    color: primaryColor,
                                    opacity: 1,
                                },
                            }}
                        >
                            {section.text}
                        </Typography>
                    ))}
                    {article.faq && article.faq.length > 0 && (
                        <Typography
                            component="button"
                            onClick={() => {
                                const element = document.getElementById("faq");
                                if (element) scrollToElement(element);
                            }}
                            sx={{
                                display: "block",
                                width: "100%",
                                textAlign: "left",
                                border: 0,
                                background: "none",
                                cursor: "pointer",
                                color: textColor,
                                opacity: 0.66,
                                fontSize: "0.78rem",
                                lineHeight: 1.45,
                                py: 0.5,
                                px: 0,
                                "&:hover": {
                                    color: primaryColor,
                                    opacity: 1,
                                },
                            }}
                        >
                            Frequently asked questions
                        </Typography>
                    )}
                </Box>
            </Box>
        </PageShell>
    );
};

export const ArticlePage = () => {
    const { slug = "" } = useParams<{ slug: string }>();
    const article = getArticle(slug);
    if (!article) return <NotFoundPage />;
    return <ArticleView article={article} />;
};

export default ArticlePage;
