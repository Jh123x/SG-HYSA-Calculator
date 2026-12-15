import { RateSnapshot } from "@/banks/core/rate_snapshot";
import {
  rhb_high_yield_savings_plus_01_2026,
  rhb_high_yield_savings_plus_06_2025,
} from "./interest";

export class RhbHighYieldSavingsPlusHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-06-01",
      interestFn: rhb_high_yield_savings_plus_06_2025,
      sourceUrl:
        "https://rhbgroup.com.sg/dam/jcr:98394f8b-4141-4685-bfdc-494135e614f3/Depositrates.pdf",
      changeSummary:
        "Rates effective 1 June 2025: 1.20% (first $50K), 1.30% (next $25K), 1.40% (next $25K), 1.50% (above $100K).",
    }),
    new RateSnapshot({
      effectiveDate: "2026-01-01",
      interestFn: rhb_high_yield_savings_plus_01_2026,
      sourceUrl:
        "https://www.rhbgroup.com.sg/rhb/personal/deposits/high-yield-savings-plus-account",
      changeSummary:
        "Reduced all tiers: 0.70% (first $50K), 0.80% (next $25K), 0.90% (next $25K), 1.00% (above $100K).",
    }),
  ];
}
