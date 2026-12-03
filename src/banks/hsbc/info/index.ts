import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class HsbcInfo extends BankInfo {
  constructor() {
    super({
      id: "hsbc",
      name: "HSBC",
      website: "https://www.hsbc.com.sg/",
      description: 'HSBC is a Singapore bank offering the Everyday Global Account with Rewards+ bonus interest.',
      logo,
      mas: {
        tier: "Qualifying Full Bank",
        institution: "HSBC Bank (Singapore) Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/200568-HSBC-BANK-SINGAPORE-LIMITED",
      },
    });
  }
}
