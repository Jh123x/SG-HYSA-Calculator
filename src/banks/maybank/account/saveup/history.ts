import { RateSnapshot } from "@/banks/core/rate_snapshot";
import {
  maybank_save_up_10_2025,
  maybank_save_up_06_2026,
} from "./interest";

export class MaybankSaveUpHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-10-01",
      interestFn: maybank_save_up_10_2025,
      sourceUrl:
        "https://sethisfy.com/maybank-save-up-program-launches-october-2025/",
      changeSummary:
        "Category bonus: up to 3 categories\n(GIRO/Salary, Spend $500, Invest $25K, Insurance $5K, Loan $10K).\nMax bonus: 2.75% (1st $50K) + 3.75% (next $25K)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-06-11",
      interestFn: maybank_save_up_06_2026,
      sourceUrl:
        "https://www.maybank2u.com.sg/en/personal/about_us/important-notices/2026/changes-current-savings-accounts-interest-hibah-tiers-rates.page",
      changeSummary:
        "Category bonus removed.\nFlat tiered: 0.1875% (<$3K), 0.25% ($3K–$50K), 0.3125% (>$50K)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-11-25",
      interestFn: maybank_save_up_06_2026,
      sourceUrl:
        "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      changeSummary:
        "Rates effective 25 November 2026 (tiers unchanged):\n0.1875% (<$3K), 0.25% ($3K–$50K), 0.3125% (>$50K)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-12-24",
      interestFn: maybank_save_up_06_2026,
      sourceUrl:
        "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      changeSummary:
        "Rates effective 24 December 2026 (tiers unchanged):\n0.1875% (<$3K), 0.25% ($3K–$50K), 0.3125% (>$50K)",
    }),
  ];
}
