import { Box, Button, Paper, Typography } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { startTransition } from "react";
import { useNavigate } from "react-router";
import { prefetchRoute } from "@/data/prefetch";
import {
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";

interface OptimizeCtaProps {
  /** Display name of the current best bank, when known. */
  bestBankName?: string;
  /** Current best EIR as a percentage (e.g. 1.96). */
  bestEir?: number;
}

/**
 * Contextual call to action for the Optimize page.
 *
 * Shown above the rate comparison on the calculator rather than as a passive
 * header link: it uses the current best result to make the value concrete.
 */
export const OptimizeCta = ({ bestBankName, bestEir }: OptimizeCtaProps) => {
  const navigate = useNavigate();
  const hasRate =
    Boolean(bestBankName) &&
    typeof bestEir === "number" &&
    Number.isFinite(bestEir) &&
    bestEir > 0;

  return (
    <Paper
      elevation={0}
      sx={{
        mb: 1.5,
        p: { xs: 1.5, sm: 2 },
        borderRadius: 2,
        border: `1px solid ${primaryColor}55`,
        background: `linear-gradient(90deg, ${primaryColor}1f, ${surfaceColor} 72%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: { xs: 1.5, sm: 2 },
        flexWrap: "wrap",
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            color: textColor,
            fontWeight: 700,
            fontSize: { xs: "0.9rem", sm: "1rem" },
            mb: 0.25,
          }}
        >
          {hasRate
            ? `Your current best is ${bestEir!.toFixed(2)}% at ${bestBankName}.`
            : "Want a better savings rate?"}
        </Typography>
        <Typography
          sx={{
            color: mutedColor,
            fontSize: { xs: "0.72rem", sm: "0.8rem" },
            lineHeight: 1.4,
          }}
        >
          See the one-step changes that could unlock a better rate at your
          accounts.
        </Typography>
      </Box>
      <Button
        data-walkthrough="optimize-cta"
        variant="contained"
        size="small"
        startIcon={<TrendingUpIcon />}
        onClick={() => startTransition(() => navigate("/optimize"))}
        onMouseEnter={() => prefetchRoute("/optimize")}
        sx={{
          bgcolor: primaryColor,
          color: "#fff",
          textTransform: "none",
          fontWeight: 600,
          px: 2,
          flexShrink: 0,
          "&:hover": { bgcolor: primaryColor, opacity: 0.9 },
        }}
      >
        Optimize my rate
      </Button>
    </Paper>
  );
};
