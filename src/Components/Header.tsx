import { memo, useEffect } from "react";
import { Link as RouterLink } from "react-router";
import { Box, Button, IconButton, Typography } from "@mui/material";
import SavingsOutlinedIcon from "@mui/icons-material/SavingsOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import QuestionMarkOutlinedIcon from "@mui/icons-material/QuestionMarkOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import SearchIcon from "@mui/icons-material/Search";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutlineOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import { primaryColor, borderColor, textColor, bgColor } from "@/consts/theme";
import { useMobile } from "@/hooks/useMobile";
import { prefetchLikelyRoutes, prefetchRoute } from "@/data/prefetch";

/** Outline treatment shared by the secondary header actions, matching Share. */
const headerOutlineButtonSx = {
  backgroundColor: bgColor,
  color: textColor,
  border: `1px solid ${primaryColor}`,
  borderRadius: "8px",
  textTransform: "none",
  fontWeight: 500,
  fontSize: { xs: "0.75rem", sm: "0.8rem" },
  minWidth: 0,
  px: { xs: 0.9, sm: 1.1 },
  py: 0.4,
  "&:hover": { backgroundColor: "rgba(255,255,255,0.08)" },
} as const;

/**
 * Minimalist Geckoboard-style Header:
 * - 44px compact Box with bottom border
 * - Left: diamond icon + "HYSA Calculator" text (icon only on mobile)
 * - Right: primary "Optimize" CTA + "FAQs" text button
 */
export const Header = memo(function Header() {
  const { isCompact } = useMobile();

  // Touch devices never fire mouseenter, so warm the header routes during
  // idle time instead of making the first tap wait for a chunk. Cancel the
  // idle callback if the shell unmounts before it runs.
  useEffect(() => prefetchLikelyRoutes(), []);

  return (
    <Box
      component="header"
      sx={{
        height: 48,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: { xs: 2, sm: 3 },
        borderBottom: `1px solid ${borderColor}`,
        flexShrink: 0,
        position: "relative",
      }}
    >
      <Box
        component={RouterLink}
        to="/"
        aria-label="SG HYSA Calculator home"
        onMouseEnter={() => prefetchRoute("/")}
        onPointerDown={() => prefetchRoute("/")}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          textDecoration: "none",
          color: "inherit",
        }}
      >
        <SavingsOutlinedIcon
          sx={{
            fontSize: 20,
            color: primaryColor,
            flexShrink: 0,
          }}
        />
        {!isCompact && (
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: "0.9rem",
              color: textColor,
            }}
          >
            HYSA Calculator
          </Typography>
        )}
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 0.25, sm: 0.5 },
          flexShrink: 0,
        }}
      >
        <IconButton
          component={RouterLink}
          to="/lookup"
          data-walkthrough="header-lookup"
          onMouseEnter={() => prefetchRoute("/lookup")}
          onPointerDown={() => prefetchRoute("/lookup")}
          aria-label="Look up information"
          size="small"
          sx={{
            width: 34,
            height: 34,
            color: textColor,
            border: `1px solid ${borderColor}`,
            borderRadius: "8px",
            "&:hover": {
              color: primaryColor,
              borderColor: primaryColor,
              backgroundColor: `${primaryColor}10`,
            },
          }}
        >
          <SearchIcon sx={{ fontSize: 18 }} />
        </IconButton>
        <Button
          component={RouterLink}
          to="/optimize"
          onMouseEnter={() => prefetchRoute("/optimize")}
          onPointerDown={() => prefetchRoute("/optimize")}
          size="small"
          variant="contained"
          startIcon={<TrendingUpIcon />}
          sx={{
            bgcolor: primaryColor,
            color: "#fff",
            textTransform: "none",
            fontWeight: 600,
            fontSize: { xs: "0.75rem", sm: "0.8rem" },
            minWidth: 0,
            px: { xs: 1, sm: 1.5 },
            "&:hover": { bgcolor: primaryColor, opacity: 0.9 },
            "& .MuiButton-startIcon": {
              mr: { xs: 0.5, sm: 0.75 },
            },
          }}
        >
          Optimize
        </Button>
        <Button
          component={RouterLink}
          to="/walkthrough"
          onMouseEnter={() => prefetchRoute("/walkthrough")}
          onPointerDown={() => prefetchRoute("/walkthrough")}
          size="small"
          aria-label="Walkthrough"
          startIcon={<PlayCircleOutlineIcon />}
          sx={{
            ...headerOutlineButtonSx,
            "& .MuiButton-startIcon": { mr: { xs: 0, sm: 0.6 } },
          }}
        >
          {!isCompact && "Walkthrough"}
        </Button>
        <Button
          component={RouterLink}
          to="/tiers"
          data-walkthrough="header-tiers"
          onMouseEnter={() => prefetchRoute("/tiers")}
          onPointerDown={() => prefetchRoute("/tiers")}
          size="small"
          aria-label="Tier guide"
          startIcon={<VerifiedOutlinedIcon />}
          sx={{
            ...headerOutlineButtonSx,
            "& .MuiButton-startIcon": { mr: { xs: 0, sm: 0.6 } },
          }}
        >
          {!isCompact && "Tiers"}
        </Button>
        <Button
          component={RouterLink}
          to="/articles"
          onMouseEnter={() => prefetchRoute("/articles")}
          onPointerDown={() => prefetchRoute("/articles")}
          size="small"
          aria-label="Articles"
          startIcon={<ArticleOutlinedIcon />}
          sx={{
            ...headerOutlineButtonSx,
            "& .MuiButton-startIcon": { mr: { xs: 0, sm: 0.6 } },
          }}
        >
          {!isCompact && "Articles"}
        </Button>
        <Button
          component={RouterLink}
          to="/faq"
          onMouseEnter={() => prefetchRoute("/faq")}
          onPointerDown={() => prefetchRoute("/faq")}
          size="small"
          aria-label="FAQs"
          startIcon={<QuestionMarkOutlinedIcon />}
          sx={{
            ...headerOutlineButtonSx,
            "& .MuiButton-startIcon": { mr: { xs: 0.5, sm: 0.6 } },
          }}
        >
          {!isCompact && "FAQs"}
        </Button>
      </Box>
    </Box >
  );
});
