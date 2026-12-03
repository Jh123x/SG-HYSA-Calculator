import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class CimbInfo extends BankInfo {
  constructor() {
    super({
      id: "cimb",
      name: "CIMB",
      website: "https://www.cimb.com.sg/",
      description: 'CIMB is a Singapore bank offering the FastSaver account.',
      logo,
      mas: {
        tier: "Full Bank",
        institution: "CIMB Bank Berhad",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/3336-CIMB-BANK-BERHAD",
      },
    });
  }
}
