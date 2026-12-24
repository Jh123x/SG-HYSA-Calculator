import { RateSnapshot } from "@/banks/core/rate_snapshot";
import { maybank_isavvy_06_2026 } from "./interest";

export class MaybankIsavvyHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2026-06-11",
      interestFn: maybank_isavvy_06_2026,
      sourceUrl:
        "https://www.maybank2u.com.sg/en/personal/about_us/important-notices/2026/changes-current-savings-accounts-interest-hibah-tiers-rates.page",
      changeSummary:
        "Simplified tiered rates: 0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-11-25",
      interestFn: maybank_isavvy_06_2026,
      sourceUrl:
        "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      changeSummary:
        "Rates effective 25 November 2026 (tiers unchanged):\n0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-12-24",
      interestFn: maybank_isavvy_06_2026,
      sourceUrl:
        "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      changeSummary:
        "Rates effective 24 December 2026 (tiers unchanged):\n0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K)",
    }),
  ];
}
