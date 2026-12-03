import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  uob_interest_2024_05,
  uob_interest_2025_05,
  uob_interest_2025_09,
  uob_interest_2025_12,
} from "./interest";

export class UobOneHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2024-05-01",
      interestFn: uob_interest_2024_05,
      sourceUrl:
        "https://milelion.com/2024/04/01/uob-one-account-cutting-interest-rates-to-4-p-a-from-may-2024/",
      changeSummary:
        "EIR cut from 5% to 4% p.a. Cap raised from $100K to $150K.\nNew 6-tier structure:\n1st $30K 3.85%→3%, next $30K 3.9%→3%,\nnext $15K 4.85%→3%, next $25K 7.8%→4.5%,\nnext $25K 0.05%→4.5%, new top tier $25K at 6%.\nGIROs tier also restructured to 6 tiers",
    }),
    new RateSnapshot({
      effectiveDate: "2025-05-01",
      interestFn: uob_interest_2025_05,
      sourceUrl:
        "https://milelion.com/2025/04/01/uob-one-account-nerfing-interest-rates-to-3-3-p-a-from-may-2025/",
      changeSummary:
        "EIR cut from 4% to 3.3% p.a.\nTop tier (Spend $500 + Salary):\n1st $75K 3%→2.3%, next $50K 4.5%→3.8%, next $25K 6%→5.3%.\nGIROs tier: 1st $75K 2%→1.5%, next $50K 3%→2.5%",
    }),
    new RateSnapshot({
      effectiveDate: "2025-09-01",
      interestFn: uob_interest_2025_09,
      sourceUrl:
        "https://milelion.com/2025/08/01/uob-one-account-nerfing-interest-rates-to-2-5-p-a-from-september-2025/",
      changeSummary:
        "Top tier (Spend $500 + Salary):\n1st $75K: 2.3% → 1.5%\nnext $50K: 3.8% → 3%\nnext $25K: 5.3% → 4.5%\nGIROs tier: 1st $75K: 1.5% → 1%\nnext $50K: 2.5% → 2%\nMax EIR: 3.3% → 2.5%",
    }),
    new RateSnapshot({
      effectiveDate: "2025-12-01",
      interestFn: uob_interest_2025_12,
      sourceUrl:
        "https://www.uob.com.sg/assets/web-resources/personal/pdf/save/everyday-accounts/revision-of-interest-rates-for-uob-one-account.pdf",
      changeSummary:
        "Top tier cut again:\n1st $75K: 1.5% → 1%\nnext $50K: 3% → 2.5%\nnext $25K: 4.5% → 3.4%\nGIROs tier unchanged\nMax EIR: 2.5% → 1.9%",
    }),
  ];
}
