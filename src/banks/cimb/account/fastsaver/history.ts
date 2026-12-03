import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  cimb_fastsaver_interest_11_2022,
  cimb_fastsaver_interest_10_2024,
  cimb_fastsaver_interest_04_2025,
  cimb_fastsaver_interest_08_2025,
  cimb_fastsaver_interest_09_2025,
  cimb_fastsaver_interest_10_2025,
  cimb_fastsaver_interest_01_2026,
} from "./interest";

export class CimbFastSaverHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2022-11-01",
      interestFn: cimb_fastsaver_interest_11_2022,
      sourceUrl:
        "https://web.archive.org/web/2023/https://www.cimb.com.sg/en/personal/help-support/rates-charges/rates/savings-account-rates.html",
      changeSummary:
        "Rates effective 1 Nov 2022: 1.50% (first $25K), 2.50% (next $25K), 3.50% (next $25K), 0.80% (above $75K).\nSalary ≥S$1,000: +0.50%; card spend ≥S$300: +1.00% / ≥S$800: +1.50%, both on the first $25K.",
    }),
    new RateSnapshot({
      effectiveDate: "2024-10-01",
      interestFn: cimb_fastsaver_interest_10_2024,
      sourceUrl:
        "https://web.archive.org/web/2024/https://www.cimb.com.sg/en/personal/help-support/rates-charges/rates/savings-account-rates.html",
      changeSummary:
        "Reduced: 1.50%→1.19% (first $25K), 2.50%→2.19% (next $25K), 3.50%→3.30% (next $25K).\nAbove $75K unchanged at 0.80%.\nCard and salary bonuses unchanged.",
    }),
    new RateSnapshot({
      effectiveDate: "2025-04-01",
      interestFn: cimb_fastsaver_interest_04_2025,
      sourceUrl:
        "https://www.cimb.com.sg/en/personal/important-notices/2025/revision-of-interest-profit-rates-apr25.html",
      changeSummary:
        "Third tier cut 3.30%→2.70%; first two tiers and above $75K unchanged.\nCard and salary bonuses unchanged.",
    }),
    new RateSnapshot({
      effectiveDate: "2025-08-05",
      interestFn: cimb_fastsaver_interest_08_2025,
      sourceUrl:
        "https://www.cimb.com.sg/en/personal/important-notices/2025/revision-of-interest-profit-rates-aug25.html",
      changeSummary:
        "Reduced: 1.19%→0.88%, 2.09%→1.78%, 2.70%→2.50%. Above $75K unchanged at 0.80%.",
    }),
    new RateSnapshot({
      effectiveDate: "2025-09-20",
      interestFn: cimb_fastsaver_interest_09_2025,
      sourceUrl:
        "https://www.cimb.com.sg/en/personal/important-notices/2025/revision-of-interest-profit-rates-sep25.html",
      changeSummary:
        "Reduced: 0.88%→0.68%, 1.78%→1.48%, 2.50%→2.18%. Above $75K unchanged at 0.80%.",
    }),
    new RateSnapshot({
      effectiveDate: "2025-10-20",
      interestFn: cimb_fastsaver_interest_10_2025,
      sourceUrl:
        "https://www.cimb.com.sg/en/personal/important-notices/2025/revision-of-interest-profit-rates-oct25.html",
      changeSummary:
        "Cut: 0.68%→0.50%, 1.48%→1.08%, 2.18%→1.58%, above $75K 0.80%→0.50%.\nCard +1.00% (≥S$300) / +1.50% (≥S$800) and salary +0.50% unchanged.",
    }),
    new RateSnapshot({
      effectiveDate: "2026-01-01",
      interestFn: cimb_fastsaver_interest_01_2026,
      sourceUrl:
        "https://web.archive.org/web/2026/https://www.cimbpreferred.com.sg/content/dam/cimbsg/personal/document/tnc/promotions/2026/casa---bundle/fs-vs-bundle-promo.pdf",
      changeSummary:
        "Base tiers unchanged.\nCard bonus reduced to +1.00% with ≥S$800 spend (was +1.00% at ≥S$300 or +1.50% at ≥S$800).\nSalary +0.50% unchanged.",
    }),
  ];
}
