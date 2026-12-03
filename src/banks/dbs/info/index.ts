import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.png";

export class DbsInfo extends BankInfo {
  constructor() {
    super({
      id: "dbs",
      name: "DBS",
      website: "https://www.dbs.com.sg/",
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
