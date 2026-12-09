import { useMemo } from "react";
import {
    Box,
    Button,
    Link as MuiLink,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { Link as RouterLink } from "react-router";
import { RichText } from "@/Components/RichText";
import { ComparisonRateTable } from "./ComparisonRateTable";
import { bankRegistry, deriveCurrentFromHistory } from "@/banks";
import type { Article, ArticleBlock } from "@/data/articles";
import { NewProfile } from "@/types/profile";
import { todayISO } from "@/logic/dates";
import {
    accentAmber,
    accentGreen,
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";

const DEMO_PROFILE = NewProfile({
    Savings: 50_000,
    Age: 30,
    Salary: 5_000,
    Spending: 1_000,
    GiroTransactions: 3,
});

/** Used by the no-salary-credit article so optional salary bonuses do not apply. */
const NO_SALARY_PROFILE = NewProfile({
    Savings: 50_000,
    Age: 30,
});

export function headingId(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

const bodySx = {
    color: textColor,
    opacity: 0.82,
    fontSize: { xs: "0.92rem", sm: "0.97rem" },
    lineHeight: 1.8,
    mb: 2,
} as const;

const h2Sx = {
    color: textColor,
    fontWeight: 700,
    fontSize: { xs: "1.3rem", sm: "1.45rem" },
    lineHeight: 1.3,
    letterSpacing: "-0.01em",
    mt: 4.5,
    mb: 1.5,
    scrollMarginTop: "88px",
} as const;

const h3Sx = {
    color: textColor,
    fontWeight: 650,
    fontSize: { xs: "1.02rem", sm: "1.1rem" },
    mt: 3,
    mb: 1,
    scrollMarginTop: "88px",
} as const;

const tableHeadSx = {
    color: mutedColor,
    fontSize: "0.65rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    borderBottom: `1px solid ${borderColor}`,
    py: 1,
} as const;

const tableCellSx = {
    color: textColor,
    fontSize: "0.8rem",
    borderBottom: `1px solid ${borderColor}`,
    py: 1.1,
    verticalAlign: "top",
} as const;

const calloutTone = {
    info: primaryColor,
    tip: accentGreen,
    warning: accentAmber,
} as const;

const calloutIcon = {
    info: InfoOutlinedIcon,
    tip: LightbulbOutlinedIcon,
    warning: WarningAmberOutlinedIcon,
} as const;

function AccountRatesBlock({
    slugs,
    caption,
    profile = "default",
}: {
    slugs: string[];
    caption?: string;
    profile?: "default" | "no-salary";
}) {
    const rows = useMemo(() => {
        const demo = profile === "no-salary" ? NO_SALARY_PROFILE : DEMO_PROFILE;
        return slugs
                .map((slug) => {
                    const account = bankRegistry.getAccount(slug);
                    if (!account) return null;
                    const { interestFn } = deriveCurrentFromHistory(
                        account.history,
                    );
                    const result = interestFn(demo);
                    return {
                        slug,
                        name: account.name,
                        path: bankRegistry.getAccountPath(slug) ?? "/",
                        eir: result.toYearlyPercent(),
                        yearly: result.toYearly(),
                        conditions:
                            account.factors.length > 0
                                ? account.factors.join(", ")
                                : "No conditions",
                    };
                })
                .filter((row): row is NonNullable<typeof row> => row !== null)
                .sort((a, b) => b.eir - a.eir);
    }, [slugs, profile]);

    return (
        <Box sx={{ mb: 3 }}>
            <TableContainer
                component={Paper}
                sx={{
                    backgroundColor: surfaceColor,
                    border: `1px solid ${borderColor}`,
                    overflowX: "auto",
                }}
            >
                <Table
                    size="small"
                    aria-label="Savings account rates without salary credit"
                >
                    <TableHead>
                        <TableRow>
                            <TableCell sx={tableHeadSx}>Account</TableCell>
                            <TableCell
                                sx={{
                                    ...tableHeadSx,
                                    display: { xs: "none", md: "table-cell" },
                                }}
                            >
                                Conditions
                            </TableCell>
                            <TableCell align="right" sx={tableHeadSx}>
                                EIR
                            </TableCell>
                            <TableCell align="right" sx={tableHeadSx}>
                                Interest / year
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row.slug}>
                                <TableCell sx={tableCellSx}>
                                    <MuiLink
                                        component={RouterLink}
                                        to={row.path}
                                        sx={{
                                            color: textColor,
                                            fontWeight: 600,
                                            textDecoration: "none",
                                            "&:hover": { color: primaryColor },
                                        }}
                                    >
                                        {row.name}
                                    </MuiLink>
                                </TableCell>
                                <TableCell
                                    sx={{
                                        ...tableCellSx,
                                        color: mutedColor,
                                        fontSize: "0.76rem",
                                        display: { xs: "none", md: "table-cell" },
                                    }}
                                >
                                    {row.conditions}
                                </TableCell>
                                <TableCell
                                    align="right"
                                    sx={{
                                        ...tableCellSx,
                                        color: primaryColor,
                                        fontWeight: 700,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    {row.eir.toFixed(2)}%
                                </TableCell>
                                <TableCell
                                    align="right"
                                    sx={{ ...tableCellSx, whiteSpace: "nowrap" }}
                                >
                                    S${row.yearly.toFixed(0)}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            {caption && (
                <Typography
                    sx={{ color: mutedColor, fontSize: "0.72rem", mt: 1 }}
                >
                    {caption}
                </Typography>
            )}
        </Box>
    );
}

function RateChangesBlock({
    year,
    limit = 12,
    caption,
}: {
    year: number;
    limit?: number;
    caption?: string;
}) {
    const today = todayISO();
    const rows = useMemo(() => {
        const changes = bankRegistry.accounts.flatMap((account) =>
            account.history
                .filter(
                    (snapshot) =>
                        snapshot.effectiveDate.startsWith(String(year)) &&
                        snapshot.effectiveDate <= today,
                )
                .map((snapshot) => ({
                    account,
                    snapshot,
                })),
        );
        return changes
            .sort((a, b) =>
                b.snapshot.effectiveDate.localeCompare(a.snapshot.effectiveDate),
            )
            .slice(0, limit);
    }, [year, limit, today]);

    return (
        <Box sx={{ mb: 3 }}>
            <TableContainer
                component={Paper}
                sx={{
                    backgroundColor: surfaceColor,
                    border: `1px solid ${borderColor}`,
                    overflowX: "auto",
                }}
            >
                <Table size="small" aria-label={`Savings rate changes in ${year}`}>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={tableHeadSx}>Date</TableCell>
                            <TableCell sx={tableHeadSx}>Account</TableCell>
                            <TableCell sx={tableHeadSx}>What changed</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map(({ account, snapshot }, index) => {
                            const path =
                                bankRegistry.getAccountPath(account.slug) ?? "/";
                            return (
                                <TableRow key={`${account.slug}-${index}`}>
                                    <TableCell
                                        sx={{
                                            ...tableCellSx,
                                            whiteSpace: "nowrap",
                                            color: mutedColor,
                                            fontSize: "0.74rem",
                                        }}
                                    >
                                        {snapshot.effectiveDate}
                                    </TableCell>
                                    <TableCell sx={tableCellSx}>
                                        <MuiLink
                                            component={RouterLink}
                                            to={path}
                                            sx={{
                                                color: textColor,
                                                fontWeight: 600,
                                                textDecoration: "none",
                                                "&:hover": { color: primaryColor },
                                            }}
                                        >
                                            {account.name}
                                        </MuiLink>
                                    </TableCell>
                                    <TableCell
                                        sx={{
                                            ...tableCellSx,
                                            whiteSpace: "pre-line",
                                            fontSize: "0.76rem",
                                        }}
                                    >
                                        {snapshot.changeSummary}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
            {caption && (
                <Typography
                    sx={{ color: mutedColor, fontSize: "0.72rem", mt: 1 }}
                >
                    {caption}
                </Typography>
            )}
        </Box>
    );
}

function Block({
    block,
    article,
}: {
    block: ArticleBlock;
    article?: Article;
}) {
    switch (block.kind) {
        case "p":
            return (
                <Typography component="p" sx={bodySx}>
                    <RichText text={block.text} />
                </Typography>
            );
        case "h2":
            return (
                <Typography
                    component="h2"
                    id={headingId(block.text)}
                    sx={h2Sx}
                >
                    {block.text}
                </Typography>
            );
        case "h3":
            return (
                <Typography component="h3" sx={h3Sx}>
                    {block.text}
                </Typography>
            );
        case "ul":
            return (
                <Box
                    component="ul"
                    sx={{
                        color: textColor,
                        opacity: 0.82,
                        fontSize: { xs: "0.9rem", sm: "0.95rem" },
                        lineHeight: 1.75,
                        pl: 2.5,
                        mb: 2.5,
                    }}
                >
                    {block.items.map((item) => (
                        <li key={item} style={{ marginBottom: 6 }}>
                            <RichText text={item} />
                        </li>
                    ))}
                </Box>
            );
        case "ol":
            return (
                <Box
                    component="ol"
                    sx={{
                        color: textColor,
                        opacity: 0.82,
                        fontSize: { xs: "0.9rem", sm: "0.95rem" },
                        lineHeight: 1.75,
                        pl: 2.5,
                        mb: 2.5,
                    }}
                >
                    {block.items.map((item) => (
                        <li key={item} style={{ marginBottom: 6 }}>
                            <RichText text={item} />
                        </li>
                    ))}
                </Box>
            );
        case "callout": {
            const tone = block.tone ?? "info";
            const color = calloutTone[tone];
            const Icon = calloutIcon[tone];
            return (
                <Paper
                    sx={{
                        p: { xs: 1.75, sm: 2 },
                        mb: 3,
                        backgroundColor: `${color}0d`,
                        border: `1px solid ${color}30`,
                        borderLeft: `3px solid ${color}`,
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
                        <Icon sx={{ color, fontSize: 17 }} />
                        <Typography
                            sx={{
                                color: textColor,
                                fontWeight: 700,
                                fontSize: "0.92rem",
                            }}
                        >
                            {block.title}
                        </Typography>
                    </Box>
                    <Typography
                        sx={{
                            color: textColor,
                            opacity: 0.8,
                            fontSize: "0.85rem",
                            lineHeight: 1.7,
                        }}
                    >
                        <RichText text={block.text} />
                    </Typography>
                </Paper>
            );
        }
        case "table":
            return (
                <Box sx={{ mb: 3 }}>
                    <TableContainer
                        component={Paper}
                        sx={{
                            backgroundColor: surfaceColor,
                            border: `1px solid ${borderColor}`,
                            overflowX: "auto",
                        }}
                    >
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    {block.headers.map((header) => (
                                        <TableCell key={header} sx={tableHeadSx}>
                                            {header}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {block.rows.map((row, rowIndex) => (
                                    <TableRow key={rowIndex}>
                                        {row.map((cell, cellIndex) => (
                                            <TableCell
                                                key={cellIndex}
                                                sx={{
                                                    ...tableCellSx,
                                                    fontWeight:
                                                        cellIndex === 0 ? 600 : 400,
                                                    whiteSpace: "pre-line",
                                                }}
                                            >
                                                <RichText text={cell} />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    {block.caption && (
                        <Typography
                            sx={{
                                color: mutedColor,
                                fontSize: "0.72rem",
                                mt: 1,
                            }}
                        >
                            {block.caption}
                        </Typography>
                    )}
                </Box>
            );
        case "accountRates":
            return (
                <AccountRatesBlock
                    slugs={block.slugs}
                    caption={block.caption}
                    profile={block.profile}
                />
            );
        case "rateChanges":
            return (
                <RateChangesBlock
                    year={block.year}
                    limit={block.limit}
                    caption={block.caption}
                />
            );
        case "comparisonRates":
            if (!article?.comparison) return null;
            return (
                <ComparisonRateTable
                    title={article.title}
                    comparison={article.comparison}
                />
            );
        case "accountLinks": {
            const accounts = block.slugs
                .map((slug) => bankRegistry.getAccount(slug))
                .filter(
                    (account): account is NonNullable<typeof account> =>
                        account !== undefined,
                )
                .map((account) => ({
                    name: account.name,
                    path: bankRegistry.getAccountPath(account.slug) ?? "/",
                }));
            if (accounts.length === 0) return null;
            return (
                <Typography component="p" sx={bodySx}>
                    {block.intro ?? "Full rate history and conditions:"}{" "}
                    {accounts.map((account, index) => (
                        <Box component="span" key={account.path}>
                            {index > 0
                                ? index === accounts.length - 1
                                    ? " and "
                                    : ", "
                                : null}
                            <MuiLink
                                component={RouterLink}
                                to={account.path}
                                sx={{ color: primaryColor }}
                            >
                                {account.name}
                            </MuiLink>
                        </Box>
                    ))}
                    .
                </Typography>
            );
        }
        case "cta":
            return (
                <Paper
                    sx={{
                        mt: 4,
                        mb: 3,
                        p: { xs: 2, sm: 2.5 },
                        textAlign: "center",
                        backgroundColor: `${primaryColor}0d`,
                        border: `1px solid ${primaryColor}35`,
                    }}
                >
                    <Typography
                        sx={{
                            color: textColor,
                            fontWeight: 700,
                            fontSize: { xs: "1.05rem", sm: "1.2rem" },
                            mb: 0.75,
                        }}
                    >
                        {block.title}
                    </Typography>
                    <Typography
                        sx={{
                            color: textColor,
                            opacity: 0.7,
                            fontSize: "0.85rem",
                            lineHeight: 1.65,
                            mb: 2,
                        }}
                    >
                        <RichText text={block.text} />
                    </Typography>
                    <Button
                        component={RouterLink}
                        to={block.to}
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
                        {block.label}
                    </Button>
                </Paper>
            );
    }
}

/** Render article blocks, with the optional article for comparison sections. */
export const ContentBlocks = ({
    blocks,
    article,
}: {
    blocks: ArticleBlock[];
    article?: Article;
}) => (
    <Box>
        {blocks.map((block, index) => (
            <Block
                key={`${block.kind}-${index}`}
                block={block}
                article={article}
            />
        ))}
    </Box>
);

export const ArticleBody = ({ article }: { article: Article }) => (
    <ContentBlocks blocks={article.blocks} article={article} />
);

/** H2 anchors for a block list, used by the contents rail. */
export function contentSections(
    blocks: ArticleBlock[],
): { id: string; text: string }[] {
    return blocks
        .filter(
            (block): block is Extract<ArticleBlock, { kind: "h2" }> =>
                block.kind === "h2",
        )
        .map((block) => ({ id: headingId(block.text), text: block.text }));
}

export function articleSections(article: Article): { id: string; text: string }[] {
    return contentSections(article.blocks);
}
