import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  trust_bank_flex_10_2025,
  trust_bank_flex_03_2026,
  trust_bank_flex_07_2026,
} from "./interest";

export class TrustFlexHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-10-08",
      interestFn: trust_bank_flex_10_2025,
      sourceUrl:
        "https://fintechnews.sg/119890/digital-banking-news-singapore/trust-bank-flex-savings/",
      changeSummary:
        "Flex Plan launched. 8 bonus scoops:\nrefer (+1.20%), invest S$20K (+0.70%), salary (+0.50%),\n$100K ADB (+0.40%), card spend (+0.30% NTUC/+0.20%),\nADB inc $3K (+0.20%), PayNow $1.5K (+0.20%), FX S$500 (+0.20%).\nBase 0.10%. Up to 2.50% p.a. on S$1.2M. Trust+ required.",
    }),
    new RateSnapshot({
      effectiveDate: "2026-03-01",
      interestFn: trust_bank_flex_03_2026,
      sourceUrl: "https://growbeansprout.com/trust-bank-singapore-review",
      changeSummary:
        "Rate cut:\nBase: 0.05% (was 0.10%)\nSalary: +0.45% (was +0.50%)\n$100K ADB: +0.30% (was +0.40%)\nCard spend (NTUC): +0.20% (was +0.30%)\nCard spend (non-NTUC): +0.10% (was +0.20%)\nPayNow: +0.15% (was +0.20%)\nFX: +0.15% (was +0.20%)\nRefer (+1.20%) and Invest (+0.70%) unchanged.\nMax 2.40% p.a.",
    }),
    new RateSnapshot({
      effectiveDate: "2026-06-05",
      interestFn: trust_bank_flex_07_2026,
      sourceUrl: "https://trustbank.sg/trust-plus/",
      changeSummary:
        "8 bonus scoops:\nrefer (+1.20%), invest S$20K (+0.70%), salary (+0.45%),\n$100K ADB (+0.30%), card spend (+0.20% NTUC/+0.10%),\nADB inc $3K (+0.20%), PayNow $1.5K (+0.15%), FX S$500 (+0.15%).\nMax 2.40% p.a. on S$1.2M.",
    }),
  ];
}
