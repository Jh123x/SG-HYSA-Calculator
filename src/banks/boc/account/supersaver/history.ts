import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  bank_of_china_super_saver_07_2025,
  bank_of_china_super_saver_08_2025,
  bank_of_china_super_saver_11_2025,
} from "./interest";

export class BocSuperSaverHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-07-01",
      interestFn: bank_of_china_super_saver_07_2025,
      sourceUrl:
        "https://www.bankofchina.com/sg/bocinfo/bi1/202506/t20250620_25390361.html",
      changeSummary:
        "1st $20K 1.5%, next $40K 2.2%,\nnext $40K 3.6%, remaining 1.2%",
    }),
    new RateSnapshot({
      effectiveDate: "2025-08-01",
      interestFn: bank_of_china_super_saver_08_2025,
      sourceUrl:
        "https://www.bankofchina.com/sg/bocinfo/bi1/202506/t20250620_25390361.html",
      changeSummary:
        "All tiers reduced:\n1.5%→1%, 2.2%→1.2%, 3.6%→1.6%, base 1.2%→0.8%",
    }),
    new RateSnapshot({
      effectiveDate: "2025-11-01",
      interestFn: bank_of_china_super_saver_11_2025,
      sourceUrl:
        "https://www.bankofchina.com/sg/bocinfo/bi1/202509/t20250929_25516576.html",
      changeSummary:
        "Further reduced:\n1%→0.5%, 1.2%→0.8%, 1.6%→1%, base 0.8%→0.5%",
    }),
  ];
}
