import { RateSnapshot } from "../../../core/rate_snapshot";
import {
  stand_chart_interest_before_06_25,
  stand_chart_interest_06_2025,
  stand_chart_interest_06_2026,
} from "./interest";

export class StandardCharteredBonusSaverHistory {
  readonly snapshots: readonly RateSnapshot[] = [
    new RateSnapshot({
      effectiveDate: "2025-01-01",
      interestFn: stand_chart_interest_before_06_25,
      sourceUrl:
        "https://www.sc.com/sg/important-information/bonussaver-revision/",
      changeSummary:
        "Salary 1% / Spend 1% /\nInsurance 2% / Investment 2% on first $100K",
    }),
    new RateSnapshot({
      effectiveDate: "2025-06-01",
      interestFn: stand_chart_interest_06_2025,
      sourceUrl:
        "https://sethisfy.com/buffed-bonussaver-increases-rates-3-05-2-5-p-a-possible/",
      changeSummary:
        "Salary +1.5% (was +1%), Spend +1.5% (was +1%),\nInsurance +2.5% (was +2%), Investment +2.5% (was +2%)",
    }),
    new RateSnapshot({
      effectiveDate: "2026-05-01",
      interestFn: stand_chart_interest_06_2026,
      sourceUrl:
        "https://www.sc.com/sg/important-information/revision-of-bonusaver-myway-jumpstartaccount/",
      changeSummary:
        "Bonus rates lowered on first $100K:\nSalary: +0.9% (was +1%)\nSpend: +0.9% (was +1%)\nInsurance: +2.5% (unchanged; threshold $12K → $24K)\nInvestment: +1.5% (was +2.5%; threshold $20K → $30K)",
    }),
  ];
}
