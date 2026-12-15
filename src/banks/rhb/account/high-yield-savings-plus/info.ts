import { AccountInfo } from "@/banks/core/account_info";

export class RhbHighYieldSavingsPlusInfo extends AccountInfo {
  constructor() {
    super({
      slug: "rhb-high-yield-savings-plus",
      routeSegment: "high-yield-savings-plus",
      name: "RHB High Yield Savings Plus",
      url: "https://www.rhbgroup.com.sg/rhb/personal/deposits/high-yield-savings-plus-account",
      description:
        "Tiered: 0.70% (first $50K), 0.80% (next $25K), 0.90% (next $25K), 1.00% (above $100K).\nNo salary crediting, card spending or minimum balance. Minimum age 16.",
      intro:
        "RHB's High Yield Savings Plus pays a higher rate as the balance grows, with no salary crediting, card spending or GIRO requirements. The calculator applies each published balance tier, and the account has no minimum balance or fall-below fee.",
    });
  }
}
