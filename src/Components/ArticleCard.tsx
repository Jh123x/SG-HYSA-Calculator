import { Box, Chip, Paper, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import UpdateOutlinedIcon from "@mui/icons-material/UpdateOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import { Link as RouterLink } from "react-router";
import {
    accentAmber,
    accentGreen,
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";
import {
    ARTICLE_CATEGORY_LABELS,
    articlePath,
    type Article,
    type ArticleCategory,
} from "@/data/articles";

export const CATEGORY_STYLE: Record<
    ArticleCategory,
    { color: string; icon: typeof MenuBookOutlinedIcon }
> = {
    explainer: { color: primaryColor, icon: MenuBookOutlinedIcon },
    "rate-watch": { color: accentAmber, icon: UpdateOutlinedIcon },
    data: { color: accentGreen, icon: InsightsOutlinedIcon },
};

export function formatArticleDate(iso: string): string {
    return new Date(`${iso}T00:00:00`).toLocaleDateString("en-SG", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export const ArticleCard = ({
    article,
    featured = false,
}: {
    article: Article;
    featured?: boolean;
}) => {
    const style = CATEGORY_STYLE[article.category];
    const Icon = style.icon;

    return (
        <Paper
            component={RouterLink}
            to={articlePath(article.slug)}
            sx={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                p: { xs: 2, sm: 2.5 },
                pr: featured ? { xs: 2, sm: 2.5, md: 20 } : { xs: 2, sm: 2.5 },
                borderRadius: 3,
                border: `1px solid ${borderColor}`,
                backgroundColor: surfaceColor,
                textDecoration: "none",
                overflow: "hidden",
                transition: "border-color 0.18s ease, transform 0.18s ease",
                "&:hover": {
                    borderColor: `${primaryColor}66`,
                    transform: "translateY(-2px)",
                },
                "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: `linear-gradient(90deg, ${style.color}, transparent 80%)`,
                },
            }}
        >
            {featured && (
                <Box
                    aria-hidden="true"
                    sx={{
                        display: { xs: "none", md: "flex" },
                        position: "absolute",
                        top: 20,
                        right: 20,
                        bottom: 20,
                        width: 140,
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 1.25,
                        borderRadius: 2,
                        backgroundColor: `${style.color}0a`,
                        border: `1px solid ${style.color}25`,
                    }}
                >
                    <Icon sx={{ fontSize: 46, color: style.color, opacity: 0.6 }} />
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "flex-end",
                            gap: 0.5,
                            height: 24,
                            opacity: 0.55,
                        }}
                    >
                        {[8, 14, 20, 12, 24].map((height, index) => (
                            <Box
                                key={index}
                                sx={{
                                    width: 5,
                                    height,
                                    borderRadius: 0.5,
                                    backgroundColor: style.color,
                                }}
                            />
                        ))}
                    </Box>
                </Box>
            )}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    flexWrap: "wrap",
                    mb: 1.5,
                }}
            >
                <Chip
                    icon={<Icon sx={{ fontSize: "14px !important" }} />}
                    label={ARTICLE_CATEGORY_LABELS[article.category]}
                    size="small"
                    sx={{
                        height: 22,
                        color: style.color,
                        borderColor: `${style.color}55`,
                        backgroundColor: `${style.color}12`,
                        fontSize: "0.64rem",
                        fontWeight: 700,
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                        "& .MuiChip-label": { px: 0.75 },
                        "& .MuiChip-icon": { color: style.color, ml: 0.75 },
                    }}
                    variant="outlined"
                />
                <Typography sx={{ color: mutedColor, fontSize: "0.68rem" }}>
                    {formatArticleDate(article.updatedAt)}
                </Typography>
                <Typography sx={{ color: mutedColor, fontSize: "0.68rem" }}>
                    · {article.readingMinutes} min read
                </Typography>
            </Box>

            <Typography
                component={featured ? "h2" : "h3"}
                sx={{
                    color: textColor,
                    fontWeight: 700,
                    fontSize: featured
                        ? { xs: "1.3rem", sm: "1.55rem" }
                        : { xs: "1.02rem", sm: "1.1rem" },
                    lineHeight: 1.25,
                    letterSpacing: "-0.01em",
                    mb: 1,
                }}
            >
                {article.title}
            </Typography>

            <Typography
                sx={{
                    color: textColor,
                    opacity: 0.68,
                    fontSize: featured ? "0.9rem" : "0.82rem",
                    lineHeight: 1.6,
                    mb: 2,
                }}
            >
                {article.summary}
            </Typography>

            <Box
                sx={{
                    mt: "auto",
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    color: style.color,
                    fontSize: "0.76rem",
                    fontWeight: 600,
                }}
            >
                Read article
                <ArrowForwardIcon sx={{ fontSize: 15 }} />
            </Box>
        </Paper>
    );
};
