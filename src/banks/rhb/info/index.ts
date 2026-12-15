import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class RhbInfo extends BankInfo {
  constructor() {
    super({
      id: "rhb",
      name: "RHB",
      website: "https://www.rhbgroup.com.sg/",
      description:
        "RHB Bank is the Singapore branch of Malaysia's RHB Banking Group, offering the no-conditions High Yield Savings Plus account.",
      logo,
      mas: {
        tier: "Full Bank",
        institution: "RHB Bank Berhad",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/3331-RHB-BANK-BERHAD",
      },
    });
  }
}
