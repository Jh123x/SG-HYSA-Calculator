import { AccountInfo } from "@/banks/core/account_info";

export class MaybankSaveUpInfo extends AccountInfo {
  constructor() {
    super({
      slug: "maybank-saveup",
      routeSegment: "saveup",
      name: "Maybank SaveUp",
      url: "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      description:
        "Flat tiered rates: 0.1875% (first $3K), 0.25% (next $47K), 0.3125% (above $50K).\nNo more category-based bonus system.",
    });
  }
}
