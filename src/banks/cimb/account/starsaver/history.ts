import { RateSnapshot } from "@/banks/core/rate_snapshot";
import { cimb_starsaver_10_2025 } from "./interest";

export class CimbStarSaverHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-10-20",
      interestFn: cimb_starsaver_10_2025,
      sourceUrl:
        "https://www.cimb.com.sg/en/personal/help-support/rates-charges/rates/savings-account-rates.html",
      changeSummary:
        "Rates effective 20 October 2025: 0.50% (first $100K), 1.08% (next $150K), 1.58% (next $750K), 0.80% (next $4M), 0.50% (above $5M).\nFresh-funds bonuses are excluded.",
    }),
  ];
}
