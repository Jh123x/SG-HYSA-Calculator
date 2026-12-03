import { RateSnapshot } from "../../../core/rate_snapshot";
import { hsbc_ega_11_2025, hsbc_ega_11_2026 } from "./interest";

export class HsbcEgaHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-11-01",
      interestFn: hsbc_ega_11_2025,
      sourceUrl:
        "https://web.archive.org/web/2025/https://www.hsbc.com.sg/content/dam/hsbc/sg/documents/accounts/everyday-global/terms-and-conditions-governing-everydayrewards-programme-new.pdf",
      changeSummary:
        "Everyday+ Rewards (from 1 Nov 2025).\nBase 0.05% p.a. on entire balance.\n+1.00% p.a. on monthly top-up (capped at S$300/month).\nTop-up = increase in Deposits ADB from Fresh Funds vs previous month.\nAssumes a S$2K deposit (S$5K Premier) and 5 Eligible Transactions.",
    }),
    new RateSnapshot({
      effectiveDate: "2026-11-01",
      interestFn: hsbc_ega_11_2026,
      sourceUrl: "https://www.hsbc.com.sg/accounts/rewardsplus/",
      changeSummary:
        "HSBC Rewards+ launched, replacing Everyday+.\nBase 0.01% on entire balance.\nSalary ≥S$5K: +1.50%\nSpend ≥S$1K: +0.25%\nInvest ≥S$50K: +1.50%\nInsurance ≥S$12K/yr: +1.50%\nNew home loan ≥S$500K: +1.25%\nBoosted rates capped at first S$100K\nMax 6.01% p.a.",
    }),
  ];
}
