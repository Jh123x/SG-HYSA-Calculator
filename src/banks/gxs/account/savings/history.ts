import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  gxs_interest_07_2025,
  gxs_interest_08_2025,
  gxs_interest_06_2026,
  gxs_interest_10_2026,
  gxs_interest_11_2026,
} from "./interest";

export class GxsSavingsHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-07-01",
      interestFn: gxs_interest_07_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-gxs-trust-bank-and-chocolate-finance-announce-drop-in-rates/",
      changeSummary: "Boost Pocket: $60K at 2.58%,\nSaving Pockets: $35K at 1.68%",
    }),
    new RateSnapshot({
      effectiveDate: "2025-08-01",
      interestFn: gxs_interest_08_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-gxs-slashes-interest-1-38-p-a-6th-august-2025/",
      changeSummary:
        "Boost Pocket: $85K at 1.38% (reduced from 2.58%).\nSaving Pockets: $10K at 1.08%",
    }),
    new RateSnapshot({
      effectiveDate: "2026-06-05",
      interestFn: gxs_interest_06_2026,
      changeSummary:
        "Boost Pocket: $85K at 1.22% (reduced from 1.38%).\nSaving Pockets unchanged",
    }),
    new RateSnapshot({
      effectiveDate: "2026-10-01",
      interestFn: gxs_interest_10_2026,
      sourceUrl: "https://www.gxs.com.sg/savings-account",
      changeSummary:
        "New scheme: Saving Pockets becomes a limited-time promo (no standing rate).\nBalance above Boost Pocket now earns Main Account 0.88% (was Saving Pockets 1.08%).\nBoost Pocket 3-month unchanged at 1.22%.",
    }),
    new RateSnapshot({
      effectiveDate: "2026-11-25",
      interestFn: gxs_interest_11_2026,
      sourceUrl:
        "https://help.gxs.com.sg/GXS_Savings_Account/Boost_Pocket/What_interest_do_I_earn_for_funds_in_my_Boost_Pocket%3F",
      changeSummary:
        "3-month Boost Pocket raised: bonus 0.34% → 0.62%, total 1.22% → 1.50% p.a.\nMain Account unchanged at 0.88%.",
    }),
  ];
}
