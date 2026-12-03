import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Box, Paper, Typography } from "@mui/material";
import { bgColor, primaryColor, textColor } from "@/consts/theme";
import { useSeo } from "@/seo/useSeo";
import { BANK_NOT_FOUND_TITLE } from "@/seo/site";

const AUTO_REDIRECT_SECONDS = 5;

interface BankRouteFallbackProps {
  title: string;
  message: string;
  suggestion?: { label: string; path: string } | null;
}

/**
 * Shared "not found" panel for bank/account routes.
 *
 * When a fuzzy match exists it offers it and redirects after a short
 * countdown; otherwise it links back to the calculator.
 */
export const BankRouteFallback = ({
  title,
  message,
  suggestion = null,
}: BankRouteFallbackProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [countdown, setCountdown] = useState(AUTO_REDIRECT_SECONDS);

  useSeo({
    title: BANK_NOT_FOUND_TITLE,
    description: message,
    path: location.pathname,
    noindex: true,
  });

  useEffect(() => {
    if (!suggestion) return;
    if (countdown <= 0) {
      navigate(suggestion.path, { replace: true });
      return;
    }
    const timer = setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, navigate, suggestion]);

  return (
    <Box
      component="article"
      aria-label={suggestion ? "Page suggestion" : "Page not found"}
      sx={{ mt: 3, textAlign: "center" }}
    >
      <Paper sx={{ p: 4, backgroundColor: bgColor }}>
        <Typography
          variant="h5"
          component="h1"
          sx={{ color: textColor, mb: 2, fontWeight: 600 }}
        >
          {title}
        </Typography>
        <Typography variant="body1" sx={{ color: textColor, mb: 3 }}>
          {message}
        </Typography>
        {suggestion ? (
          <>
            <Typography variant="body1" sx={{ color: textColor, mb: 2 }}>
              Did you mean{" "}
              <Link
                to={suggestion.path}
                style={{ color: primaryColor, fontWeight: 600 }}
              >
                {suggestion.label}
              </Link>
              ?
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: textColor, opacity: 0.7 }}
            >
              Redirecting in {countdown} second{countdown !== 1 ? "s" : ""}...
            </Typography>
          </>
        ) : (
          <Typography variant="body1">
            <Link
              to="/"
              style={{ color: primaryColor, fontWeight: 600 }}
            >
              Back to the calculator
            </Link>
          </Typography>
        )}
      </Paper>
    </Box>
  );
};
