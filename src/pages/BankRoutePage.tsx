import { Navigate, useLocation, useParams } from "react-router";
import { bankRegistry } from "@/banks";
import { BankRouteFallback } from "@/Components/BankRouteFallback";
import {
  findClosestAccount,
  findClosestInstitution,
} from "@/logic/fuzzyMatch";
import { BankInfoPage } from "./BankInfoPage";

/**
 * Handles `/bank/:bankId`.
 *
 * - A known bank route segment renders the bank overview.
 * - A legacy `/bank/<account-slug>` URL redirects to the account's new path.
 * - Otherwise fuzzy-match the bank first, then the account, and suggest it.
 */
export const BankRoutePage = () => {
  const { bankId = "" } = useParams<{ bankId: string }>();
  const location = useLocation();

  const institution = bankRegistry.getInstitutionByRouteSegment(bankId);
  if (institution) return <BankInfoPage institution={institution} />;

  // Exact legacy account URL, e.g. /bank/uob-one-account
  const legacyAccount = bankRegistry.getAccount(bankId);
  const legacyPath = legacyAccount
    ? bankRegistry.getAccountPath(legacyAccount.slug)
    : undefined;
  if (legacyPath)
    return (
      <Navigate
        to={`${legacyPath}${location.search}${location.hash}`}
        replace
      />
    );

  // Legacy fuzzy matching: find the bank, then the account inside it.
  const bankMatch = findClosestInstitution(bankId);
  const accountMatch = bankMatch
    ? findClosestAccount(bankMatch.institution, bankId)
    : null;

  if (accountMatch) {
    const path = bankRegistry.getAccountPath(accountMatch.account.slug);
    return (
      <BankRouteFallback
        title="Bank not found"
        message={`We couldn't find a bank named "${bankId}".`}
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

  if (bankMatch) {
    return (
      <BankRouteFallback
        title="Bank not found"
        message={`We couldn't find a bank named "${bankId}".`}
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
      message={`We couldn't find a bank named "${bankId}".`}
    />
  );
};

export default BankRoutePage;
