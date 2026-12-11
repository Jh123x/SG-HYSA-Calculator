import type { ReactNode } from "react";
import { Link as RouterLink } from "react-router";
import { Box, Link as MuiLink, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import {
  accentAmber,
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
} from "@/consts/theme";

export type LegalNoteVariant = "inline" | "block";

export interface LegalNoteProps {
  /** `inline` sits in a sentence; `block` is a standalone callout. */
  variant?: LegalNoteVariant;
  sx?: SxProps<Theme>;
  "data-walkthrough"?: string;
}

const linkSx = {
  color: primaryColor,
  textDecoration: "none",
  fontWeight: 500,
  "&:hover": { textDecoration: "underline" },
};

const inlineTextSx = {
  color: mutedColor,
  fontSize: "0.75rem",
  lineHeight: 1.5,
};

const blockTextSx = {
  ...inlineTextSx,
  fontSize: "0.76rem",
};

/** Renders the shared inline/block shell so both notes stay consistent. */
const Note = ({
  variant,
  sx,
  dataWalkthrough,
  icon,
  children,
}: {
  variant: LegalNoteVariant;
  sx?: SxProps<Theme>;
  dataWalkthrough?: string;
  icon?: ReactNode;
  children: ReactNode;
}) => {
  if (variant === "block") {
    return (
      <Box
        data-walkthrough={dataWalkthrough}
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: 1,
          p: 1.25,
          borderRadius: 2,
          border: `1px solid ${accentAmber}55`,
          bgcolor: `${accentAmber}12`,
          ...sx,
        }}
      >
        {icon}
        <Typography sx={blockTextSx}>{children}</Typography>
      </Box>
    );
  }

  return (
    <Box
      component="span"
      data-walkthrough={dataWalkthrough}
      sx={{ ...inlineTextSx, ...sx }}
    >
      {children}
    </Box>
  );
};

/**
 * Canonical short disclaimer. `inline` fits inside a sentence; `block` is a
 * standalone callout with a warning icon.
 */
export const Disclaimer = ({
  variant = "inline",
  sx,
  "data-walkthrough": dataWalkthrough,
}: LegalNoteProps) => (
  <Note
    variant={variant}
    sx={sx}
    dataWalkthrough={dataWalkthrough}
    icon={
      variant === "block" ? (
        <WarningAmberIcon
          sx={{
            color: accentAmber,
            fontSize: 19,
            mt: "1px",
            flexShrink: 0,
          }}
        />
      ) : undefined
    }
  >
    Calculated from the conditions you enter.{" "}
    <MuiLink component={RouterLink} to="/legal" sx={linkSx}>
      Not financial advice
    </MuiLink>
    .
  </Note>
);

/**
 * Canonical rate-change caveat for dated rate-watch content: the numbers are
 * a snapshot, and the bank's current terms always win.
 */
export const VerificationNotice = ({
  variant = "inline",
  sx,
  "data-walkthrough": dataWalkthrough,
}: LegalNoteProps) => (
  <Note variant={variant} sx={sx} dataWalkthrough={dataWalkthrough}>
    Conditions may have changed — verify with the bank before acting on these
    rates.
  </Note>
);

/**
 * Canonical affiliation statement: the site is independent of the banks it
 * lists. Used in the footer on every page.
 */
export const AffiliationNotice = ({
  variant = "inline",
  sx,
  "data-walkthrough": dataWalkthrough,
}: LegalNoteProps) => (
  <Note
    variant={variant}
    sx={
      variant === "block"
        ? {
            border: `1px solid ${borderColor}`,
            bgcolor: surfaceColor,
            ...sx,
          }
        : sx
    }
    dataWalkthrough={dataWalkthrough}
  >
    Not affiliated with, endorsed by or sponsored by any bank listed on this
    site.
  </Note>
);
