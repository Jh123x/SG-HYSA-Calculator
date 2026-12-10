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
      intro:
        "Maybank iSAVvy uses flat tiers where the entire balance earns the rate for its band, rather than adding bonus interest on top of a base rate. There are no salary or card conditions and no bonus cap, so the effective rate changes only when the balance crosses a tier boundary.",
    });
  }
}
