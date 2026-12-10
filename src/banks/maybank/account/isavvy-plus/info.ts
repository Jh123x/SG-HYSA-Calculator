import { AccountInfo } from "@/banks/core/account_info";

export class MaybankIsavvyPlusInfo extends AccountInfo {
  constructor() {
    super({
      slug: "maybank-isavvy-plus",
      routeSegment: "isavvy-plus",
      name: "Maybank iSAVvy Plus",
      url: "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      description:
        "Flat tiered base rates: 0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K).\nRates effective from 25 November 2026.\n+1.52% p.a. bonus paid every 6 months if ADB increases each month (not included in the estimate).",
      intro:
        "Maybank iSAVvy Plus shares the flat tier structure of the standard iSAVvy account, but adds a six-monthly bonus when the average daily balance rises each month. That bonus is not included in the calculator's standing rate, so the result here is the base tier only, without salary or card conditions.",
    });
  }
}
