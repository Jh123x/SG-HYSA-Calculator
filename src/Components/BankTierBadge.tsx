import { Chip, Tooltip } from "@mui/material";
import { MAS_TIER_COLORS } from "../consts/masTiers";
import { dangerColor } from "../consts/theme";
import type { MasRegistration } from "../types/mas";

/**
 * Compact badge showing a bank's MAS Financial Institutions Directory tier.
 *
 * Products without a MAS registration (e.g. Chocolate Finance) get a red
 * "Not a bank" badge instead. For registered banks, the tooltip carries the
 * institution name and any additional licence types/statuses (e.g. SGS
 * Primary Dealer).
 */
export const BankTierBadge = ({ mas }: { mas?: MasRegistration }) => {
  if (!mas) {
    return (
      <Tooltip
        placement="top"
        arrow
        title="This product is not offered by a MAS-regulated bank"
      >
        <Chip
          component="span"
          label="Not a bank"
          size="small"
          aria-label="Not a bank"
          sx={{
            height: 20,
            fontSize: "0.6rem",
            fontWeight: 700,
            color: "#fff",
            backgroundColor: dangerColor,
            flexShrink: 0,
            "& .MuiChip-label": { px: 0.75 },
          }}
        />
      </Tooltip>
    );
  }

  const color = MAS_TIER_COLORS[mas.tier];
  const licences = [mas.tier, ...(mas.also ?? [])];

  return (
    <Tooltip
      placement="top"
      arrow
      title={
        <span>
          <strong>{mas.institution}</strong>
          <br />
          MAS licence type/status: {licences.join(", ")}
        </span>
      }
    >
      <Chip
        component="span"
        label={mas.tier}
        size="small"
        variant="outlined"
        aria-label={`MAS licence tier: ${mas.tier}`}
        sx={{
          height: 20,
          fontSize: "0.6rem",
          fontWeight: 600,
          color,
          borderColor: `${color}66`,
          backgroundColor: `${color}14`,
          flexShrink: 0,
          "& .MuiChip-label": { px: 0.75 },
        }}
      />
    </Tooltip>
  );
};
