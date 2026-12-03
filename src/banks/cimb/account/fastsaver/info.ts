import { AccountInfo } from "@/banks/core/account_info";

export class CimbFastSaverInfo extends AccountInfo {
  constructor() {
    super({
      slug: "cimb-fastsaver",
      routeSegment: "fastsaver",
      name: "CIMB FastSaver",
      url: "https://www.cimb.com.sg/en/personal/banking-with-us/accounts/savings-accounts/cimb-fastsaver-account.html",
      description:
        "Prevailing tiers: 0.50% (first $25K), 1.08% (next $25K), 1.58% (next $25K), 0.50% (above $75K).\n+0.50% salary ≥S$1,000 (GIRO alternative not modelled) and +1.00% on CIMB Visa Signature spend ≥S$800, both on the first $25K (max 2.00% p.a.).\nExcludes the time-limited fresh-funds bonus (up to 1.30% p.a.; 3.30% headline).\nMinimum age 16 and S$1,000 initial deposit.",
    });
  }
}
