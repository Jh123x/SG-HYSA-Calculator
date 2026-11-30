import { Box, Paper, Typography } from "@mui/material";
import { FIELDS } from "../consts/fields";
import {
  borderColor,
  mutedColor,
  surfaceColor,
  textColor,
} from "../consts/theme";
import { formatFieldValue } from "../logic/optimizeFormat";
import type { Profile } from "../types/profile";

/** The profile the optimizer is currently working from. */
export const CurrentConditions = ({ profile }: { profile: Profile }) => (
  <Paper
    elevation={0}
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
      {FIELDS.map((field) => (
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
            sx={{ color: textColor, fontSize: "0.82rem", fontWeight: 600 }}
          >
            {formatFieldValue(field.key, profile[field.key])}
          </Typography>
        </Box>
      ))}
    </Box>
  </Paper>
);
