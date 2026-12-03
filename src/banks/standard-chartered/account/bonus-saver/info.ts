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
    });
  }
}
