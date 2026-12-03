import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  citi_wealth_first_05_2025,
  citi_wealth_first_10_2025,
  citi_wealth_first_06_2026,
  citi_wealth_first_10_2026,
} from "./interest";

export class CitiWealthFirstHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-05-01",
      interestFn: citi_wealth_first_05_2025,
      sourceUrl:
        "https://sethisfy.com/citigold-access-citibanks-priority-tier-and-stack-bonus-gifts-from-singsaver-sign-up-rewards-from-citibank/",
      changeSummary:
        "Base: 0.01%\nSpend $250: +1.5%\nInvest $50K: +1.5%\nInsurance $50K: +1.5%\nLoan $500K: +1.5%\nMonthly Acc Increase: ×0.015 bonus\nCap: $250K",
    }),
    new RateSnapshot({
      effectiveDate: "2025-10-01",
      interestFn: citi_wealth_first_10_2025,
      sourceUrl:
        "https://www.citibank.com.sg/pdf/1223/citi-wealth-first-account-tnc.pdf",
      changeSummary:
        "Monthly Acc Increase bonus replaced:\nS$3K+ adds +1.5% tier (was 0.015 × amount)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-06-05",
      interestFn: citi_wealth_first_06_2026,
      sourceUrl:
        "https://www.citibank.com.sg/personal-banking/deposits/citi-wealth-first-saving-account",
      changeSummary: "Cap increased: $250K → $500K",
    }),
    new RateSnapshot({
      effectiveDate: "2026-10-01",
      interestFn: citi_wealth_first_10_2026,
      sourceUrl:
        "https://www.citibank.com.sg/content/dam/cgcpc/sg/prelogin/www-citibank-com-sg/pdf/global_docs/pdf/cg-wf-wef-oct26.pdf",
      changeSummary:
        "Revised T&Cs (Citigold):\nSpend threshold S$250 → S$750 (bonus unchanged at +1.5%)\nSave (ADB increase ≥S$3K): +1.5% → +0.5%\nNew Salary category: +1.0% (min S$5,000)\nCap: Bonus Interest capped at first S$250K for Citigold (S$500K only for Citigold Private Client)",
    }),
  ];
}
