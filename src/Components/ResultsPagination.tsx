import { Box, Pagination, Typography } from "@mui/material";
import { bgColor, borderColor, mutedColor, primaryColor, textColor } from "../consts/theme";

interface ResultsPaginationProps {
  /** Current page, 1-based. */
  page: number;
  pageCount: number;
  /** Total number of results across all pages. */
  total: number;
  /** 0-based index of the first visible result. */
  startIndex: number;
  /** 0-based index after the last visible result. */
  endIndex: number;
  onChange: (page: number) => void;
  /** Noun used in the "Showing x–y of z …" summary. */
  itemLabel?: string;
}

const ariaLabels = (
  type: string,
  pageNumber: number | null,
): string => {
  switch (type) {
    case "first":
      return "Go to first page";
    case "last":
      return "Go to last page";
    case "next":
      return "Go to next page";
    case "previous":
      return "Go to previous page";
    case "start-ellipsis":
      return "More previous pages";
    case "end-ellipsis":
      return "More pages";
    default:
      return `Go to page ${pageNumber ?? 1}`;
  }
};

/**
 * Pagination controls with a visible, screen-reader-announced result range.
 * Renders nothing when every result fits on one page.
 */
export const ResultsPagination = ({
  page,
  pageCount,
  total,
  startIndex,
  endIndex,
  onChange,
  itemLabel = "accounts",
}: ResultsPaginationProps) => {
  if (pageCount <= 1) return null;

  return (
    <Box
      sx={{
        // Keep the controls reachable without scrolling the results panel.
        position: { xs: "static", md: "sticky" },
        bottom: 0,
        zIndex: 2,
        mt: 1,
        pt: 1,
        pb: 1,
        backgroundColor: bgColor,
        borderTop: { xs: "none", md: `1px solid ${borderColor}` },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0.75,
      }}
    >
      <Typography
        aria-live="polite"
        sx={{ fontSize: "0.72rem", color: mutedColor }}
      >
        Showing {startIndex + 1}–{endIndex} of {total} {itemLabel}
      </Typography>
      <Pagination
        aria-label="Results pages"
        count={pageCount}
        page={page}
        onChange={(_, nextPage) => onChange(nextPage)}
        size="small"
        color="primary"
        showFirstButton
        showLastButton
        getItemAriaLabel={(type, pageNumber) => ariaLabels(type, pageNumber)}
        sx={{
          "& .MuiPaginationItem-root": {
            color: textColor,
            borderColor: `${textColor}33`,
          },
          "& .MuiPaginationItem-root.Mui-selected": {
            backgroundColor: primaryColor,
            color: "#fff",
            "&:hover": { backgroundColor: primaryColor },
          },
          "& .MuiPaginationItem-root:hover": {
            backgroundColor: `${primaryColor}22`,
          },
        }}
      />
    </Box>
  );
};
