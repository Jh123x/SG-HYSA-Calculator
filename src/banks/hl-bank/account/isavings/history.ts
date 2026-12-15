import { RateSnapshot } from "@/banks/core/rate_snapshot";
import { hl_bank_isavings_11_2025 } from "./interest";

export class HlBankISavingsHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-11-01",
      interestFn: hl_bank_isavings_11_2025,
      sourceUrl:
        "https://www.hlbank.com.sg/en/personal-banking/news_updates/isavingsNR.html",
      changeSummary:
        "Rates effective 1 November 2025: 1.00% (first $20K), 0.68% (next $180K), 1.08% (next $2.8M), 0.08% (above $3M).",
    }),
  ];
}
