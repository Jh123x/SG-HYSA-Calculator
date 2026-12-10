import { AccountInfo } from "@/banks/core/account_info";

export class BocSmartSaverInfo extends AccountInfo {
  constructor() {
    super({
      slug: "boc-smartsaver",
      routeSegment: "smartsaver",
      name: "BOC SmartSaver",
      url: "https://sethisfy.com/boc-smartsaver-getting-up-to-4-60-p-a-with-this-savings-account/",
      description:
        "Prevailing 0.10%, Card S$750 +0.60% / S$2.5K +0.90%, Salary S$3K +0.50%, 3×Bill +0.10%, Insurance +3.00%. Max 1.60% on S$100K (4.60% with insurance).",
      intro:
        "BOC SmartSaver combines card spending, salary credit, bill payments and insurance into one bonus rate, with the card tier replacing rather than stacking on the lower spend tier. Bonus interest stops at S$100,000 while the prevailing rate applies to the whole balance, so the calculator shows the cap's effect on larger balances.",
    });
  }
}
