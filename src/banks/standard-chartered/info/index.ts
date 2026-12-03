import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.png";

export class StandardCharteredInfo extends BankInfo {
  constructor() {
    super({
      id: "standard-chartered",
      name: "Standard Chartered",
      website: "https://www.sc.com/sg/",
      logo,
      mas: {
        tier: "Qualifying Full Bank",
        institution: "Standard Chartered Bank (Singapore) Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/2623-STANDARD-CHARTERED-BANK-SINGAPORE-LIMITED",
        also: ["SGS Primary Dealer"],
      },
    });
  }
}
