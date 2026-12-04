import { Link as RouterLink, useLocation } from "react-router";
import { Box, Button, Stack, Typography } from "@mui/material";
import {
  bgColor,
  borderColor,
  mutedColor,
  primaryColor,
  textColor,
} from "@/consts/theme";
import { useSeo } from "@/seo/useSeo";
import {
  NOT_FOUND_DESCRIPTION,
  NOT_FOUND_TITLE,
} from "@/seo/site";

const POPULAR_LINKS = [
  { to: "/", label: "Compare current savings rates" },
  { to: "/history", label: "Singapore savings account rate history" },
  { to: "/optimize", label: "Optimize your savings rate" },
  { to: "/faq", label: "Singapore savings account FAQ" },
  { to: "/articles", label: "Articles and rate updates" },
  { to: "/lookup", label: "Look up a rate or answer" },
  { to: "/tiers", label: "MAS bank licence tiers" },
  { to: "/walkthrough", label: "Narrated calculator walkthroughs" },
];

/**
 * Client-side catch-all for unknown routes.
 *
 * The host serves `public/404.html` with a real 404 status for a cold request
 * to an unknown URL; this page covers in-app navigation to a bad path without
 * a full reload. Both surfaces are `noindex` so missing pages are never
 * indexed as real content.
 */
export const NotFoundPage = () => {
  const location = useLocation();
  useSeo({
    title: NOT_FOUND_TITLE,
    description: NOT_FOUND_DESCRIPTION,
    path: location.pathname || "/",
    noindex: true,
  });

  return (
    <Box
      component="article"
      aria-label="Page not found"
      sx={{
        maxWidth: 720,
        mx: "auto",
        px: { xs: 1.5, sm: 3 },
        py: { xs: 3, sm: 6 },
        color: textColor,
        backgroundColor: bgColor,
        textAlign: "center",
      }}
    >
      <Typography
        component="p"
        sx={{
          color: primaryColor,
          fontSize: "0.8rem",
          fontWeight: 800,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          mb: 1,
        }}
      >
        Error 404
      </Typography>
      <Typography
        component="h1"
        variant="h4"
        sx={{ fontWeight: 800, fontSize: { xs: "1.75rem", sm: "2.25rem" }, mb: 1.5 }}
      >
        Page not found
      </Typography>
      <Typography sx={{ color: mutedColor, lineHeight: 1.7, mb: 3 }}>
        The page <strong>{location.pathname}</strong> does not exist or has
        moved. The calculator, rate history and guides are still one click away.
      </Typography>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{ justifyContent: "center", mb: 4 }}
      >
        <Button
          component={RouterLink}
          to="/"
          variant="contained"
          sx={{ bgcolor: primaryColor, color: "#fff", fontWeight: 600 }}
        >
          Compare savings accounts
        </Button>
        <Button
          component={RouterLink}
          to="/faq"
          variant="outlined"
          sx={{
            color: textColor,
            borderColor,
            "&:hover": { borderColor: primaryColor },
          }}
        >
          Read the FAQ
        </Button>
      </Stack>

      <Box
        component="nav"
        aria-label="Popular pages"
        sx={{
          textAlign: "left",
          p: { xs: 2, sm: 2.5 },
          border: `1px solid ${borderColor}`,
          borderRadius: 2,
        }}
      >
        <Typography component="h2" variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Popular pages
        </Typography>
        <Stack component="ul" spacing={0.75} sx={{ m: 0, pl: 2.5 }}>
          {POPULAR_LINKS.map((link) => (
            <Box component="li" key={link.to} sx={{ color: textColor }}>
              <Box
                component={RouterLink}
                to={link.to}
                sx={{
                  color: primaryColor,
                  textDecoration: "none",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                {link.label}
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>
    </Box>
  );
};
