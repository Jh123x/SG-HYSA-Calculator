import { Box, MenuItem, Select, Typography } from "@mui/material";
import type { Profile } from "../types/profile";
import type { CandidateChoice } from "../types/optimize";
import { formatMoney } from "../logic/optimizeFormat";
import {
  bgColor,
  borderColor,
  mutedColor,
  primaryColor,
  textColor,
} from "../consts/theme";

/** DBS-style eligible-transaction amount with a selectable category. */
export const EligibleTransactionChoice = ({
  choice,
  selectedField,
  onChange,
  compact = false,
}: {
  choice: CandidateChoice;
  selectedField: keyof Profile;
  onChange: (field: keyof Profile) => void;
  compact?: boolean;
}) => (
  <Box sx={{ mt: compact ? 0.5 : 0.75 }}>
    <Typography
      sx={{
        color: textColor,
        fontSize: compact ? "0.68rem" : "0.72rem",
        fontWeight: 600,
        lineHeight: 1.3,
      }}
    >
      {choice.label} +${formatMoney(choice.amount)}
    </Typography>
    <Select
      size="small"
      value={selectedField}
      onChange={(event) => onChange(event.target.value as keyof Profile)}
      inputProps={{ "aria-label": "Eligible transaction category" }}
      sx={{
        mt: 0.5,
        minWidth: compact ? 140 : 160,
        height: 28,
        color: textColor,
        bgcolor: bgColor,
        fontSize: compact ? "0.65rem" : "0.7rem",
        "& .MuiOutlinedInput-notchedOutline": { borderColor },
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: primaryColor,
        },
        "& .MuiSvgIcon-root": { color: mutedColor },
      }}
    >
      {choice.options.map((option) => (
        <MenuItem
          key={String(option.field)}
          value={option.field}
          sx={{ color: textColor, fontSize: compact ? "0.7rem" : "0.75rem" }}
        >
          {option.label}
        </MenuItem>
      ))}
    </Select>
  </Box>
);
