import type { KeyboardEvent, MouseEvent } from "react";
import { Box, Chip, Link as MuiLink, Tooltip } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router";
import { masTierColor } from "@/banks/core/mas_tier_color";
import { dangerColor, primaryColor } from "@/consts/theme";
import type { MasBankingTier } from "@/types/mas";
import type { MasRegistration } from "@/banks/core/mas_registration";

const chipSx = {
  height: 20,
  fontSize: "0.6rem",
  flexShrink: 0,
  "& .MuiChip-label": { px: 0.75 },
};

const linkSx = {
  display: "inline-flex",
  textDecoration: "none",
  borderRadius: 999,
  "&:focus-visible": {
    outline: `2px solid ${primaryColor}`,
    outlineOffset: 2,
  },
};

/** Non-interactive tier chip, reused by the tier guide. */
export const TierChip = ({ tier }: { tier: MasBankingTier }) => {
  const color = masTierColor(tier);
  return (
    <Chip
      component="span"
      label={tier}
      size="small"
      variant="outlined"
      aria-label={`MAS licence tier: ${tier}`}
      sx={{
        ...chipSx,
        fontWeight: 600,
        color,
        borderColor: `${color}66`,
        backgroundColor: `${color}14`,
      }}
    />
  );
};

/** Non-interactive red chip for products that are not banks. */
export const NonBankChip = () => (
  <Chip
    component="span"
    label="Not a bank"
    size="small"
    aria-label="Not a bank"
    sx={{
      ...chipSx,
      fontWeight: 700,
      color: "#fff",
      backgroundColor: dangerColor,
    }}
  />
);

interface BankTierBadgeProps {
  mas?: MasRegistration;
  /**
   * Set when the badge is rendered inside another link (e.g. a rate card).
   * The badge then uses a span + handler so anchors are never nested.
   */
  nested?: boolean;
}

/**
 * Compact, clickable badge showing a bank's MAS Financial Institutions
 * Directory tier. Clicking it opens the licence-tier guide at `/tiers`.
 *
 * Products without a MAS registration get the red "Not a bank" badge instead.
 * For registered banks, the tooltip carries the institution name and any
 * additional licence types/statuses (e.g. SGS Primary Dealer).
 */
export const BankTierBadge = ({ mas, nested = false }: BankTierBadgeProps) => {
  const navigate = useNavigate();
  const label = mas?.tier ?? "Not a bank";
  const chip = mas ? <TierChip tier={mas.tier} /> : <NonBankChip />;

  const title = mas ? (
    <span>
      <strong>{mas.institution}</strong>
      <br />
      MAS licence type/status: {[mas.tier, ...(mas.also ?? [])].join(", ")}
      <br />
      Click to learn about licence tiers
    </span>
  ) : (
    <span>
      This product is not offered by a MAS-regulated bank.
      <br />
      Click to learn about licence tiers
    </span>
  );

  const activate = (event: MouseEvent | KeyboardEvent) => {
    event.preventDefault();
    event.stopPropagation();
    navigate("/tiers");
  };

  return (
    <Tooltip placement="top" arrow title={title}>
      {nested ? (
        <Box
          component="span"
          role="link"
          tabIndex={0}
          aria-label={`${label} — learn about MAS licence tiers`}
          onClick={activate}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") activate(event);
          }}
          sx={{ ...linkSx, cursor: "pointer" }}
        >
          {chip}
        </Box>
      ) : (
        <MuiLink
          component={RouterLink}
          to="/tiers"
          aria-label={`${label} — learn about MAS licence tiers`}
          sx={linkSx}
        >
          {chip}
        </MuiLink>
      )}
    </Tooltip>
  );
};
