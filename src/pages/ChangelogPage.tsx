import { useMemo } from "react";
import { Box, Button } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link as RouterLink } from "react-router";
import { formatArticleDate } from "@/Components/ArticleCard";
import { ChangelogTimeline } from "@/Components/ChangelogTimeline";
import { PageMeta, PageShell } from "@/Components/PageShell";
import { CHANGELOG_ENTRIES, latestChangelogDate } from "@/data/changelog";
import { useSeo } from "@/seo/useSeo";
import { changelogSeo } from "@/seo/routes";
import { primaryColor, textColor } from "@/consts/theme";

/**
 * Dedicated changelog at `/changelog`.
 *
 * The full feature history lives here; the articles page and the HYSA guide
 * link to it instead of embedding the timeline.
 */
export const ChangelogPage = () => {
    const latest = latestChangelogDate();

    const seo = useMemo(() => changelogSeo(latest), [latest]);
    useSeo(seo);

    return (
        <PageShell
            eyebrow="Changelog"
            title="Calculator changelog"
            description="Every feature shipped to the SG HYSA Calculator, newest first and dated by the day it merged into main. Bank rate changes are tracked separately in the rate history."
            meta={
                <>
                    <PageMeta>{CHANGELOG_ENTRIES.length} updates</PageMeta>
                    <PageMeta>Latest {formatArticleDate(latest)}</PageMeta>
                    <PageMeta>Every entry links to its pull request</PageMeta>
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
                        Browse articles
                    </Button>
                </>
            }
            breadcrumbs={[
                { label: "Calculator", to: "/" },
                { label: "Changelog" },
            ]}
        >
            <Box sx={{ maxWidth: 900 }}>
                <ChangelogTimeline />
            </Box>
        </PageShell>
    );
};

export default ChangelogPage;
