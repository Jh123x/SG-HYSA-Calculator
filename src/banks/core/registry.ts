import type { Account } from "./account";
import type { FinancialInstitution } from "./financial_institution";

/**
 * Read-only index over every tracked institution and account.
 *
 * Constructed once at the composition root (`src/banks/index.ts`). Two
 * identifiers are kept for accounts:
 *
 * - `slug` is the stable internal/legacy id (e.g. "uob-one-account"), used
 *   for storage, optimizer tables and legacy URL redirects.
 * - `routeSegment` is scoped to the owning institution and forms the public
 *   path `/bank/<institution>/<account>`.
 *
 * Both must be unique, so a duplicate fails loudly at startup.
 */
export class BankRegistry {
  private readonly institutionsById = new Map<string, FinancialInstitution>();
  private readonly institutionsByRouteSegment = new Map<
    string,
    FinancialInstitution
  >();
  private readonly accountsBySlug = new Map<string, Account>();
  private readonly accountsByRoute = new Map<string, Account>();
  private readonly institutionByAccountSlug = new Map<
    string,
    FinancialInstitution
  >();

  readonly institutions: readonly FinancialInstitution[];
  readonly accounts: readonly Account[];
  readonly accountSlugs: readonly string[];

  constructor(institutions: readonly FinancialInstitution[]) {
    for (const institution of institutions) {
      if (this.institutionsById.has(institution.id)) {
        throw new Error(`Duplicate institution id: "${institution.id}"`);
      }
      if (this.institutionsByRouteSegment.has(institution.routeSegment)) {
        throw new Error(
          `Duplicate institution route segment: "${institution.routeSegment}"`,
        );
      }
      this.institutionsById.set(institution.id, institution);
      this.institutionsByRouteSegment.set(
        institution.routeSegment,
        institution,
      );

      for (const account of institution.accounts) {
        if (this.accountsBySlug.has(account.slug)) {
          throw new Error(
            `Duplicate account slug: "${account.slug}" (${institution.id})`,
          );
        }
        const route = `${institution.routeSegment}/${account.routeSegment}`;
        if (this.accountsByRoute.has(route)) {
          throw new Error(`Duplicate account route: "${route}"`);
        }
        this.accountsBySlug.set(account.slug, account);
        this.accountsByRoute.set(route, account);
        this.institutionByAccountSlug.set(account.slug, institution);
      }
    }

    this.institutions = Object.freeze([...institutions]);
    this.accounts = Object.freeze(
      this.institutions.flatMap((institution) => institution.accounts),
    );
    this.accountSlugs = Object.freeze(
      this.accounts.map((account) => account.slug),
    );
  }

  /** Account for an internal/legacy slug, or undefined when unknown. */
  getAccount(slug: string): Account | undefined {
    return this.accountsBySlug.get(slug);
  }

  /** Account for an internal/legacy slug, throwing for an unknown slug. */
  requireAccount(slug: string): Account {
    const account = this.accountsBySlug.get(slug);
    if (!account) throw new Error(`Unknown account slug: "${slug}"`);
    return account;
  }

  /** Institution that offers the account, or undefined when unknown. */
  getInstitutionForAccount(slug: string): FinancialInstitution | undefined {
    return this.institutionByAccountSlug.get(slug);
  }

  /** Institution for an internal id, or undefined when unknown. */
  getInstitution(id: string): FinancialInstitution | undefined {
    return this.institutionsById.get(id);
  }

  /** Institution for a `/bank/<routeSegment>` path, or undefined. */
  getInstitutionByRouteSegment(
    routeSegment: string,
  ): FinancialInstitution | undefined {
    return this.institutionsByRouteSegment.get(routeSegment);
  }

  /** Account for `/bank/<bank>/<account>`, or undefined. */
  getAccountByPath(
    bankRouteSegment: string,
    accountRouteSegment: string,
  ): Account | undefined {
    return this.accountsByRoute.get(
      `${bankRouteSegment}/${accountRouteSegment}`,
    );
  }

  /** Canonical public path for an institution. */
  getInstitutionPath(institution: FinancialInstitution): string {
    return `/bank/${institution.routeSegment}`;
  }

  /** Canonical public path for an account, or undefined for an unknown slug. */
  getAccountPath(slug: string): string | undefined {
    const account = this.accountsBySlug.get(slug);
    const institution = this.institutionByAccountSlug.get(slug);
    if (!account || !institution) return undefined;
    return `/bank/${institution.routeSegment}/${account.routeSegment}`;
  }

  isValidAccountSlug(slug: string): boolean {
    return this.accountsBySlug.has(slug);
  }
}
