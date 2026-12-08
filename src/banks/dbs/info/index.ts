import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class DbsInfo extends BankInfo {
  constructor() {
    super({
      id: "dbs",
      name: "DBS",
      website: "https://www.dbs.com.sg/",
      description: 'DBS is a Singapore bank offering the DBS Multiplier and POSB Savings accounts. The Multiplier rewards eligible transactions across salary, spending, insurance, investments and loans.',
      logo,
      mas: {
        tier: "Local Bank",
        institution: "DBS Bank Ltd.",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/166-DBS-BANK-LTD",
        also: ["SGS Primary Dealer"],
      },
    });
  }
}
