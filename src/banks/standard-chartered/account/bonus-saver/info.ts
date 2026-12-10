import { AccountInfo } from "@/banks/core/account_info";

export class StandardCharteredBonusSaverInfo extends AccountInfo {
  constructor() {
    super({
      slug: "standard-chartered-bonus-saver",
      routeSegment: "bonus-saver",
      name: "Standard Chartered Bonus$aver",
      url: "https://www.sc.com/sg/save/current-accounts/bonussaver/",
      description:
        "Insurance and Investment categories\neach qualify for bonus interest for only 6 months",
      intro:
        "Standard Chartered Bonus$aver rewards salary credit and card spending, then adds larger bonuses for insurance and investment products held with the bank. The insurance and investment bonuses last six months, and all bonus interest is capped at the first S$100,000, so the calculator separates the ongoing conditions from the temporary ones.",
    });
  }
}
