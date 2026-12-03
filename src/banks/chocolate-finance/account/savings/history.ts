import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  choco_finance_05_2025,
  choco_finance_06_2025,
  choco_finance_10_2025,
  choco_finance_12_2025,
  choco_finance_06_2026,
  choco_finance_11_2026,
} from "./interest";

export class ChocolateFinanceHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-05-01",
      interestFn: choco_finance_05_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-chocolate-finance-drops-top-up-rate-to-3-and-3-3-p-a-on-first-s50000-from-1st-february-2025/",
      changeSummary: "First $20K: 3.3%\nNext $30K: 3%",
    }),
    new RateSnapshot({
      effectiveDate: "2025-06-01",
      interestFn: choco_finance_06_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-gxs-trust-bank-and-chocolate-finance-announce-drop-in-rates/",
      changeSummary: "First $20K: 3% (was 3.3%)\nNext $30K: 2.7% (was 3%)",
    }),
    new RateSnapshot({
      effectiveDate: "2025-10-01",
      interestFn: choco_finance_10_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-chocolate-finance-drops-rate-1st-september-2025/",
      changeSummary: "First $20K: 2.5% (was 3%)\nNext $30K: 2.2% (was 2.7%)",
    }),
    new RateSnapshot({
      effectiveDate: "2025-12-01",
      interestFn: choco_finance_12_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-maribank-and-chocolate-finance-dropping-rates-from-1st-december-2025/",
      changeSummary: "First $20K: 2% (was 2.5%)\nNext $30K: 1.8% (was 2.2%)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-06-05",
      interestFn: choco_finance_06_2026,
      sourceUrl: "https://www.chocolatefinance.com/how-it-works",
      changeSummary:
        "First $20K unchanged 2%,\nnext tier expanded to $80K at 1.8% (was $30K)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-11-01",
      interestFn: choco_finance_11_2026,
      sourceUrl: "https://www.chocolatefinance.com/how-it-works",
      changeSummary:
        "First $20K: 2.2% (was 2%).\nNext $130K: 1.9% (was 1.8% on the next $80K).\nAbove $150K: excluded at 0% (not guaranteed / no longer savings).",
    }),
  ];
}
