import { RateSnapshot } from "@/banks/core/rate_snapshot";
import {
  singapura_vivid_10_2025,
  singapura_vivid_12_2026,
} from "./interest";

export class SingapuraFinanceVividSavingsHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-10-01",
      interestFn: singapura_vivid_10_2025,
      sourceUrl:
        "https://www.singapurafinance.com.sg/personal/vivid-savings/",
      changeSummary:
        "Rates effective 1 October 2025: 0.60% (first $10K), 1.28% (next $190K); above $200K the entire balance earns 0.60%.",
    }),
    new RateSnapshot({
      effectiveDate: "2026-12-01",
      interestFn: singapura_vivid_12_2026,
      sourceUrl:
        "https://www.singapurafinance.com.sg/personal/vivid-savings/",
      changeSummary:
        "Raised: 0.60%→0.88% (first $10K), 1.28%→1.68% (next $190K); above $200K the entire balance earns 0.60%→1.18%.",
    }),
  ];
}
