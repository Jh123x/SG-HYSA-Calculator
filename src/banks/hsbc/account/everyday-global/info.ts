import { AccountInfo } from "@/banks/core/account_info";

export class HsbcEgaInfo extends AccountInfo {
  constructor() {
    super({
      slug: "hsbc-everyday-global",
      routeSegment: "everyday-global",
      name: "HSBC Everyday Global",
      url: "https://www.hsbc.com.sg/accounts/products/everyday-global/",
      description:
        "HSBC Rewards+ (from 1 Nov 2026, sole-name SGD EGA): +1.50% salary ≥S$5K, +0.25% spend ≥S$1K, +1.50% invest ≥S$50K, +1.50% insurance ≥S$12K/yr, +1.25% new home loan ≥S$500K.\nBase 0.01% applies to the whole balance; boosted rates are capped at the first S$100K.\nMax 6.01% p.a.\nExcludes fresh-funds promotions (e.g. up to 2.10% p.a. for Dec 2026–Mar 2027), which require incremental ADB and registration.\nView [Rewards+ details](https://www.hsbc.com.sg/accounts/rewardsplus/)",
      intro:
        "HSBC Everyday Global pays a small prevailing rate on the whole balance and stacks salary, spending, investment, insurance and home-loan bonuses on the first S$100,000. The calculator uses the Rewards+ structure and leaves out fresh-funds promotions, which depend on incremental balances and registration.",
    });
  }
}
