import { RateSnapshot } from "../../../core/rate_snapshot";
import { trust_bank_zen_06_2026 } from "./interest";

export class TrustZenHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2026-06-05",
      interestFn: trust_bank_zen_06_2026,
      sourceUrl: "https://growbeansprout.com/trust-bank-singapore-review",
      changeSummary: "Flat 0.4% p.a. up to S$1.2 million",
    }),
  ];
}
