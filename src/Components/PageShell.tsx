import type { ReactNode } from "react";
import { Box, Chip, Link as MuiLink, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import {
    bgColor,
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";
import { PAGE_MAX_WIDTH } from "@/consts/layout";

export interface PageBreadcrumb {
    label: string;
    to?: string;
}

interface PageShellProps {
    title: string;
    description?: ReactNode;
    eyebrow?: string;
    meta?: ReactNode;
    actions?: ReactNode;
    breadcrumbs?: PageBreadcrumb[];
    children: ReactNode;
    /** Maximum width of the hero. The reading column stays narrower. */
    maxWidth?: number;
    /**
     * Let the body use the hero's full width instead of the narrower reading
     * column. Use it for card grids, never for prose.
     */
    wideContent?: boolean;
}

/**
 * Shared shell for document-style pages (FAQ, guide, articles).
 *
 * The calculator is full-width with a 48px gutter; document pages used to sit
 * in a narrow, centred `Container`, which made them feel like a different
 * product. This shell keeps the hero on the same gutter as the calculator and
 * constrains only the reading column.
 */
export const PageShell = ({
    title,
    description,
    eyebrow,
    meta,
    actions,
    breadcrumbs,
    children,
    maxWidth = PAGE_MAX_WIDTH,
    wideContent = false,
}: PageShellProps) => (
    <Box
        sx={{
            width: "100%",
            maxWidth,
            mx: "auto",
            py: { xs: 2, sm: 3 },
            color: textColor,
        }}
    >
        {breadcrumbs && breadcrumbs.length > 0 && (
            <Box component="nav" aria-label="Breadcrumb" sx={{ mb: 1.5 }}>
                <Box
                    component="ol"
                    sx={{
                        listStyle: "none",
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 0.75,
                        m: 0,
                        p: 0,
                    }}
                >
                    {breadcrumbs.map((crumb, index) => (
                        <Box
                            component="li"
                            key={`${crumb.label}-${index}`}
                            sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0.75,
                            }}
                        >
                            {crumb.to ? (
                                <MuiLink
                                    component={RouterLink}
                                    to={crumb.to}
                                    sx={{
                                        color: mutedColor,
                                        fontSize: "0.72rem",
                                        textDecoration: "none",
                                        "&:hover": { color: primaryColor },
                                    }}
                                >
                                    {crumb.label}
                                </MuiLink>
                            ) : (
                                <Typography
                                    component="span"
                                    sx={{
                                        color: textColor,
                                        opacity: 0.72,
                                        fontSize: "0.72rem",
                                    }}
                                >
                                    {crumb.label}
                                </Typography>
                            )}
                            {index < breadcrumbs.length - 1 && (
                                <Typography
                                    component="span"
                                    aria-hidden="true"
                                    sx={{ color: mutedColor, fontSize: "0.72rem" }}
                                >
                                    /
                                </Typography>
                            )}
                        </Box>
                    ))}
                </Box>
            </Box>
        )}

        <Box
            component="header"
            sx={{
                position: "relative",
                overflow: "hidden",
                borderRadius: 3,
                border: `1px solid ${borderColor}`,
                background: `linear-gradient(135deg, ${surfaceColor} 0%, ${bgColor} 78%)`,
                px: { xs: 2, sm: 3 },
                py: { xs: 2, sm: 2.75 },
                mb: { xs: 2.5, sm: 3 },
            }}
        >
            <Box
                aria-hidden="true"
                sx={{
                    position: "absolute",
                    inset: 0,
                    background: `radial-gradient(520px 180px at 100% 0%, ${primaryColor}1f, transparent 65%)`,
                    pointerEvents: "none",
                }}
            />
            <Box
                sx={{
                    position: "relative",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: { xs: 2, md: 4 },
                    flexWrap: "wrap",
                }}
            >
                <Box sx={{ minWidth: 0, flex: "1 1 520px" }}>
                    {eyebrow && (
                        <Chip
                            label={eyebrow}
                            size="small"
                            sx={{
                                mb: 1.25,
                                height: 22,
                                color: primaryColor,
                                borderColor: `${primaryColor}55`,
                                backgroundColor: `${primaryColor}12`,
                                fontSize: "0.66rem",
                                fontWeight: 700,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                "& .MuiChip-label": { px: 1 },
                            }}
                            variant="outlined"
                        />
                    )}
                    <Typography
                        component="h1"
                        sx={{
                            color: textColor,
                            fontWeight: 700,
                            fontSize: { xs: "1.55rem", sm: "2.05rem" },
                            lineHeight: 1.16,
                            letterSpacing: "-0.02em",
                            mb: 1,
                        }}
                    >
                        {title}
                    </Typography>
                    {description && (
                        <Typography
                            sx={{
                                color: textColor,
                                opacity: 0.72,
                                fontSize: { xs: "0.88rem", sm: "0.95rem" },
                                lineHeight: 1.65,
                                maxWidth: 760,
                            }}
                        >
                            {description}
                        </Typography>
                    )}
                    {meta && (
                        <Box
                            sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: { xs: 0.75, sm: 1.25 },
                                mt: 1.75,
                            }}
                        >
                            {meta}
                        </Box>
                    )}
                </Box>
                {actions && (
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            flexWrap: "wrap",
                            flexShrink: 0,
                        }}
                    >
                        {actions}
                    </Box>
                )}
            </Box>
        </Box>

        <Box sx={{ width: "100%", maxWidth: wideContent ? maxWidth : 1180 }}>
            {children}
        </Box>
    </Box>
);

/** Small meta line used inside {@link PageShell}. */
export const PageMeta = ({ children }: { children: ReactNode }) => (
    <Typography
        component="span"
        sx={{
            color: mutedColor,
            fontSize: "0.72rem",
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
        }}
    >
        {children}
    </Typography>
);
