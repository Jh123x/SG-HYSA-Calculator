import { RateSnapshot } from "@/banks/core/rate_snapshot";
import { maybank_isavvy_plus_06_2026 } from "./interest";

export class MaybankIsavvyPlusHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2026-06-11",
      interestFn: maybank_isavvy_plus_06_2026,
      sourceUrl:
        "https://www.maybank2u.com.sg/en/personal/about_us/important-notices/2026/changes-current-savings-accounts-interest-hibah-tiers-rates.page",
      changeSummary:
        "Flat tiered base (0.1875%–0.38%) + 1.52% top-up bonus with monthly ADB increment",
    }),
    new RateSnapshot({
      effectiveDate: "2026-11-25",
      interestFn: maybank_isavvy_plus_06_2026,
      sourceUrl:
        "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      changeSummary:
        "Base tiers effective 25 November 2026 (unchanged):\n0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K)\n+1.52% six-monthly bonus if ADB rises each month",
    }),
    new RateSnapshot({
      effectiveDate: "2026-12-24",
      interestFn: maybank_isavvy_plus_06_2026,
      sourceUrl:
        "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      changeSummary:
        "Base tiers effective 24 December 2026 (unchanged):\n0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K)\n+1.52% six-monthly bonus if ADB rises each month",
    }),
  ];
}
