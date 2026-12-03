import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.png";

export class CimbInfo extends BankInfo {
  constructor() {
    super({
      id: "cimb",
      name: "CIMB",
      website: "https://www.cimb.com.sg/",
      logo,
      mas: {
        tier: "Full Bank",
        institution: "CIMB Bank Berhad",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/3336-CIMB-BANK-BERHAD",
      },
    });
  }
}
