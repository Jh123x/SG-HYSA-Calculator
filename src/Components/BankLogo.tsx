import { Box } from "@mui/material";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import { bankRegistry } from "@/banks";
import { primaryColor } from "@/consts/theme";

interface BankLogoProps {
  /** Public account slug, e.g. "uob-one-account". */
  bankSlug?: string;
  /** Explicit logo URL when there is no account to resolve from. */
  logo?: string;
  /** Square size in pixels. */
  size?: number;
}

/**
 * Bank mark for an account, resolved through the registry so every surface
 * gets the same logo stored under the bank's info/ directory.
 *
 * Renders a neutral icon fallback if an institution has no logo.
 */
export const BankLogo = ({ bankSlug, logo: explicitLogo, size = 24 }: BankLogoProps) => {
  const institution = bankSlug
    ? bankRegistry.getInstitutionForAccount(bankSlug)
    : undefined;
  const logo = explicitLogo ?? institution?.logo;

  return (
    <Box
      component="span"
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 0.75,
        bgcolor: "#fff",
        p: `${Math.max(1, size * 0.06)}px`,
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {logo ? (
        <Box
          component="img"
          src={logo}
          alt={`${institution?.name ?? "Bank"} logo`}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      ) : (
        <AccountBalanceOutlinedIcon
          sx={{ color: primaryColor, fontSize: size * 0.7 }}
        />
      )}
    </Box>
  );
};
