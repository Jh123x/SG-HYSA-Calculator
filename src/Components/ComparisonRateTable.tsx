import { useMemo } from "react";
import { Link as RouterLink } from "react-router";
import {
    Box,
    Chip,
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
import { bankRegistry } from "@/banks";
import { deriveCurrentFromHistory } from "@/banks/core/current_rate";
import type { ArticleComparison } from "@/data/articles";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    TABLE_CELL_SX,
    TABLE_HEAD_SX,
    textColor,
} from "@/consts/theme";

interface ComparisonRateTableProps {
    title: string;
    comparison: ArticleComparison;
}

interface ComparisonRow {
    slug: string;
    name: string;
    bankName: string;
    path: string;
    conditions: string;
    results: { eir: number; yearly: number }[];
}

/**
 * Live side-by-side EIR table for a comparison article.
 *
 * Every number comes from the bank registry and the same interest functions
 * the calculator uses, so a rate change updates the table without editing the
 * comparison copy. The best EIR in each profile column is highlighted.
 */
export function ComparisonRateTable({
    title,
    comparison,
}: ComparisonRateTableProps) {
    const rows = useMemo<ComparisonRow[]>(
        () =>
            comparison.accountSlugs
                .map((slug) => {
                    const account = bankRegistry.getAccount(slug);
                    if (!account) return null;
                    const institution =
                        bankRegistry.getInstitutionForAccount(slug);
                    const { interestFn } =
                        deriveCurrentFromHistory(account.history);

                    return {
                        slug,
                        name: account.name,
                        bankName: institution?.name ?? "",
                        path: bankRegistry.getAccountPath(slug) ?? "/",
                        conditions:
                            account.factors.length > 0
                                ? account.factors.join(", ")
                                : "No conditions",
                        results: comparison.profiles.map(({ profile }) => {
                            const result = interestFn(profile);
                            return {
                                eir: result.toYearlyPercent(),
                                yearly: result.toYearly(),
                            };
                        }),
                    };
                })
                .filter((row): row is ComparisonRow => row !== null),
        [comparison],
    );

    if (rows.length === 0) return null;

    const bestByProfile = comparison.profiles.map((_, index) =>
        Math.max(...rows.map((row) => row.results[index]?.eir ?? 0)),
    );

    return (
        <Box component="section" aria-label="Side-by-side interest rates">
            <Typography
                component="h2"
                sx={{
                    color: textColor,
                    fontWeight: 700,
                    fontSize: { xs: "1.3rem", sm: "1.45rem" },
                    mb: 0.5,
                }}
            >
                Rates side by side
            </Typography>
            <Typography
                sx={{ color: mutedColor, fontSize: "0.82rem", mb: 1.5 }}
            >
                Illustrative EIR and yearly interest for the profiles below,
                using each account&apos;s current rate snapshot. The best EIR in
                each column is highlighted.
            </Typography>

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
                    aria-label={`${title} interest rate comparison`}
                >
                    <TableHead>
                        <TableRow>
                            <TableCell
                                sx={{
                                    ...TABLE_HEAD_SX,
                                    verticalAlign: "bottom",
                                    minWidth: 150,
                                }}
                            >
                                Account
                            </TableCell>
                            {comparison.profiles.map((profile) => (
                                <TableCell
                                    key={profile.label}
                                    align="right"
                                    sx={{
                                        ...TABLE_HEAD_SX,
                                        verticalAlign: "bottom",
                                        minWidth: 150,
                                    }}
                                >
                                    {profile.label}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row.slug}>
                                <TableCell sx={TABLE_CELL_SX}>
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
                                    <Typography
                                        sx={{
                                            color: mutedColor,
                                            fontSize: "0.68rem",
                                            mt: 0.25,
                                        }}
                                    >
                                        {row.bankName}
                                    </Typography>
                                    <Chip
                                        label={row.conditions}
                                        size="small"
                                        variant="outlined"
                                        sx={{
                                            mt: 0.5,
                                            height: 20,
                                            maxWidth: "100%",
                                            color: mutedColor,
                                            borderColor: `${textColor}25`,
                                            fontSize: "0.6rem",
                                            "& .MuiChip-label": {
                                                display: "block",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            },
                                        }}
                                    />
                                </TableCell>
                                {row.results.map((result, index) => {
                                    const isBest =
                                        result.eir === bestByProfile[index];
                                    return (
                                        <TableCell
                                            key={`${row.slug}-${index}`}
                                            align="right"
                                            sx={TABLE_CELL_SX}
                                        >
                                            <Typography
                                                sx={{
                                                    color: isBest
                                                        ? primaryColor
                                                        : textColor,
                                                    fontWeight: isBest
                                                        ? 700
                                                        : 600,
                                                    fontSize: "0.9rem",
                                                    lineHeight: 1.2,
                                                }}
                                            >
                                                {result.eir.toFixed(2)}%
                                            </Typography>
                                            <Typography
                                                sx={{
                                                    color: mutedColor,
                                                    fontSize: "0.68rem",
                                                    mt: 0.25,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                S$
                                                {result.yearly.toFixed(0)}/yr
                                            </Typography>
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ mt: 1 }}>
                {comparison.profiles.map((profile) => (
                    <Typography
                        key={profile.label}
                        sx={{
                            color: mutedColor,
                            fontSize: "0.7rem",
                            lineHeight: 1.6,
                        }}
                    >
                        <Box
                            component="span"
                            sx={{ color: textColor, fontWeight: 700 }}
                        >
                            {profile.label}
                        </Box>
                        {": "}
                        {profile.note}
                    </Typography>
                ))}
            </Box>
        </Box>
    );
}
