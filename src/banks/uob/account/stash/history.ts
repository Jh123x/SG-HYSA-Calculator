import { RateSnapshot } from "@/banks/core/rate_snapshot";
import {
  uob_stash_interest_07_2025,
  uob_stash_interest_11_2026,
  uob_stash_interest_12_2025,
} from "./interest";

export class UobStashHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-07-01",
      interestFn: uob_stash_interest_07_2025,
      sourceUrl:
        "https://www.uob.com.sg/assets/web-resources/personal/pdf/save/news-announcements/revision-of-interest-rate-stash-acc-202507.pdf",
      changeSummary:
        "Tier rates cut:\nnext $30K 2.00% → 1.60%\nnext $30K 3.00% → 2.20%\nnext $30K 5.00% → 3.00%\nMax EIR on $100K: 3.00% → 2.04%",
    }),
    new RateSnapshot({
      effectiveDate: "2025-12-01",
      interestFn: uob_stash_interest_12_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-uob-stash-reduces-interest-rates-max-effective-rate-at-1-51-p-a-from-1st-december-2025/",
      changeSummary:
        "Tier rates cut:\nnext $30K 1.60% → 1.40%\nnext $30K 2.20% → 1.60%\nnext $30K 3.00% → 2.00%\nMax EIR on $100K: 2.04% → 1.51%",
    }),
    new RateSnapshot({
      effectiveDate: "2026-11-01",
      interestFn: uob_stash_interest_11_2026,
      sourceUrl:
        "https://www.uob.com.sg/assets/web-resources/personal/pdf/save/savings-accounts/stash-account/revision-of-interest-rates-202611.pdf",
      changeSummary:
        "Tier rates raised:\nnext $30K 1.40% → 1.50%\nnext $30K 1.60% → 1.90%\nnext $30K 2.00% → 3.00%\nMax EIR on $100K: 1.51% → 1.92%",
    }),
  ];
}
