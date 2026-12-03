import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  trust_bank_05_2025,
  trust_bank_06_2025,
  trust_bank_08_2025,
  trust_bank_signature_10_2025,
  trust_bank_signature_06_2026,
} from "./interest";

export class TrustSignatureHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-05-01",
      interestFn: trust_bank_05_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-gxs-trust-bank-and-chocolate-finance-announce-drop-in-rates/",
      changeSummary:
        "Base 0.75%. Spend $150 +0.4%, NTUC +0.35%, $100K +0.5%, Salary $1.5K +0.75%. Cap $800K",
    }),
    new RateSnapshot({
      effectiveDate: "2025-06-01",
      interestFn: trust_bank_06_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-gxs-trust-bank-and-chocolate-finance-announce-drop-in-rates/",
      changeSummary:
        "Base: 0.5% (was 0.75%)\nSpend $150: +0.3% (was +0.4%)\nNTUC: +0.2% (was +0.35%)\n$100K bonus: +0.75% (was +0.5%)\nSalary: +0.5% (was +0.75%)\nCap: S$1.2M (was S$800K)",
    }),
    new RateSnapshot({
      effectiveDate: "2025-08-01",
      interestFn: trust_bank_08_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-gxs-trust-bank-and-chocolate-finance-announce-drop-in-rates/",
      changeSummary: "$100K tier ↓0.5% (0.75%→0.5%)",
    }),
    new RateSnapshot({
      effectiveDate: "2025-10-01",
      interestFn: trust_bank_signature_10_2025,
      sourceUrl:
        "https://sethisfy.com/nerfed-trust-bank-and-maribank-slash-interest-rates-from-1st-september-2025/",
      changeSummary:
        "Base: 0.1% (was 0.5%)\nSpend $150: +0.2% (was +0.3%)\nNTUC: +0.1% (was +0.2%)\n$100K bonus: +0.4% (was +0.75%)\nSalary unchanged at +0.5%",
    }),
    new RateSnapshot({
      effectiveDate: "2026-06-05",
      interestFn: trust_bank_signature_06_2026,
      sourceUrl: "https://growbeansprout.com/trust-bank-singapore-review",
      changeSummary:
        "Base: 0.05% (was 0.1%)\nSpend (non-NTUC): +0.1% (was +0.2%)\n$100K bonus: +0.3% (was +0.4%)\nSalary: +0.45% (was +0.5%)\nSpend (NTUC) unchanged at +0.2%",
    }),
  ];
}
