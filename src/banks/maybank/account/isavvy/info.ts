import { AccountInfo } from "@/banks/core/account_info";

export class MaybankIsavvyInfo extends AccountInfo {
  constructor() {
    super({
      slug: "maybank-isavvy",
      routeSegment: "isavvy",
      name: "Maybank iSAVvy",
      url: "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      description:
        "Flat tiered rates (non-additive): 0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K).\nRates effective from 25 November 2026.",
    });
  }
}
