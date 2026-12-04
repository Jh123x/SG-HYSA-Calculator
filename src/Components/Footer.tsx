import { Link as RouterLink } from "react-router";
import { Box, Button, Link as MuiLink, Typography } from "@mui/material";
import BugReportOutlinedIcon from "@mui/icons-material/BugReportOutlined";
import { mutedColor, borderColor, primaryColor } from "@/consts/theme";
import Socials from "./Socials";

const ISSUES_URL = "https://github.com/Jh123x/SG-HYSA-Calculator/issues";

/**
 * Site-wide footer links. These are real anchors (not JS handlers) so search
 * and answer engines can discover every top-level page from any route.
 */
const FOOTER_LINKS = [
  { to: "/high-yield-savings-account-singapore", label: "HYSA guide" },
  { to: "/articles", label: "Articles" },
  { to: "/history", label: "Rate history" },
  { to: "/faq", label: "FAQ" },
  { to: "/tiers", label: "Tier guide" },
  { to: "/optimize", label: "Optimize" },
  { to: "/walkthrough", label: "Walkthrough" },
] as const;

export const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        minHeight: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: { xs: 1, sm: 1.5 },
        px: { xs: 2, sm: 3 },
        py: 0.5,
        borderTop: `1px solid ${borderColor}`,
        flexShrink: 0,
        flexWrap: "wrap",
      }}
    >
      <Typography sx={{ fontSize: "0.7rem", color: mutedColor }}>
        © Jh123x {new Date().getFullYear()}
      </Typography>
      <Box
        component="nav"
        aria-label="Site links"
        sx={{
          display: { xs: "none", sm: "flex" },
          alignItems: "center",
          gap: 1.25,
        }}
      >
        {FOOTER_LINKS.map((link) => (
          <MuiLink
            key={link.to}
            component={RouterLink}
            to={link.to}
            sx={{
              color: mutedColor,
              fontSize: "0.7rem",
              textDecoration: "none",
              "&:hover": { color: primaryColor },
            }}
          >
            {link.label}
          </MuiLink>
        ))}
      </Box>
      <Socials />
      <Button
        component="a"
        href={ISSUES_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Report an issue"
        size="small"
        startIcon={<BugReportOutlinedIcon />}
        sx={{
          color: mutedColor,
          textTransform: "none",
          fontSize: "0.7rem",
          fontWeight: 500,
          minWidth: 0,
          px: 0.75,
          py: 0.25,
          "&:hover": { color: primaryColor },
          "& .MuiButton-startIcon": { mr: { xs: 0, sm: 0.5 } },
          "& .MuiSvgIcon-root": { fontSize: "1rem" },
        }}
      >
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
          Report issue
        </Box>
      </Button>
    </Box>
  );
};
