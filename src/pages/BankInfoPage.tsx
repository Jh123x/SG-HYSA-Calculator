import { useNavigate, Link as RouterLink } from "react-router";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Paper,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LanguageIcon from "@mui/icons-material/Language";
import { bankRegistry } from "@/banks";
import type { FinancialInstitution } from "@/banks";
import { BankLogo } from "@/Components/BankLogo";
import { BankTierBadge } from "@/Components/BankTierBadge";
import { useMobile } from "@/hooks/useMobile";
import { useSeo } from "@/seo/useSeo";
import {
  bankInfoDescription,
  bankInfoTitle,
  buildPageStructuredData,
} from "@/seo/site";
import {
  bgColor,
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";

interface BankInfoPageProps {
  institution: FinancialInstitution;
}

/**
 * Bank overview at `/bank/:bankId`.
 *
 * Shows the institution's identity, MAS licence status, official website,
 * description and the accounts the calculator tracks.
 */
export const BankInfoPage = ({ institution }: BankInfoPageProps) => {
  const navigate = useNavigate();
  const { isMobile } = useMobile();
  const path = bankRegistry.getInstitutionPath(institution);
  const title = bankInfoTitle(institution.name);
  const description = bankInfoDescription(institution.name);

  useSeo({
    title,
    description,
    path,
    structuredData: buildPageStructuredData({
      title,
      description,
      path,
    }),
  });

  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/", { replace: true });
  };

  return (
    <Box
      component="article"
      aria-label={`${institution.name} bank overview`}
      sx={{ py: 2 }}
    >
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={handleBack}
        sx={{ color: textColor, textTransform: "none", mb: 1.5, "&:hover": { color: primaryColor } }}
      >
        Back
      </Button>

      <Paper sx={{ p: isMobile ? 2 : 3, backgroundColor: bgColor }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}>
            <BankLogo logo={institution.logo} size={56} />
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h4"
                component="h1"
                sx={{ color: textColor, fontWeight: 700, lineHeight: 1.2 }}
              >
                {institution.name}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap", mt: 0.75 }}>
                <BankTierBadge mas={institution.mas} />
                {institution.mas ? (
                  <Chip
                    label={institution.mas.institution}
                    size="small"
                    variant="outlined"
                    sx={{ color: mutedColor, borderColor: `${textColor}30`, fontSize: "0.68rem" }}
                  />
                ) : (
                  <Typography variant="body2" sx={{ color: mutedColor, fontSize: "0.75rem" }}>
                    Not a MAS-regulated bank
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>

          <Button
            component="a"
            href={institution.website}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<LanguageIcon />}
            size="small"
            sx={{ color: primaryColor, textTransform: "none", flexShrink: 0 }}
          >
            Official website
          </Button>
        </Box>

        <Typography variant="body1" sx={{ color: textColor, opacity: 0.85, mt: 2 }}>
          {institution.description}
        </Typography>

        {institution.mas && (
          <Typography variant="body2" sx={{ color: mutedColor, mt: 1 }}>
            MAS licence type: {institution.mas.tier}.{" "}
            <a
              href={institution.mas.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: primaryColor }}
            >
              View MAS directory entry
            </a>
          </Typography>
        )}

        <Typography
          variant="h6"
          component="h2"
          sx={{ color: textColor, fontWeight: 600, mt: 3, mb: 1.5 }}
        >
          Accounts we track
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 1.5,
          }}
        >
          {institution.accounts.map((account) => {
            const accountPath = bankRegistry.getAccountPath(account.slug);
            if (!accountPath) return null;
            return (
              <Card
                key={account.slug}
                sx={{ backgroundColor: surfaceColor, border: `1px solid ${borderColor}` }}
              >
                <CardActionArea
                  component={RouterLink}
                  to={accountPath}
                  sx={{ p: 0 }}
                >
                  <CardContent sx={{ display: "flex", alignItems: "center", gap: 1.25, py: 1.5, "&:last-child": { pb: 1.5 } }}>
                    <BankLogo bankSlug={account.slug} size={28} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ color: textColor, fontWeight: 600 }}>
                        {account.name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: mutedColor, fontSize: "0.75rem" }}>
                        View rates, history and criteria
                      </Typography>
                    </Box>
                    <ChevronRightIcon sx={{ color: mutedColor }} />
                  </CardContent>
                </CardActionArea>
              </Card>
            );
          })}
        </Box>

        <Typography variant="body2" sx={{ color: mutedColor, mt: 2, fontSize: "0.75rem" }}>
          We only track the accounts listed above. {institution.name} may offer
          other savings accounts that are not included in this calculator.
        </Typography>
      </Paper>
    </Box>
  );
};
