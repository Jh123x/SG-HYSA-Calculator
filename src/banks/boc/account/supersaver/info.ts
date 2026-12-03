import { AccountInfo } from "@/banks/core/account_info";

export class BocSuperSaverInfo extends AccountInfo {
  constructor() {
    super({
      slug: "boc-supersaver",
      routeSegment: "supersaver",
      name: "BOC SuperSaver",
      url: "https://www.bankofchina.com/sg/bocinfo/bi1/202509/t20250929_25516576.html",
      description:
        "This account is valid from 2024-08-01 onwards.\n**Note: You have to link your PayNow to this account to qualify for bonus interest.**",
    });
  }
}
