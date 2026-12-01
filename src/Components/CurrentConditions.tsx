import { Box, Paper, Typography } from "@mui/material";
import { FIELDS } from "../consts/fields";
import {
  accentGreen,
  borderColor,
  dangerColor,
  mutedColor,
  surfaceColor,
  textColor,
} from "../consts/theme";
import {
  formatFieldDelta,
  formatFieldValue,
} from "../logic/optimizeFormat";
import type { Profile } from "../types/profile";

/** The profile the optimizer is currently working from. */
export const CurrentConditions = ({
  profile,
  baselineProfile,
}: {
  profile: Profile;
  baselineProfile?: Profile | null;
}) => (
  <Paper
    elevation={0}
    data-walkthrough="optimize-conditions"
    sx={{
      mt: 2,
      p: { xs: 1.5, sm: 2 },
      borderRadius: 2,
      bgcolor: surfaceColor,
      border: `1px solid ${borderColor}`,
    }}
  >
    <Typography
      variant="h6"
      component="h2"
      sx={{ fontSize: "0.95rem", fontWeight: 700, color: textColor }}
    >
      Your current conditions
    </Typography>
    <Typography sx={{ mt: 0.25, fontSize: "0.75rem", color: mutedColor }}>
      The profile these suggestions are based on. Edit them in the calculator
      to start from a different position.
    </Typography>
    {baselineProfile && (
      <Typography sx={{ mt: 0.25, fontSize: "0.7rem", color: mutedColor }}>
        Green values increased from your starting profile; red values decreased.
      </Typography>
    )}

    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(4, minmax(0, 1fr))",
        },
        gap: { xs: 1, sm: 1.5 },
        mt: 1.5,
      }}
    >
      {FIELDS.map((field) => {
        const currentValue = profile[field.key];
        const baselineValue = baselineProfile?.[field.key];
        const changed =
          baselineProfile != null && currentValue !== baselineValue;
        const currentNumber =
          typeof currentValue === "number" ? currentValue : currentValue ? 1 : 0;
        const baselineNumber =
          typeof baselineValue === "number"
            ? baselineValue
            : baselineValue
              ? 1
              : 0;
        const increased = changed && currentNumber > baselineNumber;
        const decreased = changed && currentNumber < baselineNumber;
        const color = increased
          ? accentGreen
          : decreased
            ? dangerColor
            : textColor;
        const delta =
          changed && typeof currentValue === "number"
            ? formatFieldDelta(field.key, baselineValue!, currentValue)
            : "";

        return (
          <Box key={field.key}>
            <Typography
              sx={{
                fontSize: "0.62rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: mutedColor,
                fontWeight: 600,
              }}
            >
              {field.label}
            </Typography>
            <Typography
              data-trend={increased ? "up" : decreased ? "down" : undefined}
              sx={{ color, fontSize: "0.82rem", fontWeight: 600 }}
            >
              {formatFieldValue(field.key, currentValue)}
            </Typography>
            {delta && (
              <Typography
                data-trend={increased ? "up" : decreased ? "down" : undefined}
                sx={{ color, fontSize: "0.62rem", fontWeight: 600 }}
              >
                {delta}
              </Typography>
            )}
          </Box>
        );
      })}
    </Box>
  </Paper>
);
