import { RateSnapshot } from "@/banks/core/rate_snapshot";
import { ocbc_savings_interest_05_2024 } from "./interest";

export class OcbcSavingsHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2024-05-01",
      interestFn: ocbc_savings_interest_05_2024,
      sourceUrl:
        "https://www.ocbc.com/personal-banking/deposits/accounts-interest-rates.page",
      changeSummary:
        "Basic savings account: 0.05% p.a. on the entire balance.\nNo bonus categories or qualifying criteria.",
    }),
  ];
}
