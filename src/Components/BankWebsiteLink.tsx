import { Button } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { bankRegistry } from "@/banks";
import { mutedColor, primaryColor } from "@/consts/theme";
import { track } from "@/logic/analytics";

/** External link to the selected bank's official product page. */
export const BankWebsiteLink = ({
  bankSlug,
  compact = false,
}: {
  bankSlug: string;
  compact?: boolean;
}) => {
  const url = bankRegistry.getAccount(bankSlug)?.url;
  if (!url) return null;

  return (
    <Button
      component="a"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        track("account_opened", { slug: bankSlug });
        track("outbound_bank_click", { slug: bankSlug });
      }}
      size="small"
      startIcon={<OpenInNewIcon />}
      sx={{
        color: mutedColor,
        fontSize: compact ? "0.6rem" : "0.7rem",
        fontWeight: 500,
        textTransform: "none",
        minWidth: 0,
        px: compact ? 0.5 : 0.75,
        py: compact ? 0.1 : 0.25,
        "&:hover": { color: primaryColor },
      }}
    >
      Visit website
    </Button>
  );
};
