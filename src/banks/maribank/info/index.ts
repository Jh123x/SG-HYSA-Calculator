import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class MaribankInfo extends BankInfo {
  constructor() {
    super({
      id: "maribank",
      name: "Maribank",
      website: "https://www.maribank.sg/",
      description: 'Maribank is a Singapore digital bank backed by Sea, offering the Mari Savings account with salary and ShopeeVIP bonus tiers.',
      logo,
      mas: {
        tier: "Local Bank",
        institution: "Maribank Singapore Private Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/248595-MARIBANK-SINGAPORE-PRIVATE-LIMITED",
      },
    });
  }
}
