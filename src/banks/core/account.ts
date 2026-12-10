import type { AccountInfo } from "./account_info";
import { deriveCurrentFromHistory } from "./current_rate";
import { deriveFactors } from "./factors";
import type { RateSnapshot } from "./rate_snapshot";

/**
 * A savings product offered by an institution.
 *
 * `slug` is the internal/legacy account id. Public URLs are built from the
 * owning institution route plus `routeSegment` (`/bank/<bank>/<account>`).
 * Rate changes live in `history` as dated snapshots.
 */
export abstract class Account {
  abstract readonly info: AccountInfo;
  abstract readonly history: readonly RateSnapshot[];

  private factorsCache?: readonly string[];

  get slug(): string {
    return this.info.slug;
  }

  get routeSegment(): string {
    return this.info.routeSegment;
  }

  get name(): string {
    return this.info.name;
  }

  get url(): string {
    return this.info.url;
  }

  /** Account-specific logo, if the product is branded differently from its bank. */
  get logo(): string | undefined {
    return this.info.logo;
  }

  get description(): string {
    return this.info.description;
  }

  /** Rate-free, account-specific copy shown under the page H1. */
  get intro(): string {
    return this.info.intro;
  }

  /** Profile factors that affect this account's current rate (auto-derived). */
  get factors(): readonly string[] {
    if (!this.factorsCache) {
      this.factorsCache = deriveFactors(
        deriveCurrentFromHistory(this.history).interestFn,
      );
    }
    return this.factorsCache;
  }

  /** True when the current rate reads the profile's age. */
  get isAgeDependent(): boolean {
    return this.factors.includes("Age");
  }
}
