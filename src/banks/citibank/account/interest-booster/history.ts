import { RateSnapshot } from "../../../core/rate_snapshot";
import { citi_interest_booster_11_2025 } from "./interest";

export class CitiInterestBoosterHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-11-01",
      interestFn: citi_interest_booster_11_2025,
      sourceUrl:
        "https://www.citibank.com.sg/pdf/0923/citi-interest-booster-account-terms-and-conditions.pdf",
      changeSummary:
        "Base: 1.5% on first S$50K (0.01% above)\nSpend ≥S$500: +0.2%\nInvest ≥S$1K: +0.6%\nInsurance ≥S$5K: +0.6%\nLoan ≥S$500K: +0.8%\nSave (ADB +S$1.5K): +0.2%\nBirthday month: +0.1%\nCap: first S$50K\nMax 4.0% p.a.",
    }),
  ];
}
