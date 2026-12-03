import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.png";

export class HsbcInfo extends BankInfo {
  constructor() {
    super({
      id: "hsbc",
      name: "HSBC",
      website: "https://www.hsbc.com.sg/",
      logo,
      mas: {
        tier: "Qualifying Full Bank",
        institution: "HSBC Bank (Singapore) Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/200568-HSBC-BANK-SINGAPORE-LIMITED",
      },
    });
  }
}
