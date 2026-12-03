import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class CitibankInfo extends BankInfo {
  constructor() {
    super({
      id: "citibank",
      name: "Citibank",
      website: "https://www.citibank.com.sg/",
      description: 'Citibank is a Singapore bank offering Citi Wealth First and Citi Interest Booster accounts.',
      logo,
      mas: {
        tier: "Qualifying Full Bank",
        institution: "Citibank Singapore Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/1285-CITIBANK-SINGAPORE-LIMITED",
      },
    });
  }
}
