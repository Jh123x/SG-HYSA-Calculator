import { RateSnapshot } from "@/banks/core/rate_snapshot";
import { posb_savings_interest_05_2024 } from "./interest";

export class PosbSavingsHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2024-05-01",
      interestFn: posb_savings_interest_05_2024,
      sourceUrl:
        "https://www.posb.com.sg/personal/rates-online/deposit-rates.page",
      changeSummary:
        "Standard savings account: 0.05% p.a. on the entire balance.\nNo bonus categories or qualifying criteria.",
    }),
  ];
}
