import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.svg";

export class MaybankInfo extends BankInfo {
  constructor() {
    super({
      id: "maybank",
      name: "Maybank",
      website: "https://www.maybank.com.sg/",
      description: 'Maybank is a Singapore bank offering the SaveUp, iSAVvy and iSAVvy Plus savings accounts.',
      logo,
      mas: {
        tier: "Qualifying Full Bank",
        institution: "Maybank Singapore Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/219553-MAYBANK-SINGAPORE-LIMITED",
      },
    });
  }
}
