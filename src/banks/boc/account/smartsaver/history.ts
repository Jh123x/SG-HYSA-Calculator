import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  bank_of_china_smart_saver_08_2025,
  bank_of_china_smart_saver_11_2025,
} from "./interest";

export class BocSmartSaverHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-08-01",
      interestFn: bank_of_china_smart_saver_08_2025,
      sourceUrl:
        "https://sethisfy.com/boc-smartsaver-dropping-interest-by-0-70-p-a-1st-august-2025/",
      changeSummary:
        "Salary cut 1.50%→0.80%, Wealth bonus up 2.75%→3.00%.\nMax 2.35% on S$100K (without insurance).",
    }),
    new RateSnapshot({
      effectiveDate: "2025-11-01",
      interestFn: bank_of_china_smart_saver_11_2025,
      sourceUrl:
        "https://sethisfy.com/boc-smartsaver-getting-up-to-4-60-p-a-with-this-savings-account/",
      changeSummary:
        "Prevailing 0.20%→0.10%, Card 0.75/1.25→0.60/0.90%, Salary 0.80%→0.50% (S$2K→S$3K).\nMax 1.60% on S$100K.",
    }),
  ];
}
