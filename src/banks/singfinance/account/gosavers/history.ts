import { RateSnapshot } from "@/banks/core/rate_snapshot";
import {
  singfinance_gosavers_08_2026,
  singfinance_gosavers_11_2026,
} from "./interest";

export class SingFinanceGoSaversHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2026-08-18",
      interestFn: singfinance_gosavers_08_2026,
      sourceUrl:
        "https://thefinance.sg/2026/08/20/buffed-singfinance-increases-rates-for-sif-gosavers-account-in-august-2026/",
      changeSummary:
        "Rates effective 18 August 2026: 1.30% (first $100K), 1.30% (next $150K), 1.28% (next $150K), 1.29% (next $100K), 1.30% (above $500K).",
    }),
    new RateSnapshot({
      effectiveDate: "2026-11-11",
      interestFn: singfinance_gosavers_11_2026,
      sourceUrl: "https://www.singfinance.com.sg/gosavers-account/",
      changeSummary:
        "First $100K raised 1.30%→1.60%; the remaining tiers are unchanged.",
    }),
  ];
}
