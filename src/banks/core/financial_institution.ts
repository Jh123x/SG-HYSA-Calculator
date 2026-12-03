import type { Account } from "./account";
import type { InstitutionInfo } from "./institution_info";
import type { MasRegistration } from "./mas_registration";

/**
 * Base class for everything that offers savings products in the calculator.
 *
 * A `Bank` is a MAS-regulated institution; a `NonBankProvider` is an
 * investment platform whose product is not a bank deposit. Both own their
 * accounts — the relation mirrors the real world: accounts belong to an
 * institution, and their public slugs are globally unique.
 */
export abstract class FinancialInstitution {
  abstract readonly info: InstitutionInfo;
  abstract readonly accounts: readonly Account[];

  /** Present only for MAS-regulated banks; undefined for non-bank providers. */
  get mas(): MasRegistration | undefined {
    return undefined;
  }

  get id(): string {
    return this.info.id;
  }

  get routeSegment(): string {
    return this.info.routeSegment;
  }

  get name(): string {
    return this.info.name;
  }

  get website(): string {
    return this.info.website;
  }

  get logo(): string {
    return this.info.logo;
  }

  get description(): string {
    return this.info.description;
  }
}
