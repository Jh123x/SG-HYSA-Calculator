import { memo } from "react";
import { Box, Button, Typography } from "@mui/material";
import BugReportOutlinedIcon from "@mui/icons-material/BugReportOutlined";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import { Link as RouterLink } from "react-router";
import { mutedColor, borderColor, primaryColor } from "@/consts/theme";
import { LEGAL_PATH } from "@/seo/site";
import Socials from "./Socials";
import { AffiliationNotice } from "./LegalNote";

const ISSUES_URL = "https://github.com/Jh123x/SG-HYSA-Calculator/issues";

const footerLinkSx = {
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
} as const;

export const Footer = memo(function Footer() {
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
      <AffiliationNotice
        sx={{
          fontSize: { xs: "0.62rem", sm: "0.68rem" },
          lineHeight: 1.35,
          textAlign: "center",
          flexBasis: { xs: "100%", md: "auto" },
          order: { xs: -1, md: 0 },
        }}
      />
      <Typography sx={{ fontSize: "0.7rem", color: mutedColor }}>
        © Jh123x {new Date().getFullYear()}
      </Typography>
      <Socials />
      <Button
        component={RouterLink}
        to={LEGAL_PATH}
        aria-label="Legal and data notice"
        size="small"
        startIcon={<GavelOutlinedIcon />}
        sx={footerLinkSx}
      >
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
          Legal
        </Box>
      </Button>
      <Button
        component="a"
        href={ISSUES_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Report an issue"
        size="small"
        startIcon={<BugReportOutlinedIcon />}
        sx={footerLinkSx}
      >
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
          Report issue
        </Box>
      </Button>
    </Box>
  );
});
