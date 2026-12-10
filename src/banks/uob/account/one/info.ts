import { AccountInfo } from "@/banks/core/account_info";

export class UobOneInfo extends AccountInfo {
  constructor() {
    super({
      slug: "uob-one-account",
      routeSegment: "one-account",
      name: "UOB One",
      url: "https://www.uob.com.sg/assets/web-resources/personal/pdf/save/everyday-accounts/revision-of-interest-rates-for-uob-one-account.pdf",
      description: "Visit their official website to find out more",
      intro:
        "UOB One pays its bonus tiers when salary is credited and an eligible card is used, with a separate GIRO route for people who prefer not to move their salary. The highest tiers run to S$150,000; above that the account falls back to the base rate, so the calculator shows the drop in your effective rate once your balance crosses the cap.",
    });
  }
}
