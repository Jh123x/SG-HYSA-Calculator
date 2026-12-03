import type { MasBankingTier } from "../../types/mas";

export interface MasRegistrationInit {
  /** Primary banking licence type — the tier shown on the rate card. */
  tier: MasBankingTier;
  /** Exact institution name in the MAS Financial Institutions Directory. */
  institution: string;
  /** MAS FID detail page for the institution. */
  url: string;
  /** Other MAS licence types/statuses held by the same institution. */
  also?: readonly MasBankingTier[];
}

/**
 * A tracked bank's registration in the MAS Financial Institutions Directory.
 *
 * Only institutions that appear in the directory have one of these. Non-bank
 * providers (e.g. Chocolate Finance) do not.
 */
export class MasRegistration {
  readonly tier: MasBankingTier;
  readonly institution: string;
  readonly url: string;
  readonly also?: readonly MasBankingTier[];

  constructor({ tier, institution, url, also }: MasRegistrationInit) {
    this.tier = tier;
    this.institution = institution;
    this.url = url;
    this.also = also ? [...also] : undefined;
  }
}
