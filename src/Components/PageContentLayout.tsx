import type { ElementType, ReactNode } from "react";
import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import { PAGE_MAX_WIDTH } from "@/consts/layout";

type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl";

/** Equal-width columns, either fixed or responsive. */
export type PageContentColumns =
  | number
  | Partial<Record<Breakpoint, number>>;

export interface PageContentLayoutProps {
  children: ReactNode;
  /** Equal-width columns; defaults to one full-width column. */
  columns?: PageContentColumns;
  /** Grid gap in MUI spacing units; defaults to 3. */
  gap?: number;
  /** Maximum content width; defaults to the page hero width. */
  maxWidth?: number | string;
  /** Element rendered as the grid, e.g. `section` or `article`. */
  component?: ElementType;
  sx?: SxProps<Theme>;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

const BREAKPOINTS: Breakpoint[] = ["xs", "sm", "md", "lg", "xl"];

const columnTemplate = (count: number): string =>
  count <= 1 ? "minmax(0, 1fr)" : `repeat(${count}, minmax(0, 1fr))`;

/**
 * Resolve a fixed or responsive column count to CSS grid templates.
 *
 * Responsive maps always get an `xs` value so a layout cannot accidentally
 * inherit a multi-column template on a phone.
 */
export function resolveContentColumns(
  columns: PageContentColumns = 1,
): string | Record<string, string> {
  if (typeof columns === "number") return columnTemplate(columns);

  const resolved: Record<string, string> = {};
  for (const breakpoint of BREAKPOINTS) {
    const count = columns[breakpoint];
    if (count !== undefined) resolved[breakpoint] = columnTemplate(count);
  }
  if (!resolved.xs) resolved.xs = columnTemplate(1);
  return resolved;
}

/**
 * Shared full-width content layout for document-style pages.
 *
 * The hero and the content must use the same maximum width or cards below the
 * hero sit narrower than the page header. This grid is the single place that
 * owns the content width, the one-column stack and the responsive card grids.
 */
export const PageContentLayout = ({
  children,
  columns = 1,
  gap = 3,
  maxWidth = PAGE_MAX_WIDTH,
  component = "div",
  sx,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: PageContentLayoutProps) => (
  <Box
    component={component}
    id={id}
    className={className}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledBy}
    sx={{
      width: "100%",
      maxWidth,
      minWidth: 0,
      mx: "auto",
      display: "grid",
      gridTemplateColumns: resolveContentColumns(columns),
      gap,
      alignItems: "stretch",
      ...sx,
    }}
  >
    {children}
  </Box>
);

export default PageContentLayout;
