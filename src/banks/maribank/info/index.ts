import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.png";

export class MaribankInfo extends BankInfo {
  constructor() {
    super({
      id: "maribank",
      name: "Maribank",
      website: "https://www.maribank.sg/",
      logo,
      mas: {
        tier: "Local Bank",
        institution: "Maribank Singapore Private Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/248595-MARIBANK-SINGAPORE-PRIVATE-LIMITED",
      },
    });
  }
}
