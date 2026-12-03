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
    });
  }
}
