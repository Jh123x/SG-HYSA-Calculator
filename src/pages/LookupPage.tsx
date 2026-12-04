import { useMemo, useRef, useState } from "react";
import {
    Box,
    Button,
    Chip,
    IconButton,
    InputAdornment,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import SavingsOutlinedIcon from "@mui/icons-material/SavingsOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutlineOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import { Link as RouterLink } from "react-router";
import { PageMeta, PageShell } from "@/Components/PageShell";
import { ARTICLES } from "@/data/articles";
import { FULL_FAQ } from "@/data/faq";
import { bankRegistry } from "@/banks";
import {
    lookup,
    POPULAR_LOOKUPS,
    type LookupCategory,
    type LookupResult,
} from "@/logic/lookup";
import { useSeo } from "@/seo/useSeo";
import {
    LOOKUP_DESCRIPTION,
    LOOKUP_TITLE,
    buildPageStructuredData,
} from "@/seo/site";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";

const GROUPS: {
    category: LookupCategory;
    label: string;
    icon: typeof SearchIcon;
}[] = [
    { category: "account", label: "Accounts", icon: SavingsOutlinedIcon },
    { category: "bank", label: "Banks", icon: AccountBalanceOutlinedIcon },
    { category: "article", label: "Articles", icon: ArticleOutlinedIcon },
    { category: "faq", label: "FAQ answers", icon: HelpOutlineIcon },
    { category: "page", label: "Pages", icon: LinkOutlinedIcon },
];

export const LookupPage = () => {
    const [query, setQuery] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    const structuredData = useMemo(
        () =>
            buildPageStructuredData({
                title: LOOKUP_TITLE,
                description: LOOKUP_DESCRIPTION,
                path: "/lookup",
            }),
        [],
    );

    useSeo({
        title: LOOKUP_TITLE,
        description: LOOKUP_DESCRIPTION,
        path: "/lookup",
        structuredData,
    });

    const results = useMemo(() => lookup(query), [query]);
    const byCategory = useMemo(() => {
        const groups = new Map<LookupCategory, LookupResult[]>();
        for (const result of results) {
            const list = groups.get(result.category) ?? [];
            list.push(result);
            groups.set(result.category, list);
        }
        return groups;
    }, [results]);

    const total = results.length;
    const orderedGroups = GROUPS.map((group) => ({
        ...group,
        items: byCategory.get(group.category) ?? [],
    }))
        .filter((group) => group.items.length > 0)
        .sort((a, b) => b.items[0].score - a.items[0].score);

    return (
        <PageShell
            eyebrow="Lookup"
            title="Find a rate, account or answer"
            description="Search across every savings account, bank, article and FAQ answer on the site. Start with a bank name, a condition like “no salary credit”, or a question like “SDIC”."
            meta={
                <>
                    <PageMeta>
                        {bankRegistry.accounts.length} accounts ·{" "}
                        {bankRegistry.institutions.length} banks
                    </PageMeta>
                    <PageMeta>{ARTICLES.length} articles</PageMeta>
                    <PageMeta>{FULL_FAQ.length} FAQ answers</PageMeta>
                </>
            }
            actions={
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
            }
            breadcrumbs={[
                { label: "Calculator", to: "/" },
                { label: "Lookup" },
            ]}
        >
            <Box sx={{ maxWidth: 900 }}>
                <TextField
                    data-walkthrough="lookup-input"
                    inputRef={inputRef}
                    fullWidth
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search accounts, banks, articles or FAQs"
                    aria-label="Look up savings account information"
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon
                                        sx={{ color: mutedColor, fontSize: 20 }}
                                    />
                                </InputAdornment>
                            ),
                            endAdornment: query ? (
                                <InputAdornment position="end">
                                    <IconButton
                                        aria-label="Clear search"
                                        size="small"
                                        onClick={() => {
                                            setQuery("");
                                            inputRef.current?.focus();
                                        }}
                                        sx={{ color: mutedColor }}
                                    >
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            ) : undefined,
                            sx: {
                                backgroundColor: surfaceColor,
                                borderRadius: 2.5,
                                fontSize: "0.95rem",
                                height: 56,
                                "& fieldset": {
                                    borderColor: `${textColor}22`,
                                },
                                "&:hover fieldset": {
                                    borderColor: `${textColor}40`,
                                },
                                "&.Mui-focused fieldset": {
                                    borderColor: primaryColor,
                                },
                            },
                        },
                    }}
                />

                {query.trim().length === 0 ? (
                    <Box sx={{ mt: 3 }}>
                        <Typography
                            sx={{
                                color: mutedColor,
                                fontSize: "0.68rem",
                                fontWeight: 700,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                mb: 1,
                            }}
                        >
                            Popular lookups
                        </Typography>
                        <Box
                            sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 1,
                            }}
                        >
                            {POPULAR_LOOKUPS.map((term) => (
                                <Chip
                                    key={term}
                                    label={term}
                                    onClick={() => {
                                        setQuery(term);
                                        inputRef.current?.focus();
                                    }}
                                    variant="outlined"
                                    sx={{
                                        color: textColor,
                                        borderColor: `${textColor}25`,
                                        fontWeight: 500,
                                        "&:hover": {
                                            borderColor: primaryColor,
                                            backgroundColor: `${primaryColor}12`,
                                        },
                                    }}
                                />
                            ))}
                        </Box>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "repeat(2, minmax(0, 1fr))",
                                },
                                gap: 1.5,
                                mt: 3,
                            }}
                        >
                            {[
                                {
                                    to: "/high-yield-savings-account-singapore",
                                    title: "Read the HYSA guide",
                                    text: "How the accounts work and which one fits your profile.",
                                },
                                {
                                    to: "/articles",
                                    title: "Browse articles",
                                    text: "Explainers and dated rate updates.",
                                },
                                {
                                    to: "/history",
                                    title: "Check rate history",
                                    text: "See every dated change for an account.",
                                },
                                {
                                    to: "/faq",
                                    title: "Read the FAQ",
                                    text: "EIR, bonus conditions, SDIC and fees.",
                                },
                            ].map((item) => (
                                <Paper
                                    key={item.to}
                                    component={RouterLink}
                                    to={item.to}
                                    sx={{
                                        p: 2,
                                        textDecoration: "none",
                                        backgroundColor: surfaceColor,
                                        border: `1px solid ${borderColor}`,
                                        borderRadius: 2.5,
                                        "&:hover": {
                                            borderColor: `${primaryColor}55`,
                                        },
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            color: textColor,
                                            fontWeight: 650,
                                            fontSize: "0.9rem",
                                            mb: 0.35,
                                        }}
                                    >
                                        {item.title}
                                    </Typography>
                                    <Typography
                                        sx={{
                                            color: mutedColor,
                                            fontSize: "0.78rem",
                                            lineHeight: 1.5,
                                        }}
                                    >
                                        {item.text}
                                    </Typography>
                                </Paper>
                            ))}
                        </Box>
                    </Box>
                ) : (
                    <Box sx={{ mt: 2.5 }}>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1,
                                mb: 1.5,
                            }}
                        >
                            <Typography
                                sx={{
                                    color: mutedColor,
                                    fontSize: "0.75rem",
                                }}
                            >
                                {total} result{total === 1 ? "" : "s"} for “{query.trim()}”
                            </Typography>
                            <Button
                                size="small"
                                onClick={() => setQuery("")}
                                sx={{
                                    color: primaryColor,
                                    textTransform: "none",
                                    fontSize: "0.75rem",
                                    minWidth: 0,
                                }}
                            >
                                Clear
                            </Button>
                        </Box>

                        {total === 0 && (
                            <Paper
                                sx={{
                                    p: 3,
                                    textAlign: "center",
                                    backgroundColor: surfaceColor,
                                    border: `1px solid ${borderColor}`,
                                }}
                            >
                                <Typography
                                    sx={{
                                        color: textColor,
                                        fontWeight: 600,
                                        mb: 0.5,
                                    }}
                                >
                                    No match for “{query.trim()}”
                                </Typography>
                                <Typography
                                    sx={{ color: mutedColor, fontSize: "0.85rem" }}
                                >
                                    Try a bank name, an account name, or a
                                    question like “SDIC” or “EIR”.
                                </Typography>
                            </Paper>
                        )}

                        {orderedGroups.map(({ category, label, icon: Icon, items }) => {
                            return (
                                <Box
                                    key={category}
                                    data-walkthrough={`lookup-group-${category}`}
                                    sx={{ mb: 2.5 }}
                                >
                                    <Typography
                                        sx={{
                                            color: mutedColor,
                                            fontSize: "0.66rem",
                                            fontWeight: 700,
                                            letterSpacing: "0.08em",
                                            textTransform: "uppercase",
                                            mb: 0.75,
                                        }}
                                    >
                                        {label} · {items.length}
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 0.75,
                                        }}
                                    >
                                        {items.map((result) => (
                                            <Paper
                                                key={result.id}
                                                component={RouterLink}
                                                to={result.path}
                                                data-walkthrough={`lookup-result-${result.category}`}
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 1.25,
                                                    p: 1.5,
                                                    textDecoration: "none",
                                                    backgroundColor: surfaceColor,
                                                    border: `1px solid ${borderColor}`,
                                                    borderRadius: 2,
                                                    "&:hover": {
                                                        borderColor: `${primaryColor}55`,
                                                        backgroundColor: `${primaryColor}08`,
                                                    },
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        width: 32,
                                                        height: 32,
                                                        borderRadius: 1.5,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        backgroundColor: `${primaryColor}12`,
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    <Icon
                                                        sx={{
                                                            color: primaryColor,
                                                            fontSize: 17,
                                                        }}
                                                    />
                                                </Box>
                                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                                    <Typography
                                                        sx={{
                                                            color: textColor,
                                                            fontWeight: 600,
                                                            fontSize: "0.88rem",
                                                            lineHeight: 1.35,
                                                        }}
                                                    >
                                                        {result.title}
                                                    </Typography>
                                                    <Typography
                                                        sx={{
                                                            color: mutedColor,
                                                            fontSize: "0.76rem",
                                                            lineHeight: 1.45,
                                                            display: "-webkit-box",
                                                            WebkitLineClamp: 2,
                                                            WebkitBoxOrient: "vertical",
                                                            overflow: "hidden",
                                                        }}
                                                    >
                                                        {result.subtitle}
                                                    </Typography>
                                                </Box>
                                                <ArrowForwardIcon
                                                    sx={{
                                                        color: mutedColor,
                                                        fontSize: 16,
                                                        flexShrink: 0,
                                                    }}
                                                />
                                            </Paper>
                                        ))}
                                    </Box>
                                </Box>
                            );
                        })}
                    </Box>
                )}
            </Box>
        </PageShell>
    );
};

export default LookupPage;
