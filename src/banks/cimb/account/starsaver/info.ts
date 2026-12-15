import { AccountInfo } from "@/banks/core/account_info";

export class CimbStarSaverInfo extends AccountInfo {
  constructor() {
    super({
      slug: "cimb-starsaver",
      routeSegment: "starsaver",
      name: "CIMB StarSaver",
      url: "https://www.cimb.com.sg/en/personal/banking-with-us/accounts/savings-accounts/cimb-starsaver-savings-account.html",
      description:
        "Tiered: 0.50% (first $100K), 1.08% (next $150K), 1.58% (next $750K), 0.80% (next $4M), 0.50% (above $5M).\nNo salary or card conditions; minimum $1,000 daily balance. Excludes fresh-funds bonus promotions.",
      intro:
        "CIMB StarSaver is the larger-balance counterpart to FastSaver, with its top tier extending over the next S$750,000 up to S$1 million. It has no salary or card requirements, but interest is paid only when the daily balance is at least S$1,000, and the calculator excludes time-limited fresh-funds bonuses.",
    });
  }
}
