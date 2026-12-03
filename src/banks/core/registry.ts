import type { Account } from "./account";
import type { FinancialInstitution } from "./financial_institution";

/**
 * Read-only index over every tracked institution and account.
 *
 * Constructed once at the composition root (`src/banks/index.ts`). Account
 * slugs are the public identifiers and must be unique; institution ids are
 * unique too. Construction validates both so a duplicate fails loudly at
 * startup instead of silently shadowing a product.
 */
export class BankRegistry {
  private readonly institutionsById = new Map<string, FinancialInstitution>();
  private readonly accountsBySlug = new Map<string, Account>();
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
      this.institutionsById.set(institution.id, institution);

      for (const account of institution.accounts) {
        if (this.accountsBySlug.has(account.slug)) {
          throw new Error(
            `Duplicate account slug: "${account.slug}" (${institution.id})`,
          );
        }
        this.accountsBySlug.set(account.slug, account);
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

  /** Account for a public slug, or undefined when unknown. */
  getAccount(slug: string): Account | undefined {
    return this.accountsBySlug.get(slug);
  }

  /** Account for a public slug, throwing for an unknown slug. */
  requireAccount(slug: string): Account {
    const account = this.accountsBySlug.get(slug);
    if (!account) throw new Error(`Unknown account slug: "${slug}"`);
    return account;
  }

  /** Institution that offers the account, or undefined when unknown. */
  getInstitutionForAccount(slug: string): FinancialInstitution | undefined {
    return this.institutionByAccountSlug.get(slug);
  }

  /** Institution for an institution id, or undefined when unknown. */
  getInstitution(id: string): FinancialInstitution | undefined {
    return this.institutionsById.get(id);
  }

  isValidAccountSlug(slug: string): boolean {
    return this.accountsBySlug.has(slug);
  }
}
