import { AccountInfo } from "@/banks/core/account_info";

export class UobOneInfo extends AccountInfo {
  constructor() {
    super({
      slug: "uob-one-account",
      routeSegment: "one-account",
      name: "UOB One",
      url: "https://www.uob.com.sg/assets/web-resources/personal/pdf/save/everyday-accounts/revision-of-interest-rates-for-uob-one-account.pdf",
      description: "Visit their official website to find out more",
    });
  }
}
