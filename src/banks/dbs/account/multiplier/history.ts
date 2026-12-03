import { RateSnapshot } from "../../../core/rate_snapshot";
import { dbs_multiplier_interest } from "./interest";

export class DbsMultiplierHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2023-08-01",
      interestFn: dbs_multiplier_interest,
      sourceUrl:
        "https://growbeansprout.com/dbs-multiplier-account-review",
      changeSummary:
        "Simplified structure: lowered eligible transaction threshold from S$2,000 to S$500.\nStreamlined tiers (3×3 table), introduced age-based rules (under-29 bonus without salary).\nMax 4.10% p.a. on first S$100,000.",
    }),
    new RateSnapshot({
      effectiveDate: "2025-10-14",
      interestFn: dbs_multiplier_interest,
      sourceUrl:
        "https://www.dbs.com.sg/personal/deposits/bank-earn/multiplier",
      changeSummary: "No rate change — same multiplier tiers as Aug 2023",
    }),
  ];
}
