import { RateSnapshot } from "@/banks/core/rate_snapshot";
import {
  maribank_interest_05_2025,
  maribank_interest_06_2025,
  maribank_interest_09_2025,
  maribank_interest_12_2025,
  maribank_interest_08_2026,
  maribank_interest_01_2027,
} from "./interest";

export class MaribankHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-05-01",
      interestFn: maribank_interest_05_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-rates-drop-for-mari-savings-account-and-gxs-boost-pockets/",
      changeSummary: "Flat 2.28% p.a. on first $100K",
    }),
    new RateSnapshot({
      effectiveDate: "2025-06-01",
      interestFn: maribank_interest_06_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-mari-savings-account-drops-rate-to-1-88-from-16th-june-2025/",
      changeSummary: "Reduced to 1.88% p.a. (from 2.28%)",
    }),
    new RateSnapshot({
      effectiveDate: "2025-09-01",
      interestFn: maribank_interest_09_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-trust-bank-and-maribank-slash-interest-rates-from-1st-september-2025/",
      changeSummary: "Reduced to 1.28% p.a. (from 1.88%)",
    }),
    new RateSnapshot({
      effectiveDate: "2025-12-27",
      interestFn: maribank_interest_12_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-maribank-and-chocolate-finance-dropping-rates-from-1st-december-2025/",
      changeSummary: "Reduced to 0.88% p.a. (from 1.28%)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-08-17",
      interestFn: maribank_interest_08_2026,
      sourceUrl: "https://www.maribank.sg/product/mari-savings-account/",
      changeSummary:
        "Base 0.88% p.a. now stacks with bonus tiers (no cap):\nSalary ≥ S$500/mo: +0.20% p.a.\nShopeeVIP member: +0.40% p.a.\n(New-user +1.60% for first 30 days is a promo, not modelled)\nMax 1.48% p.a.",
    }),
    new RateSnapshot({
      effectiveDate: "2027-01-01",
      interestFn: maribank_interest_01_2027,
      sourceUrl:
        "https://www.maribank.sg/promo/mari-savings-account-bonus-interest-promotion",
      changeSummary:
        "Salary crediting bonus raised 0.20% → 0.40% p.a.\nBonus promotion extended to 30 June 2027.\nBase 0.88% and ShopeeVIP +0.40% unchanged.\nMax 1.68% p.a.",
    }),
  ];
}
