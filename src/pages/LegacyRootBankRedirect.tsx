import { Navigate, useLocation, useParams } from "react-router";
import { bankRegistry } from "@/banks";
import { BankRouteFallback } from "@/Components/BankRouteFallback";
import {
  findClosestInstitution,
  findClosestLegacyAccount,
} from "@/logic/fuzzyMatch";

/**
 * Handles root-level legacy bank/account URLs such as `/uob-one-account`.
 *
 * Canonical pages live under `/bank/...`; this route exists only so shared
 * links from the old root-level format keep working. Known bank segments and
 * account slugs redirect immediately; anything else gets a fuzzy suggestion.
 */
export const LegacyRootBankRedirect = () => {
  const { legacySlug = "" } = useParams<{ legacySlug: string }>();
  const location = useLocation();
  const suffix = `${location.search}${location.hash}`;

  const account = bankRegistry.getAccount(legacySlug);
  const accountPath = account
    ? bankRegistry.getAccountPath(account.slug)
    : undefined;
  if (accountPath) return <Navigate to={`${accountPath}${suffix}`} replace />;

  const institution = bankRegistry.getInstitutionByRouteSegment(legacySlug);
  if (institution) {
    return (
      <Navigate
        to={`${bankRegistry.getInstitutionPath(institution)}${suffix}`}
        replace
      />
    );
  }

  const accountMatch = findClosestLegacyAccount(legacySlug);
  if (accountMatch) {
    const path = bankRegistry.getAccountPath(accountMatch.account.slug);
    return (
      <BankRouteFallback
        title="Bank not found"
        message={`We couldn't find a bank named "${legacySlug}".`}
        suggestion={
          path
            ? { label: accountMatch.account.name, path }
            : {
                label: accountMatch.institution.name,
                path: bankRegistry.getInstitutionPath(
                  accountMatch.institution,
                ),
              }
        }
      />
    );
  }

  const bankMatch = findClosestInstitution(legacySlug);
  if (bankMatch) {
    return (
      <BankRouteFallback
        title="Bank not found"
        message={`We couldn't find a bank named "${legacySlug}".`}
        suggestion={{
          label: bankMatch.institution.name,
          path: bankRegistry.getInstitutionPath(bankMatch.institution),
        }}
      />
    );
  }

  return (
    <BankRouteFallback
      title="Bank not found"
      message={`We couldn't find a bank named "${legacySlug}".`}
    />
  );
};

export default LegacyRootBankRedirect;
