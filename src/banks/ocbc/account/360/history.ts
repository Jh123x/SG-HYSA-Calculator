import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  ocbc_interest_07_2025,
  ocbc_interest_08_2025,
  ocbc_interest_05_2026,
  ocbc_interest_08_2026,
  ocbc_interest_12_2026,
} from "./interest";

export class Ocbc360History {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-07-01",
      interestFn: ocbc_interest_07_2025,
      sourceUrl:
        "https://milelion.com/2025/03/23/ocbc-360-account-cutting-interest-rates-from-may-2025/",
      changeSummary:
        "Bonus rates (1st $75K / next $25K):\nSalary: +1.6% / +3.2%\nSave: +0.6% / +1.2%\nSpend: +0.5% (both tiers)\nInsurance: +1.2% / +2.4%\nInvestment: +1.2% / +2.4%\n$250K balance: +2.2% (both tiers)",
    }),
    new RateSnapshot({
      effectiveDate: "2025-08-01",
      interestFn: ocbc_interest_08_2025,
      sourceUrl:
        "https://milelion.com/2025/06/28/ocbc-360-account-cuts-interest-rates-again-from-august-2025/",
      changeSummary:
        "Bonus rates lowered (1st $75K / next $25K):\nSalary: +1.2% / +2.4%\nSave: +0.4% / +0.8%\nSpend: +0.4% (both tiers)\nInsurance: +1.2% / +2.4% (unchanged)\nInvestment: +1.2% / +2.4% (unchanged)\n$250K balance: +2.0% (both tiers)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-05-01",
      interestFn: ocbc_interest_05_2026,
      sourceUrl:
        "https://milelion.com/2026/04/01/ocbc-360-account-cuts-interest-rates-from-may-2026/",
      changeSummary:
        "Bonus rates lowered (1st $75K / next $25K):\nSalary: +1.0% / +2.0%\nSave: +0.4% (both tiers)\nSpend: +0.25% (both tiers)\nInsurance: +1.0% / +2.0%\nInvestment: +1.0% / +2.0%\n$250K balance: +1.2% (both tiers)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-08-01",
      interestFn: ocbc_interest_08_2026,
      changeSummary:
        "Limited-time Save bonus (1 Aug – 31 Dec 2026):\nSave: +0.40% flat → +0.50% first $75K / +1.10% next $25K (0.65% EIR).\nMax EIR: 4.45% → 4.70% with all six categories.",
      sourceUrl:
        "https://www.ocbc.com/personal-banking/deposits/360-savings-account",
    }),
    new RateSnapshot({
      effectiveDate: "2026-12-01",
      interestFn: ocbc_interest_12_2026,
      changeSummary:
        "Rates raised (1st $75K / next $25K):\nSalary: +1.20% / +2.40%\nSave: +0.60% / +1.60% (0.85% EIR)\nSpend: +0.35% (both tiers)\nInsure: +1.00% / +2.00% (unchanged)\nInvestment: +1.00% / +2.00% (unchanged)\n$250K balance: +2.00% (both tiers)\nMax EIR: 4.45% standard (4.70% with promo) → 5.25%.\nLimited-time Save promo superseded.",
      sourceUrl:
        "https://www.channelnewsasia.com/singapore/ocbc-raise-interest-rates-savings-360-account-dec-1-6592086",
    }),
  ];
}
