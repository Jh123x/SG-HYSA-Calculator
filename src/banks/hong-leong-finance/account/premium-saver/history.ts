import { RateSnapshot } from "@/banks/core/rate_snapshot";
import { hlf_premium_saver_08_2025 } from "./interest";

export class HlfPremiumSaverHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-08-06",
      interestFn: hlf_premium_saver_08_2025,
      sourceUrl:
        "https://www.hlf.com.sg/personal/deposits/premium-saver-savings-account.php",
      changeSummary:
        "Premium SAVER Account rates: 1.20% (S$500 to <S$200K), 1.08% (S$200K to <S$1M), 0.88% (S$1M to S$5M); the tier rate applies to the entire balance.",
    }),
  ];
}
